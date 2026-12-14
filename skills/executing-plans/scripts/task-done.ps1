#!/usr/bin/env pwsh
# Close one task of an inline plan execution in a single call: run the task's
# test command, keep its full output in the workspace, print the tail, and —
# only if the command succeeded — append the completion line to the ledger.
# A failing command records nothing: the task is not complete.
#
# Usage: ./task-done.ps1 PLAN_FILE TASK_ID BASE -- TEST_COMMAND [ARGS...]
#   BASE is the SHA task-start printed; the completion line records BASE..HEAD.
# Exit: the test command's exit status.

$ErrorActionPreference = "Stop"

if ($args.Count -lt 4) {
    [Console]::Error.WriteLine("usage: task-done.ps1 PLAN_FILE TASK_ID BASE -- TEST_COMMAND [ARGS...]")
    exit 2
}

$plan = $args[0]
$n = $args[1]
$base = $args[2]
if ($n -notmatch '^(?=.*[0-9])[A-Za-z0-9]+(\.[A-Za-z0-9]+)*$') {
    [Console]::Error.WriteLine("usage: task-done.ps1 PLAN_FILE TASK_ID BASE -- TEST_COMMAND [ARGS...]")
    exit 2
}
# PowerShell consumes an unquoted `--` as its own end-of-parameters marker,
# so the documented `... BASE -- CMD` arrives here WITHOUT the separator; a
# quoted "--" survives and is skipped below. Unlike the sh twin, this port
# therefore cannot reject a call that genuinely omits the separator: a missing
# separator is treated as `... BASE CMD...` gracefully.
$cmdArgs = @()
if ($args.Count -gt 3) {
    $cmdArgs = @($args[3..($args.Count - 1)])
}
if ($cmdArgs.Count -gt 0 -and $cmdArgs[0] -eq "--") {
    if ($cmdArgs.Count -lt 2) {
        [Console]::Error.WriteLine("usage: task-done.ps1 PLAN_FILE TASK_ID BASE -- TEST_COMMAND [ARGS...]")
        exit 2
    }
    # Guard the lower bound: 1..0 in PowerShell yields @(1,0), not an empty
    # range, so slice only when a command actually follows the separator.
    $cmdArgs = @($cmdArgs[1..($cmdArgs.Count - 1)])
}
if ($cmdArgs.Count -eq 0) {
    [Console]::Error.WriteLine("usage: task-done.ps1 PLAN_FILE TASK_ID BASE -- TEST_COMMAND [ARGS...]")
    exit 2
}
$sdd = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot "../../subagent-driven-development/scripts"))

# Use the same working-tree selection as the workspace and require HEAD to exist.
$repoOutput = @(& (Join-Path $sdd "sdd-repo.ps1") "--with-commit")
if ($LASTEXITCODE -ne 0 -or $repoOutput.Count -eq 0) { exit 2 }
$repo = ([string]$repoOutput[0]).Trim()

& git -C $repo rev-parse --verify --quiet "${base}^{commit}" >$null 2>&1
if ($LASTEXITCODE -ne 0) {
    [Console]::Error.WriteLine("bad BASE: $base")
    exit 2
}

$dir = (& (Join-Path $sdd "sdd-workspace.ps1") $plan | Select-Object -First 1).Trim()
$log = Join-Path $dir "task-$n-tests.log"
$ledger = Join-Path $dir "progress.md"

# Render the command the way a person would type it, for the ledger line.
# Single-quote anything outside a safe allowlist so $,`,(),<>,#,*,?,[,quotes
# and newlines can never break the ledger line; an embedded ' is escaped by
# doubling it inside the single quotes.
$parts = foreach ($a in [string[]]$cmdArgs) {
    if ($a -match "[^a-zA-Z0-9_@%+=:,./-]") { "'" + ($a -replace "'", "''") + "'" } else { $a }
}
$cmd = $parts -join ' '

$rc = 0
try {
    $exe = $cmdArgs[0]
    $rest = @()
    if ($cmdArgs.Count -gt 1) { $rest = @($cmdArgs[1..($cmdArgs.Count - 1)]) }
    & $exe @rest > $log 2>&1
    $rc = $LASTEXITCODE
} catch {
    $rc = 127
    if (-not (Test-Path -LiteralPath $log -PathType Leaf)) {
        [System.IO.File]::WriteAllText($log, ($_.Exception.Message + [Environment]::NewLine), [System.Text.UTF8Encoding]::new($false))
    }
}

if (Test-Path -LiteralPath $log -PathType Leaf) {
    Get-Content -LiteralPath $log -Tail 5
}
if ($rc -ne 0) {
    [Console]::Error.WriteLine("task-done: test command exited $rc; Task $n NOT recorded (full output: $log)")
    exit $rc
}

$last = Get-Content -LiteralPath $log | Where-Object { $_ -match '\S' } | Select-Object -Last 1
if ([string]::IsNullOrWhiteSpace($last)) {
    $result = "exit 0 (no output), log: task-$n-tests.log"
} else {
    $result = "exit 0 — $($last.TrimEnd("`r")) (log: task-$n-tests.log)"
}
$utf8NoBom = [System.Text.UTF8Encoding]::new($false)
if (-not (Test-Path -LiteralPath $ledger -PathType Leaf)) {
    [System.IO.File]::WriteAllText($ledger, "# SDD ledger — plan: $plan" + [Environment]::NewLine, $utf8NoBom)
}
$base7 = (& git -C $repo rev-parse --short=7 "$base").Trim()
$head7 = (& git -C $repo rev-parse --short=7 HEAD).Trim()
$line = "Task ${n}: complete (commits $base7..$head7, tests: $cmd → $result)"
[System.IO.File]::AppendAllText($ledger, $line + [Environment]::NewLine, $utf8NoBom)
Write-Output "ledger: $line"

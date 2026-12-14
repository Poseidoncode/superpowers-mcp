#!/usr/bin/env pwsh
# Extract one task's full text from an implementation plan.
# Usage: ./task-brief.ps1 [-C DIR] PLAN_FILE TASK_ID [OUTFILE]
# Default OUTFILE: <repo-root>/.superpowers/sdd/<plan-basename>/task-<ID>-brief.md

$ErrorActionPreference = "Stop"
$scriptArgs = @($args)
$workingDir = (Get-Location).Path
if ($scriptArgs.Count -gt 0 -and $scriptArgs[0] -eq "-C") {
    if ($scriptArgs.Count -lt 2 -or -not (Test-Path -LiteralPath $scriptArgs[1] -PathType Container)) {
        [Console]::Error.WriteLine("bad -C directory: $($scriptArgs[1])")
        exit 2
    }
    $workingDir = (Resolve-Path -LiteralPath $scriptArgs[1]).Path
    if ($scriptArgs.Count -gt 2) { $scriptArgs = @($scriptArgs[2..($scriptArgs.Count - 1)]) } else { $scriptArgs = @() }
}

if ($scriptArgs.Count -lt 2 -or $scriptArgs.Count -gt 3) {
    [Console]::Error.WriteLine("usage: task-brief.ps1 [-C DIR] PLAN_FILE TASK_ID [OUTFILE]")
    exit 2
}

$planArg = $scriptArgs[0]
$taskNumber = [string]$scriptArgs[1]
if ($taskNumber -notmatch '^(?=.*[0-9])[A-Za-z0-9]+(\.[A-Za-z0-9]+)*$') {
    [Console]::Error.WriteLine("usage: task-brief.ps1 [-C DIR] PLAN_FILE TASK_ID [OUTFILE]")
    exit 2
}
$plan = if ([System.IO.Path]::IsPathRooted($planArg)) { $planArg } else { Join-Path $workingDir $planArg }
$scriptDir = Split-Path -Parent $PSCommandPath
$workspaceScript = Join-Path $scriptDir "sdd-workspace.ps1"

if (-not (Test-Path -LiteralPath $plan -PathType Leaf)) {
    # A plan already claimed by a workspace whose brief exists is served from
    # that cache even after the plan file is deleted (#2630); anything else
    # stops with sdd-workspace's own status or "no such plan file".
    $wsOut = @(& $workspaceScript -C $workingDir $plan 2>$null)
    if ($LASTEXITCODE -eq 0 -and $wsOut.Count -gt 0) {
        $cached = Join-Path ([string]$wsOut[0]).Trim() "task-$taskNumber-brief.md"
        if ((Test-Path -LiteralPath $cached -PathType Leaf) -and (Get-Item -LiteralPath $cached).Length -gt 0) {
            [Console]::Error.WriteLine("task-brief: warning: $plan not found; serving cached brief")
            $outPath = $cached
            if ($scriptArgs.Count -eq 3) {
                $outArg = [string]$scriptArgs[2]
                $outPath = if ([System.IO.Path]::IsPathRooted($outArg)) { $outArg } else { Join-Path $workingDir $outArg }
                if (Test-Path -LiteralPath $outPath -PathType Container) {
                    [Console]::Error.WriteLine("task-brief: output path is a directory: $outPath")
                    exit 2
                }
                $sameFile = $false
                if (Test-Path -LiteralPath $outPath) {
                    $sameFile = (Resolve-Path -LiteralPath $outPath).Path -eq (Resolve-Path -LiteralPath $cached).Path
                }
                if (-not $sameFile) {
                    Copy-Item -LiteralPath $cached -Destination $outPath -Force
                }
            }
            $cachedLines = @([System.IO.File]::ReadAllLines($cached)).Count
            Write-Output "wrote ${outPath}: $cachedLines lines"
            exit 0
        }
    }
    [Console]::Error.WriteLine("no such plan file: $planArg")
    exit 2
}

if ($scriptArgs.Count -eq 3) {
    $outArg = [string]$scriptArgs[2]
    $out = if ([System.IO.Path]::IsPathRooted($outArg)) { $outArg } else { Join-Path $workingDir $outArg }
} else {
    $workspaceOutput = @(& $workspaceScript -C $workingDir $plan)
    if ($LASTEXITCODE -ne 0 -or $workspaceOutput.Count -eq 0) { exit 2 }
    $dir = ([string]$workspaceOutput[0]).Trim()
    $out = Join-Path $dir "task-$taskNumber-brief.md"
}

# Task heading ID: letters and digits, optionally dot-separated, with at
# least one digit (3, 6b, A1, 2.1). Returns $null when the line is not one.
function Get-TaskHeadingId([string]$text) {
    if ($text -notmatch '^#+[ \t]+Task[ \t]') { return $null }
    $idText = $text -replace '^#+[ \t]+Task[ \t]+', ''
    $idMatch = [regex]::Match($idText, '^[A-Za-z0-9]+(?:\.[A-Za-z0-9]+)*')
    if ($idMatch.Success -and $idMatch.Value -match '[0-9]') { return $idMatch.Value }
    return $null
}

$planLines = @([System.IO.File]::ReadAllLines((Resolve-Path -LiteralPath $plan).Path) | ForEach-Object { $_ -replace '\r$', '' })

# Pass 1: line number of the last non-fenced valid Task heading, so only the
# final task is bounded at the next plan-level heading (its brief would
# otherwise run to the end of the plan, closing sections included).
$lastTaskLine = 0
$fence1 = $false
for ($i = 0; $i -lt $planLines.Count; $i++) {
    if ($planLines[$i] -match '^```') { $fence1 = -not $fence1 }
    if (-not $fence1 -and $null -ne (Get-TaskHeadingId $planLines[$i])) { $lastTaskLine = $i + 1 }
}

$inFence = $false
$inTask = $false
$found = $false
$taskCount = 0
$hiddenTaskHeading = $false
$fenceLine = 0
$level = 0
$seenTask = $false
$inPhaseIntro = $false
$inWorkerQuote = $false
$skippedWorkerQuote = $false
$stoppedAtFooter = $false
$taskStartLine = 0
$preambleEmitted = $false
$pre = New-Object System.Collections.Generic.List[string]
$selected = New-Object System.Collections.Generic.List[string]
$shapedHeadings = New-Object System.Collections.Generic.List[string]
$lineNumber = 0

function Add-Preamble {
    $s = 0
    while ($s -lt $pre.Count -and $pre[$s] -match '^[ \t]*$') { $s++ }
    $e = $pre.Count - 1
    while ($e -ge $s -and ($pre[$e] -match '^[ \t]*$' -or $pre[$e] -match '^---[ \t]*$')) { $e-- }
    if ($s -le $e) {
        $selected.Add('> **From the plan header.** Its Global Constraints bind this task. The')
        $selected.Add('> rest is context for the whole plan, not work for this task: your')
        $selected.Add("> requirements are the Task $taskNumber section after the line of dashes.")
        $selected.Add('')
        for ($k = $s; $k -le $e; $k++) { $selected.Add($pre[$k]) }
        $selected.Add('')
        $selected.Add('---')
        $selected.Add('')
    }
}

foreach ($line in $planLines) {
    $lineNumber++
    if ($line -match '^```') {
        $inFence = -not $inFence
        if ($inFence) {
            $fenceLine = $lineNumber
            $hiddenTaskHeading = $false
        }
    }

    if ($inFence -and $line -match '^#+[ \t]+Task[ \t]') {
        $hiddenTaskHeading = $true
    }

    if (-not $inFence) {
        $id = Get-TaskHeadingId $line
        if ($null -ne $id) {
            $seenTask = $true
            $taskCount++
            $headingLevel = ([regex]::Match($line, '^#+')).Length
            $isSubtask = $inTask -and $headingLevel -gt $level -and
                $id.StartsWith($taskNumber, [System.StringComparison]::Ordinal) -and
                $id.Length -gt $taskNumber.Length -and
                $id.Substring($taskNumber.Length, 1) -match '[A-Za-z.]'
            if (-not $isSubtask) {
                $inTask = $id -ceq $taskNumber
                $level = $headingLevel
                if ($inTask) {
                    $taskStartLine = $lineNumber
                    if (-not $preambleEmitted) {
                        Add-Preamble
                        $preambleEmitted = $true
                    }
                }
            }
        } else {
            if ($shapedHeadings.Count -lt 5 -and $line -match '^#+[ \t]+[^ \t]+[ \t]+[A-Za-z0-9.]*[0-9]') {
                $shapedHeadings.Add($line)
            }
            if ($inTask -and ($taskStartLine -eq $lastTaskLine -or $lineNumber -gt $lastTaskLine) -and $line -match '^#+[ \t]+[^ \t]') {
                if (([regex]::Match($line, '^#+')).Length -le $level) {
                    [Console]::Error.WriteLine("task-brief: Task $taskNumber is the plan's last task; its brief ends before the plan-level heading `"$line`", and the plan from that heading on is in no brief")
                    $inTask = $false
                    $stoppedAtFooter = $true
                }
            }
        }
    }

    if (-not $seenTask) {
        if (-not $inFence -and $line -match '^#+[ \t]+(Chunk|Phase|Wave|Stage|Part|Milestone|Batch|Group)([ \t]+[0-9IVXivxA-Za-z]+|[ \t]*(:|\u2014|\u2013|-))') {
            $inPhaseIntro = $true
        }
        if (-not $inPhaseIntro) {
            if (-not $inFence -and $line -match '^>[ \t]*\*\*For agentic workers:\*\*') {
                $inWorkerQuote = $true
                $skippedWorkerQuote = $true
                continue
            }
            if ($inWorkerQuote) {
                if (-not $inFence -and $line -match '^>') { continue }
                $inWorkerQuote = $false
                if ($line -match '^[ \t]*$' -and $skippedWorkerQuote -and ($pre.Count -eq 0 -or $pre[$pre.Count - 1] -match '^[ \t]*$')) {
                    $skippedWorkerQuote = $false
                    continue
                }
            }
            $skippedWorkerQuote = $false
            $pre.Add($line)
        }
        continue
    }

    if ($inTask) {
        $selected.Add($line)
        $found = $true
    }
}

if ($inFence -and $hiddenTaskHeading -and ($inTask -or $stoppedAtFooter -or -not $found)) {
    [Console]::Error.WriteLine("task-brief: the code fence opened at line $fenceLine of $plan never closes, so no Task heading after it can be seen; close that fence in the plan and rerun")
    exit 4
} elseif ($inFence -and $inTask) {
    [Console]::Error.WriteLine("task-brief: warning: the code fence opened at line $fenceLine of $plan never closes; it hides no Task heading, so this brief is complete")
}

if ($taskCount -eq 0 -and $shapedHeadings.Count -gt 0 -and -not ($inFence -and $hiddenTaskHeading)) {
    [Console]::Error.WriteLine('task-brief: no task headings found. Task headings must use the English word "Task" ("### Task 1: ..."), even when the rest of the plan is in another language. Headings shaped like tasks:')
    foreach ($heading in $shapedHeadings) { [Console]::Error.WriteLine("  $heading") }
}

if ($selected.Count -eq 0) {
    [Console]::Error.WriteLine("task $taskNumber not found in $plan (no heading matching 'Task $taskNumber')")
    exit 3
}

$parent = Split-Path -Parent $out
if (-not [string]::IsNullOrEmpty($parent) -and -not (Test-Path -LiteralPath $parent -PathType Container)) {
    New-Item -ItemType Directory -Path $parent -Force | Out-Null
}
$utf8NoBom = [System.Text.UTF8Encoding]::new($false)
[System.IO.File]::WriteAllLines($out, $selected, $utf8NoBom)
Write-Output "wrote ${out}: $($selected.Count) lines"

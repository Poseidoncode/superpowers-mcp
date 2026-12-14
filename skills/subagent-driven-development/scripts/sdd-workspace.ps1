#!/usr/bin/env pwsh
# Resolve and ensure the working-tree directory SDD uses for one plan's
# short-lived artifacts: task briefs, implementer reports, review packages,
# and the progress ledger. Print the plan directory's absolute path.
#
# One directory per plan (.superpowers/sdd/<plan-basename>/) so a follow-up
# plan in the same working tree can never read or overwrite another plan's
# artifacts.
#
# Basename slugs collide when two plans share a filename (docs/alpha/plan.md
# vs docs/beta/plan.md), so each workspace records its owning plan's path in
# a plan-path marker (repo-relative in-repo, absolute outside). A workspace
# owned by a different plan is skipped and the slug disambiguated with the
# plan's parent-directory name, then a counter. A workspace with no marker
# predates the marker scheme and is adopted for the current plan so in-flight
# workspaces keep resolving — which means the first collision on such a
# legacy workspace adopts instead of detecting; acceptable, marker-less
# workspaces age out as plans finish.
#
# The repository is the current directory's (see sdd-repo.ps1). -C DIR runs
# as if started there, allowing another checkout to be selected without a
# compound `cd DIR ; ...` command.
# Usage: ./sdd-workspace.ps1 [-C DIR] PLAN_FILE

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

if ($scriptArgs.Count -ne 1) {
    [Console]::Error.WriteLine("usage: sdd-workspace.ps1 [-C DIR] PLAN_FILE")
    exit 2
}

$planArg = $scriptArgs[0]
$plan = if ([System.IO.Path]::IsPathRooted($planArg)) { $planArg } else { Join-Path $workingDir $planArg }
$slug = [System.IO.Path]::GetFileName($plan) -creplace '\.md$', ''
if ([string]::IsNullOrEmpty($slug) -or $slug -eq "." -or $slug -eq "..") {
    [Console]::Error.WriteLine("cannot derive a workspace name from: $plan")
    exit 2
}

$scriptDir = Split-Path -Parent $PSCommandPath
$repoHelper = Join-Path $scriptDir "sdd-repo.ps1"
$rootOutput = @(& $repoHelper -C $workingDir)
$repoStatus = $LASTEXITCODE
if ($repoStatus -ne 0 -or $rootOutput.Count -eq 0) { exit 2 }
$root = ([string]$rootOutput[0]).Trim()

function Get-PhysicalDirectoryPath($path) {
    if (-not (Test-Path -LiteralPath $path)) { return $path }
    if ($IsWindows) {
        return (Resolve-Path -LiteralPath $path).Path
    }
    $orig = Get-Location
    try {
        Set-Location -LiteralPath $path
        # Some distros ship both /usr/bin/pwd and /bin/pwd; .Source would then be
        # an array that stringifies to a bogus "a b" path. Take the first match.
        $pwdCmd = @(Get-Command -Type Application pwd -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty Source)[0]
        if ($pwdCmd) {
            return (& $pwdCmd -P).Trim()
        } else {
            return (Resolve-Path -LiteralPath $path).Path
        }
    } finally {
        Set-Location $orig
    }
}

# Normalize the plan path (physical directory, so relative/absolute/../
# spellings of one plan compare equal) and express it as the marker value:
# repo-relative when the plan lives under the repo root, absolute otherwise.
# Collapse lexical . and .. segments, then walk up to the deepest existing
# ancestor, so a deleted plan under a removed subdirectory still resolves the
# workspace it claimed (#2630).
$planFull = [System.IO.Path]::GetFullPath($plan)
$planLeaf = Split-Path -Leaf $planFull
$probe = Split-Path -Parent $planFull
if ([string]::IsNullOrEmpty($probe)) { $probe = $workingDir }
$planTail = @()
while (-not (Test-Path -LiteralPath $probe -PathType Container)) {
    $up = Split-Path -Parent $probe
    if ([string]::IsNullOrEmpty($up) -or $up -eq $probe) { break }
    $planTail = @(Split-Path -Leaf $probe) + $planTail
    $probe = $up
}
if (-not (Test-Path -LiteralPath $probe -PathType Container)) {
    [Console]::Error.WriteLine("no such plan file: $planArg")
    exit 2
}

$planDir = Get-PhysicalDirectoryPath $probe
foreach ($seg in $planTail) { $planDir = Join-Path $planDir $seg }
$rootPhys = Get-PhysicalDirectoryPath $root
# Build $base from the physical root so the greenfield fallback (cwd, which
# may be a symlinked path such as macOS /var) prints the same location as
# the later git-resolved call.
$base = Join-Path $rootPhys ".superpowers/sdd"

$planAbs = (Join-Path $planDir $planLeaf) -replace '\\', '/'
$rootNorm = $rootPhys -replace '\\', '/'

if ($planAbs.StartsWith($rootNorm + "/", [System.StringComparison]::OrdinalIgnoreCase)) {
    $planId = $planAbs.Substring($rootNorm.Length + 1)
} else {
    $planId = $planAbs
}

function Get-Marker($targetDir) {
    $markerPath = Join-Path $targetDir "plan-path"
    if (Test-Path -LiteralPath $markerPath -PathType Leaf) {
        return (Get-Content -LiteralPath $markerPath -Raw).Trim()
    }
    return $null
}

function Write-PrintedPath($targetDir) {
    $printedPath = (Resolve-Path -LiteralPath $targetDir).Path
    $cygpath = Get-Command cygpath -ErrorAction SilentlyContinue
    if ($cygpath) {
        $nativePath = & $cygpath.Source -m $printedPath
        if ($LASTEXITCODE -eq 0 -and -not [string]::IsNullOrWhiteSpace($nativePath)) { $printedPath = ([string]$nativePath).Trim() }
    }
    Write-Output $printedPath
}

# A plan file that no longer exists resolves to the workspace whose marker
# already names it (#2630), so the tasks after the one that deleted it still
# complete and review.
if (-not (Test-Path -LiteralPath $planAbs -PathType Leaf)) {
    $parentName = Split-Path -Leaf $planDir
    $candidates = @((Join-Path $base $slug), (Join-Path $base "$slug-$parentName"))
    for ($i = 2; $i -le 100; $i++) { $candidates += (Join-Path $base "$slug-$parentName-$i") }
    foreach ($cand in $candidates) {
        if ((Get-Marker $cand) -eq $planId) {
            Write-PrintedPath $cand
            exit 0
        }
    }
    [Console]::Error.WriteLine("no such plan file: $planArg")
    exit 2
}

# True when the workspace is (or becomes) this plan's: an existing marker must
# name this plan; a missing marker means a new workspace or a pre-marker legacy
# one, and either way the plan claims it by staging a populated marker file and
# moving it into place without overwriting, so a concurrent claimant never
# sees an empty marker.
function Test-And-Claim-Workspace($targetDir, $id) {
    if ((Test-Path -LiteralPath $targetDir) -and -not (Test-Path -LiteralPath $targetDir -PathType Container)) {
        return $false
    }
    New-Item -ItemType Directory -Force -Path $targetDir | Out-Null
    $existingId = Get-Marker $targetDir
    if ($null -ne $existingId) { return ($existingId -eq $id) }
    $markerPath = Join-Path $targetDir "plan-path"
    $staged = Join-Path $targetDir ".plan-path.$PID"
    [System.IO.File]::WriteAllText($staged, $id + [Environment]::NewLine, [System.Text.UTF8Encoding]::new($false))
    try {
        [System.IO.File]::Move($staged, $markerPath)
        return $true
    } catch [System.IO.IOException] {
        # Another run claimed it first; the winner's marker decides.
        return ((Get-Marker $targetDir) -eq $id)
    } finally {
        Remove-Item -LiteralPath $staged -Force -ErrorAction SilentlyContinue
    }
}

New-Item -ItemType Directory -Force -Path $base | Out-Null
$dir = $null
$parent = Split-Path -Leaf $planDir
foreach ($cand in @((Join-Path $base $slug), (Join-Path $base "$slug-$parent"))) {
    if (Test-And-Claim-Workspace $cand $planId) { $dir = $cand; break }
}
if (-not $dir) {
    for ($n = 2; $n -le 100; $n++) {
        $cand = Join-Path $base "$slug-$parent-$n"
        if (Test-And-Claim-Workspace $cand $planId) { $dir = $cand; break }
    }
}
if (-not $dir) {
    [Console]::Error.WriteLine("sdd-workspace: exceeded 100 workspace candidates for $slug")
    exit 2
}

# Create-only: a repo may commit its own .gitignore here (e.g. to version
# progress.md ledgers); overwriting it would revert that on every run.
if (-not (Test-Path -LiteralPath (Join-Path $base ".gitignore"))) {
    Set-Content -LiteralPath (Join-Path $base ".gitignore") -Value "*" -NoNewline -Encoding ascii
}
Write-PrintedPath $dir

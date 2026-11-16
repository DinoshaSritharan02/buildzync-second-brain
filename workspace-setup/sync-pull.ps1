
# BuildZync - Safe Repository Pull Script
# Works with private repositories already cloned locally.

$workspace = Split-Path -Parent $MyInvocation.MyCommand.Path

$repos = @(
    "buildzync-second-brain",
    "buildzync-backend-dotnet",
    "buildzync-web-contractor",
    "buildzync-web-admin",
    "buildzync-mobile-flutter"
)

Write-Host "`n=== BuildZync Git Sync Pull ===" -ForegroundColor Cyan

foreach ($repo in $repos) {

    $repoPath = Join-Path $workspace $repo

    Write-Host "`nChecking: $repo" -ForegroundColor Yellow

    if (-not (Test-Path (Join-Path $repoPath ".git"))) {
        Write-Host "SKIPPED: Repository not cloned." -ForegroundColor DarkYellow
        continue
    }

    # Never pull into a working tree with uncommitted changes
    $changes = @(git -C $repoPath status --porcelain)

    if ($LASTEXITCODE -ne 0) {
        Write-Host "ERROR: Cannot check Git status." -ForegroundColor Red
        continue
    }

    if ($changes.Count -gt 0) {
        Write-Host "SKIPPED: Uncommitted changes detected." -ForegroundColor Yellow
        continue
    }

    $branch = git -C $repoPath branch --show-current

    if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($branch)) {
        Write-Host "SKIPPED: No valid current branch." -ForegroundColor Yellow
        continue
    }

    Write-Host "Current branch: $branch"

    # Pull only the current branch, never force or rebase
    git -C $repoPath pull --ff-only

    if ($LASTEXITCODE -eq 0) {
        Write-Host "SUCCESS: $repo updated." -ForegroundColor Green
    }
    else {
        Write-Host "SKIPPED: Pull failed. Review manually." -ForegroundColor Red
    }
}

Write-Host "`n=== Sync Pull Finished ===" -ForegroundColor Cyan

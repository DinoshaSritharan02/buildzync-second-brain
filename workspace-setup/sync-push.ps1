
# BuildZync - Safe Git Push Script
# Usage: .\sync-push.ps1 -DevId dev1

param(
    [Parameter(Mandatory = $true)]
    [ValidateSet("dev1","dev2","dev3","dev4","dev5","dev6","dev7")]
    [string]$DevId
)

$workspace = $PSScriptRoot

$repoMap = @{
    dev1 = "buildzync-backend-dotnet"
    dev2 = "buildzync-backend-dotnet"
    dev3 = "buildzync-web-contractor"
    dev4 = "buildzync-web-contractor"
    dev5 = "buildzync-mobile-flutter"
    dev6 = "buildzync-mobile-flutter"
    dev7 = "buildzync-web-admin"
}

$repoName = $repoMap[$DevId]
$repoPath = Join-Path $workspace $repoName

Write-Host "`n=== BuildZync Safe Git Push ===" -ForegroundColor Cyan
Write-Host "Developer: $DevId"
Write-Host "Repository: $repoName"

# 1. Check local repository
if (-not (Test-Path (Join-Path $repoPath ".git"))) {
    throw "Repository not cloned: $repoName"
}

# 2. Check current branch
$currentBranch = (git -C $repoPath branch --show-current | Out-String).Trim()

if ($LASTEXITCODE -ne 0 -or $currentBranch -ne $DevId) {
    throw "Wrong branch. Expected $DevId, found '$currentBranch'."
}

# 3. Never push main or develop
if ($currentBranch -in @("main", "develop")) {
    throw "Protected branch push is not allowed."
}

# 4. Verify origin points to the expected repository
$remoteUrl = (git -C $repoPath remote get-url origin | Out-String).Trim()

if ($LASTEXITCODE -ne 0 -or
    $remoteUrl -notmatch "/$repoName(\.git)?$") {
    throw "Unexpected Git remote. Verify origin manually."
}

# 5. Reject uncommitted or untracked files
$changes = @(git -C $repoPath status --porcelain)

if ($LASTEXITCODE -ne 0) {
    throw "Unable to check working tree."
}

if ($changes.Count -gt 0) {
    throw "Uncommitted changes detected. Review and commit first."
}

# 6. Get latest remote information
git -C $repoPath fetch origin

if ($LASTEXITCODE -ne 0) {
    throw "Fetch failed."
}

$remoteBranch = "origin/$DevId"

git -C $repoPath rev-parse --verify --quiet $remoteBranch | Out-Null

if ($LASTEXITCODE -ne 0) {
    throw "Remote developer branch not found."
}

# 7. Check whether remote has newer commits
$behind = git -C $repoPath rev-list --count "HEAD..$remoteBranch"

if ($LASTEXITCODE -ne 0) {
    throw "Cannot compare branch history."
}

if ([int]$behind -gt 0) {
    throw "Remote branch is ahead. Synchronize manually before pushing."
}

# 8. Check whether local commits need pushing
$ahead = git -C $repoPath rev-list --count "$remoteBranch..HEAD"

if ($LASTEXITCODE -ne 0) {
    throw "Cannot check local commits."
}

if ([int]$ahead -eq 0) {
    Write-Host "Nothing to push. Already synchronized." -ForegroundColor Green
    exit 0
}

# 9. Push only the assigned developer branch
Write-Host "Pushing $ahead committed change(s)..." -ForegroundColor Yellow

git -C $repoPath push origin "HEAD:refs/heads/$DevId"

if ($LASTEXITCODE -ne 0) {
    throw "Push failed. Review the Git error above."
}

Write-Host "SUCCESS: $DevId pushed to GitHub!" -ForegroundColor Green
Write-Host "Next: Create a Pull Request into develop."

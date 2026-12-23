<#
.SYNOPSIS
  Demonstrates and verifies the Conventional Commits `.githooks/commit-msg` hook.
.DESCRIPTION
  By default, creates an isolated temporary Git repository in $env:TEMP, copies
  `.githooks/commit-msg`, runs `git config core.hooksPath .githooks`, and tests
  invalid commit rejection, valid commit acceptance, and `--no-verify` bypass.
  Pass `-ApplyToRepo` to configure `git config core.hooksPath .githooks` inside
  your current Git repository instead.
#>
[CmdletBinding()]
param(
  [switch]$ApplyToRepo,
  [switch]$Cleanup
)

$ErrorActionPreference = 'Continue'
$labDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$hookSrc = Join-Path $labDir ".githooks\commit-msg"

if (-not (Test-Path $hookSrc)) {
  throw "Missing hook script at $hookSrc"
}

if ($ApplyToRepo) {
  $repoRoot = (& git rev-parse --show-toplevel 2>$null)
  if ($LASTEXITCODE -ne 0 -or -not $repoRoot) {
    throw "Not inside a Git repository. Run without -ApplyToRepo for the isolated sandbox demo."
  }
  Push-Location $repoRoot.Trim()
  try {
    if (-not (Test-Path ".githooks\commit-msg")) {
      throw "No .githooks/commit-msg found at repository root ($repoRoot). Copy .githooks/ to the repo root first."
    }
    & git config core.hooksPath .githooks
    if ($LASTEXITCODE -ne 0) { throw "Failed to set core.hooksPath" }
    Write-Host "Configured git config core.hooksPath .githooks in $repoRoot" -ForegroundColor Green
    Write-Host "Remember: --no-verify bypasses client hooks, so keep CI commit/PR validation enabled!" -ForegroundColor Yellow
  }
  finally {
    Pop-Location
  }
  exit 0
}

$sandbox = Join-Path ([System.IO.Path]::GetTempPath()) ("git-hook-lab-" + [Guid]::NewGuid().ToString("N").Substring(0, 8))
New-Item -ItemType Directory -Path (Join-Path $sandbox ".githooks") -Force | Out-Null
Copy-Item -Path $hookSrc -Destination (Join-Path $sandbox ".githooks\commit-msg") -Force

try {
  Push-Location $sandbox
  & git init -b main -q
  & git config user.name "DevOps Lab"
  & git config user.email "devops-lab@example.com"
  & git config core.autocrlf false
  & git config core.hooksPath .githooks

  Write-Host "Sandbox repo initialized at: $sandbox" -ForegroundColor Cyan
  Write-Host "Configured: git config core.hooksPath .githooks" -ForegroundColor Cyan

  Set-Content -Path "app.txt" -Value "v1"
  & git add app.txt

  Write-Host "`n[Test 1] Attempting invalid commit message: 'wip fix'" -ForegroundColor Yellow
  & git commit -m "wip fix"
  $badExit = $LASTEXITCODE
  if ($badExit -eq 0) {
    throw "Expected invalid commit message to be rejected by commit-msg hook."
  }
  Write-Host "Rejected as expected (exit code $badExit)." -ForegroundColor Green

  Write-Host "`n[Test 2] Attempting valid Conventional Commit: 'feat(iam): enable oidc role assumption'" -ForegroundColor Yellow
  & git commit -m "feat(iam): enable oidc role assumption"
  if ($LASTEXITCODE -ne 0) {
    throw "Expected valid Conventional Commit to succeed (exit code $LASTEXITCODE)."
  }
  Write-Host "Accepted as expected." -ForegroundColor Green

  Write-Host "`n[Test 3] Demonstrating why CI validation is mandatory (--no-verify bypass)" -ForegroundColor Yellow
  Add-Content -Path "app.txt" -Value "v2"
  & git add app.txt
  & git commit --no-verify -m "bypassed locally"
  if ($LASTEXITCODE -ne 0) {
    throw "Expected --no-verify commit to bypass local hook."
  }
  Write-Host "Notice --no-verify skipped the client-side hook!" -ForegroundColor Yellow
  Write-Host "Always enforce commit format / PR checks in CI/CD (GitHub Actions + branch protection)." -ForegroundColor Cyan

  Write-Host "`nTo enable in a real repository, commit .githooks/ and run:"
  Write-Host "  git config core.hooksPath .githooks"
}
finally {
  Pop-Location
  if ($Cleanup) {
    Remove-Item -Recurse -Force $sandbox -ErrorAction SilentlyContinue
  }
  else {
    Write-Host "`nSandbox repo preserved at: $sandbox"
  }
}

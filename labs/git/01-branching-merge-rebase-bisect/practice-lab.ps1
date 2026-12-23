<#
.SYNOPSIS
  Self-contained Git lab in an isolated temp repository ($env:TEMP).
.DESCRIPTION
  Walks step by step through:
    1. Fast-forward merge
    2. 3-way merge commit
    3. Merge conflict & resolution
    4. git stash (tracked + untracked)
    5. git cherry-pick + annotated tags
    6. Automated `git bisect run` bug hunt
.PARAMETER Cleanup
  Delete the temporary sandbox repository after the walkthrough completes.
#>
[CmdletBinding()]
param(
  [switch]$Cleanup
)

$ErrorActionPreference = 'Continue'

function Invoke-Git {
  param(
    [Parameter(Mandatory = $true)][string[]]$Args,
    [switch]$AllowFailure
  )
  & git @Args | Out-Host
  $code = $LASTEXITCODE
  if (-not $AllowFailure -and $code -ne 0) {
    throw "git $($Args -join ' ') failed with exit code $code"
  }
  return $code
}

function Write-Section {
  param([string]$Title)
  Write-Host ""
  Write-Host "============================================================" -ForegroundColor Cyan
  Write-Host " $Title" -ForegroundColor Cyan
  Write-Host "============================================================" -ForegroundColor Cyan
}

$sandbox = Join-Path ([System.IO.Path]::GetTempPath()) ("git-lab-" + [DateTime]::UtcNow.ToString("yyyyMMdd-HHmmss") + "-" + [Guid]::NewGuid().ToString("N").Substring(0, 6))
New-Item -ItemType Directory -Path $sandbox -Force | Out-Null

try {
  Push-Location $sandbox

  Write-Section "0. Initialize isolated sandbox repo at $sandbox"
  Invoke-Git -Args @("init", "-b", "main", "-q") | Out-Null
  Invoke-Git -Args @("config", "user.name", "DevOps Lab") | Out-Null
  Invoke-Git -Args @("config", "user.email", "devops-lab@example.com") | Out-Null
  Invoke-Git -Args @("config", "core.autocrlf", "false") | Out-Null

  Set-Content -Path "README.md" -Value "# Orders Service`n"
  Set-Content -Path "app.conf" -Value "PORT=8080`nLOG_LEVEL=info`n"
  Invoke-Git -Args @("add", "README.md", "app.conf") | Out-Null
  Invoke-Git -Args @("commit", "-q", "-m", "chore: initial baseline") | Out-Null
  Write-Host "Initialized main branch with baseline commit."

  Write-Section "1. Fast-Forward Merge (linear history, zero merge commit)"
  Invoke-Git -Args @("switch", "-c", "feature/docs", "-q") | Out-Null
  Add-Content -Path "README.md" -Value "Health endpoint: GET /healthz"
  Invoke-Git -Args @("add", "README.md") | Out-Null
  Invoke-Git -Args @("commit", "-q", "-m", "docs: document health endpoint") | Out-Null

  Invoke-Git -Args @("switch", "main", "-q") | Out-Null
  Invoke-Git -Args @("merge", "feature/docs") | Out-Null
  Invoke-Git -Args @("branch", "-d", "feature/docs") | Out-Null
  Invoke-Git -Args @("log", "--oneline", "--graph", "-n", "3") | Out-Null

  Write-Section "2. 3-Way Merge (divergent branches touching different files)"
  Invoke-Git -Args @("switch", "-c", "feature/logging", "-q") | Out-Null
  Set-Content -Path "logger.txt" -Value "format=json`n"
  Invoke-Git -Args @("add", "logger.txt") | Out-Null
  Invoke-Git -Args @("commit", "-q", "-m", "feat: add structured json logger") | Out-Null

  Invoke-Git -Args @("switch", "main", "-q") | Out-Null
  Set-Content -Path "metrics.txt" -Value "prometheus_port=9100`n"
  Invoke-Git -Args @("add", "metrics.txt") | Out-Null
  Invoke-Git -Args @("commit", "-q", "-m", "feat: expose prometheus metrics") | Out-Null

  Invoke-Git -Args @("merge", "--no-edit", "feature/logging") | Out-Null
  Invoke-Git -Args @("branch", "-d", "feature/logging") | Out-Null
  Invoke-Git -Args @("log", "--oneline", "--graph", "-n", "5") | Out-Null

  Write-Section "3. Merge Conflict & Resolution (same line modified on both branches)"
  Invoke-Git -Args @("switch", "-c", "feature/tls-port", "-q") | Out-Null
  Set-Content -Path "app.conf" -Value "PORT=8443`nLOG_LEVEL=info`n"
  Invoke-Git -Args @("add", "app.conf") | Out-Null
  Invoke-Git -Args @("commit", "-q", "-m", "feat: configure TLS port 8443") | Out-Null

  Invoke-Git -Args @("switch", "main", "-q") | Out-Null
  Set-Content -Path "app.conf" -Value "PORT=9090`nLOG_LEVEL=info`n"
  Invoke-Git -Args @("add", "app.conf") | Out-Null
  Invoke-Git -Args @("commit", "-q", "-m", "chore: test proxy port 9090") | Out-Null

  $mergeExit = Invoke-Git -Args @("merge", "feature/tls-port") -AllowFailure
  Write-Host "Expected conflict exit code: $mergeExit" -ForegroundColor Yellow
  Write-Host "--- Conflict markers inside app.conf ---"
  Get-Content "app.conf" | Write-Host

  # Resolve conflict in favor of TLS port 8443, stage, and finalize merge commit
  Set-Content -Path "app.conf" -Value "PORT=8443`nLOG_LEVEL=info`n"
  Invoke-Git -Args @("add", "app.conf") | Out-Null
  Invoke-Git -Args @("commit", "--no-edit") | Out-Null
  Invoke-Git -Args @("branch", "-d", "feature/tls-port") | Out-Null
  Write-Host "Conflict resolved cleanly."

  Write-Section "4. Git Stash (pause tracked + untracked WIP safely)"
  Set-Content -Path "app.conf" -Value "PORT=8443`nLOG_LEVEL=debug`n"
  Set-Content -Path "scratch-notes.tmp" -Value "temporary debugging notes"
  Invoke-Git -Args @("stash", "push", "-u", "-m", "wip: temporary debug logging") | Out-Null
  Write-Host "Working tree status while stashed:"
  Invoke-Git -Args @("status", "-sb") | Out-Null
  Invoke-Git -Args @("stash", "list") | Out-Null
  Invoke-Git -Args @("stash", "pop", "-q") | Out-Null
  Invoke-Git -Args @("restore", "app.conf") | Out-Null
  Remove-Item -Force "scratch-notes.tmp"
  Write-Host "Stash popped and workspace restored cleanly."

  Write-Section "5. Cherry-Pick Hotfix & Annotated Tag"
  Invoke-Git -Args @("switch", "-c", "hotfix/security-headers", "-q") | Out-Null
  Set-Content -Path "draft.txt" -Value "unfinished refactor note"
  Invoke-Git -Args @("add", "draft.txt") | Out-Null
  Invoke-Git -Args @("commit", "-q", "-m", "chore: unfinished draft") | Out-Null

  Set-Content -Path "security.conf" -Value "HSTS=max-age=31536000; includeSubDomains`n"
  Invoke-Git -Args @("add", "security.conf") | Out-Null
  Invoke-Git -Args @("commit", "-q", "-m", "fix: enforce HSTS security header") | Out-Null
  $hotfixSha = (& git rev-parse HEAD).Trim()

  Invoke-Git -Args @("switch", "main", "-q") | Out-Null
  Invoke-Git -Args @("cherry-pick", $hotfixSha) | Out-Null
  Invoke-Git -Args @("branch", "-D", "hotfix/security-headers") | Out-Null

  Invoke-Git -Args @("tag", "-a", "v1.1.0", "-m", "Release v1.1.0: enforce HSTS security header") | Out-Null
  Invoke-Git -Args @("show", "v1.1.0", "--no-patch") | Out-Null

  Write-Section "6. Automated Git Bisect Bug Hunt (O(log N) binary search)"
  1..8 | ForEach-Object {
    $status = if ($_ -lt 4) { "STATUS=OK" } else { "STATUS=BROKEN" }
    $msg = if ($_ -eq 4) { "feat: refactor timeout config (regression #$_)" } else { "chore: routine build step #$_" }
    Set-Content -Path "release-check.txt" -Value "BUILD=$_`n$status"
    Invoke-Git -Args @("add", "release-check.txt") | Out-Null
    Invoke-Git -Args @("commit", "-q", "-m", $msg) | Out-Null
  }

  Write-Host "Running automated bisect between good=v1.1.0 and bad=HEAD..."
  Invoke-Git -Args @("bisect", "start", "HEAD", "v1.1.0") | Out-Null
  Invoke-Git -Args @(
    "bisect", "run", "powershell", "-NoProfile", "-Command",
    "if (Select-String -Path release-check.txt -Pattern '^STATUS=OK$' -Quiet) { exit 0 } else { exit 1 }"
  ) | Out-Null
  Invoke-Git -Args @("bisect", "reset") | Out-Null

  Write-Section "Final Commit Graph"
  Invoke-Git -Args @("log", "--oneline", "--graph", "--decorate", "-n", "14") | Out-Null
}
finally {
  Pop-Location
  if ($Cleanup) {
    Remove-Item -Recurse -Force $sandbox -ErrorAction SilentlyContinue
    Write-Host "`nCleaned up sandbox directory: $sandbox"
  }
  else {
    Write-Host "`nSandbox repo preserved for inspection at:" -ForegroundColor Green
    Write-Host "  cd `"$sandbox`"" -ForegroundColor Green
  }
}

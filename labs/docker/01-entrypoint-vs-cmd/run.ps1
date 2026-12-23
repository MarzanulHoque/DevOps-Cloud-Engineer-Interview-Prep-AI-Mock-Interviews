# Lab 01 — ENTRYPOINT vs CMD & Exec vs Shell PID 1 Demo (PowerShell)
# Run from: labs/docker/01-entrypoint-vs-cmd/
$ErrorActionPreference = 'Stop'

Write-Host "`n=== Part 1: ENTRYPOINT + CMD Argument Overriding ===" -ForegroundColor Cyan

Write-Host "`n[1/4] Build my-ping image..."
docker build -t my-ping .

Write-Host "`n[2/4] Run with default CMD (-c 3 1.1.1.1)..."
docker run --rm my-ping

Write-Host "`n[3/4] Override CMD arguments (-c 1 8.8.8.8) while keeping ENTRYPOINT..."
docker run --rm my-ping -c 1 8.8.8.8

Write-Host "`n[4/4] Override ENTRYPOINT completely (--entrypoint sh)..."
docker run --rm --entrypoint sh my-ping -c "echo overridden"

Write-Host "`n=== Part 2: Exec Form vs Shell Form (PID 1 & SIGTERM) ===" -ForegroundColor Cyan

Write-Host "`n[1/2] Testing Dockerfile.exec (Node is PID 1 -> fast SIGTERM exit 0)..."
docker build -f Dockerfile.exec -t sigterm-exec .
docker rm -f sigterm-exec 2>$null | Out-Null
docker run -d --name sigterm-exec sigterm-exec | Out-Null
Start-Sleep -Seconds 1
docker logs sigterm-exec
$execTime = Measure-Command { docker stop sigterm-exec | Out-Null }
$execExit = docker inspect -f '{{.State.ExitCode}}' sigterm-exec
docker logs sigterm-exec | Select-Object -Last 2
Write-Host ("exec stop duration: {0:N2}s | exit code: {1}" -f $execTime.TotalSeconds, $execExit) -ForegroundColor Green
docker rm sigterm-exec | Out-Null

Write-Host "`n[2/2] Testing Dockerfile.shell (/bin/sh is PID 1 -> hangs ~10s then SIGKILL 137)..."
docker build -f Dockerfile.shell -t sigterm-shell .
docker rm -f sigterm-shell 2>$null | Out-Null
docker run -d --name sigterm-shell sigterm-shell | Out-Null
Start-Sleep -Seconds 1
docker logs sigterm-shell
$shellTime = Measure-Command { docker stop sigterm-shell | Out-Null }
$shellExit = docker inspect -f '{{.State.ExitCode}}' sigterm-shell
docker logs sigterm-shell | Select-Object -Last 2
Write-Host ("shell stop duration: {0:N2}s | exit code: {1}" -f $shellTime.TotalSeconds, $shellExit) -ForegroundColor Yellow
docker rm sigterm-shell | Out-Null

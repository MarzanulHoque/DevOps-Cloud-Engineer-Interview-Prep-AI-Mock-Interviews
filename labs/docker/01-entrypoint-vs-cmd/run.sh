#!/usr/bin/env bash
# Lab 01 — ENTRYPOINT vs CMD & Exec vs Shell PID 1 Demo (Bash)
# Run from: labs/docker/01-entrypoint-vs-cmd/
set -euo pipefail

echo ""
echo "=== Part 1: ENTRYPOINT + CMD Argument Overriding ==="

echo ""
echo "[1/4] Build my-ping image..."
docker build -t my-ping .

echo ""
echo "[2/4] Run with default CMD (-c 3 1.1.1.1)..."
docker run --rm my-ping

echo ""
echo "[3/4] Override CMD arguments (-c 1 8.8.8.8) while keeping ENTRYPOINT..."
docker run --rm my-ping -c 1 8.8.8.8

echo ""
echo "[4/4] Override ENTRYPOINT completely (--entrypoint sh)..."
docker run --rm --entrypoint sh my-ping -c "echo overridden"

echo ""
echo "=== Part 2: Exec Form vs Shell Form (PID 1 & SIGTERM) ==="

echo ""
echo "[1/2] Testing Dockerfile.exec (Node is PID 1 -> fast SIGTERM exit 0)..."
docker build -f Dockerfile.exec -t sigterm-exec .
docker rm -f sigterm-exec >/dev/null 2>&1 || true
docker run -d --name sigterm-exec sigterm-exec >/dev/null
sleep 1
docker logs sigterm-exec
start_ts=$(date +%s)
docker stop sigterm-exec >/dev/null
end_ts=$(date +%s)
exec_exit=$(docker inspect -f '{{.State.ExitCode}}' sigterm-exec)
docker logs sigterm-exec | tail -n 2
echo "exec stop duration: $((end_ts - start_ts))s | exit code: ${exec_exit}"
docker rm sigterm-exec >/dev/null

echo ""
echo "[2/2] Testing Dockerfile.shell (/bin/sh is PID 1 -> hangs ~10s then SIGKILL 137)..."
docker build -f Dockerfile.shell -t sigterm-shell .
docker rm -f sigterm-shell >/dev/null 2>&1 || true
docker run -d --name sigterm-shell sigterm-shell >/dev/null
sleep 1
docker logs sigterm-shell
start_ts=$(date +%s)
docker stop sigterm-shell >/dev/null
end_ts=$(date +%s)
shell_exit=$(docker inspect -f '{{.State.ExitCode}}' sigterm-shell)
docker logs sigterm-shell | tail -n 2
echo "shell stop duration: $((end_ts - start_ts))s | exit code: ${shell_exit}"
docker rm sigterm-shell >/dev/null

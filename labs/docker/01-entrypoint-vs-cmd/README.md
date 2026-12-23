# Lab 01 — `ENTRYPOINT` vs `CMD` & Exec vs Shell Form (`SIGTERM` / PID 1)

> **Syllabus mapping:** Lecture `s03-l11` — *"02 03 What is the difference between ENTRYPOINT and CMD in a Dockerfile?"*
> **Companion guide:** [study-guide/02-docker.md](../../../study-guide/02-docker.md#2-building-images--dockerfile-best-practices) · Mock Round: `s14-rp02`

## What You Will Prove Hands-On

1. **`ENTRYPOINT` + `CMD` composition:** `ENTRYPOINT` locks the executable (`ping`), while `CMD` supplies default flags that trailing `docker run` arguments override cleanly.
2. **`--entrypoint` override:** Even `ENTRYPOINT` can be replaced at runtime for debugging.
3. **Exec form vs Shell form (`SIGTERM` & PID 1):**
   - **Exec form** (`ENTRYPOINT ["node", "server.js"]`) runs `node` as **PID 1**. `docker stop` delivers `SIGTERM` directly to Node, triggering graceful shutdown in **< 1s** with exit code **`0`**.
   - **Shell form** (`ENTRYPOINT node server.js`) wraps the command in `/bin/sh -c "node server.js"`. `/bin/sh` sits at **PID 1**, ignores/does not forward `SIGTERM`, causes `docker stop` to hang for the full **10s** grace period, and ends in `SIGKILL` (exit code **`137`**).

---

## Files in This Lab

| File | Purpose |
|---|---|
| `Dockerfile` | `alpine:3.21` image with `ENTRYPOINT ["ping"]` and `CMD ["-c", "3", "1.1.1.1"]` |
| `server.js` | Zero-dependency Node HTTP server logging `process.pid` and handling `SIGTERM` |
| `Dockerfile.exec` | `node:22-alpine` using JSON **exec form** `ENTRYPOINT ["node", "server.js"]` |
| `Dockerfile.shell` | `node:22-alpine` using **shell form** `ENTRYPOINT node server.js` |
| `run.ps1` / `run.sh` | Copy-ready demo scripts for Windows PowerShell and Bash |

---

## Part 1 — `ENTRYPOINT` + `CMD` Argument Overriding

Change into this directory first:

```bash
cd labs/docker/01-entrypoint-vs-cmd
```

### Step 1: Build the `my-ping` image

```bash
docker build -t my-ping .
```

### Step 2: Run with default `CMD`

```bash
docker run --rm my-ping
```

Because no arguments were passed after `my-ping`, Docker executes `ping -c 3 1.1.1.1`:

```text
PING 1.1.1.1 (1.1.1.1): 56 data bytes
64 bytes from 1.1.1.1: seq=0 ttl=57 time=11.4 ms
64 bytes from 1.1.1.1: seq=1 ttl=57 time=11.1 ms
64 bytes from 1.1.1.1: seq=2 ttl=57 time=11.2 ms

--- 1.1.1.1 ping statistics ---
3 packets transmitted, 3 packets received, 0% packet loss
```

> **Offline / restricted ICMP note:** If ICMP ping is blocked on your network, the command still proves `ENTRYPOINT` + `CMD` resolution (`ping` attempts `1.1.1.1` then `8.8.8.8`).

### Step 3: Override `CMD` arguments (keeping `ENTRYPOINT`)

```bash
docker run --rm my-ping -c 1 8.8.8.8
```

Trailing arguments replace `CMD`, so Docker runs `ping -c 1 8.8.8.8`:

```text
PING 8.8.8.8 (8.8.8.8): 56 data bytes
64 bytes from 8.8.8.8: seq=0 ttl=115 time=13.8 ms

--- 8.8.8.8 ping statistics ---
1 packets transmitted, 1 packets received, 0% packet loss
```

### Step 4: Override `ENTRYPOINT` itself

```bash
docker run --rm --entrypoint sh my-ping -c "echo overridden"
```

Expected output:

```text
overridden
```

Notice `--entrypoint` appears **before** the image name (`my-ping`), while arguments to the new entrypoint (`-c "echo overridden"`) appear **after** the image name.

---

## Part 2 — Exec Form vs Shell Form (`SIGTERM` & PID 1)

### Step 5: Test `Dockerfile.exec` (Exec Form)

```bash
docker build -f Dockerfile.exec -t sigterm-exec .
docker run -d --name sigterm-exec sigterm-exec
docker logs sigterm-exec
```

Expected startup log (`PID=1`):

```text
[server] Listening on http://0.0.0.0:3000 | PID=1 PPID=0
[server] Running as PID 1 — will receive SIGTERM directly on `docker stop`.
```

Now stop and inspect exit code:

```bash
time docker stop sigterm-exec
docker logs sigterm-exec
docker inspect -f '{{.State.ExitCode}}' sigterm-exec
docker rm sigterm-exec
```

Expected output (< 1 second, clean exit `0`):

```text
[server] Received SIGTERM (PID 1). Shutting down gracefully...
[server] Clean shutdown complete (PID 1). Exiting 0.
0
```

*(On PowerShell, use `Measure-Command { docker stop sigterm-exec }` instead of `time`, or run `./run.ps1`.)*

### Step 6: Test `Dockerfile.shell` (Shell Form)

```bash
docker build -f Dockerfile.shell -t sigterm-shell .
docker run -d --name sigterm-shell sigterm-shell
docker logs sigterm-shell
```

Expected startup log (`PID` is **not** `1` because `/bin/sh` is PID 1):

```text
[server] Listening on http://0.0.0.0:3000 | PID=7 PPID=1
[server] NOT running as PID 1 — a parent shell (/bin/sh) may swallow SIGTERM!
```

Now stop and watch the 10-second hang:

```bash
time docker stop sigterm-shell
docker logs sigterm-shell
docker inspect -f '{{.State.ExitCode}}' sigterm-shell
docker rm sigterm-shell
```

Expected result (~10 seconds, `SIGKILL` exit `137` — **no** graceful shutdown log line):

```text
real    0m10.21s
137
```

---

## Interview Takeaways (Spoken-Ready)

1. **`ENTRYPOINT` vs `CMD`:** Use `ENTRYPOINT` for the fixed binary (`["ping"]` or `["node", "server.js"]`) and `CMD` for overridable default arguments (`["-c", "3", "1.1.1.1"]`). Passing args to `docker run <image> <args>` replaces `CMD` and appends them to `ENTRYPOINT`.
2. **Always prefer JSON exec form:** Shell form (`ENTRYPOINT node server.js`) spawns `/bin/sh -c`, stealing PID 1 and swallowing `SIGTERM`. That breaks graceful shutdowns during rolling Kubernetes/ECS deployments and adds an avoidable 10–30s delay plus `SIGKILL` (`137`) errors.
3. **Emergency debugging trick:** If a production image locks `ENTRYPOINT`, inspect its filesystem without running the app using `docker run --rm -it --entrypoint sh <image>`.
4. **Bonus follow-up (`tini` / `--init`):** If a shell wrapper script *must* be used (e.g., to run pre-start setup), use `exec "$@"` at the end of the entrypoint script so the app replaces `sh` as PID 1, or run with `--init` / `tini` for signal forwarding and zombie process reaping.

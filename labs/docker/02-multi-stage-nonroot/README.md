# Lab 02 — Multi-Stage Builds, `.dockerignore`, Non-Root Runtime, Healthcheck & Trivy

> **Syllabus mapping:**
> - `s03-l15`: Multi-stage builds & image size reduction
> - `s03-l17`: `.dockerignore` for fast, leak-free build contexts
> - `s05-l03`, `s05-l04`, `s05-l05`, `s05-l06`: Container security, non-root `USER`, dropping Linux capabilities
> - `s05-l07`, `s05-l11`: `HEALTHCHECK` & CVE scanning with `trivy image`
> **Companion guide:** [study-guide/02-docker.md](../../../study-guide/02-docker.md#6-container-security--supply-chain) · Mock Rounds: `s14-rp02`, `s14-rp03`, `s14-rp07`

## Files in This Lab

| File | Purpose |
|---|---|
| `package.json` | Zero-dependency manifest with a `build` script emitting `build/manifest.json` |
| `app.js` | Pure `node:http` server on port `3000` with `/healthz` (`200 ok`) and UID/PID status on `/` |
| `.dockerignore` | Excludes `node_modules`, `.git`, `.env`, `*.log` from the build context |
| `Dockerfile` | Two-stage build: `node:22` `builder` (`npm prune --omit=dev`) -> `node:22-alpine` non-root `runtime` |

---

## Step-by-Step Walkthrough

Change into this directory first:

```bash
cd labs/docker/02-multi-stage-nonroot
```

### Step 1: Verify `.dockerignore` protects secrets and keeps context tiny (`s03-l17`)

Create temporary throwaway files that must **never** enter the image:

```bash
echo "SECRET_TOKEN=do-not-leak" > .env
echo "debug noise" > debug.log
```

Because `.dockerignore` lists `.env` and `*.log`, Docker will not even upload those files to the build daemon.

### Step 2: Compare single-stage (`builder`) vs multi-stage (`runtime`) image sizes (`s03-l15`)

Build only Stage 1 (`node:22` full Debian image) first, then build the final multi-stage `runtime` image (`node:22-alpine`):

```bash
docker build --target builder -t app-fat:dev .
docker build -t app-secure:1.0.0 .
docker images "app-*"
```

Expected size comparison (approximate, varies slightly by patch release/arch):

```text
REPOSITORY    TAG      IMAGE ID       SIZE
app-secure    1.0.0    ...            ~150MB
app-fat       dev      ...            ~1.12GB
```

That is an **~85% size reduction**—and far fewer OS packages/CVEs shipped to production.

### Step 3: Verify non-root user (`id`) (`s05-l05`)

Confirm the container runs as `appuser`, never `root` (`uid=0`):

```bash
docker run --rm app-secure:1.0.0 id
```

Expected output (exact UID/GID may vary slightly by Alpine version, always non-zero):

```text
uid=100(appuser) gid=101(appgroup) groups=101(appgroup)
```

Also verify `.env` was excluded by `.dockerignore`:

```bash
docker run --rm app-secure:1.0.0 ls -la /app
```

### Step 4: Run hardened with dropped capabilities & verify `HEALTHCHECK` (`s05-l04`, `s05-l06`, `s05-l07`)

Because the app binds unprivileged port `3000` (> 1024), it needs **zero Linux capabilities** and no writable root filesystem:

```bash
docker run -d --name secure-api -p 3000:3000 \
  --cap-drop=ALL \
  --read-only \
  --tmpfs /tmp \
  --security-opt=no-new-privileges:true \
  app-secure:1.0.0
```

Wait ~5–15 seconds, then check health status and endpoints:

```bash
docker inspect --format '{{.State.Health.Status}}' secure-api
docker ps --filter name=secure-api
curl -i http://localhost:3000/healthz
curl -s http://localhost:3000/
```

Expected outputs:

```text
healthy
HTTP/1.1 200 OK
ok
```

And `/` returns JSON showing `"uid": 100` (non-root) and `"build": { ... }` from Stage 1!

### Step 5: Scan images with Trivy (`s05-l09`, `s05-l10`, `s05-l11`)

Compare CVE findings between the fat Debian builder and the minimal Alpine runtime:

```bash
trivy image app-fat:dev
trivy image app-secure:1.0.0
```

Or run a CI quality gate that fails the pipeline if any fixable `HIGH` or `CRITICAL` CVE exists:

```bash
trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 app-secure:1.0.0
```

> **No local `trivy` binary?** Run Trivy directly as a container:
> `docker run --rm -v /var/run/docker.sock:/var/run/docker.sock aquasec/trivy:latest image --severity HIGH,CRITICAL app-secure:1.0.0`

### Step 6: Cleanup

```bash
docker rm -f secure-api
docker rmi app-fat:dev app-secure:1.0.0
rm -f .env debug.log
```

---

## Interview Takeaways (Spoken-Ready)

1. **Why multi-stage builds matter:** Separating `builder` (`node:22`, compilers, `devDependencies`) from `runtime` (`node:22-alpine`, pruned artifacts only) cuts image size dramatically (~1.1 GB -> ~150 MB), speeds up pulls on EKS/AKS/GKE nodes, and removes shells/build tools attackers rely on.
2. **Why `.dockerignore` is a security control too:** Besides shrinking the build context and improving cache hits, `.dockerignore` stops `.env`, `.git`, SSH keys, and local logs from ever leaking into build layers via `COPY . .`.
3. **Defense in depth at runtime:** Non-root `USER appuser` + `--cap-drop=ALL` + `--read-only` + `--security-opt=no-new-privileges:true` limits blast radius even if an application vulnerability yields RCE.
4. **Why `HEALTHCHECK` matters:** PID 1 staying alive doesn't prove the server isn't deadlocked; `HEALTHCHECK` tests `/healthz` actively and exposes `healthy`/`unhealthy` to Docker and orchestrators.

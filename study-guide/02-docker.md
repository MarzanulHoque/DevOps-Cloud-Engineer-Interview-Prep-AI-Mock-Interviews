# 02 — Docker & Containers (Sections 3–6)

> **Syllabus scope:** Section 3 (*Docker Basics*), Section 4 (*Volumes & Networking*), Section 5 (*Security, Compose & Internals*), and Section 6 (*Docker Cheat Sheet*).  
> **Companion resources:** [Cheat Sheet → Docker](08-cheatsheets.md#docker) · [Mock Interviews (`s14-rp01..09`)](07-mock-interview-playbook.md#docker-rounds) · [Progress Tracker](../PROGRESS.md)

---

## 1. Container Fundamentals & Architecture

Before containers, teams either ran one app per bare-metal server (wasting hardware) or one app per Virtual Machine (heavy guest OS overhead, slow boot, "works on my machine" drift if VMs were patched manually). Containers package **application code + runtime + libraries** and share the **host Linux kernel** while isolating processes with kernel namespaces and cgroups.

### VM vs Container Comparison

| Dimension | Virtual Machine (VM) | Container |
|---|---|---|
| **Virtualization layer** | Hypervisor virtualizes *hardware* | Container runtime isolates *processes* on shared host OS kernel |
| **Guest OS** | Full OS kernel per VM (GBs) | No guest kernel; image contains user-space libs only (MBs) |
| **Startup time** | Tens of seconds to minutes | Milliseconds to ~1–2 seconds |
| **Isolation boundary** | Strong hardware/hypervisor boundary | Kernel namespaces + cgroups (weaker than VM; harden with non-root/seccomp or gVisor/Kata for untrusted multitenancy) |
| **Density & overhead** | Lower density, higher RAM/CPU overhead | High density, near-native performance |
| **OS mixing** | Linux & Windows VMs on same host | Linux containers need a Linux kernel (Windows containers need Windows kernel) |

### Container Architecture (Docker Engine)

```text
docker CLI ──REST/Unix socket──► dockerd (Docker Daemon: images, networks, volumes, API)
                                      │
                                  containerd (high-level runtime: pull, snapshots, lifecycle)
                                      │
                                containerd-shim (keeps container alive if dockerd restarts)
                                      │
                                     runc (low-level OCI runtime: creates namespaces/cgroups & execs process)
                                      │
                               [ Container Process ]
```

**Sequence when running `docker run nginx:1.27`:**
1. `docker` CLI calls `dockerd` over `/var/run/docker.sock`.
2. If the image is missing locally, `dockerd` instructs `containerd` to pull its OCI manifest and compressed layers from the registry (e.g., Docker Hub, ECR, ACR, Artifact Registry).
3. Layers are unpacked into a copy-on-write **OverlayFS** filesystem (read-only image layers + thin writable container layer).
4. `containerd-shim` invokes `runc` to set up Linux **namespaces**, **cgroups**, rootfs (`pivot_root`), and virtual network interfaces (`veth` pair attached to bridge).
5. `runc` starts the container's PID 1 process and exits; the shim stays parented to supervise stdio and exit code.

---

## 2. Building Images & Dockerfile Best Practices

### `ENTRYPOINT` vs `CMD`

| Form | Behavior | Overridden by `docker run <img> <args>`? | Typical Use |
|---|---|---|---|
| `ENTRYPOINT ["node", "server.js"]` | Fixed executable (PID 1 in exec form) | No (only with `--entrypoint`) | Executable/CLI wrapper images where args always belong to the binary |
| `CMD ["--port", "3000"]` | Default arguments (or default command if no `ENTRYPOINT`) | **Yes** — replaced by trailing args | Default flags or command users may override |
| **Shell form** (`CMD node server.js`) | Wrapped in `/bin/sh -c "..."` | Replaces shell command | **Avoid** — `sh` becomes PID 1 and swallows `SIGTERM`, causing 10s stop delays |

**Rule of thumb:** Always use **JSON exec form** (`["binary", "arg1"]`) so your app runs as PID 1 and receives `SIGTERM` cleanly. Combine `ENTRYPOINT` (executable) + `CMD` (default args).

### `ADD` vs `COPY`

- **`COPY`** (preferred 99% of the time): Predictably copies local files/dirs from the build context into the image.
- **`ADD`**: Same as `COPY`, *plus* auto-extracts local tarballs (`.tar.gz`) and can fetch remote URLs (without checksum validation unless using `--checksum`). It also bloats layer size because the downloaded file can't be cleaned in the same step cleanly. Use `COPY`, or `curl`/`RUN tar` when fetching remote archives.

### Layer Caching, `.dockerignore`, Tagging & Multi-Stage Builds

Docker caches each instruction (`FROM`, `RUN`, `COPY`) as an immutable layer. If a layer changes, **every subsequent layer cache is invalidated**.

- Order instructions from **least-frequently changed** (base image, OS packages, lockfiles + dependency install) to **most-frequently changed** (application source code).
- Always add a **`.dockerignore`** (`node_modules`, `.git`, `*.env`, `dist`, `tests`, `README.md`) so the build context stays tiny, builds are fast, and secrets are never accidentally sent to the daemon or copied via `COPY . .`.
- **Tagging:** Never deploy `:latest` in production (it is mutable and breaks deterministic rollbacks). Tag with immutable CI identifiers like git SHA (`payments:sha-9f31c2`), semantic version (`payments:1.4.2`), and pin by **SHA256 digest** for strict reproducibility.
- **Immutability:** You cannot truly "edit" an existing image layer. To change an image, edit the `Dockerfile`, rebuild, and push a new tag/digest. (Running `docker commit` on a mutated container creates non-reproducible "snowflake" images—avoid in production.)

**Production multi-stage Dockerfile (Node.js — prunes `devDependencies` + runs non-root):**

```dockerfile
# Stage 1: Build & prune dev dependencies
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

# Stage 2: Minimal hardened runtime
FROM node:22-alpine AS runtime
WORKDIR /app
RUN addgroup -S appgrp && adduser -S appuser -G appgrp
COPY --from=builder --chown=appuser:appgrp /app/dist ./dist
COPY --from=builder --chown=appuser:appgrp /app/node_modules ./node_modules
COPY --from=builder --chown=appuser:appgrp /app/package.json ./package.json
USER appuser
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/health || exit 1
ENTRYPOINT ["node"]
CMD ["dist/server.js"]
```

**Minimal base images:** `alpine` (~5 MB, musl libc — watch for native C/Python wheel quirks), `distroless` (no shell/package manager — dramatically cuts CVE surface, great for Go/Java/Node runtime), `scratch` (0 MB, static Go/Rust binaries).

**Alternatives to writing Dockerfiles:** **Cloud Native Buildpacks** (Paketo/Heroku — auto-detect language & rebase base layers), **Jib** (Java Maven/Gradle daemonless layered images), **ko** (fast Go image builds), **Nix** (reproducible builds).

**OCI (Open Container Initiative):** Defines open specs for **image format**, **runtime (`runc`)**, and **distribution (registry API)**. Because Docker follows OCI, images built with BuildKit/Podman/Kaniko run unchanged on containerd, CRI-O, EKS, AKS, and GKE.

---

## 3. Container Lifecycle, Resource Limits & System Commands

```text
docker create ──► Created ──► docker start ──► Running ──► docker pause / unpause ──► Paused
                                                  │
                              docker stop (SIGTERM, grace 10s, then SIGKILL)
                                                  ▼
                                               Exited ──► docker rm ──► Removed
```

- **Resource limits:** Without limits, one runaway container can exhaust host RAM and trigger the Linux **OOM killer**.
  ```bash
  docker run -d --name api \
    -p 8080:3000 \
    --memory=512m --memory-swap=512m \
    --cpus=1.0 \
    --restart=unless-stopped \
    myrepo/api:1.4.2
  ```
- **Observability / system diagnostics:**
  - `docker ps -a` (running & exited containers with exit codes)
  - `docker logs -f --tail 100 api` (stream logs)
  - `docker stats` (live CPU, RAM, network I/O, block I/O)
  - `docker events` (real-time daemon events: `start`, `die`, `oom`, `health_status`)
  - `docker system df` (disk usage by images, containers, volumes, build cache)
  - `docker info` / `docker inspect <container>` (runtime config, mounts, IPs, `State.OOMKilled`, `ExitCode`)

---

## 4. Data Persistence & Volumes

A container's writable OverlayFS layer is **ephemeral**—it is deleted when the container is removed (`docker rm`). To persist data across container restarts or replacements, mount storage outside the union filesystem:

| Storage Option | Managed by | Host Path Known? | Portability & Backups | Typical Use |
|---|---|---|---|---|
| **Named Volume** | Docker (`/var/lib/docker/volumes/...`) | Abstracted by Docker | Best — portable, supports volume drivers (NFS, cloud EBS/EFS/Azure Files), safe backups | Databases, persistent app state in prod/local |
| **Bind Mount** | Host OS / user | Explicit host path (e.g., `./src:/app/src`) | Tightly coupled to host directory structure & permissions | Local dev hot-reload, mounting host config/certs |
| **`tmpfs` Mount** | Host RAM (Linux only) | In-memory only | Never written to disk; gone on stop | Ephemeral secrets, scratch caches |

- **Sharing data:** Multiple containers can mount the same named volume simultaneously (ensure app-level locking or use read-only `:ro` mounts for readers).
- **Recovering deleted container data:** If the container used a **named volume** (and you didn't run `docker rm -v` or `docker volume prune`), the volume survives! Just start a new container mounting the same volume name.
- **Volume drivers:** Plugins extend volumes beyond local disk (e.g., NFS, SMB, cloud block/file storage drivers).

---

## 5. Docker Networking & Service Discovery

| Driver | Scope | Isolation / DNS | Use Case |
|---|---|---|---|
| **User-defined `bridge`** | Single host | Isolated per network; **embedded Docker DNS (`127.0.0.11`) resolves container names** | Recommended default for multi-container apps |
| **Default `bridge` (`docker0`)** | Single host | **No automatic name-based DNS** (IPs only) | Avoid for multi-container communication |
| **`host`** | Single host | Shares host network stack (no port mapping, port collisions possible) | Low-latency edge proxies, host monitoring agents |
| **`none`** | Single host | Loopback only, zero network | Air-gapped batch jobs, maximum isolation |
| **`overlay`** | Multi-host | VXLAN tunnel across Docker Swarm nodes | Legacy Swarm clusters (Kubernetes uses CNI instead) |

- **Network isolation & multi-homing:** Place `web` and `api` on `frontend-net`, and `api` and `db` on `backend-net`. Connect `api` to both (`docker network connect backend-net api`). Now `web` **cannot** reach `db` directly—even on the same host!
- **Two containers on different networks:** Cannot communicate directly by IP or DNS unless attached to a shared network or routed through published host ports.

---

## 6. Container Security & Supply Chain

Because containers share the host kernel, a container escape affects the whole node. Apply **defense in depth**:

1. **Run as non-root:** Create a dedicated UID/GID in the Dockerfile and set `USER 10001` (or `appuser`). Avoid running services as UID 0.
2. **Drop Linux capabilities:** Containers start with a reduced capability set, but best practice is drop everything and add back only what is required:
   ```bash
   docker run --cap-drop=ALL --cap-add=NET_BIND_SERVICE --read-only \
     --security-opt=no-new-privileges:true myrepo/api:1.4.2
   ```
3. **Read-only root filesystem:** Add `--read-only` and mount `--tmpfs /tmp` for scratch writes so attackers cannot drop binaries or modify app code at runtime.
4. **Health checks:** Use `HEALTHCHECK` in Dockerfile/Compose so orchestrators know whether the app is actually responsive (not just that PID 1 hasn't crashed).
5. **Image signing & trust:** **Docker Content Trust (DCT)** (Notary v1) is legacy/deprecated; modern pipelines prefer **Sigstore Cosign** (keyless OIDC signing) or **Notation** (Notary Project v2) alongside SBOM attestation.
6. **CVEs & scanning with Trivy:** A **CVE** (Common Vulnerabilities and Exposures) is a uniquely numbered publicly disclosed security flaw. Scan images in CI *and* on a schedule (new CVEs appear in old images even without code changes):
   ```bash
   trivy image --severity HIGH,CRITICAL --exit-code 1 myrepo/api:1.4.2
   ```
7. **Secrets hygiene:** Never bake secrets into `ENV`, `ARG`, or `COPY .env`—they stay readable in `docker history` and image layers. Inject at runtime (secret mounts, Vault, cloud secrets managers).

---

## 7. Docker Compose vs Swarm vs Kubernetes

| Feature | Docker Compose | Docker Swarm | Kubernetes |
|---|---|---|---|
| **Scale** | Single host | Small multi-host clusters | Enterprise multi-node, multi-AZ |
| **Config format** | `compose.yaml` | Swarm stack YAML (Compose-like) | Declarative manifests / Helm / Kustomize |
| **Auto-scaling / ecosystem** | Manual (`--scale`) | Minimal ecosystem | Industry standard (HPA, Karpenter, Operators, GitOps) |
| **Best fit** | Local dev, CI integration tests, tiny single-VM apps | Simple homelab / tiny teams | Production microservices, HA, regulated workloads |

- **`.env` files in Compose:** Interpolate variables in `compose.yaml` (e.g., `${POSTGRES_PASSWORD}`), keeping environment-specific values out of YAML. **Never commit `.env` containing real secrets**—commit `.env.example`.

---

## 8. Runtime Internals: Namespaces & cgroups

Containers are *not* a kernel object—they are ordinary Linux processes constrained by two kernel features:
- **Namespaces (what a process can *see*):**
  - `PID` — isolated process ID tree (app thinks it is PID 1)
  - `NET` — isolated network interfaces, routing tables, ports
  - `MNT` — isolated filesystem mount points
  - `UTS` — isolated hostname and domain name
  - `IPC` — isolated inter-process communication (shared memory/semaphores)
  - `USER` — maps container UID 0 to unprivileged host UID (rootless containers)
- **cgroups / Control Groups (how much a process can *use*):** Enforces CPU quotas/shares, memory limits (triggers OOM kill if exceeded), PID count limits (prevents fork bombs), and block I/O throttling.

---

## 9. Troubleshooting Playbook (Container Won't Stay Running)

| Symptom / Exit Code | Likely Root Cause | Fast Check |
|---|---|---|
| Exit code `0` immediately | Foreground process exited (e.g., ran daemonized or empty `CMD`) | `docker inspect <id> --format '{{.Config.Cmd}}'` |
| Exit code `137` (`128 + 9`) | `SIGKILL` — usually **OOMKilled** or forced kill | `docker inspect <id> --format '{{.State.OOMKilled}}'` |
| Exit code `143` (`128 + 15`) | Graceful `SIGTERM` (stopped by user/orchestrator) | `docker events --since 10m` |
| Exit code `126` / `127` | Command not executable / binary not found (`PATH` or musl vs glibc mismatch) | Override entrypoint: `docker run --rm -it --entrypoint sh <img>` |
| `connection refused` | App listening on `127.0.0.1` instead of `0.0.0.0`, or wrong `-p host:container` | `docker port <id>` + check app bind address |
| DNS lookup fails | Containers are on the **default** `bridge` or different networks | `docker network inspect <net>` |

---

## 10. Quick Links to Docker Mock Interviews

Practice aloud with timer, hints, and rubric in [07-mock-interview-playbook.md](07-mock-interview-playbook.md#docker-rounds):

- [Part 1: Container Fundamentals & Architecture (`s14-rp01`)](07-mock-interview-playbook.md#s14-rp01)
- [Part 2: Building Docker Images (`s14-rp02`)](07-mock-interview-playbook.md#s14-rp02)
- [Part 3: Image Optimization & Standards (`s14-rp03`)](07-mock-interview-playbook.md#s14-rp03)
- [Part 4: Container Runtime & Management (`s14-rp04`)](07-mock-interview-playbook.md#s14-rp04)
- [Part 5: Data Persistence & Volumes (`s14-rp05`)](07-mock-interview-playbook.md#s14-rp05)
- [Part 6: Docker Networking (`s14-rp06`)](07-mock-interview-playbook.md#s14-rp06)
- [Part 7: Container Security (`s14-rp07`)](07-mock-interview-playbook.md#s14-rp07)
- [Part 8: Docker Compose & Multi-Container Applications (`s14-rp08`)](07-mock-interview-playbook.md#s14-rp08)
- [Part 9: Troubleshooting & Runtime Internals (`s14-rp09`)](07-mock-interview-playbook.md#s14-rp09)

---

## 11. Spoken-Ready Interview Q&A

**Q1: Why is `docker build` slow sometimes even when I changed only one line of code?**  
*A:* Docker invalidates the build cache from the first changed instruction downward. If `COPY . .` sits before `RUN npm ci`, changing any source file forces a full reinstall of dependencies. I fix that by copying `package*.json` first, running `npm ci`, and copying source code afterward, plus adding a tight `.dockerignore` so the build context stays small.

**Q2: My container exited with code 137. What does that mean and how do I confirm it?**  
*A:* Exit code 137 is `128 + 9` (`SIGKILL`). Most commonly the kernel OOM killer terminated the container for exceeding its memory cgroup limit. I confirm via `docker inspect <id> --format '{{.State.OOMKilled}}'` and `docker events`, then either fix the memory leak or right-size `--memory` and runtime heap flags (e.g., `NODE_OPTIONS=--max-old-space-size`).

**Q3: How do you run containers in the cloud across AWS, Azure, and GCP?**  
*A:* I match operational complexity to workload needs: for simple stateless containers I prefer serverless containers (**AWS Fargate/ECS**, **Azure Container Apps**, **GCP Cloud Run**); for multi-service platforms needing Kubernetes APIs, GitOps, or custom operators I choose managed Kubernetes (**EKS**, **AKS**, **GKE**); and images live in **ECR**, **ACR**, or **Artifact Registry**.

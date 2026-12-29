# 07 — Mock Interview Playbook (All 51 Role Play Rounds)

> Auto-generated from [`app/data/mock-interviews.json`](../app/data/mock-interviews.json) by [`scripts/generate-docs.mjs`](../scripts/generate-docs.mjs). Do not edit manually; re-run `node scripts/generate-docs.mjs` after data changes.

Use these 51 structured mock interview rounds aloud (or with a partner / timer) alongside the interactive simulator in `app/`. Each round includes a realistic scenario, ordered core questions with hints, interviewer follow-ups, a self-scoring rubric, and a collapsible model answer.

**Related Study Guides:** [Docker](02-docker.md) · [Kubernetes](03-kubernetes.md) · [Cloud (AWS/Azure/GCP)](04-cloud-aws-azure-gcp.md) · [Terraform](05-terraform-iac.md) · [Git & GitHub](06-git-github.md) · [Cheat Sheets](08-cheatsheets.md)

## Round Overview

| Domain | Rounds | Sections | Total Target Time | Study Guide |
|---|---:|---|---:|---|
| [Docker](#docker-rounds) | 9 | 14 | 89 min | [02-docker.md](02-docker.md) |
| [Kubernetes](#kubernetes-rounds) | 21 | 7, 15 | 214 min | [03-kubernetes.md](03-kubernetes.md) |
| [AWS, Azure & GCP Cloud](#cloud-rounds) | 10 | 16 | 109 min | [04-cloud-aws-azure-gcp.md](04-cloud-aws-azure-gcp.md) |
| [Terraform & IaC](#terraform-rounds) | 6 | 17 | 61 min | [05-terraform-iac.md](05-terraform-iac.md) |
| [Git & GitHub](#git-rounds) | 5 | 18 | 47 min | [06-git-github.md](06-git-github.md) |
| **Total** | **51** | **7, 14–18** | **520 min** | — |

<a id="docker-rounds"></a>

## Docker (9 Rounds)

**Jump to round:**

- [`s14-rp01` — Docker Mock Interview - Part 1: Container Fundamentals & Architecture](#s14-rp01) *(core, 10 min)*
- [`s14-rp02` — Docker Mock Interview - Part 2: Building Docker Images](#s14-rp02) *(core, 10 min)*
- [`s14-rp03` — Docker Mock Interview - Part 3: Image Optimization & Standards](#s14-rp03) *(intermediate, 10 min)*
- [`s14-rp04` — Docker Mock Interview - Part 4: Container Runtime & Management](#s14-rp04) *(core, 9 min)*
- [`s14-rp05` — Docker Mock Interview - Part 5: Data Persistence & Volumes](#s14-rp05) *(core, 9 min)*
- [`s14-rp06` — Docker Mock Interview - Part 6: Docker Networking](#s14-rp06) *(intermediate, 10 min)*
- [`s14-rp07` — Docker Mock Interview - Part 7: Container Security](#s14-rp07) *(advanced, 11 min)*
- [`s14-rp08` — Docker Mock Interview - Part 8: Docker Compose & Multi-Container Applications](#s14-rp08) *(core, 9 min)*
- [`s14-rp09` — Docker Mock Interview - Part 9: Troubleshooting & Runtime Internals](#s14-rp09) *(advanced, 11 min)*

<a id="s14-rp01"></a>

### s14-rp01: Docker Mock Interview - Part 1: Container Fundamentals & Architecture

- **ID:** `mock-s14-rp01` · **Section:** 14 · **Domain:** Docker · **Difficulty:** `core` · **Recommended Time:** 10 min

#### Scenario

You're interviewing for a Mid-Level DevOps Engineer role at a fintech company migrating legacy Java monoliths from VMware VMs to containers. The hiring manager wants to verify you actually understand Linux container internals rather than just parroting 'containers are lightweight VMs.'

#### Core Questions

1. **Under the hood on Linux, how do containers isolate processes and enforce resource limits without running a separate guest OS kernel?**
   - *Hint:* Explain Linux namespaces (PID, NET, MNT, UTS, IPC, USER, CGROUP), control groups (cgroups v2), union/overlay filesystems (overlay2), and seccomp/capabilities.
2. **Trace the Docker architecture: what is the difference between `docker` CLI, `dockerd`, `containerd`, `containerd-shim`, and `runc`?**
   - *Hint:* CLI -> REST/socket -> dockerd -> containerd (image/lifecycle) -> shim (keeps stdio/exit status if daemon restarts) -> runc (creates OCI container via syscalls).
3. **When would you *still* choose a VM (or microVM like Firecracker/Kata) over a standard shared-kernel container?**
   - *Hint:* Untrusted multi-tenant code execution, different OS kernels (Windows vs Linux), strict regulatory kernel isolation, or legacy monolithic OS dependencies.

#### Follow-Up Questions

- What happens to running containers if `dockerd` crashes or gets upgraded?
- If a container has a kernel panic or exploits a Linux kernel vulnerability, what is the blast radius compared to a VM?

#### Self-Scoring Rubric

- [ ] Distinguishes containers from VMs accurately (shared host kernel vs hypervisor + guest OS).
- [ ] Names Linux primitives concretely: namespaces (visibility isolation), cgroups (CPU/memory/PIDs quotas), overlayfs (layered filesystem).
- [ ] Explains Docker's modular runtime stack (`docker` CLI -> `dockerd` -> `containerd` -> `containerd-shim` -> `runc`).
- [ ] Identifies `containerd-shim` as the reason live containers survive `dockerd` restarts (only with `"live-restore": true` in `daemon.json`).
- [ ] Articulates realistic scenarios where VMs or microVMs remain preferable (strong multi-tenant isolation, untrusted code, mixed kernels).

<details>
<summary>Model Answer</summary>

**Summary:** A Linux container is not a mini VM—it is an ordinary host process wrapped in Linux namespaces for visibility isolation, cgroups for resource accounting and limits, an OverlayFS root filesystem, and capability/seccomp restrictions, all sharing the host kernel. Docker layers a developer-friendly CLI and daemon over `containerd`, `containerd-shim`, and OCI runtime `runc`.

**Key Talking Points:**

- Namespaces isolate *what a process can see* (PID, NET, MNT, UTS, IPC, USER, CGROUP). Cgroups limit *how much it can use* (CPU shares/quotas, memory hard/soft limits, PIDs).
- Union filesystem (`overlay2`) stacks read-only image layers beneath a thin copy-on-write container layer for fast startup and disk reuse.
- Runtime stack: `docker` CLI calls `dockerd` over `/var/run/docker.sock` -> `dockerd` delegates lifecycle to `containerd` -> `containerd-shim` spawns `runc` -> `runc` sets up namespaces/cgroups, execs the entrypoint, and exits.
- Because `containerd-shim` stays alive as the container's parent, `dockerd` can restart without killing running containers (when live-restore is enabled).
- Security blast radius: shared kernel means kernel exploits can escape to the host; use Firecracker/Kata microVMs or VMs for untrusted multi-tenant workloads.

**Sample Spoken Response:**

The cleanest way to think about a container is as an isolated Linux process sharing the host kernel, not a tiny virtual machine. VMs virtualize hardware with a hypervisor and boot a full guest OS kernel. Containers skip that entirely and rely on Linux kernel primitives: namespaces control what the process can *see*—its own PID tree, network interfaces, mounts, hostname, and IPC—while cgroups control what it can *consume* in CPU, memory, I/O, and PIDs. OverlayFS stacks immutable image layers under one thin writable layer so images share disk and start in milliseconds.

In Docker's architecture, the `docker` CLI talks over a Unix socket to `dockerd`, which delegates image pulling and container lifecycle to `containerd`. `containerd` launches a lightweight `containerd-shim` per container, which invokes `runc` to make the Linux syscalls that build the namespaces and cgroups. Once the process starts, `runc` exits and the shim stays behind to hold stdio and report exit codes—meaning `dockerd` can restart without tearing down containers—as long as `"live-restore": true` is set in `daemon.json`. Without it, a daemon restart stops them. Where I'd still pick a VM or microVM like Firecracker is untrusted multi-tenant workloads or strict compliance isolation where sharing a single kernel isn't acceptable.

</details>

---

<a id="s14-rp02"></a>

### s14-rp02: Docker Mock Interview - Part 2: Building Docker Images

- **ID:** `mock-s14-rp02` · **Section:** 14 · **Domain:** Docker · **Difficulty:** `core` · **Recommended Time:** 10 min

#### Scenario

Your CI pipeline takes 14 minutes to rebuild a Node.js API image even when only a single line in `src/routes.ts` changes, and developers keep getting confused when passing runtime flags to `docker run`. Walk through how Dockerfile builds work and how you'd fix this.

#### Core Questions

1. **Why does instruction ordering inside a Dockerfile dramatically impact build speed, and how does BuildKit layer caching work?**
   - *Hint:* Each instruction creates a cached layer; once a layer's inputs change, every subsequent layer invalidates. Copy manifests & install deps before copying full source.
2. **Explain the difference between `CMD` and `ENTRYPOINT`—and exec form vs shell form—with a practical example of signal handling.**
   - *Hint:* Exec form runs the app directly as PID 1 (receives SIGTERM); shell form wraps in `/bin/sh -c` which swallows signals. Combining `ENTRYPOINT` + `CMD` sets fixed binary + default args.
3. **What are the differences between `COPY` and `ADD`, and how does `.dockerignore` improve both build speed and security?**
   - *Hint:* `ADD` auto-extracts tarballs and fetches remote URLs (unexpected side effects); prefer `COPY`. `.dockerignore` shrinks build context and keeps `.git`/`.env`/`node_modules` out of layers.

#### Follow-Up Questions

- What happens if you delete a 500 MB installer file in a later `RUN rm ...` instruction instead of the same `RUN` layer?
- If someone commits a secret in `ENV` or `RUN echo $TOKEN > file` and removes it in the next layer, is it safe? How should build-time secrets be passed instead?

#### Self-Scoring Rubric

- [ ] Correctly explains layer caching invalidation and ordering dependencies before volatile source code.
- [ ] Distinguishes `ENTRYPOINT` vs `CMD` and exec form vs shell form, specifically noting PID 1 and `SIGTERM` delivery.
- [ ] Recommends `COPY` over `ADD` except for intentional local archive extraction, and explains `.dockerignore` for speed and leak prevention.
- [ ] Explains why deleting files in a subsequent layer does *not* shrink total image size.
- [ ] Identifies BuildKit `--mount=type=secret` (and cache mounts) for safe, fast builds instead of baking secrets into `ARG`/`ENV`.

<details>
<summary>Model Answer</summary>

**Summary:** Docker images are built as content-addressed immutable layers, so build speed depends on putting rarely changing instructions (OS packages, lockfiles, dependency installs) ahead of volatile application code and keeping build context small with `.dockerignore`. At runtime, exec-form `ENTRYPOINT`/`CMD` ensures clean PID 1 signal handling and predictable argument overrides.

**Key Talking Points:**

- Order layers from least-frequently changed to most-frequently changed: `COPY package*.json ./` -> `RUN npm ci` -> `COPY . .`. Never copy the entire repo before installing deps.
- `.dockerignore` prevents sending `.git`, `node_modules`, build artifacts, and `.env` files into the build context, speeding builds and avoiding accidental secret leaks.
- Exec form (`["node", "server.js"]`) runs as PID 1 so `SIGTERM` triggers graceful shutdown; shell form wraps `/bin/sh -c` which can swallow signals. `ENTRYPOINT` locks the executable while `CMD` supplies overridable defaults.
- Prefer `COPY` over `ADD` for clarity; `ADD` silently unpacks local tarballs and can pull URLs without cache guarantees and with no verification by default; Dockerfile 1.6+ supports `ADD --checksum=sha256:...`.
- Layers are additive: deleting a file in a later `RUN` only adds a whiteout marker. Clean temp files in the same `RUN`, and pass build secrets via `RUN --mount=type=secret` (never `ARG`/`ENV`).

**Sample Spoken Response:**

A 14-minute rebuild on a one-line route change almost always means `COPY . .` is sitting above `npm ci`, invalidating the dependency layer on every commit. I'd first add a strict `.dockerignore` excluding `.git`, `node_modules`, logs, and `.env` files so we aren't shipping gigabytes of junk into the build context or leaking credentials. Then I'd split the copy: copy only `package.json` and `package-lock.json`, run `npm ci` (ideally with a BuildKit `--mount=type=cache`), and only *after* that copy the source directory.

For runtime instructions, I always use JSON exec form—like `ENTRYPOINT ["node"]` paired with `CMD ["dist/server.js"]` or just `CMD ["node", "dist/server.js"]`—rather than shell form. Shell form spawns `/bin/sh -c`, putting the shell at PID 1 where it can swallow `SIGTERM` and break graceful shutdown in Kubernetes. I also stick to `COPY` over `ADD` so there's no surprise auto-extraction or unverified URL fetching, and any private npm tokens during build go through BuildKit `--mount=type=secret` so they never persist in image layers or `docker history`.

</details>

---

<a id="s14-rp03"></a>

### s14-rp03: Docker Mock Interview - Part 3: Image Optimization & Standards

- **ID:** `mock-s14-rp03` · **Section:** 14 · **Domain:** Docker · **Difficulty:** `intermediate` · **Recommended Time:** 10 min

#### Scenario

Security flagged that your Go and Python microservice images weigh between 1.2 GB and 1.8 GB, take too long to pull during autoscaling spikes, contain 60+ CVEs in build tools like `gcc` and `curl`, and are all tagged `:latest` in production. Walk through how you'd standardize and shrink them.

#### Core Questions

1. **How do multi-stage builds eliminate bloat and shrink attack surface without complicating local development?**
   - *Hint:* Stage 1 has full SDK/compiler/headers; Stage 2 copies only compiled binary or runtime venv onto a minimal base (scratch, distroless, alpine, slim).
2. **How do you choose between `debian-slim`, `alpine` (musl libc), `distroless`, and `scratch` for production services?**
   - *Hint:* Go static binary -> scratch/distroless; Python/Node native wheels -> debian-slim or distroless (watch musl compatibility bugs & slower C wheels on Alpine).
3. **Why is the `:latest` tag dangerous in production, and what tagging/pinning strategy should replace it?**
   - *Hint:* Mutable tag breaks reproducibility and rollbacks. Use immutable SemVer/Git SHA tags plus SHA256 image digests (`@sha256:...`) for base images and prod deploys.

#### Follow-Up Questions

- What downside does a `distroless` or `scratch` image introduce during a live production incident, and how do you debug inside it?
- If you run on both x86_64 CI runners and AWS Graviton (ARM64) nodes, how should you build and ship images?

#### Self-Scoring Rubric

- [ ] Demonstrates clear mastery of multi-stage builds separating build-time SDKs from minimal runtime stages.
- [ ] Compares `debian-slim`, `alpine` (musl caveats for Python/C extensions), `distroless`, and `scratch` thoughtfully.
- [ ] Explains why `:latest` violates immutability/reproducibility and proposes Git SHA / SemVer + `@sha256` digest pinning.
- [ ] Mentions debugging shell-less images via ephemeral debug containers (`kubectl debug`) or tooling profiles.
- [ ] Addresses multi-arch images (`docker buildx` + OCI manifest lists) or SBOM/image signing standards.

<details>
<summary>Model Answer</summary>

**Summary:** Shrinking and standardizing production images means adopting multi-stage builds, picking the right minimal base image (`scratch`/`distroless` for compiled static binaries, `debian-slim` for glibc-heavy runtimes like Python), replacing mutable `:latest` tags with immutable SHA/SemVer tags and digests, and publishing multi-arch manifests when running mixed CPU fleets.

**Key Talking Points:**

- Multi-stage builds compile in a fat SDK stage (`golang:1.26`, `node:24`, etc.) and `COPY --from=builder` only the compiled binary or pruned production dependencies into the final runtime image—dropping compilers, headers, and caches.
- Base image trade-offs: `scratch`/`distroless` minimize CVEs and remove shells (great for Go); `alpine` is tiny but uses `musl libc`, which can break prebuilt glibc-only Python wheels; `debian-slim` balances small size with glibc compatibility.
- Never deploy `:latest`. Tag releases with Git SHA and SemVer, and pin base images and critical prod manifests by digest (`@sha256:...`) for guaranteed immutability and rollback accuracy.
- Debugging without a shell: attach an ephemeral debug container (`kubectl debug -it <pod> --image=busybox --target=<container>`) rather than shipping `curl`/`bash` into production.
- Enterprise standards: add OCI labels, generate SBOMs, sign images (Cosign), scan continuously (Trivy/Grype), and use `docker buildx` for `linux/amd64` + `linux/arm64`.

**Sample Spoken Response:**

I'd tackle this in three moves. First, convert every Dockerfile to a multi-stage build: keep compilers, `gcc`, dev dependencies, and build caches in a `builder` stage, and copy only the compiled artifact or pruned runtime dependencies into the final image. For static Go binaries, I'd land on `distroless` or `scratch`—bringing a 1.2 GB image down to ~15–25 MB with almost zero OS CVEs. For Python, I actually default to `debian-slim` (or `distroless`) rather than `alpine` because Alpine uses `musl libc`, which frequently misses prebuilt wheels and forces slow C compilation or subtle runtime mismatches. When engineers worry about debugging a shell-less image, we use ephemeral containers via `kubectl debug` instead of leaving `curl` and shells in prod.

Second, ban `:latest` everywhere in production. `:latest` is a mutable pointer that breaks reproducibility, hides diffs, and makes rollbacks guesswork. I'd enforce immutable tags combining SemVer and Git SHA, and pin base images by `@sha256:` digest so a silent upstream rebuild can't break Friday's hotfix. Finally, standardize OCI labels, scan images in CI with Trivy/Grype, generate SBOMs, and use `docker buildx` if you need both amd64 and arm64 manifests.

</details>

---

<a id="s14-rp04"></a>

### s14-rp04: Docker Mock Interview - Part 4: Container Runtime & Management

- **ID:** `mock-s14-rp04` · **Section:** 14 · **Domain:** Docker · **Difficulty:** `core` · **Recommended Time:** 9 min

#### Scenario

On a busy staging host running 30 Docker containers, one batch job suddenly ate all host RAM and caused the SSH daemon and other services to stutter, while another container keeps hanging instead of stopping cleanly during deploys. Walk through runtime lifecycle controls and guardrails.

#### Core Questions

1. **How do container exit codes (`0`, `1`, `137`, `143`, `127`, `126`) help you diagnose *why* a container stopped?**
   - *Hint:* 0=success, 1=app error, 137=SIGKILL (often OOMKilled or `docker stop` timeout), 143=SIGTERM graceful stop, 127=command not found, 126=not executable.
2. **What happens step-by-step during `docker stop`, and how do restart policies (`no`, `on-failure`, `unless-stopped`, `always`) interact with host reboots?**
   - *Hint:* SIGTERM -> wait grace period (default 10s, `--time`) -> SIGKILL. Contrast `unless-stopped` (respects explicit manual stop across reboot) vs `always`.
3. **Which resource flags (`--memory`, `--memory-swap`, `--cpus`, `--pids-limit`) and logging options prevent a single noisy container from destabilizing the host?**
   - *Hint:* Memory hard limit triggers OOMKilled on that container; CPU quota throttles instead of killing; `--pids-limit` stops fork bombs; `--log-opt max-size/max-file` stops disk exhaustion.

#### Follow-Up Questions

- What is the difference between a container showing `HEALTHCHECK` status `unhealthy` in Docker vs Kubernetes `livenessProbe`?
- If a container's stdout logs grew to 80 GB and filled `/var/lib/docker`, what changes do you make globally in `daemon.json`?

#### Self-Scoring Rubric

- [ ] Correctly interprets key exit codes (especially 137 vs 143 and 126/127).
- [ ] Accurately traces `docker stop` (`SIGTERM` -> grace timeout -> `SIGKILL`) vs `docker kill`.
- [ ] Compares restart policies accurately (`unless-stopped` vs `always` after daemon restart).
- [ ] Names concrete resource guardrails (`--memory`, `--cpus`, `--pids-limit`, log rotation) and explains OOM vs throttling behavior.
- [ ] Correctly notes that standalone Docker does *not* auto-restart a merely `unhealthy` container without an orchestrator or watchdog.

<details>
<summary>Model Answer</summary>

**Summary:** Reliable container runtime management combines clear lifecycle signals (`SIGTERM` before `SIGKILL`), hard cgroup guardrails for memory, CPU, and PIDs, log rotation in `daemon.json`, and appropriate restart policies. Exit codes immediately tell you whether a stop was graceful (`143`), forcibly killed/OOM'd (`137`), or a startup mistake (`126`/`127`).

**Key Talking Points:**

- Exit codes: `0` clean exit, `1` generic app failure, `126` permission/not executable, `127` command not found, `137` (`128+9`) `SIGKILL` (often OOM-killer—confirm `OOMKilled: true` in `docker inspect`), `143` (`128+15`) `SIGTERM`.
- `docker stop` sends `SIGTERM`, waits 10s by default (configurable), then sends `SIGKILL`. If apps ignore `SIGTERM` (wrong PID 1 or no signal handler), deploys stall the full timeout and end with `137`.
- Restart policies: `always` restarts even manually stopped containers on daemon restart; `unless-stopped` honors manual stops across host reboots; `on-failure:N` limits retries for non-zero exits.
- Guardrails: `--memory` (e.g., `512m`) isolates OOM to the offending container, `--cpus` throttles instead of killing, `--pids-limit` stops fork bombs, and `json-file` `max-size`/`max-file` in `/etc/docker/daemon.json` prevents disk fill.
- Docker Engine marks a container `unhealthy` on failed `HEALTHCHECK` but does *not* restart it automatically—an orchestrator like Swarm/Kubernetes must act on it.

**Sample Spoken Response:**

First I'd check `docker inspect` for exit codes and `OOMKilled`. Exit `137` is `128 + 9` (`SIGKILL`), which either means the Linux OOM killer stepped in—confirmed by `OOMKilled: true`—or `docker stop` hit its timeout. Exit `143` (`128 + 15`) means it exited gracefully on `SIGTERM`. `126` and `127` point to bad permissions or a missing binary. On a hanging deploy, the usual culprit is either an app running under `/bin/sh -c` swallowing `SIGTERM` or not finishing in-flight requests within the default 10-second grace window. `docker kill` is different: it sends `SIGKILL` immediately with no grace period.

To keep one bad batch job from starving SSH and neighbors, I set explicit cgroup limits: `--memory` (matching `--memory-swap` if you want to disable swap surprise), `--cpus` so CPU hogs get slowed down (throttled) instead of killed, and `--pids-limit` against fork bombs. I'd also configure log rotation globally in `/etc/docker/daemon.json` using `max-size` and `max-file` so verbose stdout can't fill `/var/lib/docker`. Finally, pick `unless-stopped` for long-running services on a single host so intentionally stopped containers stay stopped across reboots, unlike `always`. And on AWS, ECS and EKS ignore the Dockerfile `HEALTHCHECK`—use the task definition `healthCheck` on ECS or probes on EKS.

</details>

---

<a id="s14-rp05"></a>

### s14-rp05: Docker Mock Interview - Part 5: Data Persistence & Volumes

- **ID:** `mock-s14-rp05` · **Section:** 14 · **Domain:** Docker · **Difficulty:** `core` · **Recommended Time:** 9 min

#### Scenario

A teammate ran Postgres in Docker without any volume flag, upgraded the container image, and wiped out the team's entire QA dataset. Another teammate bind-mounted her macOS laptop directory directly into a Linux container for a Node app and complains about slow file I/O and permission-denied errors.

#### Core Questions

1. **Why does data written inside a container's writable layer disappear when the container is removed, and what are Docker's three mount types?**
   - *Hint:* Container writable layer dies with the container. Named volumes (Docker-managed), bind mounts (host path), and `tmpfs` (RAM-only).
2. **When should you use a named volume vs a bind mount vs `tmpfs`?**
   - *Hint:* Named volume: DBs/stateful prod data, better isolation/drivers/portability; bind mount: local dev source hot-reload or specific host config/socket; `tmpfs`: ephemeral secrets/cache never touching disk.
3. **How do you safely back up, inspect, and restore a named volume, and how do you handle UID/GID permission mismatches?**
   - *Hint:* Run a helper container mounting the volume read-only + host backup dir to `tar czf`; match container UID/GID or fix ownership once on init.

#### Follow-Up Questions

- What happens if you mount an empty *named volume* over a container path that already contains files in the image versus an empty *bind mount*?
- If two containers need to share persistent data across *different* Docker hosts, why isn't a default `local` named volume enough?

#### Self-Scoring Rubric

- [ ] Explains ephemeral copy-on-write container layer vs decoupled persistent mounts.
- [ ] Correctly compares named volumes, bind mounts, and `tmpfs` with concrete use cases.
- [ ] Knows the subtle Docker behavior: empty named volume initializes from image contents, empty bind mount obscures image directory.
- [ ] Describes practical backup/restore via temporary container + `tar` (with DB-consistent dump caveat).
- [ ] Addresses UID/GID permission mismatches and cross-host limitations of default local volumes.

<details>
<summary>Model Answer</summary>

**Summary:** A container's writable layer is tied strictly to that container's lifecycle, so replacing a container destroys anything stored there. Docker solves persistence with named volumes (Docker-managed, best for stateful data), bind mounts (explicit host paths, best for dev hot-reload or host config files), and `tmpfs` (memory-backed, best for sensitive ephemeral files).

**Key Talking Points:**

- Named volumes live under `/var/lib/docker/volumes/`, are managed by Docker CLI/drivers, avoid host path coupling, and perform well on Docker Desktop.
- Bind mounts map an arbitrary host path directly into the container—great for local dev source mounts or `/etc/localtime`, risky in prod due to host permissions/coupling.
- `tmpfs` stores files purely in RAM (non-persistent across container stop), ideal for temporary session caches or decrypted runtime tokens.
- Key trap: mounting a *new empty named volume* over `/var/lib/postgresql/data` copies the image's pre-existing directory contents into the volume; a *bind mount* masks whatever was in the image.
- Backups: prefer application-consistent dumps (`pg_dump`) for live DBs, or stop the writer and tar the volume via a short-lived helper container (`--volumes-from` or `-v`). Default `local` driver is single-host only.

**Sample Spoken Response:**

Everything written to a container's top read-write layer vanishes when that container is removed—which is why upgrading the Postgres container wiped the QA database. Docker gives us three mount types to separate state from container lifecycle: **named volumes**, which Docker manages under `/var/lib/docker/volumes/` and are the right choice for databases and stateful services; **bind mounts**, which point to an explicit host path and fit local development hot-reload or mounting specific read-only config files; and **`tmpfs`**, which stays purely in RAM for sensitive temporary data that shouldn't touch disk.

Two practical gotchas trip teams up constantly. First, if you mount an empty *named volume* onto a path that already has files in the image, Docker copies those files into the volume—whereas an empty *bind mount* hides them. Second, bind mounts expose raw host UID/GID ownership (and suffer VM filesystem overhead on macOS/Windows), so keeping databases on named volumes and fixing UID/GID alignment once solves both speed and permission errors. For backups, use `pg_dump` while Postgres is live rather than blindly copying data files mid-write, and for multi-host persistence you need shared storage like Amazon EFS (for ECS/EKS) or RDS for databases—not the default local driver.

</details>

---

<a id="s14-rp06"></a>

### s14-rp06: Docker Mock Interview - Part 6: Docker Networking

- **ID:** `mock-s14-rp06` · **Section:** 14 · **Domain:** Docker · **Difficulty:** `intermediate` · **Recommended Time:** 10 min

#### Scenario

Two microservices running on the same Docker host try to call each other by container name (`http://billing:8080`) on the default `bridge` network and get DNS resolution failures. Meanwhile, ops accidentally exposed an internal Redis port on `0.0.0.0:6379` bypassing UFW firewall rules.

#### Core Questions

1. **Compare Docker's built-in network drivers: `bridge`, `host`, `none`, `overlay`, and `macvlan`—when do you use each?**
   - *Hint:* Bridge (default single-host NAT), host (shares host netns, zero NAT overhead, port collisions), none (air-gapped), overlay (multi-host Swarm/VXLAN), macvlan (L2 MAC/IP on LAN).
2. **Why does container-name DNS resolution fail on the *default* `bridge` network, and why should you always create a user-defined bridge network?**
   - *Hint:* Embedded Docker DNS (`127.0.0.11`) is only enabled on user-defined networks; default bridge relies on legacy `--link` or raw IPs.
3. **Why does `docker run -p 6379:6379` bypass host `ufw` rules on Linux, and how do you lock internal ports down safely?**
   - *Hint:* Docker writes iptables NAT/DOCKER rules ahead of ufw's chains. Bind to `127.0.0.1:6379:6379` or avoid publishing internal ports altogether (keep on shared internal network).

#### Follow-Up Questions

- What happens when you try to bind `localhost` inside Container A to talk to a service running in Container B or directly on the host machine?
- If two containers run on separate user-defined bridge networks, how do you allow one controlled proxy container to reach both without merging everything?

#### Self-Scoring Rubric

- [ ] Accurately contrasts `bridge`, `host`, `none`, `overlay`, and `macvlan` drivers.
- [ ] Explains embedded DNS (`127.0.0.11`) availability on user-defined bridges vs lack of DNS on the default bridge.
- [ ] Explains the `-p 6379:6379` (`0.0.0.0`) iptables/UFW bypass risk and proper fix (`127.0.0.1:` binding or omit `-p`).
- [ ] Clarifies that `localhost` inside a container refers to the container's own loopback interface, not the host or sibling containers.
- [ ] Mentions attaching a single container (e.g., reverse proxy) to multiple networks or `--internal` networks for segmentation.

<details>
<summary>Model Answer</summary>

**Summary:** Docker's networking relies on Linux network namespaces, virtual Ethernet pairs (`veth`), Linux bridges, and iptables NAT. Always use user-defined bridge networks instead of the default bridge to get embedded DNS (`127.0.0.11`) and cleaner isolation, and never publish internal databases on `0.0.0.0` because Docker's iptables rules bypass standard `ufw` policies.

**Key Talking Points:**

- Drivers: `bridge` (isolated single-host virtual subnet), `host` (shares host stack, no NAT, port conflicts possible), `none` (loopback only), `overlay` (VXLAN multi-host networking for Swarm), `macvlan` (assigns containers real LAN IPs/MACs).
- Default `bridge` disables Docker's embedded DNS server for backwards compatibility; user-defined bridges enable automatic DNS resolution by container name or alias.
- Container `localhost` is its own network namespace—not the host or other containers. Use service names on shared networks, or `host.docker.internal` for dev host access (on plain Linux Docker, add `--add-host=host.docker.internal:host-gateway`).
- Publishing `-p 6379:6379` binds `0.0.0.0` and injects iptables `DOCKER` rules that bypass `ufw` input filtering. Either remove `-p` (keep Redis on the private bridge) or bind `-p 127.0.0.1:6379:6379` and apply `DOCKER-USER` chain rules.
- Network segmentation: put frontend/proxy on a public edge network and backend/DB on a separate `--internal` network; attach only the proxy to both.

**Sample Spoken Response:**

DNS failed because the *default* `bridge` network doesn't enable Docker's embedded DNS server (`127.0.0.11`)—it's kept that way for legacy compatibility. The moment you put both services on a user-defined bridge network, they automatically resolve each other by container name or Compose service name, and they're isolated from unrelated containers on the host. When you need other modes: `host` shares the host network stack (zero NAT, higher risk of port clashes), `none` disables networking entirely, `overlay` spans multiple hosts using VXLAN for Swarm, and `macvlan` gives a container its own MAC/IP directly on the physical LAN.

On the Redis incident, publishing `-p 6379:6379` binds to `0.0.0.0` and Docker injects `NAT`/`FORWARD` rules into iptables that bypass `ufw`'s default INPUT rules—one of the most common self-inflicted Docker breaches. For internal Redis, remove `-p` completely so only containers on the shared backend network can reach it (ideally marked `--internal`). If an admin tool on the host truly needs it, bind explicitly to `127.0.0.1:6379:6379` and manage any external host firewall rules inside Docker's `DOCKER-USER` iptables chain.

</details>

---

<a id="s14-rp07"></a>

### s14-rp07: Docker Mock Interview - Part 7: Container Security

- **ID:** `mock-s14-rp07` · **Section:** 14 · **Domain:** Docker · **Difficulty:** `advanced` · **Recommended Time:** 11 min

#### Scenario

A pen-test of your container platform found three critical issues: web containers run as UID `0` (root), the CI runner container mounts `/var/run/docker.sock` directly from the host, and runtime containers have writable root filesystems plus all default Linux capabilities. Give a pragmatic hardening plan.

#### Core Questions

1. **Why is mounting `/var/run/docker.sock` inside a container effectively equivalent to giving that container root on the host?**
   - *Hint:* Anyone with socket access can start a `--privileged` container bind-mounting host `/` and read/modify the entire host filesystem.
2. **What are the highest-leverage runtime hardening controls you apply to production containers?**
   - *Hint:* Non-root `USER`, `--read-only` root filesystem + targeted `tmpfs`, `--cap-drop=ALL` + add back only needed caps, `no-new-privileges`, seccomp/AppArmor profiles.
3. **How do you secure the container *supply chain* from Dockerfile commit to running cluster?**
   - *Hint:* Minimal/pinned base images by digest, static Dockerfile lint (Hadolint), vulnerability scan (Trivy/Grype), SBOM generation, cryptographic signing (Cosign) + admission enforcement.

#### Follow-Up Questions

- What is the difference between running a container as non-root (`USER 1000`) versus enabling rootless Docker or user namespace remapping?
- If a CI pipeline truly needs to build container images inside a container without mounting the host Docker socket, what safer alternatives exist?

#### Self-Scoring Rubric

- [ ] Correctly explains why `/var/run/docker.sock` equals unrestricted host root access.
- [ ] Names concrete runtime controls: non-root `USER`, `--read-only`, `--cap-drop=ALL`, `no-new-privileges`, seccomp/AppArmor.
- [ ] Addresses supply-chain hardening end to end (digest pinning, scanning, SBOM, signing, policy gating).
- [ ] Distinguishes container non-root UID from host user-namespace remapping/rootless mode.
- [ ] Offers realistic alternatives to Docker-in-Docker socket mounts (BuildKit rootless/daemonless, Buildah, ephemeral VMs; noting `GoogleContainerTools/kaniko` was archived June 2025).

<details>
<summary>Model Answer</summary>

**Summary:** Container security requires defense in depth across three layers: the supply chain (pinned minimal images, scanning, SBOMs, signing), the container runtime (non-root user, read-only rootfs, dropped capabilities, `no-new-privileges`, seccomp/AppArmor), and host boundaries (never mounting `/var/run/docker.sock` into untrusted or app containers).

**Key Talking Points:**

- `docker.sock` grants unauthenticated API power to launch a `--privileged` container mounting host `/`, giving instant root takeover of the host.
- Safer CI image builds: use BuildKit rootless/remote builder, Buildah, or ephemeral microVMs instead of mounting the host Docker socket (note `GoogleContainerTools/kaniko` was archived June 2025).
- Runtime hardening baseline: explicit non-root `USER`, `--read-only` root filesystem with `tmpfs` for `/tmp`, `--cap-drop=ALL` (add back only what's required; `NET_BIND_SERVICE` is usually not needed on Docker 20.10+ because unprivileged ports start at 0 inside the container's network namespace, except with `--network host`), `--security-opt=no-new-privileges:true`, and seccomp/AppArmor defaults.
- Supply chain: pin base images by digest, lint with Hadolint, scan with Trivy/Grype with severity gates, attach SBOMs, sign images via Cosign, and verify signatures at admission.
- Non-root `USER` limits blast radius inside the container, while user-namespace remapping / rootless Docker protects the host even if container UID 0 escapes.

**Sample Spoken Response:**

All three findings are classic high-severity gaps. First, mounting `/var/run/docker.sock` gives a container total control over the Docker daemon—meaning anyone compromising that CI runner can launch a privileged container mounting host `/` and own the node in one command. I'd remove that socket mount immediately and switch image builds to a daemonless/rootless tool like BuildKit remote, Buildah, or ephemeral microVM runners.

Second, lock down every runtime container with a hardened baseline: run as an explicit non-root UID (`USER 10001`), set `--read-only` on the root filesystem while mounting small `tmpfs` directories for `/tmp` or cache paths, pass `--cap-drop=ALL` and add back nothing unless justified, enable `no-new-privileges`, and keep default seccomp/AppArmor profiles on. Remember that running as UID 1000 inside the container helps massively, while rootless Docker or user-namespace remapping goes further by mapping container UIDs to unprivileged host UIDs. Third, close the supply chain loop: pin base images by digest, lint Dockerfiles, scan with Trivy in CI, generate SBOMs, sign images with Cosign, and verify signatures before deployment.

</details>

---

<a id="s14-rp08"></a>

### s14-rp08: Docker Mock Interview - Part 8: Docker Compose & Multi-Container Applications

- **ID:** `mock-s14-rp08` · **Section:** 14 · **Domain:** Docker · **Difficulty:** `core` · **Recommended Time:** 9 min

#### Scenario

Your local dev stack uses Docker Compose with a web API, worker, Redis, and Postgres. Developers complain that `api` crashes on startup because Postgres isn't ready yet—even though `depends_on: [postgres]` is configured—and staging uses a messy copy-pasted Compose file that constantly drifts from local dev.

#### Core Questions

1. **Why does plain `depends_on: [postgres]` fail to prevent startup race conditions, and how do you fix it properly in Compose?**
   - *Hint:* Plain `depends_on` only waits for container *start*, not DB readiness. Add `healthcheck` on Postgres + `depends_on: { postgres: { condition: service_healthy } }` AND app-level retry/backoff.
2. **How do you manage environment differences (dev hot-reload vs staging/prod) without duplicating the entire `compose.yaml`?**
   - *Hint:* Base `compose.yaml` + override files (`compose.override.yaml` or `compose.prod.yaml` via `-f`), Compose `profiles`, and parameterized `.env` / secrets.
3. **Where does Docker Compose stop being the right tool, and what signals tell you it's time to move to Kubernetes or managed container platforms?**
   - *Hint:* Single-host limitation, no native multi-node failover/autoscaling/rolling zero-downtime orchestration, RBAC, secrets rotation, or multi-team isolation.

#### Follow-Up Questions

- What is the difference between `env_file` / `.env` variable substitution and Compose `secrets`?
- If a developer updates a dependency in `package.json`, why didn't `docker compose up` pick it up—and what command refreshes it?

#### Self-Scoring Rubric

- [ ] Explains container-started vs service-healthy distinction in `depends_on` and configures `healthcheck` + `condition: service_healthy`.
- [ ] Emphasizes application-level retries as essential even with healthcheck ordering.
- [ ] Uses layered Compose override files (`-f base -f prod`), `profiles`, and clean variable separation to stop drift.
- [ ] Distinguishes `.env` substitution from `env_file` injection and file-based `secrets`.
- [ ] Draws a clear architectural boundary between Docker Compose (local/single-host) and multi-node orchestrators.

<details>
<summary>Model Answer</summary>

**Summary:** Plain `depends_on` only enforces container start order, not application readiness. Fixing startup races requires a Postgres `healthcheck` combined with `condition: service_healthy` plus retry logic in the API itself. To avoid drift across environments, keep a single base `compose.yaml` layered with targeted override files and `profiles`.

**Key Talking Points:**

- `depends_on` with `condition: service_healthy` delays the dependent container's start (not its creation) until Postgres passes `pg_isready`, and `service_completed_successfully` works great for one-shot migration jobs.
- Always retain connection retry/backoff inside the app because networks blip and databases restart independently at runtime.
- Use `compose.yaml` as shared truth, `compose.override.yaml` for local dev (bind mounts, debug ports, auto-loaded), and `-f compose.yaml -f compose.staging.yaml` for stricter environments—never duplicate the full spec.
- `.env` substitutes variables inside the YAML itself; `env_file` injects them into containers; `secrets` mounts sensitive values as files under `/run/secrets/` rather than leaking into `docker inspect`.
- Compose excels for local dev, integration tests, and tiny single-VM deployments; once you need HA across nodes, autoscaling, zero-downtime rollouts, or multi-team RBAC, move to EKS, or ECS on Fargate / ECS Express Mode.

**Sample Spoken Response:**

Plain `depends_on: [postgres]` only guarantees Docker *started* the Postgres container—not that Postgres finished initializing and is accepting TCP queries. The clean fix is twofold: add a `healthcheck` on Postgres running `pg_isready -U app` and switch the API to `depends_on: postgres: condition: service_healthy`. If you have a migration job, `condition: service_completed_successfully` works just as cleanly. Even then, keep startup retries with exponential backoff inside the API code, because Compose ordering only runs on initial boot—not if Postgres bounces an hour later.

To eliminate copy-paste drift, keep shared service definitions in `compose.yaml`, put local bind mounts and hot-reload flags in `compose.override.yaml` (which Compose loads automatically for devs), and apply explicit `-f compose.yaml -f compose.staging.yaml` overrides in staging. You can also use `profiles` for optional tools like pgAdmin or local mock servers, and use file-based `secrets` instead of plain env vars for sensitive creds. Just note that `docker compose up` won't rebuild images after dependency changes—run `up --build` (or Compose Watch). Once you need multi-node failover, autoscaling, or zero-downtime rollouts, Compose has hit its natural ceiling.

</details>

---

<a id="s14-rp09"></a>

### s14-rp09: Docker Mock Interview - Part 9: Troubleshooting & Runtime Internals

- **ID:** `mock-s14-rp09` · **Section:** 14 · **Domain:** Docker · **Difficulty:** `advanced` · **Recommended Time:** 11 min

#### Scenario

You're paged at 2 AM: a production Docker host shows `no space left on device` during deploys even though `df -h` only looks 60% full, while a critical payment container is silently dropping requests and restarting every 4 minutes with zero helpful app logs. Walk through your methodical troubleshooting playbook.

#### Core Questions

1. **How do you investigate a container that keeps restarting with no obvious stdout logs?**
   - *Hint:* `docker ps -a`, `docker inspect` (ExitCode, OOMKilled, Error, RestartCount, LogPath), `docker logs <container>` (with `--since`/`--tail`), inspect host log file at `LogPath`, `docker events`, host `dmesg` / `journalctl` for OOM killer.
2. **Why can Docker report `no space left on device` when `df -h` isn't 100% full, and how do you diagnose and reclaim space safely?**
   - *Hint:* Inode exhaustion (`df -i`), unlinked open log files, or bloated BuildKit cache/dangling volumes/images (`docker system df -v`). Be cautious with `prune` on volumes.
3. **When a minimal container has no shell, `curl`, or `tcpdump`, how do you debug live networking or filesystem issues inside it?**
   - *Hint:* Attach a sidecar/debug container sharing its namespaces (`--net=container:<id>`, `--pid=container:<id>`), or `nsenter` from the host.

#### Follow-Up Questions

- What is the difference between `docker system prune -a`, `docker system prune --volumes`, and `docker volume prune -a`, and which one can permanently delete a named database volume?
- If container A can reach container B by IP but not by service name, what exact layers do you check?

#### Self-Scoring Rubric

- [ ] Follows a systematic diagnostic sequence: `ps -a` -> `inspect` -> `logs` -> `events` -> host kernel (`dmesg`/OOM).
- [ ] Identifies inode exhaustion (`df -i`), deleted-but-open files (`lsof +L1`), and `docker system df -v` for Docker disk issues.
- [ ] Demonstrates namespace-sharing debug techniques (`--net=container:`, `--pid=container:`, `nsenter`) for distroless/minimal containers.
- [ ] Warns clearly that `docker volume prune -a` deletes named volumes in production.
- [ ] Debugs Docker DNS systematically (shared user-defined bridge vs default bridge, `/etc/resolv.conf` `127.0.0.11`, alias mismatch, iptables).

<details>
<summary>Model Answer</summary>

**Summary:** Container troubleshooting works outward in layers: container state and exit metadata (`docker inspect`), logs and daemon events (`docker logs`, `docker events`), host kernel/storage signals (`dmesg`, `df -i`, `lsof +L1`, `docker system df -v`), and namespace-sharing debug containers when the target image has no shell or tools.

**Key Talking Points:**

- Silent restarts: run `docker ps -a` and `docker inspect <id>` to inspect `State.ExitCode`, `State.OOMKilled`, `State.Error`, and `RestartCount`; check `docker events --since 30m` and host `dmesg -T | grep -i -E 'oom|kill'`.
- `no space left on device` at 60% disk: check inode exhaustion with `df -i`, deleted-yet-open files holding space (`lsof +L1`), and run `docker system df -v` to spot BuildKit cache, huge JSON logs, or orphaned overlay layers.
- `docker system prune --volumes` only removes volumes not used by any container (only anonymous ones by default on Engine 23+). The real danger is `docker volume prune -a`, which also deletes unused named volumes—like a database volume right after you removed its container. Clean build cache and unused images selectively first.
- Shell-less container debugging: launch a transient toolbox sharing namespaces (`docker run --rm -it --net=container:pay --pid=container:pay nicolaka/netshoot`) or use `nsenter` against the container PID from the host.
- IP works but DNS fails: confirm both containers share a *user-defined* network, check `/etc/resolv.conf` points to `127.0.0.11`, and verify service/alias names.

**Sample Spoken Response:**

I'd split the triage into the two symptoms. For the payment container restarting silently, I start with `docker inspect`—checking `State.ExitCode`, `OOMKilled`, `Error`, and `RestartCount`—plus `docker events --since 30m` to see the exact stop/kill timeline. If it's exit `137` with `OOMKilled: true`, I confirm it in host `dmesg -T` / `journalctl -k`. If the image is distroless with no shell and it's dropping live requests, I don't modify the image; I attach a diagnostic container sharing its network and PID namespaces—like `docker run --rm -it --net=container:payment nicolaka/netshoot`—to run `curl`, `ss`, or `tcpdump` directly on the same loopback and interface.

For `no space left on device` while `df -h` only reads 60%, I check two classic Linux traps immediately: inode exhaustion with `df -i` (millions of tiny cache files) and deleted-but-still-open files with `lsof +L1`, alongside `docker system df -v` to see if BuildKit cache, unrotated container logs, or dangling layers ate the backing filesystem. When reclaiming space, I clean build cache and dangling images cautiously—and *never* run `docker volume prune -a` on a prod host unless I've confirmed no unused named volume still holds data I need.

</details>

---

<a id="kubernetes-rounds"></a>

## Kubernetes (21 Rounds)

**Jump to round:**

- [`s07-rp01` — Role Play - What Features does Kubernetes provide?](#s07-rp01) *(core, 8 min)*
- [`s07-rp02` — Role Play - Give an overview of Cloud-managed Kubernetes Options?](#s07-rp02) *(core, 8 min)*
- [`s07-rp03` — Role Play - Explain Kubernetes Physical Architecture](#s07-rp03) *(core, 9 min)*
- [`s07-rp04` — What is the role of Deployment, ReplicaSet and a Pod](#s07-rp04) *(core, 8 min)*
- [`s07-rp05` — Kubernetes Logical View when a Microservice is Deployed](#s07-rp05) *(core, 9 min)*
- [`s07-rp06` — Why do we need a Kubernetes Service](#s07-rp06) *(core, 7 min)*
- [`s07-rp07` — What are the different Types of Services](#s07-rp07) *(core, 8 min)*
- [`s15-rp01` — Kubernetes Mock Interview - Part 1: Kubernetes Landscape & Why It Exists](#s15-rp01) *(core, 10 min)*
- [`s15-rp02` — Kubernetes Mock Interview - Part 2: Cluster Architecture & Core Workload Objects](#s15-rp02) *(intermediate, 12 min)*
- [`s15-rp03` — Kubernetes Mock Interview - Part 3: Services & Service Discovery](#s15-rp03) *(intermediate, 11 min)*
- [`s15-rp04` — Kubernetes Mock Interview - Part 4: Ingress & Gateway API](#s15-rp04) *(intermediate, 11 min)*
- [`s15-rp05` — Kubernetes Mock Interview - Part 5: Labels, Selectors, Namespaces & the Declarative Model](#s15-rp05) *(core, 10 min)*
- [`s15-rp06` — Kubernetes Mock Interview - Part 6: Autoscaling](#s15-rp06) *(intermediate, 12 min)*
- [`s15-rp07` — Kubernetes Mock Interview - Part 7: Storage & Volume Provisioning](#s15-rp07) *(intermediate, 11 min)*
- [`s15-rp08` — Kubernetes Mock Interview - Part 8: Stateful Workloads & Configuration](#s15-rp08) *(intermediate, 11 min)*
- [`s15-rp09` — Kubernetes Mock Interview - Part 9: Cluster Security & RBAC](#s15-rp09) *(advanced, 12 min)*
- [`s15-rp10` — Kubernetes Mock Interview - Part 10: Scheduling & Workload Placement](#s15-rp10) *(intermediate, 11 min)*
- [`s15-rp11` — Kubernetes Mock Interview - Part 11: Disruption, Node Maintenance & Pod Troubleshooting](#s15-rp11) *(advanced, 12 min)*
- [`s15-rp12` — Kubernetes Mock Interview - Part 12: Observability](#s15-rp12) *(intermediate, 11 min)*
- [`s15-rp13` — Kubernetes Mock Interview - Part 13: Cluster Interfaces, High Availability & Extensibility](#s15-rp13) *(advanced, 12 min)*
- [`s15-rp14` — Kubernetes Mock Interview - Part 14: Packaging, Configuration Management & GitOps](#s15-rp14) *(intermediate, 11 min)*

<a id="s07-rp01"></a>

### s07-rp01: Role Play - What Features does Kubernetes provide?

- **ID:** `mock-s07-rp01` · **Section:** 7 · **Domain:** Kubernetes · **Difficulty:** `core` · **Recommended Time:** 8 min

#### Scenario

Your engineering director is evaluating whether to move 18 Docker Compose services from standalone VMs onto Kubernetes. In this quick stakeholder check-in, she asks you to explain the concrete operational capabilities Kubernetes gives the team out of the box—without buzzword soup—and where Kubernetes stops.

#### Core Questions

1. **If you had to group Kubernetes' core features into 4 or 5 pillars for our engineering team, what would they be?**
   - *Hint:* Cover scheduling/bin-packing, self-healing, service discovery & load balancing, rollouts/rollbacks, autoscaling, and config/secret management.
2. **How does Kubernetes' declarative reconciliation model differ from writing restart scripts or Ansible playbooks to keep containers running?**
   - *Hint:* Contrast desired state stored in etcd plus continuous control loops against one-shot imperative execution.
3. **Give one concrete example of a capability developers sometimes assume Kubernetes includes natively, which actually requires an add-on or separate tool.**
   - *Hint:* Mention CI/CD pipelines, build systems, centralized log aggregation, metrics/dashboards, service meshes, or managed databases.

#### Follow-Up Questions

- What happens operationally when a worker node hosting 12 Pods loses power at 3 AM?
- If our team only runs 3 low-traffic internal APIs with infrequent deploys, would you still recommend Kubernetes? Why or why not?

#### Self-Scoring Rubric

- [ ] Articulates at least five core capabilities clearly (scheduling, self-healing, service discovery, rollouts/rollbacks, scaling, config/storage orchestration).
- [ ] Explains desired-state reconciliation loops accurately instead of framing Kubernetes as a static scheduler.
- [ ] Draws a realistic boundary around what Kubernetes does not provide out of the box (CI/CD, observability stack, app build, stateful DB operations).
- [ ] Connects operational features directly to production trade-offs like team size and complexity.
- [ ] Uses concrete mechanisms (readiness/liveness probes, ReplicaSets, ClusterIP, HorizontalPodAutoscaler) rather than vague claims.

<details>
<summary>Model Answer</summary>

**Summary:** Kubernetes keeps your apps in the state you declared—scheduling, healing, routing, rolling out, and scaling them—but it isn't a full platform, so you still add CI/CD, observability, and security tools.

**Key Talking Points:**

- Automated bin-packing & scheduling: places Pods based on CPU/memory requests, node capacity, affinity rules, and taints/tolerations.
- Self-healing via control loops: restarts failing containers, replaces unhealthy Pods via liveness probes, reschedules Pods off dead nodes, and removes unready Pods from Service endpoints.
- Service discovery, load balancing & zero-downtime rollouts: stable DNS/virtual IPs via Services, rolling updates with maxSurge/maxUnavailable, and fast rollbacks on regression.
- Elasticity & declarative ops: HPA/VPA and Cluster Autoscaler react to demand, while ConfigMaps, Secrets, and PVCs decouple config and storage from container images.
- Clear boundaries: Kubernetes does not build source code, run CI/CD, store long-term logs/metrics, or magically eliminate distributed-systems complexity.

**Sample Spoken Response:**

I frame Kubernetes around five practical pillars. First is automated scheduling: instead of picking VMs manually, we declare CPU and memory requests and the scheduler places Pods across nodes with room to spare. Second is self-healing—Kubernetes continuously compares actual state against desired state, so crashed containers restart, unready Pods stop receiving traffic, and Pods on a failed node get recreated elsewhere. Third is service discovery and load balancing, giving ephemeral Pods stable DNS names and virtual IPs. Fourth is lifecycle automation: rolling updates, health-gated rollouts, instant rollbacks, and horizontal/vertical autoscaling. Fifth is configuration and storage abstraction through ConfigMaps, Secrets, and PersistentVolumeClaims.

The biggest mental shift from shell scripts or Ansible is that Kubernetes isn't a one-time runner—it's a set of continuous reconciliation loops watching the API server. At the same time, it's important to be honest about what it doesn't do: it doesn't build images, run CI/CD, or give you centralized logging, tracing, or managed database backups out of the box. For 18 growing microservices with independent deploy cadences, those pillars pay off quickly; for 3 tiny internal APIs, a managed container platform like ECS on Fargate or Amazon ECS Express Mode is usually far less overhead.

</details>

---

<a id="s07-rp02"></a>

### s07-rp02: Role Play - Give an overview of Cloud-managed Kubernetes Options?

- **ID:** `mock-s07-rp02` · **Section:** 7 · **Domain:** Kubernetes · **Difficulty:** `core` · **Recommended Time:** 8 min

#### Scenario

You're consulting for a SaaS company running workloads across AWS today while considering a future Azure enterprise footprint and evaluating GCP for data services. The VP of Platform wants a crisp comparison of EKS, AKS, and GKE so she knows what the cloud provider manages, what her team still owns, and how serverless node options differ.

#### Core Questions

1. **In managed Kubernetes (EKS, AKS, GKE), where does the shared responsibility line sit between the cloud provider and your platform team?**
   - *Hint:* Control plane (API server, etcd, scheduler, upgrades) vs worker nodes, add-ons, RBAC, networking policies, and workloads.
2. **How do AWS EKS, Azure AKS, and Google GKE compare on pricing model, default maturity/experience, and serverless/autopilot compute options?**
   - *Hint:* Mention control plane fee (EKS per-cluster fee vs AKS/GKE free tier nuances), Fargate/Karpenter, AKS Virtual Nodes/Automatic, and GKE Autopilot.
3. **When would a team still choose self-managed Kubernetes (e.g., kubeadm, Talos, Rancher/RKE2) over a cloud-managed control plane?**
   - *Hint:* Think on-prem/bare metal, air-gapped compliance, sovereign edge sites, or deep control-plane flag customization.

#### Follow-Up Questions

- What hidden operational costs show up in managed Kubernetes even when the control plane is managed for you?
- If you run workloads in both EKS and AKS, which layers stay portable and which ones inevitably become cloud-specific?

#### Self-Scoring Rubric

- [ ] Correctly names and compares AWS EKS, Azure AKS, and Google GKE.
- [ ] Clearly separates provider-managed control plane responsibilities from customer-owned worker, security, and add-on responsibilities.
- [ ] Highlights at least one concrete differentiator per cloud (e.g., EKS + Fargate/Karpenter & IAM/IRSA or Pod Identity; AKS Entra ID integration & free standard tier option; GKE Autopilot & release channels).
- [ ] Identifies realistic ongoing ops burdens (node upgrades, CNI/Ingress add-ons, RBAC, CSI, egress/NAT costs, observability).
- [ ] Explains valid reasons to self-manage Kubernetes (on-prem, air-gapped, custom control-plane requirements).

<details>
<summary>Model Answer</summary>

**Summary:** Managed Kubernetes like Amazon EKS runs the control plane for you while your team still owns nodes, add-ons, security, and cost, and Azure AKS and Google GKE work the same way with different integrations.

**Key Talking Points:**

- Shared responsibility: cloud provider runs HA etcd, API server, backups, and control-plane patching; customer owns Pod specs, RBAC, NetworkPolicies, secrets hygiene, CNI/ingress add-ons, and upgrade scheduling.
- AWS EKS: hourly control-plane fee per cluster (plus extended support fees on older versions), deep VPC/IAM integration (IRSA / EKS Pod Identity), Managed Node Groups, Karpenter, and EKS Fargate or EKS Auto Mode.
- Azure AKS: free management tier for dev/non-SLA clusters and paid Standard/Premium SLA tiers for production, tight Microsoft Entra ID integration, Azure CNI networking, Virtual Nodes (ACI), and AKS Automatic.
- Google GKE: industry-standard reference experience with release channels and one free zonal/Autopilot cluster credit, plus GKE Autopilot where Google manages node provisioning, scaling, and hardening end-to-end.
- Portability reality: YAML workloads and Helm charts stay portable, but IAM, load balancer annotations, CSI storage classes, CNI plugins, and DNS/cert automation stay cloud-specific.

**Sample Spoken Response:**

With managed Kubernetes like Amazon EKS, the cloud provider runs the hardest part: the control plane. That means the API server, etcd, the scheduler, backups, high availability, and security patches. What stays with us is everything from the nodes inward. That includes RBAC, Pod security, NetworkPolicies, ingress, secrets, upgrade testing, observability, and cost.

On EKS, you pay a flat hourly fee per cluster, plus extra for extended support on older versions. It plugs straight into AWS. EKS Pod Identity gives Pods IAM roles. Managed node groups or Karpenter run the nodes. And Fargate or EKS Auto Mode can take node management off your plate entirely. The ongoing work is still real: node and add-on upgrades about three times a year, the VPC CNI, the load balancer controller, storage drivers, and NAT gateway egress costs.

The other big clouds look the same at the Kubernetes API level. Azure AKS has a free tier with no uptime SLA, and fits best if you already use Microsoft Entra ID. Google GKE offers release channels and Autopilot, which manages the nodes for you.

I'd only self-manage Kubernetes, with kubeadm, Talos, or RKE2, for on-prem, air-gapped, or edge sites where managed services aren't available, or when we need custom control-plane settings.

</details>

---

<a id="s07-rp03"></a>

### s07-rp03: Role Play - Explain Kubernetes Physical Architecture

- **ID:** `mock-s07-rp03` · **Section:** 7 · **Domain:** Kubernetes · **Difficulty:** `core` · **Recommended Time:** 9 min

#### Scenario

A junior SRE on your team is seeing `CrashLoopBackOff` alerts and wants to understand which actual machine and daemon handles what when she runs `kubectl apply -f deploy.yaml`. Walk her through the physical architecture from her laptop through the control plane down to the worker node.

#### Core Questions

1. **What are the main components running on the control plane, and what is the single responsibility of each?**
   - *Hint:* API Server, etcd, Scheduler, Controller Manager, and Cloud Controller Manager.
2. **What runs on every worker node to actually start Pods and route network traffic?**
   - *Hint:* kubelet, kube-proxy (or eBPF dataplane like Cilium), container runtime (containerd/CRI-O), plus CNI plugin.
3. **Trace the step-by-step flow from `kubectl apply -f deployment.yaml` until the container is running on a worker node.**
   - *Hint:* AuthN/AuthZ/Admission -> etcd -> Deployment/ReplicaSet controllers -> Scheduler binds nodeName -> kubelet pulls image & calls CRI -> CNI & kube-proxy wire network.

#### Follow-Up Questions

- Which component is the only one allowed to talk directly to etcd, and why is that invariant so important?
- If the control plane goes completely offline for 10 minutes, do existing running Pods on worker nodes immediately stop serving traffic?

#### Self-Scoring Rubric

- [ ] Correctly names all control-plane components (kube-apiserver, etcd, kube-scheduler, kube-controller-manager, cloud-controller-manager).
- [ ] Correctly names all worker-node components (kubelet, kube-proxy or eBPF replacement, container runtime via CRI, CNI plugin).
- [ ] Traces the end-to-end watch-based lifecycle accurately (no direct push from scheduler to kubelet).
- [ ] Explains etcd as the single source of truth accessed exclusively through kube-apiserver.
- [ ] Correctly distinguishes control-plane outage impact (no new scheduling/reconciliation) from data-plane survival (existing Pods continue running).

<details>
<summary>Model Answer</summary>

**Summary:** A cluster has a control plane (API server, etcd, scheduler, and controllers) and worker nodes (kubelet, container runtime, CNI, and kube-proxy), and every component works by watching the API server, which is the only thing that talks to etcd.

**Key Talking Points:**

- Control plane: `kube-apiserver` (REST gateway, authN/authZ, admission, validation), `etcd` (consistent Raft key-value store), `kube-scheduler` (assigns unscheduled Pods to nodes), `kube-controller-manager` (runs reconciliation loops), `cloud-controller-manager` (LB, route, node cloud APIs).
- Worker node: `kubelet` (watches Pods bound to its node, reports status, runs probes), container runtime like `containerd`/`CRI-O` (pulls images and manages sandboxes via CRI), `kube-proxy` (maintains Service rules in iptables or nftables—nftables GA in 1.33, IPVS deprecated since 1.35—or eBPF via Cilium).
- Trace: `kubectl` calls API server -> validates & persists Deployment in etcd -> Deployment controller creates ReplicaSet -> ReplicaSet controller creates Pod objects -> Scheduler sets `spec.nodeName` -> `kubelet` sees bound Pod, requests CNI IP, tells runtime to pull & start containers.
- Decoupled resilience: if the control plane goes down, running Pods keep serving existing traffic via kube-proxy rules and local runtimes—you just lose scaling, rescheduling, and API mutations until recovery.

**Sample Spoken Response:**

Physically, a Kubernetes cluster has two sets of machines: the control plane and the worker nodes. On the control plane, `kube-apiserver` is the front door for everything. It checks who you are, what you're allowed to do, and whether the request is valid. It's also the *only* component allowed to read and write `etcd`. etcd is the cluster's database—it holds all cluster state. `kube-scheduler` watches for unscheduled Pods and picks the best node. `kube-controller-manager` runs the core control loops, like the ReplicaSet and Node controllers. And `cloud-controller-manager` talks to the cloud for load balancers and node APIs.

On every worker node, `kubelet` is the node agent. It watches the API server for Pods assigned to its node, tells the container runtime (`containerd` or `CRI-O`) to start them, runs health probes, and reports status back. Alongside it, the CNI plugin gives each Pod its network. `kube-proxy` keeps the Service routing rules in iptables or nftables (IPVS mode is deprecated), unless you replace it with eBPF via Cilium. When you run `kubectl apply`, the components don't call each other directly in a chain. Each one watches `kube-apiserver` and reacts to changes saved in `etcd`. That's also why existing Pods keep serving traffic if the control plane blips: the data plane already has its running containers and network rules in place.

</details>

---

<a id="s07-rp04"></a>

### s07-rp04: What is the role of Deployment, ReplicaSet and a Pod

- **ID:** `mock-s07-rp04` · **Section:** 7 · **Domain:** Kubernetes · **Difficulty:** `core` · **Recommended Time:** 8 min

#### Scenario

A developer accidentally ran `kubectl delete pod checkout-api-7f89c` thinking it would stop a buggy release, and was shocked when a new Pod immediately popped up with the exact same broken image. Explain the hierarchy of Deployment, ReplicaSet, and Pod so they never make that mistake again.

#### Core Questions

1. **Why does Kubernetes split workload management across three separate objects—Deployment, ReplicaSet, and Pod—instead of just having one?**
   - *Hint:* Explain separation of concerns: runtime unit (Pod), replica count enforcement (ReplicaSet), and release lifecycle/rollouts/rollbacks (Deployment).
2. **During a rolling update from image `v1` to `v2` with 4 replicas, what actually happens to the ReplicaSets behind the scenes?**
   - *Hint:* Deployment creates a new ReplicaSet for v2, scales it up incrementally while scaling the v1 ReplicaSet down, keeping old RS at 0 replicas for rollback.
3. **Why shouldn't you run standalone bare Pods in production, and when *is* a non-Deployment controller like StatefulSet, DaemonSet, or Job the right choice?**
   - *Hint:* Bare Pods don't reschedule on node death; use StatefulSet for stable identity/storage, DaemonSet for node-level agents, Job/CronJob for batch tasks.

#### Follow-Up Questions

- What happens if two Deployments accidentally share overlapping label selectors?
- If you edit a Pod's image directly via `kubectl edit pod`, why doesn't the Deployment notice or keep that change permanently?

#### Self-Scoring Rubric

- [ ] Accurately defines Pod as the smallest schedulable unit (shared network/IPC namespace, optional sidecars/init containers).
- [ ] Accurately defines ReplicaSet as the controller maintaining N matching healthy Pods via label selectors.
- [ ] Accurately defines Deployment as the declarative manager of ReplicaSets enabling rolling updates, revision history, pause/resume, and rollbacks.
- [ ] Walks through how a rolling update creates a second ReplicaSet and scales old down / new up.
- [ ] Explains why bare Pods are unsuitable for production and names appropriate alternative controllers.

<details>
<summary>Model Answer</summary>

**Summary:** A Pod runs your containers, a ReplicaSet keeps the right number of Pods running, and a Deployment manages ReplicaSets for rolling updates and rollbacks—so you declare Deployments, not bare Pods.

**Key Talking Points:**

- Pod: ephemeral wrapper around one or more tightly coupled containers sharing network namespace (`localhost`), IP address, and volumes.
- ReplicaSet: watches Pods matching its selector and creates/deletes Pods to keep `status.replicas` equal to `spec.replicas`. It does *not* handle rolling image upgrades cleanly by itself.
- Deployment: owns one or more ReplicaSets (revisions). Changing `.spec.template` creates a new ReplicaSet, shifts replicas smoothly respecting `maxSurge`/`maxUnavailable`, and retains old ReplicaSets at 0 replicas (up to `revisionHistoryLimit`) for instant rollback.
- Why bare Pods fail: if the node dies, nothing recreates a standalone Pod. For stateful workloads use StatefulSet, for node daemons use DaemonSet, and for finite tasks use Job/CronJob.

**Sample Spoken Response:**

Each object solves a distinct problem. A Pod is the smallest unit Kubernetes schedules—usually one main container, plus optional init or sidecar containers sharing a single IP address, network namespace, and mounted volumes. Pods are mortal by design; if you delete one, it's gone forever unless something owns it.

That owner is the ReplicaSet, whose single job is to make sure a target number of Pods matching a label selector are always running. That's why deleting `checkout-api-7f89c` just triggered the ReplicaSet to spin up a replacement with the exact same broken image. Above the ReplicaSet sits the Deployment, which manages *releases*. When you update the image tag from `v1` to `v2`, the Deployment doesn't mutate Pods in place—it creates a second ReplicaSet for `v2`, gradually scales it up while scaling the `v1` ReplicaSet down using `maxSurge` and `maxUnavailable`, and keeps the old `v1` ReplicaSet around at zero replicas so `kubectl rollout undo` is nearly instant.

</details>

---

<a id="s07-rp05"></a>

### s07-rp05: Kubernetes Logical View when a Microservice is Deployed

- **ID:** `mock-s07-rp05` · **Section:** 7 · **Domain:** Kubernetes · **Difficulty:** `core` · **Recommended Time:** 9 min

#### Scenario

You're onboarding a backend engineer who has never deployed to Kubernetes. Draw the logical view (verbally) of all Kubernetes objects that come together when a single production microservice—say `orders-api` backed by Postgres—is deployed in a namespace and receives external HTTPS traffic.

#### Core Questions

1. **Walking from an external user's HTTPS request inward to the running container process, which Kubernetes logical objects does the request traverse?**
   - *Hint:* Ingress/Gateway -> TLS Secret -> Service (ClusterIP/Endpoints or EndpointSlice) -> Pod -> Container.
2. **Which supporting objects surround the Deployment to handle configuration, credentials, scaling, and safe maintenance?**
   - *Hint:* ConfigMap, Secret, ServiceAccount (+ RBAC/cloud identity), HPA, PodDisruptionBudget, ResourceQuota/LimitRange, NetworkPolicy.
3. **How do Namespaces and Labels/Selectors tie all of these logical pieces together without hard-coding IP addresses?**
   - *Hint:* Namespace provides scoping/DNS (`svc.ns.svc.cluster.local`); labels link Services, Deployments, ReplicaSets, NetworkPolicies, and PDBs dynamically.

#### Follow-Up Questions

- What happens to traffic routing when one Pod fails its readinessProbe while still passing its livenessProbe?
- Which object prevents Kubernetes from evicting every replica of `orders-api` simultaneously during a cluster node upgrade?

#### Self-Scoring Rubric

- [ ] Maps the complete inbound request path clearly (Ingress/Gateway -> Service -> EndpointSlice -> Pod/container).
- [ ] Includes surrounding production objects (ConfigMap, Secret, ServiceAccount, HPA, PDB, NetworkPolicy).
- [ ] Explains how labels and selectors decouple logical objects from ephemeral Pod IPs.
- [ ] Correctly notes Namespace scoping and internal DNS naming.
- [ ] Distinguishes readinessProbe (traffic gating via EndpointSlice) from livenessProbe (container restart).

<details>
<summary>Model Answer</summary>

**Summary:** A production microservice is a set of linked objects inside a Namespace—Ingress or Gateway, Service, Deployment, Pods, config, identity, and guardrails like HPA, PDB, and NetworkPolicy—all tied together by labels.

**Key Talking Points:**

- Traffic path: Client HTTPS -> Cloud LB -> Ingress or Gateway/HTTPRoute (terminating TLS from a Secret) -> Service (ClusterIP) -> EndpointSlice (tracking ready Pod IPs) -> Pod port -> container. On EKS, the usual front door is an ALB via the AWS Load Balancer Controller with the certificate in ACM.
- Workload chain: Deployment manages ReplicaSets which create Pods carrying matching labels (e.g., `app: orders-api`).
- Configuration & identity: ConfigMap injects non-sensitive config, Secret injects credentials (ideally synced from an external vault), and ServiceAccount provides least-privilege API/cloud identity.
- Resilience & isolation: HPA scales replicas, PodDisruptionBudget guards voluntary drains, NetworkPolicy restricts east-west traffic, and Namespace scopes RBAC and DNS (`orders-api.prod.svc.cluster.local`).

**Sample Spoken Response:**

If I sketch `orders-api` logically inside a `prod` Namespace, I start with the traffic path from the outside in. External HTTPS hits a cloud load balancer managed by an Ingress or Gateway resource, which terminates TLS using a Secret and routes `/orders` to the `orders-api` Service. On EKS, that's usually an ALB via the AWS Load Balancer Controller, with the certificate in ACM instead of a Secret. That Service provides a stable virtual IP and DNS name, and looks up healthy Pod IPs through EndpointSlices populated automatically for every Pod matching its label selector whose readiness probe is green.

Behind the Service sits the Deployment, which owns a ReplicaSet managing our Pods. Attached to those Pods are a ConfigMap for feature flags and URLs, Secrets for database credentials, and a dedicated ServiceAccount bound to least-privilege RBAC and cloud IAM. Wrapping the whole thing for production readiness, we'll have an HPA to scale on CPU or request metrics, a PodDisruptionBudget so node drains never kill all replicas at once, resource requests and limits, and a NetworkPolicy specifying which services are allowed to talk to `orders-api` and which egress targets it can reach.

</details>

---

<a id="s07-rp06"></a>

### s07-rp06: Why do we need a Kubernetes Service

- **ID:** `mock-s07-rp06` · **Section:** 7 · **Domain:** Kubernetes · **Difficulty:** `core` · **Recommended Time:** 7 min

#### Scenario

A developer configuring microservice A to call microservice B pasted B's current Pod IP (`10.244.2.18:8080`) into a ConfigMap because 'it worked in staging.' Twenty minutes after a deploy, requests started timing out. Explain why Pod IPs cannot be used directly and how a Kubernetes Service solves the problem.

#### Core Questions

1. **What exact problems occur if microservice A talks directly to microservice B's Pod IP?**
   - *Hint:* Ephemeral IPs on restart/reschedule, no load balancing across multiple replicas, no automatic removal of unready Pods, zero service discovery.
2. **How does a Kubernetes Service maintain an up-to-date list of backend Pod IPs without requiring application code changes?**
   - *Hint:* Label selector -> EndpointSlice controller lists matching Pods with their readiness -> kube-proxy updates iptables or nftables rules (nftables GA 1.33; IPVS deprecated since 1.35), or eBPF via Cilium + CoreDNS maps Service name to ClusterIP.
3. **What is the role of `kube-dns` / CoreDNS versus `kube-proxy` when a Pod connects to `http://payments:8080`?**
   - *Hint:* CoreDNS resolves the DNS name to the stable ClusterIP; kube-proxy (or eBPF) intercepts packets sent to that ClusterIP and DNATs them to a healthy backend Pod IP.

#### Follow-Up Questions

- What happens to an open request if a backend Pod is terminating while `kube-proxy` rules are still propagating?
- When would you intentionally bypass the Service virtual IP and use a Headless Service instead?

#### Self-Scoring Rubric

- [ ] Explains Pod ephemerality, multi-replica load balancing, readiness gating, and service discovery.
- [ ] Describes the interplay between labels/selectors, EndpointSlices, CoreDNS, and kube-proxy (iptables or nftables, or eBPF via Cilium).
- [ ] Clarifies that ClusterIP is a stable virtual IP that exists only as iptables/nftables rules—not on a physical NIC—so it usually doesn't respond to ping/ICMP.
- [ ] Mentions graceful termination / readiness propagation race conditions or Headless Service use cases.

<details>
<summary>Model Answer</summary>

**Summary:** Pods come and go with new IPs, so a Service gives clients one stable DNS name and virtual IP that always routes to the ready Pods.

**Key Talking Points:**

- Pod IPs change on every reschedule, crash-replace, or rollout, and pointing at one IP bypasses horizontal replicas and readiness filtering.
- A Service uses a label selector to track matching Pods; Kubernetes maintains EndpointSlice objects listing every matching Pod IP (plus ports) with ready/serving/terminating conditions; kube-proxy only routes to the ready ones.
- CoreDNS resolves `payments.prod.svc.cluster.local` to the Service's static virtual `ClusterIP` (which lives in kernel rules, not on a real interface).
- `kube-proxy` (via iptables or nftables—nftables GA in 1.33, IPVS deprecated since 1.35—or eBPF via Cilium) intercepts traffic to that ClusterIP and load-balances it to one of the live backend Pod IPs.
- For stateful peers that need direct Pod identity (e.g., Kafka, Cassandra, Postgres replication), a Headless Service (`clusterIP: None`) returns individual Pod IPs in DNS.

**Sample Spoken Response:**

Hard-coding `10.244.2.18` fails because Pods are designed to be disposable. The moment a Pod restarts, scales, gets evicted, or is replaced during a rollout, it comes back with a completely different IP. Even if it stayed alive, pointing to one IP defeats horizontal scaling. It also keeps sending traffic to that Pod even when it isn't ready to serve.

A Service fixes this by adding a stable layer in front of the Pods. It gives microservice B a permanent virtual IP—the `ClusterIP`—and a DNS name served by CoreDNS. Behind the scenes, the EndpointSlice controller watches all Pods that match the Service's label selector. It lists every one of them and marks each as ready, serving, or terminating. On each node, `kube-proxy` writes iptables or nftables rules (or Cilium does the same job with eBPF). Those rules spread traffic for the virtual IP across the ready Pods only. The ClusterIP lives only in those rules, not on a real network card, so pinging it usually gets no reply. That means microservice A just calls `http://payments:8080`, never caring how many replicas exist or which ones were replaced five minutes ago.

</details>

---

<a id="s07-rp07"></a>

### s07-rp07: What are the different Types of Services

- **ID:** `mock-s07-rp07` · **Section:** 7 · **Domain:** Kubernetes · **Difficulty:** `core` · **Recommended Time:** 8 min

#### Scenario

You're reviewing PRs for a new e-commerce platform launching on EKS. Developers opened PRs using `LoadBalancer` for every internal microservice, `NodePort` for the public API, and asked how to point legacy apps at an external RDS database. Walk them through each Kubernetes Service type and when to use each.

#### Core Questions

1. **Compare `ClusterIP`, `NodePort`, `LoadBalancer`, and `ExternalName`—how does each expose a workload and where is it appropriate?**
   - *Hint:* Internal virtual IP (default); static port 30000-32767 on every node; cloud L4 LB wrapping NodePort; DNS CNAME alias to external host.
2. **Why is creating a separate `LoadBalancer` Service for each of 20 public microservices usually an anti-pattern?**
   - *Hint:* Cost (one cloud LB/public IP per Service), fragmented TLS/WAF management, no host/path-based HTTP L7 routing—Ingress/Gateway solves this.
3. **What is a Headless Service (`clusterIP: None`), and why do StatefulSets commonly require one?**
   - *Hint:* No virtual IP or kube-proxy LB; CoreDNS returns individual A/SRV records for each Pod (`pod-0.svc.ns.svc.cluster.local`).

#### Follow-Up Questions

- What does `externalTrafficPolicy: Local` change on a `LoadBalancer` or `NodePort` Service, and what trade-off does it introduce?
- If a `Service` is `ExternalName`, does Kubernetes proxy traffic or enforce NetworkPolicy on the destination IP directly through that Service?

#### Self-Scoring Rubric

- [ ] Accurately explains ClusterIP, NodePort (port range 30000–32767), LoadBalancer, ExternalName, and Headless Service (`clusterIP: None`).
- [ ] Explains the layering relationship: LoadBalancer builds on NodePort, which builds on ClusterIP (unless direct-to-pod LB controller mode is used).
- [ ] Flags why one `LoadBalancer` per HTTP microservice is expensive and unmanageable compared to Ingress / Gateway API.
- [ ] Matches each Service type to concrete production use cases (internal APIs, external RDS alias, non-HTTP TCP/UDP exposure, StatefulSet peer discovery).
- [ ] Addresses source IP preservation / hop trade-off (`externalTrafficPolicy: Local`) or ExternalName DNS-only behavior.

<details>
<summary>Model Answer</summary>

**Summary:** Use `ClusterIP` for internal services, one shared Ingress or Gateway behind a single `LoadBalancer` for HTTP, `ExternalName` for external DNS aliases, and Headless Services for StatefulSets—and avoid `NodePort` for public traffic.

**Key Talking Points:**

- `ClusterIP` (default): stable internal-only virtual IP reachable strictly within the cluster.
- `NodePort`: allocates a port in 30000–32767 on every worker node and forwards to the ClusterIP; rarely used directly for public production apps due to node exposure and port constraints.
- `LoadBalancer`: provisions a cloud L4 load balancer. On EKS, the AWS Load Balancer Controller creates an NLB that is internal by default; add the annotation `service.beta.kubernetes.io/aws-load-balancer-scheme: internet-facing` to make it public (ALBs come from Ingress instead). Great for Ingress controllers or non-HTTP TCP/UDP services, wasteful if created per HTTP microservice.
- `ExternalName`: creates a DNS CNAME alias pointing at an external hostname like an RDS endpoint; Kubernetes does *not* proxy the packets.
- Headless (`clusterIP: None`): skips virtual IP creation so DNS returns individual Pod IPs—essential for StatefulSets and clustered databases/brokers.

**Sample Spoken Response:**

In that PR review I'd push back on both `LoadBalancer` everywhere and `NodePort` for the public API. `ClusterIP` is the default and should be used for all internal microservices because it exposes a stable virtual IP strictly inside the cluster. `NodePort` builds on top of `ClusterIP` by opening a static port between 30000 and 32767 on every node—useful for bare-metal labs or debugging, not great for public traffic where you want TLS, standard ports 80/443, and clean failover.

`LoadBalancer` builds on top of that (or routes straight to Pods with cloud LB controllers) by provisioning a real cloud load balancer. On EKS, the AWS Load Balancer Controller creates an NLB that is internal by default. To make it public, you add the annotation `service.beta.kubernetes.io/aws-load-balancer-scheme: internet-facing`. Creating one per microservice gets expensive fast and fragments TLS and WAF rules. Instead, keep all 20 microservices as `ClusterIP` and put *one* Ingress or Gateway API controller behind a single `LoadBalancer` to handle host/path L7 routing. For legacy apps referencing an external RDS database, `ExternalName` returns a DNS CNAME without proxying traffic—letting you migrate later just by changing the Service. And if you run StatefulSets like Kafka or Postgres that need stable per-Pod DNS names instead of a virtual IP, use a Headless Service with `clusterIP: None`.

</details>

---

<a id="s15-rp01"></a>

### s15-rp01: Kubernetes Mock Interview - Part 1: Kubernetes Landscape & Why It Exists

- **ID:** `mock-s15-rp01` · **Section:** 15 · **Domain:** Kubernetes · **Difficulty:** `core` · **Recommended Time:** 10 min

#### Scenario

A Series B startup grew from 4 monolith engineers to 65 engineers running 40 microservices on raw EC2 VMs with custom systemd scripts and Capistrano. The CTO asks you to pitch honestly why Kubernetes makes sense *now*—and identify two situations where a simpler platform would still beat it.

#### Core Questions

1. **What specific operational pain points emerge at ~40 microservices on raw VMs that container orchestration fundamentally solves?**
   - *Hint:* Low server utilization/bin-packing waste, inconsistent host drift, brittle rollback/deploy scripts, manual scaling/healing, fragmented service discovery & secrets.
2. **How does Kubernetes fit into the broader CNCF/container-orchestration landscape compared to Docker Swarm, HashiCorp Nomad, and serverless containers (ECS Fargate, Cloud Run, Azure Container Apps)?**
   - *Hint:* Swarm = simple but minimal ecosystem; Nomad = lightweight multi-workload scheduler; Fargate/Cloud Run/ACA = lowest ops overhead; K8s = dominant extensible ecosystem/talent pool/portability.
3. **What hidden organizational prerequisites ('you must be this tall to ride Kubernetes') should leadership budget for before adopting K8s?**
   - *Hint:* Containerized stateless discipline, CI/CD maturity, observability stack, RBAC/security governance, dedicated platform engineering ownership, upgrade lifecycle cadence (~3 minor releases/year).

#### Follow-Up Questions

- What does CNCF portability really mean in practice—can you lift-and-shift an entire EKS cluster onto GKE in one afternoon?
- If half of your workloads are spiky HTTP APIs with zero sustained baseline traffic, how do serverless container platforms compare on cost and ops?

#### Self-Scoring Rubric

- [ ] Connects Kubernetes value directly to concrete 40-service organizational pain (utilization, drift, scaling, discovery, rollouts).
- [ ] Compares Kubernetes objectively against Docker Swarm, Nomad, and serverless containers (ECS Fargate, Cloud Run, ACA).
- [ ] Flags realistic adoption costs (dedicated platform skills, upgrades every ~4 months, add-on sprawl, observability).
- [ ] Distinguishes API portability (workloads/Helm) from full cloud-integration portability (IAM, LB, CSI, managed DBs).

<details>
<summary>Model Answer</summary>

**Summary:** At 40 services, hand-built VM scripts break down and Kubernetes (on AWS, usually EKS) gives every team one standard platform—but only adopt it if you can pay the platform tax, because ECS on Fargate is often simpler.

**Key Talking Points:**

- Why K8s exists at scale: automated bin-packing cuts wasted VM headroom, immutable containers stop host drift, standardized Deployments/Services/Probes give every team one operational contract.
- Landscape trade-offs: on AWS, serverless containers (ECS on Fargate or ECS Express Mode) minimize ops for simple, spiky HTTP APIs; Docker Swarm is easy but limited; Nomad is lean and also runs non-container jobs; Kubernetes (EKS) leads in extensibility, operators, ecosystem tooling, and talent. Cloud Run and Azure Container Apps are the equivalents on other clouds.
- Hidden adoption tax: ~3 minor K8s upgrades per year, add-on curation (CNI, Ingress, certs, external-secrets, monitoring), security posture, and FinOps visibility require dedicated platform stewardship.
- Portability nuance: app specs (`Deployment`, Helm charts) move cleanly between clusters, while IAM (e.g., EKS Pod Identity), load balancers (AWS Load Balancer Controller), storage classes (EBS CSI), and managed databases stay cloud-specific.

**Sample Spoken Response:**

With 4 services, systemd scripts on VMs work fine. With 40 microservices and 65 engineers, they break down. Every team invents its own deploy script. VMs drift out of sync. Hardware sits half idle because capacity isn't shared. And someone gets paged just to restart a dead process. Kubernetes fixes this with one standard way to run everything. It packs containers onto machines, restarts them when they fail, gives each service a stable name, and rolls out new versions safely.

It's not the only option. On AWS, ECS on Fargate or ECS Express Mode means no servers to manage at all, and that's often the smarter pick for a small ops team with simple HTTP services. Cloud Run and Azure Container Apps are the same idea on other clouds. Docker Swarm is simpler, but its ecosystem is shrinking. Nomad is lightweight and can also run plain binaries. I'd still pick Kubernetes on EKS here, because 65 engineers need shared guardrails, a big ecosystem, and skills that are easy to hire for.

Two honest caveats. First, there's a platform tax: about three minor upgrades a year, add-ons to maintain, and a team that owns the platform. Second, portability is only partial. Our Deployments and Helm charts move between clusters easily, but IAM, load balancers, storage, and managed databases stay tied to AWS.

</details>

---

<a id="s15-rp02"></a>

### s15-rp02: Kubernetes Mock Interview - Part 2: Cluster Architecture & Core Workload Objects

- **ID:** `mock-s15-rp02` · **Section:** 15 · **Domain:** Kubernetes · **Difficulty:** `intermediate` · **Recommended Time:** 12 min

#### Scenario

You're architecting a production cluster to run four very different workloads: a stateless REST API, a log-shipping agent that must sit on every worker node, a nightly ETL billing calculation, and a 3-node Kafka cluster needing stable hostnames and dedicated disks.

#### Core Questions

1. **Which exact Kubernetes workload controller do you assign to each of those four workloads, and why?**
   - *Hint:* REST API -> Deployment; log shipper -> DaemonSet; nightly ETL -> CronJob (creates Jobs); Kafka -> StatefulSet (with Headless Service + volumeClaimTemplates).
2. **How do `initContainers` and native sidecar containers (`initContainers` with `restartPolicy: Always`) differ from regular multi-container Pods?**
   - *Hint:* Regular initContainers run sequentially to completion before app containers start; native sidecars start in order before app, stay alive for Pod lifetime, and shut down after app exits.
3. **Explain `etcd` consistency (Raft quorum) and why control-plane HA requires an *odd* number of control-plane/etcd nodes (3 or 5, not 2 or 4).**
   - *Hint:* Quorum = floor(N/2)+1. 3 tolerates 1 failure (quorum 2); 4 still tolerates only 1 failure (quorum 3) with worse write latency; 5 tolerates 2 failures (quorum 3).

#### Follow-Up Questions

- What happens inside a `CronJob` if last night's billing ETL takes 25 hours and tonight's run is scheduled? Which field controls that?
- In a multi-container Pod, if container A listens on `localhost:8080`, can container B reach it on `127.0.0.1:8080`—and what resource trade-off occurs if one container OOMs?

#### Self-Scoring Rubric

- [ ] Maps all four workloads cleanly to Deployment, DaemonSet, CronJob/Job, and StatefulSet with accurate justification.
- [ ] Distinguishes sequential `initContainers`, native sidecars (`restartPolicy: Always`), and regular containers.
- [ ] Explains Raft quorum math accurately (`floor(N/2)+1`) for 3 vs 4 vs 5 etcd nodes.
- [ ] Covers `CronJob` `concurrencyPolicy` (`Allow`, `Forbid`, `Replace`) and failure/history limits.
- [ ] Understands shared network namespace vs independent container OOM/restart scope inside a multi-container Pod.

<details>
<summary>Model Answer</summary>

**Summary:** Match each workload to the controller built for its lifecycle—Deployment, DaemonSet, CronJob, or StatefulSet—and remember etcd needs an odd number of members for quorum (on EKS, AWS runs etcd for you).

**Key Talking Points:**

- Controller fit: `Deployment` (interchangeable stateless replicas), `DaemonSet` (exactly one Pod per matching node, automatically tracks node joins), `CronJob` (spawns `Job` objects on schedule—set `concurrencyPolicy: Forbid` and `startingDeadlineSeconds` for billing ETL), `StatefulSet` (ordered names `kafka-0/1/2`, per-Pod PVCs via `volumeClaimTemplates`, Headless Service DNS).
- Multi-container startup: classic `initContainers` run sequentially to completion (e.g., wait for DB/migrations) before app containers start; Kubernetes native sidecars (`initContainers` with `restartPolicy: Always`) start first, stay running alongside the app (service mesh proxy, log forwarder), and terminate last.
- Raft quorum in `etcd`: quorum = `floor(N/2) + 1`. Three nodes tolerate 1 failure (need 2), four nodes *still* tolerate only 1 failure (need 3) while adding consensus overhead, five tolerate 2 failures. On EKS, AWS runs and scales etcd for you.
- Containers in a Pod share `localhost` and IPC, and can share volumes—yet each container keeps its own cgroup memory limit and restart counter.

**Sample Spoken Response:**

I'd match each workload to the controller built for its lifecycle. The stateless REST API goes in a `Deployment`, for rolling updates and easy scaling. The log shipper goes in a `DaemonSet`, which runs one copy on every node, including new nodes added by autoscaling. The nightly billing ETL goes in a `CronJob`, which creates a `Job` each night. I'd set `concurrencyPolicy: Forbid`, so a slow run never overlaps the next one and double-bills customers. `Allow`, the default, lets runs overlap, and `Replace` cancels the running Job and starts the new one. I'd also set `backoffLimit` for retries, plus history limits so we keep a few finished and failed Jobs for debugging. Kafka goes in a `StatefulSet` with a Headless Service. Each broker gets a stable name like `kafka-0` and its own disk that reattaches after a restart.

Inside a Pod, containers share one IP and `localhost`. But each one has its own memory limit and restart count, so one can be OOMKilled while the others keep running. Regular `initContainers` run one after another and must finish before the app starts. Native sidecars are init containers with `restartPolicy: Always`. They start first, run alongside the app, and stop after it.

Finally, etcd uses Raft, which needs a majority: N divided by two, plus one. Three nodes survive one failure. Four still survive only one, and writes get slower. Five survive two. On EKS, AWS runs etcd for you, but this is why clusters always use odd numbers.

</details>

---

<a id="s15-rp03"></a>

### s15-rp03: Kubernetes Mock Interview - Part 3: Services & Service Discovery

- **ID:** `mock-s15-rp03` · **Section:** 15 · **Domain:** Kubernetes · **Difficulty:** `intermediate` · **Recommended Time:** 11 min

#### Scenario

After scaling a gRPC microservice from 2 to 10 replicas behind a standard Kubernetes `ClusterIP` Service, traffic sits heavily pinned to just 2 of the 10 Pods, and occasional 502 errors spike for 2–3 seconds every time a Pod rolls out during peak hours.

#### Core Questions

1. **Why does a standard `ClusterIP` Service fail to evenly load-balance long-lived gRPC (HTTP/2) connections across 10 replicas—and how do you fix it?**
   - *Hint:* `kube-proxy` operates at L4 (TCP connection setup), not L7 (per-RPC). A single HTTP/2 connection stays pinned to one Pod. Fix with client-side DNS load balancing (Headless Service) or L7 proxy/service mesh (Envoy/Linkerd/Istio).
2. **Explain the exact race condition causing 502 errors during rolling updates even when `readinessProbe` is configured, and how `preStop` + graceful shutdown fixes it.**
   - *Hint:* SIGTERM to container happens *in parallel* with EndpointSlice removal and kube-proxy iptables updates across nodes. If app closes socket immediately, in-flight/new packets still arrive briefly. Add a 5-15s `preStop` sleep (built-in `lifecycle.preStop.sleep.seconds`, no shell needed) + keep-alive draining inside `terminationGracePeriodSeconds`.
3. **Compare `kube-proxy` in `iptables` mode vs `nftables` mode vs eBPF dataplanes (like Cilium)—and where does the older `IPVS` mode fit today?**
   - *Hint:* `iptables` = O(n) linear rule traversal (slow at thousands of Services); `nftables` = GA in 1.33 and the recommended mode, uses sets/maps for fast lookups and updates at scale; `IPVS` = older hash-table mode, deprecated in 1.35; eBPF = bypasses iptables entirely, faster kernel routing + built-in observability/NetworkPolicy.

#### Follow-Up Questions

- What is the difference between legacy `Endpoints` objects and `EndpointSlices`, and why did Kubernetes introduce `EndpointSlices`?
- If a Pod in namespace `team-a` queries `http://billing` vs `http://billing.team-b.svc.cluster.local`, how does CoreDNS + `/etc/resolv.conf` `ndots:5` affect DNS latency?

#### Self-Scoring Rubric

- [ ] Diagnoses L4 TCP pinning for HTTP/2 / gRPC accurately and proposes L7 proxy/mesh or Headless client-side LB.
- [ ] Traces the parallel `SIGTERM` vs EndpointSlice/kube-proxy propagation race condition during Pod termination.
- [ ] Fixes 502 rollouts with `preStop` sleep hook + app SIGTERM draining + sufficient `terminationGracePeriodSeconds`.
- [ ] Compares `iptables`, `nftables` (GA 1.33, recommended; `IPVS` deprecated in 1.35), and eBPF/Cilium scaling characteristics accurately.
- [ ] Explains `EndpointSlices` scalability or `ndots:5` extra DNS lookup behavior.

<details>
<summary>Model Answer</summary>

**Summary:** Services balance per TCP connection, so long-lived gRPC connections need per-request balancing, and rollout 502s are fixed with a short `preStop` sleep plus graceful draining.

**Key Talking Points:**

- gRPC pinning: `kube-proxy` routes at TCP connect time; HTTP/2 reuses one persistent TCP connection for thousands of RPCs. Fixes: client-side LB with a Headless Service (`clusterIP: None`), an L7 service mesh (Linkerd/Istio/Envoy), or server-side `MAX_CONNECTION_AGE`.
- Zero-downtime rollout race: Kubernetes sends `SIGTERM` to the container *concurrently* with removing the Pod from EndpointSlices and updating node iptables/nftables rules. Add the built-in `lifecycle.preStop.sleep.seconds: 10` hook (no shell needed, so it works in distroless images) so the app keeps serving until routing rules converge, then drain cleanly within `terminationGracePeriodSeconds`.
- Dataplanes: `iptables` scans rules linearly (O(n), lags at scale); `nftables` mode (GA in 1.33, now the recommended choice) uses sets/maps for much faster lookups and updates; the older `IPVS` mode is deprecated as of 1.35; eBPF (Cilium) bypasses netfilter altogether for lower latency and Hubble visibility.
- `EndpointSlices` split large Service backends into bounded slices (~100 endpoints) so updating 1 Pod doesn't rewrite a massive monolithic `Endpoints` object to every node.
- `ndots:5` in `/etc/resolv.conf` causes external hostnames with <5 dots to try multiple cluster search-domain suffixes first unless given a trailing dot or tuned `dnsConfig`.

**Sample Spoken Response:**

Both problems come from how Kubernetes Services work at Layer 4, the TCP level. First, the gRPC pinning. `kube-proxy` only picks a backend Pod when a new TCP connection opens. gRPC runs on HTTP/2, which sends thousands of requests down one long-lived connection. So when we scale from 2 to 10 replicas, existing clients stay stuck on the first 2 Pods. To fix it, I'd add Layer 7, per-request load balancing with a service mesh like Linkerd or Istio. Simpler options are client-side round-robin over a Headless Service (`clusterIP: None`), or a server-side max connection age so clients reconnect regularly.

Second, the 502s during rollouts. When a Pod starts terminating, Kubernetes sends `SIGTERM` at the same time as it removes the Pod from EndpointSlices and updates routing rules on every node. For a few seconds, old rules still send requests to a Pod that's shutting down. The fix is a `preStop` hook. The built-in `lifecycle.preStop.sleep.seconds: 10` needs no shell, so it works in distroless images. The Pod keeps serving while the rules catch up, then the app drains connections within `terminationGracePeriodSeconds`.

At scale, the dataplane matters too. `iptables` mode checks rules one by one, so it slows down with thousands of Services. `nftables` mode, GA in 1.33, is now the recommended choice, and `IPVS` is deprecated as of 1.35. Cilium's eBPF dataplane is another fast option. EndpointSlices help as well, because a change to one Pod only rewrites a small slice instead of one huge list.

</details>

---

<a id="s15-rp04"></a>

### s15-rp04: Kubernetes Mock Interview - Part 4: Ingress & Gateway API

- **ID:** `mock-s15-rp04` · **Section:** 15 · **Domain:** Kubernetes · **Difficulty:** `intermediate` · **Recommended Time:** 11 min

#### Scenario

Your platform team supports 12 product squads sharing one EKS/GKE cluster. The old NGINX Ingress setup has turned into a fragile pile of vendor-specific annotations (`nginx.ingress.kubernetes.io/...`), teams can accidentally steal each other's hostnames, and you need native canary header-based traffic splitting. Walk through migrating from Ingress to Gateway API.

#### Core Questions

1. **What is the difference between an `Ingress` resource and an `Ingress Controller`, and why does applying an `Ingress` YAML do nothing if no controller is installed?**
   - *Hint:* Ingress is purely declarative L7 routing config (rules/hosts/paths/TLS); the Controller (F5 `nginxinc/kubernetes-ingress`, AWS ALB Controller, Traefik, Envoy—noting community `kubernetes/ingress-nginx` was retired March 2026, with no further releases or security fixes) watches Ingress objects and programs the real proxy/cloud LB.
2. **What architectural limitations in the classic `Ingress` API drove Kubernetes to create **Gateway API**, and how are Gateway API's role-oriented resources structured?**
   - *Hint:* Ingress lacks role separation, cross-namespace safety, standard L4/gRPC/header routing/weighted canary splitting—leading to non-portable annotation sprawl. Gateway API splits into `GatewayClass` (infra provider), `Gateway` (platform ops), and `HTTPRoute`/`GRPCRoute`/`TCPRoute` (experimental) (app devs).
3. **How do you manage TLS certificates automatically and support a 90/10 canary rollout or header-based routing in Gateway API?**
   - *Hint:* On EKS with the AWS Load Balancer Controller, the ALB terminates TLS with ACM certificates; `cert-manager` is for in-cluster proxies (Envoy/NGINX), automating Let's Encrypt/ACME/Vault TLS renewal into Secrets referenced by Gateway listeners; `HTTPRoute` natively specifies `weight: 90` / `weight: 10` and `matches: [{ headers: ... }]` without annotations.

#### Follow-Up Questions

- How does `ReferenceGrant` protect multi-tenant clusters in Gateway API when a team's `HTTPRoute` tries to target a Service in a different namespace?
- If you use AWS Load Balancer Controller, Azure Application Gateway for Containers, or GKE Gateway Controller, what changes versus running an in-cluster Envoy proxy?

#### Self-Scoring Rubric

- [ ] Clearly separates declarative `Ingress` spec from the reconciling `Ingress Controller`.
- [ ] Explains classic Ingress pain points accurately (annotation sprawl, single-persona ownership, weak canary/header/gRPC support).
- [ ] Correctly maps Gateway API persona resources: `GatewayClass`, `Gateway`, `HTTPRoute` (plus `GRPCRoute` and experimental `TCPRoute`).
- [ ] Shows native weighted canary / header routing in `HTTPRoute` and mentions `cert-manager` TLS lifecycle.
- [ ] Explains `ReferenceGrant` cross-namespace security or cloud-managed LB vs in-cluster proxy trade-offs.

<details>
<summary>Model Answer</summary>

**Summary:** Ingress is a minimal spec that needs a controller and leans on vendor annotations, while Gateway API splits ownership into `GatewayClass`, `Gateway`, and Routes with built-in canaries and safe cross-namespace rules.

**Key Talking Points:**

- Ingress = declarative HTTP/HTTPS routing spec only; without an Ingress Controller reconciling it, nothing listens for traffic. On EKS that's usually the AWS Load Balancer Controller creating an ALB; elsewhere Traefik or Envoy-based controllers. Note community `kubernetes/ingress-nginx` was retired March 2026, with no further releases or security fixes.
- Ingress limitations: vendor annotation sprawl breaks portability, no standard weighted canary/header/mirroring/TCP-gRPC support, and weak multi-tenant RBAC separation.
- Gateway API roles: **infra provider** defines `GatewayClass`; **platform ops** creates `Gateway` (ports, TLS certs, allowed namespaces/listeners); **app squads** attach `HTTPRoute`/`GRPCRoute` to their own services via RBAC.
- `HTTPRoute` provides first-class `weight` splitting (e.g., 90/10 canary), header/query/method matching, URL rewrites, and traffic mirroring—zero annotations needed.
- `ReferenceGrant` requires explicit opt-in from the target namespace before cross-namespace references (an `HTTPRoute` pointing at another team's Service, or a `Gateway` using a TLS Secret from another namespace) are allowed; which Routes may attach to a Gateway is controlled separately by the listener's `allowedRoutes` and hostnames. Use ACM certificates when an ALB terminates TLS, or `cert-manager` for automated TLS issuance/rotation on in-cluster proxies.

**Sample Spoken Response:**

An `Ingress` is just a routing document. Nothing happens until an Ingress Controller watches it and configures a real proxy or load balancer. On EKS, that's usually the AWS Load Balancer Controller, which turns each Ingress into an ALB, an Application Load Balancer. One warning: the community `ingress-nginx` project was retired in March 2026, with no more releases or security fixes, so teams still on it should migrate.

Ingress has two big problems. The spec is tiny, so timeouts, rewrites, header routing, canary weights, and gRPC settings all ended up in vendor-specific annotations that don't carry over between controllers. And one object mixes platform concerns like TLS with each team's path rules, so ownership gets messy.

**Gateway API** fixes both by splitting roles. The infra team picks a `GatewayClass`—on EKS, the AWS Load Balancer Controller, which builds an ALB for HTTP routes. The platform team owns the `Gateway`: ports, TLS, hostnames, and `allowedRoutes`, which controls which namespaces may attach. With an ALB, certificates come from ACM, AWS Certificate Manager; `cert-manager` is for in-cluster proxies like Envoy. Then each of the 12 squads owns its own `HTTPRoute` or `GRPCRoute`. Weighted 90/10 canaries and header matching are built in, with no annotations. `TCPRoute` exists too, but it's still experimental.

Finally, if a route points at a Service in another namespace, that namespace must opt in with a `ReferenceGrant`. That stops teams from reaching into each other's namespaces.

</details>

---

<a id="s15-rp05"></a>

### s15-rp05: Kubernetes Mock Interview - Part 5: Labels, Selectors, Namespaces & the Declarative Model

- **ID:** `mock-s15-rp05` · **Section:** 15 · **Domain:** Kubernetes · **Difficulty:** `core` · **Recommended Time:** 10 min

#### Scenario

After a chaotic migration, a cluster has everything dumped into `default`, teams fight over Service names and cluster CPU, someone ran `kubectl edit` on a prod Deployment causing drift against Git, and `annotations` are being misused inside Service selectors.

#### Core Questions

1. **What is the exact difference between **labels** and **annotations**, and why can't you select Pods using annotations?**
   - *Hint:* Labels = indexed identifying key-value pairs used by selectors (`app`, `env`, `tier`, `version`), strict charset/63-char value limits. Annotations = non-identifying rich metadata (URLs, commit SHAs, controller hints, JSON blobs), not selectable/indexed.
2. **What do Kubernetes **Namespaces** actually isolate—and what crucial things do they *not* isolate by default?**
   - *Hint:* Isolate object names, RBAC scope, ResourceQuotas, LimitRanges, DNS prefix. They do NOT isolate pod-to-pod network traffic (need NetworkPolicy), host kernel, or node CPU/memory automatically.
3. **Compare **imperative** (`kubectl run`, `kubectl edit`) vs **declarative** (`kubectl apply` + Server-Side Apply) workflows, and explain how Kubernetes resolves ownership conflicts.**
   - *Hint:* Imperative commands mutate live objects without repeatable intent/Git audit. `kubectl apply` computes a 3-way merge (`last-applied-configuration` annotation) or Server-Side Apply tracks `managedFields` per field manager.

#### Follow-Up Questions

- What is a critical danger of changing `.spec.selector.matchLabels` on an existing `Deployment`?
- If two teams share a cluster using Namespaces, what objects prevent Team A from starving Team B's memory or launching 500 Pods?

#### Self-Scoring Rubric

- [ ] Contrasts labels (indexed, selectable, strict size rules) vs annotations (arbitrary metadata, non-selectable).
- [ ] Correctly notes Namespaces provide logical/naming/RBAC/quota scoping—NOT network isolation by default (requires NetworkPolicy).
- [ ] Explains declarative 3-way merge (`kubectl apply`) and Server-Side Apply (`managedFields`).
- [ ] Highlights `ResourceQuota` and `LimitRange` for multi-tenant noisy-neighbor protection.
- [ ] Knows Deployment `.spec.selector` is immutable after creation (and risks of overlapping selectors).

<details>
<summary>Model Answer</summary>

**Summary:** Labels are indexed tags that selectors use, annotations are free-form metadata, and Namespaces scope names, RBAC, and quotas but not network traffic—with all changes flowing declaratively from Git.

**Key Talking Points:**

- Labels vs annotations: labels are short (≤63-char values), indexed, and queried by Services, ReplicaSets, NetworkPolicies, and PDBs. Annotations hold longer arbitrary metadata (build SHAs, Prometheus scrape hints, ingress/controller config) and are never indexed for selectors.
- Namespaces isolate names, DNS (`<svc>.<ns>.svc.cluster.local`), RBAC bindings, and quotas—they do *not* block cross-namespace Pod traffic (you must add `NetworkPolicy`) and don't isolate nodes or cluster-scoped objects (`ClusterRole`, `PV`, `CRD`, `Node`).
- Noisy-neighbor guardrails: pair every team namespace with `ResourceQuota` (aggregate CPU/RAM/object caps) and `LimitRange` (default/min/max per-container requests & limits).
- Declarative vs imperative: `kubectl edit` causes immediate drift and audit loss. Client-side `kubectl apply` uses the `last-applied-configuration` annotation for 3-way merge; **Server-Side Apply** moves conflict tracking into `metadata.managedFields` on the API server.
- Deployment `spec.selector.matchLabels` is immutable after creation—so always use stable identity labels (e.g., `app.kubernetes.io/name`), not version tags, in selectors.

**Sample Spoken Response:**

Labels and annotations do different jobs. Labels are short, indexed tags like `app`, `tier`, or `team`. Selectors use them to connect Services, ReplicaSets, NetworkPolicies, and PodDisruptionBudgets to Pods. Annotations aren't indexed and can't be selected on. They hold free-form metadata like a Git SHA, an owner's Slack channel, or controller settings. One rule: keep changing values like image versions out of a Deployment's selector, because `spec.selector` can't be changed after creation. And never let two Deployments use overlapping selectors, or they'll fight over the same Pods.

Next, putting everything in `default` invites name collisions. I'd give each team or environment its own Namespace for names, RBAC, and DNS. But Namespaces **don't** block network traffic by default. You still need `NetworkPolicy` for that. I'd also add a `ResourceQuota` to cap each team's total CPU and memory, and a `LimitRange` to set default requests and limits per container. That way one team can't starve the others.

Finally, I'd stop direct `kubectl edit` in production and manage everything from Git. Classic `kubectl apply` does a three-way merge using the `last-applied-configuration` annotation. Server-Side Apply moves that tracking onto the API server, in `managedFields`. That way tools like the HPA and Argo CD don't silently overwrite each other's fields.

</details>

---

<a id="s15-rp06"></a>

### s15-rp06: Kubernetes Mock Interview - Part 6: Autoscaling

- **ID:** `mock-s15-rp06` · **Section:** 15 · **Domain:** Kubernetes · **Difficulty:** `intermediate` · **Recommended Time:** 12 min

#### Scenario

During a Black Friday flash sale, your checkout API hit 100% CPU while queue depth in SQS/PubSub jumped to 50,000 messages—yet HPA scaled too slowly, new Pods sat `Pending` for 6 minutes, and a batch worker got OOMKilled repeatedly because its memory request was guessed poorly.

#### Core Questions

1. **Compare **HPA**, **VPA**, **KEDA**, **Cluster Autoscaler**, and **Karpenter**—what layer does each scale and how do they interact?**
   - *Hint:* Pod layer: HPA (replica count on CPU/mem/custom metrics), KEDA (event-driven scale-to-zero on queues/Kafka/Prometheus), VPA (CPU/mem requests/limits right-sizing). Node layer: Cluster Autoscaler (ASG/node pool size) vs Karpenter (direct right-sized node provisioning in seconds).
2. **Why did HPA fail to scale the queue worker effectively on CPU alone, and why is combining HPA and VPA on the *same* CPU/memory metric dangerous?**
   - *Hint:* Queue workers are often I/O-bound (low CPU, huge queue backlog)—scale on queue depth/lag via KEDA/custom metrics. Running HPA + VPA on the same metric causes thrashing/fighting loops (use VPA in `Off`/recommendation mode or VPA on mem + HPA on RPS/CPU).
3. **Why did newly scaled Pods sit `Pending` for 6 minutes, and what levers cut scale-out latency during a flash sale?**
   - *Hint:* Node provisioning lag (slow ASG/Cluster Autoscaler, big images, slow app boot). Fixes: Karpenter (fast bin-packing), warm buffer/overprovisioning Pods (low-priority pause Pods), slim images/SOCI lazy loading or parallel image pull on EKS, readiness tuning, pre-scale schedule.

#### Follow-Up Questions

- What happens if you create an HPA targeting `cpu: 70%`, but the Pods don't have `resources.requests.cpu` defined?
- Why does HPA have a `scaleDown.stabilizationWindowSeconds` (default 5 min), and what happens if you set it to `0` during spiky traffic?

#### Self-Scoring Rubric

- [ ] Clearly distinguishes Pod-layer autoscalers (HPA, VPA, KEDA) from node-layer autoscalers (Cluster Autoscaler, Karpenter).
- [ ] Identifies missing `resources.requests` as a fatal HPA blocker (percentage cannot be computed).
- [ ] Recommends event-driven scaling (KEDA / external queue metrics) for queue workers instead of CPU-only.
- [ ] Explains HPA vs VPA conflict/thrashing and safe coexistence patterns (`Off` recommender mode or orthogonal metrics).
- [ ] Addresses real-world scale-out latency fixes (Karpenter, low-priority overprovisioning Pods, smaller images, scheduled pre-scaling, stabilization windows).

<details>
<summary>Model Answer</summary>

**Summary:** Pod autoscalers (HPA, KEDA, VPA) decide how many or how big Pods are, node autoscalers (Karpenter on EKS, or Cluster Autoscaler) add machines, and flash-sale lag comes from wrong scaling signals, missing requests, and slow node provisioning.

**Key Talking Points:**

- HPA scales replica count based on `metrics-server` CPU/memory utilization (requires `resources.requests` to be set!) or custom/external metrics. `behavior.scaleDown.stabilizationWindowSeconds` (default 300s) prevents thrashing.
- KEDA plugs into HPA to scale on external event sources—Amazon SQS queue depth or Kafka consumer lag, among many others—including **scale-to-zero**.
- VPA adjusts CPU/memory `requests` (and proportionally `limits`)—never point VPA and HPA at the *same* metric simultaneously or they fight endlessly. Run VPA in `Off` mode for recommendations, or pair VPA on memory with HPA on RPS/queue depth.
- Node layer: Cluster Autoscaler reacts to `Pending` Pods by bumping EC2 Auto Scaling group counts (rigid instance types, slower); **Karpenter** provisions right-sized on-demand/Spot EC2 nodes directly via cloud APIs in ~30–60s and consolidates idle nodes.
- Cutting 6-min `Pending` delays: switch to Karpenter, run low-priority `pause` buffer Pods to trigger node scale ahead of bursts, shrink container images (or use SOCI lazy loading / parallel image pull on EKS), and schedule baseline warm capacity before known events like Black Friday.

**Sample Spoken Response:**

Autoscaling works in two layers. Pod autoscalers decide how many Pods to run, or how big. Node autoscalers add machines when those Pods don't fit.

On the Pod side, the Horizontal Pod Autoscaler, or **HPA**, adds replicas. It needs `resources.requests` set, because it measures CPU as a percentage of the request. Its scale-down stabilization window, five minutes by default, stops replicas from flapping on short dips. For the 50,000-message backlog, CPU is the wrong signal, because queue workers mostly wait on I/O. I'd use **KEDA**, an event-driven autoscaler, to scale on SQS queue depth or Kafka lag. It can also scale to zero.

For the OOMKilled batch worker, the Vertical Pod Autoscaler, or **VPA**, right-sizes the requests. Just never point VPA and HPA at the same metric, like CPU, or they'll fight. For HPA workloads, run VPA in `Off` mode and just read its recommendations.

Finally, the six-minute `Pending` wait. On EKS, I'd replace Cluster Autoscaler's fixed node groups with **Karpenter**, which launches right-sized EC2 nodes in about a minute. I'd also keep a few low-priority overprovisioning Pods as a warm buffer, shrink images so they pull faster, and pre-scale minimum replicas before known flash sales.

</details>

---

<a id="s15-rp07"></a>

### s15-rp07: Kubernetes Mock Interview - Part 7: Storage & Volume Provisioning

- **ID:** `mock-s15-rp07` · **Section:** 15 · **Domain:** Kubernetes · **Difficulty:** `intermediate` · **Recommended Time:** 11 min

#### Scenario

A production Deployment using a cloud block volume (`ReadWriteOnce`) got stuck in `Multi-Attach error for volume` during a rolling update when the new Pod landed on a second node in the same Availability Zone. Another team deleted a PVC by accident and panicked wondering if their database disk vanished.

#### Core Questions

1. **Explain the relationship between **PV**, **PVC**, **StorageClass**, and **CSI** in dynamic volume provisioning.**
   - *Hint:* PVC = user's storage request (size/accessMode/class); StorageClass = template specifying CSI provisioner, parameters, reclaimPolicy, volumeBindingMode; PV = actual cluster-scoped storage object; CSI = plugin standard talking to EBS/Azure Disk/PD.
2. **Why did `Multi-Attach error` happen during the rolling update, and how do `ReadWriteOnce` (RWO), `ReadWriteOncePod` (RWOP), `ReadWriteMany` (RWX), and `ReadOnlyMany` (ROX) differ?**
   - *Hint:* RWO block disk (EBS/Azure Disk/PD) attaches to ONE node at a time. Rolling update with `maxSurge: 1` spawned the new Pod on a second node before old Pod detached! Fix: `Recreate` strategy (or RWX via EFS/Azure Files/Filestore, or StatefulSet, or object storage).
3. **What is the difference between `reclaimPolicy: Delete` vs `Retain`, and why should stateful `StorageClasses` use `volumeBindingMode: WaitForFirstConsumer`?**
   - *Hint:* `Delete` destroys cloud disk when PVC is deleted (data loss risk!); `Retain` keeps PV/disk in `Released` state for manual recovery. `WaitForFirstConsumer` delays provisioning until Scheduler picks the Pod's AZ so disk & Pod land in the same zone!

#### Follow-Up Questions

- What happens when you change `allowVolumeExpansion: true` and bump a PVC's size from `50Gi` to `100Gi`—can you also shrink it back to `50Gi`?
- If a PV with `reclaimPolicy: Retain` is in `Released` state, why won't a brand-new PVC automatically rebind to it?

#### Self-Scoring Rubric

- [ ] Explains PV, PVC, StorageClass, and CSI dynamic provisioning accurately.
- [ ] Diagnoses the RWO `Multi-Attach` rolling-update collision across nodes in the same AZ (a Pod scheduled in another AZ stays `Pending` instead) and proposes concrete fixes.
- [ ] Compares `RWO`, `RWOP`, `RWX`, `ROX` with matching cloud storage examples (AWS EBS/EFS, Azure Disk/Files, GCP PD/Filestore).
- [ ] Explains `reclaimPolicy` (`Retain` vs `Delete`) and `volumeBindingMode: WaitForFirstConsumer` for AZ alignment.
- [ ] Knows PVCs can only expand (never shrink directly) and `Released` PVs keep `claimRef` requiring manual cleanup before rebinding.

<details>
<summary>Model Answer</summary>

**Summary:** A PVC asks a StorageClass and its CSI driver for a disk, and `ReadWriteOnce` disks like EBS attach to only one node, so use `WaitForFirstConsumer`, the right update strategy, and `Retain` for important data.

**Key Talking Points:**

- Object flow: developer submits a `PVC` (size, accessMode, StorageClass) -> CSI driver reads the `StorageClass` -> provisions real cloud disk -> creates `PV` and binds 1:1 to the `PVC`.
- Access modes: `RWO` (block disk mounted on 1 node—Amazon EBS; Azure Disk/GCP PD elsewhere), `RWOP` (single Pod only), `RWX` (shared network filesystem across nodes—Amazon EFS; Azure Files/GCP Filestore elsewhere), `ROX` (read-only across nodes).
- `Multi-Attach` fix: a Deployment's default `RollingUpdate` creates the new Pod before terminating the old one; if scheduled on a different node in the same AZ, the RWO disk can't attach twice (in another AZ the Pod just stays `Pending`). Use `strategy: Recreate` for single-replica RWO apps, switch to `RWX` for shared files, or better yet use object storage / managed DB.
- `volumeBindingMode: WaitForFirstConsumer` waits for the Scheduler to place the Pod *before* creating the disk in the matching AZ (`Immediate` creates AZ deadlocks).
- `reclaimPolicy: Delete` wipes the underlying disk on PVC deletion; use `Retain` for critical data (note a `Released` PV won't rebind until you clear `spec.claimRef`). PVC expansion works upward (`allowVolumeExpansion: true`), never downward.

**Sample Spoken Response:**

With dynamic provisioning, a developer just creates a `PersistentVolumeClaim`, or PVC. It asks for a size, an access mode, and a `StorageClass`. The StorageClass points to a CSI driver—on EKS, the EBS CSI driver—which creates the real disk and binds a `PersistentVolume` to the claim. For zoned disks like EBS, I always set `volumeBindingMode: WaitForFirstConsumer`. That way the disk is created in the same Availability Zone as the Pod.

The `Multi-Attach` error happened because EBS volumes are `ReadWriteOnce`. They attach to one node at a time. The default rolling update started the new Pod on Node B, in the same zone, while the old Pod still held the disk on Node A. If the new Pod had landed in a different zone, it would just sit `Pending` instead. Fixes: use `strategy: Recreate` for single-replica apps, use `ReadWriteMany` storage like EFS for truly shared files, or better, move the data to S3 or a managed database. There's also `ReadWriteOncePod`, for exactly one Pod, and `ReadOnlyMany`, for read-only sharing. On other clouds, Azure Disk or GCP Persistent Disk match EBS, and Azure Files or Filestore match EFS.

On the deleted PVC: while a Pod still uses it, a protection finalizer keeps it in `Terminating`. After that, check the reclaim policy on the PV itself. If it's `Delete`, the disk is gone, so you need snapshots or backups. For production data I use `Retain`. Then the PV becomes `Released`, but you must clear its `claimRef` before a new PVC can bind. And PVCs can grow, but never shrink.

</details>

---

<a id="s15-rp08"></a>

### s15-rp08: Kubernetes Mock Interview - Part 8: Stateful Workloads & Configuration

- **ID:** `mock-s15-rp08` · **Section:** 15 · **Domain:** Kubernetes · **Difficulty:** `intermediate` · **Recommended Time:** 11 min

#### Scenario

A team deployed a 3-node PostgreSQL cluster as a Kubernetes `Deployment` sharing one PVC and stuffed database credentials into base64-encoded `Secret` YAML committed straight into Git. Then they complained that updating a mounted `ConfigMap` didn't restart their app automatically.

#### Core Questions

1. **Why does a `Deployment` break clustered databases, and what specific guarantees does a `StatefulSet` + Headless Service provide instead?**
   - *Hint:* Stable ordinal network identity (`db-0.db.ns.svc`), predictable ordered deploy/scale/shutdown (`0->1->2`, reverse terminate), dedicated persistent volume per Pod via `volumeClaimTemplates` that reattaches across reschedules.
2. **Is base64-encoded Kubernetes `Secret` YAML safe to commit to Git? How do you actually secure and rotate Secrets in production?**
   - *Hint:* Base64 is *encoding*, not encryption! EKS (1.28+) encrypts Secrets with KMS by default (optionally use your own customer managed KMS key); add strict RBAC, and keep Git clean using SOPS with AWS KMS, or External Secrets Operator with Secrets Manager (Secrets Store CSI Driver also works; Azure Key Vault / GCP Secret Manager elsewhere).
3. **How do apps pick up updated `ConfigMap` or `Secret` values—volume mount vs environment variable vs rolling restart?**
   - *Hint:* Env vars (`envFrom`/`valueFrom`) are read once at container startup (NEVER auto-update!). Volume mounts sync eventually via kubelet (unless using `subPath`!), though apps still need file reload or a controlled rollout (hash annotation / Reloader).

#### Follow-Up Questions

- What happens to the PVCs created by a StatefulSet's `volumeClaimTemplates` when you scale the StatefulSet down from 3 replicas to 1, or delete the StatefulSet?
- If you run production Postgres on Kubernetes, when would you use an Operator (e.g., CloudNativePG) versus a managed service like RDS / Azure Database for PostgreSQL / Cloud SQL?

#### Self-Scoring Rubric

- [ ] Clearly articulates StatefulSet guarantees (stable DNS/ordinal name, ordered lifecycle, dedicated PVC per replica) vs Deployment.
- [ ] Debunks base64 as encryption and recommends KMS encryption at rest (default on EKS 1.28+) + External Secrets Operator / CSI Secrets Store / SOPS.
- [ ] Accurately contrasts env var injection (no live reload), mounted volumes (eventual kubelet sync), and `subPath` caveat.
- [ ] Knows StatefulSet PVCs are retained on scale-down/delete by default (to protect data), and that `persistentVolumeClaimRetentionPolicy` can change this.
- [ ] Weighs running stateful DBs with a K8s Operator (CloudNativePG) vs managed cloud databases sensibly.

<details>
<summary>Model Answer</summary>

**Summary:** Run clustered databases as StatefulSets (or better, use Amazon RDS), treat base64 Secrets as plain text and pull them from AWS Secrets Manager, and roll Pods on config changes because env vars never reload.

**Key Talking Points:**

- StatefulSet guarantees: stable names (`pg-0`, `pg-1`, `pg-2`), stable DNS via Headless Service (`pg-0.pg.prod.svc.cluster.local`), ordered startup/shutdown, and independent PVCs via `volumeClaimTemplates` that survive scale-downs and Pod deletes by default (`persistentVolumeClaimRetentionPolicy`, GA in 1.32, can change this).
- Kubernetes `Secrets` are only base64-encoded by default. Production baseline: KMS encryption at rest (on by default in EKS 1.28+; optionally use your own customer managed KMS key), tight RBAC, audit logging, and GitOps-safe delivery via External Secrets Operator, Secrets Store CSI Driver, or SOPS with AWS KMS.
- Config updates: injected env vars stay frozen for the container's lifetime. Mounted ConfigMap/Secret volumes update automatically after kubelet sync delay (except `subPath` mounts, which never update). For predictable updates, hash the ConfigMap into a Pod template annotation (or use Stakater Reloader) to trigger a clean rolling update.
- For critical OLTP databases, default to managed Amazon RDS or Aurora (Azure Flexible Server / Cloud SQL elsewhere) unless compliance, multi-cloud, or cost scale justifies running a battle-tested Operator like CloudNativePG.

**Sample Spoken Response:**

A Deployment treats replicas as interchangeable, and that breaks a clustered database. A `StatefulSet` with a Headless Service fixes it. Each database Pod gets a stable name, like `pg-0`, `pg-1`, and `pg-2`. Pods start and stop in order. And each one gets its own disk, a PVC from `volumeClaimTemplates`, which follows it if it moves to another node. By default, Kubernetes keeps those PVCs even when you scale down or delete the StatefulSet, so data isn't wiped. The `persistentVolumeClaimRetentionPolicy` setting, GA in 1.32, can change that. Still, I'd honestly ask whether we should use Amazon RDS or Aurora instead, so AWS handles backups, point-in-time recovery, and failover. If it must run in the cluster, I'd use a mature operator like CloudNativePG.

On Secrets: base64 is encoding, not encryption. Committing Secret YAML to Git is like committing plain-text passwords. I'd rotate those credentials right away. EKS 1.28 and later already encrypts Secrets at rest with KMS, the AWS Key Management Service, and you can use your own key. Then I'd keep the real values in AWS Secrets Manager and sync them in with External Secrets Operator or the Secrets Store CSI driver.

Finally, config injected as environment variables never refreshes in a running process, and `subPath` mounts don't update either. Adding a config hash annotation to the Pod template, or running Reloader, triggers a clean rollout on every change.

</details>

---

<a id="s15-rp09"></a>

### s15-rp09: Kubernetes Mock Interview - Part 9: Cluster Security & RBAC

- **ID:** `mock-s15-rp09` · **Section:** 15 · **Domain:** Kubernetes · **Difficulty:** `advanced` · **Recommended Time:** 12 min

#### Scenario

A security audit of your multi-tenant Kubernetes cluster uncovered four red flags: every app runs as the `default` ServiceAccount with a `cluster-admin` binding, Pods run privileged as root, there are zero `NetworkPolicies`, and teams still store static cloud access keys inside Secrets to talk to S3/Blob/GCS.

#### Core Questions

1. **Explain Kubernetes **AuthN -> AuthZ (RBAC) -> Admission Control**, and contrast `Role`/`RoleBinding` vs `ClusterRole`/`ClusterRoleBinding`.**
   - *Hint:* AuthN (who: OIDC/X.509/SA JWT) -> AuthZ (what: RBAC Role/ClusterRole + Binding) -> Admission (mutating/validating webhooks, Pod Security Admission). `Role` = namespaced; `ClusterRole` = cluster-wide or reusable template bound inside a namespace via `RoleBinding`!
2. **How do you eliminate static cloud access keys inside Kubernetes Secrets on EKS—and what are the Azure and GCP equivalents?**
   - *Hint:* Workload identity / OIDC federation using projected ServiceAccount JWT tokens: AWS **EKS Pod Identity / IRSA**, Azure **Workload Identity (Entra ID)**, GCP **GKE Workload Identity**.
3. **How do **Pod Security Standards (PSS/PSA)** and **NetworkPolicies** establish zero-trust defaults across namespaces?**
   - *Hint:* PSA enforces `privileged`/`baseline`/`restricted` profiles (replaced deprecated PodSecurityPolicy). NetworkPolicy starts with default-deny ingress & egress, then explicitly allows DNS (UDP/TCP 53) and required app flows. Also mention OPA Gatekeeper / Kyverno.

#### Follow-Up Questions

- What happens if you set `automountServiceAccountToken: false` on Pods that don't call the Kubernetes API?
- In Kubernetes, if a namespace has *one* `NetworkPolicy` allowing port 8080 from `frontend` to `backend`, what happens to traffic from `analytics` to `backend`—and what about egress from `backend`?

#### Self-Scoring Rubric

- [ ] Explains AuthN -> AuthZ (RBAC) -> Admission pipeline clearly, including binding a `ClusterRole` via a namespaced `RoleBinding`.
- [ ] Correctly names EKS workload identity (EKS Pod Identity or IRSA), ideally noting the Azure/GCP Workload Identity equivalents.
- [ ] Applies Pod Security Standards (`restricted` profile) and Policy-as-Code (Kyverno / OPA Gatekeeper).
- [ ] Understands `NetworkPolicy` additive/default-deny semantics (selecting a Pod isolates ONLY the policyTypes listed; remember DNS egress rule!).
- [ ] Mentions `automountServiceAccountToken: false` and least-privilege ServiceAccounts per app.

<details>
<summary>Model Answer</summary>

**Summary:** Secure the cluster in layers—least-privilege RBAC, EKS Pod Identity instead of static keys, Pod Security Admission plus policy tools, and default-deny NetworkPolicies.

**Key Talking Points:**

- RBAC: `Role` is scoped to one Namespace; `ClusterRole` covers cluster-scoped resources or acts as a reusable template (which you can safely bind inside *one* namespace using a `RoleBinding`). Revoke `cluster-admin` immediately and create one ServiceAccount per workload with `automountServiceAccountToken: false` if it doesn't call the K8s API. Humans authenticate with IAM via EKS access entries (the `aws-auth` ConfigMap is deprecated).
- Cloud IAM without static keys: on EKS use **EKS Pod Identity** (or **IRSA**, IAM Roles for Service Accounts), which exchange short-lived ServiceAccount tokens for scoped AWS credentials. Azure and GCP offer Workload Identity for the same job.
- Runtime hardening: enforce **Pod Security Admission** (`restricted` profile: non-root, drop ALL caps, `allowPrivilegeEscalation: false`, seccomp `RuntimeDefault`)—plus Kyverno or OPA Gatekeeper for org policies (e.g., allowed registries, required labels).
- `NetworkPolicy` trap: Pods are wide open until *any* policy selects them for a given `policyType` (`Ingress`/`Egress`). Once selected, everything not explicitly allowed is denied—so apply default-deny ingress+egress per namespace, and never forget to allow UDP/TCP port 53 egress for CoreDNS, the EKS Pod Identity agent (`169.254.170.23:80`) or STS for IRSA, and the API server for controllers! On EKS, the AWS VPC CNI enforces NetworkPolicy natively once enabled (Calico/Cilium also work).

**Sample Spoken Response:**

I'd fix the four audit findings in four layers.

First, the API and RBAC. Every request goes through authentication, then RBAC authorization, then admission control. On EKS, people sign in with IAM through EKS access entries; the old `aws-auth` ConfigMap is deprecated. I'd remove `cluster-admin`, give each app its own `ServiceAccount`, and grant only the exact verbs it needs with namespaced `RoleBindings`. You can even bind a reusable `ClusterRole` inside one namespace with a `RoleBinding`. Apps that never call the Kubernetes API get `automountServiceAccountToken: false`.

Second, cloud credentials. I'd delete every static AWS key from Secrets and use **EKS Pod Identity**, or IRSA, IAM Roles for Service Accounts. Pods then get short-lived, scoped AWS credentials. Azure and GCP have Workload Identity for the same job.

Third, Pod hardening. I'd turn on **Pod Security Admission** at the `restricted` level. That means non-root, all Linux capabilities dropped, no privilege escalation, and the `RuntimeDefault` seccomp profile. Then Kyverno or OPA Gatekeeper adds our own rules, like approved registries only.

Fourth, the network. NetworkPolicies need a CNI that enforces them. On EKS, the AWS VPC CNI does this once you enable it. Policies are additive: a Pod stays wide open until a policy selects it, and then only the listed direction is locked down. So I'd apply default-deny ingress and egress in every namespace. Then I'd allow DNS on port 53, the Pod Identity agent at `169.254.170.23` (or STS if using IRSA), the API server for controllers, and the service paths we actually need.

</details>

---

<a id="s15-rp10"></a>

### s15-rp10: Kubernetes Mock Interview - Part 10: Scheduling & Workload Placement

- **ID:** `mock-s15-rp10` · **Section:** 15 · **Domain:** Kubernetes · **Difficulty:** `intermediate` · **Recommended Time:** 11 min

#### Scenario

Your cluster mixes expensive GPU nodes, cheap Spot/Preemptible nodes, and standard on-demand nodes across 3 AZs. Last week, a stateless web API accidentally landed on a GPU node wasting $12/hr, while all 3 replicas of your payment API landed on the *same* AZ and went down during a single-zone outage.

#### Core Questions

1. **How does `kube-scheduler` decide where to place a Pod (filtering vs scoring), and what is the difference between `nodeSelector`, `nodeAffinity`, `podAntiAffinity`, and `topologySpreadConstraints`?**
   - *Hint:* Two phases: Filtering (predicates—CPU/RAM, taints, required affinity) then Scoring (preferred affinity, spread, least requested). Compare hard `requiredDuring...` vs soft `preferredDuring...`, and `topologySpreadConstraints` for balanced multi-AZ spread.
2. **How do **taints and tolerations** keep that stateless web API off GPU nodes—and why is a taint *alone* not enough to guarantee a GPU workload lands *only* on GPU nodes?**
   - *Hint:* Taints *repel* non-tolerating Pods from GPU nodes, so web API stays off. Tolerations *allow* (don't attract!) GPU Pods onto GPU nodes—so pair GPU Pods with `nodeAffinity`/`nodeSelector` too!
3. **How do `requests`, `limits`, QoS classes (`Guaranteed`, `Burstable`, `BestEffort`), and `PriorityClass` decide who survives when a node runs out of memory?**
   - *Hint:* Scheduler checks *requests* (never limits). Under memory pressure, kubelet evicts roughly `BestEffort` first, then `Burstable` exceeding requests, then `Guaranteed` last (it actually ranks Pods by usage above requests, then priority). `PriorityClass` enables preemption of low-priority batch Pods.

#### Follow-Up Questions

- Compare `NoSchedule`, `PreferNoSchedule`, and `NoExecute` taint effects—specifically what happens to *already running* Pods.
- What happens to CPU vs memory when a container exceeds its `limit`?

#### Self-Scoring Rubric

- [ ] Explains scheduler filtering + scoring phases accurately.
- [ ] Correctly distinguishes taints/tolerations (repulsion) from nodeAffinity/nodeSelector (attraction) and combines both for dedicated GPU pools.
- [ ] Uses `topologySpreadConstraints` (or `podAntiAffinity`) to enforce multi-AZ resilience.
- [ ] Knows scheduler uses `requests` (not `limits`) and ranks QoS eviction order roughly (`BestEffort` -> `Burstable` -> `Guaranteed`; kubelet actually ranks by usage above requests, then priority).
- [ ] Contrasts CPU throttling vs memory OOMKill and `NoSchedule` vs `NoExecute` taint behavior.

<details>
<summary>Model Answer</summary>

**Summary:** Use taints to keep other Pods off GPU nodes and affinity to pull GPU Pods onto them, spread replicas across zones, and remember the scheduler uses requests while limits and QoS control throttling and eviction.

**Key Talking Points:**

- GPU isolation requires *both*: taint GPU nodes (`nvidia.com/gpu=true:NoSchedule`) to block regular web APIs, AND give GPU Pods both the matching toleration *and* `nodeAffinity` so they don't wander onto CPU nodes.
- Multi-AZ balance: use `topologySpreadConstraints` with `topologyKey: topology.kubernetes.io/zone` and `maxSkew: 1` (cleaner and more flexible at higher replica counts than rigid `podAntiAffinity`).
- Taint effects: `NoSchedule` blocks new Pods only; `PreferNoSchedule` is soft; `NoExecute` blocks new Pods *and* immediately evicts already-running Pods lacking the toleration; Pods that tolerate it stay forever unless they set `tolerationSeconds`.
- Resources & QoS: exceeding CPU `limit` **throttles** the process; exceeding memory `limit` **OOMKills** (exit 137). Eviction order under node pressure is roughly: `BestEffort` (no req/lim) dies first, then `Burstable`, then `Guaranteed` (`req == lim` for all containers).
- Use `PriorityClass` for critical platform/payment Pods so they can preempt low-priority batch jobs when cluster capacity is tight.

**Sample Spoken Response:**

A simple rule: **taints repel, affinity attracts**. To keep the web API off expensive GPU nodes, I'd taint them with `nvidia.com/gpu=true:NoSchedule`. Normal Pods can't land there now. Then I'd give the ML Pods the matching toleration *and* a required `nodeAffinity`. The toleration only allows them onto GPU nodes. The affinity makes sure they actually go there, not to cheaper CPU nodes. On EKS with Karpenter, you'd put that taint on the GPU NodePool. One more detail: `NoSchedule` only blocks new Pods, while `NoExecute` also evicts running Pods that don't tolerate it.

For the single-AZ payment outage, I'd add `topologySpreadConstraints` on `topology.kubernetes.io/zone` with `maxSkew: 1`. That keeps replicas balanced across Availability Zones, and it scales better than hard `podAntiAffinity`.

Under the hood, `kube-scheduler` first filters out nodes that can't fit the Pod, then scores the rest. It uses resource **requests, never limits**. Limits matter at runtime. Going over the CPU limit just throttles the app. Going over the memory limit gets it OOMKilled, with exit code `137`. When a node runs low on memory, the kubelet evicts `BestEffort` Pods first, then `Burstable` Pods using more than they requested, and `Guaranteed` Pods last. Guaranteed means requests equal limits on every container. Finally, I'd give the payment API a high `PriorityClass` so it can preempt low-priority batch jobs when capacity is tight.

</details>

---

<a id="s15-rp11"></a>

### s15-rp11: Kubernetes Mock Interview - Part 11: Disruption, Node Maintenance & Pod Troubleshooting

- **ID:** `mock-s15-rp11` · **Section:** 15 · **Domain:** Kubernetes · **Difficulty:** `advanced` · **Recommended Time:** 12 min

#### Scenario

You're upgrading worker nodes on a production cluster when a `kubectl drain` hangs forever on a single Pod, and meanwhile another namespace has Pods stuck in `Pending`, `ImagePullBackOff`, and `CrashLoopBackOff`. Walk through safe node maintenance and your rapid triage playbook.

#### Core Questions

1. **Compare `kubectl cordon`, `kubectl drain`, and **PodDisruptionBudgets (PDBs)**—and why did your drain hang forever?**
   - *Hint:* `cordon` marks node unschedulable (existing Pods stay). `drain` cordons + safely evicts Pods respecting PDBs (DaemonSets need `--ignore-daemonsets`). Hung drain = restrictive PDB (`minAvailable: 100%` or `maxUnavailable: 0`), unready sibling, or slow `preStop`/grace period!
2. **Walk through your exact debugging flow for a Pod stuck in `Pending` vs `ImagePullBackOff` vs `CrashLoopBackOff` vs `CreateContainerConfigError`.**
   - *Hint:* Always `kubectl describe pod` Events first! `Pending` -> Scheduler FailedScheduling (CPU/RAM, taint, PVC AZ, nodeSelector); `ImagePullBackOff` -> tag/registry/auth/rate limit; `CrashLoopBackOff` -> `kubectl logs --previous` + exit code (137 OOM, 1 app error, probe kill); `CreateContainerConfigError` -> missing ConfigMap/Secret/key.
3. **What is the critical difference between **voluntary** disruptions (drains, upgrades, Karpenter consolidation) and **involuntary** disruptions (hardware failure, OOM)? Does a PDB protect against involuntary disruptions?**
   - *Hint:* PDBs ONLY guard *voluntary* Eviction API requests—they cannot stop a physical node crash or kernel panic. Always combine PDBs with multi-AZ spread and >=2 replicas.

#### Follow-Up Questions

- What happens if you accidentally set `minAvailable: 1` on a 1-replica Deployment's PDB and run a cluster upgrade?
- If a Pod is `Running 1/1` with zero restarts, yet users get `503 Service Unavailable` from the Service URL, what do you inspect step by step?

#### Self-Scoring Rubric

- [ ] Accurately explains `cordon`, `drain`, and `uncordon`, and diagnoses PDB-blocked drains (`maxUnavailable: 0`, `minAvailable == replicas`).
- [ ] Clarifies that PDBs protect ONLY against voluntary disruptions (Eviction API), not involuntary node failures.
- [ ] Follows a crisp triage playbook distinguishing `Pending`, `ImagePullBackOff`, `CrashLoopBackOff`, and `CreateContainerConfigError` with exact `kubectl` commands.
- [ ] Mentions `--previous` logs, `ExitCode` / `OOMKilled`, `readinessProbe`, and `EndpointSlice` checks for `Running` yet unreachable Pods.

<details>
<summary>Model Answer</summary>

**Summary:** Drain nodes with `cordon` and `drain` while sizing PDBs so they can't block forever, and triage failing Pods by status using `describe`, `logs --previous`, and EndpointSlices.

**Key Talking Points:**

- `cordon` stops new scheduling; `drain --ignore-daemonsets --delete-emptydir-data` cordons and calls the Eviction API respecting PDBs; `uncordon` re-enables the node after patching.
- Common hung drain culprit: a PDB with `maxUnavailable: 0` or `minAvailable: 1` on a single-replica app (or when another replica is already `NotReady`). Fix the unhealthy replica or relax the PDB—don't reflexively pass `--disable-eviction` in prod! Note an EKS managed node group upgrade fails with `PodEvictionFailure` after about 15 minutes when a PDB blocks, while `kubectl drain` just retries forever.
- PDB scope: protects voluntary disruptions (upgrades, node drains, autoscaler consolidation) only—not involuntary crashes/AZ loss.
- Fast triage matrix: `Pending` -> `describe pod` Events (capacity, taints, PVC AZ, affinity); `ImagePullBackOff` -> typo tag, missing `imagePullSecrets`/IAM, registry rate limit; `CreateContainerConfigError` -> missing ConfigMap/Secret ref; `CrashLoopBackOff` -> `kubectl logs --previous` + `lastState.terminated.reason` (`OOMKilled` / exit `137`).
- If `Running 1/1` still returns 503: check `kubectl get endpointslices -l kubernetes.io/service-name=<svc>`, compare Service `selector` labels vs Pod labels, verify `targetPort` matches listening container port, and check `readinessProbe` + `NetworkPolicy`.

**Sample Spoken Response:**

For a hung `kubectl drain`, the usual cause is a PodDisruptionBudget, or PDB, blocking eviction. Examples are `minAvailable: 1` on a single-replica app, `maxUnavailable: 0`, or another replica that's already unready. On EKS, a managed node group upgrade gives up with `PodEvictionFailure` after about 15 minutes, while a manual drain keeps retrying forever. I'd check `kubectl get pdb -A`, then fix the unhealthy replica or the PDB, instead of forcing past it with `--disable-eviction`. PDBs only protect against voluntary disruptions, like upgrades, drains, and Karpenter consolidation. They don't help when a node crashes; multi-AZ replicas cover that. As a reminder, `cordon` stops new Pods landing on the node, `drain` evicts the running ones with `--ignore-daemonsets`, and `uncordon` opens the node again after patching.

For Pod triage, I start with `kubectl describe pod` and read the Events. `Pending` means a `FailedScheduling` reason: not enough CPU or memory, taints, affinity, or a volume stuck in another zone. `ImagePullBackOff` means a bad tag, a missing pull secret or ECR permission, or rate limits. `CreateContainerConfigError` means a missing ConfigMap or Secret key. For `CrashLoopBackOff`, I run `kubectl logs <pod> --previous` and check `lastState.terminated` for `OOMKilled`, exit code `137`, or a failing liveness probe.

And if a Pod shows `Running 1/1` but users get 503s, I check its `EndpointSlice`. That catches a Service selector that doesn't match the Pod labels, a wrong `targetPort`, a failing readiness probe, or a blocking NetworkPolicy.

</details>

---

<a id="s15-rp12"></a>

### s15-rp12: Kubernetes Mock Interview - Part 12: Observability

- **ID:** `mock-s15-rp12` · **Section:** 15 · **Domain:** Kubernetes · **Difficulty:** `intermediate` · **Recommended Time:** 11 min

#### Scenario

Users report intermittent 4-second checkout timeouts during peak traffic, but your CPU dashboards look green at 35% and your team has no unified way to jump from an alert to the slow microservice span and matching container logs.

#### Core Questions

1. **Explain the **Three Pillars of Observability** (metrics, logs, traces) and how **OpenTelemetry (OTel)** unifies them across a Kubernetes cluster.**
   - *Hint:* Metrics (aggregated numeric time series—when/alerting), Logs (discrete structured JSON events—what happened), Traces (distributed request spans with traceId—where latency lives). OTel Collector runs as DaemonSet/Deployment to receive, process, and export vendor-neutrally.
2. **What are the **Four Golden Signals** (or RED method), and why did a green 35% CPU dashboard miss a 4-second checkout timeout?**
   - *Hint:* Golden Signals: Latency, Traffic, Errors, Saturation. RED: Rate, Errors, Duration. CPU stays low during DB lock contention, downstream HTTP timeouts, thread-pool exhaustion, DNS lag, or GC pauses!
3. **How do you prevent **high-cardinality label explosions** in Prometheus metrics and keep Kubernetes log volume from bankrupting your observability bill?**
   - *Hint:* Never put `user_id`, `order_id`, `request_id`, or raw Pod IPs as metric labels (cardinality explosion kills TSDB RAM). Put high-cardinality IDs in logs/traces instead. Log structured JSON to stdout, drop noisy `/health` logs, sample traces (tail-based sampling for errors/slow spans).

#### Follow-Up Questions

- What is the difference between **SLIs, SLOs, and Error Budgets**, and how do they reduce alert fatigue for an on-call team?
- If a cluster node crashes silently, why might `kubectl logs` show nothing useful—and how should container logging be wired?

#### Self-Scoring Rubric

- [ ] Contrasts metrics, logs, and traces clearly and shows how `traceId` correlates them via OpenTelemetry.
- [ ] Applies Four Golden Signals / RED and explains concretely why CPU alone misses latency/saturation failures.
- [ ] Warns against high-cardinality metric labels (`user_id`, `order_id`, URL IDs) and recommends structured JSON stdout logging + trace sampling.
- [ ] Mentions SLIs/SLOs/error budgets (symptom-based alerting over noisy CPU alerts).
- [ ] Notes ephemeral container stdout requires a node-level log shipper (Fluent Bit / OTel Collector DaemonSet) exporting off-cluster.

<details>
<summary>Model Answer</summary>

**Summary:** CPU hides the real causes of slow requests, so track the Four Golden Signals with correlated metrics, logs, and traces through OpenTelemetry (ADOT on EKS), keep IDs out of metric labels, and alert on SLO burn rate.

**Key Talking Points:**

- Three pillars + correlation: **Metrics** (cheap aggregated time series, dashboards/alerts), **Structured JSON Logs** (rich event details written to stdout/stderr), **Traces** (end-to-end latency breakdown via `traceId`/`spanId`). Inject `traceId` into logs so engineers pivot directly from a slow span to exact log lines.
- OpenTelemetry Collector (typically a DaemonSet agent plus a gateway Deployment) collects OTLP telemetry vendor-neutrally, batches/scrubs PII, and exports to Prometheus/Grafana/Datadog/managed backends. Tail-based sampling (keep 100% of error & slow >1s traces, sample normal traffic) needs a gateway Collector tier fed by the `loadbalancing` exporter so all spans of a trace land on one Collector—not the DaemonSet agent.
- AWS stack: ADOT (AWS Distro for OpenTelemetry) feeding Amazon Managed Service for Prometheus, Amazon Managed Grafana, and CloudWatch Container Insights.
- Four Golden Signals (Latency p95/p99, Traffic, Errors, Saturation): explain why 35% CPU hides DB locks, DNS timeouts, connection-pool saturation, or thread starvation.
- Cardinality hygiene: never label Prometheus metrics with unbounded values (`user_id`, `order_id`, full un-normalized URLs)—reserve those for logs/traces.
- Alert on **SLOs/error budgets** (symptom-based burn rate) rather than waking engineers at 3 AM for transient CPU spikes. Ship stdout logs off-node via Fluent Bit / OTel DaemonSet so crashed-node logs survive.

**Sample Spoken Response:**

A green 35% CPU graph tells you almost nothing about a 4-second timeout. Threads can sit idle waiting on a locked Postgres row, a full connection pool, slow DNS lookups, or a slow payment provider. CPU stays low while users wait. That's why I track the **Four Golden Signals**: latency at p95 and p99, never averages; traffic; errors; and saturation, like pool usage or queue depth.

Across the cluster, I'd standardize on **OpenTelemetry**. Apps send metrics, structured JSON logs to stdout, and distributed traces to an OpenTelemetry Collector. On EKS, that's ADOT, the AWS Distro for OpenTelemetry, feeding Amazon Managed Service for Prometheus, Amazon Managed Grafana, and CloudWatch Container Insights. Every log line carries the `traceId`, so you can jump from a slow checkout span straight to the matching log lines.

To control cost, I keep unbounded values like `user_id` or `order_id` *out* of metric labels. They blow up Prometheus cardinality, and they belong in logs and traces instead. I'd drop noisy `/healthz` logs, and use tail-based sampling in a gateway Collector tier. That keeps every slow or failed trace but only a sample of fast successes. Container logs vanish with the node, so a Fluent Bit or OTel DaemonSet ships them off-node. Finally, I'd alert on **SLO burn rate**—how fast we're using up our error budget—instead of raw CPU thresholds.

</details>

---

<a id="s15-rp13"></a>

### s15-rp13: Kubernetes Mock Interview - Part 13: Cluster Interfaces, High Availability & Extensibility

- **ID:** `mock-s15-rp13` · **Section:** 15 · **Domain:** Kubernetes · **Difficulty:** `advanced` · **Recommended Time:** 12 min

#### Scenario

A platform architecture panel asks how Kubernetes stayed decoupled from specific vendors while scaling to massive enterprise clusters, and wants you to explain when to extend Kubernetes with a **CRD + Operator** instead of a plain Helm chart.

#### Core Questions

1. **Explain Kubernetes' three core pluggable interfaces—**CRI**, **CNI**, and **CSI**—with two real-world implementations of each.**
   - *Hint:* CRI (Container Runtime Interface: `containerd`, `CRI-O`); CNI (Container Network Interface: `Cilium`, `Calico`, AWS VPC CNI); CSI (Container Storage Interface: AWS EBS CSI, Azure Disk CSI, GCP PD CSI, Ceph/Longhorn).
2. **How do **CRDs**, **Custom Controllers**, and the **Operator Pattern** extend Kubernetes—and when is an Operator overkill compared to Helm?**
   - *Hint:* CRD teaches the API server a new noun (schema/validation); Controller/Operator runs the continuous reconciliation loop encoding Day-2 human runbooks (backups, failovers, upgrades, clustering). Overkill for stateless web apps (just use Helm/Kustomize).
3. **Design **High Availability (HA)** across control plane, worker nodes, and workloads—including etcd backups and regional DR considerations.**
   - *Hint:* Control plane (self-managed only): 3+ odd etcd/API nodes behind LB across AZs + automated encrypted etcd snapshots tested with restore drills. On EKS, AWS runs the control plane, so use Velero/GitOps backups + multi-AZ nodes. Workers: multi-AZ node pools + autoscaling. Workloads: >=2 replicas, topologySpreadConstraints, PDBs, multi-region DNS/failover if RPO/RTO demands.

#### Follow-Up Questions

- What are **Validating and Mutating Admission Webhooks**, and why can a misconfigured webhook accidentally freeze an entire cluster?
- If Kubernetes removed Dockershim years ago, why do images built with `docker build` still run seamlessly on `containerd` nodes?

#### Self-Scoring Rubric

- [ ] Correctly explains CRI, CNI, and CSI with concrete real-world plugins for each.
- [ ] Distinguishes OCI image compatibility (`docker build` -> `containerd`) from legacy Dockershim runtime integration.
- [ ] Explains CRD + Controller/Operator reconciliation clearly and judges Helm vs Operator pragmatically (Day-2 operational complexity).
- [ ] Designs HA across all three tiers (self-managed control plane + etcd backups/restore drills, or Velero/GitOps backups on EKS; multi-AZ workers; workload PDB/spread).
- [ ] Identifies admission webhook blast radius (`failurePolicy: Fail` affecting `kube-system` if unexcluded).

<details>
<summary>Model Answer</summary>

**Summary:** Kubernetes plugs in runtimes, networking, and storage through CRI, CNI, and CSI, extends itself with CRDs and Operators, and needs HA at every layer—on EKS, AWS runs the control plane for you.

**Key Talking Points:**

- Plugin interfaces: **CRI** talks to `containerd` (the EKS default) or `CRI-O`, which still pull standard **OCI images** built by `docker build`—that's why Dockershim removal didn't break Docker images; **CNI** wires Pod IPs/routing/NetworkPolicies (AWS VPC CNI on EKS; Cilium or Calico as alternatives); **CSI** provisions/attaches/snapshots storage (Amazon EBS/EFS CSI drivers; Azure Disk or GCP PD elsewhere).
- Extensibility: a **CRD** adds a custom API resource schema; a **Controller / Operator** watches it and continuously automates complex Day-2 tasks (clustered DB failovers, cert renewals like `cert-manager`, backups, rolling version upgrades). Stick to Helm/Kustomize for straightforward stateless apps.
- Admission webhooks: Mutating webhooks inject defaults/sidecars (e.g., Vault/Envoy); Validating webhooks reject bad specs. Always exclude `kube-system`/webhook namespace via `namespaceSelector` when using `failurePolicy: Fail` so a broken webhook can't deadlock the cluster!
- HA layers: if self-managed, 3/5 control-plane nodes across AZs with an API LB + scheduled off-cluster encrypted `etcd` snapshots (and real restore drills)—on EKS, AWS runs the control plane, so use Velero/GitOps backups instead; multi-AZ workers with autoscaling; multi-replica workloads with `topologySpreadConstraints` + PDBs.

**Sample Spoken Response:**

Kubernetes stays vendor-neutral through three plugin interfaces. **CRI**, the Container Runtime Interface, runs containers; on EKS that's `containerd`. **CNI**, the Container Network Interface, gives Pods IPs and enforces policy; on EKS that's the AWS VPC CNI, with Cilium or Calico as alternatives. **CSI**, the Container Storage Interface, provisions disks and snapshots; on EKS that's the EBS and EFS CSI drivers. A common mix-up: removing Dockershim didn't break `docker build`. Docker builds standard **OCI** images, and `containerd` runs those just fine.

For extensions, a **CRD**, a Custom Resource Definition, adds a new API object. An **Operator** is a controller that watches it and keeps fixing reality to match. It turns human runbooks, like Postgres failover, backups, or `cert-manager` certificate renewals, into code. For plain stateless apps, an Operator is overkill; Helm or Kustomize is enough.

Watch out for admission webhooks. With `failurePolicy: Fail`, a crashed webhook can block every change in the cluster. So I always add a `namespaceSelector` that excludes `kube-system` and the webhook's own namespace.

Finally, HA has to cover every layer. On EKS, AWS runs the control plane and etcd across zones, so I back up cluster resources with Velero and keep everything in Git. If we self-managed, we'd need 3 or 5 control-plane nodes across zones, plus tested `etcd` backups and restore drills. Then the workers run across multiple AZs with autoscaling, and every app has multiple replicas with spread constraints and PDBs.

</details>

---

<a id="s15-rp14"></a>

### s15-rp14: Kubernetes Mock Interview - Part 14: Packaging, Configuration Management & GitOps

- **ID:** `mock-s15-rp14` · **Section:** 15 · **Domain:** Kubernetes · **Difficulty:** `intermediate` · **Recommended Time:** 11 min

#### Scenario

Your platform team deploys 35 microservices across dev, staging, and prod using hand-copied YAML folders and manual `helm upgrade --install` commands from engineers' laptops. Releases drift constantly, nobody knows which version is live in staging, and a broken prod Helm release hung in `pending-upgrade`.

#### Core Questions

1. **Compare **Helm** vs **Kustomize**—when do you pick one, the other, or combine both cleanly?**
   - *Hint:* Helm = parameterized packaging/templating/versioned chart releases/OCI registry (great for third-party add-ons & distribution); Kustomize = template-free overlay patching (`base` + `overlays/dev|prod`, built into `kubectl`, clean diffs). Combining via Helm chart rendered + Kustomize post-render overlays works nicely.
2. **Explain **GitOps** principles (pull-based vs push-based CI/CD) and how **Argo CD** or **Flux** eliminates laptop drift.**
   - *Hint:* Git = single source of truth; pull controller runs *inside* the cluster continuously reconciling live state vs Git (self-heal/prune/drift alert), no cluster-admin creds stored inside external CI runners!
3. **How do you safely structure a GitOps repository (app code vs config repo, promotion across dev->stage->prod) and recover from a stuck Helm `pending-upgrade` release?**
   - *Hint:* Separate app repo (CI builds/signs image + bumps tag in config repo) from infra/GitOps config repo to avoid infinite CI loops and keep RBAC clean. Stuck Helm: inspect `helm history`, roll back via `helm rollback <release> <rev>` (or check secret/lock only as last resort).

#### Follow-Up Questions

- What is the **App-of-Apps** or **ApplicationSet** pattern in Argo CD when managing 20 clusters and 50 microservices?
- If someone manually runs `kubectl scale deployment api --replicas=10` during an incident while Argo CD `selfHeal: true` is active, what happens—and how do you handle emergency overrides cleanly?

#### Self-Scoring Rubric

- [ ] Compares Helm (packaging, templating, release lifecycle) vs Kustomize (overlay patching, template-free, readable diffs) accurately.
- [ ] Contrasts pull-based GitOps (Argo CD / Flux) vs push-based CI deploys on security (no kubeconfig in CI), drift detection, and continuous reconciliation.
- [ ] Recommends separating app source repos from GitOps environment/config repos and explains clean env promotion (PR bumps immutable image tag).
- [ ] Addresses Argo CD `selfHeal` behavior during incidents (pause auto-sync temporarily or hotfix via Git PR) and `ApplicationSet` scaling.
- [ ] Recovers cleanly from stuck Helm `pending-upgrade` (`helm history`, `helm rollback`, inspect failing Hook/Job).

<details>
<summary>Model Answer</summary>

**Summary:** Use Helm to package reusable charts and Kustomize for per-environment overlays, and deliver them with pull-based GitOps (Argo CD or Flux) from a separate config repo so drift self-heals and promotions are reviewed PRs.

**Key Talking Points:**

- Helm vs Kustomize: Helm shines for distributing versioned charts with `values.yaml` and release history (great for Prometheus, ingress controllers, internal golden templates); Kustomize keeps plain valid YAML with crystal-clear `base`/`overlay` diffs. Many teams render Helm charts *with* Kustomize overlays (or Argo CD multi-source apps).
- Pull-based GitOps (Argo CD / Flux) vs push CI: instead of giving external CI runners `cluster-admin` credentials to run `kubectl apply`, an in-cluster agent pulls from Git, diffs live state continuously, alerts on drift, and self-heals.
- Repo separation: keep app source code in app repos (CI builds, scans, signs image, opens PR bumping the immutable tag/digest) and cluster manifests in a dedicated GitOps config repo to stop recursive CI triggers and narrow audit scope.
- Scaling Argo CD: use `ApplicationSet` (generators over Git folders or clusters) instead of maintaining 200 hand-written `Application` files.
- Emergency & recovery: if `selfHeal: true` reverts an incident `kubectl scale`, either temporarily disable auto-sync or better yet merge a quick Git PR; for a stuck Helm `pending-upgrade`, inspect `helm history` + failing hooks/Jobs, and roll back to the last `deployed` revision with `helm rollback`.

**Sample Spoken Response:**

Copied YAML and `helm upgrade` from laptops always drift. I split the fix into two parts: packaging, and delivery.

For packaging third-party tools or shared internal templates, **Helm** works well. Charts are versioned, can live in an OCI registry like Amazon ECR, and Helm keeps release history. For small differences between `dev`, `staging`, and `prod`, **Kustomize** overlays are cleaner. They're plain YAML with no templating, so pull request diffs are easy to read. Many teams use both: a Helm chart, plus Kustomize overlays per environment.

For delivery, I'd move to **pull-based GitOps** with Argo CD or Flux. With push-based CI, the CI runner holds powerful cluster credentials. With GitOps, a controller runs *inside* the cluster, pulls from Git, and keeps fixing any drift back to what Git says. I'd keep app code and cluster config in separate repos. CI builds and scans the image, then opens a PR in the config repo that bumps the image to an immutable tag or digest. Promoting to prod is just another reviewed PR. At scale, an Argo CD `ApplicationSet` generates apps for many clusters instead of hundreds of hand-written ones.

Two gotchas. With `selfHeal: true`, Argo CD will undo a manual `kubectl scale` during an incident. So pause auto-sync briefly, or better, merge a quick PR. And for a Helm release stuck in `pending-upgrade`, check `helm history` and any failing hook Jobs, then `helm rollback` to the last good revision.

</details>

---

<a id="cloud-rounds"></a>

## AWS, Azure & GCP Cloud (10 Rounds)

**Jump to round:**

- [`s16-rp01` — Cloud Mock Interview - Part 1: Foundations & Deployment Models](#s16-rp01) *(core, 10 min)*
- [`s16-rp02` — Cloud Mock Interview - Part 2: Virtualization & Compute](#s16-rp02) *(core, 11 min)*
- [`s16-rp03` — Cloud Mock Interview - Part 3: Storage](#s16-rp03) *(core, 10 min)*
- [`s16-rp04` — Cloud Mock Interview - Part 4: Databases & Data Analytics](#s16-rp04) *(intermediate, 11 min)*
- [`s16-rp05` — Cloud Mock Interview - Part 5: Availability, Durability & Disaster Recovery](#s16-rp05) *(intermediate, 11 min)*
- [`s16-rp06` — Cloud Mock Interview - Part 6: Networking](#s16-rp06) *(intermediate, 12 min)*
- [`s16-rp07` — Cloud Mock Interview - Part 7: Asynchronous Communication & Event-Driven Architecture](#s16-rp07) *(intermediate, 11 min)*
- [`s16-rp08` — Cloud Mock Interview - Part 8: Cloud Security](#s16-rp08) *(advanced, 12 min)*
- [`s16-rp09` — Cloud Mock Interview - Part 9: Cost Management & FinOps](#s16-rp09) *(intermediate, 10 min)*
- [`s16-rp10` — Cloud Mock Interview - Part 10: AI, ML & Generative AI](#s16-rp10) *(intermediate, 11 min)*

<a id="s16-rp01"></a>

### s16-rp01: Cloud Mock Interview - Part 1: Foundations & Deployment Models

- **ID:** `mock-s16-rp01` · **Section:** 16 · **Domain:** AWS, Azure & GCP Cloud · **Difficulty:** `core` · **Recommended Time:** 10 min

#### Scenario

A regulated healthcare startup is moving off a leased colocation datacenter. The CFO wants predictable spending, compliance insists certain patient records remain on-prem temporarily, and engineering is weighing AWS, Azure, and GCP service models (IaaS, PaaS, FaaS, SaaS) for each workload.

#### Core Questions

1. **Compare **IaaS, PaaS, CaaS, Serverless/FaaS, and SaaS** using concrete equivalents across AWS, Azure, and GCP—and how does the Shared Responsibility Model shift across them?**
   - *Hint:* AWS-first, then mention equivalents: IaaS = EC2, PaaS = Elastic Beanstalk, CaaS = ECS on Fargate, FaaS = Lambda (Azure: VMs / App Service / Container Apps / Functions; GCP: Compute Engine / App Engine / Cloud Run / Cloud Run functions). Higher abstraction = provider patches OS/runtime; customer still owns data, IAM, app config!
2. **When does a **hybrid**, **multi-cloud**, or **private cloud** deployment make genuine business sense—versus being expensive over-engineering?**
   - *Hint:* Hybrid: phased DC exit, strict data residency/latency on-prem. Multi-cloud: M&A, regulatory exit mandates, best-of-breed (e.g., GCP BigQuery + Azure Entra/M365 + AWS core). Warn against building lowest-common-denominator abstractions for tiny teams.
3. **Explain **Regions**, **Availability Zones (AZs)**, and **Edge Locations / PoPs** across AWS, Azure, and GCP, and how CapEx vs OpEx trade-offs actually behave in the cloud.**
   - *Hint:* Region = geographic cluster (compliance/latency); AZ = physically isolated DC(s) with low-latency fiber inside a region; Edge = CDN/WAF closer to users. Cloud shifts CapEx -> OpEx, which saves upfront capital *only* with active FinOps—always-on overprovisioned cloud can cost MORE than colo.

#### Follow-Up Questions

- What is the classic 'Shared Responsibility' mistake teams make when adopting SaaS or managed PaaS databases?
- In a multi-cloud strategy, which layer gives you the best return on portability without paralyzing engineering velocity?

#### Self-Scoring Rubric

- [ ] Maps IaaS, PaaS, CaaS, FaaS, and SaaS accurately, AWS-first (EC2, Elastic Beanstalk, ECS Fargate, Lambda), and mentions the Azure and GCP equivalents.
- [ ] Explains Shared Responsibility shifts clearly (customer *never* outsources data classification, IAM, or app security).
- [ ] Evaluates hybrid and multi-cloud pragmatically (real drivers vs accidental complexity/egress cost).
- [ ] Defines Regions, AZs, and Edge PoPs accurately and frames CapEx vs OpEx honestly (including cloud bill risk).

<details>
<summary>Model Answer</summary>

**Summary:** Put each workload on the highest-level AWS service it can use, remember you always own data and IAM, and choose hybrid or multi-cloud only when a real business reason demands it.

**Key Talking Points:**

- Service models on AWS: **IaaS** = EC2; **PaaS** = Elastic Beanstalk; **CaaS** = ECS on Fargate (or EKS); **FaaS** = Lambda; **SaaS** = products like M365, Salesforce, or Google Workspace. (Azure: VMs / App Service / Container Apps / Functions; GCP: Compute Engine / App Engine / Cloud Run / Cloud Run functions.)
- Shared Responsibility invariant: moving up the stack transfers physical hardware, hypervisor, host OS, and runtime patching to AWS—but **data, IAM/access control, encryption keys, and app logic** always remain yours, even in SaaS.
- Hybrid vs multi-cloud: hybrid bridges on-prem compliance/latency during a phased exit—on AWS via **Direct Connect** or **Site-to-Site VPN**, or **AWS Outposts** to run AWS on-prem (Azure Arc, GCP GKE Enterprise). True multi-cloud adds dual IAM, networking, egress fees, and skills overhead—justify it with M&A, regulatory exit mandates, or a best-of-breed service (e.g., BigQuery). **Private cloud** means running dedicated hardware yourself (e.g., VMware on-prem)—rarely worth it below large scale.
- Topology: **Regions** satisfy sovereignty/latency; **Availability Zones** are isolated datacenters with independent power/cooling/networking inside a Region, used for HA; **Edge locations/PoPs** run CloudFront and AWS WAF close to users (Azure Front Door, Cloud CDN).
- CapEx -> OpEx removes upfront server buying, *not* total cost—idle 24/7 overprovisioned EC2 can easily exceed colo unless right-sized and covered by commitments like Savings Plans.

**Sample Spoken Response:**

I'd match each workload to the highest level of abstraction it can use, instead of lifting everything onto VMs. On AWS, EC2 is IaaS. We still patch the OS and manage the network. Elastic Beanstalk is PaaS. ECS on Fargate runs containers without servers to manage. Lambda runs functions. Each step up hands more patching and scaling to AWS, and SaaS like Microsoft 365 hands over almost everything. But one thing never moves. Even in SaaS, we still own IAM, least privilege, data classification, and encryption keys. That's the shared responsibility model.

For deployment models, hybrid makes real sense here. The patient records stay on-prem for now, and we connect them to AWS with Direct Connect or a Site-to-Site VPN during a phased exit. I'd push back on multi-cloud early on. Two IAM and networking stacks double the platform work and add egress fees. I'd only do it for M&A, a regulatory exit rule, or one best-of-breed service. A private cloud, meaning we run our own hardware, rarely pays off at startup scale.

I'd start in one AWS Region, spread workloads across at least two Availability Zones for high availability, and put CloudFront and AWS WAF at the edge. And I'd tell the CFO that OpEx only beats CapEx if we right-size and switch off idle capacity.

On Azure and GCP, the equivalents are VMs, App Service, Container Apps, and Functions, or Compute Engine, App Engine, Cloud Run, and Cloud Run functions.

</details>

---

<a id="s16-rp02"></a>

### s16-rp02: Cloud Mock Interview - Part 2: Virtualization & Compute

- **ID:** `mock-s16-rp02` · **Section:** 16 · **Domain:** AWS, Azure & GCP Cloud · **Difficulty:** `core` · **Recommended Time:** 11 min

#### Scenario

You're designing compute architecture for four apps across AWS, Azure, or GCP: a legacy Windows ERP, a spiky webhook processor that runs 5 minutes/hour, a containerized microservice API with steady traffic, and a fault-tolerant video transcoding batch job.

#### Core Questions

1. **Map each of those four workloads to the best-fit compute option across **AWS, Azure, and GCP**, and explain why.**
   - *Hint:* AWS-first, then mention equivalents: legacy Windows ERP -> EC2; spiky webhook -> Lambda; steady microservice -> ECS on Fargate or EKS; batch transcoding -> AWS Batch on EC2 Spot (Azure: VMs / Functions / Container Apps or AKS / Batch + Spot VMs; GCP: Compute Engine / Cloud Run functions / Cloud Run or GKE / Batch + Spot VMs).
2. **What are the real-world limitations of **Serverless Functions** (Lambda / Azure Functions / Cloud Run functions) that make you switch to containers?**
   - *Hint:* Cold starts (especially JVM/.NET; Lambda SnapStart cuts them for Java/.NET), execution time caps (15 min AWS Lambda), statelessness/ephemeral disk, package size limits, concurrency throttling, DB connection storms, cost crossover at sustained high CPU.
3. **Compare horizontal scaling (**scale-out**) vs vertical scaling (**scale-up**) and how Spot/Preemptible VMs should be architected safely.**
   - *Hint:* Vertical hits hardware ceiling and usually requires restarts; horizontal scales statelessly behind LBs across AZs. Spot VMs offer 60–90% discounts with short preemption notice (2 min AWS / 30s Azure & GCP)—must be stateless, idempotent, checkpointed, mixed with On-Demand fallback.

#### Follow-Up Questions

- What is a hypervisor (Type 1 vs Type 2), and how do modern cloud hypervisors like AWS Nitro reduce virtualization overhead?
- If 500 concurrent Lambda / Cloud Function invocations suddenly open connections directly to Postgres, what breaks—and how do you fix it?

#### Self-Scoring Rubric

- [ ] Maps all four workloads cleanly, AWS-first (EC2, Lambda, ECS/EKS, AWS Batch + Spot), and mentions the Azure and GCP equivalents.
- [ ] Identifies concrete serverless constraints (cold starts, max duration, DB connection exhaustion, high-steady-traffic cost crossover).
- [ ] Designs Spot/Preemptible compute safely (idempotency, checkpointing, graceful preemption handler, On-Demand mix).
- [ ] Understands hardware virtualization / AWS Nitro offload concepts and DB connection pooling proxies (RDS Proxy, PgBouncer, Cloud SQL Managed Connection Pooling).

<details>
<summary>Model Answer</summary>

**Summary:** Match compute to the workload: EC2 for OS-bound legacy apps, Lambda for bursty events, ECS or EKS for steady services, and AWS Batch on Spot for interruptible jobs.

**Key Talking Points:**

- Legacy Windows ERP -> **EC2**: the OS-bound app needs a full VM. (Azure Virtual Machines, where Azure Hybrid Benefit cuts Windows licensing cost; GCP Compute Engine.)
- Spiky 5-min/hr webhook -> **Lambda**: pay per invocation, scales to zero. Watch cold starts (SnapStart cuts them for Java/.NET), the 15-minute cap, statelessness, concurrency throttling, and the cost crossover at sustained high CPU. (Azure Functions; GCP Cloud Run functions, or scale-to-zero Cloud Run / Azure Container Apps.)
- Steady microservices -> **ECS on Fargate** (or **EKS**): no timeouts or cold starts, and better unit cost at steady load. (Azure Container Apps / AKS; GCP Cloud Run / GKE Autopilot.)
- Fault-tolerant video transcoding -> **AWS Batch on EC2 Spot** (60–90% off, 2-minute interruption warning). Make jobs idempotent, checkpoint chunks to S3, and keep an On-Demand fallback. (Azure Batch + Spot VMs and GCP Batch + Spot VMs give only 30 seconds' notice.)
- Scaling: scale-up hits a hardware ceiling and usually needs a restart; scale-out adds stateless instances in an Auto Scaling group behind a load balancer across AZs.
- Virtualization & DB storms: a Type-1 hypervisor runs directly on bare metal (Nitro/KVM), a Type-2 runs on top of a host OS (VirtualBox). AWS Nitro offloads networking, storage, and security to dedicated hardware, so guest overhead is tiny. Prevent serverless DB connection storms with **RDS Proxy** (or PgBouncer; Cloud SQL Managed Connection Pooling on GCP).

**Sample Spoken Response:**

I pick compute by the shape of each workload. The legacy Windows ERP stays on EC2. It's tied to the operating system, so it needs a full VM. The webhook processor runs five minutes an hour, so Lambda is perfect. We pay only while it runs, and it scales to zero. The steady microservice API goes on ECS with Fargate, or EKS if we already run Kubernetes. With steady traffic, containers avoid Lambda's cold starts and 15-minute limit, and they're cheaper at constant load. The video transcoding job goes on AWS Batch using EC2 Spot Instances, which cuts compute cost by 60 to 90 percent. Spot gives only a two-minute warning, so jobs must be idempotent, checkpoint their chunks to S3, and fall back to On-Demand.

For scaling, I prefer scale-out over scale-up. A bigger instance hits a ceiling and usually needs a restart. More stateless instances in an Auto Scaling group, behind a load balancer and across AZs, scale smoothly.

Two traps to mention. EC2 runs on Nitro, a Type-1 hypervisor with hardware offload, so VM overhead is tiny. A Type-2 hypervisor like VirtualBox runs on top of a host OS. And if 500 Lambdas open Postgres connections at once, we hit max_connections. RDS Proxy in front fixes that.

On Azure and GCP, the equivalents are VMs, Functions, Container Apps or AKS, and Batch with Spot VMs, or Compute Engine, Cloud Run functions, Cloud Run or GKE, and Batch with Spot VMs.

</details>

---

<a id="s16-rp03"></a>

### s16-rp03: Cloud Mock Interview - Part 3: Storage

- **ID:** `mock-s16-rp03` · **Section:** 16 · **Domain:** AWS, Azure & GCP Cloud · **Difficulty:** `core` · **Recommended Time:** 10 min

#### Scenario

Your platform team needs storage for four scenarios: low-latency OS & database volumes, a shared POSIX directory mounted across 20 Linux app servers simultaneously, 500 TB of immutable video uploads plus 7-year compliance archives, and static SPA assets served globally.

#### Core Questions

1. **Compare **Block**, **File**, and **Object** storage—and give the exact managed service equivalents across **AWS, Azure, and GCP**.**
   - *Hint:* AWS-first, then mention equivalents: Block = EBS, File = EFS (or FSx), Object = S3 (Azure: Managed Disks / Azure Files or NetApp Files / Blob Storage; GCP: Persistent Disk or Hyperdisk / Filestore / Cloud Storage).
2. **How do **storage tiers/lifecycle policies** optimize cost for that 500 TB video archive across AWS, Azure, and GCP?**
   - *Hint:* AWS-first: S3 lifecycle rules move objects from Standard -> Standard-IA -> Glacier Instant/Flexible/Deep Archive (Azure Hot -> Cool -> Cold -> Archive; GCP Standard -> Nearline -> Coldline -> Archive). Watch minimum storage duration & retrieval latency/fees!
3. **How do **object versioning**, **immutability/WORM locks**, and **pre-signed URLs** protect user uploads while keeping your API servers out of the data path?**
   - *Hint:* S3 pre-signed URLs (Azure SAS / GCS signed URLs) let browsers upload directly to object storage securely (time-bound, scoped). Versioning + S3 Object Lock (Azure immutable storage / GCS Bucket Lock) enforce WORM compliance.

#### Follow-Up Questions

- Why shouldn't you run a high-IOPS relational database directly on Object Storage (S3/Blob/GCS) or standard NFS file storage?
- If you need to move 80 TB of legacy archive data from an on-prem datacenter over a slow 50 Mbps link, roughly how long would the network transfer take—and what would you use instead?

#### Self-Scoring Rubric

- [ ] Maps Block, File, and Object storage accurately, AWS-first (EBS, EFS, S3), and mentions the Azure and GCP equivalents.
- [ ] Matches all four scenarios cleanly (DB -> Block, shared POSIX -> File, videos/archives -> Object + lifecycle, SPA -> Object + CDN).
- [ ] Names S3 storage classes and lifecycle tiers (plus Azure/GCP equivalents) and flags minimum retention/retrieval fee pitfalls.
- [ ] Explains pre-signed/SAS/signed URLs for direct client uploads and WORM locks for 7-year compliance.

<details>
<summary>Model Answer</summary>

**Summary:** Use EBS for OS and database disks, EFS for the shared directory, and S3 for videos, archives, and the SPA, with lifecycle rules, Object Lock, and pre-signed URLs.

**Key Talking Points:**

- Block: **EBS**—a low-latency disk attached to an EC2 instance; right for OS and database volumes. (Azure Managed Disks; GCP Persistent Disk / Hyperdisk.)
- File: **EFS**—managed NFS that many Linux servers mount at once (or **FSx** for Windows/SMB and high-performance needs). (Azure Files / NetApp Files; GCP Filestore.)
- Object: **S3**—HTTP API, 11 nines durability, for videos, archives, data lakes, and static sites; serve the SPA through **CloudFront**. (Azure Blob Storage + Front Door; GCP Cloud Storage + Cloud CDN.) Don't run a high-IOPS database on object storage (no in-place byte updates) or on plain NFS (latency and locking).
- Lifecycle tiers: S3 Standard -> Standard-IA -> Glacier Instant/Flexible/Deep Archive. Watch **minimum storage duration** (30–180 days on S3 classes; up to 365 days on GCP Archive) and **retrieval fees/delays** before blindly transitioning active objects! (Azure Hot -> Cool -> Cold -> Archive; GCP Standard -> Nearline -> Coldline -> Archive.)
- Security & scale: keep buckets private and issue short-lived **S3 pre-signed URLs** so clients upload directly. Turn on **versioning + S3 Object Lock** for 7-year WORM compliance. (Azure SAS + Immutable Blob; GCS Signed URLs + Bucket Lock.)
- Bulk migration: for 80 TB over 50 Mbps, do the math first: 80 TB ≈ 640,000 Gb ÷ 0.05 Gbps ≈ 12.8 million seconds ≈ **~150 days** on the wire alone—so recommend **AWS Data Transfer Terminal** or a partner shipping service, or **AWS DataSync** after a link upgrade (AWS Snowball Edge closed to new customers in Nov 2025). (Azure Data Box; GCP Transfer Appliance.)

**Sample Spoken Response:**

I match the storage type to how the data is accessed. OS and database volumes go on EBS. That's block storage, a low-latency disk attached to one instance. I'd never put a busy database on S3. Object storage can't update a few bytes in place, and plain NFS adds latency and locking problems. The shared directory across 20 Linux servers goes on EFS. It's managed NFS that all of them can mount at once. The 500 terabytes of video and the compliance archive go in S3. The SPA also lives in S3, served globally through CloudFront.

For uploads, I keep buckets private. The API hands the browser a short-lived pre-signed URL, so multi-gigabyte videos go straight to S3, not through our servers. For the seven-year rule, I turn on versioning and S3 Object Lock. Then lifecycle rules move videos from S3 Standard to Standard-IA and on to Glacier Deep Archive. I'd watch minimum storage durations and retrieval fees, so we don't pay penalties pulling cold videos back often.

For 80 terabytes over a 50 megabit link, the transfer takes about 150 days. So I'd use AWS Data Transfer Terminal or a partner shipping service, or DataSync after a link upgrade. Snowball is closed to new customers.

On Azure and GCP, the equivalents are Managed Disks, Azure Files, and Blob Storage, or Persistent Disk, Filestore, and Cloud Storage.

</details>

---

<a id="s16-rp04"></a>

### s16-rp04: Cloud Mock Interview - Part 4: Databases & Data Analytics

- **ID:** `mock-s16-rp04` · **Section:** 16 · **Domain:** AWS, Azure & GCP Cloud · **Difficulty:** `intermediate` · **Recommended Time:** 11 min

#### Scenario

A fast-growing retail platform wants to untangle its architecture: right now, leadership runs heavy quarterly sales analytics directly against the live Postgres checkout database, product catalog lookups hit joins across 14 tables, and hot session tokens hammer disk storage.

#### Core Questions

1. **Separate **OLTP**, **OLAP / Data Warehouse**, **NoSQL (key-value/document)**, and **in-memory cache**—mapping each to **AWS, Azure, and GCP** managed services.**
   - *Hint:* AWS-first, then mention equivalents: OLTP = RDS/Aurora; OLAP = Redshift; NoSQL = DynamoDB; cache = ElastiCache (Azure: Azure SQL or Postgres Flexible Server / Synapse or Fabric / Cosmos DB / Azure Managed Redis, replacing legacy Azure Cache for Redis; GCP: Cloud SQL, AlloyDB, or Spanner / BigQuery / Firestore or Bigtable / Memorystore).
2. **Why is running heavy quarterly analytics directly on the live checkout Postgres database dangerous, and how do you move data into an analytics warehouse cleanly?**
   - *Hint:* Long analytical queries burn CPU/IOPS, evict the cache, block VACUUM, and slow checkout transactions. Use read replicas short-term, and **ETL/ELT/CDC** pipelines (DMS, Debezium, Dataflow/ADF/Glue) into a columnar warehouse/lakehouse.
3. **Compare **vertical vs horizontal scaling** for databases—when do you use read replicas, caching (cache-aside), sharding, or globally distributed SQL (Spanner/CockroachDB/Aurora DSQL)?**
   - *Hint:* Read replicas scale *reads* (watch replication lag!); Redis cache-aside handles ultra-hot reads/sessions; sharding scales *writes* (adds cross-shard join/rebalance pain); Spanner/CockroachDB/Aurora DSQL give distributed active-active SQL; Aurora Global Database is single-writer, for global reads and DR.

#### Follow-Up Questions

- What is **CAP theorem** / **eventual vs strong consistency** in plain production terms when choosing between DynamoDB/Cosmos DB and Postgres?
- If you add a Redis cache in front of your product catalog, what is your strategy to avoid serving stale prices after a merchant edits a SKU?

#### Self-Scoring Rubric

- [ ] Accurately classifies OLTP, OLAP, NoSQL, and in-memory cache, AWS-first (RDS/Aurora, Redshift, DynamoDB, ElastiCache), and mentions the Azure and GCP equivalents.
- [ ] Explains why OLAP queries harm OLTP databases (columnar vs row-oriented storage, IOPS/CPU/buffer contention) and suggests CDC/ELT.
- [ ] Differentiates read replicas (read scaling + lag), sharding (write scaling + complexity), caching, and globally distributed SQL.
- [ ] Explains consistency trade-offs (e.g., DynamoDB reads are eventually consistent by default with opt-in strongly consistent reads; Postgres read replicas can lag the primary) and practical cache invalidation (TTL + explicit write-through/invalidation).

<details>
<summary>Model Answer</summary>

**Summary:** Keep checkout on Aurora or RDS, move analytics to Redshift through a CDC pipeline, serve the catalog from DynamoDB, and put sessions in ElastiCache.

**Key Talking Points:**

- OLTP (row-based ACID): **RDS / Aurora** for checkout orders. (Azure SQL / Postgres Flexible Server; GCP Cloud SQL / AlloyDB / Spanner.)
- OLAP (columnar analytics): **Redshift**, fed by CDC/ELT with **AWS DMS** or **Glue** (or Debezium), or an S3 data lake with Parquet/Iceberg. Heavy scans on a row store burn CPU/IOPS, evict the buffer cache, block VACUUM, and slow checkout—point BI at a read replica short-term. (Azure Synapse / Fabric + Data Factory; GCP BigQuery + Datastream / Dataflow.)
- NoSQL (schema-flexible, massive horizontal scale): **DynamoDB**, designed around known access patterns—you trade ad-hoc joins for predictable single-digit-ms reads. Consistency: DynamoDB reads are eventually consistent by default—request a strongly consistent read when you must see your own write; Postgres replicas can lag, so read-after-write goes to the primary. (Azure Cosmos DB with tunable consistency; GCP Firestore & Bigtable.)
- In-memory cache: **ElastiCache** (Redis OSS / Valkey). Use cache-aside with short TTL + explicit delete-on-write for mutable prices. (Azure Managed Redis, replacing legacy Azure Cache for Redis; GCP Memorystore.)
- Scaling ladder: indexes/query tuning -> read replicas (accept brief async lag!) -> cache-aside -> CQRS/NoSQL offload -> sharding (scales writes; last resort due to cross-shard joins and rebalancing). **Aurora Global Database** is single-writer, for global reads and DR; **Aurora DSQL** (like Spanner/CockroachDB) gives distributed active-active SQL.

**Sample Spoken Response:**

Running quarterly analytics on the live checkout database is risky. Postgres stores data by row, which is great for small transactions. But big aggregations scan whole tables. They burn CPU and IOPS, push hot data out of the cache, and block VACUUM. Real customers feel it at checkout.

Short term, I'd point BI at an RDS read replica. Then I'd build a CDC pipeline with AWS DMS into Redshift, a columnar warehouse built for big scans. An S3 data lake with Parquet or Iceberg works too.

Checkout orders stay in Aurora or RDS Postgres for ACID transactions. The 14-table catalog lookup moves to DynamoDB, modeled around known access patterns. We give up ad-hoc joins, and by default strong consistency. DynamoDB reads are eventually consistent unless you ask for a strongly consistent read. Hot session tokens go into ElastiCache, using cache-aside with a short TTL. When a merchant edits a price, we delete that cache key on write, so nobody sees a stale price.

For scaling, read replicas scale reads but can lag, so read-after-write goes to the primary. Sharding scales writes but makes joins painful. Aurora Global Database is single-writer, for global reads and DR. For active-active distributed SQL, there's Aurora DSQL.

On Azure and GCP, the equivalents are Azure SQL, Synapse or Fabric, Cosmos DB, and Azure Managed Redis, or Cloud SQL, BigQuery, Firestore, and Memorystore.

</details>

---

<a id="s16-rp05"></a>

### s16-rp05: Cloud Mock Interview - Part 5: Availability, Durability & Disaster Recovery

- **ID:** `mock-s16-rp05` · **Section:** 16 · **Domain:** AWS, Azure & GCP Cloud · **Difficulty:** `intermediate` · **Recommended Time:** 11 min

#### Scenario

After a regional cloud incident knocked out an e-commerce site for 6 hours and lost 40 minutes of order updates, the board demanded an engineering resilience target: '99.99% availability, under 5 minutes of data loss, and recovery in under 15 minutes.' Push back constructively where needed and design the architecture.

#### Core Questions

1. **Explain the difference between **Availability** vs **Durability**, and translate **99.9%**, **99.95%**, and **99.99%** into actual allowed monthly downtime.**
   - *Hint:* Availability = system answers requests (uptime %); Durability = data isn't lost/corrupted (e.g., 11 nines in S3/Blob/GCS). Downtime/year: 99.9% ≈ 8.76h (~44m/mo), 99.95% ≈ 4.38h (~22m/mo), 99.99% ≈ 52.6m (~4.3m/mo!).
2. **Define **RTO** and **RPO**, and compare the four DR patterns—**Backup & Restore**, **Pilot Light**, **Warm Standby**, and **Active-Active (Multi-Site)**—on cost and recovery speed.**
   - *Hint:* RPO = max acceptable *data loss* (time backwards—backup/replication cadence); RTO = max acceptable *downtime* (time forwards—cutover speed). Only Warm Standby/Active-Active reliably meet RPO <5m + RTO <15m!
3. **Why does a 'composite SLA' of chained dependencies surprise teams targeting 99.99%—and what AWS, Azure, and GCP primitives protect you from a single-AZ vs full-region failure?**
   - *Hint:* Serial SLAs multiply (`0.999 * 0.999 = 0.998`), so every hard sync dependency lowers uptime! AWS-first: Multi-AZ (RDS Multi-AZ, Auto Scaling across AZs) covers AZ loss; cross-Region replication (Aurora Global Database) + Route 53 health checks / ARC covers regional loss. Mention equivalents: Azure zone-redundant services + Front Door/Traffic Manager; GCP Cloud SQL HA + Cloud DNS/Global LB.

#### Follow-Up Questions

- What is the difference between a **high-availability backup** and protection against **ransomware / accidental `DROP TABLE`**?
- If your team built a Multi-Region Warm Standby DR site in Terraform, why might it *still* fail completely during a real regional outage?

#### Self-Scoring Rubric

- [ ] Distinguishes Availability from Durability clearly and computes approximate downtime for 99.9% vs 99.99% accurately.
- [ ] Defines RPO (data loss) vs RTO (downtime) and maps all 4 DR tiers (Backup/Restore, Pilot Light, Warm Standby, Active-Active) with realistic cost/complexity trade-offs.
- [ ] Explains composite/multiplied serial SLA math honestly to challenge unrealistic '99.99% everywhere' demands.
- [ ] Covers multi-AZ vs multi-region controls, AWS-first (RDS Multi-AZ, cross-Region replication, Route 53/ARC) with Azure/GCP equivalents, plus immutable backups & mandatory **DR game-day restore drills** (e.g., AWS Backup restore testing, ARC Region switch).

<details>
<summary>Model Answer</summary>

**Summary:** To hit RPO under 5 minutes and RTO under 15, run a tested multi-Region Warm Standby on AWS, and be honest with the board that 99.99% is expensive.

**Key Talking Points:**

- Availability (is it up right now?) vs Durability (did the bytes survive?—e.g., S3's 11 nines). Downtime budgets: `99.9%` ≈ 44 min/mo, `99.95%` ≈ 22 min/mo, `99.99%` ≈ 4.3 min/mo.
- Composite SLA: serial dependencies multiply (`0.999 * 0.999 ≈ 0.998`; three 99.95% services ≈ 99.85%), so decouple non-critical calls asynchronously and degrade gracefully. 99.99% costs several times more than 99.95% Multi-AZ.
- **RPO** = max acceptable data loss (governed by snapshot/replication lag); **RTO** = max acceptable outage duration (governed by failover/provisioning speed).
- DR ladder (cheapest -> fastest): **Backup & Restore** (hours), **Pilot Light** (core DB replicated, compute scaled on failover—tens of mins), **Warm Standby** (scaled-down full stack running continuously—mins), **Active-Active** (both Regions serve traffic—near-zero RTO, highest cost & split-brain complexity).
- AWS primitives: **Multi-AZ** (RDS Multi-AZ, Auto Scaling across AZs) handles AZ loss; **cross-Region replication** (Aurora Global Database or cross-Region read replicas) + **Route 53 health checks / ARC** handles regional outages. (Azure zone-redundant services + Front Door; GCP Cloud SQL HA + Global External LB / Cloud DNS.)
- Untested DR is fictional DR: failover breaks on stale Terraform, missing IAM/quotas, DNS TTLs, missing KMS keys, or un-replicated secrets. Also keep **immutable, cross-account backups** with PITR—replication faithfully copies an accidental `DROP TABLE` or ransomware! Automate restore checks with **AWS Backup restore testing** and rehearse failover with **ARC Region switch**.

**Sample Spoken Response:**

First, availability and durability are different. Availability is whether the site answers requests. Durability is whether the data survives. S3, for example, is designed for 11 nines of durability. In downtime terms, 99.9% allows about 44 minutes a month, 99.95% about 22, and 99.99% only about 4.

I'd also explain composite SLAs to the board. Serial dependencies multiply. Chain three 99.95% services and you get about 99.85%. So we decouple non-critical calls and degrade gracefully. And 99.99% costs several times more than 99.95%.

RPO is how much data we can lose. RTO is how long we can be down. With RPO under 5 minutes and RTO under 15, Backup and Restore is too slow, and Pilot Light is borderline. We need Warm Standby: a smaller copy of the full stack running in a second Region. Aurora Global Database replicates data across Regions, usually in about a second. Route 53 health checks and ARC move traffic over. Inside each Region we still use Multi-AZ. Active-Active is fastest, but costs the most.

Two caveats. Replication also copies a DROP TABLE or ransomware, so we keep immutable, cross-account backups with point-in-time recovery. And untested DR fails, so we run game days with AWS Backup restore testing and ARC Region switch.

On Azure and GCP, the equivalents are zone-redundant services with Front Door, or Cloud SQL HA with the global load balancer.

</details>

---

<a id="s16-rp06"></a>

### s16-rp06: Cloud Mock Interview - Part 6: Networking

- **ID:** `mock-s16-rp06` · **Section:** 16 · **Domain:** AWS, Azure & GCP Cloud · **Difficulty:** `intermediate` · **Recommended Time:** 12 min

#### Scenario

Your private microservice subnet needs to download OS patches and call AWS S3 / Azure Storage / GCP Cloud Storage securely without exposing any VMs to inbound internet traffic—and your company must privately link 25 cloud VPCs/VNets back to an on-prem corporate datacenter without overlapping CIDRs.

#### Core Questions

1. **Explain the anatomy of a cloud virtual network (**VPC / VNet**): public vs private subnets, Route Tables, Internet Gateway vs NAT Gateway, and stateful Security Groups vs stateless NACLs across **AWS, Azure, and GCP**.**
   - *Hint:* AWS-first: a VPC with public subnets routing `0.0.0.0/0` -> Internet Gateway and private subnets routing outbound `0.0.0.0/0` -> NAT Gateway (no inbound). Security Groups = stateful, instance-level; NACLs = stateless, subnet-level. Then mention equivalents: Azure VNet + NAT Gateway + NSGs/ASGs; GCP global VPC + Cloud NAT + VPC Firewall rules.
2. **Why shouldn't private VMs reach S3, Azure Storage, or Cloud Storage over a NAT Gateway at high volume—and what private-endpoint alternative saves both cost and exposure?**
   - *Hint:* NAT Gateways charge per-GB processing fees and traverse public endpoints. Use **AWS VPC Gateway/Interface Endpoints (PrivateLink)** (Azure Private Endpoint; GCP Private Google Access / Private Service Connect)!
3. **Compare **VPC Peering**, **Hub-and-Spoke Transit (Transit Gateway / Virtual WAN / Network Connectivity Center)**, and **Site-to-Site VPN vs Dedicated Private Interconnect** for linking 25 networks plus on-prem.**
   - *Hint:* Peering is non-transitive (full mesh of 25 VPCs = 300 links—unmaintainable!). Use Transit Gateway hub-and-spoke (Azure Virtual WAN, GCP NCC). VPN = encrypted over public internet (fast setup); Direct Connect (ExpressRoute / Cloud Interconnect) = predictable private fiber.

#### Follow-Up Questions

- What is a **bastion-less** way for engineers to SSH/RDP into private instances across AWS, Azure, and GCP without opening port `22`/`3389` to `0.0.0.0/0`?
- If two VPCs you need to connect accidentally use the exact same CIDR block (`10.0.0.0/16`), can you peer them directly—and what pattern works around it?

#### Self-Scoring Rubric

- [ ] Accurately models public vs private subnets, IGW, NAT Gateway, and Security Groups/NACLs on AWS, and mentions the Azure and GCP equivalents.
- [ ] Recommends VPC Gateway/Interface Endpoints (PrivateLink)—with Azure Private Endpoint / GCP Private Service Connect as equivalents—over costly public NAT hairpinning for cloud service traffic.
- [ ] Explains why non-transitive VPC peering fails at 25 networks and selects Hub-and-Spoke Transit routing.
- [ ] Compares VPN vs Direct Connect / ExpressRoute / Cloud Interconnect accurately (VPN: encrypted over the internet, quick to set up, ~1.25 Gbps per tunnel; Direct Connect: private link, steady latency, weeks to provision) plus CIDR planning discipline.
- [ ] Names bastion-less access tools (AWS SSM Session Manager, Azure Bastion, GCP IAP TCP forwarding).

<details>
<summary>Model Answer</summary>

**Summary:** Keep workloads in private subnets, use a NAT Gateway only for outbound internet, reach S3 through VPC endpoints, and link the 25 VPCs and on-prem through Transit Gateway and Direct Connect.

**Key Talking Points:**

- Subnet routing: public subnets hold load balancers and the NAT Gateway and route `0.0.0.0/0` to the Internet Gateway; private subnets send outbound internet traffic through the **NAT Gateway** with no inbound path. (Azure NAT Gateway; GCP Cloud NAT. GCP VPCs are *global* with regional subnets, whereas AWS VPCs and Azure VNets are regional!)
- Firewalls: **Security Groups** are stateful per-ENI (only allow rules); **NACLs** are stateless per-subnet (require ephemeral return-port rules). (Azure NSGs/ASGs; GCP VPC Firewall rules.)
- Private service access: **VPC Endpoints**—the Gateway Endpoint for S3/DynamoDB is free; Interface Endpoints (**PrivateLink**) cover other services—keep traffic on the AWS backbone and cut per-GB NAT bills. (Azure Private Endpoint; GCP Private Google Access / Private Service Connect.)
- 25-VPC scale: full-mesh peering needs `N*(N-1)/2` = 300 links and isn't transitive! Use **Transit Gateway** hub-and-spoke plus **Direct Connect** to on-prem (with Site-to-Site VPN as backup). VPN is encrypted over the internet, quick to set up, ~1.25 Gbps per tunnel; Direct Connect is private with steady latency but takes weeks to provision. (Azure Virtual WAN + ExpressRoute; GCP Network Connectivity Center + Cloud Interconnect.)
- Bastion-less admin: never open SSH port 22 to the world—use **SSM Session Manager** (Azure Bastion; GCP IAP TCP Forwarding). Plan non-overlapping CIDRs upfront with VPC IPAM—overlapping CIDRs can't be peered or routed through transit, so work around them with PrivateLink or a NAT layer.

**Sample Spoken Response:**

I keep databases and backend services in private subnets with no public IPs. Public subnets hold only the load balancers and the NAT Gateway. Private subnets send outbound traffic, like OS patches, through the NAT Gateway, so nothing can connect in. For firewalls, Security Groups are stateful and attach to each instance. NACLs are stateless and apply to the whole subnet, so they need return-port rules. For admin access, I don't open port 22. Engineers use SSM Session Manager instead.

I wouldn't send heavy S3 traffic through the NAT Gateway. NAT charges per gigabyte, even though the traffic never leaves AWS. A Gateway endpoint for S3 is free and keeps traffic private. For other services, I'd use Interface endpoints with PrivateLink.

For 25 VPCs, peering is a trap. It isn't transitive, and a full mesh needs 300 links. I'd build hub-and-spoke with Transit Gateway. On-prem connects over Direct Connect, with a Site-to-Site VPN as backup. VPN is quick to set up and encrypted, at about 1.25 gigabits per tunnel. Direct Connect is private with steady latency, but takes weeks. And I'd plan non-overlapping CIDRs in VPC IPAM up front, since overlapping ranges can't be peered.

On Azure and GCP, the equivalents are NSGs, Private Endpoint, Virtual WAN, and ExpressRoute, or Cloud NAT, Private Service Connect, Network Connectivity Center, and Cloud Interconnect.

</details>

---

<a id="s16-rp07"></a>

### s16-rp07: Cloud Mock Interview - Part 7: Asynchronous Communication & Event-Driven Architecture

- **ID:** `mock-s16-rp07` · **Section:** 16 · **Domain:** AWS, Azure & GCP Cloud · **Difficulty:** `intermediate` · **Recommended Time:** 11 min

#### Scenario

Your e-commerce `orders` service currently calls `inventory`, `payments`, `email`, `loyalty`, and `analytics` synchronously over REST inside a single checkout request. Whenever `email` slows down or crashes, customers can't buy anything and double-charges spike on retries. Redesign it with async messaging.

#### Core Questions

1. **Compare **Message Queues**, **Pub/Sub Topics**, **Event Buses**, and **Event Streaming Logs**—giving exact managed equivalents across **AWS, Azure, and GCP**.**
   - *Hint:* AWS-first: queue (point-to-point work) = SQS; pub/sub fan-out = SNS; event router = EventBridge; replayable stream = Kinesis or MSK. Then mention equivalents: Azure Queue/Service Bus queues & topics, Event Grid, Event Hubs; GCP Cloud Tasks, Pub/Sub, Eventarc, Managed Kafka.
2. **How do you prevent **double-charges / duplicate emails** when every cloud queue delivers **at-least-once**, and what role do **Dead-Letter Queues (DLQs)** and **visibility timeouts** play?**
   - *Hint:* Make consumers **idempotent** using idempotency keys / conditional DB writes. Visibility timeout hides in-flight msg during processing (tune > p99 work time). Cap `maxReceiveCount` and route poison pills to a **DLQ** with alerts + redrive.
3. **What is the **fan-out pattern** (e.g., `OrderPlaced` -> inventory, email, loyalty, analytics), and when do you need **FIFO ordering** vs standard high-throughput queues?**
   - *Hint:* A single event published to SNS or EventBridge (Service Bus Topic / Pub/Sub on Azure/GCP) fans out independently to separate subscriber queues—so a crashed email worker never drops loyalty points or blocks checkout! Use SQS FIFO (Service Bus Sessions / Pub/Sub ordering keys) only when strict per-key sequence matters.

#### Follow-Up Questions

- What is the **Transactional Outbox Pattern**, and what failure happens if your `orders` service writes to Postgres and then publishes to SQS/Pub/Sub in two separate non-atomic calls?
- If a queue receives 10,000 events/sec suddenly, how do you stop downstream consumers from overwhelming a legacy ERP API?

#### Self-Scoring Rubric

- [ ] Distinguishes queues, pub/sub topics, event routers, and replayable streams accurately, AWS-first (SQS, SNS, EventBridge, Kinesis/MSK), and mentions the Azure and GCP equivalents.
- [ ] Redesigns synchronous checkout into an async fan-out flow isolating critical path from non-critical downstream failures.
- [ ] Addresses at-least-once delivery with **idempotency keys**, properly tuned **visibility timeouts**, and **DLQs + alerting/redrive**.
- [ ] Explains FIFO/ordering trade-offs and the **Transactional Outbox** / dual-write consistency problem.

<details>
<summary>Model Answer</summary>

**Summary:** Keep only payment in the checkout request, publish one OrderPlaced event through SNS or EventBridge to a separate SQS queue per service, and make every consumer idempotent with DLQs and an outbox.

**Key Talking Points:**

- AWS tool selection: **point-to-point queue** = SQS; **pub/sub fan-out** = SNS; **event router** = EventBridge; **replayable log/stream** = Kinesis & MSK. (Azure Service Bus queues & topics, Event Grid, Event Hubs; GCP Cloud Tasks, Pub/Sub, Eventarc, Managed Kafka—GCP Pub/Sub covers replay/snapshots too.)
- Fan-out resilience: `orders` writes the order and emits `OrderPlaced` once to SNS/EventBridge. Each downstream service owns its own SQS queue—so an `email` outage backs up *only* the email queue while checkout stays fast.
- At-least-once reality: consumers *will* see duplicates. Enforce **idempotency** via unique `order_id`/`event_id` constraints in DB/Redis before charging or sending mail. Tune the visibility timeout above p99 processing time (or extend it dynamically), cap retries with `maxReceiveCount`, and send poison messages to an alerted **DLQ** for inspection & redrive.
- Avoid dual-write bugs (DB succeeds, broker publish crashes) using the **Transactional Outbox** pattern: store the event inside the same Postgres transaction and relay it reliably via CDC or poller.
- Use strict ordering (**SQS FIFO** per message group, e.g., `order_id`) only when required—standard queues scale much higher. (Service Bus Sessions; Pub/Sub ordering keys.)
- Back-pressure: when 10,000 events/sec hit a fragile legacy ERP, let SQS buffer the burst, cap consumers with Lambda's SQS **maximum concurrency** setting, and add exponential backoff.

**Sample Spoken Response:**

Synchronous chains multiply latency and outage risk. A slow email service shouldn't stop anyone from buying. So I'd keep only payment authorization in the request, with an idempotency key. Then the orders service publishes one OrderPlaced event to an SNS topic or EventBridge. Each service, like email, loyalty, analytics, and inventory, gets its own SQS queue. If email is down for an hour, only its queue backs up, and checkout keeps working. If analytics needs to replay days of events, I'd use a stream like Kinesis or MSK instead.

SQS delivers at least once, so duplicates will happen. Every consumer must be idempotent, using an event ID or a unique database constraint. That stops double charges and double emails. I set the visibility timeout above the p99 processing time. After a few failed receives, the message goes to a dead-letter queue with an alert and a redrive plan. I'd use SQS FIFO only where order per key really matters, since standard queues scale much higher.

There's also the dual-write problem. If Postgres commits but the publish fails, the event is lost. The Transactional Outbox fixes that: write the event in the same transaction, then relay it.

And if 10,000 events a second hit the legacy ERP, SQS buffers the burst. I cap Lambda's SQS maximum concurrency and add backoff.

On Azure and GCP, the equivalents are Service Bus, Event Grid, and Event Hubs, or Pub/Sub, Eventarc, and Cloud Tasks.

</details>

---

<a id="s16-rp08"></a>

### s16-rp08: Cloud Mock Interview - Part 8: Cloud Security

- **ID:** `mock-s16-rp08` · **Section:** 16 · **Domain:** AWS, Azure & GCP Cloud · **Difficulty:** `advanced` · **Recommended Time:** 12 min

#### Scenario

You just joined a cloud engineering team after a near-miss incident: a leaked long-lived IAM key was found in a public GitHub repo, a staging bucket was accidentally set public, and engineers share one 'Admin' role across dev, staging, and prod accounts.

#### Core Questions

1. **Outline a **Zero-Trust Identity & IAM** baseline across **AWS, Azure, and GCP**—covering human SSO, CI/CD federation, and multi-account guardrails.**
   - *Hint:* AWS-first: humans sign in through IAM Identity Center with MFA and get temporary roles; CI/CD uses OIDC workload federation (zero static keys); AWS Organizations + SCPs give preventive multi-account guardrails. Then mention equivalents: Azure Entra ID PIM + Management Groups/Azure Policy; GCP Privileged Access Manager + Resource Hierarchy/Org Policies.
2. **Explain **encryption at rest & in transit**, **envelope encryption (KMS)**, and **customer managed keys (AWS KMS customer managed key / CMEK)** vs provider-managed keys across the three clouds.**
   - *Hint:* TLS 1.2+/1.3 in transit; KMS generates DEKs encrypted by a KMS key (customer managed key) (envelope encryption). AWS KMS is the core service (Azure Key Vault, GCP Cloud KMS). A customer managed key gives configurable rotation (every 90–2,560 days or on demand), revocation, cross-account sharing, and audit compliance.
3. **How do you defend public edge endpoints and continuously detect misconfigurations like public buckets or leaked IAM keys?**
   - *Hint:* Edge: AWS WAF + Shield (Azure WAF/DDoS, Cloud Armor). Secrets: Secrets Manager (Key Vault / Secret Manager). Detection/CSPM: CloudTrail + GuardDuty + Security Hub (posture checks are now Security Hub CSPM); mention Azure Activity Logs + Defender for Cloud and GCP Cloud Audit Logs + Security Command Center as equivalents.

#### Follow-Up Questions

- What is the exact difference between **Authentication**, **Authorization**, and **explicit Deny** evaluation in cloud IAM policies?
- If a production IAM access key leaks on GitHub right now, walk through your first 30 minutes of incident response.

#### Self-Scoring Rubric

- [ ] Builds least-privilege IAM with SSO/MFA, temporary credentials, and **OIDC federation** (no static CI/CD keys).
- [ ] Names multi-account preventive guardrails, AWS-first (AWS Organizations SCPs), and mentions Azure Policy and GCP Org Policies.
- [ ] Explains envelope encryption and cloud KMS/Secrets Manager equivalents accurately.
- [ ] Covers edge protection (WAF/DDoS) and continuous audit/threat detection (CloudTrail/GuardDuty, Defender, SCC).
- [ ] Provides crisp incident-response steps for a leaked IAM key (deactivate immediately, inspect audit logs, check persistence/new users/roles, rotate, remediate root cause), noting AWS auto-attaches the **AWSCompromisedKeyQuarantine** policy to leaked keys it detects and S3 Block Public Access is on by default for new buckets since 2023.

<details>
<summary>Model Answer</summary>

**Summary:** Make identity the perimeter: SSO and OIDC instead of long-lived keys, separate AWS accounts under SCPs, KMS encryption, WAF at the edge, and continuous detection with GuardDuty and Security Hub.

**Key Talking Points:**

- Accounts & guardrails: separate `dev`/`stage`/`prod` into dedicated AWS accounts under **AWS Organizations** with **SCPs**, and block public buckets at the org level so a typo can't expose data (S3 Block Public Access is on by default for new buckets since 2023). (Azure Management Groups + Azure Policy; GCP Org Policies.)
- IAM evaluation: authentication proves who you are; authorization decides what you can do. An explicit Deny beats any Allow, anything not allowed is implicitly denied, and SCPs cap what an account can do (they never grant).
- No static keys: humans sign in via **IAM Identity Center** with MFA and get short-lived role credentials instead of a shared Admin role. CI/CD exchanges short-lived **OIDC** tokens instead of storing IAM keys in GitHub secrets. (Azure Entra ID PIM; GCP Privileged Access Manager.)
- Data protection: TLS everywhere + **envelope encryption** (a KMS key wraps fast data encryption keys) via **AWS KMS**. A customer managed key adds configurable rotation (every 90–2,560 days or on demand), revocation, cross-account sharing, and audit. Store app secrets in **Secrets Manager** with auto-rotation. (Azure Key Vault; GCP Cloud KMS / Secret Manager.)
- Edge & threat detection: **AWS WAF + Shield** stop OWASP/DDoS attacks. Audit every API call via **CloudTrail + GuardDuty + Security Hub** (posture checks are now Security Hub CSPM). (Azure WAF/DDoS Protection + Defender for Cloud; GCP Cloud Armor + Cloud Audit Logs + Security Command Center.)
- Leaked-key IR (first 30 min): deactivate the key *immediately* (AWS may already have attached **AWSCompromisedKeyQuarantine**, but don't rely on it), preserve CloudTrail logs, hunt for privilege escalation (new IAM users, trust policies, snapshots/exfiltration), rotate downstream creds, and add secret scanning/push protection.

**Sample Spoken Response:**

First I'd contain the leak. I deactivate that access key right away. AWS may already have attached the AWSCompromisedKeyQuarantine policy, but I don't rely on that. Then I pull CloudTrail to see every call the key made. I look for persistence, like new users, changed trust policies, or shared snapshots. I rotate anything the key could reach, and turn on secret scanning and GitHub push protection.

Then I'd fix the structure in four layers. One: separate dev, staging, and prod into their own AWS accounts under AWS Organizations. SCPs block public buckets and root use, so a typo can't expose data. Two: no static credentials and no shared Admin role. Engineers sign in through IAM Identity Center with MFA and get short-lived roles. CI/CD uses OIDC federation. Three: encrypt in transit with TLS and at rest with KMS envelope encryption. Where compliance needs key control, I use a customer managed key, with rotation from 90 to 2,560 days or on demand. App secrets live in Secrets Manager. Four: put AWS WAF and Shield in front of public endpoints. Then watch continuously with CloudTrail, GuardDuty, and Security Hub, whose posture checks are now called Security Hub CSPM.

On Azure and GCP, the equivalents are Entra ID PIM, Azure Policy, Key Vault, and Defender for Cloud, or Org Policies, Cloud KMS, Cloud Armor, and Security Command Center.

</details>

---

<a id="s16-rp09"></a>

### s16-rp09: Cloud Mock Interview - Part 9: Cost Management & FinOps

- **ID:** `mock-s16-rp09` · **Section:** 16 · **Domain:** AWS, Azure & GCP Cloud · **Difficulty:** `intermediate` · **Recommended Time:** 10 min

#### Scenario

Your company's monthly cloud bill jumped from $90k to $165k in two quarters with only 15% more customer traffic. Finance is demanding an immediate 30% cut *without* hurting reliability or slowing engineering delivery. Walk through your FinOps diagnosis and action plan.

#### Core Questions

1. **Where do you look *first* during a rapid cloud bill spike—what are the top 5 silent cloud cost leaks across AWS, Azure, and GCP?**
   - *Hint:* 1) Overprovisioned/idle compute & forgotten dev envs; 2) Orphaned block disks/unattached IPs/old snapshots; 3) Cross-AZ & internet **egress/NAT Gateway** fees; 4) Runaway logging/metrics/observability ingestion; 5) Un-tiered object storage & over-sized DBs.
2. **Compare **On-Demand**, **Reserved Instances / Savings Plans / Committed Use Discounts (CUDs)**, and **Spot/Preemptible** pricing—and how do you layer them safely?**
   - *Hint:* Commitment plans (AWS Savings Plans/RIs; Azure Reservations/Savings Plans and GCP CUDs as equivalents) save roughly 30–70% (up to 72% for EC2 Instance Savings Plans/RIs) on predictable *steady baseline*. Spot saves 60–90% on fault-tolerant burst/batch/stateless pools. On-Demand absorbs unpredictable spikes.
3. **How do you turn cost optimization from a one-time panic audit into an ongoing **FinOps** culture owned jointly by engineering and finance?**
   - *Hint:* Mandatory tagging/labeling (`team`, `env`, `service`, `cost-center`) for showback/chargeback, budgets & anomaly alerts, **unit economics** (cost per 1,000 orders or per active customer), PR cost checks (Infracost), monthly FinOps review.

#### Follow-Up Questions

- What is the hidden trap of buying 3-year All-Upfront Reserved Instances *before* right-sizing workloads or moving to ARM/Graviton/managed services?
- Why do teams get blindsided by **cross-AZ data transfer** bills inside Kubernetes clusters?

#### Self-Scoring Rubric

- [ ] Identifies concrete quick-win cost leaks (orphaned disks/IPs, idle non-prod, NAT/cross-AZ egress, runaway logs, un-tiered storage).
- [ ] Accurately compares On-Demand, Savings Plans/RIs, and Spot on AWS, and mentions the Azure and GCP equivalents (Reservations, CUDs, Spot VMs).
- [ ] Sequences **Right-size BEFORE committing** (don't lock in waste!).
- [ ] Frames FinOps around tagging/allocation, budgets/anomaly alerts (AWS Cost Anomaly Detection, plus Compute Optimizer for right-sizing), **unit economics** (cost per customer/request), and automated CI checks (Infracost).

<details>
<summary>Model Answer</summary>

**Summary:** An 83% bill jump on 15% more traffic means waste, so find the leaks, right-size, and only then commit with Savings Plans and use Spot.

**Key Talking Points:**

- Top silent leaks: idle dev/staging environments running 24/7, unattached EBS volumes, stale snapshots, and unused Elastic IPs, **NAT Gateway + cross-AZ/egress traffic** (especially chatty microservices in Kubernetes—fix with VPC endpoints and Topology Aware Routing), runaway CloudWatch log ingestion and metric cardinality, and S3 buckets with no lifecycle rules.
- Golden sequencing rule: **Inform -> Right-size -> Commit**. Use Compute Optimizer to find oversized instances and databases first. Buying 3-year All-Upfront RIs on oversized x86 instances locks in waste and blocks migrations to Graviton or serverless!
- Pricing portfolio: steady 24/7 baseline -> **Savings Plans / RIs** (roughly 30–70% off, up to 72% for EC2 Instance Savings Plans/RIs); interruptible batch/stateless -> **Spot** (60–90% off); burst cushion -> On-Demand. (Azure Savings Plans/Reservations; GCP Committed Use Discounts; Spot VMs on both.)
- Governance & culture: enforce tagging (`env`, `team`, `service`, `cost-center`) for showback, wire **AWS Budgets + Cost Anomaly Detection** alerts and Cost Explorer reviews, track **unit cost** (e.g., cost per 1,000 orders), and run **Infracost** on Terraform PRs. (Azure Cost Management; GCP Billing Reports/Budgets.)

**Sample Spoken Response:**

A jump from 90 to 165 thousand dollars on just 15 percent more traffic means waste, not growth. So I start with visibility, not panic cuts. In Cost Explorer, grouped by service and tag, I hunt the usual leaks. Dev and staging running all night and all weekend. Unattached EBS volumes, old snapshots, and unused Elastic IPs. NAT Gateway and cross-AZ data transfer, which grows fast when Kubernetes services chat across zones. I fix that with VPC endpoints and Topology Aware Routing. Then runaway CloudWatch log ingestion, and S3 buckets with no lifecycle rules.

Next comes the golden rule: right-size before you commit. Compute Optimizer flags oversized instances and databases. I move what I can to Graviton or autoscaling. Only then do I buy Savings Plans for the steady baseline. That's roughly 30 to 70 percent off, up to 72 percent for EC2 Instance Savings Plans or RIs. Fault-tolerant batch runs on Spot at 60 to 90 percent off. On-Demand covers real spikes. Buying three-year RIs first just locks in the waste and blocks a move to Graviton.

To stop it happening again, I enforce cost tags like team, env, and service, and set up AWS Budgets and Cost Anomaly Detection alerts. I add Infracost to Terraform PRs, and report cost per 1,000 orders instead of the raw total.

On Azure and GCP, the equivalents are Azure Cost Management and Reservations, or Cloud Billing and Committed Use Discounts.

</details>

---

<a id="s16-rp10"></a>

### s16-rp10: Cloud Mock Interview - Part 10: AI, ML & Generative AI

- **ID:** `mock-s16-rp10` · **Section:** 16 · **Domain:** AWS, Azure & GCP Cloud · **Difficulty:** `intermediate` · **Recommended Time:** 11 min

#### Scenario

Product wants to ship an internal 'Ask our Docs' GenAI support assistant over 200,000 confidential customer support tickets and engineering runbooks. Security forbids sending PII to public consumer APIs, and the VP asks whether you should train a model from scratch, fine-tune, or use RAG.

#### Core Questions

1. **Compare **Prompt Engineering**, **RAG (Retrieval-Augmented Generation)**, **Fine-Tuning**, and **Pre-training from scratch**—which one fits 'Ask our Docs' and why?**
   - *Hint:* RAG! Knowledge changes daily, needs citations, RBAC access control, and low cost—fine-tuning teaches *style/format/domain tone*, NOT reliable up-to-date facts or per-user document ACLs. Pre-training from scratch costs millions.
2. **Walk through a production **RAG architecture** and map managed GenAI/ML platforms across **AWS, Azure, and GCP**.**
   - *Hint:* Ingest -> PII scrub -> chunk -> embed -> vector store (OpenSearch, Aurora pgvector; or Azure AI Search, Vertex Vector Search) -> retrieve + rerank (respecting ACLs!) -> ground LLM prompt with citations. Platforms, AWS-first: **Amazon Bedrock** (SageMaker for custom ML); mention **Azure OpenAI / Microsoft Foundry** (Azure ML) and **GCP Vertex AI** as equivalents.
3. **What are the top **production risks & MLOps/LLMOps guardrails** for enterprise GenAI (hallucinations, prompt injection, data leakage, cost/latency)?**
   - *Hint:* Guardrails: PII redaction before embedding/prompting, tenant/user ACL filtering *at retrieval time*, prompt-injection defenses & output filters, private endpoints (no training on customer data!), evaluation datasets (groundedness/faithfulness), token budgets/caching/model tiering.

#### Follow-Up Questions

- What happens to latency and monthly cost if you send every simple FAQ query straight to the largest flagship reasoning model?
- Why is model drift / evaluation in LLMs harder than standard software unit tests, and how do teams test changes to prompts or chunking strategies?

#### Self-Scoring Rubric

- [ ] Recommends **RAG** over fine-tuning/pre-training for mutable private knowledge bases with accurate justification (freshness, citations, ACLs, cost).
- [ ] Designs a complete RAG pipeline (ingestion, PII scrubbing, chunking, embeddings, vector DB, ACL-filtered retrieval, grounded prompt with citations).
- [ ] Correctly maps managed GenAI/ML platforms, AWS-first (**Bedrock / SageMaker**), and mentions Azure (**Microsoft Foundry / OpenAI / Azure ML**) and GCP (**Vertex AI**) equivalents.
- [ ] Addresses enterprise risks: prompt injection, PII leakage, document-level RBAC, hallucinations/evals, and token cost/latency controls (caching, small-model routing).

<details>
<summary>Model Answer</summary>

**Summary:** Use RAG, not fine-tuning or training from scratch, and run it privately on Amazon Bedrock with PII scrubbing, permission-filtered retrieval, evals, and model routing.

**Key Talking Points:**

- Decision ladder: start with **prompt engineering** -> add **RAG** for private, changing facts & citations -> use **fine-tuning** strictly for specialized formatting, tone, or repeatable compact-model behavior -> almost never **pre-train from scratch** (costs millions).
- AWS mapping: **Amazon Bedrock** (serverless foundation models + Knowledge Bases + Guardrails) and **SageMaker** (custom ML training/hosting); vector store in **OpenSearch Serverless** or **Aurora pgvector**. (Azure OpenAI / Microsoft Foundry + Azure AI Search & Azure ML; GCP Vertex AI with Gemini & Vector Search.)
- RAG pipeline: ingest tickets/runbooks -> scrub PII -> chunk with metadata and ACL tags -> embed -> vector index -> retrieve filtered by the caller's permissions -> rerank -> grounded prompt with inline citations or an 'I don't know' fallback.
- Enterprise privacy & security: call Bedrock over a **PrivateLink** endpoint inside your VPC (Bedrock doesn't use your prompts or data to train models); scrub PII *before* embedding; enforce user/tenant ACL filters inside the **vector query itself** (never dump forbidden docs into context and hope the LLM ignores them!).
- LLMOps guardrails: guard against prompt injection & jailbreaks with input/output filters, build golden **eval suites** measuring faithfulness/recall whenever chunking or prompts change (outputs are non-deterministic, so exact-match unit tests don't work), and control cost/latency via **semantic caching + tiered model routing** (small fast model for easy FAQs, flagship only for hard synthesis—sending everything to the flagship raises latency and cost).

**Sample Spoken Response:**

For Ask our Docs, I'd use RAG. Training from scratch costs millions. Fine-tuning shapes tone and format, but it won't reliably learn 200,000 tickets that change every day. RAG keeps answers fresh, gives citations, and respects who can see what.

On AWS, I'd build it on Amazon Bedrock. It's a managed service, and it doesn't use our prompts or data to train models. We reach it over a PrivateLink endpoint from our VPC, so nothing goes to public consumer APIs. SageMaker is there if we ever need a custom model.

The pipeline goes like this. Ingest tickets and runbooks. Scrub PII. Chunk them, tagging each chunk with metadata and access groups. Create embeddings and store them in OpenSearch Serverless or Aurora with pgvector. At query time, filter by the user's permissions inside the vector search itself, then rerank. The model answers only from that context, with citations, or says it doesn't know. Bedrock Knowledge Bases and Guardrails cover much of this.

For production, I'd add prompt-injection defenses, output filters, token budgets, and semantic caching. Simple questions go to a small fast model. Only hard ones go to the big model, which is slower and costs more. And every prompt or chunking change runs against a golden eval set that scores faithfulness and retrieval recall.

On Azure and GCP, the equivalents are Azure OpenAI in Microsoft Foundry with Azure AI Search, or Vertex AI with Vector Search.

</details>

---

<a id="terraform-rounds"></a>

## Terraform & IaC (6 Rounds)

**Jump to round:**

- [`s17-rp01` — Terraform Mock Interview - Part 1: Positioning & Tool Comparison](#s17-rp01) *(core, 10 min)*
- [`s17-rp02` — Terraform Mock Interview - Part 2: Workflow, Commands & Providers](#s17-rp02) *(core, 9 min)*
- [`s17-rp03` — Terraform Mock Interview - Part 3: HCL, Variables & Locals](#s17-rp03) *(intermediate, 10 min)*
- [`s17-rp04` — Terraform Mock Interview - Part 4: Resources, Data Sources & Provisioners](#s17-rp04) *(intermediate, 10 min)*
- [`s17-rp05` — Terraform Mock Interview - Part 5: State Management](#s17-rp05) *(advanced, 11 min)*
- [`s17-rp06` — Terraform Mock Interview - Part 6: Project Structure, Modules & Best Practices](#s17-rp06) *(advanced, 11 min)*

<a id="s17-rp01"></a>

### s17-rp01: Terraform Mock Interview - Part 1: Positioning & Tool Comparison

- **ID:** `mock-s17-rp01` · **Section:** 17 · **Domain:** Terraform & IaC · **Difficulty:** `core` · **Recommended Time:** 10 min

#### Scenario

Your company runs workloads across AWS and Azure, uses Packer for golden VM images, and currently provisions infrastructure with a mix of bash scripts, CloudFormation, and Ansible playbooks. Leadership asks you to clarify where Terraform actually fits and whether it replaces Ansible and CloudFormation.

#### Core Questions

1. **How do you draw the line between Terraform (provisioning IaC) and configuration management tools like Ansible, Chef, or Puppet?**
   - *Hint:* Terraform = declarative lifecycle provisioning of cloud infrastructure/APIs with state graph (immutable bias); Ansible = procedural/imperative OS packages, files, app config on existing machines (mutable bias).
2. **Compare Terraform against cloud-native IaC (AWS CloudFormation/CDK, Azure Bicep, GCP Infrastructure Manager/Config Connector) and Pulumi/OpenTofu.**
   - *Hint:* Multi-cloud unified workflow + huge provider ecosystem vs day-0 native support/no external state backend in CFN/Bicep; Pulumi = general-purpose languages; OpenTofu = MPL-2.0 OSS fork after BSL license shift.
3. **Where does Packer fit alongside Terraform in an immutable infrastructure pipeline?**
   - *Hint:* Packer bakes immutable VM images (AMI/Azure Managed Image) with OS patches/software preinstalled; Terraform references the image ID to spin up/replace instances.

#### Follow-Up Questions

- Is Terraform truly 'write once, deploy to AWS, Azure, and GCP unchanged'? What does multi-cloud IaC actually give you?
- If your organization is 100% AWS with heavy TypeScript developers, when might AWS CDK beat Terraform?

#### Self-Scoring Rubric

- [ ] Distinguishes infrastructure provisioning (Terraform) from OS/app configuration management (Ansible) cleanly.
- [ ] Compares Terraform against native IaC (CloudFormation/Bicep), Pulumi, and OpenTofu with realistic trade-offs (state, day-0 features, license).
- [ ] Debunks the 'cloud-agnostic single template' myth—explains unified *workflow*, not identical resource schemas.
- [ ] Positions Packer (immutable image baking) accurately alongside Terraform.
- [ ] Explains how Ansible + Terraform can complement each other rather than compete.

<details>
<summary>Model Answer</summary>

**Summary:** Terraform excels at declarative, state-backed provisioning of cloud infrastructure and SaaS APIs across AWS, Azure, GCP, Kubernetes, and GitHub using one consistent workflow. It complements—rather than replaces—Packer (image baking) and Ansible (in-guest configuration), and trades the usually faster native feature support of CloudFormation/Bicep for multi-cloud reach and a rich provider ecosystem.

**Key Talking Points:**

- Terraform vs Ansible: Terraform owns the *infrastructure lifecycle* (VPCs, RDS, IAM, EKS, DNS) using a dependency graph and state file to create, update, and destroy resources. Ansible shines at *configuring software* inside already-running servers or bare metal.
- Terraform vs native IaC: CloudFormation manages state for you, Azure Bicep has no state file (Azure Resource Manager is the source of truth), and both usually get faster native support for new features (the `awscc` provider narrows the gap on AWS), whereas Terraform provides one workflow across AWS, Azure, GCP, Cloudflare, Datadog, and GitHub—though OpenTofu exists if MPL-2.0 open-source licensing matters over HashiCorp's BSL.
- Multi-cloud reality: Terraform is *multi-provider*, not *write once, run anywhere*—an `aws_vpc` is still different from an `azurerm_virtual_network`. You standardize tooling, pipelines, and reviews, not resource blocks.
- Packer + Terraform: bake patched golden images with Packer (or container images with Docker), then deploy/replace compute cleanly with Terraform.
- Pulumi appeals when teams strongly prefer TypeScript/Python/Go with native loops and unit test ecosystems over HCL.

**Sample Spoken Response:**

In plain terms: Terraform builds the AWS pieces like VPC, RDS and IAM; Ansible configures software inside servers. Terraform can also manage Azure, GCP, DNS, monitoring, and GitHub through providers, but it isn't a replacement for every other automation tool. Compared to Ansible, Terraform tracks explicit state and builds a dependency graph to create, modify, and destroy cloud resources declaratively with strong drift visibility. Ansible shines at in-guest OS and app configuration, though with immutable infrastructure we often bake golden images with Packer (or Docker) and let Terraform replace instances cleanly instead of mutating live servers.

Against native tools: CloudFormation keeps state for you inside AWS, and Bicep has no state file at all because Azure Resource Manager is the source of truth. Both usually get faster native support for new services inside their own cloud (on AWS, the `awscc` provider narrows that gap for Terraform), while Terraform gives a single workflow, plan review experience, and provider ecosystem across multi-cloud and SaaS vendors. One important nuance for leadership: Terraform doesn't make infrastructure 'write once, deploy anywhere'—AWS and Azure resources still have different schemas—it unifies the *workflow*. And if open-source licensing policy blocks HashiCorp's BSL license, OpenTofu is an MPL-2.0 fork that is largely compatible but has diverged since 1.6 (for example, it added state encryption), so test before switching.

</details>

---

<a id="s17-rp02"></a>

### s17-rp02: Terraform Mock Interview - Part 2: Workflow, Commands & Providers

- **ID:** `mock-s17-rp02` · **Section:** 17 · **Domain:** Terraform & IaC · **Difficulty:** `core` · **Recommended Time:** 9 min

#### Scenario

A new DevOps engineer ran `terraform apply` directly from her laptop after editing provider versions without committing `.terraform.lock.hcl`, broke staging because a minor provider bump changed defaults, and didn't know how to preview or target a safe fix in CI/CD.

#### Core Questions

1. **Walk through the core Terraform workflow (`init` -> `validate` -> `plan -out` -> `apply`) and what each command actually does behind the scenes.**
   - *Hint:* `init` configures backend/downloads providers/modules; `validate` checks syntax/types offline; `plan` refreshes state + computes DAG diff (save binary plan file); `apply` executes exact saved plan.
2. **What is the role of `.terraform.lock.hcl` and provider version constraints (`~>`, `>=`, exact pin), and why must the lock file be committed to Git?**
   - *Hint:* Lock file pins exact resolved provider versions + checksums across teammates and CI runners, preventing surprise drift on upgrades.
3. **What are the risks of `terraform apply -target=...` and `terraform apply -auto-approve`, and how do you safely replace a single unhealthy resource instead?**
   - *Hint:* `-target` leaves partial/inconsistent state and should be emergency-only. Use `-replace="addr"` (modern replacement for deprecated `taint`) so replacement shows up cleanly in `plan`.

#### Follow-Up Questions

- What happens if you pass a saved plan file (`terraform plan -out=tfplan`) to `terraform apply tfplan` in CI/CD versus re-running `terraform apply` without a plan file?
- What does `terraform init -upgrade` do, and when is the only right time to run it?

#### Self-Scoring Rubric

- [ ] Accurately traces `init`, `fmt`, `validate`, `plan -out`, `apply`, and `destroy` with exact responsibilities.
- [ ] Explains `.terraform.lock.hcl` checksum/version pinning and pessimistic constraint operator (`~>`).
- [ ] Prefers saved binary plans (`plan -out`) in CI/CD to eliminate review-to-apply race drift.
- [ ] Knows `terraform apply -replace=` supersedes legacy `terraform taint` and warns against routine `-target` usage.
- [ ] Mentions `terraform init -upgrade` / multi-platform provider locks (`terraform providers lock`).

<details>
<summary>Model Answer</summary>

**Summary:** A production Terraform workflow runs `init` (backend + pinned providers via `.terraform.lock.hcl`), `fmt`/`validate` (offline checks), `plan -out=tfplan` (persisted reviewed diff), and `apply tfplan` (applies exactly what was reviewed). Treat the lock file like `package-lock.json`, avoid routine `-target`, and use `-replace=` instead of deprecated `taint`.

**Key Talking Points:**

- `terraform init` downloads providers/modules and initializes the backend. `validate` checks syntax/types locally without talking to cloud APIs; `fmt -check` enforces canonical formatting.
- Always save plans in CI (`terraform plan -out=tfplan`) and apply that exact file (`terraform apply tfplan`)—never re-evaluate a fresh plan during apply after PR approval.
- Commit `.terraform.lock.hcl` to Git and use pessimistic constraints like `~> 6.0` in modules/configs so CI and every laptop run the exact same provider binaries and checksums. Upgrade intentionally with `terraform init -upgrade` on a PR.
- Use `terraform apply -replace=aws_instance.web` (replaces deprecated `terraform taint`) to recreate one resource cleanly within a reviewed plan.
- `-target` is strictly an emergency escape hatch—it can skip upstream/downstream changes and leave incomplete state. Also note `plan -out` files can contain sensitive values, so restrict artifact access.

**Sample Spoken Response:**

Our standard Terraform pipeline runs four strict stages: `init`, `fmt`/`validate`, `plan -out=tfplan`, and `apply tfplan`. `init` wires up the remote backend, downloads modules, and resolves provider plugins; `validate` catches HCL syntax and type errors locally without hitting cloud APIs; `plan` refreshes state against real cloud APIs, builds the dependency graph, and writes a binary execution plan. Passing that saved `tfplan` to `apply` guarantees we execute *exactly* what the reviewer approved—not a surprise fresh diff. If someone else changed the state in between, Terraform rejects the saved plan as stale, so you simply re-plan and review again. `terraform destroy` is the reverse of apply: it plans and deletes everything in that state, so it gets its own approval.

The staging outage happened because `.terraform.lock.hcl` wasn't committed. Just like `package-lock.json`, it records exact provider versions and cryptographic checksums so laptops and CI runners behave identically—even when version constraints use `~>`. Whenever we do want a newer provider, someone runs `terraform init -upgrade` on a dedicated PR and checks the plan diff. Because CI runners are Linux and laptops are often Mac or Windows, we also run `terraform providers lock -platform=linux_amd64 -platform=darwin_arm64 -platform=windows_amd64` so the lock file has checksums for every platform. Also keep in mind two hygiene habits: use `-replace="resource.addr"` (replacing the deprecated `taint`) when one resource needs recreating, and reserve `-target` for rare break-glass incidents because it can skip related dependencies.

</details>

---

<a id="s17-rp03"></a>

### s17-rp03: Terraform Mock Interview - Part 3: HCL, Variables & Locals

- **ID:** `mock-s17-rp03` · **Section:** 17 · **Domain:** Terraform & IaC · **Difficulty:** `intermediate` · **Recommended Time:** 10 min

#### Scenario

You're reviewing a sprawling Terraform repo where every resource duplicates complex naming strings, raw `count` loops destroy and recreate production IAM users whenever someone removes the first entry in a list, and database passwords appear in plain text inside `terraform.tfvars`.

#### Core Questions

1. **When should you use `variable` vs `locals` vs `output`, and what is Terraform's variable precedence order?**
   - *Hint:* `variable` = external inputs (interface); `locals` = internal computed expressions/DRY naming; `output` = exported values (CLI/remote state/parent module). Precedence: env `TF_VAR_*` < `terraform.tfvars` < `*.auto.tfvars` < `-var` / `-var-file`.
2. **Why does removing item `0` from a list used with `count` cause unintended destruction/recreation—and why is `for_each` almost always safer for named resources?**
   - *Hint:* `count` indexes by integer position `[0],[1],[2]`, so deleting index 0 shifts every subsequent element and forces recreate/modify; `for_each` keys by stable map/set string `["alice"]`, touching only the deleted key.
3. **How should secrets and input guardrails be handled in HCL (`sensitive = true`, `validation {}`, `dynamic` blocks, `try()`/`coalesce()`)?**
   - *Hint:* Add `validation` blocks on variables for fast feedback; `sensitive = true` only redacts CLI output (still stored in plaintext in `.tfstate`!). Inject secrets at runtime via Secrets Manager/Vault data source or ephemeral values.

#### Follow-Up Questions

- What is the difference between a `list(string)` and a `set(string)` or `map(object(...))` when writing a reusable module interface?
- If you need to migrate an existing production resource from `count` to `for_each` without destroying it, what block lets you do that cleanly in HCL?

#### Self-Scoring Rubric

- [ ] Distinguishes `variable`, `locals`, and `output` clearly and states variable precedence accurately (highest: `-var`/`-var-file`).
- [ ] Explains the `count` index-shift destruction bug vs stable string-keyed `for_each`.
- [ ] Clarifies that `sensitive = true` masks CLI/plan output only—it does NOT encrypt Terraform state.
- [ ] Uses `moved {}` blocks (Terraform 1.1+) to refactor from `count` to `for_each` safely without destroy/recreate.
- [ ] Mentions `validation` blocks, `optional()` object attributes, and avoiding over-clever `dynamic` blocks.

<details>
<summary>Model Answer</summary>

**Summary:** Clean HCL separates caller inputs (`variable` with strong types and `validation`), internal derived values (`locals`), and exports (`output`). Prefer `for_each` over `count` for collections of real resources so deleting one item doesn't shift indices and churn production, use `moved {}` blocks when refactoring addresses, and never confuse `sensitive = true` with actual state encryption.

**Key Talking Points:**

- `variable` = public interface (`*.tfvars`, env `TF_VAR_*`, `-var` highest precedence); `locals` = private DRY expressions/tags/names; `output` = values exposed to callers or remote state.
- `count` keys resources by integer index (`[0]`, `[1]`), so removing the first item shifts all subsequent indices and triggers destructive drift. `for_each` keys by map/set strings so only the removed item changes.
- Use `count` mainly for simple boolean toggles (`var.enable_nat ? 1 : 0`), and `for_each` for named resources like subnets, buckets, and IAM users.
- Migrating `count` -> `for_each` safely: write declarative `moved {}` blocks mapping `[0]` -> `["alice"]` so Terraform updates state in-place with zero downtime.
- `sensitive = true` only hides values from terminal stdout—plaintext values still land inside `.tfstate`! Pull runtime secrets dynamically or rely on encrypted remote backends with tight IAM (and newer `ephemeral` resources/write-only args where supported).

**Sample Spoken Response:**

The IAM destruction bug is the textbook reason to prefer `for_each` over `count` for collections of named resources. With `count`, Terraform addresses instances by array position—`[0]`, `[1]`, `[2]`. Delete element `0` and every other user shifts down by one index, so Terraform tries to rename or recreate everyone. Switching to `for_each` with a map or `toset()` keys instances by stable strings like `["alice"]`, so deleting `alice` touches *only* `alice`. I reserve `count` strictly for simple feature toggles like `count = var.enable_waf ? 1 : 0`. And to migrate those existing prod IAM users without destroying them, I'd add declarative `moved {}` blocks mapping old indices to new keys.

For structure, I treat `variable` blocks as the module's public API with strong types (including `optional()` attributes) and `validation {}` rules, keep repeated naming/tag formulas inside `locals`, and expose key IDs via `output`. Remember variable precedence goes from `TF_VAR_*` env vars up through `terraform.tfvars` and `*.auto.tfvars`, with `-var`/`-var-file` winning. Finally, get passwords out of `tfvars` right away: `sensitive = true` only redacts terminal output—Terraform still stores the value in plaintext inside `.tfstate`. For the helper features: a `dynamic` block generates repeated nested blocks, like security group rules, from a list. `try()` returns a fallback value when an expression would error, such as a missing optional attribute. `coalesce()` returns the first value that isn't null or empty, which is handy for defaults. Just don't over-use dynamic blocks; they make code harder to read, so write the block out when there are only one or two.

</details>

---

<a id="s17-rp04"></a>

### s17-rp04: Terraform Mock Interview - Part 4: Resources, Data Sources & Provisioners

- **ID:** `mock-s17-rp04` · **Section:** 17 · **Domain:** Terraform & IaC · **Difficulty:** `intermediate` · **Recommended Time:** 10 min

#### Scenario

A Terraform config uses `local-exec` and `remote-exec` provisioners to SSH into EC2/VM instances and install Docker + nginx, causing flaky deploys on CI runners with no SSH access. Meanwhile, an existing VPC managed by the networking team needs to be referenced without importing it into your app state.

#### Core Questions

1. **What is the exact difference between a `resource` block and a `data` source block, and how do they define ownership boundaries?**
   - *Hint:* `resource` creates/manages/destroys lifecycle in *this* state; `data` reads existing external objects read-only without owning or deleting them.
2. **Why does HashiCorp explicitly call provisioners (`local-exec`, `remote-exec`, `file`) a 'last resort,' and what should replace them?**
   - *Hint:* Not tracked declaratively in state/plan, break immutability, need SSH/network creds, leave tainted partial resources on failure. Use `user_data`/cloud-init, Packer golden images, containers, or Ansible/SSM.
3. **How do `lifecycle` meta-arguments (`create_before_destroy`, `prevent_destroy`, `ignore_changes`, `precondition`/`postcondition`) protect production infrastructure?**
   - *Hint:* `create_before_destroy` prevents downtime on immutable replacements; `prevent_destroy` blocks accidental DB/bucket deletion; `ignore_changes` handles external autoscaler/tag drift.

#### Follow-Up Questions

- What happens in `terraform plan` if you change an attribute that forces replacement on an RDS database that has `prevent_destroy = true`?
- If you need to adopt a manually created production S3 bucket into Terraform *without* recreating it, how do you do it cleanly?

#### Self-Scoring Rubric

- [ ] Clearly distinguishes `resource` (owned lifecycle) from `data` (read-only lookup of externally managed infra).
- [ ] Explains why provisioners are a last resort (untracked, flaky, network/SSH coupling, tainted failures) and proposes modern replacements (Packer, cloud-init, SSM, containers).
- [ ] Correctly uses `lifecycle` meta-arguments (`create_before_destroy`, `prevent_destroy`, `ignore_changes`, `replace_triggered_by`).
- [ ] Explains `import {}` block (declarative Terraform 1.5+) or `terraform import` for adopting pre-existing resources.
- [ ] Understands implicit vs explicit (`depends_on`) dependency ordering.

<details>
<summary>Model Answer</summary>

**Summary:** Use `resource` blocks only for infrastructure whose full lifecycle this state owns, and `data` sources to read shared infrastructure owned elsewhere (like a platform VPC). Avoid `local-exec`/`remote-exec` provisioners in favor of Packer images, cloud-init, containers, or Ansible/SSM, and apply `lifecycle` rules thoughtfully to protect stateful or externally scaled resources.

**Key Talking Points:**

- `data` sources perform read-only lookups against cloud APIs (e.g., `data "aws_vpc"` or `data "azurerm_virtual_network"`), keeping ownership decoupled from the networking team's state.
- Provisioners are untracked imperative steps: Terraform can't diff them in `plan`, failed provisioners leave resources tainted, and `remote-exec` requires inbound SSH + creds. Replace with baked images (Packer), `user_data`/cloud-init, SSM Run Command, or Ansible.
- `lifecycle` rules: `create_before_destroy` for zero-downtime replacement (watch name uniqueness conflicts!), `prevent_destroy` as a guardrail on databases/buckets, and `ignore_changes` for fields mutated by ASGs/HPA/external controllers.
- To adopt an unmanaged existing bucket/VPC, use a declarative `import {}` block (Terraform 1.5+), then `terraform plan -generate-config-out=generated.tf` (or the older `terraform import` command), verify a zero-diff `plan`, and remove the import block if desired.
- Terraform builds dependencies implicitly from references—only add explicit `depends_on` when a hidden runtime dependency isn't visible in attributes.

**Sample Spoken Response:**

For the shared VPC, use a `data` source—never duplicate a `resource` block or import someone else's VPC into your app state. A `resource` means this state creates, updates, and destroys the object; a `data` source is a strictly read-only lookup so ownership boundaries stay crystal clear. If you *do* want to bring a legacy manually created resource under Terraform management without recreating it, use a declarative `import {}` block (Terraform 1.5+) and confirm `terraform plan` shows zero destructive drift.

For the SSH provisioner headaches, HashiCorp itself labels provisioners a last resort for good reason: Terraform can't preview shell commands inside `plan`, they require inbound SSH access from CI runners, and a failure halfway through marks the VM tainted. I'd replace `remote-exec` with Packer-baked golden images (so VMs boot ready with Docker and nginx) or minimal `user_data`/cloud-init—or run Ansible/AWS SSM Run Command if ongoing OS patching is required. Finally, add targeted `lifecycle` blocks: `prevent_destroy = true` on production databases (note it errors *any* plan that attempts destroy/replacement), `create_before_destroy = true` for zero-downtime swaps of things like an ACM certificate attached to a load balancer, and `ignore_changes` for attributes controlled externally like ECS task counts or autoscaler capacity. For extra safety, `precondition` and `postcondition` blocks check assumptions during plan or apply—for example, a postcondition on the AMI data source that `self.architecture == "x86_64"`, so an ARM image fails fast with a clear error. And `replace_triggered_by` forces a resource to be replaced when something it references changes, such as recreating instances when their launch template changes.

</details>

---

<a id="s17-rp05"></a>

### s17-rp05: Terraform Mock Interview - Part 5: State Management

- **ID:** `mock-s17-rp05` · **Section:** 17 · **Domain:** Terraform & IaC · **Difficulty:** `advanced` · **Recommended Time:** 11 min

#### Scenario

Two engineers ran `terraform apply` on the same AWS account simultaneously from their laptops using local `terraform.tfstate` files, corrupting resources and committing secrets accidentally to Git. Design a rock-solid state management architecture and recovery plan.

#### Core Questions

1. **Why does Terraform need a state file at all, and why is local state in Git unacceptable for a team?**
   - *Hint:* Maps HCL addresses to real cloud IDs, caches metadata/dependencies for performance, stores secrets in plaintext. Local state causes race conditions, split-brain overwrites, and secret leaks in Git.
2. **How do you configure encrypted, versioned, locked remote state across AWS, Azure, and GCP?**
   - *Hint:* AWS: S3 (versioning + SSE-KMS + block public access) + native S3 lockfile (`use_lockfile = true`, experimental in 1.10 / GA in 1.11 where `dynamodb_table` was deprecated); Azure: Storage Blob container + lease locking + Entra auth; GCP: GCS bucket (versioning + CMEK) + object precondition/generation-match locking.
3. **How do you handle real-world drift (someone changed a security group in the console) and state isolation across environments (dev/staging/prod) and blast radius?**
   - *Hint:* Run scheduled drift-detection `plan`; re-apply to undo the console change or update the HCL to keep it (`-refresh-only` only records reality into state). Separate state files per environment/component (blast radius) instead of one giant monolith state.

#### Follow-Up Questions

- What is the risk of blindly running `terraform force-unlock <LOCK_ID>`, and when is it safe?
- Compare Terraform Workspaces vs separate directories/state keys for `dev`, `staging`, and `prod`.

#### Self-Scoring Rubric

- [ ] Explains Terraform state's role (mapping, metadata, dependency tracking, plaintext sensitive data warning).
- [ ] Provides accurate remote backend + locking patterns across AWS (S3 with `use_lockfile = true`; DynamoDB locking is deprecated, legacy only), Azure (Blob Storage lease), and GCP (GCS).
- [ ] Mandates encryption at rest, versioning/backups, strict IAM least-privilege, and CI-only apply.
- [ ] Addresses drift detection (`plan -refresh-only`, scheduled CI runs) and state surgery (`state mv`, `state rm`, `moved {}`).
- [ ] Critiques giant monolith state files and explains separate root modules/keys vs CLI Workspaces for prod isolation.

<details>
<summary>Model Answer</summary>

**Summary:** Never store state locally or in Git—it contains plaintext secrets and causes destructive concurrent races. Move to an encrypted, versioned, locked remote backend (S3 with `use_lockfile = true` on AWS (DynamoDB locking is deprecated, legacy only), Blob Storage with native leases on Azure, GCS on GCP), split state by environment and blast radius (network vs data vs app), and run all applies serially through CI/CD.

**Key Talking Points:**

- State maps HCL addresses to real-world cloud IDs, caches dependency/attribute metadata, and contains *plaintext* secrets—requiring encryption at rest (KMS/CMEK), versioning, strict IAM, and zero Git commits.
- Remote backends & locking: AWS S3 (`use_lockfile = true` — experimental in Terraform 1.10, GA in 1.11 where `dynamodb_table` was deprecated); Azure Blob Storage (built-in blob lease locking); GCP Cloud Storage (object precondition/generation-match locking + versioning).
- Blast-radius isolation: split state into small stacks by lifecycle and team—e.g., `networking`, `data`, `eks/platform`, and `app`—per environment (`dev`, `stage`, `prod`). Avoid a single giant state where every plan touches 1,000 resources.
- Workspaces vs directories: CLI workspaces share the same backend/IAM/code easily (fine for ephemeral PR previews), while separate directories/backends give stronger isolation, distinct AWS accounts/RBAC, and lower prod accident risk.
- Drift & recovery: detect drift with scheduled `terraform plan`; restore corrupted state from bucket versioning; never run `force-unlock` unless you confirm *no* apply is currently executing.

**Sample Spoken Response:**

First, pull `.tfstate` out of Git immediately, rotate any credentials that touched state, and migrate to a remote backend with encryption, versioning, and state locking. On AWS that's a private S3 bucket with SSE-KMS, versioning, and native S3 locking (`use_lockfile = true`); DynamoDB locking is deprecated and only for legacy setups. On Azure it's an Azure Storage Account blob container with built-in lease locking and Entra ID RBAC, and on GCP it's a versioned GCS bucket with CMEK.

Second, restrict `apply` strictly to CI/CD with OIDC—no more laptop applies—and isolate state by **both environment and blast radius**. Keep long-lived VPC networking separate from databases and fast-moving application stacks so a bad app plan can never touch core networking. I prefer separate directories/backend keys (and ideally separate cloud accounts/subscriptions) for `dev`, `staging`, and `prod` rather than relying solely on CLI workspaces, because workspaces share backend permissions and invite 'wrong workspace' mistakes. For ongoing drift like console edits, run scheduled read-only `terraform plan` jobs and resolve it one of two ways: re-apply to undo the console change, or update the HCL in a PR to keep it. `-refresh-only` only records reality into state; it doesn't fix the drift by itself—and only ever use `force-unlock` after verifying 100% that no CI job or engineer is mid-apply.

</details>

---

<a id="s17-rp06"></a>

### s17-rp06: Terraform Mock Interview - Part 6: Project Structure, Modules & Best Practices

- **ID:** `mock-s17-rp06` · **Section:** 17 · **Domain:** Terraform & IaC · **Difficulty:** `advanced` · **Recommended Time:** 11 min

#### Scenario

A fast-growing company has 40 engineers sharing one gigantic `main.tf` with 4,500 lines and calling unpinned GitHub `main` branches for internal modules. Changes take 12 minutes to plan, one typo can break prod and dev, and every PR triggers anxious Slack messages. Redesign their Terraform repo structure and governance.

#### Core Questions

1. **How do you distinguish a **root module** from a **child/reusable module**, and when should you *not* wrap a single resource in a custom module?**
   - *Hint:* Root module = deployable state unit (`envs/prod/network`); child module = reusable cohesive pattern (`vpc`, `eks-app-service`). Avoid 1-to-1 thin wrapper modules that add abstraction with zero policy/value.
2. **Walk through a clean repository layout, module versioning strategy, and whether/when Terragrunt or HCP Terraform/Spacelift helps.**
   - *Hint:* `modules/` (versioned via immutable Git tags `?ref=v2.3.1` or private registry) + `envs/{dev,stage,prod}/{network,data,app}`. Never point prod at branch `main`.
3. **What automated quality, security, and policy checks belong in a Terraform PR CI/CD pipeline before `apply`?**
   - *Hint:* `terraform fmt -check`, `validate`, TFLint, Checkov / `trivy config` IaC scan, OPA/Sentinel policy-as-code, Infracost estimate, `terraform plan` posted to PR, manual approval gate for prod.

#### Follow-Up Questions

- What are the trade-offs of keeping all environments in a single monorepo vs separate repos per team/stack?
- If you update a widely shared `vpc` module with a breaking variable rename, how do you roll it out safely across 15 consumer stacks?

#### Self-Scoring Rubric

- [ ] Distinguishes root modules (state boundaries) from versioned reusable child modules thoughtfully.
- [ ] Warns against over-fragmented 1:1 thin wrapper modules and against unpinned `?ref=main` module sources.
- [ ] Proposes a clear layered directory structure (`envs/` + small component stacks) to keep blast radius and plan times small.
- [ ] Builds a comprehensive Terraform CI/CD pipeline (fmt, validate, tflint, Checkov/Trivy, policy-as-code, Infracost, PR plan comments, approval gates).
- [ ] Addresses safe breaking module upgrades via SemVer tags and phased consumer bumps.

<details>
<summary>Model Answer</summary>

**Summary:** Break the 4,500-line monolith into small root-module stacks grouped by lifecycle and environment (`envs/{dev,stage,prod}/{network,data,platform,app}`), consume cohesive child modules pinned to immutable SemVer Git tags (`?ref=v1.4.0`), and enforce automated PR guardrails (`fmt`, `validate`, `tflint`, security/policy scans, cost estimates, and reviewed saved plans).

**Key Talking Points:**

- Root modules define state/apply boundaries (e.g., `envs/prod/networking`); child modules encapsulate opinionated, repeatable patterns (multiple cohesive resources + org defaults). Don't build useless 1:1 wrappers around a single S3 bucket resource unless enforcing mandatory compliance controls.
- Always pin module sources to immutable SemVer Git tags (`git::https://...?ref=v2.1.0`) or a private module registry—never branch heads like `main`.
- Layering cuts plan time from 12 minutes to seconds and limits blast radius; pass cross-stack values via `data` sources or read-only `terraform_remote_state` outputs (or Terragrunt `dependency` blocks).
- CI/CD checks on every PR: `terraform fmt -check`, `validate`, `tflint`, security scanning (Trivy/Checkov), policy-as-code (OPA/Conftest/Sentinel), optional Infracost diff, `plan` posted right onto the PR, and gated `apply` on merge of a fresh saved plan (re-plan on merge, because a PR plan can be stale if `main` moved).
- Roll out breaking module changes with SemVer major bumps (`v2.0.0` + `moved {}` guidance), upgrading `dev` -> `stage` -> canary `prod` stack one PR at a time.

**Sample Spoken Response:**

A 4,500-line `main.tf` mixes slow-changing foundations with fast-changing apps, so every typo threatens the world. I'd split it into **small root-module stacks** organized by environment and change cadence—something like `envs/dev|stage|prod/` with separate folders for `network`, `data`, `platform`, and `app`—each with its own remote state key. That drops plan times dramatically and keeps blast radius tiny. Cross-stack links happen strictly via `data` sources or narrow `output` contracts.

For reuse, I extract cohesive **child modules** that encode real company standards (like a compliant private bucket or hardened EKS workload), avoiding silly 1:1 wrappers that just pass through 40 variables unchanged. Every consumer pins modules to immutable SemVer Git tags (`?ref=v2.1.0`) or a private registry—never `?ref=main`—so a module update never silently mutates production. Terragrunt helps when many stacks repeat the same backend and provider config, because it keeps that DRY. HCP Terraform or Spacelift help when you need a managed run queue, policy checks, and role-based access over who can apply where. On PRs, CI runs `fmt -check`, `validate`, `tflint`, Checkov or Trivy IaC scanning, OPA policy checks, optional Infracost diffs, and posts the `terraform plan` directly as a PR comment. On merge, CI re-runs the plan against the updated `main` and a gated `apply` runs exactly that saved plan in `prod`, because a plan saved before merge can be stale if `main` moved (the alternative is an Atlantis-style flow that applies before merging). Breaking module changes ship as major versions and roll out gradually from `dev` to `prod` rather than big-bang Friday migrations.

</details>

---

<a id="git-rounds"></a>

## Git & GitHub (5 Rounds)

**Jump to round:**

- [`s18-rp01` — Git & GitHub Mock Interview - Part 1: Version Control Foundations](#s18-rp01) *(core, 8 min)*
- [`s18-rp02` — Git & GitHub Mock Interview - Part 2: Git Internals & the File Lifecycle](#s18-rp02) *(intermediate, 10 min)*
- [`s18-rp03` — Git & GitHub Mock Interview - Part 3: GitHub & Remote Repositories](#s18-rp03) *(core, 9 min)*
- [`s18-rp04` — Git & GitHub Mock Interview - Part 4: Branching & Merging](#s18-rp04) *(intermediate, 10 min)*
- [`s18-rp05` — Git & GitHub Mock Interview - Part 5: Branching Strategies & Team Workflow](#s18-rp05) *(intermediate, 10 min)*

<a id="s18-rp01"></a>

### s18-rp01: Git & GitHub Mock Interview - Part 1: Version Control Foundations

- **ID:** `mock-s18-rp01` · **Section:** 18 · **Domain:** Git & GitHub · **Difficulty:** `core` · **Recommended Time:** 8 min

#### Scenario

You're helping modernize a small platform team moving Terraform configs and shell scripts off a shared network drive (`infra_final_v2_REAL.tf`) and an aging centralized SVN server into Git. Explain why distributed version control changes how teams collaborate and recover.

#### Core Questions

1. **What are the concrete advantages of Distributed Version Control (Git) over Centralized Version Control (SVN) in daily engineering work?**
   - *Hint:* Full local history/offline commits & diffs, instant cheap branching, no single point of failure, cryptographic SHA integrity, flexible workflows.
2. **What concrete problems do teams hit when they version-control infrastructure code or apps via shared folders or manual zips instead of Git?**
   - *Hint:* No audit trail (who/why/when), silent overwrites, zero atomic rollbacks, no code review gates, drift between environments.
3. **What kinds of files should *never* be committed directly into a normal Git repository, and where do they belong instead?**
   - *Hint:* Secrets/API keys/`.tfstate`, huge binaries/build artifacts/node_modules; use secret managers, artifact registries, remote backends, or Git LFS.

#### Follow-Up Questions

- If a centralized remote server like GitHub goes down for 4 hours, what can developers still do in Git—and what is blocked?
- If someone accidentally committed a 500 MB database dump or an AWS secret key and deleted it in the next commit, is the problem solved?

#### Self-Scoring Rubric

- [ ] Contrasts DVCS (Git) vs CVCS (SVN) clearly (local full history, offline ops, cheap branching, no single point of failure).
- [ ] Connects Git to DevOps foundations: auditability, PR review, atomic rollbacks, CI/CD triggers, single source of truth.
- [ ] Names files that must stay out of Git (secrets, `.tfstate`, large binaries, generated deps) and appropriate alternatives.
- [ ] Understands that Git keeps deleted commits in history until rewritten—and leaked secrets must be rotated immediately.

<details>
<summary>Model Answer</summary>

**Summary:** Distributed version control (Git) gives every engineer a complete, cryptographically verified copy of project history locally—enabling offline work, instant lightweight branching, resilient backups, and clean peer review. Combined with strict rules against committing secrets, state files, or large binaries, Git becomes the audit-ready single source of truth for both app and infrastructure code.

**Key Talking Points:**

- Git (DVCS) vs SVN (CVCS): local commits/diffs/history work offline, branches are cheap pointers rather than directory copies, and any clone is a full backup if the central host fails.
- Without Git, teams lose atomic commits, blame/audit trails (`who/what/why`), clean rollbacks, concurrent conflict detection, and automated CI/CD gates.
- Keep out of Git: secrets/private keys (use Vault/Secrets Manager), Terraform `.tfstate` (remote backend), build outputs/`node_modules`, and large binaries (artifact registry or Git LFS).
- Deleting a secret or large file in a new commit leaves it permanently in earlier history blobs; secrets must be rotated *first*, then purged via history rewrite (`git filter-repo`) if needed.

**Sample Spoken Response:**

Moving off shared folders solves the obvious disasters first: you stop getting silent overwrites, mystery `final_v2_REAL.tf` copies, and zero rollback capability. Every change becomes an atomic commit tied to an author, timestamp, and reason, ready for peer review and automated CI checks.

Compared to centralized systems like SVN, Git's distributed model gives every developer the full repository history locally. That means commits, diffs, log searches, and branch creation happen instantaneously offline, and if GitHub has an outage, engineers keep working locally—only pushes, pulls, and PR UI pause until it's back. At the same time, every clone doubles as a full backup. As part of the migration, set a strong `.gitignore` on day one: never commit secrets, `.env` files, Terraform state, build artifacts, or giant binaries—those belong in secret managers, remote state backends, artifact registries, or Git LFS. And if a secret ever slips into a commit, deleting it in a follow-up commit isn't enough because the blob stays in history; rotate the key immediately first, then scrub history if required.

</details>

---

<a id="s18-rp02"></a>

### s18-rp02: Git & GitHub Mock Interview - Part 2: Git Internals & the File Lifecycle

- **ID:** `mock-s18-rp02` · **Section:** 18 · **Domain:** Git & GitHub · **Difficulty:** `intermediate` · **Recommended Time:** 10 min

#### Scenario

A teammate ran `git reset --hard HEAD~3` thinking it only unstaged files, lost half a day of committed work, and doesn't understand how Git tracks changes across the working tree, staging area, and repository. Calm them down, explain Git's mental model, and recover the commits.

#### Core Questions

1. **Walk through Git's three areas (working directory, staging area/index, local repository) and the four file states across the lifecycle.**
   - *Hint:* Untracked, unmodified, modified, staged. Commands move snapshots between Working Tree -> `git add` -> Index -> `git commit` -> Local Repo (`.git/objects`).
2. **How does Git actually store data internally—what are blobs, trees, commits, and `HEAD`?**
   - *Hint:* Content-addressed snapshots (SHA-1/SHA-256), not file diffs! Blobs hold file content, trees map names/modes to blobs/subtrees, commits point to root tree + parent(s) + metadata, `HEAD` points to current branch (or commit when detached).
3. **Compare `git reset --soft`, `--mixed`, and `--hard`, and explain how `git reflog` recovers those 'lost' commits.**
   - *Hint:* `--soft` moves HEAD only (keeps staged); `--mixed` (default) moves HEAD + resets index (keeps working tree); `--hard` wipes index + working tree too. Unreferenced commits remain in reflog (until GC).

#### Follow-Up Questions

- What does 'detached HEAD' mean, and how do you safely save commits made while in detached HEAD?
- If you need to undo a bad commit that has *already been pushed* to shared `main`, why use `git revert` instead of `git reset`?

#### Self-Scoring Rubric

- [ ] Accurately traces the three areas (working directory, staging area/index, repository) and file lifecycle states.
- [ ] Correctly describes Git as a snapshot-based content-addressed DAG (blobs, trees, commits, `HEAD`).
- [ ] Distinguishes `--soft`, `--mixed`, and `--hard` reset behavior precisely.
- [ ] Recovers lost commits using `git reflog` + `git checkout`/`git reset`/`git branch`.
- [ ] Explains `git revert` vs `git reset` on shared pushed branches and detached `HEAD` recovery.

<details>
<summary>Model Answer</summary>

**Summary:** Git is a content-addressed snapshot store backed by three core objects—blobs, trees, and commits—coordinated across the working directory, staging index, and local repository. Because commits are immutable snapshots tracked temporarily by `HEAD`'s reflog even after `git reset --hard`, committed work can almost always be recovered.

**Key Talking Points:**

- Three areas: Working Directory (files on disk) -> `git add` -> Staging Index (draft next commit) -> `git commit` -> Repository (`.git/objects`). File states: untracked, unmodified, modified, staged.
- Internals: Git stores compressed *snapshots*, not diffs. A blob stores raw bytes, a tree stores directory structure/permissions/names, and a commit points to a root tree, parent commit(s), and author/message metadata.
- `git reset` modes: `--soft` moves HEAD (keeps index + working tree), `--mixed` (default) moves HEAD + unstages index (keeps working tree), `--hard` moves HEAD and discards index + working tree changes.
- Recovery: run `git reflog` to find the previous commit SHA before the hard reset, then `git branch recover <sha>` or `git reset --hard <sha>`. Uncommitted working-tree edits aren't in reflog.
- On shared branches, use `git revert <sha>` (creates a new inverse commit preserving history) rather than rewriting shared history with `reset`.

**Sample Spoken Response:**

Good news first: any work that was *committed* is almost certainly still sitting inside `.git/objects`. Run `git reflog`—it logs every commit `HEAD` pointed to recently, even orphaned ones. Grab the SHA from right before the reset and run `git branch recovery <sha>` (or `git reset --hard <sha>`) to bring all three commits right back. If the reset was the last thing you did, the quickest undo is `git reset --hard ORIG_HEAD` (or `HEAD@{1}`). Note that reflog only saves *committed* data; wiped uncommitted edits are the ones that truly hurt.

To make the mental model stick, Git moves files through three spaces: your working directory, the staging index (where you craft clean atomic commits with `git add`), and the local repository. Internally, Git isn't storing patch diffs—Git saves full snapshots, each named by a fingerprint of its contents. Blobs hold file bytes, trees map filenames and modes to blobs and subtrees, and each commit points to a root tree plus parent commit hashes. `HEAD` simply points at your active branch (or directly at a commit SHA when in detached HEAD, where you just create a branch before switching away). Once you see that, `reset` becomes obvious: `--soft` moves only the branch pointer, `--mixed` also resets the staging area to match that commit, so changes become unstaged, and `--hard` overwrites your working directory too. And on shared `main`, always use `git revert` to add a clean undo commit rather than rewriting history everyone else pulled.

</details>

---

<a id="s18-rp03"></a>

### s18-rp03: Git & GitHub Mock Interview - Part 3: GitHub & Remote Repositories

- **ID:** `mock-s18-rp03` · **Section:** 18 · **Domain:** Git & GitHub · **Difficulty:** `core` · **Recommended Time:** 9 min

#### Scenario

Your organization is tightening security and collaboration standards across 40 GitHub repositories after a force-push wiped a release branch and a contractor pushed directly to `main` bypassing CI checks. Walk through remote Git workflows and GitHub governance controls.

#### Core Questions

1. **What is the exact difference between `git fetch`, `git pull`, and `git clone`—and why do experienced engineers often prefer `git fetch` + inspecting before integrating?**
   - *Hint:* `fetch` downloads objects and updates remote-tracking refs (`origin/main`) without touching your working branch; `pull` = `fetch` + `merge` (or `--rebase`).
2. **Which GitHub branch protection / ruleset controls prevent another wiped release branch or bypassed CI check?**
   - *Hint:* Require PRs + minimum approvals + CODEOWNERS, required status checks up-to-date, block force-pushes and deletions, signed commits, enforce for admins.
3. **Compare SSH keys, fine-grained Personal Access Tokens (PATs), and short-lived GitHub Apps/OIDC for authenticating local users and CI/CD pipelines.**
   - *Hint:* SSH/SSO for devs; fine-grained least-privilege expiring PATs instead of classic broad PATs; GitHub Apps / OIDC federation (zero static creds) for automation.

#### Follow-Up Questions

- What is the difference between `git push --force` and `git push --force-with-lease`, and why should `--force-with-lease` always be preferred on feature branches?
- When contributing to an open-source or cross-team repository, how does the fork + upstream remote workflow differ from branching directly in origin?

#### Self-Scoring Rubric

- [ ] Distinguishes `git fetch` from `git pull` accurately (including remote-tracking branches like `origin/main`).
- [ ] Lists concrete GitHub ruleset protections (PR reviews, CODEOWNERS, required status checks, no force-push, no delete, signed commits).
- [ ] Recommends least-privilege auth (SSH/SSO for humans, GitHub Apps/OIDC over long-lived classic PATs for CI).
- [ ] Explains `--force-with-lease` safety check over blind `--force`.
- [ ] Clarifies fork + `upstream` remote workflow vs single-repo shared branches.

<details>
<summary>Model Answer</summary>

**Summary:** Safe remote collaboration starts with separating read-only updates (`git fetch`) from integration (`merge`/`rebase`), using `--force-with-lease` whenever rewriting a personal feature branch, locking down protected branches with GitHub rulesets (PRs, CODEOWNERS, required CI, no force-push), and retiring long-lived broad PATs in favor of SSH, fine-grained tokens, or GitHub Apps/OIDC.

**Key Talking Points:**

- `git fetch` updates local remote-tracking branches (`origin/main`) safely without touching your working tree or creating merge commits; `git pull` runs `fetch` followed by `merge`, but since Git 2.33.1 a pull on a diverged branch stops until you set `pull.rebase` or `pull.ff` (or pass `--rebase`/`--no-rebase`).
- GitHub rulesets on `main`/`release/*`: block force-pushes and branch deletion, require PRs + N approvals + `CODEOWNERS` for sensitive paths, require green CI status checks, and restrict bypass permissions.
- `--force-with-lease` refuses to overwrite the remote branch if someone else pushed commits you haven't fetched yet—preventing accidental clobbering. Use `git push --force-with-lease --force-if-includes`, because a background fetch (for example by your IDE) can update `origin/<branch>` and defeat a plain lease.
- Authentication hygiene: SSH keys (or SSO-enforced HTTPS) for devs; fine-grained short-lived PATs only as last resort; GitHub Apps or OIDC federation for CI/CD.
- Fork workflow adds an `upstream` remote for read-only syncing while pushing PR branches to your own `origin` fork when you don't have write access.

**Sample Spoken Response:**

First, I lock down `main` and `release/*` immediately with GitHub rulesets: block force-pushes and deletions, require pull requests with at least one or two approvals, add a `CODEOWNERS` file for critical paths like Terraform and auth, require CI checks to pass before merging, require signed commits so every commit on `main` is verified, and turn on branch-up-to-date checks with strict bypass controls so admins don't accidentally bypass them either. On authentication, move devs to SSH keys or SSO-bound HTTPS, replace broad classic PATs with short-lived fine-grained tokens, and run CI automation via GitHub Apps or OIDC so there are no static secrets lying around.

Day to day, I encourage `git fetch` over blind `git pull` because `fetch` safely updates `origin/main` so you can inspect incoming changes (`git log HEAD..origin/main`) before deciding to merge or rebase. Whenever you do have to update a rebased personal feature branch, always use `git push --force-with-lease --force-if-includes`—it checks that nobody else pushed commits you haven't seen yet, whereas raw `--force` silently wipes their work. The extra `--force-if-includes` matters because a background fetch can quietly update the lease and make a plain lease useless. And on open-source or cross-team repos where you don't have write access, fork the repo, push branches to your fork as `origin`, and add the original repo as `upstream` to fetch updates and open PRs back to it.

</details>

---

<a id="s18-rp04"></a>

### s18-rp04: Git & GitHub Mock Interview - Part 4: Branching & Merging

- **ID:** `mock-s18-rp04` · **Section:** 18 · **Domain:** Git & GitHub · **Difficulty:** `intermediate` · **Recommended Time:** 10 min

#### Scenario

Your team is debating whether PRs should use merge commits, squash-and-merge, or rebase—and a developer is stuck halfway through a nasty 14-file rebase conflict after pausing mid-feature for an urgent production hotfix.

#### Core Questions

1. **Compare fast-forward merge, 3-way merge commit, squash merge, and `git rebase`—how does the commit graph look and what trade-off does each carry?**
   - *Hint:* FF moves pointer linearly; 3-way keeps full parallel branch topology; squash collapses PR into one clean commit on main; rebase replays commits for linear history (rewrites SHAs).
2. **What is the Golden Rule of Rebasing, and what breaks if you violate it?**
   - *Hint:* Never rebase commits already pushed to shared branches others base work on—rewritten SHAs force diverging histories and duplicate conflicts.
3. **How do `git stash` and `git cherry-pick` help you pivot cleanly to an urgent production hotfix mid-feature, and how do you safely bail out of a bad merge/rebase?**
   - *Hint:* `git stash push -u` (or WIP commit / `git worktree`), apply single hotfix commit with `cherry-pick -x`, and recover via `git merge --abort` / `git rebase --abort`.

#### Follow-Up Questions

- What does `git rebase -i` let you clean up before opening a PR?
- If you use squash-and-merge on a PR, why should you delete the feature branch immediately rather than keep committing to it and merging again?

#### Self-Scoring Rubric

- [ ] Clearly compares fast-forward, 3-way merge, squash merge, and rebase in terms of history readability and SHA immutability.
- [ ] States and explains the Golden Rule of Rebasing accurately.
- [ ] Demonstrates practical conflict resolution and clean aborts (`--abort`, rerere).
- [ ] Uses `git stash` / `git worktree` and `git cherry-pick` appropriately for urgent hotfixes.
- [ ] Understands why continuing to reuse a squashed branch creates repeated conflicts.

<details>
<summary>Model Answer</summary>

**Summary:** Fast-forward, 3-way merge, squash, and rebase all integrate changes but optimize for different things: auditability vs linear history vs concise PR commits. Rebase locally to tidy feature branches—never on shared branches—and rely on `git stash` (or `git worktree`), `git cherry-pick`, and `--abort` flags to stay safe under pressure.

**Key Talking Points:**

- Fast-forward moves the branch pointer with no merge commit (only works when base hasn't diverged); 3-way merge creates a merge commit preserving exact parallel branch history.
- Squash-and-merge condenses messy feature commits into one clean commit on `main` (great for bisect/revert), though delete the feature branch afterward so old SHAs don't re-conflict.
- Rebase replays commits onto a new base, changing their SHAs. Golden Rule: never rebase public/shared branches other engineers pull from.
- Interactive rebase (`git rebase -i`) lets you squash fixups, reorder, and reword commits before review.
- Hotfix pivot: `git stash push -u` (including untracked) or spin up a `git worktree`; use `git cherry-pick -x <sha>` to backport a single hotfix commit; bail out safely anytime with `git merge --abort` or `git rebase --abort`.

**Sample Spoken Response:**

Each integration strategy optimizes for a slightly different goal. A fast-forward merge simply slides the target pointer forward when no new commits landed on `main`, while a 3-way merge preserves exact parallel history via a merge commit. Squash-and-merge is my favorite default for PRs onto `main`: every merged PR becomes one atomic commit that's effortless to read, `git bisect`, or `git revert`—just delete the feature branch afterward so nobody keeps building on pre-squash SHAs.

`git rebase` gives you a clean linear history by replaying commits onto the updated base, *but* it rewrites commit SHAs. That leads to the Golden Rule of Rebasing: use `rebase` and `rebase -i` freely on your private feature branch before review, and never rebase a shared branch like `main` or `release` that teammates have based work on. When a developer is stuck halfway through a 14-file rebase during an urgent hotfix, have them run `git rebase --abort` immediately to get back to clean ground—no heroics required. If they want to finish instead, the flow is simple: `git status` shows the conflicted files, fix them, `git add` each one, then `git rebase --continue`. Running `git config rerere.enabled true` makes Git remember how you resolved a conflict and reuse it next time. For the hotfix itself, use `git stash push -u` (or better yet, `git worktree` so the messy branch stays untouched in another folder), patch and merge the fix, and `git cherry-pick -x` that specific commit onto the release branch if needed.

</details>

---

<a id="s18-rp05"></a>

### s18-rp05: Git & GitHub Mock Interview - Part 5: Branching Strategies & Team Workflow

- **ID:** `mock-s18-rp05` · **Section:** 18 · **Domain:** Git & GitHub · **Difficulty:** `intermediate` · **Recommended Time:** 10 min

#### Scenario

A 25-engineer SaaS org keeps slipping sprint releases because long-lived `develop`, `feature/*`, and `release/*` branches sit open for 3 weeks and create brutal 'merge-hell Fridays.' Meanwhile, a regulated payments sub-team still needs formal release tags and occasional patches for older versions. Recommend a pragmatic branching strategy.

#### Core Questions

1. **Compare Gitflow, GitHub Flow, and Trunk-Based Development (TBD)—what problem was each built for, and where does each break down?**
   - *Hint:* Gitflow (scheduled versioned releases, heavy ceremony/drift); GitHub Flow (continuous SaaS deploys, simple PR->main->deploy); TBD (high-velocity CI/CD, tiny short-lived branches + feature flags).
2. **What prerequisites must be in place before a team can safely switch to Trunk-Based Development?**
   - *Hint:* Fast reliable automated test suite/CI, feature flags for incomplete features, small PR discipline (<1 day), automated rollback/canary, expand-contract DB migrations.
3. **How do semantic versioning, release tags, PR size/review conventions, and Conventional Commits support sustainable team delivery?**
   - *Hint:* Immutable tags mark deployed artifacts; Conventional Commits automate changelogs/SemVer bumps; small PRs + templates + SLAs cut review latency and merge conflicts.

#### Follow-Up Questions

- What does the 'branch by abstraction' or feature-flag pattern solve when migrating a major backend component in Trunk-Based Development?
- In the regulated payments team scenario, would you force pure continuous deployment to prod, or adapt Trunk-Based Development with release branches?

#### Self-Scoring Rubric

- [ ] Accurately contrasts Gitflow, GitHub Flow, and Trunk-Based Development with real trade-offs.
- [ ] Identifies concrete TBD enablers (automated tests, feature flags, small PRs, expand-contract migrations, fast CI).
- [ ] Designs a realistic hybrid recommendation for the payments sub-team (trunk + short-lived cut `release/x.y` branches only when needed, cherry-picking fixes from `main`).
- [ ] Connects branching choices to DevOps/DORA metrics (lead time, deployment frequency, change failure rate).
- [ ] Includes workflow hygiene (SemVer tags, Conventional Commits, PR templates, review SLAs).

<details>
<summary>Model Answer</summary>

**Summary:** Gitflow works for multi-version packaged software on slow cadences but drags modern SaaS teams into merge hell. For the 25-engineer SaaS org, I'd move to Trunk-Based Development (or GitHub Flow) backed by strong CI and feature flags—while letting the payments sub-team cut lightweight `release/x.y` branches *from* `main` strictly for compliance sign-off and hotfix patching.

**Key Talking Points:**

- Gitflow: `main`, `develop`, `feature/*`, `release/*`, `hotfix/*`. Strong isolation for scheduled/multi-version software, slow and conflict-prone for continuous delivery.
- GitHub Flow: single `main` always deployable + short-lived PR branches -> CI -> review -> deploy. Great starting point for SaaS teams.
- Trunk-Based Development: commit small changes directly to `main` (or <24h branches) continuously. Eliminates merge hell *only if* paired with strong automated CI, feature flags, expand-contract DB migrations, and rapid rollbacks.
- Regulated variant: 'release from trunk'—keep daily dev on `main`, cut a protected `release/v2.4` branch + an immutable signed SemVer tag only at release freeze, and always fix on `main` first then `cherry-pick` to the release branch.
- Workflow hygiene: small PRs (<400 lines), clear PR template, Conventional Commits for automated SemVer/changelogs, and review turnaround SLAs.

**Sample Spoken Response:**

Three-week feature branches and 'merge-hell Fridays' are classic symptoms of Gitflow being applied to a continuous-delivery SaaS product. Gitflow makes sense when you ship multiple supported versions to customer-installed appliances, where `develop` and long-lived `release/*` branches buy coordination. For a 25-engineer SaaS org, I'd migrate toward **GitHub Flow / Trunk-Based Development**: one always-green `main` branch, tiny short-lived PR branches merged within a day or two, and automated deployments tied to immutable SemVer tags or SHAs.

But you can't flip that switch blindly—TBD fails without guardrails. Before shrinking branches, make sure you have fast trustworthy CI tests, feature flags so incomplete features merge safely dark, expand-contract database migrations, and crisp rollback/canary automation. For the regulated payments sub-team, use **release-from-trunk**: everyone still integrates on `main`, and only when an audited release freezes do you cut a `release/v2.4` branch and tag it. Any hotfix lands on `main` *first* and gets cherry-picked onto `release/v2.4`, so fixes are never forgotten in future releases.

To keep delivery sustainable, tag every release with SemVer (major for breaking changes, minor for features, patch for fixes), use Conventional Commits like `feat:` and `fix:` so tools can generate changelogs and version bumps, and keep PRs small so reviews are fast and conflicts are rare. Then measure the change with the DORA metrics: deployment frequency, lead time for changes, change failure rate, and time to recover from a failed deployment, plus rework rate, which was added in 2024. Track your own trend over time rather than chasing fixed 'elite' numbers.

</details>

---

# 01 — DevOps Fundamentals (Sections 1–2)

> **Syllabus scope:** Section 1 (*Introduction — DevOps & Cloud Interview Guide*) and Section 2 (*DevOps Fundamentals — CI/CD, IaC & Observability*).  
> **Companion resources:** [Quick-Reference Cheat Sheet → DevOps](08-cheatsheets.md#devops) · [Progress Tracker](../PROGRESS.md)

---

## 1. Interview Roadmap & How to Structure Answers

Mid-level DevOps and Cloud interviews test **judgment and trade-offs**, not memorized textbook definitions. For almost every question, aim for a crisp 60–90 second structure:

1. **Direct definition (1 sentence):** Answer the question plainly without buzzword padding.
2. **How it works / core mechanics (2–3 sentences):** Name the concrete artifacts or feedback loops (e.g., pull requests, image digests, reconciliation loops, OpenTelemetry spans).
3. **Trade-off or real-world example (1–2 sentences):** Mention where it breaks down, a pitfall you have avoided, or when a simpler tool wins.

Across this guide you will move from **DevOps culture and lifecycle** → **Docker** → **Kubernetes** → **AWS, Azure & GCP** → **Terraform & IaC** → **Git & GitHub**, culminating in all **51 Role Play mock rounds** in [07-mock-interview-playbook.md](07-mock-interview-playbook.md).

---

## 2. Evolution: Waterfall → Agile → DevOps

Software delivery evolved to shrink **feedback loop latency** and **batch size**:

```mermaid
flowchart LR
  W["Waterfall<br/>(Months between releases;<br/>big-bang handoffs)"] --> A["Agile<br/>(2-week sprints;<br/>dev & business collaborate)"]
  A --> D["DevOps<br/>(Continuous delivery;<br/>dev + ops + security share ownership)"]
```

| Dimension | Waterfall | Agile | DevOps |
|---|---|---|---|
| **Release cadence** | Months / quarters | Weekly / bi-weekly sprints | On-demand / multiple times per day |
| **Batch size** | Huge ("big-bang" release) | Medium (sprint increment) | Small (single PR / commit) |
| **Team boundary** | Separate Analysis, Dev, QA, Ops silos | Cross-functional Dev + QA + PM; Ops still separate | Shared *"you build it, you run it"* ownership |
| **Feedback loop** | Late (after months of coding) | End of sprint demo | Minutes (CI checks, canary metrics, traces) |
| **Primary risk** | Building the wrong thing & painful release nights | "Works in sprint review, breaks in Ops handoff" | Operational complexity if automation/guardrails lag |

**What DevOps actually is:** A combination of **culture** (shared ownership, blameless postmortems, fast learning), **practices** (CI/CD, IaC, immutable artifacts, shift-left security, observability), and **automation** that lets teams ship reliable changes quickly. It is *not* a single tool or simply renaming the sysadmin team.

---

## 3. Continuous Integration, Continuous Delivery & Continuous Deployment

People often collapse "CI/CD" into one phrase. Interviewers like hearing the exact boundary between the three:

```text
Code Commit ──► Build ──► Unit/Lint/SAST Tests ──► Package Immutable Artifact (e.g., OCI Image)
                                │
             ◄──── Continuous Integration (CI) ────►
                                │
                                ▼
              Deploy to Staging ──► Integration / E2E / DAST Tests ──► [Manual Approval Gate] ──► Deploy to Prod
                                │                                              │
             ◄──── Continuous Delivery (ready to ship any time) ───────────────┘
             ◄──── Continuous Deployment (every green build ships to prod automatically) ──────────►
```

| Practice | Triggers on | Ends at | Gate to Production |
|---|---|---|---|
| **Continuous Integration (CI)** | Every push / PR to trunk | Verified, versioned artifact built & tests green | Not deployed yet |
| **Continuous Delivery (CD)** | Green CI build | Artifact proven in staging/pre-prod, always releasable | Human click / release window |
| **Continuous Deployment (CD)** | Green CI build | Live in production automatically | Automated tests, canary/progressive checks, fast rollback |

### Common Deployment Strategies

| Strategy | Traffic Shift | Rollback Speed | Cost / Complexity |
|---|---|---|---|
| **Recreate** | Stop old → start new (downtime) | Slow (redeploy old) | Lowest; okay for internal dev tools |
| **Rolling Update** | Gradual Pod/VM replacement | Medium (roll backward) | Default in K8s; old & new briefly coexist (DB schema must stay backward-compatible) |
| **Blue / Green** | Two full environments; flip router/LB | Instant (flip back) | High (2× compute during cutover) |
| **Canary** | 1–5% → 25% → 100% gated by SLO metrics | Instant (shift weight to 0%) | Medium-high; needs strong telemetry & traffic splitting |

> **Pitfall:** Automated deployment without **backward-compatible database migrations** (expand-and-contract pattern) breaks instant rollbacks. Always make schema changes additive first, deploy code, then drop deprecated columns in a later release.

---

## 4. Infrastructure as Code (IaC)

IaC defines servers, networks, databases, IAM policies, and Kubernetes add-ons in **version-controlled, machine-readable files** instead of manual console clicks ("ClickOps").

### Why IaC Matters
- **Reproducibility:** Spin up identical dev, staging, and prod topologies from the same modules.
- **Peer review & auditability:** Every infra change goes through a Git PR, automated plan/diff, and approval.
- **Drift detection & elimination:** Spot out-of-band console edits and reconcile or prevent them.
- **Disaster recovery:** Rebuild entire regions/environments from code + backups in minutes instead of days.

### Declarative vs Imperative & Provisioning vs Configuration Management

| Category | Approach | Examples | Best Fit |
|---|---|---|---|
| **Declarative provisioning** | Describe *desired end state*; tool computes diff & DAG | Terraform, OpenTofu, CloudFormation, Bicep, Pulumi (stateful), GCP Infrastructure Manager | Cloud VPCs, IAM, managed DBs, EKS/AKS/GKE clusters |
| **Imperative scripts** | Describe *step-by-step commands* | AWS/Azure/GCP CLI, Bash | One-off bootstrap or glue; fragile if re-run |
| **Configuration management** | Configure OS packages, files, services on existing hosts | Ansible (mostly idempotent YAML), Chef, Puppet | Legacy VM patching, mutable fleet config |
| **Image baking** | Pre-build immutable artifacts before deploy | Packer, Dockerfiles | Immutable servers & containers |

Deep dive: [05-terraform-iac.md](05-terraform-iac.md).

---

## 5. Standardization: Containers & Orchestration

"It worked on my machine" happens because dev laptops, test VMs, and prod servers differ in OS libraries, runtimes, environment variables, and networking. **Standardization** eliminates environment drift across two layers:

1. **Packaging & runtime standardization (Containers / OCI):** Bundle app code + exact runtime + system dependencies into an immutable image. The same SHA256 image digest runs locally, in CI, in staging, and in production—only external config (env vars, Secrets, ConfigMaps) changes.
2. **Operational standardization (Kubernetes):** Provide one uniform control-plane API for deployments, health probes, Service DNS, autoscaling, Ingress/Gateway routing, and RBAC across AWS (EKS), Azure (AKS), GCP (GKE), and on-prem clusters.

```text
Without standardization:   Dev (Node 20, macOS) ──► QA (Node 18, Ubuntu) ──► Prod (Node 18, Amazon Linux + hotfixes)
With containers + K8s:     Build OCI Image (sha256:abc) ──► Promote SAME artifact ──► Dev / Staging / Prod clusters
```

> **Pitfall:** Rebuilding a separate Docker image *per environment* (`app:dev`, `app:prod`) defeats artifact promotion. Build once, scan once, sign once, promote by immutable digest.

---

## 6. Observability: Logs, Metrics, Traces & OpenTelemetry

**Monitoring** answers *"Is the system up or down right now?"* (known unknowns via thresholds and dashboards).  
**Observability** lets you ask *new questions about why the system is misbehaving* without shipping new code (unknown unknowns).

| Pillar | What It Captures | Best Question Answered | Typical Overhead / Cost | Examples |
|---|---|---|---|---|
| **Metrics** | Numeric time-series aggregates (counters, gauges, histograms) | *"Is latency or error rate spiking right now?"* | Low (cheap to store & alert on) | Prometheus, CloudWatch Metrics, Azure Monitor, Cloud Monitoring, Datadog |
| **Logs** | Discrete structured (JSON) or text events with timestamps | *"What exact error message and payload caused this failure?"* | Medium–High (volume grows fast) | Loki, OpenSearch/ELK, CloudWatch Logs, Log Analytics, Cloud Logging |
| **Traces** | End-to-end request path across services made of timed **spans** | *"Which downstream hop caused this 2.4s checkout slowdown?"* | Medium (use head/tail sampling) | Tempo, Jaeger, AWS X-Ray, Application Insights, Cloud Trace |

### The Four Golden Signals (SRE)
1. **Latency:** Time to serve a request (track **p50, p95, p99**, and separate success latency from error latency).
2. **Traffic:** Demand on the system (RPS, concurrent connections, queue depth).
3. **Errors:** Rate of failing requests (HTTP 5xx, gRPC errors, or business-level wrong responses).
4. **Saturation:** How "full" the tightest resource is (CPU throttling, memory vs limit, DB connection pool, disk I/O).

### Why OpenTelemetry (OTel) Matters
Historically, switching observability vendors meant ripping out proprietary SDKs in every microservice. **OpenTelemetry** is a CNCF vendor-neutral standard providing:
- Unified SDKs & auto-instrumentation for **traces, metrics, and logs**.
- **W3C Trace Context** propagation headers (`traceparent`) across HTTP/gRPC/messaging.
- An **OTel Collector** pipeline (Receivers → Processors → Exporters) so you can batch, scrub PII, sample, and route telemetry to Prometheus/Loki/Tempo, Datadog, Dynatrace, or cloud-native backends by changing config—not app code.

---

## 7. Can DevOps Be Done Without the Cloud?

**Yes — 100%.** Cloud makes elastic compute and managed services faster to consume, but DevOps is about **workflow, automation, and culture**, not where the servers sit.

An on-premises team can practice full DevOps using:
- **Version control & CI/CD:** Git + self-hosted GitLab/Jenkins/GitHub Actions runners.
- **Standardization:** Docker + self-managed Kubernetes (or OpenShift / Rancher / k3s) on VMware/bare metal.
- **IaC & automation:** Terraform (with vSphere/Proxmox/Libvirt providers), Ansible, Packer.
- **Observability:** Prometheus, Grafana, Loki, Tempo, OpenTelemetry Collector.

**What cloud changes:** It removes hardware lead times (weeks → seconds), converts CapEx into OpEx, shifts undifferentiated heavy lifting (managed DBs, managed K8s control planes, serverless) to the provider, and adds API-driven primitives that supercharge IaC and autoscaling.

---

## 8. Common Pitfalls

- Calling DevOps "a tool" or "a separate team that owns tickets between Dev and Ops."
- Confusing **Continuous Delivery** (manual prod gate) with **Continuous Deployment** (fully automated prod push).
- Rebuilding images per environment instead of promoting one immutable artifact digest.
- Measuring only **average** latency instead of p95/p99 tail latency (averages hide outages affecting 1 in 20 users).
- Logging unstructured plain text without correlation/trace IDs, making incident debugging painful across microservices.

---

## 9. Spoken-Ready Interview Q&A

**Q1: How do you explain DevOps in under 60 seconds?**  
*A:* DevOps breaks down the silo between building software and running it by combining shared ownership with automation. We ship small changes frequently through automated CI/CD pipelines, define environments declaratively with IaC, standardize runtime packaging with containers and orchestration, and instrument services with metrics, logs, and traces so we catch regressions in minutes instead of waiting on users.

**Q2: Monitoring vs Observability — what's the practical difference?**  
*A:* Monitoring tells me *what* is broken using predefined checks—like alerting when checkout 5xx exceeds 1%. Observability tells me *why* it is broken when a novel failure hits—using correlated logs, high-cardinality metrics, and distributed traces via OpenTelemetry so I can isolate a slow DB query or a bad pod without adding new print statements and redeploying.

**Q3: What is the minimum set of metrics you'd put on a new microservice dashboard?**  
*A:* I start with the Four Golden Signals: p95/p99 request latency, traffic (RPS), error rate (5xx and business failures), and saturation (CPU throttling, memory usage vs limit, thread/DB connection pool usage). Plus a quick indicator of dependency latency so I know immediately if the bug is in my service or downstream.

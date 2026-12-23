# 03 — Kubernetes (Sections 7–9)

> **Syllabus scope:** Section 7 (*Kubernetes Core*), Section 8 (*Kubernetes Storage*), and Section 9 (*Kubernetes Advanced — Security, Scheduling, Observability & Ops*).  
> **Companion resources:** [Cheat Sheet → Kubernetes](08-cheatsheets.md#kubernetes) · [Mock Interviews (`s07-rp01..07` & `s15-rp01..14`)](07-mock-interview-playbook.md#kubernetes-rounds) · [Progress Tracker](../PROGRESS.md)

---

## 1. Landscape & Managed Kubernetes Options

Microservices introduce hard distributed-systems problems: placement across hosts, restarting crashed instances, zero-downtime rollouts, service discovery, autoscaling, secret rotation, and multi-tenant isolation. Kubernetes provides a **declarative orchestration platform** with continuous reconciliation loops.

*(What Kubernetes does **not** include natively: CI/CD pipelines, image builds, long-term log/metric storage, managed databases, or application code retries/circuit breakers.)*

**Release cycle:** ~3 minor releases per year (e.g., `1.30`, `1.31`, `1.32`); each minor receives ~14 months of patch support, so plan at least 2–3 cluster upgrades per year.

### Cloud-Managed Kubernetes Comparison

| Feature | AWS (**EKS**) | Azure (**AKS**) | GCP (**GKE**) |
|---|---|---|---|
| **Control plane management** | Managed by AWS (fee per cluster/hr) | Managed by Azure (Free tier or paid Uptime SLA) | Managed by Google (Standard or Autopilot) |
| **Serverless nodes** | EKS Fargate / Auto Mode | AKS Virtual Nodes / Automatic | GKE Autopilot |
| **Node provisioning** | Managed Node Groups / Karpenter | VMSS node pools / Karpenter (NAP) | Node pools / NAP |
| **Workload identity** | IRSA / EKS Pod Identity | Azure Workload Identity | GKE Workload Identity Federation |
| **Local practice options** | `kind`, `minikube`, `k3d`, `k3s` (never run prod on single-node local tools) | Same | Same |

---

## 2. Physical & Logical Architecture

```mermaid
flowchart TB
  subgraph CP["Control Plane (Multi-AZ in HA)"]
    API["kube-apiserver<br/>(front door, authN/Z, admission)"]
    ETCD[("etcd<br/>(desired state KV store)")]
    SCH["kube-scheduler<br/>(binds Pod → Node)"]
    CM["kube-controller-manager<br/>(reconciliation loops)"]
    CCM["cloud-controller-manager<br/>(LBs, routes, disks)"]
    API <--> ETCD
    API <--> SCH
    API <--> CM
    API <--> CCM
  end

  subgraph W1["Worker Node"]
    KL["kubelet<br/>(watches API, runs Pods via CRI)"]
    KP["kube-proxy<br/>(iptables / IPVS rules)"]
    RT["Container Runtime<br/>(containerd / CRI-O)"]
    POD["Pod(s) + CNI IP + CSI Volume"]
    KL --> RT --> POD
  end

  API <--> KL
  API <--> KP
```

- **Key rule:** *Only* `kube-apiserver` talks directly to `etcd`. Every controller, scheduler, `kubelet`, and `kubectl` command communicates through the API server.
- **Logical view of a microservice:** `Ingress / Gateway` → `Service (ClusterIP)` → selects `Pods` (by label) owned by `ReplicaSet` ← managed by `Deployment` → reads `ConfigMap` / `Secret` / `PVC` → runs under a `ServiceAccount` inside a `Namespace`.

### Deployment, ReplicaSet, Pod & Rollout Internals

- **Pod:** Smallest schedulable unit; wraps 1+ tightly coupled containers sharing a **network namespace** (`localhost`, single Pod IP) and shared volumes. Ephemeral!
- **ReplicaSet:** Maintains `N` identical healthy Pods matching a label selector. You rarely edit ReplicaSets directly.
- **Deployment:** Manages ReplicaSets declaratively to enable **rolling updates** (`maxSurge`, `maxUnavailable`), rollout history, and instant rollbacks (`kubectl rollout undo`).

**What happens on image update (`Deployment` v1 → v2)?**
1. API server persists updated `Deployment` spec in `etcd`.
2. Deployment controller sees the Pod template hash changed and creates **ReplicaSet v2** (starts at 0).
3. It scales RS v2 up and RS v1 down gradually per `strategy.rollingUpdate` (`maxSurge` / `maxUnavailable`).
4. Scheduler assigns new Pods → `kubelet` pulls v2 image via CRI → runs `startup`/`readiness` probes.
5. Only when a v2 Pod becomes **Ready** does Service/EndpointSlice route traffic to it and RS v1 scale down further.
6. RS v1 stays at `0` replicas so `kubectl rollout undo` is instant.

---

## 3. Services, Discovery, Ingress & Gateway API

Because Pod IPs change every restart, clients never hard-code Pod IPs. A **Service** gives a set of label-matched Pods a stable **virtual IP (`ClusterIP`)** and **CoreDNS FQDN**:

`<service-name>.<namespace>.svc.cluster.local`

| Service Type | Reachability | How It Works | Typical Use |
|---|---|---|---|
| **`ClusterIP`** *(default)* | Cluster-internal only | Virtual IP + kube-proxy/eBPF load balancing to Ready Pods | Microservice-to-microservice calls |
| **`NodePort`** | External via `<NodeIP>:<30000-32767>` | Opens static port on every node | Dev/bare-metal testing or upstream LB target |
| **`LoadBalancer`** | External public/internal IP | Provisions cloud L4 LB (NLB / Azure LB / Cloud LB) per Service | Single TCP/UDP or gRPC service; costly at scale |
| **`ExternalName`** | Cluster-internal alias | Returns CNAME record pointing to external DNS | Abstracting external DB/SaaS DNS names |
| **Headless (`clusterIP: None`)** | Cluster-internal Pod DNS | Returns individual Pod A records instead of a VIP | `StatefulSets` (Kafka, Cassandra, PostgreSQL replicas) |

### Ingress vs LoadBalancer Service vs Gateway API

- **`LoadBalancer` Service:** Usually **1 cloud LB per Service** (L4 TCP/UDP only — expensive for 40 microservices, no path/host routing or TLS termination centrally).
- **`Ingress`:** One shared L7 HTTP/HTTPS entry point (needs an **Ingress Controller** like NGINX, Traefik, AWS Load Balancer Controller, Azure Application Gateway). Routes by host/path and terminates TLS. Limited cross-namespace/multi-team roles and vendor-specific annotations.
- **`Gateway API` (modern successor):** Role-oriented, expressive L4/L7 routing split across three resources:
  - `GatewayClass` (infra provider defines controller implementation)
  - `Gateway` (cluster/platform ops owns listeners, TLS certs, ports, IPs)
  - `HTTPRoute` / `GRPCRoute` (app teams attach routes, canary weights, header matching, timeouts — **no annotations required**)

---

## 4. Declarative Model, Labels, Selectors & Namespaces

- **Declarative vs Imperative:** Prefer `kubectl apply -f` (checked into Git) over `kubectl run/edit`. Kubernetes continuously reconciles **actual state → desired state**.
- **Labels & Selectors:** Key/value metadata (`app: payments`, `tier: backend`, `version: v2`). Selectors loosely couple Deployments → Pods, Services → Pods, NetworkPolicies → Pods, and PDBs → Pods. *(Annotations are non-identifying metadata for tools, not selection.)*
- **Namespaces:** Virtual isolation boundaries within one cluster for RBAC, ResourceQuotas, LimitRanges, and NetworkPolicies. Namespaces are **not** a hard kernel/network sandbox by themselves—you still need NetworkPolicies + RBAC.

---

## 5. Autoscaling: HPA vs VPA vs Cluster Autoscaler / Karpenter

| Scaler | What It Changes | Signal | Key Gotcha |
|---|---|---|---|
| **HPA** (Horizontal Pod Autoscaler) | **Replica count** (pods out/in) | CPU/memory % (via `metrics-server`) or custom/external metrics (queue depth, RPS via KEDA) | Requires Pod `resources.requests` to calculate utilization % |
| **VPA** (Vertical Pod Autoscaler) | **Pod CPU/RAM requests & limits** | Historical observed usage | Avoid running HPA and VPA both on CPU/memory (they fight each other!); use VPA in *recommendation* mode or with memory-only |
| **Cluster Autoscaler (CA)** | **Node count** in cloud node groups/VMSS/MIG | Unschedulable `Pending` Pods (scale up) & underutilized nodes (scale down) | Slower (~1–3 min); tied to rigid node group instance types |
| **Karpenter** *(modern alternative)* | Launches **right-sized nodes** directly (no rigid ASGs) | Exact CPU/RAM/GPU/topology demands of `Pending` Pods | Fast (~30–60s), strong Spot/bin-packing cost savings (EKS/AKS NAP) |

---

## 6. Storage, StatefulSets, ConfigMaps & Secrets

- **Static provisioning:** Admin manually pre-creates a `PersistentVolume (PV)` pointing to an existing disk; app submits a `PersistentVolumeClaim (PVC)` to bind it.
- **Dynamic provisioning (standard):** Admin defines a `StorageClass` (e.g., `gp3`, `managed-csi`, `premium-rwo` with `reclaimPolicy` & `volumeBindingMode: WaitForFirstConsumer`). App creates a **PVC** → CSI driver auto-provisions the cloud disk and binds a PV on the fly.
- **WaitForFirstConsumer:** Prevents the PV from being provisioned in AZ-a before the scheduler decides to place the Pod in AZ-b!

### Deployment vs StatefulSet (e.g., Kafka, PostgreSQL, Zookeeper)

| Feature | Deployment | StatefulSet |
|---|---|---|
| **Pod identity** | Random hashes (`api-7d9f8-xk2lp`) | Stable ordinals (`kafka-0`, `kafka-1`, `kafka-2`) |
| **Network DNS** | Shared Service VIP | Stable per-Pod FQDN via headless Service (`kafka-0.kafka-hl.ns.svc.cluster.local`) |
| **Storage** | Shared PVC (if any) | Dedicated PVC per ordinal via `volumeClaimTemplates` (survives reschedule) |
| **Ordering** | Parallel start/stop | Ordered startup (`0→1→2`) & reverse teardown (`2→1→0`) |

- **ConfigMap vs Secret:** Both decouple config from images. `ConfigMap` holds non-sensitive key/value pairs or config files. `Secret` holds credentials/TLS certs — **base64-encoded by default, NOT encrypted!** Enable **KMS encryption at rest in etcd** and consider **External Secrets Operator** (pulling from AWS Secrets Manager, Azure Key Vault, or GCP Secret Manager) + strict RBAC.
- **Why config updates aren't immediate:** Values injected as **`env` variables are frozen at container start** (require Pod restart / rolling update). Volume-mounted ConfigMaps/Secrets sync automatically (~60–90s via kubelet) **unless** mounted using `subPath`.

---

## 7. Security: RBAC, NetworkPolicy, PSA/PSS & SecurityContext

- **Authentication vs Authorization:** ServiceAccounts give **Pods** a cluster identity (projected short-lived JWT tokens). **RBAC** binds identities to permissions:
  - `Role` + `RoleBinding` → **namespace-scoped**
  - `ClusterRole` + `ClusterRoleBinding` → **cluster-scoped** (nodes, CRDs, namespaces, or reusable Role template bound per namespace)
- **NetworkPolicy:** By default, **all Pods can talk to all other Pods** across namespaces. A `NetworkPolicy` (enforced by CNI like Cilium/Calico — *not* basic Flannel!) switches matched Pods to allowlist-only. Start with **default-deny ingress** per namespace, then allow explicitly.
- **Pod Security Admission (PSA) & Pod Security Standards (PSS):** Built-in admission controller replacing deprecated PodSecurityPolicies. Set labels on namespaces (`pod-security.kubernetes.io/enforce: restricted`) choosing one of three profiles:
  - `privileged` (unrestricted — system agents only)
  - `baseline` (prevents known privilege escalations)
  - `restricted` (hardened best practice: non-root, drop ALL caps, seccomp `RuntimeDefault`, no privilege escalation)
- **`SecurityContext`:** Pod/container-level hardening (`runAsNonRoot: true`, `readOnlyRootFilesystem: true`, `allowPrivilegeEscalation: false`, `capabilities: { drop: ["ALL"] }`).
- **Ecosystem security tools:** Falco (runtime threat detection), Kyverno / OPA Gatekeeper (policy-as-code), Trivy (image & K8s misconfig scanning), External Secrets Operator, cert-manager.

---

## 8. Scheduling, Disruption & Node Maintenance

| Mechanism | Purpose | Hard vs Soft |
|---|---|---|
| `nodeSelector` | Simple exact label match (`disk: ssd`) | Hard only |
| **Node Affinity** | Expressive rules (`In`, `NotIn`, `Exists`) to attract Pods to nodes | Both `requiredDuringScheduling` (hard) & `preferredDuringScheduling` (soft) |
| **Pod Affinity** | Co-locate Pods together (e.g., cache next to API in same zone) | Hard & soft |
| **Pod Anti-Affinity** | Spread replicas across nodes/AZs for HA | Hard & soft (watch out: hard anti-affinity can leave Pods `Pending`) |
| **Taints & Tolerations** | **Node repels** Pods unless Pod explicitly tolerates the taint (e.g., GPU nodes, control plane) | `NoSchedule`, `PreferNoSchedule`, `NoExecute` (evicts running Pods) |

*(Classic interview distinction: A **toleration** only *allows* a Pod onto a tainted node — it does not *attract* it. Combine Taint/Toleration **with** Node Affinity to dedicate nodes exclusively to one workload.)*

- **Pod Disruption Budget (PDB):** Protects availability during **voluntary disruptions** (node upgrades, drains, scale-downs) by setting `minAvailable` or `maxUnavailable`. Does *not* stop hardware crashes or OOM kills.
- **`kubectl cordon` vs `kubectl drain`:**
  - `cordon <node>`: Marks node `Unschedulable` (stops *new* Pods; existing Pods keep running).
  - `drain <node> --ignore-daemonsets --delete-emptydir-data`: Cordons **and** gracefully evicts existing Pods (respecting PDBs). Run before OS patching or node replacement.

---

## 9. Observability, Probes, DaemonSets & Service Mesh

- **Probes (checked by `kubelet`):**
  - **Startup probe:** Protects slow-starting apps (JVM/legacy) so liveness doesn't kill them while booting.
  - **Readiness probe:** Controls **Service endpoint membership**. Failing readiness removes the Pod from traffic *without* restarting it.
  - **Liveness probe:** Restarts the container when deadlocked/unhealthy. *(Pitfall: never check a shared downstream DB in a liveness probe — a DB blip will cause a cascading restart storm of all API Pods!)*
- **DaemonSet:** Runs exactly one Pod per node (or matching nodes) — ideal for log shippers (Fluent Bit), metrics/OTel agents, CNI plugins, and CSI node drivers.
- **OpenTelemetry in Kubernetes:** Run the **OTel Operator** or **Collector** as a DaemonSet (node logs/metrics) + Deployment gateway (sampling, PII scrubbing, exporting to Tempo/Prometheus/Cloud backends).
- **Service Mesh (Istio, Linkerd, Cilium):** Adds sidecar (or ambient/eBPF) proxies for **automatic mTLS**, fine-grained L7 traffic shifting (canary/shadowing), retries/timeouts/circuit breaking, and golden-signal telemetry without changing app code.

---

## 10. Cluster Interfaces, HA, Operators, Packaging & GitOps

- **CRI (Container Runtime Interface):** Decouples `kubelet` from runtimes (`containerd`, `CRI-O`).
- **CNI (Container Network Interface):** Assigns Pod IPs, cross-node routing, and enforces NetworkPolicies (`Cilium`, `Calico`, VPC CNI).
- **CSI (Container Storage Interface):** Plugs external storage systems (EBS, Azure Disk/Files, Persistent Disk, NFS) into Kubernetes via standardized APIs.
- **Highly Available (HA) Cluster:** 3 or 5 odd-numbered **etcd** members (Raft quorum: tolerates `(N-1)/2` failures), multiple `kube-apiserver` replicas behind a load balancer, spread across 3 Availability Zones, plus automated etcd backups and worker nodes spanning AZs.
- **Controllers vs Operators:** A **Controller** is a built-in reconciliation loop watching core resources (e.g., Deployment controller). An **Operator** packages **Custom Resource Definitions (CRDs)** + a custom controller encoding *domain-specific operational knowledge* (e.g., automated DB backups, failover, shard rebalancing for PostgreSQL/Kafka/Prometheus).

### Helm vs Kustomize vs GitOps (Argo CD)

| Tool | Model | Best Strength | Watch Out For |
|---|---|---|---|
| **Helm** | Package manager + Go templating (`values.yaml`) | Distributing & versioning complex third-party apps (charts, releases, rollbacks) | Complex Go templates become hard to read/debug |
| **Kustomize** | Template-free YAML overlays (`base/` + `overlays/prod/`) | Clean, native `kubectl -k` diffs for internal app environments | Less suited for distributing configurable 3rd-party packages |
| **Argo CD (GitOps)** | In-cluster agent continuously syncing **Git → Cluster** | Drift auto-healing, PR-audited rollbacks, multi-cluster consistency | Needs secret management strategy (Sealed Secrets / External Secrets) |

*(Many teams combine them: **Helm** renders upstream charts or base templates, **Kustomize** applies org patches, and **Argo CD** reconciles the final state continuously.)*

---

## 11. Pod & Storage Troubleshooting Playbook

| Status | Common Causes | First Commands |
|---|---|---|
| **`Pending`** | Insufficient CPU/RAM, unmatched nodeSelector/affinity, taint without toleration, unbound PVC | `kubectl describe pod <pod> -n <ns>` (read `Events`) |
| **`ImagePullBackOff`** | Wrong tag, missing `imagePullSecrets`, private registry IAM error, rate limit | `kubectl describe pod <pod>` (check image URI & pull error) |
| **`CrashLoopBackOff`** | App exception at startup, missing env/Secret, bad entrypoint, failing liveness probe | `kubectl logs <pod> -c <ctr> --previous` |
| **`OOMKilled` (`137`)** | Memory limit too low or memory leak | `kubectl describe pod <pod>` → `Last State` |
| **Pod `Running` but 503** | Readiness probe failing or Service selector labels don't match Pod labels | `kubectl get endpointslices -n <ns>` + `kubectl get svc -o wide` |
| **Live log streaming** | Tail current running container logs *(never combine `-f` with `--previous`!)* | `kubectl logs -f <pod> -c <ctr>` |

> **CLI Accuracy Reminder:** Do **not** run `kubectl logs -f --previous` together—`--previous` reads the terminated container's logs and cannot be followed (`-f`). Use two separate commands:
> ```bash
> kubectl logs <pod> -c <container> --previous   # inspect last crash
> kubectl logs -f <pod> -c <container>           # follow current container
> ```

---

## 12. Quick Links to Kubernetes Mock Interviews

Practice all 21 rounds in [07-mock-interview-playbook.md](07-mock-interview-playbook.md#kubernetes-rounds):

- **Section 7 Core Role Plays:**
  [What Features does K8s provide? (`s07-rp01`)](07-mock-interview-playbook.md#s07-rp01) ·
  [Cloud-managed K8s Options (`s07-rp02`)](07-mock-interview-playbook.md#s07-rp02) ·
  [Physical Architecture (`s07-rp03`)](07-mock-interview-playbook.md#s07-rp03) ·
  [Deployment, ReplicaSet & Pod (`s07-rp04`)](07-mock-interview-playbook.md#s07-rp04) ·
  [Logical View (`s07-rp05`)](07-mock-interview-playbook.md#s07-rp05) ·
  [Why Services? (`s07-rp06`)](07-mock-interview-playbook.md#s07-rp06) ·
  [Service Types (`s07-rp07`)](07-mock-interview-playbook.md#s07-rp07)
- **Section 15 Full Mock Rounds (`s15-rp01..14`):**
  [Part 1: Landscape (`s15-rp01`)](07-mock-interview-playbook.md#s15-rp01) ·
  [Part 2: Architecture & Workloads (`s15-rp02`)](07-mock-interview-playbook.md#s15-rp02) ·
  [Part 3: Services & Discovery (`s15-rp03`)](07-mock-interview-playbook.md#s15-rp03) ·
  [Part 4: Ingress & Gateway API (`s15-rp04`)](07-mock-interview-playbook.md#s15-rp04) ·
  [Part 5: Labels, Namespaces & Declarative (`s15-rp05`)](07-mock-interview-playbook.md#s15-rp05) ·
  [Part 6: Autoscaling (`s15-rp06`)](07-mock-interview-playbook.md#s15-rp06) ·
  [Part 7: Storage (`s15-rp07`)](07-mock-interview-playbook.md#s15-rp07) ·
  [Part 8: Stateful & Config (`s15-rp08`)](07-mock-interview-playbook.md#s15-rp08) ·
  [Part 9: Security & RBAC (`s15-rp09`)](07-mock-interview-playbook.md#s15-rp09) ·
  [Part 10: Scheduling (`s15-rp10`)](07-mock-interview-playbook.md#s15-rp10) ·
  [Part 11: Disruption & Troubleshooting (`s15-rp11`)](07-mock-interview-playbook.md#s15-rp11) ·
  [Part 12: Observability (`s15-rp12`)](07-mock-interview-playbook.md#s15-rp12) ·
  [Part 13: CRI/CNI/CSI, HA & Operators (`s15-rp13`)](07-mock-interview-playbook.md#s15-rp13) ·
  [Part 14: Helm, Kustomize & GitOps (`s15-rp14`)](07-mock-interview-playbook.md#s15-rp14)

---

## 13. Spoken-Ready Interview Q&A

**Q1: Why did my Pod stay stuck in `CrashLoopBackOff` and how do I debug it in 60 seconds?**  
*A:* `CrashLoopBackOff` means the container starts and keeps exiting, so `kubelet` backs off exponentially before restarting it. I run `kubectl describe pod <pod>` first to check `Last State`, exit code (`137` = OOMKilled, `1` = app error), and events, then run `kubectl logs <pod> -c <container> --previous` to read the crash output from the failed run. Once I fix the missing Secret, bad flag, or memory limit, I confirm the rollout recovers.

**Q2: What's the difference between a Readiness probe and a Liveness probe?**  
*A:* Readiness tells Kubernetes whether the Pod should receive traffic—if it fails, the Pod is removed from Service endpoints without restarting it. Liveness tells Kubernetes whether the process is wedged—if it fails, `kubelet` kills and restarts the container. I keep downstream database checks out of liveness probes so a temporary DB outage doesn't trigger cascading Pod restarts.

**Q3: Why would you choose Gateway API over Ingress?**  
*A:* Ingress mixes cluster-infra config and app-level routing into one resource full of controller-specific annotations. Gateway API separates concerns cleanly: platform teams own `GatewayClass` and `Gateway` (listeners, TLS, IPs), while app teams own `HTTPRoute` / `GRPCRoute` with native support for canary traffic weights, header matching, and cross-namespace routing—no proprietary annotations needed.

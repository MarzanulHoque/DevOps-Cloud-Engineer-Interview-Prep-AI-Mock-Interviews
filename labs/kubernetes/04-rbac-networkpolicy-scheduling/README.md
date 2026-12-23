# Lab 04 — RBAC, Default-Deny NetworkPolicy & Scheduling Constraints

Covers **Section 9 (`s09-l03`–`s09-l23`)**: least-privilege RBAC (`ServiceAccount`, `Role`, `RoleBinding`), default-deny `NetworkPolicy` with explicit DNS egress, Pod Security Admission (`PSA`/`PSS` `restricted`), `securityContext` hardening, `nodeAffinity` / `podAntiAffinity` / `tolerations`, and Pod troubleshooting commands.

## Files in This Lab

| File | Purpose |
| --- | --- |
| `rbac-serviceaccount.yaml` | `Namespace` `demo-sec` (with PSS `restricted` labels), `ServiceAccount` `app-reader`, `Role` `pod-reader`, and `RoleBinding` |
| `networkpolicy-default-deny.yaml` | Default-deny ingress & egress `NetworkPolicy`, explicit UDP/TCP `53` DNS egress rule, and `frontend` → `api:8080` rules |
| `scheduling-affinity-taints.yaml` | PSS `restricted`-compliant `Deployment` `api-hardened` with `securityContext`, `nodeAffinity`, `podAntiAffinity`, and `tolerations` |

## Quick Validation, Apply & RBAC Check

```bash
cd labs/kubernetes/04-rbac-networkpolicy-scheduling

# Client-side validation (add --validate=false if no cluster API server is reachable)
kubectl apply --dry-run=client -f .

# Apply manifests to a cluster
kubectl apply -f .

# Verify least-privilege RBAC using impersonation
kubectl auth can-i get pods --as=system:serviceaccount:demo-sec:app-reader -n demo-sec
kubectl auth can-i list pods --as=system:serviceaccount:demo-sec:app-reader -n demo-sec
kubectl auth can-i delete pods --as=system:serviceaccount:demo-sec:app-reader -n demo-sec
kubectl auth can-i get secrets --as=system:serviceaccount:demo-sec:app-reader -n demo-sec
```

## Key Security & Scheduling Concepts

### 1. RBAC Scope Cheat Sheet

- **`Role` + `RoleBinding`:** Namespace-scoped (`pods`, `services`, `configmaps` — core API group `""`).
- **`ClusterRole` + `ClusterRoleBinding`:** Cluster-scoped (`nodes`, `persistentvolumes`, `storageclasses`, or cross-namespace access).
- **Reusable `ClusterRole` pattern:** Bind a `ClusterRole` inside one namespace using a `RoleBinding` to avoid duplicating `Role` definitions.
- **Token hygiene:** Modern Kubernetes injects short-lived projected tokens; set `automountServiceAccountToken: false` on Pods that never call the Kubernetes API.

### 2. NetworkPolicy & the DNS Egress Gotcha

- Default Kubernetes networking allows **all Pod-to-Pod traffic across namespaces**.
- A `NetworkPolicy` is enforced **only if your CNI supports it** (e.g., **Calico**, **Cilium**, AWS VPC CNI Network Policy). **Flannel ignores NetworkPolicies silently.**
- **DNS Gotcha:** Applying `default-deny-all` with `Egress` blocks CoreDNS lookups unless you explicitly allow **UDP and TCP port `53`** to `kube-dns` in `kube-system`.

### 3. PSA / PSS `restricted` & `securityContext`

- **Pod Security Standards (PSS)** define three tiers (`privileged`, `baseline`, `restricted`); **Pod Security Admission (PSA)** enforces them via namespace labels (`enforce`, `audit`, `warn`)—replacing removed `PodSecurityPolicy`.
- `api-hardened` passes `restricted` by setting:
  - `runAsNonRoot: true`, `runAsUser: 10001`, `seccompProfile.type: RuntimeDefault`
  - `allowPrivilegeEscalation: false`, `readOnlyRootFilesystem: true`, `capabilities.drop: ["ALL"]` (paired with an `emptyDir` mount at `/tmp`).

### 4. Taints & Tolerations vs Affinity

| Feature | Direction | Behavior |
| --- | --- | --- |
| **`nodeSelector` / `nodeAffinity`** | **Pod → Node** (attracts) | Schedules Pods onto nodes matching labels (`required...` hard vs `preferred...` soft) |
| **`podAffinity` / `podAntiAffinity`** | **Pod ↔ Pod** (co-locates / spreads) | Places near or away from peer Pods across `topologyKey` (`hostname` or `zone`) |
| **Taints & Tolerations** | **Node → Pod** (repels / permits) | Node repels Pods (`NoSchedule`, `PreferNoSchedule`, `NoExecute`) unless Pod carries a matching toleration |

> **Classic interview trap:** A **toleration permits** a Pod onto a tainted node—it does **not attract** it there. To dedicate a node pool exclusively to one workload, combine **taint + toleration** (keeps others out) with **`nodeAffinity`** (pulls target Pods in).

## Pod Debugging Commands

```bash
# 1. Inspect Pending / ImagePullBackOff / CrashLoopBackOff events
kubectl get pods -n demo-sec -o wide
kubectl describe pod <pod> -n demo-sec
kubectl get events -n demo-sec --sort-by=.lastTimestamp

# 2. Inspect logs from the PREVIOUS crashed container vs streaming LIVE logs.
#    IMPORTANT: Always keep these two commands strictly separate—never combine `-f` with `--previous`.
kubectl logs <pod> -n demo-sec --previous
kubectl logs -f <pod> -n demo-sec

# 3. Attach an ephemeral debug container when distroless/minimal images lack a shell
kubectl debug -it <pod> -n demo-sec --image=busybox --target=api
```

# Lab 02 — Probes, HorizontalPodAutoscaler & PodDisruptionBudget

Covers **Sections 7 & 9 (`s07-l41`–`s07-l44`, `s09-l24`, `s09-l35`)**: container health probes (`startupProbe`, `readinessProbe`, `livenessProbe`), `autoscaling/v2` HPA behavior tuning, autoscaler comparisons (HPA vs VPA vs Cluster Autoscaler / Karpenter), and safe node drains with PDBs.

## Files in This Lab

| File | Purpose |
| --- | --- |
| `deployment-probes.yaml` | `Namespace` `demo-web` + `Deployment` `orders-api` with `startupProbe`, `readinessProbe`, `livenessProbe`, and CPU/memory `requests`/`limits` |
| `hpa.yaml` | `autoscaling/v2` `HorizontalPodAutoscaler` scaling `2`–`10` Pods at `70%` CPU with `scaleDown.stabilizationWindowSeconds: 300` |
| `pdb.yaml` | `policy/v1` `PodDisruptionBudget` enforcing `minAvailable: 2` during voluntary node drains |

## Quick Validation & Apply

```bash
cd labs/kubernetes/02-hpa-and-probes

# Client-side validation (add --validate=false if no cluster API server is reachable)
kubectl apply --dry-run=client -f .

# Apply manifests to a cluster (requires metrics-server for live HPA metrics)
kubectl apply -f .

# Inspect HPA, PDB, and Pod resource usage
kubectl get hpa,pdb -n demo-web
kubectl describe hpa orders-api-hpa -n demo-web
kubectl top pods -n demo-web
```

## Probe Lifecycle & Pitfalls

| Probe | When It Runs | Failure Action | Common Pitfall |
| --- | --- | --- | --- |
| **`startupProbe`** | At container start; gates readiness/liveness until it passes once | Restarts container after `failureThreshold` | Using huge `initialDelaySeconds` on liveness instead of `startupProbe` |
| **`readinessProbe`** | Continuously after startup | Removes Pod from Service `EndpointSlice` (**no restart**) | Missing readiness causes 502/503 traffic hits during boot or overload |
| **`livenessProbe`** | Continuously after startup | **Restarts container** via `kubelet` | Checking external DB/cache health in liveness causes cascading restart storms |

## HPA vs VPA vs Cluster Autoscaler / Karpenter

| Autoscaler | What It Scales | Signal | Dependency | Key Gotcha |
| --- | --- | --- | --- | --- |
| **HPA** | Pod **replica count** (out/in) | Live CPU/memory % or custom/external metrics (RPS, queue depth via KEDA) | `metrics-server` + Pod `resources.requests` | Utilization % divides by `requests`, not `limits`; omit hardcoded `replicas` in GitOps |
| **VPA** | Per-Pod **CPU/memory requests** (up/down) | Historical observed usage percentiles | `metrics-server` + VPA add-on | **Never** point HPA and VPA both at CPU/mem on the same Deployment (use VPA `Off` mode or scale HPA on RPS/queue lag) |
| **Cluster Autoscaler (CA)** | **Worker node count** in fixed ASGs/VMSS/MIGs | Unschedulable `Pending` Pods (up) & underutilized nodes (down) | Cloud IAM + node groups (no `metrics-server` needed) | Slower (~1–3 min) and bound to rigid node-group instance types |
| **Karpenter** | **Right-sized nodes** directly via cloud APIs | Exact `Pending` Pod CPU/RAM/GPU/AZ/Spot needs | NodePool + EC2NodeClass / AKS NAP CRDs | Boots in ~30–60s and consolidates fragmented nodes aggressively |

## `kubectl cordon` / `drain` & PDB Interaction

When patching or upgrading worker nodes:

```bash
# 1. Stop NEW Pods from scheduling on node-1 (existing Pods keep running)
kubectl cordon node-1

# 2. Cordons node-1 AND gracefully evicts existing Pods while honoring PDBs
kubectl drain node-1 --ignore-daemonsets --delete-emptydir-data

# 3. Verify PDB status (ALLOWED DISRUPTIONS must be >= 1 or drain will pause/wait)
kubectl get pdb -n demo-web

# 4. Return node-1 to schedulable capacity after maintenance
kubectl uncordon node-1
```

- **Voluntary vs involuntary:** `PodDisruptionBudget` protects `minAvailable: 2` during `kubectl drain`, cluster upgrades, and Cluster Autoscaler/Karpenter scale-downs. It does **not** stop hardware failures or `OOMKilled` crashes.
- **Drain deadlock trap:** If `orders-api` is at `replicas: 2` with `minAvailable: 2`, `ALLOWED DISRUPTIONS` is `0` until a new node has capacity to schedule a replacement Pod first (or HPA scales `orders-api` above 2). Never set `minAvailable: 100%` or `maxUnavailable: 0`.

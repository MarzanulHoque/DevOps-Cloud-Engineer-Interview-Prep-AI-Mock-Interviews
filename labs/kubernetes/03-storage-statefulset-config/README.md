# Lab 03 — Dynamic StorageClass, StatefulSets & ConfigMaps/Secrets

Covers **Section 8 (`s08-l02`–`s08-l14`)**: static vs dynamic provisioning, `StorageClass` (`WaitForFirstConsumer`), `StatefulSet` per-Pod storage and headless DNS, `ConfigMap`/`Secret` update semantics (including the `subPath` gotcha), and troubleshooting `Pending` PVCs.

## Files in This Lab

| File | Purpose |
| --- | --- |
| `storageclass-pvc.yaml` | `Namespace` `demo-data`, cluster-scoped `StorageClass` (`WaitForFirstConsumer`), and `ReadWriteOnce` `PersistentVolumeClaim` |
| `statefulset-headless.yaml` | Headless `Service` (`clusterIP: None`) + 3-replica `StatefulSet` with `volumeClaimTemplates` and stable Pod FQDNs |
| `configmap-secret.yaml` | `ConfigMap` + `Secret` + `Deployment` comparing `envFrom`, directory `volumeMounts`, and `subPath` update behavior |

## Quick Validation & Apply

```bash
cd labs/kubernetes/03-storage-statefulset-config

# Client-side validation (add --validate=false if no cluster API server is reachable)
kubectl apply --dry-run=client -f .

# Apply manifests (in kind/minikube/Docker Desktop, adjust StorageClass provisioner if needed)
kubectl apply -f .

# Inspect StorageClass, PVCs, StatefulSet, and Pods
kubectl get sc,pvc,sts,pods -n demo-data
```

## Static vs Dynamic Provisioning

| Aspect | Static Provisioning | Dynamic Provisioning (Standard) |
| --- | --- | --- |
| **How it works** | Admin manually creates disk + `PersistentVolume` (`PV`); developer creates matching `PVC` | Developer creates `PVC` referencing a `StorageClass`; CSI driver provisions disk + `PV` automatically |
| **Binding** | Strict 1:1 match (`size >= request`, `accessModes`, `storageClassName`) | On-demand creation sized exactly to `resources.requests.storage` |
| **Topology / Multi-AZ** | Error-prone if pre-created disk lands in the wrong AZ | `volumeBindingMode: WaitForFirstConsumer` waits for scheduler placement before creating the disk in the Pod's AZ |
| **When to use** | Importing pre-existing disks (`reclaimPolicy: Retain`) or legacy on-prem storage without CSI | Cloud EKS/AKS/GKE and self-service CSI environments |

**Access Modes Quick Reference:** `ReadWriteOnce` (`RWO`, single node — EBS/PD/Azure Disk), `ReadOnlyMany` (`ROX`), `ReadWriteMany` (`RWX`, shared multi-node — EFS/Azure Files/Filestore/NFS), `ReadWriteOncePod` (`RWOP`, single Pod).

## StatefulSet Headless DNS

With `serviceName: db-hl` and `clusterIP: None`, each replica receives a deterministic identity, dedicated PVC (`data-demo-db-0`, `data-demo-db-1`, `data-demo-db-2`), and CoreDNS `A` record:

`<pod-name>.<service-name>.<namespace>.svc.cluster.local`

- `demo-db-0.db-hl.demo-data.svc.cluster.local`
- `demo-db-1.db-hl.demo-data.svc.cluster.local`
- `demo-db-2.db-hl.demo-data.svc.cluster.local`

## ConfigMap & Secret Update Semantics (`subPath` Caveat!)

| Injection Method | Secret Storage | Live Update Behavior |
| --- | --- | --- |
| **`env` / `envFrom`** | Container environment | **Never hot-updates** — values are frozen at container startup; run `kubectl rollout restart deploy/config-demo -n demo-data` |
| **Directory `volumeMount`** | In-memory `tmpfs` (for Secrets) | **Updates automatically** (~60–120s kubelet sync + cache TTL) via atomic `..data` symlink swap (app must reload file) |
| **`volumeMount` with `subPath`** | File bind mount | **NEVER updates automatically!** Using `subPath` disables kubelet symlink rotation permanently for that mount; requires Pod restart |

> **Security reminder:** `Secret` data is **base64-encoded, not encrypted**. Enable etcd KMS encryption at rest, lock down RBAC on `secrets`, and prefer **External Secrets Operator** or **Secrets Store CSI Driver** in production.

## Troubleshooting `Pending` PVCs

```bash
kubectl get pv,pvc,sc -n demo-data
kubectl describe pvc <pvc-name> -n demo-data
kubectl describe pod <pod-name> -n demo-data
kubectl get events -n demo-data --sort-by=.lastTimestamp
```

1. **`WaitForFirstConsumer` (expected `Pending`):** A PVC using `WaitForFirstConsumer` stays `Pending` until a Pod references it and is scheduled.
2. **Wrong or missing `StorageClass`:** Check `kubectl get sc` for typos or no default `StorageClass` (`storageclass.kubernetes.io/is-default-class: "true"`).
3. **AZ / node affinity conflict:** Pod scheduled onto a node where an existing `RWO` PV's availability zone doesn't match (`volume node affinity conflict`).
4. **`Multi-Attach error`:** An `RWO` volume is still attached to a dead or terminating node during failover.
5. **Static `Retain` PV stuck in `Released`:** Deleting a `PVC` leaves a `Retain` `PV` in `Released` state (cannot rebind until `spec.claimRef` is cleared carefully).
6. **CSI driver issues:** Inspect CSI controller/node Pod logs in `kube-system` for cloud IAM or quota errors.

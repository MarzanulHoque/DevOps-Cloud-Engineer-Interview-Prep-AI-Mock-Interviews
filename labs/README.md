# Hands-On Interview Labs Index

Practical, runnable labs aligned to the 19-section syllabus of **DevOps & Cloud Engineer Interview Prep**. Every lab reinforces spoken interview concepts with copy-ready manifests, HCL modules, shell scripts, and isolated sandboxes.

> **Safety first:** All Git labs initialize temporary sandboxes in `$env:TEMP` / `/tmp` so they never modify this repository, and no lab contains hardcoded cloud credentials.

---

## Master Lab Directory

| # | Lab Folder | Domain | Summary | Prerequisites | Syllabus Lecture IDs |
| --- | --- | --- | --- | --- | --- |
| 1 | [`docker/01-entrypoint-vs-cmd`](docker/01-entrypoint-vs-cmd/README.md) | Docker | `ENTRYPOINT` vs `CMD` composition and exec-form vs shell-form PID 1 `SIGTERM` shutdown behavior | Docker Engine / Desktop | `s03-l09`, `s03-l11`, `s03-l24` |
| 2 | [`docker/02-multi-stage-nonroot`](docker/02-multi-stage-nonroot/README.md) | Docker | Multi-stage Node build (`npm prune --omit=dev`), `.dockerignore`, non-root `USER`, `HEALTHCHECK`, and Trivy scanning | Docker Engine, optional `trivy` | `s03-l10`, `s03-l14`, `s03-l15`, `s03-l17`, `s05-l03`, `s05-l04`, `s05-l06`, `s05-l10` |
| 3 | [`docker/03-volumes-and-networking`](docker/03-volumes-and-networking/README.md) | Docker | Docker Compose stack with named volumes, `:ro` bind mounts, `.env`, and custom bridge DNS discovery | Docker Compose v2 | `s04-l03`, `s04-l04`, `s04-l05`, `s04-l12`, `s04-l13`, `s04-l14`, `s04-l17`, `s05-l14`, `s05-l15`, `s05-l16` |
| 4 | [`kubernetes/01-deployment-service-ingress`](kubernetes/01-deployment-service-ingress/README.md) | Kubernetes | RollingUpdate `Deployment`, `ClusterIP`/`NodePort` Services, `Ingress`, and Gateway API `HTTPRoute` canary split | `kubectl` (local cluster like kind/minikube for live apply) | `s07-l14`, `s07-l21`, `s07-l24`, `s07-l26`, `s07-l28`, `s07-l36`, `s07-l37`, `s07-l38` |
| 5 | [`kubernetes/02-hpa-and-probes`](kubernetes/02-hpa-and-probes/README.md) | Kubernetes | `startupProbe`/`readinessProbe`/`livenessProbe`, `autoscaling/v2` HPA, and `policy/v1` PodDisruptionBudget | `kubectl`, Metrics Server (for live HPA scaling) | `s07-l39`, `s07-l40`, `s07-l41`, `s09-l24`, `s09-l35` |
| 6 | [`kubernetes/03-storage-statefulset-config`](kubernetes/03-storage-statefulset-config/README.md) | Kubernetes | `WaitForFirstConsumer` `StorageClass`, headless Service + `StatefulSet` `volumeClaimTemplates`, and `ConfigMap`/`Secret` mounts | `kubectl` (CSI storage provisioner for live PVC bind) | `s08-l06`, `s08-l07`, `s08-l08`, `s08-l10`, `s08-l11`, `s08-l12`, `s08-l13`, `s08-l14` |
| 7 | [`kubernetes/04-rbac-networkpolicy-scheduling`](kubernetes/04-rbac-networkpolicy-scheduling/README.md) | Kubernetes | Least-privilege `ServiceAccount`/`Role`, default-deny `NetworkPolicy` + DNS allow, PSA `restricted`, affinity, and tolerations | `kubectl` (Cilium/Calico CNI for live `NetworkPolicy` enforcement) | `s09-l04`, `s09-l05`, `s09-l07`, `s09-l08`, `s09-l11`, `s09-l15`, `s09-l18`, `s09-l22` |
| 8 | [`terraform/01-aws-ec2-basics`](terraform/01-aws-ec2-basics/README.md) | Terraform | Standard modular HCL layout (`versions`, `variables` with validation, `locals`, `data`, `main`, `outputs`) using Amazon Linux 2023 AMI | Terraform `>= 1.11` (AWS credentials only needed for `plan`/`apply`) | `s12-l13`, `s12-l14`, `s12-l15`, `s12-l16`, `s12-l19`, `s12-l20`, `s12-l29`, `s12-l30` |
| 9 | [`terraform/02-remote-backend-s3-lockfile`](terraform/02-remote-backend-s3-lockfile/README.md) | Terraform | Remote state & native locking templates: AWS S3 (`use_lockfile = true`, GA in 1.11), GCS generation-match, AzureRM (`use_azuread_auth = true`) | Terraform `>= 1.11` | `s12-l22`, `s12-l24`, `s12-l25`, `s12-l27`, `s12-l28` |
| 10 | [`terraform/03-reusable-vpc-module`](terraform/03-reusable-vpc-module/README.md) | Terraform | Reusable `modules/network/` (VPC, IGW, multi-AZ public/private subnets, route tables) consumed by `envs/dev/main.tf` | Terraform `>= 1.11` | `s12-l31`, `s12-l32`, `s12-l33`, `s12-l34`, `s12-l35` |
| 11 | [`git/01-branching-merge-rebase-bisect`](git/01-branching-merge-rebase-bisect/README.md) | Git | Self-contained sandbox script executing fast-forward merge, 3-way merge, conflict resolution, `stash`, `cherry-pick`, annotated tags, and `git bisect run` | `git`, PowerShell (`practice-lab.ps1`) or Bash (`practice-lab.sh`) | `s13-l15`, `s13-l16`, `s13-l22`, `s13-l23`, `s13-l24`, `s13-l26` |
| 12 | [`git/02-commit-msg-hook`](git/02-commit-msg-hook/README.md) | Git | Conventional Commits `.githooks/commit-msg` hook configured via `core.hooksPath`, plus `--no-verify` & CI enforcement demo | `git`, POSIX `sh`, PowerShell (`setup.ps1`) or Bash (`setup.sh`) | `s13-l28` |
| 13 | [`cloud/01-multi-cloud-cli-reference`](cloud/01-multi-cloud-cli-reference/README.md) | Cloud | Balanced side-by-side `aws`, `az`, and `gcloud` CLI reference for VMs, EKS/AKS/GKE, Object Storage, VPCs, KMS, and FinOps tags | `bash` (syntax check); `aws`, `az`, `gcloud` CLIs for live accounts | `s10-l08`, `s10-l19`, `s11-l15`, `s11-l21`, `s11-l31` |

---

## Quick Verification Commands by Domain

### Terraform

```bash
# Check canonical HCL formatting across all Terraform labs
terraform fmt -check -recursive labs/terraform

# Validate root modules (downloads AWS provider plugin on first init)
cd labs/terraform/01-aws-ec2-basics && terraform init -backend=false && terraform validate
cd ../03-reusable-vpc-module/envs/dev && terraform init -backend=false && terraform validate
```

### Git

```powershell
# Windows PowerShell (isolated in $env:TEMP)
cd labs/git/01-branching-merge-rebase-bisect && ./practice-lab.ps1
cd ../02-commit-msg-hook && ./setup.ps1
```

```bash
# Linux / macOS / Git Bash (isolated in /tmp)
cd labs/git/01-branching-merge-rebase-bisect && bash practice-lab.sh
cd ../02-commit-msg-hook && bash setup.sh
```

### Multi-Cloud CLI Reference

```bash
cd labs/cloud/01-multi-cloud-cli-reference
bash -n aws-commands.sh && bash -n azure-commands.sh && bash -n gcp-commands.sh
```

---

## Companion Study Resources

- **Study Guides:** [`study-guide/04-cloud-aws-azure-gcp.md`](../study-guide/04-cloud-aws-azure-gcp.md) · [`05-terraform-iac.md`](../study-guide/05-terraform-iac.md) · [`06-git-github.md`](../study-guide/06-git-github.md)
- **Cheat Sheets:** [`study-guide/08-cheatsheets.md`](../study-guide/08-cheatsheets.md)
- **Mock Interview Playbook:** [`study-guide/07-mock-interview-playbook.md`](../study-guide/07-mock-interview-playbook.md)

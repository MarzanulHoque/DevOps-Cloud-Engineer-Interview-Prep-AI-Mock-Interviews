# Lab 01 — Multi-Cloud CLI Reference (AWS / Azure / GCP)

> **Syllabus lectures:** `s10-l08`, `s10-l19`, `s11-l15`, `s11-l21`, `s11-l31`

## Purpose

Balanced side-by-side CLI commands across **AWS (`aws`)**, **Azure (`az`)**, and **Google Cloud (`gcloud`)** for the six core domains tested in mid-level DevOps & Cloud interviews.

## Side-by-Side CLI Comparison

| Domain | AWS (`aws-commands.sh`) | Azure (`azure-commands.sh`) | GCP (`gcp-commands.sh`) |
| --- | --- | --- | --- |
| **Compute / VMs** | `aws ec2 run-instances` · `aws ssm start-session` | `az vm create` · `az network bastion ssh` · `az vm deallocate` | `gcloud compute instances create` · `--tunnel-through-iap` |
| **Managed Kubernetes** | `aws eks update-kubeconfig` | `az aks get-credentials` | `gcloud container clusters get-credentials` |
| **Object Storage** | `aws s3api create-bucket` · `aws s3 sync` · `aws datasync` | `az storage account create` · `az storage blob upload-batch` | `gcloud storage buckets create` · `gcloud storage rsync` |
| **VPC / Subnets / Edge** | `aws ec2 create-vpc` · SG ingress rules · `aws route53` | `az network vnet create` · NSG · `az afd profile create` (Front Door) | `gcloud compute networks create --subnet-mode=custom` · firewall rules |
| **KMS / Encryption** | `aws kms create-key` · `enable-key-rotation` | `az keyvault create --enable-rbac-authorization true` | `gcloud kms keyrings create` · `gcloud kms keys create` |
| **FinOps Tags & Budgets** | `aws ce get-cost-and-usage` · `aws budgets describe-budgets` | `az resource list --tag ...` · `az advisor recommendation list` | `--labels=...` · `gcloud recommender recommendations list` |

## Current Service Notes (Avoiding Retired Services)

- **AWS:** Use **AWS DataSync** (and **Snowball Edge** for offline edge transfers) instead of retired AWS Snowmobile; use **Amazon Aurora DSQL** for serverless active-active distributed SQL.
- **Azure:** Use **Azure File Sync** / **Azure Data Box** instead of retired Azure StorSimple; use **Azure Managed Redis** for enterprise caching and **Azure Front Door** for global L7 CDN + WAF.
- **GCP:** Use **GCP Infrastructure Manager** (`gcloud infra-manager`) instead of retired Cloud Deployment Manager, and **`gcloud storage`** instead of legacy `gsutil`.

## Inspect & Syntax-Check

```bash
cd labs/cloud/01-multi-cloud-cli-reference

# Syntax-check all three shell scripts without executing cloud API calls
bash -n aws-commands.sh
bash -n azure-commands.sh
bash -n gcp-commands.sh
```

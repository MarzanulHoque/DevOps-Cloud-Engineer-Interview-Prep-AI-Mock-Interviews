# Lab 02 — Remote State Backends & Locking (AWS S3 / GCS / Azure)

> **Syllabus lectures:** `s12-l22`, `s12-l24`, `s12-l25`, `s12-l27`, `s12-l28`

## Purpose

Side-by-side reference templates for production remote state backends with native locking and zero static credentials across AWS, Google Cloud, and Azure.

> **Important:** A single Terraform root module can declare **only one** `backend` block. Keep these three `backend-*.tf` files together as reference templates; when provisioning a real stack, copy **one** of them as `backend.tf` inside your environment root directory (for example, `envs/prod/backend.tf`).

## Backend Comparison

| Cloud | File | Locking Mechanism | Auth Best Practice | Key Notes |
| --- | --- | --- | --- | --- |
| **AWS** | `backend-s3.tf` | S3 conditional `.tflock` (`use_lockfile = true`) | GitHub OIDC / IAM Role / AWS SSO | `use_lockfile = true` was **experimental in TF 1.10** and became **GA in TF 1.11** (deprecating `dynamodb_table`) |
| **GCP** | `backend-gcs.tf` | GCS object precondition / generation-match locking | Workload Identity Federation / ADC | Uses `prefix` inside the bucket; no extra lock flag needed |
| **Azure** | `backend-azurerm.tf` | Native Azure Blob lease locking | `use_azuread_auth = true` (Entra ID + RBAC) | Avoids shared storage account access keys (`Storage Blob Data Contributor` role) |

## Common State Workflows

```bash
# 1. Verify formatting across all backend templates
cd labs/terraform/02-remote-backend-s3-lockfile
terraform fmt -check

# 2. Migrate an existing local terraform.tfstate to a newly added remote backend
terraform init -migrate-state

# 3. Reconfigure backend metadata without migrating state
terraform init -reconfigure

# 4. Release a stuck lock ONLY after verifying no CI/engineer apply is running
terraform force-unlock <LOCK_ID>
```

## Security & Interview Checklist

- **Never commit `terraform.tfstate` to Git:** State stores plaintext secret values (even for variables marked `sensitive = true`), lacks locking, and causes destructive overwrites.
- **Always enable versioning + encryption** on the state bucket/container so corrupted or accidentally modified state can be rolled back.
- **Keep blast radius small:** Give each environment and layer (`envs/dev/network`, `envs/prod/app`) its own remote state `key` or `prefix`.

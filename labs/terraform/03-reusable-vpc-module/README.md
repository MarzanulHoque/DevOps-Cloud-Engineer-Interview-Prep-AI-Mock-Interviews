# Lab 03 — Reusable Network Module & Environment Isolation

> **Syllabus lectures:** `s12-l31`, `s12-l32`, `s12-l33`, `s12-l34`, `s12-l35`

## Purpose

Demonstrates production Terraform repository composition using **`modules/` + `envs/`** instead of mixing `dev.tf` / `stage.tf` / `prod.tf` inside a single root directory or relying solely on CLI workspaces for production isolation:

```text
03-reusable-vpc-module/
├── modules/
│   └── network/          # Reusable building block (NO backend or provider block!)
│       ├── main.tf       # VPC, IGW, multi-AZ public/private subnets & route tables
│       ├── variables.tf  # Validated inputs (CIDR checks, min 2 AZs)
│       └── outputs.tf    # Exported VPC/subnet/route-table IDs
└── envs/
    └── dev/              # Environment root module (isolated state + provider)
        └── main.tf       # Composes ../../modules/network with dev CIDRs
```

## Why `envs/` + `modules/` Beats Single-Root Multi-Env Files

- **Small blast radius:** Changing `envs/dev/main.tf` can never accidentally plan or destroy `envs/prod`.
- **Independent version promotion:** In a multi-repo or tagged-module setup, `envs/dev` can test `?ref=v1.4.0` while `envs/prod` stays pinned to `?ref=v1.3.0`.
- **Non-overlapping CIDRs:** `dev` uses `10.10.0.0/16` while `prod` can reuse the exact same module with `10.20.0.0/16` so future VPC peering or Transit Gateway routing never collides.
- **When to use CLI workspaces instead:** Ephemeral PR preview environments with identical topology and shared blast-radius boundaries.

## Run & Verify

```bash
# 1. Check canonical formatting recursively across modules/ and envs/
cd labs/terraform/03-reusable-vpc-module
terraform fmt -check -recursive

# 2. Initialize the dev root module and validate module wiring
cd envs/dev
terraform init -backend=false
terraform validate
```

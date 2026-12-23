# 05 — Terraform & Infrastructure as Code (Section 12)

> **Syllabus scope:** Section 12 (*Terraform & IaC — Positioning, HCL, State Management, Modules & Best Practices*).  
> **Companion resources:** [Cheat Sheet → Terraform](08-cheatsheets.md#terraform) · [Mock Interviews (`s17-rp01..06`)](07-mock-interview-playbook.md#terraform-rounds) · [Progress Tracker](../PROGRESS.md)

---

## 1. Positioning: When to Use Terraform (and When NOT To)

**Terraform** is a declarative, cloud-agnostic **infrastructure provisioning** tool that translates human-readable HCL into API calls across AWS, Azure, GCP, Kubernetes, Datadog, Cloudflare, and hundreds of other providers.

- **Use Terraform for:** VPCs/VNets, subnets, NAT gateways, IAM roles, EKS/AKS/GKE clusters, managed databases, DNS records, SaaS config, and multi-cloud foundations.
- **Do NOT use Terraform for:**
  - OS-level patching, file editing, and service config inside running VMs (use **Ansible** or bake immutable images with **Packer**).
  - Rapid application deploys / Pod manifests changing 20× a day (use **Helm/Kustomize + Argo CD** or CI/CD).
  - Complex imperative business workflows with loops/branching logic.

### Terraform vs Other IaC Tools

| Tool | Style | State Management | Scope | Trade-Off |
|---|---|---|---|---|
| **Terraform / OpenTofu** | Declarative (HCL) | Explicit `.tfstate` (remote backend + lock) | Multi-cloud & SaaS | Huge ecosystem; must manage state carefully |
| **Ansible** | Mostly declarative YAML / procedural tasks | Agentless, no central state file | OS config management & patching | Great for configuring servers; weak at tracking deleted cloud resources |
| **CloudFormation / Bicep / GCP Infra Manager** | Declarative (JSON/YAML/DSL) | Managed natively by cloud provider | Single cloud only | Zero state-bucket setup, day-0 cloud support; vendor-locked |
| **Pulumi** | Declarative via real languages (TS/Python/Go) | State file (Pulumi Cloud or self-managed) | Multi-cloud | Great for software teams; higher risk of clever/hard-to-read infra code |

---

## 2. Core Workflow, Plugin Architecture & Provider Auth

```text
  HCL Files (.tf) ──► terraform init (download provider plugins + configure backend)
                           │
                           ▼
                      terraform validate  /  terraform fmt -check
                           │
                           ▼
                      terraform plan (refresh actual state → diff desired vs known → build DAG)
                           │
                     [ PR Review ]
                           │
                           ▼
                      terraform apply (execute API calls in parallel via provider gRPC plugins)
```

- **Plugin architecture:** Terraform Core handles graph building, state diffing, and lifecycle orchestration. **Providers** are separate Go binaries communicating with Core over **gRPC**, translating CRUD (`Create`, `Read`, `Update`, `Delete`) calls into cloud REST APIs. This lets Terraform support new clouds/SaaS tools without modifying Core.
- **Provider authentication (best → worst):**
  1. **Short-lived OIDC / Workload Identity** in CI/CD (GitHub Actions OIDC → AWS IAM Role / Azure Federated Identity / GCP Workload Identity Federation) — **zero static keys!**
  2. **Instance/Pod IAM role** when running on cloud runners.
  3. **Local SSO / CLI profile** for engineers (`aws sso login`, `az login`, `gcloud auth application-default login`).
  4. *Avoid:* Hard-coding static access keys inside `.tf` files or long-lived CI secrets.

---

## 3. HCL, Variables vs Locals, Data Sources & Provisioners

- **Why HCL?** HashiCorp designed HCL to strike a balance between human readability (unlike verbose JSON) and strict static structure/expressions (unlike whitespace-sensitive YAML or unrestricted general-purpose code).
- **`variable` vs `local`:**
  - `variable`: **External input** parameter (passed via `.tfvars`, CLI `-var`, `TF_VAR_*`, or module call) — like a **function parameter**. Supports `type`, `default`, `validation`, and `sensitive = true`.
  - `local`: **Internal computed value** (derived expression, naming convention, merged tags) — like a **private constant** inside a module to stay DRY.
- **`resource` vs `data` source:**
  - `resource`: **Creates, updates, and destroys** an object Terraform owns.
  - `data`: **Read-only lookup** of an existing object managed elsewhere (e.g., latest Ubuntu AMI, pre-existing VPC, secret metadata). Terraform never modifies or destroys a data source!
- **Provisioners (`local-exec`, `remote-exec`, `file`):** HashiCorp explicitly marks them a **last resort** — they break Terraform's declarative diffing, aren't tracked cleanly in state, require SSH/credentials, and fail partially. Prefer **`cloud-init` / `user_data`**, **Packer** golden images, or **Ansible**.

### Practical HCL Example (Native S3 Locking: Experimental in `1.10`, GA in `>= 1.11`)

```hcl
terraform {
  required_version = ">= 1.11"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  # Native S3 lockfile (experimental in Terraform 1.10, GA in 1.11; deprecates dynamodb_table)
  backend "s3" {
    bucket       = "my-org-tf-state-prod"
    key          = "app/terraform.tfstate"
    region       = "us-east-1"
    encrypt      = true
    use_lockfile = true
  }
}

variable "env" {
  type = string
  validation {
    condition     = contains(["dev", "staging", "prod"], var.env)
    error_message = "env must be dev, staging, or prod."
  }
}

locals {
  name_prefix = "orders-${var.env}"
  common_tags = {
    Environment = var.env
    ManagedBy   = "terraform"
  }
}

data "aws_ami" "al2023" {
  most_recent = true
  owners      = ["amazon"]
  filter {
    name   = "name"
    values = ["al2023-ami-*-x86_64"]
  }
}

resource "aws_instance" "web" {
  ami           = data.aws_ami.al2023.id
  instance_type = var.env == "prod" ? "t3.medium" : "t3.micro"
  tags          = merge(local.common_tags, { Name = "${local.name_prefix}-web" })
}
```

> **Version Accuracy Note:** Native S3 state locking via `use_lockfile = true` was introduced as **experimental in Terraform 1.10** and became **GA in Terraform 1.11** (where `dynamodb_table` was deprecated). On Terraform `< 1.10`, use a separate DynamoDB table (`dynamodb_table`) for locking. Pin `required_version = ">= 1.11"` for production GA native S3 locking.

---

## 4. State Management: Desired, Known & Actual State

Terraform state (`terraform.tfstate`) maps HCL resource addresses (e.g., `aws_instance.web`) to real cloud IDs (`i-0abc123`), stores attributes for dependency ordering, and caches metadata to speed up plans.

| State Concept | Where It Lives | Meaning |
|---|---|---|
| **Desired state** | Your `.tf` / `.tfvars` files | What you *want* to exist |
| **Known state** | `terraform.tfstate` | What Terraform *believes* it created on the last apply |
| **Actual state** | Live cloud provider APIs | What *actually* exists right now (fetched during refresh) |

When someone clicks in the cloud console (out-of-band edit), **actual ≠ known** (**drift**). On the next `terraform plan`, Terraform detects the drift and plans changes to restore desired state.

### Remote Backends, Locking & Migration
- **Never commit `terraform.tfstate` to Git!** It often contains **plaintext secrets** (DB passwords, keys, tokens) and causes team merge conflicts.
- **Remote backends:**
  - **AWS:** S3 (`encrypt = true`, versioning enabled, `use_lockfile = true` — experimental in 1.10, GA in 1.11)
  - **Azure:** Azure Blob Storage (native blob lease locking + soft delete/versioning)
  - **GCP:** Cloud Storage bucket (native object generation locking + versioning)
  - **Managed:** HCP Terraform (Terraform Cloud/Enterprise)
- **Migrating local state → remote backend:**
  1. Add the `backend` block to your `.tf` config.
  2. Run `terraform init -migrate-state` and confirm copying existing local state.
  3. Verify with `terraform plan` (expect `No changes`) and delete the leftover local `terraform.tfstate` backup securely once verified.
- **Classic state scenarios:**
  - *Existing resource created manually?* → Use declarative `import {}` block (or `terraform import`).
  - *Refactored module/renamed resource?* → Use `moved {}` block (avoids destroy+recreate!).
  - *Need to stop managing a resource without deleting it?* → `removed { lifecycle { destroy = false } }` or `terraform state rm`.
  - *State lock stuck after crashed CI job?* → Confirm no run is active, then `terraform force-unlock <LOCK_ID>`.
- **`terraform_remote_state` data source:** Reads another root module's exported `outputs` directly from its backend (e.g., app stack reading `vpc_id` from network stack). *Trade-off:* It grants read access to the *entire* upstream state file (potential secret exposure). For tighter blast radius, prefer **SSM Parameter Store / Key Vault / Secret Manager / explicit cloud data sources**.

---

## 5. Project Structure, Modules, Workspaces & Enterprise

### Recommended Layout (Directory-per-Environment / Small Blast Radius)

```text
infra/
├── modules/                      # Reusable, versioned building blocks (NO backend block!)
│   ├── vpc/
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   ├── outputs.tf
│   │   └── README.md
│   └── app-cluster/
└── envs/                         # Separate root modules = isolated state per env
    ├── dev/
    │   ├── backend.tf
    │   ├── main.tf
    │   └── terraform.tfvars
    └── prod/
        ├── backend.tf
        ├── main.tf
        └── terraform.tfvars
```

- **Root module vs Child module:** Root modules hold `backend` and `provider` blocks and execute `plan/apply`. Child modules encapsulate reusable patterns (tagged VPC, hardened S3 bucket) without hard-coding providers or backends. Pin module versions (`?ref=v1.3.0`) so a change in `dev` doesn't unexpectedly break `prod`.
- **Workspaces:** Allow multiple state files sharing *one* directory (`terraform workspace new staging` → `select staging` → `apply`).
  - *Good for:* Ephemeral PR preview environments with identical topology.
  - *Pitfall for `dev`/`staging`/`prod`:* Shared code makes it easy to accidentally run `apply` in the wrong workspace or let a `dev` change leak straight into `prod`. Separate directories/state files (or HCP Terraform workspaces) are safer for prod isolation.
- **Terraform Enterprise / HCP Terraform:** Adds remote execution, RBAC/SSO, private module registry, Sentinel/OPA policy-as-code gates, drift detection, and cost estimation for larger orgs.

---

## 6. Best Practices & Immutable Servers

- **Pin versions:** Lock `required_version`, provider constraints (`~> 5.0`), module Git tags, and commit `.terraform.lock.hcl`.
- **Keep state small:** Split by lifecycle & blast radius (`network/`, `data/`, `app/`) so an app tweak never risks recalculating production VPC routes.
- **Run CI checks on every PR:** `terraform fmt -check`, `terraform validate`, `tflint`, security scanning (`checkov` / `trivy config`), and post `terraform plan` output for human review before merge.
- **Never hard-code secrets** — pull from cloud secret managers via `data` sources or inject at runtime; treat state as a **sensitive secret artifact**.
- **Immutable servers:** Instead of SSHing into live VMs to patch packages (causing snowflake drift), bake a new versioned AMI/image with Packer (or new container image), roll out new instances via ASG/MIG/K8s, verify health, and destroy the old ones.

---

## 7. Quick Links to Terraform Mock Interviews

Practice all 6 rounds in [07-mock-interview-playbook.md](07-mock-interview-playbook.md#terraform-rounds):

- [Part 1: Positioning & Tool Comparison (`s17-rp01`)](07-mock-interview-playbook.md#s17-rp01)
- [Part 2: Workflow, Commands & Providers (`s17-rp02`)](07-mock-interview-playbook.md#s17-rp02)
- [Part 3: HCL, Variables & Locals (`s17-rp03`)](07-mock-interview-playbook.md#s17-rp03)
- [Part 4: Resources, Data Sources & Provisioners (`s17-rp04`)](07-mock-interview-playbook.md#s17-rp04)
- [Part 5: State Management (`s17-rp05`)](07-mock-interview-playbook.md#s17-rp05)
- [Part 6: Project Structure, Modules & Best Practices (`s17-rp06`)](07-mock-interview-playbook.md#s17-rp06)

---

## 8. Spoken-Ready Interview Q&A

**Q1: Someone renamed a Terraform module and `terraform plan` wants to destroy and recreate a production database. What do you do?**  
*A:* I stop immediately and **never** run `apply`. Renaming a resource address makes Terraform think the old one was deleted and a brand-new one was requested. I add a declarative `moved { from = ... to = ... }` block so Terraform re-maps the existing cloud DB inside state in place, re-run `plan`, and confirm it shows zero destroy/recreate actions.

**Q2: How do you handle `dev`, `staging`, and `prod` safely in Terraform?**  
*A:* I reuse versioned child modules across environments, but keep separate root directories and remote state files per environment (and per layer like `network` vs `app`). That keeps blast radius small, lets me promote a pinned module tag from `dev` → `staging` → `prod`, and eliminates the risk of running a `prod` apply from the wrong CLI workspace.

**Q3: Why is `terraform.tfstate` treated as a sensitive file?**  
*A:* Even when a variable is marked `sensitive = true`, Terraform still stores its resolved plaintext value in the state file so it can diff against real APIs later. That's why state never belongs in Git—it goes in an encrypted, versioned, locked remote backend (such as S3 with `encrypt = true` and `use_lockfile = true`, experimental in Terraform 1.10 and GA in 1.11) with strict least-privilege IAM.

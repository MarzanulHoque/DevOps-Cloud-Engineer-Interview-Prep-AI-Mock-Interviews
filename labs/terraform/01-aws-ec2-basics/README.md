# Lab 01 — Clean Terraform HCL Structure: Variables, Locals & Data Sources

> **Syllabus lectures:** `s12-l13`, `s12-l14`, `s12-l15`, `s12-l16`, `s12-l19`, `s12-l20`, `s12-l29`, `s12-l30`

## Purpose

Demonstrates production-grade single-stack Terraform layout without hardcoded credentials or brittle AMI IDs:

| File | Responsibility |
| --- | --- |
| `versions.tf` | Pins Terraform `>= 1.11`, `hashicorp/aws ~> 5.0`, and configures the provider via SDK credential chain |
| `variables.tf` | Declares typed inputs with `validation` blocks (rejects invalid regions, environments, and `0.0.0.0/0` ingress) |
| `locals.tf` | Computes internal constants (`name_prefix`, `effective_instance_type`, `common_tags`) |
| `data.tf` | Dynamically queries the latest Amazon Linux 2023 AMI (`data "aws_ami"`) and default VPC/subnets |
| `main.tf` | Provisions an IMDSv2-hardened EC2 instance, encrypted `gp3` root volume, and separate SG rule resources |
| `outputs.tf` | Exports resource IDs and resolved AMI metadata |
| `terraform.tfvars.example` | Safe starter input template |

## Key Interview Takeaways

1. **`variable` vs `local`:** `variable` is an external function parameter (`-var`, `.tfvars`, `TF_VAR_*`); `local` is an internal DRY formula or tag map that callers cannot override directly.
2. **`data` vs `resource`:** `data` sources are strictly read-only lookups (`aws_ami.al2023`); Terraform never modifies or destroys them.
3. **Why `user_data` instead of `remote-exec`?** Provisioners are a HashiCorp last resort—they sit outside Terraform's state graph and require SSH/WinRM reachability. Use `user_data` (`cloud-init`) or bake immutable AMIs with Packer.
4. **Zero static credentials:** Never embed `access_key` / `secret_key` in `.tf` files. Use GitHub Actions OIDC, an IAM Instance/Pod Role, or `aws sso login` locally.

## Run & Verify

```bash
cd labs/terraform/01-aws-ec2-basics

# 1. Verify canonical HCL formatting
terraform fmt -check

# 2. Initialize plugins offline from backend perspective and validate syntax/types
terraform init -backend=false
terraform validate

# 3. Preview plan when authenticated to an AWS sandbox account
cp terraform.tfvars.example terraform.tfvars
terraform plan
```

> **Note:** `terraform init -backend=false` downloads the `hashicorp/aws` provider plugin from `registry.terraform.io` on first run unless a local plugin mirror/cache is configured.

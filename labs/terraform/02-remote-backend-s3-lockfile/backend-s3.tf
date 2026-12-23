# Reference template: copy ONLY this file as `backend.tf` into an AWS root module.
#
# Native S3 state locking (`use_lockfile = true`):
# - Introduced as EXPERIMENTAL in Terraform 1.10
# - Became GA in Terraform 1.11, where `dynamodb_table` was officially deprecated
# - Creates a conditional `.tflock` object in S3 (no DynamoDB table required)
#
# State bucket prerequisites:
# - Enable bucket versioning (rollback protection if state is corrupted)
# - Block all public access
# - Enforce server-side encryption (SSE-S3 or SSE-KMS)

terraform {
  required_version = ">= 1.11"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  backend "s3" {
    bucket       = "my-org-tf-state-prod"
    key          = "envs/prod/network/terraform.tfstate"
    region       = "us-east-1"
    encrypt      = true
    use_lockfile = true
  }
}

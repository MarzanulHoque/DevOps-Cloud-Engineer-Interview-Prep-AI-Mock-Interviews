# Reference template: copy ONLY this file as `backend.tf` into a GCP root module.
#
# Google Cloud Storage (GCS) native locking:
# - GCS automatically enforces state locking using object generation-match
#   preconditions (`if_generation_match`) on a `.tflock` object—no separate
#   lock flag or database is needed.
#
# Bucket prerequisites:
# - Enable Object Versioning for state recovery
# - Enable Uniform Bucket-Level Access and least-privilege IAM
# - Authenticate via Workload Identity Federation (CI) or `gcloud auth application-default login`

terraform {
  required_version = ">= 1.11"

  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 6.0"
    }
  }

  backend "gcs" {
    bucket = "my-org-tf-state-prod"
    prefix = "envs/prod/network"
  }
}

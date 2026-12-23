# Reference template: copy ONLY this file as `backend.tf` into an Azure root module.
#
# AzureRM Storage Blob native locking + Entra ID auth:
# - Azure Storage automatically acquires a native Blob lease lock on the
#   state blob during `plan` and `apply`—no external lock table is required.
# - `use_azuread_auth = true` authenticates via Microsoft Entra ID / OIDC /
#   Azure RBAC (`Storage Blob Data Contributor`) instead of static account keys.
#
# Storage Account prerequisites:
# - Enable Blob Versioning and Blob Soft Delete
# - Disable public blob access and enforce TLS 1.2+

terraform {
  required_version = ">= 1.11"

  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 4.0"
    }
  }

  backend "azurerm" {
    resource_group_name  = "rg-terraform-state"
    storage_account_name = "storgtfstateprod001"
    container_name       = "tfstate"
    key                  = "envs/prod/network.terraform.tfstate"
    use_azuread_auth     = true
  }
}

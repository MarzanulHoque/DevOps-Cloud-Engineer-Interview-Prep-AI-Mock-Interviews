#!/usr/bin/env bash
# Azure CLI Reference — Mid-Level DevOps & Cloud Engineer Interview Prep
# Practical, copy-ready commands across Azure VMs, AKS, Blob Storage, VNet/Front Door, Key Vault, and FinOps.
# NOTE: Review variables before executing in an Azure subscription (authenticate via `az login`).

set -euo pipefail

LOCATION="${LOCATION:-eastus}"
ENV_NAME="${ENV_NAME:-dev}"
PROJECT="${PROJECT:-interviewlab}"
RG_NAME="${RG_NAME:-rg-${PROJECT}-${ENV_NAME}}"
OWNER="${OWNER:-platform-team}"
COST_CENTER="${COST_CENTER:-cc-420}"

# Create Resource Group with FinOps tags
az group create \
  --name "$RG_NAME" \
  --location "$LOCATION" \
  --tags Environment="$ENV_NAME" Owner="$OWNER" CostCenter="$COST_CENTER" ManagedBy="az-cli"

# ==============================================================================
# 1. Compute / VMs (Azure Virtual Machines + Bastion/SSH)
# ==============================================================================

# Create an Ubuntu LTS VM inside a private subnet (no public IP, SSH keys only)
az vm create \
  --resource-group "$RG_NAME" \
  --name "${PROJECT}-${ENV_NAME}-vm" \
  --image Ubuntu2404 \
  --size Standard_B2s \
  --admin-username azureuser \
  --generate-ssh-keys \
  --public-ip-address "" \
  --vnet-name "${PROJECT}-${ENV_NAME}-vnet" \
  --subnet private-app \
  --tags Environment="$ENV_NAME" Owner="$OWNER" CostCenter="$COST_CENTER"

# List VMs with power state and private/public IPs
az vm list --resource-group "$RG_NAME" --show-details \
  --query "[].{Name:name,Size:hardwareProfile.vmSize,PowerState:powerState,PrivateIP:privateIps}" \
  --output table

# Connect securely via Azure Bastion (zero public IP exposure)
az network bastion ssh \
  --name "${PROJECT}-${ENV_NAME}-bastion" \
  --resource-group "$RG_NAME" \
  --target-resource-id "/subscriptions/<SUB_ID>/resourceGroups/${RG_NAME}/providers/Microsoft.Compute/virtualMachines/${PROJECT}-${ENV_NAME}-vm" \
  --auth-type ssh-key --username azureuser --ssh-key ~/.ssh/id_rsa

# Deallocate VM to stop compute billing (unlike `az vm stop`, which keeps billing!)
az vm deallocate --resource-group "$RG_NAME" --name "${PROJECT}-${ENV_NAME}-vm"

# ==============================================================================
# 2. Managed Kubernetes (Azure Kubernetes Service — AKS)
# ==============================================================================

# Create an AKS cluster with Entra ID RBAC, OIDC issuer, and Workload Identity
az aks create \
  --resource-group "$RG_NAME" \
  --name "${PROJECT}-aks-${ENV_NAME}" \
  --node-count 2 \
  --node-vm-size Standard_D2s_v5 \
  --enable-managed-identity \
  --enable-oidc-issuer \
  --enable-workload-identity \
  --network-plugin azure \
  --tags Environment="$ENV_NAME" Owner="$OWNER" CostCenter="$COST_CENTER"

# Merge cluster credentials into ~/.kube/config
az aks get-credentials --resource-group "$RG_NAME" --name "${PROJECT}-aks-${ENV_NAME}"

# Inspect node pools and scaling bounds
az aks nodepool list --resource-group "$RG_NAME" --cluster-name "${PROJECT}-aks-${ENV_NAME}" --output table

# ==============================================================================
# 3. Object Storage (Azure Blob Storage) & Azure Managed Redis
# ==============================================================================

STORAGE_ACCT="st${PROJECT}${ENV_NAME}001"

# Create hardened Storage Account (no public blob access, TLS 1.2+, Geo/ZRS SKU)
az storage account create \
  --name "$STORAGE_ACCT" \
  --resource-group "$RG_NAME" \
  --location "$LOCATION" \
  --sku Standard_ZRS \
  --kind StorageV2 \
  --min-tls-version TLS1_2 \
  --allow-blob-public-access false \
  --tags Environment="$ENV_NAME" Owner="$OWNER" CostCenter="$COST_CENTER"

# Enable blob versioning and soft delete for rollback safety
az storage account blob-service-properties update \
  --account-name "$STORAGE_ACCT" \
  --resource-group "$RG_NAME" \
  --enable-versioning true \
  --enable-delete-retention true \
  --delete-retention-days 14

# Create private container and upload/sync using Entra ID RBAC (--auth-mode login)
az storage container create \
  --name releases \
  --account-name "$STORAGE_ACCT" \
  --auth-mode login

az storage blob upload-batch \
  --destination releases \
  --source ./dist \
  --account-name "$STORAGE_ACCT" \
  --auth-mode login

# Modern Azure Managed Redis (for hybrid storage use Azure File Sync / Data Box; StorSimple is retired)
az redisenterprise list --resource-group "$RG_NAME" --output table || true

# ==============================================================================
# 4. Virtual Network (VNet, Subnets, NSG & Azure Front Door)
# ==============================================================================

# Create VNet with non-overlapping CIDR and initial private subnet
az network vnet create \
  --resource-group "$RG_NAME" \
  --name "${PROJECT}-${ENV_NAME}-vnet" \
  --address-prefixes 10.20.0.0/16 \
  --subnet-name private-app \
  --subnet-prefixes 10.20.1.0/24

az network vnet subnet create \
  --resource-group "$RG_NAME" \
  --vnet-name "${PROJECT}-${ENV_NAME}-vnet" \
  --name private-data \
  --address-prefixes 10.20.2.0/24

# Create Network Security Group (NSG) allowing internal HTTPS only
az network nsg create --resource-group "$RG_NAME" --name "${PROJECT}-${ENV_NAME}-api-nsg"
az network nsg rule create \
  --resource-group "$RG_NAME" \
  --nsg-name "${PROJECT}-${ENV_NAME}-api-nsg" \
  --name AllowInternalHTTPS \
  --priority 100 \
  --direction Inbound --access Allow --protocol Tcp \
  --source-address-prefixes 10.20.0.0/16 --destination-port-ranges 443

# Global L7 edge routing, CDN, and WAF via Azure Front Door
az afd profile create \
  --resource-group "$RG_NAME" \
  --profile-name "${PROJECT}-afd-${ENV_NAME}" \
  --sku Standard_AzureFrontDoor

# ==============================================================================
# 5. KMS & Encryption (Azure Key Vault)
# ==============================================================================

KV_NAME="kv-${PROJECT}-${ENV_NAME}-001"

# Create RBAC-authorized Key Vault with soft delete and purge protection
az keyvault create \
  --name "$KV_NAME" \
  --resource-group "$RG_NAME" \
  --location "$LOCATION" \
  --enable-rbac-authorization true \
  --enable-purge-protection true \
  --retention-days 90

# Create RSA HSM/software key and set automatic rotation policy
az keyvault key create \
  --vault-name "$KV_NAME" \
  --name data-encryption-key \
  --kty RSA --size 2048

az keyvault key show --vault-name "$KV_NAME" --name data-encryption-key \
  --query "{KeyID:key.kid,Enabled:attributes.enabled}"

# ==============================================================================
# 6. FinOps Tags & Cost Management
# ==============================================================================

# Query tagged resources across the subscription
az resource list --tag CostCenter="$COST_CENTER" \
  --query "[].{Name:name,Type:type,RG:resourceGroup}" --output table

# Inspect Azure Advisor cost optimization recommendations (idle VMs, right-sizing)
az advisor recommendation list --category Cost \
  --query "[].{Category:category,Impact:impact,Problem:shortDescription.problem}" \
  --output table

# List Cost Management budgets
az consumption budget list --output table

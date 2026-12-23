#!/usr/bin/env bash
# Google Cloud CLI (`gcloud`) Reference — Mid-Level DevOps & Cloud Engineer Interview Prep
# Practical, copy-ready commands across Compute Engine, GKE, Cloud Storage, VPC, Cloud KMS, and FinOps.
# NOTE: Review variables before executing in a GCP project (`gcloud auth login`).

set -euo pipefail

PROJECT_ID="${PROJECT_ID:-my-devops-interview-lab}"
REGION="${REGION:-us-central1}"
ZONE="${ZONE:-us-central1-a}"
ENV_NAME="${ENV_NAME:-dev}"
APP_NAME="${APP_NAME:-interview-lab}"
OWNER="${OWNER:-platform-team}"
COST_CENTER="${COST_CENTER:-cc-420}"

gcloud config set project "$PROJECT_ID"

# ==============================================================================
# 1. Compute / VMs (Compute Engine + IAP Tunneling)
# ==============================================================================

# Create a private Compute Engine VM (no external IP, shielded VM, labeled for FinOps)
gcloud compute instances create "${APP_NAME}-${ENV_NAME}-vm" \
  --zone="$ZONE" \
  --machine-type=e2-micro \
  --subnet=private-app \
  --no-address \
  --image-family=ubuntu-2404-lts-amd64 \
  --image-project=ubuntu-os-cloud \
  --shielded-secure-boot \
  --labels="environment=${ENV_NAME},owner=${OWNER},cost_center=${COST_CENTER}"

# List instances with machine type, zone, and internal IP
gcloud compute instances list \
  --format="table(name,zone,machineType.basename(),networkInterfaces[0].networkIP,status)"

# Connect securely over Identity-Aware Proxy (IAP) without assigning a public IP
gcloud compute ssh "${APP_NAME}-${ENV_NAME}-vm" --zone="$ZONE" --tunnel-through-iap

# Stop a running VM cleanly
gcloud compute instances stop "${APP_NAME}-${ENV_NAME}-vm" --zone="$ZONE"

# ==============================================================================
# 2. Managed Kubernetes (Google Kubernetes Engine — GKE)
# ==============================================================================

# Create a regional GKE Autopilot cluster (Google manages nodes & autoscaling)
gcloud container clusters create-auto "${APP_NAME}-gke-${ENV_NAME}" \
  --region="$REGION" \
  --network="${APP_NAME}-${ENV_NAME}-vpc" \
  --subnetwork=private-app \
  --enable-private-nodes \
  --labels="environment=${ENV_NAME},owner=${OWNER},cost_center=${COST_CENTER}"

# Fetch kubeconfig credentials into ~/.kube/config
gcloud container clusters get-credentials "${APP_NAME}-gke-${ENV_NAME}" --region="$REGION"

# List clusters and inspect Standard node pools (when running GKE Standard)
gcloud container clusters list --format="table(name,location,currentMasterVersion,currentNodeCount,status)"

# ==============================================================================
# 3. Object Storage (Cloud Storage via `gcloud storage`)
# ==============================================================================

BUCKET_NAME="${PROJECT_ID}-${APP_NAME}-artifacts-${ENV_NAME}"

# Create regional bucket with uniform IAM access and public access prevention
gcloud storage buckets create "gs://${BUCKET_NAME}" \
  --location="$REGION" \
  --uniform-bucket-level-access \
  --public-access-prevention

# Enable object versioning for recovery against accidental overwrites/deletes
gcloud storage buckets update "gs://${BUCKET_NAME}" --versioning

# Sync local artifacts directory to Cloud Storage
gcloud storage rsync ./dist "gs://${BUCKET_NAME}/releases" --recursive --delete-unmatched-destination-objects

# ==============================================================================
# 4. Virtual Network (GCP VPC, Subnets, Firewall & Infrastructure Manager)
# ==============================================================================

# Create custom-mode VPC (never use default/auto mode in production to avoid CIDR clashes)
gcloud compute networks create "${APP_NAME}-${ENV_NAME}-vpc" \
  --subnet-mode=custom

# Create regional subnet with Private Google Access enabled
gcloud compute networks subnets create private-app \
  --network="${APP_NAME}-${ENV_NAME}-vpc" \
  --region="$REGION" \
  --range=10.30.1.0/24 \
  --enable-private-ip-google-access

# Create tag/service-account-scoped ingress firewall rule (internal HTTPS only)
gcloud compute firewall-rules create "${APP_NAME}-${ENV_NAME}-allow-internal-https" \
  --network="${APP_NAME}-${ENV_NAME}-vpc" \
  --direction=INGRESS \
  --action=ALLOW \
  --rules=tcp:443 \
  --source-ranges=10.30.0.0/16 \
  --target-tags=api-tier

# Allow IAP TCP forwarding for private VM SSH (35.235.240.0/20 is Google's IAP range)
gcloud compute firewall-rules create "${APP_NAME}-${ENV_NAME}-allow-iap-ssh" \
  --network="${APP_NAME}-${ENV_NAME}-vpc" \
  --direction=INGRESS \
  --action=ALLOW \
  --rules=tcp:22 \
  --source-ranges=35.235.240.0/20

# Modern GCP native IaC uses Infrastructure Manager (Cloud Deployment Manager is retired)
gcloud infra-manager deployments list --location="$REGION" || true

# ==============================================================================
# 5. KMS & Encryption (Cloud KMS)
# ==============================================================================

KEYRING="${APP_NAME}-${ENV_NAME}-keyring"
KEY_NAME="data-encryption-key"

# Create KMS key ring and symmetric key with 90-day automatic rotation
gcloud kms keyrings create "$KEYRING" --location="$REGION"

gcloud kms keys create "$KEY_NAME" \
  --keyring="$KEYRING" \
  --location="$REGION" \
  --purpose=encryption \
  --rotation-period=90d \
  --next-rotation-time="$(date -u -d '+90 days' +%Y-%m-%dT%H:%M:%SZ 2>/dev/null || date -u -v+90d +%Y-%m-%dT%H:%M:%SZ)"

# Encrypt a small secret payload via Cloud KMS
gcloud kms encrypt \
  --key="$KEY_NAME" \
  --keyring="$KEYRING" \
  --location="$REGION" \
  --plaintext-file=secret.txt \
  --ciphertext-file=secret.txt.enc

# ==============================================================================
# 6. FinOps Labels & Cost Management
# ==============================================================================

# Filter resources by FinOps label (`environment=dev` / `cost_center=cc-420`)
gcloud compute instances list --filter="labels.cost_center=${COST_CENTER}"

# Inspect Cloud Billing budgets and Recommender cost-saving right-sizing tips
gcloud billing accounts list
gcloud recommender recommendations list \
  --project="$PROJECT_ID" \
  --location="$ZONE" \
  --recommender=google.compute.instance.MachineTypeRecommender \
  --format="table(name.basename(),description,primaryImpact.costProjection.cost)"

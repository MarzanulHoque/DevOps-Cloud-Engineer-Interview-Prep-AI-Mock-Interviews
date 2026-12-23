#!/usr/bin/env bash
# AWS CLI Reference — Mid-Level DevOps & Cloud Engineer Interview Prep
# Practical, copy-ready commands across Compute, EKS, S3/DataSync, VPC, KMS, and FinOps.
# NOTE: Review variables before executing in a sandbox AWS account (no credentials hardcoded).

set -euo pipefail

AWS_REGION="${AWS_REGION:-us-east-1}"
ENV_NAME="${ENV_NAME:-dev}"
PROJECT="${PROJECT:-interview-lab}"
OWNER="${OWNER:-platform-team}"
COST_CENTER="${COST_CENTER:-cc-420}"
ACCOUNT_ID="${ACCOUNT_ID:-123456789012}"

# ==============================================================================
# 1. Compute / VMs (Amazon EC2 + SSM Session Manager)
# ==============================================================================

# Look up the newest Amazon Linux 2023 x86_64 AMI ID dynamically
aws ssm get-parameter \
  --name /aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-x86_64 \
  --region "$AWS_REGION" \
  --query "Parameter.Value" --output text

# Launch a tagged EC2 instance with IMDSv2 required (replace ami/subnet/sg IDs)
aws ec2 run-instances \
  --region "$AWS_REGION" \
  --image-id ami-0123456789abcdef0 \
  --instance-type t3.micro \
  --subnet-id subnet-0123456789abcdef0 \
  --security-group-ids sg-0123456789abcdef0 \
  --metadata-options "HttpTokens=required,HttpEndpoint=enabled" \
  --tag-specifications "ResourceType=instance,Tags=[{Key=Name,Value=${PROJECT}-${ENV_NAME}},{Key=Environment,Value=${ENV_NAME}},{Key=Owner,Value=${OWNER}},{Key=CostCenter,Value=${COST_CENTER}}]"

# List running instances with Name, Type, State, and Private IP
aws ec2 describe-instances \
  --region "$AWS_REGION" \
  --filters "Name=instance-state-name,Values=running" \
  --query "Reservations[].Instances[].{ID:InstanceId,Type:InstanceType,IP:PrivateIpAddress,Name:Tags[?Key=='Name']|[0].Value}" \
  --output table

# Connect securely without opening port 22 or managing SSH keys (IAM-audited)
aws ssm start-session --target i-0123456789abcdef0 --region "$AWS_REGION"

# Stop or terminate an instance
aws ec2 stop-instances --instance-ids i-0123456789abcdef0 --region "$AWS_REGION"

# ==============================================================================
# 2. Managed Kubernetes (Amazon EKS)
# ==============================================================================

# List EKS clusters and inspect control plane / endpoint configuration
aws eks list-clusters --region "$AWS_REGION"
aws eks describe-cluster --name "${PROJECT}-eks-${ENV_NAME}" --region "$AWS_REGION" \
  --query "cluster.{Status:status,Version:version,Endpoint:endpoint,OIDC:identity.oidc.issuer}"

# Fetch kubeconfig credentials into ~/.kube/config
aws eks update-kubeconfig --region "$AWS_REGION" --name "${PROJECT}-eks-${ENV_NAME}"

# Inspect managed nodegroups and scaling config
aws eks list-nodegroups --cluster-name "${PROJECT}-eks-${ENV_NAME}" --region "$AWS_REGION"
aws eks describe-nodegroup \
  --cluster-name "${PROJECT}-eks-${ENV_NAME}" \
  --nodegroup-name general-workers \
  --region "$AWS_REGION" \
  --query "nodegroup.{Status:status,Scaling:scalingConfig,InstanceTypes:instanceTypes}"

# ==============================================================================
# 3. Object Storage (Amazon S3) & Hybrid Data Transfer (AWS DataSync)
# ==============================================================================

BUCKET_NAME="${PROJECT}-artifacts-${ENV_NAME}-${ACCOUNT_ID}"

# Create S3 bucket (us-east-1 omits LocationConstraint; other regions require it)
aws s3api create-bucket --bucket "$BUCKET_NAME" --region "$AWS_REGION"

# Harden bucket: Block Public Access, enable versioning, and enforce KMS encryption
aws s3api put-public-access-block \
  --bucket "$BUCKET_NAME" \
  --public-access-block-configuration "BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true"

aws s3api put-bucket-versioning \
  --bucket "$BUCKET_NAME" \
  --versioning-configuration Status=Enabled

aws s3api put-bucket-encryption \
  --bucket "$BUCKET_NAME" \
  --server-side-encryption-configuration '{"Rules":[{"ApplyServerSideEncryptionByDefault":{"SSEAlgorithm":"aws:kms"}}]}'

# Sync local directory to S3 and inspect storage tiers
aws s3 sync ./dist "s3://${BUCKET_NAME}/releases/" --delete

# Modern online data transfer (use AWS DataSync; AWS Snowmobile is retired)
aws datasync list-tasks --region "$AWS_REGION"

# ==============================================================================
# 4. Virtual Network (Amazon VPC, Subnets, Security Groups & DNS)
# ==============================================================================

# Create VPC with non-overlapping CIDR and enable DNS hostnames
aws ec2 create-vpc --cidr-block 10.10.0.0/16 --region "$AWS_REGION" \
  --tag-specifications "ResourceType=vpc,Tags=[{Key=Name,Value=${PROJECT}-${ENV_NAME}-vpc}]"

# Create public and private subnets across AZs
aws ec2 create-subnet --vpc-id vpc-0123456789abcdef0 --cidr-block 10.10.1.0/24 --availability-zone "${AWS_REGION}a"
aws ec2 create-subnet --vpc-id vpc-0123456789abcdef0 --cidr-block 10.10.11.0/24 --availability-zone "${AWS_REGION}b"

# Create stateful Security Group and restrict HTTPS ingress to internal CIDR
aws ec2 create-security-group \
  --group-name "${PROJECT}-${ENV_NAME}-api-sg" \
  --description "Allow internal HTTPS traffic" \
  --vpc-id vpc-0123456789abcdef0

aws ec2 authorize-security-group-ingress \
  --group-id sg-0123456789abcdef0 \
  --protocol tcp --port 443 --cidr 10.10.0.0/16

# List Route 53 hosted zones and Aurora DSQL clusters (modern distributed SQL)
aws route53 list-hosted-zones
aws dsql list-clusters --region "$AWS_REGION" || true

# ==============================================================================
# 5. KMS & Encryption (AWS KMS)
# ==============================================================================

# Create a symmetric customer-managed KMS key with automatic annual rotation
KEY_ID=$(aws kms create-key \
  --description "Envelope encryption key for ${PROJECT}-${ENV_NAME}" \
  --region "$AWS_REGION" \
  --query "KeyMetadata.KeyId" --output text)

aws kms enable-key-rotation --key-id "$KEY_ID" --region "$AWS_REGION"
aws kms create-alias --alias-name "alias/${PROJECT}-${ENV_NAME}" --target-key-id "$KEY_ID" --region "$AWS_REGION"

# Encrypt small secret payload (<= 4 KB; use envelope encryption for larger files)
aws kms encrypt \
  --key-id "alias/${PROJECT}-${ENV_NAME}" \
  --plaintext fileb://secret.txt \
  --query CiphertextBlob --output text

# ==============================================================================
# 6. FinOps Tags & Cost Management
# ==============================================================================

# Enforce FinOps tags across existing resources and query by tag
aws ec2 create-tags \
  --resources i-0123456789abcdef0 \
  --tags "Key=Environment,Value=${ENV_NAME}" "Key=Owner,Value=${OWNER}" "Key=CostCenter,Value=${COST_CENTER}"

aws resourcegroupstaggingapi get-resources \
  --tag-filters "Key=CostCenter,Values=${COST_CENTER}" \
  --region "$AWS_REGION"

# Query month-to-date unblended cost grouped by AWS service (Cost Explorer)
aws ce get-cost-and-usage \
  --time-period Start=2026-12-01,End=2026-12-23 \
  --granularity MONTHLY \
  --metrics "UnblendedCost" \
  --group-by Type=DIMENSION,Key=SERVICE

# Check AWS Budgets alerts configured for the account
aws budgets describe-budgets --account-id "$ACCOUNT_ID"

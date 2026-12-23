terraform {
  required_version = ">= 1.11"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  # In production, pair each env root directory with its own isolated remote state key:
  # backend "s3" {
  #   bucket       = "my-org-tf-state-dev"
  #   key          = "envs/dev/network/terraform.tfstate"
  #   region       = "us-east-1"
  #   encrypt      = true
  #   use_lockfile = true
  # }
}

provider "aws" {
  region = "us-east-1"
}

module "network" {
  source = "../../modules/network"

  name_prefix          = "platform-dev"
  vpc_cidr             = "10.10.0.0/16"
  availability_zones   = ["us-east-1a", "us-east-1b"]
  public_subnet_cidrs  = ["10.10.1.0/24", "10.10.2.0/24"]
  private_subnet_cidrs = ["10.10.11.0/24", "10.10.12.0/24"]

  tags = {
    Environment = "dev"
    Team        = "platform"
    ManagedBy   = "terraform"
  }
}

output "dev_vpc_id" {
  description = "VPC ID provisioned for the dev environment."
  value       = module.network.vpc_id
}

output "dev_public_subnet_ids" {
  description = "Public subnet IDs for dev load balancers."
  value       = module.network.public_subnet_ids
}

output "dev_private_subnet_ids" {
  description = "Private subnet IDs for dev workloads."
  value       = module.network.private_subnet_ids
}

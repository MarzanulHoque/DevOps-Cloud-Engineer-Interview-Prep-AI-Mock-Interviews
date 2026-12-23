terraform {
  required_version = ">= 1.11"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

# Authentication uses the standard AWS SDK credential chain (OIDC in CI/CD,
# IAM Instance/Pod Role, or local `aws sso login`). Never hardcode static keys.
provider "aws" {
  region = var.aws_region
}

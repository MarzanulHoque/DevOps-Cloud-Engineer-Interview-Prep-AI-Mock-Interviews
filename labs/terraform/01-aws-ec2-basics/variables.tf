variable "aws_region" {
  description = "AWS region where the EC2 instance will be deployed."
  type        = string
  default     = "us-east-1"

  validation {
    condition     = can(regex("^[a-z]{2}(-[a-z]+)+-[0-9]+$", var.aws_region))
    error_message = "aws_region must be a valid AWS region identifier (for example, us-east-1 or eu-west-2)."
  }
}

variable "environment" {
  description = "Deployment environment name used for tagging and sizing."
  type        = string
  default     = "dev"

  validation {
    condition     = contains(["dev", "staging", "prod"], var.environment)
    error_message = "environment must be one of: dev, staging, prod."
  }
}

variable "project_name" {
  description = "Short lowercase slug identifying the workload."
  type        = string
  default     = "interview-lab"

  validation {
    condition     = can(regex("^[a-z0-9-]+$", var.project_name)) && length(var.project_name) <= 32
    error_message = "project_name must contain only lowercase letters, numbers, and hyphens (max 32 chars)."
  }
}

variable "instance_type" {
  description = "EC2 instance type for the web server."
  type        = string
  default     = "t3.micro"

  validation {
    condition     = contains(["t3.micro", "t3.small", "t3.medium", "t4g.micro", "t4g.small"], var.instance_type)
    error_message = "instance_type must be an approved burstable family size (t3.micro/small/medium or t4g.micro/small)."
  }
}

variable "allowed_http_cidr" {
  description = "Corporate or VPC CIDR allowed to reach port 80 on the instance."
  type        = string
  default     = "10.0.0.0/8"

  validation {
    condition     = can(cidrhost(var.allowed_http_cidr, 0)) && var.allowed_http_cidr != "0.0.0.0/0"
    error_message = "allowed_http_cidr must be a valid IPv4 CIDR block and cannot be 0.0.0.0/0."
  }
}

variable "owner" {
  description = "Team or cost-center owner recorded in resource tags."
  type        = string
  default     = "platform-team"

  validation {
    condition     = length(trimspace(var.owner)) > 0
    error_message = "owner must be a non-empty string."
  }
}

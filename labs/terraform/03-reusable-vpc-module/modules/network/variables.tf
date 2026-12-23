variable "name_prefix" {
  description = "Prefix applied to VPC, subnets, IGW, and route table Name tags."
  type        = string

  validation {
    condition     = can(regex("^[a-z0-9-]+$", var.name_prefix)) && length(var.name_prefix) <= 32
    error_message = "name_prefix must contain only lowercase letters, numbers, and hyphens (max 32 chars)."
  }
}

variable "vpc_cidr" {
  description = "Non-overlapping IPv4 CIDR block for the VPC (e.g., 10.10.0.0/16)."
  type        = string

  validation {
    condition     = can(cidrhost(var.vpc_cidr, 0))
    error_message = "vpc_cidr must be a valid IPv4 CIDR block."
  }
}

variable "availability_zones" {
  description = "List of at least two Availability Zones for high availability."
  type        = list(string)

  validation {
    condition     = length(var.availability_zones) >= 2
    error_message = "Provide at least 2 Availability Zones."
  }
}

variable "public_subnet_cidrs" {
  description = "List of CIDR blocks for public subnets (one per AZ)."
  type        = list(string)

  validation {
    condition     = length(var.public_subnet_cidrs) >= 2 && alltrue([for c in var.public_subnet_cidrs : can(cidrhost(c, 0))])
    error_message = "public_subnet_cidrs must contain at least 2 valid IPv4 CIDR blocks."
  }
}

variable "private_subnet_cidrs" {
  description = "List of CIDR blocks for private subnets (one per AZ)."
  type        = list(string)

  validation {
    condition     = length(var.private_subnet_cidrs) >= 2 && alltrue([for c in var.private_subnet_cidrs : can(cidrhost(c, 0))])
    error_message = "private_subnet_cidrs must contain at least 2 valid IPv4 CIDR blocks."
  }
}

variable "enable_dns_hostnames" {
  description = "Whether instances launched in the VPC receive public/internal DNS hostnames."
  type        = bool
  default     = true
}

variable "tags" {
  description = "Common tags merged onto all network resources."
  type        = map(string)
  default     = {}
}

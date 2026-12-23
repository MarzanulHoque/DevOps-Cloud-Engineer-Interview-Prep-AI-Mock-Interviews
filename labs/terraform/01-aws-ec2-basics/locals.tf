locals {
  name_prefix = "${var.project_name}-${var.environment}"

  # Enforce a minimum t3.small baseline in production even if default t3.micro is passed.
  effective_instance_type = var.environment == "prod" && var.instance_type == "t3.micro" ? "t3.small" : var.instance_type

  common_tags = {
    Project     = var.project_name
    Environment = var.environment
    Owner       = var.owner
    ManagedBy   = "terraform"
  }
}

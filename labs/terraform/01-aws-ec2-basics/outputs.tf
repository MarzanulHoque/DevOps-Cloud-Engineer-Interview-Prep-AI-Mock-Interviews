output "instance_id" {
  description = "ID of the provisioned EC2 instance."
  value       = aws_instance.web.id
}

output "ami_id" {
  description = "AMI ID resolved dynamically by data.aws_ami.al2023."
  value       = data.aws_ami.al2023.id
}

output "ami_name" {
  description = "AMI name resolved dynamically by data.aws_ami.al2023."
  value       = data.aws_ami.al2023.name
}

output "private_ip" {
  description = "Private IP address assigned to the EC2 instance."
  value       = aws_instance.web.private_ip
}

output "security_group_id" {
  description = "ID of the attached web security group."
  value       = aws_security_group.web.id
}

output "applied_tags" {
  description = "Standardized tags merged across resources."
  value       = local.common_tags
}

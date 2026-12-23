resource "aws_security_group" "web" {
  name_prefix = "${local.name_prefix}-web-"
  description = "Least-privilege security group for ${local.name_prefix} web instance"
  vpc_id      = data.aws_vpc.default.id

  tags = merge(local.common_tags, {
    Name = "${local.name_prefix}-web-sg"
  })

  lifecycle {
    create_before_destroy = true
  }
}

resource "aws_vpc_security_group_ingress_rule" "http" {
  security_group_id = aws_security_group.web.id
  description       = "Restricted HTTP ingress from approved CIDR"
  cidr_ipv4         = var.allowed_http_cidr
  from_port         = 80
  ip_protocol       = "tcp"
  to_port           = 80

  tags = local.common_tags
}

resource "aws_vpc_security_group_egress_rule" "https_out" {
  security_group_id = aws_security_group.web.id
  description       = "Outbound HTTPS for OS updates and AWS Systems Manager"
  cidr_ipv4         = "0.0.0.0/0"
  from_port         = 443
  ip_protocol       = "tcp"
  to_port           = 443

  tags = local.common_tags
}

resource "aws_instance" "web" {
  ami                         = data.aws_ami.al2023.id
  instance_type               = local.effective_instance_type
  subnet_id                   = data.aws_subnets.default.ids[0]
  vpc_security_group_ids      = [aws_security_group.web.id]
  associate_public_ip_address = false

  # Enforce IMDSv2 to prevent SSRF metadata credential theft.
  metadata_options {
    http_endpoint               = "enabled"
    http_tokens                 = "required"
    http_put_response_hop_limit = 1
  }

  root_block_device {
    encrypted   = true
    volume_type = "gp3"
    volume_size = 20
  }

  # Prefer user_data (or Packer golden AMIs) over Terraform provisioners.
  user_data = <<-EOF
    #!/usr/bin/env bash
    set -euo pipefail
    dnf install -y nginx
    cat <<'HTML' > /usr/share/nginx/html/index.html
    <h1>${local.name_prefix} ready</h1>
    HTML
    systemctl enable --now nginx
  EOF

  user_data_replace_on_change = true

  tags = merge(local.common_tags, {
    Name = "${local.name_prefix}-web"
  })
}

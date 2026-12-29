# 08 — Quick-Reference Cheat Sheets & Multi-Cloud Matrix

> Auto-generated from [`app/data/cheatsheets.json`](../app/data/cheatsheets.json) by [`scripts/generate-docs.mjs`](../scripts/generate-docs.mjs). Do not edit manually; re-run `node scripts/generate-docs.mjs` after data changes.

Rapid last-minute interview revision across all 6 reference tabs. Use the interactive **Cheat Sheets** view inside `app/` for one-click copy buttons and quick filtering.

## Tabs

- [AWS / Azure / GCP Matrix](#cloud-matrix) — Side-by-side managed service mapping across AWS, Azure, and Google Cloud for mid-level cloud and DevOps interviews.
- [Docker](#docker) — Essential Docker CLI commands, Dockerfile best practices, networking, storage, security, Compose, and troubleshooting.
- [Kubernetes](#kubernetes) — High-frequency kubectl commands, workloads, networking, storage, security, scheduling, observability, and GitOps.
- [Terraform](#terraform) — Core Terraform CLI workflow, state & remote backend operations, HCL patterns, workspaces, and security best practices.
- [Git](#git) — Core Git workflow, internals, branching strategy comparison, stash/cherry-pick/bisect, safe recovery, and hooks.
- [DevOps](#devops) — CI/CD evolution & deployment strategies, IaC comparison, observability pillars, reliability math, and Shift-Left security.

<a id="cloud-matrix"></a>

## AWS / Azure / GCP Matrix

Side-by-side managed service mapping across AWS, Azure, and Google Cloud for mid-level cloud and DevOps interviews.

### Compute & Containers

| Capability | AWS | Azure | GCP |
| --- | --- | --- | --- |
| Virtual Machines | EC2 | Virtual Machines (VMs) | Compute Engine (GCE) |
| VM Auto Scaling | EC2 Auto Scaling Groups | Virtual Machine Scale Sets (VMSS) | Managed Instance Groups (MIG) |
| Container Registry | Amazon ECR | Azure Container Registry (ACR) | Artifact Registry |
| Managed Kubernetes | Amazon EKS | Azure Kubernetes Service (AKS) | Google Kubernetes Engine (GKE) |
| Serverless Containers | AWS Fargate (ECS/EKS) | Azure Container Instances (ACI) / Container Apps | Cloud Run |
| Container Orchestrator (Non-K8s) | Amazon ECS | Azure Container Apps | Cloud Run (services & jobs) |
| VM Images / Templates | AMI / EC2 Launch Templates | Azure Compute Gallery | Custom Images / Instance Templates |

### Serverless & App Platforms

| Capability | AWS | Azure | GCP |
| --- | --- | --- | --- |
| Functions as a Service (FaaS) | AWS Lambda | Azure Functions | Cloud Run functions (Cloud Functions) |
| PaaS Web Apps | Elastic Beanstalk / ECS Express Mode | Azure App Service | App Engine / Cloud Run |
| API Management | Amazon API Gateway | Azure API Management (APIM) | Apigee / API Gateway |
| Batch Processing | AWS Batch | Azure Batch | Cloud Batch |

### Storage (Block / File / Object / Hybrid)

| Capability | AWS | Azure | GCP |
| --- | --- | --- | --- |
| Block Storage (VM Disks) | Amazon EBS | Azure Managed Disks | Persistent Disk / Hyperdisk |
| Shared File Storage (NFS/SMB) | Amazon EFS (NFS) / FSx | Azure Files / Azure NetApp Files | Filestore |
| Object Storage | Amazon S3 | Azure Blob Storage | Cloud Storage (GCS) |
| Archive / Cold Tier | S3 Glacier / Deep Archive | Blob Archive Tier | Archive Storage Class |
| Hybrid Cloud Storage | AWS Storage Gateway | Azure File Sync / Azure Data Box | Cloud Storage + Storage Transfer Service / Cloud Storage FUSE (transfer/mount) |
| Data Migration Appliance | AWS DataSync / AWS Data Transfer Terminal | Azure Data Box | Transfer Appliance |
| Content Delivery Network (CDN) | Amazon CloudFront | Azure Front Door (Standard/Premium) | Cloud CDN |

### Databases & Analytics (OLTP / OLAP / NoSQL / Warehouse / Lake)

| Capability | AWS | Azure | GCP |
| --- | --- | --- | --- |
| Managed Relational DB (OLTP) | Amazon RDS / Aurora | Azure SQL Database / Flexible Server | Cloud SQL / AlloyDB |
| Globally Distributed SQL | Aurora Global Database / Aurora DSQL | Azure Database for PostgreSQL elastic clusters | Spanner |
| NoSQL Document / Key-Value | Amazon DynamoDB | Azure Cosmos DB | Firestore / Bigtable (wide-column) |
| In-Memory Cache | Amazon ElastiCache (Redis/Valkey) | Azure Managed Redis | Memorystore |
| Data Warehouse (OLAP) | Amazon Redshift | Azure Synapse Analytics / Microsoft Fabric | BigQuery |
| Data Lake Storage | Amazon S3 + Lake Formation | Azure Data Lake Storage Gen2 (ADLS) | Cloud Storage + Dataplex Universal Catalog |
| Big Data / Spark Processing | Amazon EMR / AWS Glue | Azure HDInsight / Databricks | Dataproc / Dataflow |
| Managed Graph DB | Amazon Neptune | Azure Cosmos DB (Gremlin) | Spanner Graph |

### Messaging & Eventing

| Capability | AWS | Azure | GCP |
| --- | --- | --- | --- |
| Message Queue (Pull) | Amazon SQS | Azure Queue Storage / Service Bus Queues | Pub/Sub (pull subscriptions) |
| Pub/Sub Messaging (Push) | Amazon SNS | Azure Service Bus Topics / Event Grid | Cloud Pub/Sub (push subscriptions) |
| Real-Time Data Streaming | Amazon Kinesis / MSK (Kafka) | Azure Event Hubs | Pub/Sub + Dataflow / Managed Kafka |
| Event Bus / Routing | Amazon EventBridge | Azure Event Grid | Eventarc |
| Workflow Orchestration | AWS Step Functions | Azure Logic Apps / Durable Functions | Workflows / Cloud Composer (Airflow) |

### Networking & DNS

| Capability | AWS | Azure | GCP |
| --- | --- | --- | --- |
| Virtual Network | Amazon VPC | Azure Virtual Network (VNet) | Virtual Private Cloud (VPC) |
| Load Balancers | ELB (ALB / NLB / GWLB) | App Gateway (L7) / Azure LB (L4) | Cloud Load Balancing (HTTP(S)/TCP/UDP) |
| Managed DNS | Amazon Route 53 | Azure DNS | Cloud DNS |
| Private Dedicated Link | AWS Direct Connect | Azure ExpressRoute | Cloud Interconnect |
| Site-to-Site VPN | AWS Site-to-Site VPN | Azure VPN Gateway | Cloud VPN |
| Private Service Access | AWS PrivateLink | Azure Private Link | Private Service Connect |
| Instance-Level Firewall | Security Groups (stateful) | Network Security Groups (NSG) | VPC Firewall Rules (tag/SA-based) |
| Subnet-Level Firewall | Network ACL (stateless) | NSG (subnet) / Azure Firewall | Hierarchical Firewall Policies / Cloud NGFW |
| Outbound NAT | NAT Gateway | Azure NAT Gateway | Cloud NAT |
| Web Application Firewall (WAF) | AWS WAF | Azure WAF (App GW / Front Door) | Cloud Armor |
| Network Hub / Transit | AWS Transit Gateway | Azure Virtual WAN | Network Connectivity Center |

### Security & Identity

| Capability | AWS | Azure | GCP |
| --- | --- | --- | --- |
| Identity & Access Management | AWS IAM | Microsoft Entra ID + Azure RBAC | Cloud IAM |
| Key Management (KMS) | AWS KMS | Azure Key Vault (Keys) | Cloud KMS |
| Secrets Management | AWS Secrets Manager / SSM Parameter Store | Azure Key Vault (Secrets) | Secret Manager |
| Hardware Security Module | AWS CloudHSM | Azure Managed HSM / Azure Cloud HSM | Cloud HSM |
| DDoS Protection | AWS Shield (Standard / Advanced) | Azure DDoS Protection | Cloud Armor (Adaptive Protection) |
| Threat Detection / Posture | GuardDuty / Security Hub | Microsoft Defender for Cloud | Security Command Center (SCC) |
| Vulnerability / Image Scanning | Amazon Inspector / ECR Scanning | Defender for Containers | Artifact Analysis (Container Analysis) |
| Certificate Management | AWS Certificate Manager (ACM) | Azure Key Vault Certificates | Certificate Manager |

### Cost & FinOps

| Capability | AWS | Azure | GCP |
| --- | --- | --- | --- |
| Cost Analysis & Reporting | AWS Cost Explorer | Azure Cost Management + Billing | Cloud Billing Reports / BigQuery Export |
| Budgets & Alerts | AWS Budgets | Azure Budgets | Cloud Billing Budgets & Alerts |
| Optimization Recommendations | AWS Trusted Advisor / Compute Optimizer | Azure Advisor | Active Assist / Recommender |
| Discount Commitments | Reserved Instances / Savings Plans | Azure Reservations / Savings Plans | Committed Use Discounts (CUDs) |
| Interruptible / Excess Capacity | EC2 Spot Instances | Azure Spot VMs | Spot VMs (Preemptible) |
| Billing Export for BI | Cost & Usage Report (CUR) | Cost Management Exports | Billing Export to BigQuery |

### Observability & DevOps

| Capability | AWS | Azure | GCP |
| --- | --- | --- | --- |
| Logs & Metrics | Amazon CloudWatch | Azure Monitor / Log Analytics | Cloud Logging / Cloud Monitoring |
| Distributed Tracing | AWS X-Ray / CloudWatch Application Signals | Application Insights | Cloud Trace |
| Audit Logs | AWS CloudTrail | Azure Activity Log | Cloud Audit Logs |
| CI/CD Pipelines | CodePipeline / CodeBuild / CodeDeploy | Azure Pipelines / GitHub Actions | Cloud Build / Cloud Deploy |
| Native IaC | AWS CloudFormation / CDK | Azure Bicep / ARM Templates | Infrastructure Manager / Config Connector |
| Managed Prometheus / Grafana | Amazon Managed Service for Prometheus / Amazon Managed Grafana | Azure Monitor managed Prometheus / Grafana | Managed Service for Prometheus |

### AI / ML / GenAI

| Capability | AWS | Azure | GCP |
| --- | --- | --- | --- |
| End-to-End ML Platform | Amazon SageMaker AI | Azure Machine Learning | Vertex AI |
| Foundation Models / GenAI Hub | Amazon Bedrock | Azure OpenAI in Microsoft Foundry | Vertex AI (Gemini / Model Garden) |
| Speech / Vision / Language APIs | Transcribe / Rekognition / Comprehend | Azure AI Speech / Vision / Language | Speech-to-Text / Vision AI / Natural Language |
| Enterprise AI Coding Assistant | Amazon Q Developer | GitHub Copilot | Gemini Code Assist |
| Vector Search | OpenSearch Serverless / Aurora pgvector / S3 Vectors | Azure AI Search | Vertex AI Vector Search |

<a id="docker"></a>

## Docker

Essential Docker CLI commands, Dockerfile best practices, networking, storage, security, Compose, and troubleshooting.

### System & Lifecycle Commands

| Command | Purpose |
| --- | --- |
| docker run -d --name api -p 8080:80 --memory=512m --cpus=1.0 img:1.0 | Pull (if missing), create, and start container in background with limits |
| docker ps -a | List all containers (running and stopped) |
| docker stop <c> / docker kill <c> | Graceful SIGTERM (+ timeout, then SIGKILL) vs immediate SIGKILL |
| docker pause <c> / docker unpause <c> | Freeze/resume all processes inside a container via cgroups freezer |
| docker exec -it <c> sh | Run an interactive shell inside an already running container |
| docker logs -f --tail 100 <c> | Stream live stdout/stderr logs from a container |
| docker inspect <obj> | Return low-level JSON metadata (mounts, network, IP, env, exit code) |
| docker stats | Live CPU, memory, network I/O, and block I/O per container |
| docker events | Real-time daemon event stream (die, oom, start, pull, health_status) |
| docker info / docker system df | Daemon/runtime overview and disk usage across images, containers, volumes |
| docker system prune -af --volumes | Reclaim unused containers, networks, images, and anonymous volumes |

### Images & Dockerfile Patterns

- Order instructions from least-frequently changed (OS packages, lockfiles) to most-frequently changed (app source) to maximize layer cache hits.
- Always pin specific version tags or SHA256 digests in production; avoid mutable :latest tags.
- Prefer COPY for local files; reserve ADD only when auto-extracting local tar archives is explicitly required.
- Combine ENTRYPOINT (exec form) with CMD (default arguments) so callers can override args without replacing the binary.
- Always maintain a .dockerignore (exclude .git, node_modules, .env, build artifacts) to shrink build context and prevent leaking secrets.

**Multi-stage + non-root production Dockerfile:**

```dockerfile
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:22-alpine AS runtime
WORKDIR /app
RUN addgroup -S appgrp && adduser -S appuser -G appgrp
COPY --from=builder --chown=appuser:appgrp /app/dist ./dist
COPY --from=builder --chown=appuser:appgrp /app/node_modules ./node_modules
USER appuser
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/health || exit 1
ENTRYPOINT ["node"]
CMD ["dist/server.js"]
```

**Build, tag, and push:**

```bash
docker build -t myorg/api:1.4.0 .
docker tag myorg/api:1.4.0 123456789012.dkr.ecr.us-east-1.amazonaws.com/api:1.4.0
docker push 123456789012.dkr.ecr.us-east-1.amazonaws.com/api:1.4.0
```

### Volumes & Networks

| Concept | Behavior & Command |
| --- | --- |
| Named Volume | Docker-managed persistent storage; portable & safer for prod. `docker volume create db-data` |
| Bind Mount | Maps explicit host path into container; best for local dev hot-reload. `-v $(pwd):/app` |
| tmpfs Mount | In-memory only (Linux); ideal for ephemeral secrets or high-churn temp files |
| Volume Drivers | Extend storage to NFS, AWS EBS, Azure Files, or cloud volumes via plugins |
| Default bridge | Legacy isolated network; NO built-in DNS name resolution between containers |
| User-defined bridge | Isolated per-app network WITH embedded DNS (resolve by container name). `docker network create app-net` |
| host | Shares host network namespace directly (low latency, no port isolation) |
| none | Disables all networking (loopback only) for maximum isolation |
| overlay | Multi-host container networking used by Docker Swarm / distributed clusters |
| macvlan | Assigns a MAC address to container so it appears as a physical device on LAN |
| Multi-network attach | Attach a running container to a second network with `docker network connect net2 api` |

### Security & Trivy Scanning

- Run as non-root (USER) and use read-only root filesystems (--read-only) with tmpfs for writable paths.
- Drop all Linux capabilities by default and add back only what is required (--cap-drop=ALL --cap-add=NET_BIND_SERVICE).
- Prefer minimal base images (Alpine, Distroless, Scratch) to eliminate shells, package managers, and unused CVEs.
- Sign and verify image signatures before deployment with Sigstore Cosign or Notation (AWS Signer on AWS); Docker Content Trust (DOCKER_CONTENT_TRUST=1) is retired.
- Never bake credentials into ENV/ARG layers; inject secrets at runtime via orchestrator secrets or mount files.
- Scan images in CI on every build and fail pipelines on unpatched HIGH/CRITICAL CVEs.

**Hardened run & Trivy CVE scan:**

```bash
docker run -d --read-only --cap-drop=ALL --security-opt=no-new-privileges:true \
  --tmpfs /tmp -p 8080:8080 myorg/api:1.4.0

trivy image --severity HIGH,CRITICAL --exit-code 1 myorg/api:1.4.0
trivy image --ignore-unfixed --format table myorg/api:1.4.0
```

### Docker Compose

**Common Compose workflow:**

```bash
docker compose up -d --build          # Build images & start stack detached
docker compose ps                     # Show service status
docker compose logs -f api            # Tail logs for one service
docker compose exec api sh            # Shell into service container
docker compose down -v                # Stop & remove containers, networks, and volumes
```

**Minimal compose.yaml with .env substitution:**

```yaml
services:
  api:
    build: .
    ports: ["${API_PORT:-8080}:8080"]
    env_file: .env
    depends_on:
      db:
        condition: service_healthy
    networks: [backend]
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes: [pgdata:/var/lib/postgresql/data]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      retries: 5
    networks: [backend]
volumes:
  pgdata:
networks:
  backend:
```

### Troubleshooting Checklist

| Symptom | First Checks & Fix |
| --- | --- |
| Container exits immediately (Exited 0/1) | Check `docker logs <c>` and `docker inspect <c> --format='{{.State.ExitCode}}'` — PID 1 exited |
| Exit code 137 (SIGKILL / OOM) | Check `docker inspect <c> --format='{{.State.OOMKilled}}'` and `docker events`; raise `--memory` or fix leak |
| Exit code 125 / 126 / 127 | 125=the docker run command itself failed (bad flag or daemon error), 126=permission/not executable, 127=command not found in PATH |
| Port already allocated | Verify host listener (`ss -tulpn` / `netstat`) or change `-p <host>:<container>` mapping |
| Cannot resolve container name | Containers are on default bridge or different networks; move both to a user-defined bridge |
| Permission denied on bind mount | UID/GID mismatch between host directory and non-root container user |

<a id="kubernetes"></a>

## Kubernetes

High-frequency kubectl commands, workloads, networking, storage, security, scheduling, observability, and GitOps.

### Core kubectl Commands

**Daily inspection, apply, rollout & debug:**

```bash
kubectl get pods -A -o wide
kubectl get deploy,svc,ing -n prod
kubectl describe pod <pod> -n prod
kubectl logs -f <pod> -c <container>
kubectl logs <pod> -c <container> --previous
kubectl exec -it <pod> -n prod -- sh
kubectl apply -f manifests/ --dry-run=server
kubectl rollout status deploy/api -n prod
kubectl rollout undo deploy/api -n prod
kubectl port-forward svc/api 8080:80 -n prod
kubectl top nodes && kubectl top pods -n prod
```

### Workloads & Scaling

| Object | When to Use | Key Trait |
| --- | --- | --- |
| Pod | Atomic scheduling unit (1+ tightly coupled containers) | Ephemeral IP; shared net/IPC/volumes |
| Deployment | Stateless apps (APIs, web servers) | Manages ReplicaSets, rolling updates & rollbacks |
| StatefulSet | Stateful apps (Kafka, Postgres, ZooKeeper) | Stable pod ordinal IDs, headless DNS, per-pod PVCs |
| DaemonSet | Node-level agents (Fluent Bit, Datadog, CNI) | Runs exactly one Pod per matching node |
| Job / CronJob | Batch tasks / scheduled jobs | Runs to completion; CronJob creates Jobs on schedule |
| HPA | Scale pod replica count on CPU/mem/custom metrics | Horizontal scaling; needs metrics-server or KEDA |
| VPA | Right-size pod CPU/memory requests & limits | Vertical scaling; avoid conflicting with HPA on CPU/mem |
| Cluster Autoscaler / Karpenter | Scale worker nodes up/down on unschedulable pods | Karpenter provisions right-sized nodes faster without ASGs |

### Services, Ingress & Gateway API

| Resource | Layer / Scope | Key Interview Distinction |
| --- | --- | --- |
| ClusterIP (default) | Internal cluster L4 | Virtual IP + DNS: `<svc>.<ns>.svc.cluster.local` |
| NodePort | Node IP:30000–32767 | Opens static port on every node; basic external access |
| LoadBalancer | Cloud external L4 LB | Provisions one cloud LB per Service (costly at scale) |
| ExternalName | DNS CNAME alias | Maps Service name to an external FQDN without proxying |
| Headless (clusterIP: None) | Direct pod DNS records | Returns individual pod IPs; used by StatefulSets |
| Ingress | Cluster HTTP/HTTPS L7 routing | Needs Ingress Controller (e.g. AWS Load Balancer Controller or Traefik; community ingress-nginx retired Mar 2026, new work → Gateway API); limited RBAC |
| Gateway API | Modern role-oriented L4/L7 routing | Separates GatewayClass (infra), Gateway (ops), HTTPRoute (dev); native header/weight splits |

### Storage, ConfigMaps & Secrets

- Static provisioning: admin pre-creates PV; user creates PVC to bind. Dynamic provisioning: user creates PVC referencing a StorageClass; CSI driver provisions PV automatically.
- Access modes: ReadWriteOnce (RWO, block like EBS), ReadOnlyMany (ROX), ReadWriteMany (RWX, shared file like EFS/Azure Files/Filestore).
- Reclaim policies: Retain (safe for prod data), Delete (deletes backing disk when PVC deleted).
- ConfigMaps hold non-sensitive config; Secrets are only base64-encoded by default — enable encryption at rest (KMS) and prefer External Secrets Operator or CSI Secrets Store.
- Env-var ConfigMap/Secret updates do NOT propagate to running pods until restart; volume-mounted updates propagate eventually (~kubelet sync delay), except when using subPath.

### Security & RBAC

- ServiceAccounts give pods an identity inside the cluster; disable automountServiceAccountToken when a pod doesn't call the K8s API.
- RBAC: Role + RoleBinding are namespace-scoped; ClusterRole + ClusterRoleBinding are cluster-wide (or reused across namespaces via RoleBinding).
- NetworkPolicy enforces L3/L4 pod-to-pod ingress/egress firewall rules (requires a supporting CNI like Calico or Cilium). Pods are open by default until selected.
- Pod Security Admission (PSA) enforces Pod Security Standards (PSS) profiles: Privileged, Baseline, and Restricted (replacing deprecated PodSecurityPolicy).
- SecurityContext enforces least privilege at pod/container level: runAsNonRoot, allowPrivilegeEscalation: false, readOnlyRootFilesystem: true, capabilities.drop: [ALL].

**Default-deny ingress NetworkPolicy:**

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-ingress
  namespace: prod
spec:
  podSelector: {}
  policyTypes: ["Ingress"]
```

### Scheduling & Node Maintenance

| Mechanism | Effect |
| --- | --- |
| nodeSelector | Simple exact key=value hard match to place pods on labeled nodes |
| Node Affinity | Expressive rules (In, NotIn, Exists) with hard (required) or soft (preferred) modes |
| Pod Affinity / Anti-Affinity | Co-locate pods with peers (low latency) or spread across nodes/zones (HA) |
| Taints & Tolerations | Node repels pods unless pod carries matching toleration (NoSchedule, PreferNoSchedule, NoExecute) |
| PodDisruptionBudget (PDB) | Caps voluntary disruptions (minAvailable / maxUnavailable) during drains & upgrades |
| kubectl cordon <node> | Marks node SchedulingDisabled; existing pods keep running |
| kubectl drain <node> --ignore-daemonsets --delete-emptydir-data | Cordons node and safely evicts pods respecting PDBs |

### Troubleshooting & Observability

| Pod Status | Likely Cause & Next Step |
| --- | --- |
| Pending | Insufficient CPU/mem, taint mismatch, unbound PVC, or affinity conflict — run `kubectl describe pod` Events |
| ImagePullBackOff / ErrImagePull | Wrong tag, private registry without imagePullSecret, or network block |
| CrashLoopBackOff | App exits repeatedly, bad env/config, or failing liveness probe — inspect `kubectl logs --previous` |
| OOMKilled (Exit 137) | Container exceeded memory limit; check usage and raise memory limit or fix leak |
| Running but 0/1 Ready | Readiness probe failing; traffic won't route until probe succeeds |

- Probes: startupProbe (slow boot), readinessProbe (controls Service endpoint membership), livenessProbe (restarts deadlocked containers).
- CRI (containerd/CRI-O), CNI (Calico/Cilium/Flannel), CSI (EBS/Azure Disk/PD drivers) decouple Kubernetes from concrete runtimes, networks, and storage.
- OpenTelemetry provides vendor-neutral SDKs & Collector to ship metrics, logs, and traces to Prometheus, Grafana, Tempo/Jaeger, or cloud backends.

### Helm, Kustomize & GitOps (Argo CD)

| Tool | Primary Role | Key Trade-off |
| --- | --- | --- |
| Helm | Package manager with Go templates, charts & releases | Great for third-party apps & versioning; complex templates can hurt readability |
| Kustomize | Template-free overlays built into kubectl (-k) | Clean, readable base + env patches; no built-in release/rollback history |
| Argo CD | Declarative GitOps controller syncing Git → cluster | Continuous drift detection, automated self-heal, PR-audited rollbacks |

<a id="terraform"></a>

## Terraform

Core Terraform CLI workflow, state & remote backend operations, HCL patterns, workspaces, and security best practices.

### Core Workflow Commands

| Command | Purpose |
| --- | --- |
| terraform init | Initialize working dir, download providers/modules, configure backend (-migrate-state / -reconfigure) |
| terraform fmt -recursive | Format HCL files to canonical style |
| terraform validate | Verify syntax and internal type/attribute consistency (offline) |
| terraform plan -out=tfplan | Compute execution diff (refresh → compare desired vs known) and save exact plan |
| terraform apply tfplan | Execute the reviewed plan deterministically without re-prompting |
| terraform destroy | Tear down all managed resources tracked in current state |
| terraform output / console | Print outputs or interactively evaluate HCL expressions |
| terraform import <addr> <id> | Bring an existing unmanaged resource under Terraform state control (prefer an `import {}` block, Terraform 1.5+) |
| terraform taint / -replace=<addr> | Prefer `apply -replace=<addr>` (modern replacement for deprecated taint) |

### State & Remote Backend Operations

| Command | Use Case |
| --- | --- |
| terraform state list | List all resource addresses tracked in state |
| terraform state show <addr> | Inspect all attributes of a single resource in state |
| terraform state mv <src> <dst> | Rename or move resource into a module without destroying it |
| terraform state rm <addr> | Stop managing a resource in Terraform without deleting the cloud object |
| terraform force-unlock <LOCK_ID> | Release a stuck state lock after confirming no active run exists |
| terraform init -migrate-state | Migrate local terraform.tfstate to a configured remote backend |

- Three states: Desired (HCL code), Known (terraform.tfstate), and Actual (real cloud resources).
- Remote backends: S3 (+ native S3 `use_lockfile = true` — experimental in Terraform 1.10, GA in 1.11 where `dynamodb_table` is deprecated), Azure Storage Blob (built-in lease locking), GCS (built-in object locking), HCP Terraform.
- Always enable versioning, server-side encryption, and least-privilege access on state storage — state can contain plaintext secrets!

### HCL Patterns (Backend, Variables, Locals, Data & Modules)

**Remote backend, variable vs local, data source & remote state:**

```hcl
terraform {
  required_version = ">= 1.11"
  backend "s3" {
    bucket       = "my-tf-state-prod"
    key          = "network/terraform.tfstate"
    region       = "us-east-1"
    encrypt      = true
    use_lockfile = true # experimental in 1.10, GA in 1.11
  }
}

variable "env" {
  type = string
}

locals {
  name_prefix = "payments-${var.env}"
  common_tags = { Environment = var.env, ManagedBy = "terraform" }
}

data "terraform_remote_state" "vpc" {
  backend = "s3"
  config = {
    bucket = "my-tf-state-prod"
    key    = "vpc/terraform.tfstate"
    region = "us-east-1"
  }
}

module "app_cluster" {
  source  = "./modules/eks"
  name    = local.name_prefix
  vpc_id  = data.terraform_remote_state.vpc.outputs.vpc_id
  tags    = local.common_tags
}
```

### Workspaces & Troubleshooting

| Command / Scenario | Guidance |
| --- | --- |
| terraform workspace new staging | Creates an isolated state file for the same config (good for ephemeral dev/test envs) |
| terraform workspace list / select prod | Switch active workspace; reference via `${terraform.workspace}` |
| Separate folders vs Workspaces | Use separate root folders/repos for prod vs non-prod when accounts, backends, or RBAC differ |
| Drift detected out-of-band | Run `plan` to spot changes; either revert in cloud or align HCL (`plan -refresh-only` to sync state) |
| Provider auth failure | Prefer OIDC / IAM Roles / Managed Identity / Workload Identity over long-lived static keys |

### Best Practices & Security

- Pin Terraform CLI and provider versions with `required_providers` and commit `.terraform.lock.hcl` to Git.
- Split state by blast radius (network, data, compute) rather than putting an entire company in one monolithic state file.
- Never hardcode secrets in `.tf` or `.tfvars`; mark sensitive variables/outputs with `sensitive = true` and read secrets from KMS/Secrets Manager/Key Vault.
- Run `terraform fmt`, `validate`, `tflint`, and security scanners (`checkov` / `trivy config`) on every PR before `plan`.
- Use provisioners (`remote-exec`, `local-exec`) only as a last resort; prefer immutable images (Packer) and user_data/cloud-init.
- Never edit `terraform.tfstate` by hand and never commit `.tfstate` or `*.tfplan` files to Git.

<a id="git"></a>

## Git

Core Git workflow, internals, branching strategy comparison, stash/cherry-pick/bisect, safe recovery, and hooks.

### Daily Workflow & Internals

| Command | What Happens |
| --- | --- |
| Working Tree → Staging → Local → Remote | Edit → `git add` (writes blob to .git/objects + updates index) → `git commit` (creates tree + commit) → `git push` |
| git status -sb / git diff --staged | Short branch status and diff of what will go into the next commit |
| git log --oneline --graph --decorate -n 15 | Compact visual commit history across branches and tags |
| git cat-file -t <sha> / -p <sha> | Inspect internal Git object type (blob, tree, commit, tag) and contents |
| git fetch --prune vs git pull | fetch updates remote-tracking refs safely; pull runs fetch + merge (or rebase with --rebase) |
| git clone vs fork | clone copies repo locally; fork creates your own server-side copy (e.g., on GitHub) for PR workflows |

### Branching & Merging Strategies

| Strategy | Branches & Cadence | Best For | Trade-off |
| --- | --- | --- | --- |
| Gitflow | main, develop, feature/*, release/*, hotfix/* | Scheduled, versioned releases (enterprise/SDKs) | Heavy merge overhead; slower CI/CD feedback |
| GitHub Flow | main + short-lived feature branches via PR | Continuous delivery web apps & SaaS teams | Simple and fast; assumes main is always deployable |
| Trunk-Based Dev (TBD) | Direct/tiny PRs to main daily + feature flags | High-velocity DevOps/CI teams releasing many times/day | Requires strong automated tests & feature-flag discipline |
| Fast-forward merge | Moves branch pointer forward (no merge commit) | Linear history when base branch hasn't diverged | Loses grouping context of feature branch |
| Merge commit (--no-ff) | Creates new commit with 2 parents | Preserving explicit feature merge boundaries | Noisier graph if overused |

### Stash, Cherry-Pick, Tags & Bisect

**High-value day-to-day tools:**

```bash
git stash push -u -m "wip auth"      # Save tracked + untracked changes
git stash pop                         # Apply & remove top stash

git cherry-pick <commit-sha>          # Copy one specific commit (e.g. hotfix) to current branch

git tag -a v2.1.0 -m "Release 2.1.0"  # Annotated tag (stores tagger, date, message)
git push origin v2.1.0                # Push tag explicitly

git bisect start && git bisect bad    # Binary search to find regression commit
git bisect good v2.0.0
# ...test each checkout, mark good/bad, or run: git bisect run npm test
git bisect reset                      # Return to original HEAD
```

### Undo & Recovery (restore / revert / reset / reflog)

| Command | Scope & Safety |
| --- | --- |
| git restore <file> | Discard unstaged edits in working tree (safe for committed work; loses uncommitted edits) |
| git restore --staged <file> | Unstage a file back to working tree without losing changes |
| git revert <sha> | Create a NEW inverse commit; SAFE for shared/pushed branches |
| git reset --soft HEAD~1 | Undo commit, keep changes staged (rewrite history — local/unpushed branches only) |
| git reset --mixed HEAD~1 | Default: undo commit & unstage, keep changes in working tree |
| git reset --hard HEAD~1 | Discard commit, staging, AND working tree edits (destructive!) |
| git reflog | Shows recent HEAD movements so you can recover 'lost' commits or detached HEAD work |
| git switch -c fix-branch | Save commits made while in detached HEAD onto a real branch |

### Config, Aliases & Hooks

**Useful aliases, .gitignore & commit-msg hook:**

```bash
git config --global alias.st "status -sb"
git config --global alias.lg "log --oneline --graph --decorate -n 20"
git config --global pull.rebase true

# .gitignore examples
node_modules/
.env
*.tfstate
*.tfstate.*
.terraform/

# .git/hooks/commit-msg (chmod +x) — enforce Conventional Commits
#!/bin/sh
grep -qE '^(feat|fix|chore|docs|refactor|test|ci)(\(.+\))?: .{5,}' "$1" || {
  echo "ERROR: Commit message must follow Conventional Commits (e.g., feat(api): add health endpoint)"
  exit 1
}
```

<a id="devops"></a>

## DevOps

CI/CD evolution & deployment strategies, IaC comparison, observability pillars, reliability math, and Shift-Left security.

### CI/CD Evolution & Deployment Strategies

| Stage / Strategy | How It Works | Key Benefit / Risk |
| --- | --- | --- |
| Waterfall → Agile → DevOps | Big-bang phases → iterative sprints → shared dev/ops ownership + automation | Shorter feedback loops, lower deployment risk |
| Continuous Integration (CI) | Every commit triggers build, unit tests, lint, scan & artifact publish | Catches integration bugs early on small diffs |
| Continuous Delivery (CD) | Every passing build is prod-ready; manual approval gate before prod | Fast, safe releases with human/compliance control |
| Continuous Deployment (CD) | Every passing build deploys automatically to prod with zero manual gate | Maximum velocity; demands high test & observability maturity |
| Rolling Update | Replaces instances/pods incrementally in small batches | Zero downtime, no extra capacity; mixed versions live briefly |
| Blue-Green | Two identical envs; switch router/LB from Blue (old) to Green (new) | Instant rollback; temporarily doubles compute cost |
| Canary | Route 1%→10%→50%→100% traffic to new version while monitoring SLOs | Minimizes blast radius on real traffic; needs smart routing/metrics |
| Feature Flags | Decouple code deploy from feature release via runtime toggles | Instant kill switch and progressive A/B rollouts |

### IaC Tools Comparison

| Tool | Primary Role | Language / Model | State & Scope |
| --- | --- | --- | --- |
| Terraform / OpenTofu | Infrastructure provisioning | HCL (declarative) | Explicit state file; multi-cloud & SaaS providers |
| Ansible | Configuration management & app setup | YAML (declarative/procedural) | Agentless (SSH/WinRM); no state file (convergent modules) |
| CloudFormation / Bicep | Cloud-native provisioning | YAML/JSON or Bicep (declarative) | State managed by AWS/Azure; deep native integration |
| Pulumi | Infrastructure provisioning | TypeScript/Python/Go/C# | Full programming language logic; managed or self-hosted state |

### Observability Pillars & OpenTelemetry

| Pillar | Answers | Example Tools |
| --- | --- | --- |
| Metrics | Is there a problem & how big? (numeric time-series: latency, error rate, CPU) | Prometheus, CloudWatch, Azure Monitor, Cloud Monitoring |
| Logs | What specifically happened? (structured timestamped events) | Loki, Elasticsearch/OpenSearch, Fluent Bit, Cloud Logging |
| Traces | Where in the request path is the latency/error? (spans + trace IDs) | Tempo, Jaeger, AWS X-Ray, Cloud Trace, App Insights |
| OpenTelemetry (OTel) | How to avoid vendor lock-in? (unified SDKs, APIs & Collector) | Auto-instruments apps once; exports to any backend |

### Reliability Metrics (SLI / SLO / SLA, RTO / RPO & Availability)

| Metric / Tier | Definition / Allowed Downtime |
| --- | --- |
| SLI (Indicator) | Measured metric of user experience (e.g., % HTTP 2xx responses < 300 ms) |
| SLO (Objective) | Internal reliability target for an SLI (e.g., 99.9% over 30 days → 43.2m error budget) |
| SLA (Agreement) | External contract with customers (usually looser than SLO; carries financial credits) |
| RTO (Recovery Time Objective) | Maximum acceptable downtime after a disaster before service must be restored |
| RPO (Recovery Point Objective) | Maximum acceptable data loss measured in time (drives backup/replication frequency) |
| 99% (Two Nines) | 3.65 days / year  \|  7.2 hours per 30 days |
| 99.9% (Three Nines) | 8.76 hours / year  \|  43.2 minutes per 30 days |
| 99.95% | 4.38 hours / year  \|  21.6 minutes per 30 days |
| 99.99% (Four Nines) | 52.6 minutes / year  \|  4.32 minutes per 30 days |
| 99.999% (Five Nines) | 5.26 minutes / year  \|  25.9 seconds per 30 days |

### Container & Cloud Security Checklist (Shift-Left)

- Code & Commit: pre-commit secret scanning (gitleaks), branch protection, PR reviews, signed commits.
- CI Build: SAST (Semgrep/SonarQube), dependency SCA (Snyk/Dependabot), IaC scanning (Checkov/Trivy config), SBOM generation.
- Container Registry: minimal distroless/Alpine images, Trivy image CVE scan gate, sign and verify with Sigstore Cosign or Notation (AWS Signer on AWS).
- Deploy & Runtime: least-privilege IAM/RBAC, non-root + dropped capabilities, NetworkPolicies, PSA Restricted, WAF + DDoS protection.
- Data & Audit: KMS-managed encryption at rest, TLS 1.3 in transit, immutable audit logs (CloudTrail / Activity Log / Cloud Audit Logs).

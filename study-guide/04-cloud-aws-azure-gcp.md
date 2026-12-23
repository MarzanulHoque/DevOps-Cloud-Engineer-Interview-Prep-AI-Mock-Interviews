# 04 — Cloud Engineering: AWS, Azure & Google Cloud (Sections 10–11)

> **Syllabus scope:** Section 10 (*Cloud Core — Compute, Storage & Databases*) and Section 11 (*Cloud Advanced — Async, Networking, Cost/FinOps, AI/ML & Security*).  
> **Companion resources:** [Cheat Sheet → AWS / Azure / GCP Matrix](08-cheatsheets.md#cloud-matrix) · [Mock Interviews (`s16-rp01..10`)](07-mock-interview-playbook.md#cloud-rounds) · [Progress Tracker](../PROGRESS.md)

---

## 1. Foundations: Regions, Zones, Edge & Deployment Models

- **Region:** Independent geographic area containing multiple isolated data centers. Choose regions for **latency**, **data residency/compliance (GDPR)**, and **pricing/service availability**.
- **Availability Zone (AZ):** One or more physically separated data centers inside a region with independent power, cooling, and networking linked by low-latency fiber (<2 ms). Deploy HA workloads across **2–3 AZs**.
- **Edge Locations / PoPs:** Global caching/CDN/DNS endpoints close to end users (CloudFront, Azure Front Door, Cloud CDN) to cut latency and absorb DDoS traffic before it hits origin regions.

| Deployment Model | Where Workloads Run | Typical Driver | Trade-Off |
|---|---|---|---|
| **On-Premises** | Company-owned data centers | Legacy hardware, extreme air-gap/sovereignty | High CapEx, slow provisioning, full ops burden |
| **Hybrid Cloud** | On-prem connected to public cloud (VPN / Direct Connect / ExpressRoute / Interconnect) | Gradual migration, local latency + cloud burst | Network complexity & dual security posture |
| **Multi-Cloud** | Two or more public clouds (e.g., AWS + GCP) | Best-of-breed services, M&A, avoiding single-vendor lock-in | Harder IAM/networking/FinOps; avoid "lowest common denominator" over-engineering |

### Service Models: IaaS → PaaS → SaaS → Serverless

| Model | You Manage | Provider Manages | Examples (AWS / Azure / GCP) |
|---|---|---|---|
| **IaaS** | OS, runtime, app, data, patching | Physical servers, virtualization, storage, network | EC2 / Azure VMs / Compute Engine |
| **PaaS** | App code & data | OS, runtime patching, scaling, HA plumbing | Elastic Beanstalk / App Service / App Engine |
| **Serverless** | App code & event triggers | Zero servers, scale-to-zero, per-request billing | Lambda & Fargate / Functions & Container Apps / Cloud Functions & Cloud Run |
| **SaaS** | Users, config, data | Everything else | Microsoft 365, Google Workspace, Salesforce, Datadog |

---

## 2. Virtualization & Compute Options

**Virtualization** uses a **hypervisor** (e.g., AWS Nitro, Hyper-V, KVM) to carve one physical host into multiple isolated Virtual Machines with virtual CPU, RAM, NICs, and disks.

| Compute Pattern | AWS | Azure | GCP | When to Pick |
|---|---|---|---|---|
| **Virtual Machines** | EC2 | Azure VMs | Compute Engine (GCE) | Full OS control, legacy apps, custom kernels |
| **VM Auto Scaling** | Auto Scaling Groups (ASG) | VM Scale Sets (VMSS) | Managed Instance Groups (MIG) | Elastic VM fleets across AZs |
| **Managed Kubernetes** | Amazon EKS | Azure AKS | Google GKE | Multi-service microservices, K8s ecosystem |
| **Serverless Containers** | Fargate (ECS/EKS) | Container Apps / ACI | Cloud Run | Containerized APIs/jobs without node ops |
| **Functions (FaaS)** | AWS Lambda | Azure Functions | Cloud Run functions (Functions) | Short event-driven glue, webhooks, cron |
| **IaC / Platform Native** | CloudFormation / CDK | ARM / Bicep | Infrastructure Manager / Config Connector | Provider-native declarative provisioning |

*(VM architecture essentials: match instance family to workload — general-purpose, compute-optimized, memory-optimized, GPU/accelerated — and combine On-Demand baseline + Reserved/Savings Plans + Spot/Preemptible VMs for fault-tolerant batch jobs.)*

---

## 3. Reliability: Availability, Durability, Consistency, RTO & RPO

- **Availability** (*uptime %*): Probability the system is serving requests right now.
  - `99.9%` ("three nines") ≈ **43.8 min/month** downtime
  - `99.95%` ≈ **21.9 min/month**
  - `99.99%` ("four nines") ≈ **4.4 min/month**
  - `99.999%` ("five nines") ≈ **26 sec/month**
  - *Series components multiply!* Two 99.9% dependencies in series → `0.999 × 0.999 = 99.8%`. Redundancy in parallel boosts availability.
- **Durability** (*data survival*): Probability stored bytes are *not* lost over a year (e.g., S3 Standard offers **11 nines = 99.999999999%** durability — *distinct* from availability, which is ~99.99%).
- **Consistency:**
  - **Strong consistency:** Every read sees the latest committed write (e.g., RDBMS, Spanner, Aurora DSQL, S3 strong read-after-write).
  - **Eventual consistency:** Reads converge after replication lag (lower latency & higher availability during partitions — CAP theorem trade-off).
- **RTO vs RPO (Disaster Recovery):**
  - **RPO (Recovery Point Objective):** *Maximum acceptable data loss* measured in **time** (drives backup frequency / replication lag).
  - **RTO (Recovery Time Objective):** *Maximum acceptable downtime* to restore service (drives DR tier: Backup & Restore → Pilot Light → Warm Standby → Active-Active Multi-Region).

```text
Last Good Backup ◄──── RPO (data lost) ────► [ Outage ] ◄──── RTO (downtime) ────► Service Restored
```

---

## 4. Storage, Databases & Data Analytics

### Block vs File vs Object vs Hybrid Storage

| Type | Interface / Access | Best Fit | AWS | Azure | GCP |
|---|---|---|---|---|---|
| **Block** | Raw mounted disk attached to 1 VM (low latency, IOPS) | Databases, OS boot volumes | EBS | Azure Managed Disks | Persistent Disk / Hyperdisk |
| **File** | Shared POSIX/NFS or SMB filesystem across many VMs/Pods | CMS assets, shared app configs, lift-and-shift | EFS / FSx | Azure Files / NetApp Files | Filestore |
| **Object** | Flat bucket + REST/HTTP API, metadata, lifecycle tiers | Backups, static sites, data lakes, logs, media | S3 (+ Glacier) | Blob Storage (+ Archive) | Cloud Storage (+ Archive) |
| **Hybrid / Migration** | On-prem edge sync or physical transfer appliances | Large offline migrations & branch-office caching | DataSync / Snowball Edge / Storage Gateway | Azure File Sync / Data Box | Storage Transfer Service / Transfer Appliance |

*(Note: **Data formats** — CSV, JSON, Parquet, ORC, Avro — describe how bytes are structured inside storage; **data stores** — S3, PostgreSQL, DynamoDB, BigQuery — provide query engines, indexing, ACID, and access patterns.)*

### Databases & Analytics Mapping

| Workload | Characteristics | AWS | Azure | GCP |
|---|---|---|---|---|
| **Relational / OLTP** | Normalized schema, ACID transactions, low-latency row reads/writes | RDS / Aurora / **Aurora DSQL** | Azure SQL / Flexible Server | Cloud SQL / AlloyDB / Spanner |
| **NoSQL (Key-Value / Doc)** | Flexible schema, horizontal partition scale, ms latency | DynamoDB / DocumentDB | Cosmos DB | Firestore / Bigtable |
| **In-Memory Cache** | Sub-ms reads, session/rate-limit/cache layer | ElastiCache (Redis/Valkey) | Azure Managed Redis / Cache for Redis | Memorystore |
| **Data Warehouse (OLAP)** | Columnar, structured SQL analytics over TBs–PBs | Redshift | Synapse / Microsoft Fabric | BigQuery |
| **Data Lake** | Low-cost object storage for raw structured + unstructured data | S3 + Lake Formation / Glue | ADLS Gen2 | Cloud Storage + Dataplex |

**Data Warehouse vs Data Lake:** A **warehouse** is schema-on-write, curated, fast for BI dashboards, and pricier per TB. A **lake** is schema-on-read, stores raw logs/video/JSON/Parquet cheaply, and fuels ML and ad-hoc discovery. Modern **lakehouse** architectures (Iceberg/Delta Lake/Parquet on object storage) combine both.

---

## 5. Asynchronous Communication & Event-Driven Architecture

Synchronous HTTP chains couple availability and amplify latency spikes. Async messaging decouples producers and consumers, absorbs traffic bursts, and improves fault tolerance:

| Pattern | Delivery Model | Best Use Case | AWS | Azure | GCP |
|---|---|---|---|---|---|
| **Queue (Pull)** | 1-to-1 competing consumers; worker pulls & deletes after ack | Background jobs, order processing, DLQ retries | SQS | Service Bus / Storage Queues | Cloud Tasks / Pub/Sub pull |
| **Pub/Sub (Push)** | 1-to-many fan-out to multiple independent subscribers | Broadcasting `OrderPlaced` to email, billing, analytics | SNS | Event Grid / Service Bus Topics | Pub/Sub |
| **Event Streaming** | Ordered, durable append-only log with consumer offsets & replay | Real-time telemetry, CDC, clickstreams, Kafka workloads | Kinesis / MSK | Event Hubs | Pub/Sub / Managed Kafka |
| **Event Bus / Routing** | Rule-based JSON filtering across SaaS & internal services | Cross-domain event choreography | EventBridge | Event Grid | Eventarc |
| **Workflow Orchestration** | Stateful multi-step state machines (retries, branching, human waits) | Long-running sagas, ETL, payment approvals | Step Functions | Logic Apps / Durable Functions | Workflows |

*(Pitfall: Always design consumers to be **idempotent** — distributed queues guarantee **at-least-once** delivery, so duplicates happen! Always attach a **Dead-Letter Queue (DLQ)** + alert.)*

---

## 6. Cloud Networking & DNS

```text
Internet ──► DNS (Route 53 / Azure DNS / Cloud DNS) ──► CDN / WAF (CloudFront / Front Door / Cloud Armor)
                                                               │
                                                        [ Load Balancer ]
                                                               │
   ┌─────────────────────────── VPC / VNet (e.g., 10.10.0.0/16) ───────────────────────────┐
   │  Public Subnet (10.10.1.0/24) ──► Internet Gateway + NAT Gateway                      │
   │  Private Subnet (10.10.10.0/24) ──► App Pods/VMs (outbound via NAT, no public IP)     │
   │  Isolated Data Subnet (10.10.20.0/24) ──► Databases (no internet route at all)        │
   └───────────────────────────────────────────┬───────────────────────────────────────────┘
                                  Private VPN / Direct Connect / ExpressRoute / Interconnect
                                               ▼
                                    On-Premises Data Center
```

- **CIDR planning:** Plan **non-overlapping** CIDR blocks across environments and regions from day one (e.g., prod `10.10.0.0/16`, staging `10.20.0.0/16`) so future VPC peering or hybrid VPN never collides. Remember cloud reserves a few IPs per subnet (AWS reserves 5, Azure reserves 5, GCP reserves 4).
- **Instance-level vs Network-level firewalls:**
  - **Instance-level (stateful):** AWS Security Groups, Azure NIC NSGs, GCP VPC Firewall Rules — return traffic is automatically allowed.
  - **Subnet/Network-level (stateless or broad boundary):** AWS NACLs (stateless — must allow *ephemeral* return ports!), Azure Subnet NSGs / Azure Firewall.
- **Core Networking Matrix:**

| Component | AWS | Azure | GCP |
|---|---|---|---|
| **Virtual Network** | VPC | VNet | VPC (global by default; subnets regional) |
| **NAT / Internet Edge** | IGW + NAT Gateway | NAT Gateway | Cloud NAT |
| **Private Service Access** | VPC Endpoints / PrivateLink | Private Link | Private Service Connect |
| **Dedicated Hybrid Link** | Direct Connect | ExpressRoute | Cloud Interconnect |
| **Global Edge / WAF** | CloudFront + AWS WAF | **Azure Front Door** + WAF | Cloud CDN + Cloud Armor |
| **Managed DNS** | Route 53 | Azure DNS | Cloud DNS |

---

## 7. Cost Management & FinOps

- **CapEx vs OpEx:** On-prem buys hardware upfront (**CapEx**, depreciation, capacity guessing); cloud pays as you go (**OpEx**, elastic scaling, variable bill).
- **TCO (Total Cost of Ownership):** Goes beyond raw VM price — includes data egress, licensing, storage tiers, managed-service premiums, power/cooling (on-prem), and engineering ops time saved.
- **Consumption vs Fixed pricing:** On-demand/serverless charges for actual usage (great for spiky/unknown workloads); **Savings Plans / Reserved Instances / Committed Use Discounts (CUDs)** trade 1- or 3-year commitment for 30–72% off steady-state baseline.
- **FinOps lifecycle:** *Inform* (tag everything: `env`, `team`, `cost-center`, showback) → *Optimize* (right-size, autoscale, Spot, lifecycle-tier cold storage, cut cross-AZ/egress waste, delete zombie volumes/unattached IPs) → *Operate* (budgets, anomaly alerts, unit economics like `$/1k requests`).
- **Native tools:** AWS Cost Explorer / Budgets / Compute Optimizer · Azure Cost Management + Billing / Advisor · GCP Cloud Billing / Recommender / BigQuery billing export.

---

## 8. AI, ML & Generative AI in the Cloud

- **AI vs ML vs GenAI:** **AI** is the broad goal (systems performing tasks requiring intelligence); **ML** learns patterns from data (classification, regression, forecasting); **Generative AI** uses foundation models (LLMs, diffusion) to *generate* new text, code, images, or embeddings.
- **Classic ML lifecycle:** Problem framing → Data ingestion & cleaning → Feature engineering → Training & hyperparameter tuning → Evaluation → Deployment & serving → Drift monitoring & retraining.
- **How GenAI shifted the landscape:** Teams shifted from training custom models from scratch to **foundation model APIs**, **prompt engineering**, **RAG** (Retrieval-Augmented Generation using vector databases for grounded private data), and selective **fine-tuning**, plus new concerns around latency, token cost, hallucination evals, and data privacy/guardrails.
- **Managed AI/ML Platforms:**
  - **AWS:** SageMaker AI (ML lifecycle), Amazon Bedrock (managed foundation models / RAG)
  - **Azure:** Azure Machine Learning, Azure AI Foundry / Azure OpenAI Service
  - **GCP:** Vertex AI (unified ML lifecycle + Gemini foundation models)

---

## 9. Cloud Security & Shift-Left

- **KMS (Key Management Service):** AWS KMS, Azure Key Vault, GCP Cloud KMS — centrally manages cryptographic keys with IAM audit trails, rotation, and envelope encryption (data encryption key encrypts data; KMS master key encrypts the DEK).
- **Encryption at Rest vs In Transit:**
  - *At rest:* Protects disks, buckets, snapshots, DB backups (AES-256 + KMS/CMK).
  - *In transit:* Protects bytes on the wire via **TLS 1.2/1.3** and **mTLS** inside clusters/service meshes.
- **DDoS protection:** Absorb volumetric/protocol floods at the edge using CDN + Anycast + L3/L4 protection (AWS Shield, Azure DDoS Protection, Google Cloud Armor) + rate limiting.
- **OWASP Top 10 & WAF:** A **WAF** (Web Application Firewall) inspects L7 HTTP/HTTPS traffic to block SQLi, XSS, bot bursts, and known exploits—it is a defense-in-depth shield, **not** a substitute for fixing insecure code!
- **Shift-Left Security:** Catch CVEs, leaked secrets, IaC misconfigs (e.g., public S3 bucket), and OWASP bugs early in **IDE → PR → CI** (pre-commit, SAST, SCA, Trivy/Checkov/tfsec) rather than after production deploy.

---

## 10. Quick Links to Cloud Mock Interviews

Practice all 10 rounds in [07-mock-interview-playbook.md](07-mock-interview-playbook.md#cloud-rounds):

- [Part 1: Foundations & Deployment Models (`s16-rp01`)](07-mock-interview-playbook.md#s16-rp01)
- [Part 2: Virtualization & Compute (`s16-rp02`)](07-mock-interview-playbook.md#s16-rp02)
- [Part 3: Storage (`s16-rp03`)](07-mock-interview-playbook.md#s16-rp03)
- [Part 4: Databases & Data Analytics (`s16-rp04`)](07-mock-interview-playbook.md#s16-rp04)
- [Part 5: Availability, Durability & DR (`s16-rp05`)](07-mock-interview-playbook.md#s16-rp05)
- [Part 6: Networking (`s16-rp06`)](07-mock-interview-playbook.md#s16-rp06)
- [Part 7: Async & Event-Driven (`s16-rp07`)](07-mock-interview-playbook.md#s16-rp07)
- [Part 8: Cloud Security (`s16-rp08`)](07-mock-interview-playbook.md#s16-rp08)
- [Part 9: Cost Management & FinOps (`s16-rp09`)](07-mock-interview-playbook.md#s16-rp09)
- [Part 10: AI, ML & Generative AI (`s16-rp10`)](07-mock-interview-playbook.md#s16-rp10)

---

## 11. Spoken-Ready Interview Q&A

**Q1: Explain Availability vs Durability and RTO vs RPO using a real example.**  
*A:* Durability asks *"will my data still exist?"* — S3's 11 nines durability means it replicates bytes across multiple AZs so files practically never vanish. Availability asks *"can users reach it right now?"* — if a DB has a 4-hour outage, availability dropped even if zero rows were lost. For DR, **RPO** is how much data loss the business accepts (e.g., 5 minutes drives continuous WAL/binlog replication), and **RTO** is how fast we must be back online (e.g., 15 minutes means warm standby or active-active rather than restoring cold backups overnight).

**Q2: When would you pick a Queue vs Pub/Sub vs Streaming?**  
*A:* I pick a **queue** (SQS, Service Bus) for 1-to-1 background work where each task is processed once and failed messages land in a DLQ. I pick **Pub/Sub** (SNS, Event Grid, GCP Pub/Sub) to fan out a single event to many independent downstream services. I pick **streaming** (Kinesis/MSK, Event Hubs, Managed Kafka) when message order, high throughput, and the ability for consumers to replay historical offsets matter.

**Q3: How do you cut a team's cloud bill by 25% without hurting reliability?**  
*A:* First I enforce tagging and inspect the top spend drivers in Cost Explorer / Azure Cost Management / Billing Export. Typical fast wins are deleting orphaned disks/snapshots/idle load balancers, right-sizing over-provisioned VMs and K8s requests, moving dev/staging off 24×7 onto scheduled shutdowns, applying object lifecycle policies to cold logs, and buying Savings Plans / CUDs only *after* right-sizing the steady baseline.

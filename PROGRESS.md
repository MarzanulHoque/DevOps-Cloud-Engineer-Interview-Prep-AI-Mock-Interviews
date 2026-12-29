# DevOps & Cloud Engineer Interview Prep — Progress Tracker

> Auto-generated from [`app/data/curriculum.json`](app/data/curriculum.json) and [`app/data/flashcards.json`](app/data/flashcards.json) by [`scripts/generate-docs.mjs`](scripts/generate-docs.mjs). Do not edit manually; re-run `node scripts/generate-docs.mjs` after data changes.

**Course Baseline:** *DevOps & Cloud Engineer Interview Prep (AI Mock Interviews)*  
**Totals:** 19 sections · 371 items (320 lectures + 51 Role Plays) · 17 `[Meta]` items · 24h 37m video · 162 flashcards  
**Quick Links:** [README](README.md) · [Mock Interview Playbook](study-guide/07-mock-interview-playbook.md) · [Cheat Sheets](study-guide/08-cheatsheets.md)

## Summary by Domain

| Domain | Sections | Items | Lectures | Role Plays | Meta | Flashcards | Study Guide |
|---|---:|---:|---:|---:|---:|---:|---|
| Introduction | 1 | 1 | 1 | 0 | 0 | 0 | [01-devops-fundamentals.md](study-guide/01-devops-fundamentals.md) |
| DevOps Fundamentals | 2 | 9 | 9 | 0 | 1 | 14 | [01-devops-fundamentals.md](study-guide/01-devops-fundamentals.md) |
| Docker | 3, 4, 5, 6, 14 | 82 | 73 | 9 | 5 | 32 | [02-docker.md](study-guide/02-docker.md) |
| Kubernetes | 7, 8, 9, 15 | 129 | 108 | 21 | 5 | 46 | [03-kubernetes.md](study-guide/03-kubernetes.md) |
| AWS, Azure & GCP Cloud | 10, 11, 16 | 71 | 61 | 10 | 3 | 32 | [04-cloud-aws-azure-gcp.md](study-guide/04-cloud-aws-azure-gcp.md) |
| Terraform & IaC | 12, 17 | 45 | 39 | 6 | 2 | 22 | [05-terraform-iac.md](study-guide/05-terraform-iac.md) |
| Git & GitHub | 13, 18 | 33 | 28 | 5 | 1 | 16 | [06-git-github.md](study-guide/06-git-github.md) |
| Career & Wrap-Up | 19 | 1 | 1 | 0 | 0 | 0 | — |
| **Total** | **1–19** | **371** | **320** | **51** | **17** | **162** | — |

> Items tagged `[Meta]` are intro/review/resource-link or pep-talk items (17 total) excluded from technical flashcards and hideable in the web app.

## Syllabus Checklist (All 19 Sections)

### Section 1: Introduction - DevOps & Cloud Interview Guide

*Domain:* Introduction · *Scope:* 1 lecture · 4min

- [ ] `s01-l01` Introduction - Cloud and DevOps Interview Guide *(4:22)*

### Section 2: DevOps Fundamentals - CI/CD, IaC & Observability

*Domain:* DevOps Fundamentals · *Scope:* 9 lectures · 52min

- [ ] `s02-l01` `[Meta]` Ready to Learn DevOps Fundamentals? [RESOURCES LINKED INSIDE] *(0:18)*
- [ ] `s02-l02` 01 DevOps Fundamentals *(1:29)*
- [ ] `s02-l03` 01 01 What is DevOps? *(13:38)*
- [ ] `s02-l04` 01 02 How Did We Evolve to DevOps? *(5:22)*
- [ ] `s02-l05` 01 03 What is Continuous Integration (CI), Continuous Delivery and Continuous Deployment (CD)? *(6:26)*
- [ ] `s02-l06` 01 04 What is Infrastructure as Code? *(7:16)*
- [ ] `s02-l07` 01 05 What is Standardization? How do Containers & Container Orchestration Help? *(8:31)*
- [ ] `s02-l08` 01 06 What is Observability? *(7:32)*
- [ ] `s02-l09` 01 07 Can DevOps Be Done Without Cloud? *(1:40)*

### Section 3: Docker Basics - Architecture, Images & Commands

*Domain:* Docker · *Scope:* 26 lectures · 2hr 1min

- [ ] `s03-l01` `[Meta]` Ready to Review Docker Part 1 - [RESOURCES LINKED INSIDE] *(1:14)*
- [ ] `s03-l02` 01 Docker Fundamentals *(1:09)*
- [ ] `s03-l03` 01 01 What was the Traditional Deployment Approach Before Containers? *(5:30)*
- [ ] `s03-l04` 01 02 Can you explain the sequence of steps in creating and deploying a Container? *(4:29)*
- [ ] `s03-l05` 01 03 Compare Virtual Machines (VM) and Containers *(4:45)*
- [ ] `s03-l06` 01 04 Explain Important Components in Container Architecture *(9:19)*
- [ ] `s03-l07` 01 05 Why is Containerization important for DevOps and Microservices? *(4:33)*
- [ ] `s03-l08` 02 Building Docker Images *(1:57)*
- [ ] `s03-l09` 02 01 What is a Dockerfile? How do you build a Docker image? *(7:07)*
- [ ] `s03-l10` 02 02 What is a Base Image? *(4:30)*
- [ ] `s03-l11` 02 03 What is the difference between ENTRYPOINT and CMD in a Dockerfile? *(5:52)*
- [ ] `s03-l12` 02 04 Difference between ADD and COPY in a Dockerfile *(1:26)*
- [ ] `s03-l13` 02 05 How do you tag a Container image? Why is tagging important? *(4:39)*
- [ ] `s03-l14` 02 06 How can you design Dockerfiles to maximize layer reuse? *(9:19)*
- [ ] `s03-l15` 02 07 What is a multi-stage build, and how can it be used to reduce the size of a Docker image? *(5:53)*
- [ ] `s03-l16` 02 08 Is it possible to make changes to an existing Container image? *(3:31)*
- [ ] `s03-l17` 02 09 What is the purpose of the .dockerignore file? *(2:21)*
- [ ] `s03-l18` 02 10 What Are Alternatives to Writing Dockerfile? *(3:26)*
- [ ] `s03-l19` 02 11 What is OCI and Why Is It Important? *(3:02)*
- [ ] `s03-l20` 03 Managing Docker Containers *(0:57)*
- [ ] `s03-l21` 03 01 Quick Review of Container Image Creation and Usage *(5:42)*
- [ ] `s03-l22` 03 02 Explain important container management commands *(16:15)*
- [ ] `s03-l23` 03 03 How do you set memory & CPU limits for containers and monitor memory & CPU usage? *(3:49)*
- [ ] `s03-l24` 03 04 Explain the Docker Container Lifecycle *(2:51)*
- [ ] `s03-l25` 03 05 How do you get system-level information about Docker (events, stats, df & info)? *(5:10)*
- [ ] `s03-l26` `[Meta]` How to remember things for a long time? *(1:51)*

### Section 4: Docker Volumes & Networking

*Domain:* Docker · *Scope:* 18 lectures · 1hr 3min

- [ ] `s04-l01` `[Meta]` Ready to Review Docker - [RESOURCES LINKED INSIDE] *(0:43)*
- [ ] `s04-l02` 04 Persisting Data in Docker *(1:28)*
- [ ] `s04-l03` 04 01 Why is Data Persistence needed for Containers? *(2:10)*
- [ ] `s04-l04` 04 02 What is a Volume in Docker? *(8:18)*
- [ ] `s04-l05` 04 03 Explain Commands used to manage Volumes *(2:50)*
- [ ] `s04-l06` 04 04 Explain Bind Mounts with an example *(4:13)*
- [ ] `s04-l07` 04 05 Docker Volumes vs Bind Mounts *(2:17)*
- [ ] `s04-l08` 04 06 Is it possible to share data between Multiple Containers? *(4:38)*
- [ ] `s04-l09` 04 07 How can you recover data after accidentally deleting a Container? *(1:31)*
- [ ] `s04-l10` 04 08 What are Volume Drivers? *(4:14)*
- [ ] `s04-l11` 05 Docker Networking *(1:37)*
- [ ] `s04-l12` 05 01 Why do we need Container Networking? *(3:24)*
- [ ] `s04-l13` 05 02 What are the Networking Options in Docker? *(11:37)*
- [ ] `s04-l14` 05 03 Give Examples of Network Management Commands in Docker? *(2:32)*
- [ ] `s04-l15` 05 04 How can containers be isolated using a custom Bridge Network? *(2:33)*
- [ ] `s04-l16` 05 05 Can a container be connected to multiple networks? If yes, how? *(1:33)*
- [ ] `s04-l17` 05 06 What is DNS based service discovery in Docker networks? *(4:07)*
- [ ] `s04-l18` 05 07 What happens when two containers are in different networks? *(3:27)*

### Section 5: Docker Security, Compose & Internals

*Domain:* Docker · *Scope:* 25 lectures · 1hr 37min

- [ ] `s05-l01` `[Meta]` Ready to Review Docker - [RESOURCES LINKED INSIDE] *(0:54)*
- [ ] `s05-l02` 06 Docker Security *(1:12)*
- [ ] `s05-l03` 06 01 Why is Container Security Important? *(1:40)*
- [ ] `s05-l04` 06 02 What are the Best Practices with Securing Containers? *(4:44)*
- [ ] `s05-l05` 06 03 How can you run a Container as Non Root User? *(1:49)*
- [ ] `s05-l06` 06 04 How do you remove Linux capabilities from a container? *(3:12)*
- [ ] `s05-l07` 06 05 How do you check the Health of a Container? *(6:21)*
- [ ] `s05-l08` 06 06 Explain Docker Content Trust (DCT) and how it enhances container security? *(3:42)*
- [ ] `s05-l09` 06 07 What are CVEs (Common Vulnerabilities and Exposures)? *(2:58)*
- [ ] `s05-l10` 06 08 What is Docker Image Vulnerability Scanning? *(4:00)*
- [ ] `s05-l11` 06 09 How can you scan Docker images with Trivy? *(3:03)*
- [ ] `s05-l12` 07 Docker Compose *(1:30)*
- [ ] `s05-l13` 07 01 What is the need for Docker Compose? *(8:40)*
- [ ] `s05-l14` 07 02 How is Docker Compose different from Docker Swarm or Kubernetes? *(4:34)*
- [ ] `s05-l15` 07 03 Explain docker compose.yml, with an example *(11:03)*
- [ ] `s05-l16` 07 04 How can you use Docker Compose to launch and tear down applications? *(4:10)*
- [ ] `s05-l17` 07 05 What is the use of .env files in Docker Compose? *(3:49)*
- [ ] `s05-l18` 07 06 Docker Compose FAQ *(4:05)*
- [ ] `s05-l19` 08 Advanced Docker Concepts *(1:18)*
- [ ] `s05-l20` 08 01 Docker FAQ *(5:17)*
- [ ] `s05-l21` 08 02 Give Examples of Minimal Docker Base Images *(3:43)*
- [ ] `s05-l22` 08 03 How would you troubleshoot a container if it is not running? *(2:24)*
- [ ] `s05-l23` 08 04 How Do Namespaces and Control Groups Enable Container Isolation? *(5:14)*
- [ ] `s05-l24` 08 05 How can you run Containers in the Cloud? *(6:40)*
- [ ] `s05-l25` `[Meta]` Technology Change is an Opportunity *(1:20)*

### Section 6: Docker Cheat Sheet - Last Minute Revision

*Domain:* Docker · *Scope:* 4 lectures · 18min

- [ ] `s06-l01` 09 Docker Cheat Sheet *(1:26)*
- [ ] `s06-l02` 09 01 System Commands, Basic Commands, Common Options *(5:02)*
- [ ] `s06-l03` 09 02 Container Lifecycle, Images and Volumes, Network, Troubleshooting and more *(8:09)*
- [ ] `s06-l04` 09 03 Docker Compose & Docker Hub *(3:21)*

### Section 7: Kubernetes Core - Architecture, Services & Scaling

*Domain:* Kubernetes · *Scope:* 45 lectures · 7 Role Plays · 3hr 38min

- [ ] `s07-l01` `[Meta]` Ready to Learn Kubernetes - [RESOURCES LINKED INSIDE] *(1:23)*
- [ ] `s07-l02` 01 Kubernetes Landscape *(1:10)*
- [ ] `s07-l03` 01 01 What are the Challenges faced in Microservices Architecture? *(4:13)*
- [ ] `s07-l04` 01 02 Why is Kubernetes important for DevOps and Microservices? *(14:27)*
- [ ] `s07-l05` 01 03 What Features does Kubernetes provide? *(8:58)*
- [ ] `s07-rp01` `[Role Play]` [Role Play - What Features does Kubernetes provide?](study-guide/07-mock-interview-playbook.md#s07-rp01)
- [ ] `s07-l06` 01 04 How can you run Kubernetes? *(6:34)*
- [ ] `s07-l07` 01 05 Give an overview of Cloud managed Kubernetes Options? *(5:43)*
- [ ] `s07-rp02` `[Role Play]` [Role Play - Give an overview of Cloud-managed Kubernetes Options?](study-guide/07-mock-interview-playbook.md#s07-rp02)
- [ ] `s07-l08` 01 06 How does Kubernetes Release Cycle work? *(3:07)*
- [ ] `s07-l09` 02 Kubernetes Fundamentals *(2:05)*
- [ ] `s07-l10` 02 01 Explain Kubernetes Physical Architecture *(9:42)*
- [ ] `s07-rp03` `[Role Play]` [Role Play - Explain Kubernetes Physical Architecture](study-guide/07-mock-interview-playbook.md#s07-rp03)
- [ ] `s07-l11` 02 02 What is the role of Deployment, ReplicaSet and a Pod? *(10:49)*
- [ ] `s07-rp04` `[Role Play]` [What is the role of Deployment, ReplicaSet and a Pod](study-guide/07-mock-interview-playbook.md#s07-rp04)
- [ ] `s07-l12` 02 03 Explain Kubernetes Logical View when a Microservice is Deployed *(4:57)*
- [ ] `s07-rp05` `[Role Play]` [Kubernetes Logical View when a Microservice is Deployed](study-guide/07-mock-interview-playbook.md#s07-rp05)
- [ ] `s07-l13` 02 04 What happens in the background when you create a Deployment? *(6:04)*
- [ ] `s07-l14` 02 05 What happens in the background when you Scale your Deployment? *(4:02)*
- [ ] `s07-l15` 02 06 What happens in the background when you update the image in a Deployment? *(4:44)*
- [ ] `s07-l16` 03 Kubernetes Services and Networking *(1:18)*
- [ ] `s07-l17` 03 01 Why do we need a Kubernetes Service? *(2:10)*
- [ ] `s07-rp06` `[Role Play]` [Why do we need a Kubernetes Service](study-guide/07-mock-interview-playbook.md#s07-rp06)
- [ ] `s07-l18` 03 02 What are the different Types of Services? *(5:37)*
- [ ] `s07-rp07` `[Role Play]` [What are the different Types of Services](study-guide/07-mock-interview-playbook.md#s07-rp07)
- [ ] `s07-l19` 03 03 Kubernetes Services Scenarios *(8:14)*
- [ ] `s07-l20` 03 04 What is the need for Fully Qualified Domain Name (FQDN)? *(4:06)*
- [ ] `s07-l21` 03 05 How does a Service help with Service Discovery? *(4:28)*
- [ ] `s07-l22` 03 06 Give a Practical Example of Service Discovery *(11:42)*
- [ ] `s07-l23` 03 07 Why do we need an Ingress? *(5:08)*
- [ ] `s07-l24` 03 08 Why do we need an Ingress Controller? *(3:48)*
- [ ] `s07-l25` 03 09 Compare Ingress vs LoadBalancer Service *(2:29)*
- [ ] `s07-l26` 04 More Kubernetes Fundamentals *(1:41)*
- [ ] `s07-l27` 04 01 Why do we need labels in Kubernetes? *(8:29)*
- [ ] `s07-l28` 04 02 Explain an Example Deployment YAML *(10:51)*
- [ ] `s07-l29` 04 03 Explain an Example Service YAML *(1:42)*
- [ ] `s07-l30` 04 04 What do selectors do in Kubernetes? *(6:26)*
- [ ] `s07-l31` 04 05 What is the declarative approach in Kubernetes? *(5:04)*
- [ ] `s07-l32` 04 06 Why is the declarative approach useful? *(3:08)*
- [ ] `s07-l33` 04 07 What are Namespaces? *(5:33)*
- [ ] `s07-l34` 04 08 Namespace Scenarios *(2:27)*
- [ ] `s07-l35` 04 09 What is the need for Gateway API? *(2:55)*
- [ ] `s07-l36` 04 10 Can you show a Gateway Multi tenant Traffic Routing example? *(6:04)*
- [ ] `s07-l37` 04 11 How is Gateway different from Ingress? *(2:13)*
- [ ] `s07-l38` 04 12 What are the scaling options in Kubernetes? *(4:37)*
- [ ] `s07-l39` 04 13 What is Horizontal Pod AutoScaler (HPA)? *(2:03)*
- [ ] `s07-l40` 04 14 What is Vertical Pod AutoScaler? *(3:24)*
- [ ] `s07-l41` 04 15 How is HPA different from VPA? *(2:33)*
- [ ] `s07-l42` 04 16 What is Cluster AutoScaler? *(2:35)*
- [ ] `s07-l43` 04 17 How does HPA compare to VPA and Cluster AutoScaler? *(2:33)*
- [ ] `s07-l44` 04 18 What are some alternatives to Cluster AutoScaler? *(4:25)*
- [ ] `s07-l45` `[Meta]` How to stay relevant *(2:26)*

### Section 8: Kubernetes Storage - Volumes, PVC & StatefulSets

*Domain:* Kubernetes · *Scope:* 14 lectures · 59min

- [ ] `s08-l01` `[Meta]` Ready to Learn Kubernetes - [RESOURCES LINKED INSIDE] *(0:37)*
- [ ] `s08-l02` 05 Kubernetes Storage *(1:32)*
- [ ] `s08-l03` 05 01 Why is persistence important for stateful applications in Kubernetes? *(1:53)*
- [ ] `s08-l04` 05 02 What is the need for Volumes in Kubernetes? *(3:28)*
- [ ] `s08-l05` 05 03 Give examples of different types of volumes in Kubernetes *(8:37)*
- [ ] `s08-l06` 05 04 What is Static Volume Provisioning? *(8:30)*
- [ ] `s08-l07` 05 05 What is Dynamic Volume Provisioning? *(7:15)*
- [ ] `s08-l08` 05 06 Kubernetes Object - PersistentVolumeClaim (PVC) *(2:22)*
- [ ] `s08-l09` 05 07 What is the role of a StorageClass in dynamic provisioning? *(5:33)*
- [ ] `s08-l10` 05 08 PV, PVC and StorageClass - Troubleshooting *(3:24)*
- [ ] `s08-l11` 05 09 Why would you prefer to use StatefulSet over Deployment for running kafka? *(3:23)*
- [ ] `s08-l12` 05 10 Can you explain a StatefulSet with an example? *(3:45)*
- [ ] `s08-l13` 05 11 How is a Secret different from a ConfigMap *(6:10)*
- [ ] `s08-l14` 05 12 Why are changes to ConfigMaps and Secrets not visible immediately? *(2:10)*

### Section 9: Kubernetes Advanced - Security, Scheduling & Ops

*Domain:* Kubernetes · *Scope:* 49 lectures · 2hr 53min

- [ ] `s09-l01` `[Meta]` Ready to Review Kubernetes - [RESOURCES LINKED INSIDE] *(1:20)*
- [ ] `s09-l02` 06 Kubernetes Security *(1:36)*
- [ ] `s09-l03` 06 01 Why Securing Kubernetes Is Challenging but Critical *(7:08)*
- [ ] `s09-l04` 06 02 What is the need for Kubernetes Service Accounts? *(2:42)*
- [ ] `s09-l05` 06 03 Practical Example: RBAC with Service Account *(6:03)*
- [ ] `s09-l06` 06 04 What is the need for ClusterRole and ClusterRoleBinding? *(3:35)*
- [ ] `s09-l07` 06 05 What is the need for a Network Policy? *(2:23)*
- [ ] `s09-l08` 06 06 Give a Practical Example of Network Policy *(3:52)*
- [ ] `s09-l09` 06 07 When do you use Pod Security Admission? *(3:03)*
- [ ] `s09-l10` 06 08 How does Pod Security Admission work? What is Pod Security Standards (PSS)? *(5:08)*
- [ ] `s09-l11` 06 09 What is the need for SecurityContext? *(4:14)*
- [ ] `s09-l12` 06 10 List a few tools to enhance security posture of workloads in Kubernetes *(4:33)*
- [ ] `s09-l13` 07 Kubernetes Scheduling *(3:16)*
- [ ] `s09-l14` 07 01 What is the need for Node Affinity? *(2:16)*
- [ ] `s09-l15` 07 02 Practical Example Node Affinity *(3:30)*
- [ ] `s09-l16` 07 03 What is the difference between Node Affinity and Node Selector? *(2:41)*
- [ ] `s09-l17` 07 04 Why do we need Pod Affinity? *(2:33)*
- [ ] `s09-l18` 07 05 Practical Example Pod Affinity *(3:47)*
- [ ] `s09-l19` 07 06 What is Anti Affinity? *(2:05)*
- [ ] `s09-l20` 07 07 Practical Example Anti Affinity *(1:41)*
- [ ] `s09-l21` 07 08 Node Affinity vs Pod Affinity vs Pod Anti Affinity *(2:00)*
- [ ] `s09-l22` 07 09 What are Taints and Tolerations? *(4:42)*
- [ ] `s09-l23` 07 10 Practical Example Taints and Tolerations *(3:48)*
- [ ] `s09-l24` 07 11 What is a Pod Disruption Budget? *(4:07)*
- [ ] `s09-l25` 07 12 Cordon vs Drain *(2:19)*
- [ ] `s09-l26` 07 13 Debugging Problems with Starting Up Pods *(3:07)*
- [ ] `s09-l27` 08 Kubernetes Observability *(1:07)*
- [ ] `s09-l28` 08 01 What is Monitoring? *(2:17)*
- [ ] `s09-l29` 08 02 What is Observability? *(3:04)*
- [ ] `s09-l30` 08 03 Monitoring vs Observability *(3:06)*
- [ ] `s09-l31` 08 04 What is OpenTelemetry? *(3:39)*
- [ ] `s09-l32` 08 05 How well is OpenTelemetry supported in Kubernetes? *(3:11)*
- [ ] `s09-l33` 08 06 How does a Service Mesh Work? *(4:03)*
- [ ] `s09-l34` 08 07 List a Few Observability Tools in Kubernetes *(3:58)*
- [ ] `s09-l35` 08 08 Why do we need Probes? *(7:37)*
- [ ] `s09-l36` 08 09 What is the need for a DaemonSet? *(2:56)*
- [ ] `s09-l37` 09 More Kubernetes Essentials *(2:27)*
- [ ] `s09-l38` 09 01 What is CRI? *(3:13)*
- [ ] `s09-l39` 09 02 What is CNI? *(2:14)*
- [ ] `s09-l40` 09 03 What is CSI? *(3:21)*
- [ ] `s09-l41` 09 04 How do you setup Highly available Kubernetes cluster? *(4:47)*
- [ ] `s09-l42` 09 05 List Some Important Controllers in Kubernetes *(3:57)*
- [ ] `s09-l43` 09 06 What is an Operator? *(5:53)*
- [ ] `s09-l44` 09 07 Controllers vs Operators *(2:30)*
- [ ] `s09-l45` 09 08 What is the need for Helm? *(7:36)*
- [ ] `s09-l46` 09 09 What is Kustomize? *(5:47)*
- [ ] `s09-l47` 09 10 Compare Kustomize vs Helm *(2:27)*
- [ ] `s09-l48` 09 11 How can you implement GitOps with Argo CD in Kubernetes? *(4:41)*
- [ ] `s09-l49` `[Meta]` HALF WAY STAGE How to take care of yourselves *(1:53)*

### Section 10: AWS, Azure & GCP Cloud Core - Compute, Storage & Databases

*Domain:* AWS, Azure & GCP Cloud · *Scope:* 24 lectures · 3hr 5min

- [ ] `s10-l01` `[Meta]` Ready to Learn Cloud - [RESOURCES LINKED INSIDE] *(0:47)*
- [ ] `s10-l02` 00 Getting Started with Cloud Interviews (AWS, Azure and Google Cloud) *(3:02)*
- [ ] `s10-l03` 01 01 What is Cloud and What are its advantages *(4:12)*
- [ ] `s10-l04` 01 02 Region vs Zones vs EdgeLocations *(13:22)*
- [ ] `s10-l05` 01 03 On premise vs Hybrid Cloud vs Multi Cloud *(5:17)*
- [ ] `s10-l06` 01 04 IaaS vs PaaS vs SaaS vs Serverless *(14:01)*
- [ ] `s10-l07` 01 05 What is Virtualization *(4:17)*
- [ ] `s10-l08` 01 06 How can you create Virtual Machines in the cloud *(15:02)*
- [ ] `s10-l09` 01 07 Architectural aspects about virtual machines in the cloud *(14:27)*
- [ ] `s10-l10` 01 08 What are the Compute Options in Cloud *(7:10)*
- [ ] `s10-l11` 02 00 Cloud Storage and Databases AWS, Azure and Google Cloud Interview *(2:40)*
- [ ] `s10-l12` 02 01 Compare Availability vs Durability vs Consistency *(14:49)*
- [ ] `s10-l13` 02 02 Compare RTO vs RPO *(7:01)*
- [ ] `s10-l14` 02 03 Compare Data Formats vs Data Stores *(4:39)*
- [ ] `s10-l15` 02 04 Where is Structured Data Stored? OLTP vs OLAP *(13:05)*
- [ ] `s10-l16` 02 05 Where is Semi-Structured Data Stored? NoSQL Databases *(12:41)*
- [ ] `s10-l17` 02 06 Where is Unstructured Data Stored? File, Block, or Object Storage *(5:58)*
- [ ] `s10-l18` 02 07 What is Block Storage *(9:44)*
- [ ] `s10-l19` 02 08 What is File Storage *(2:58)*
- [ ] `s10-l20` 02 09 What is Object Storage *(10:30)*
- [ ] `s10-l21` 02 10 What is Hybrid Storage *(3:04)*
- [ ] `s10-l22` 02 11 What is the need for Data Analytics *(7:00)*
- [ ] `s10-l23` 02 12 Compare Data Warehouse vs Data Lake *(6:13)*
- [ ] `s10-l24` `[Meta]` How to be Productive - 3 Tips *(2:43)*

### Section 11: AWS, Azure & GCP Cloud Advanced - Networking, Security, Cost & AI

*Domain:* AWS, Azure & GCP Cloud · *Scope:* 37 lectures · 2hr 51min

- [ ] `s11-l01` `[Meta]` Ready to Learn Cloud - [RESOURCES LINKED INSIDE] *(1:16)*
- [ ] `s11-l02` 03 Asynchronous Communication in the Cloud AWS, Azure, Google Cloud Interview *(0:58)*
- [ ] `s11-l03` 03 01 Why Asynchronous Communication *(11:13)*
- [ ] `s11-l04` 03 02 What is Queue based Messaging - Pull *(4:55)*
- [ ] `s11-l05` 03 03 What is Publish Subscribe Messaging - Push *(4:31)*
- [ ] `s11-l06` 03 04 What is the need for Streaming Data *(4:42)*
- [ ] `s11-l07` 03 05 Why do we need an Event Bus *(8:48)*
- [ ] `s11-l08` 03 06 What is the need for Workflow Orchestration *(3:18)*
- [ ] `s11-l09` 04 00 Networking in the Cloud AWS, Azure and Google Cloud Interview *(1:50)*
- [ ] `s11-l10` 04 01 What is the purpose of Virtual Networks and Subnets in the Cloud *(6:10)*
- [ ] `s11-l11` 04 02 What is the need for CIDR Blocks in Networking *(3:49)*
- [ ] `s11-l12` 04 03 Why are Gateways essential in cloud networking *(7:44)*
- [ ] `s11-l13` 04 04 What purpose do Instance Level and Network Level Firewalls serve *(4:33)*
- [ ] `s11-l14` 04 05 What is the need for Hybrid Networks *(3:33)*
- [ ] `s11-l15` 04 06 Why do you need DNS service in Cloud *(3:20)*
- [ ] `s11-l16` 04 07 Networking Components Services Across Cloud Platforms *(5:54)*
- [ ] `s11-l17` 05 00 Cost Management in the Cloud AWS, Azure and Google Cloud Interview *(1:29)*
- [ ] `s11-l18` 05 01 What is Total Cost of Ownership TCO *(3:44)*
- [ ] `s11-l19` 05 02 Compare CapEx vs OpEx *(2:49)*
- [ ] `s11-l20` 05 03 Compare Consumption Based Pricing vs Fixed Price Pricing *(2:16)*
- [ ] `s11-l21` 05 04 Best Practices for Managing Cloud Costs *(3:40)*
- [ ] `s11-l22` 05 05 What is FinOps *(4:49)*
- [ ] `s11-l23` 05 06 What are the Key Cost Management Tools in Different Cloud Platforms *(4:46)*
- [ ] `s11-l24` 06 00 AI, ML and Generative AI in the Cloud AWS, Azure & Google Cloud Interview *(0:38)*
- [ ] `s11-l25` 06 01 Compare AI vs ML *(5:49)*
- [ ] `s11-l26` 06 02 What are the Key Steps in Machine Learning Lifecycle *(3:58)*
- [ ] `s11-l27` 06 03 What is Generative AI *(9:42)*
- [ ] `s11-l28` 06 04 How did the ML landscape change after Generative AI *(9:10)*
- [ ] `s11-l29` 06 05 Managed Services In Different Cloud Platforms for AI and ML *(5:41)*
- [ ] `s11-l30` 07 00 Security in the Cloud AWS, Azure and Google Cloud Interview *(1:49)*
- [ ] `s11-l31` 07 01 What is Key Management Service *(8:28)*
- [ ] `s11-l32` 07 02 Encryption at Rest vs Encryption In Transit *(9:09)*
- [ ] `s11-l33` 07 03 What are DDoS Attacks *(2:35)*
- [ ] `s11-l34` 07 04 What are CVEs *(3:13)*
- [ ] `s11-l35` 07 05 Where Does OWASP Fit in Cloud Application Security *(3:36)*
- [ ] `s11-l36` 07 06 Why Application Firewall in Cloud *(2:51)*
- [ ] `s11-l37` 07 07 Why Shift Left Security *(4:39)*

### Section 12: Terraform & IaC - HCL, State & Modules

*Domain:* Terraform & IaC · *Scope:* 39 lectures · 3hr 7min

- [ ] `s12-l01` `[Meta]` Ready to Learn Terraform - [RESOURCES LINKED INSIDE] *(1:20)*
- [ ] `s12-l02` 01 Introduction to Terraform *(1:33)*
- [ ] `s12-l03` 01 01 What is Terraform? *(5:57)*
- [ ] `s12-l04` 01 02 When should you use and when should you NOT use Terraform? *(6:47)*
- [ ] `s12-l05` 01 03 How does Terraform compare to other Infrastructure as Code (IaC) tools? *(5:37)*
- [ ] `s12-l06` 01 04 Compare Terraform vs Ansible *(4:22)*
- [ ] `s12-l07` 01 05 How can you use Terraform to create resources? *(10:38)*
- [ ] `s12-l08` 01 06 Why is Terraform called a Declarative Tool? *(7:05)*
- [ ] `s12-l09` 01 07 Explain a Few Commands That Are Frequently Used with Terraform *(2:52)*
- [ ] `s12-l10` 01 08 What is the Terraform Plugin Architecture? *(6:24)*
- [ ] `s12-l11` 01 09 How Can Terraform Providers Authenticate to Cloud Platforms? *(5:32)*
- [ ] `s12-l12` 02 Terraform Language - HCL *(1:43)*
- [ ] `s12-l13` 02 01 Why did HashiCorp create the HCL (HashiCorp Configuration Language)? *(2:53)*
- [ ] `s12-l14` 02 02 What are the core concepts of HCL? Explain with a practical example *(7:06)*
- [ ] `s12-l15` 02 03 Why do we need variables in Terraform? *(8:09)*
- [ ] `s12-l16` 02 04 What is the difference between locals and variables in Terraform? *(3:35)*
- [ ] `s12-l17` 02 05 What is a Data Source in Terraform? *(6:27)*
- [ ] `s12-l18` 02 06 How do resources compare to data sources in Terraform? *(3:27)*
- [ ] `s12-l19` 02 07 What is the purpose of Provisioners in Terraform? *(7:10)*
- [ ] `s12-l20` 02 08 How do you create an EC2 instance using Terraform? *(8:28)*
- [ ] `s12-l21` 03 Terraform State Management *(1:07)*
- [ ] `s12-l22` 03 01 What is the need for Terraform State? *(4:24)*
- [ ] `s12-l23` 03 02 What are Desired, Known and Actual States? *(9:59)*
- [ ] `s12-l24` 03 03 What are the Options for Storing Terraform State? *(3:58)*
- [ ] `s12-l25` 03 04 Practical Example Remote Backend State Management + Locking *(5:52)*
- [ ] `s12-l26` 03 05 Remote Backend FAQ *(3:53)*
- [ ] `s12-l27` 03 06 Scenarios with Terraform State *(4:22)*
- [ ] `s12-l28` 03 07 How do you migrate a state file from a local backend to a remote backend? *(2:01)*
- [ ] `s12-l29` 03 08 What is the need for Data Source of Type Terraform Remote State? *(5:14)*
- [ ] `s12-l30` 04 Terraform Best Practices *(1:15)*
- [ ] `s12-l31` 04 01 What are the different file types used in Terraform? *(6:15)*
- [ ] `s12-l32` 04 02 Can you recommend a Terraform Project File Structure? *(2:58)*
- [ ] `s12-l33` 04 03 What are Terraform Modules? *(10:08)*
- [ ] `s12-l34` 04 04 What is the need for Terraform Workspaces? *(2:59)*
- [ ] `s12-l35` 04 05 Explain a Sample Step By Step Workflow of Using Two Workspaces *(3:24)*
- [ ] `s12-l36` 04 06 When do you use Terraform Enterprise? *(2:48)*
- [ ] `s12-l37` 04 07 Explain a Few Terraform Best Practices *(3:37)*
- [ ] `s12-l38` 04 08 What are Immutable Servers? *(4:55)*
- [ ] `s12-l39` `[Meta]` All Work and No Play Make Adam and Eve Dull Kids *(1:15)*

### Section 13: Git & GitHub - Branching, Merging & Git Tools

*Domain:* Git & GitHub · *Scope:* 28 lectures · 2hr 7min

- [ ] `s13-l01` `[Meta]` Ready to Learn Git - [RESOURCES LINKED INSIDE] *(1:12)*
- [ ] `s13-l02` 01 00 Introduction to Git *(2:44)*
- [ ] `s13-l03` 01 01 Why is Version Control Essential? *(1:57)*
- [ ] `s13-l04` 01 02 How Does Git Distributed Version Control Improve Collaboration *(4:25)*
- [ ] `s13-l05` 01 03 Why is Git Snapshot System a Game Changer? *(5:44)*
- [ ] `s13-l06` 01 04 Give a Short History of Git *(5:17)*
- [ ] `s13-l07` 01 05 What are some of the popular Version Control Systems before Git? *(3:15)*
- [ ] `s13-l08` 01 06 What is GitHub? *(5:32)*
- [ ] `s13-l09` 01 07 Can you give a Practical Example of Creating a New Git Repo and Pushing it to GitHub? *(9:57)*
- [ ] `s13-l10` 01 08 How Git Organizes and Stores Your Code *(7:08)*
- [ ] `s13-l11` 01 09 How a File Moves Through Git From Untracked to Pushed *(5:53)*
- [ ] `s13-l12` 01 10 What happens in the background when you commit code? (git commit) *(3:01)*
- [ ] `s13-l13` 02 00 Git Branching *(0:55)*
- [ ] `s13-l14` 02 01 What is the need for Branching in Git? *(4:38)*
- [ ] `s13-l15` 02 02 Give Examples of Different Types of Branches with a Practical Example *(7:05)*
- [ ] `s13-l16` 02 03 Fast Forward Merge vs Merge Commit vs Merge Conflict *(8:46)*
- [ ] `s13-l17` 02 04 Compare Gitflow vs GitHub Flow vs Trunk Based Development *(10:29)*
- [ ] `s13-l18` 02 05 What is Forking? *(5:34)*
- [ ] `s13-l19` 02 06 Forking vs Cloning *(3:23)*
- [ ] `s13-l20` 02 07 What is Detached HEAD in Git? *(2:26)*
- [ ] `s13-l21` 03 00 Git Other Features You Need To Know *(2:01)*
- [ ] `s13-l22` 03 01 How Can You Move a Specific Commit to Another Branch? (Cherry Pick) *(3:09)*
- [ ] `s13-l23` 03 02 How Can You Mark Important Milestones in Your Project? *(3:52)*
- [ ] `s13-l24` 03 03 How Can You Pause Your Work and Come Back Later Without Losing Anything? (Git Stash) *(4:30)*
- [ ] `s13-l25` 03 04 How Can You Keep Unwanted Files Out of Your Git Repository? *(2:17)*
- [ ] `s13-l26` 03 05 Scenario: How to Quickly Find the Commit That Introduced a Bug in Git *(5:28)*
- [ ] `s13-l27` 03 06 Scenario: How Can You Create Git Shortcuts to Save Time and Type Less? *(2:23)*
- [ ] `s13-l28` 03 07 How Do You Enforce Commit Message Standards Using Git Hooks? *(3:35)*

### Section 14: Mock Interviews - Docker

*Domain:* Docker · *Scope:* 9 Role Plays

- [ ] `s14-rp01` `[Role Play]` [Docker Mock Interview - Part 1: Container Fundamentals & Architecture](study-guide/07-mock-interview-playbook.md#s14-rp01)
- [ ] `s14-rp02` `[Role Play]` [Docker Mock Interview - Part 2: Building Docker Images](study-guide/07-mock-interview-playbook.md#s14-rp02)
- [ ] `s14-rp03` `[Role Play]` [Docker Mock Interview - Part 3: Image Optimization & Standards](study-guide/07-mock-interview-playbook.md#s14-rp03)
- [ ] `s14-rp04` `[Role Play]` [Docker Mock Interview - Part 4: Container Runtime & Management](study-guide/07-mock-interview-playbook.md#s14-rp04)
- [ ] `s14-rp05` `[Role Play]` [Docker Mock Interview - Part 5: Data Persistence & Volumes](study-guide/07-mock-interview-playbook.md#s14-rp05)
- [ ] `s14-rp06` `[Role Play]` [Docker Mock Interview - Part 6: Docker Networking](study-guide/07-mock-interview-playbook.md#s14-rp06)
- [ ] `s14-rp07` `[Role Play]` [Docker Mock Interview - Part 7: Container Security](study-guide/07-mock-interview-playbook.md#s14-rp07)
- [ ] `s14-rp08` `[Role Play]` [Docker Mock Interview - Part 8: Docker Compose & Multi-Container Applications](study-guide/07-mock-interview-playbook.md#s14-rp08)
- [ ] `s14-rp09` `[Role Play]` [Docker Mock Interview - Part 9: Troubleshooting & Runtime Internals](study-guide/07-mock-interview-playbook.md#s14-rp09)

### Section 15: Mock Interviews - Kubernetes

*Domain:* Kubernetes · *Scope:* 14 Role Plays

- [ ] `s15-rp01` `[Role Play]` [Kubernetes Mock Interview - Part 1: Kubernetes Landscape & Why It Exists](study-guide/07-mock-interview-playbook.md#s15-rp01)
- [ ] `s15-rp02` `[Role Play]` [Kubernetes Mock Interview - Part 2: Cluster Architecture & Core Workload Objects](study-guide/07-mock-interview-playbook.md#s15-rp02)
- [ ] `s15-rp03` `[Role Play]` [Kubernetes Mock Interview - Part 3: Services & Service Discovery](study-guide/07-mock-interview-playbook.md#s15-rp03)
- [ ] `s15-rp04` `[Role Play]` [Kubernetes Mock Interview - Part 4: Ingress & Gateway API](study-guide/07-mock-interview-playbook.md#s15-rp04)
- [ ] `s15-rp05` `[Role Play]` [Kubernetes Mock Interview - Part 5: Labels, Selectors, Namespaces & the Declarative Model](study-guide/07-mock-interview-playbook.md#s15-rp05)
- [ ] `s15-rp06` `[Role Play]` [Kubernetes Mock Interview - Part 6: Autoscaling](study-guide/07-mock-interview-playbook.md#s15-rp06)
- [ ] `s15-rp07` `[Role Play]` [Kubernetes Mock Interview - Part 7: Storage & Volume Provisioning](study-guide/07-mock-interview-playbook.md#s15-rp07)
- [ ] `s15-rp08` `[Role Play]` [Kubernetes Mock Interview - Part 8: Stateful Workloads & Configuration](study-guide/07-mock-interview-playbook.md#s15-rp08)
- [ ] `s15-rp09` `[Role Play]` [Kubernetes Mock Interview - Part 9: Cluster Security & RBAC](study-guide/07-mock-interview-playbook.md#s15-rp09)
- [ ] `s15-rp10` `[Role Play]` [Kubernetes Mock Interview - Part 10: Scheduling & Workload Placement](study-guide/07-mock-interview-playbook.md#s15-rp10)
- [ ] `s15-rp11` `[Role Play]` [Kubernetes Mock Interview - Part 11: Disruption, Node Maintenance & Pod Troubleshooting](study-guide/07-mock-interview-playbook.md#s15-rp11)
- [ ] `s15-rp12` `[Role Play]` [Kubernetes Mock Interview - Part 12: Observability](study-guide/07-mock-interview-playbook.md#s15-rp12)
- [ ] `s15-rp13` `[Role Play]` [Kubernetes Mock Interview - Part 13: Cluster Interfaces, High Availability & Extensibility](study-guide/07-mock-interview-playbook.md#s15-rp13)
- [ ] `s15-rp14` `[Role Play]` [Kubernetes Mock Interview - Part 14: Packaging, Configuration Management & GitOps](study-guide/07-mock-interview-playbook.md#s15-rp14)

### Section 16: Mock Interviews - AWS, Azure & Google Cloud

*Domain:* AWS, Azure & GCP Cloud · *Scope:* 10 Role Plays

- [ ] `s16-rp01` `[Role Play]` [Cloud Mock Interview - Part 1: Foundations & Deployment Models](study-guide/07-mock-interview-playbook.md#s16-rp01)
- [ ] `s16-rp02` `[Role Play]` [Cloud Mock Interview - Part 2: Virtualization & Compute](study-guide/07-mock-interview-playbook.md#s16-rp02)
- [ ] `s16-rp03` `[Role Play]` [Cloud Mock Interview - Part 3: Storage](study-guide/07-mock-interview-playbook.md#s16-rp03)
- [ ] `s16-rp04` `[Role Play]` [Cloud Mock Interview - Part 4: Databases & Data Analytics](study-guide/07-mock-interview-playbook.md#s16-rp04)
- [ ] `s16-rp05` `[Role Play]` [Cloud Mock Interview - Part 5: Availability, Durability & Disaster Recovery](study-guide/07-mock-interview-playbook.md#s16-rp05)
- [ ] `s16-rp06` `[Role Play]` [Cloud Mock Interview - Part 6: Networking](study-guide/07-mock-interview-playbook.md#s16-rp06)
- [ ] `s16-rp07` `[Role Play]` [Cloud Mock Interview - Part 7: Asynchronous Communication & Event-Driven Architecture](study-guide/07-mock-interview-playbook.md#s16-rp07)
- [ ] `s16-rp08` `[Role Play]` [Cloud Mock Interview - Part 8: Cloud Security](study-guide/07-mock-interview-playbook.md#s16-rp08)
- [ ] `s16-rp09` `[Role Play]` [Cloud Mock Interview - Part 9: Cost Management & FinOps](study-guide/07-mock-interview-playbook.md#s16-rp09)
- [ ] `s16-rp10` `[Role Play]` [Cloud Mock Interview - Part 10: AI, ML & Generative AI](study-guide/07-mock-interview-playbook.md#s16-rp10)

### Section 17: Mock Interviews - Terraform

*Domain:* Terraform & IaC · *Scope:* 6 Role Plays

- [ ] `s17-rp01` `[Role Play]` [Terraform Mock Interview - Part 1: Positioning & Tool Comparison](study-guide/07-mock-interview-playbook.md#s17-rp01)
- [ ] `s17-rp02` `[Role Play]` [Terraform Mock Interview - Part 2: Workflow, Commands & Providers](study-guide/07-mock-interview-playbook.md#s17-rp02)
- [ ] `s17-rp03` `[Role Play]` [Terraform Mock Interview - Part 3: HCL, Variables & Locals](study-guide/07-mock-interview-playbook.md#s17-rp03)
- [ ] `s17-rp04` `[Role Play]` [Terraform Mock Interview - Part 4: Resources, Data Sources & Provisioners](study-guide/07-mock-interview-playbook.md#s17-rp04)
- [ ] `s17-rp05` `[Role Play]` [Terraform Mock Interview - Part 5: State Management](study-guide/07-mock-interview-playbook.md#s17-rp05)
- [ ] `s17-rp06` `[Role Play]` [Terraform Mock Interview - Part 6: Project Structure, Modules & Best Practices](study-guide/07-mock-interview-playbook.md#s17-rp06)

### Section 18: Mock Interviews - Git & GitHub

*Domain:* Git & GitHub · *Scope:* 5 Role Plays

- [ ] `s18-rp01` `[Role Play]` [Git & GitHub Mock Interview - Part 1: Version Control Foundations](study-guide/07-mock-interview-playbook.md#s18-rp01)
- [ ] `s18-rp02` `[Role Play]` [Git & GitHub Mock Interview - Part 2: Git Internals & the File Lifecycle](study-guide/07-mock-interview-playbook.md#s18-rp02)
- [ ] `s18-rp03` `[Role Play]` [Git & GitHub Mock Interview - Part 3: GitHub & Remote Repositories](study-guide/07-mock-interview-playbook.md#s18-rp03)
- [ ] `s18-rp04` `[Role Play]` [Git & GitHub Mock Interview - Part 4: Branching & Merging](study-guide/07-mock-interview-playbook.md#s18-rp04)
- [ ] `s18-rp05` `[Role Play]` [Git & GitHub Mock Interview - Part 5: Branching Strategies & Team Workflow](study-guide/07-mock-interview-playbook.md#s18-rp05)

### Section 19: Thank You & Next Steps - Cloud & DevOps Career

*Domain:* Career & Wrap-Up · *Scope:* 1 lecture · 1min

- [ ] `s19-l01` Thank You - Cloud and DevOps Interview Guide *(1:29)*

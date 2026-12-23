import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const labsRoot = path.join(root, 'labs');
const outPath = path.join(root, 'app/data/labs.json');
const curriculumPath = path.join(root, 'app/data/curriculum.json');

const LAB_SPECS = [
  {
    id: 'docker-01-entrypoint-vs-cmd',
    domain: 'docker',
    title: 'ENTRYPOINT vs CMD & PID 1 Signal Handling',
    path: 'labs/docker/01-entrypoint-vs-cmd',
    summary: 'Runnable alpine ping demo + Node.js exec-form vs shell-form SIGTERM comparison.',
    runCommands: [
      'cd labs/docker/01-entrypoint-vs-cmd',
      'docker build -t my-ping .',
      'docker run --rm my-ping',
      'docker run --rm my-ping -c 1 8.8.8.8',
      'docker run --rm --entrypoint sh my-ping -c "echo overridden"',
    ],
    lectureIds: ['s03-l09', 's03-l11', 's03-l24'],
  },
  {
    id: 'docker-02-multi-stage-nonroot',
    domain: 'docker',
    title: 'Multi-Stage Build, .dockerignore & Non-Root Security',
    path: 'labs/docker/02-multi-stage-nonroot',
    summary: 'Two-stage Node build with npm prune --omit=dev, .dockerignore, non-root USER, and HEALTHCHECK.',
    runCommands: [
      'cd labs/docker/02-multi-stage-nonroot',
      'docker build -t secure-api:1.0.0 .',
      'docker run -d --name api -p 3000:3000 secure-api:1.0.0',
      'docker exec api id',
      'trivy image --severity HIGH,CRITICAL secure-api:1.0.0',
    ],
    lectureIds: ['s03-l10', 's03-l14', 's03-l15', 's03-l17', 's05-l03', 's05-l04', 's05-l06', 's05-l10'],
  },
  {
    id: 'docker-03-volumes-and-networking',
    domain: 'docker',
    title: 'Docker Compose, Volumes & Bridge DNS Networking',
    path: 'labs/docker/03-volumes-and-networking',
    summary: 'Multi-container Compose stack with named volumes, bind mount, .env file, and custom bridge DNS discovery.',
    runCommands: [
      'cd labs/docker/03-volumes-and-networking',
      'cp .env.example .env',
      'docker compose up -d',
      'docker compose ps',
      'docker compose down',
    ],
    lectureIds: ['s04-l03', 's04-l04', 's04-l05', 's04-l12', 's04-l13', 's04-l14', 's04-l17', 's05-l14', 's05-l15', 's05-l16'],
  },
  {
    id: 'k8s-01-deployment-service-ingress',
    domain: 'kubernetes',
    title: 'Deployments, Services, Ingress & Gateway API',
    path: 'labs/kubernetes/01-deployment-service-ingress',
    summary: 'Production Deployment with RollingUpdate, ClusterIP/NodePort Services, Ingress, and Gateway API canary HTTPRoute.',
    runCommands: [
      'cd labs/kubernetes/01-deployment-service-ingress',
      'kubectl apply --dry-run=client -f .',
      'kubectl apply -f deployment.yaml -f service.yaml',
      'kubectl get all -n demo-web',
    ],
    lectureIds: ['s07-l14', 's07-l21', 's07-l24', 's07-l26', 's07-l28', 's07-l36', 's07-l37', 's07-l38'],
  },
  {
    id: 'k8s-02-hpa-and-probes',
    domain: 'kubernetes',
    title: 'Probes, HorizontalPodAutoscaler & PodDisruptionBudget',
    path: 'labs/kubernetes/02-hpa-and-probes',
    summary: 'Startup/Readiness/Liveness probes paired with autoscaling/v2 HPA and voluntary drain protection PDB.',
    runCommands: [
      'cd labs/kubernetes/02-hpa-and-probes',
      'kubectl apply --dry-run=client -f .',
      'kubectl get hpa,pdb -n demo-web',
    ],
    lectureIds: ['s07-l39', 's07-l40', 's07-l41', 's09-l24', 's09-l35'],
  },
  {
    id: 'k8s-03-storage-statefulset-config',
    domain: 'kubernetes',
    title: 'Dynamic StorageClass, StatefulSets & ConfigMaps/Secrets',
    path: 'labs/kubernetes/03-storage-statefulset-config',
    summary: 'WaitForFirstConsumer StorageClass, headless Service + StatefulSet volumeClaimTemplates, and ConfigMap/Secret mounts.',
    runCommands: [
      'cd labs/kubernetes/03-storage-statefulset-config',
      'kubectl apply --dry-run=client -f .',
      'kubectl get sc,pvc,sts -n demo-data',
    ],
    lectureIds: ['s08-l06', 's08-l07', 's08-l08', 's08-l10', 's08-l11', 's08-l12', 's08-l13', 's08-l14'],
  },
  {
    id: 'k8s-04-rbac-networkpolicy-scheduling',
    domain: 'kubernetes',
    title: 'RBAC, Default-Deny NetworkPolicy & Scheduling Constraints',
    path: 'labs/kubernetes/04-rbac-networkpolicy-scheduling',
    summary: 'Least-privilege ServiceAccount Role, default-deny NetworkPolicy with DNS allow, SecurityContext, affinity, and tolerations.',
    runCommands: [
      'cd labs/kubernetes/04-rbac-networkpolicy-scheduling',
      'kubectl apply --dry-run=client -f .',
      'kubectl auth can-i get pods --as=system:serviceaccount:demo-sec:app-reader -n demo-sec',
    ],
    lectureIds: ['s09-l04', 's09-l05', 's09-l07', 's09-l08', 's09-l11', 's09-l15', 's09-l18', 's09-l22'],
  },
  {
    id: 'tf-01-aws-ec2-basics',
    domain: 'terraform',
    title: 'Clean Terraform HCL Structure: Variables, Locals & Data Sources',
    path: 'labs/terraform/01-aws-ec2-basics',
    summary: 'Modular file layout (versions, variables, locals, data, main, outputs) provisioning an EC2 instance via data lookup.',
    runCommands: [
      'cd labs/terraform/01-aws-ec2-basics',
      'terraform fmt -check',
      'terraform init -backend=false',
      'terraform validate',
    ],
    lectureIds: ['s12-l13', 's12-l14', 's12-l15', 's12-l16', 's12-l19', 's12-l29', 's12-l30'],
  },
  {
    id: 'tf-02-remote-backend-s3-lockfile',
    domain: 'terraform',
    title: 'Remote State Backends & Locking (AWS S3 / GCS / Azure)',
    path: 'labs/terraform/02-remote-backend-s3-lockfile',
    summary: 'Native S3 use_lockfile (TF >= 1.11), GCS precondition/generation-match locking, and AzureRM Entra auth.',
    runCommands: [
      'cd labs/terraform/02-remote-backend-s3-lockfile',
      'terraform fmt -check',
    ],
    lectureIds: ['s12-l22', 's12-l24', 's12-l25', 's12-l27'],
  },
  {
    id: 'tf-03-reusable-vpc-module',
    domain: 'terraform',
    title: 'Reusable Network Module & Environment Isolation',
    path: 'labs/terraform/03-reusable-vpc-module',
    summary: 'Reusable modules/network consumed from envs/dev/main.tf following production Terraform folder conventions.',
    runCommands: [
      'cd labs/terraform/03-reusable-vpc-module/envs/dev',
      'terraform init -backend=false',
      'terraform validate',
    ],
    lectureIds: ['s12-l31', 's12-l32', 's12-l35'],
  },
  {
    id: 'git-01-branching-merge-rebase-bisect',
    domain: 'git',
    title: 'Branching, Merge Conflict, Cherry-Pick, Stash & Git Bisect Lab',
    path: 'labs/git/01-branching-merge-rebase-bisect',
    summary: 'Self-contained sandbox script walking through merges, conflict resolution, stash, cherry-pick, tags, and bisect.',
    runCommands: [
      'cd labs/git/01-branching-merge-rebase-bisect',
      './practice-lab.ps1   # or bash practice-lab.sh',
    ],
    lectureIds: ['s13-l15', 's13-l16', 's13-l22', 's13-l23', 's13-l24', 's13-l26'],
  },
  {
    id: 'git-02-commit-msg-hook',
    domain: 'git',
    title: 'Conventional Commits Hook via core.hooksPath',
    path: 'labs/git/02-commit-msg-hook',
    summary: 'Working .githooks/commit-msg validator configured via git config core.hooksPath .githooks.',
    runCommands: [
      'cd labs/git/02-commit-msg-hook',
      './setup.ps1   # or bash setup.sh',
    ],
    lectureIds: ['s13-l28'],
  },
  {
    id: 'cloud-01-multi-cloud-cli-reference',
    domain: 'cloud',
    title: 'Multi-Cloud CLI Reference (AWS / Azure / GCP)',
    path: 'labs/cloud/01-multi-cloud-cli-reference',
    summary: 'Side-by-side aws, az, and gcloud CLI commands for VMs, EKS/AKS/GKE, Object Storage, VPC, KMS, and tags.',
    runCommands: [
      'cd labs/cloud/01-multi-cloud-cli-reference',
      '# Inspect aws-commands.sh, azure-commands.sh, and gcp-commands.sh side by side',
    ],
    lectureIds: ['s10-l08', 's10-l19', 's11-l15', 's11-l21', 's11-l31'],
  },
];

function collectFiles(dir, baseDir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(full, baseDir));
    } else if (entry.isFile()) {
      const rel = path.relative(baseDir, full).replace(/\\/g, '/');
      const content = fs.readFileSync(full, 'utf8').replace(/\r\n/g, '\n').trimEnd();
      results.push({ name: rel, content });
    }
  }
  results.sort((a, b) => {
    if (a.name === 'README.md') return 1;
    if (b.name === 'README.md') return -1;
    return a.name.localeCompare(b.name);
  });
  return results;
}

function main() {
  const curriculum = JSON.parse(fs.readFileSync(curriculumPath, 'utf8'));
  const validIds = new Set(curriculum.sections.flatMap((s) => s.items).map((i) => i.id));

  const labs = [];
  const lectureToLabIds = {};

  for (const spec of LAB_SPECS) {
    const absDir = path.join(root, spec.path);
    if (!fs.existsSync(absDir)) {
      throw new Error(`Missing lab directory: ${spec.path}`);
    }
    for (const lid of spec.lectureIds) {
      if (!validIds.has(lid)) {
        throw new Error(`Unknown lectureId "${lid}" in lab "${spec.id}"`);
      }
      if (!lectureToLabIds[lid]) lectureToLabIds[lid] = [];
      lectureToLabIds[lid].push(spec.id);
    }

    const files = collectFiles(absDir, absDir);
    if (files.length === 0) {
      throw new Error(`Lab "${spec.id}" contains no files.`);
    }
    labs.push({ ...spec, files });
  }

  const payload = {
    version: 1,
    count: labs.length,
    labs,
    lectureToLabIds,
  };

  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  console.log(`Wrote ${outPath} (${labs.length} labs, ${Object.keys(lectureToLabIds).length} linked lectures).`);
}

main();

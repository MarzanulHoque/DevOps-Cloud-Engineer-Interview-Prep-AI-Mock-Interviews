import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const INPUT_PATH = path.join(ROOT_DIR, 'scripts', 'data-src', 'curriculum-source.json');
const OUTPUT_PATH = path.join(ROOT_DIR, 'app', 'data', 'curriculum.json');

const COURSE_TITLE = 'DevOps & Cloud Engineer Interview Prep (AI Mock Interviews)';
const SOURCE_URL = 'https://www.udemy.com/course/aws-azure-google-cloud-devops-interview/';

const SECTION_DOMAINS = new Map([
  [1, 'intro'],
  [2, 'devops'],
  [3, 'docker'],
  [4, 'docker'],
  [5, 'docker'],
  [6, 'docker'],
  [7, 'kubernetes'],
  [8, 'kubernetes'],
  [9, 'kubernetes'],
  [10, 'cloud'],
  [11, 'cloud'],
  [12, 'terraform'],
  [13, 'git'],
  [14, 'docker'],
  [15, 'kubernetes'],
  [16, 'cloud'],
  [17, 'terraform'],
  [18, 'git'],
  [19, 'career'],
]);

const META_TITLE_PATTERN =
  /Ready to (Learn|Review)|How to remember|Technology Change|How to stay relevant|HALF WAY|How to be Productive|All Work and No Play/i;

// Explicit repairs for Udemy's 80-character clipped or trailing-artifact lecture titles.
// Keys match verbatim rawTitle values from scripts/data-src/curriculum-source.json.
const TITLE_REPAIRS = new Map([
  [
    '01 02 Can you explain the sequence of steps in creating and deploying a Containe',
    '01 02 Can you explain the sequence of steps in creating and deploying a Container?',
  ],
  [
    '02 03 What is the difference between ENTRYPOINT and CMD in a Dockerfile? explain',
    '02 03 What is the difference between ENTRYPOINT and CMD in a Dockerfile?',
  ],
  [
    '02 07 What is a multi stage build, and how can it be used to reduce the size of',
    '02 07 What is a multi-stage build, and how can it be used to reduce the size of a Docker image?',
  ],
  [
    '03 03 How do you set memory & CPU usage for containers & get Memory, & CPU Usage',
    '03 03 How do you set memory & CPU limits for containers and monitor memory & CPU usage?',
  ],
  [
    '03 05 How do you get all the system level information about docker? Like events',
    '03 05 How do you get system-level information about Docker (events, stats, df & info)?',
  ],
  [
    '06 08 How does Pod Security Admission work? What is Pod Security Standards(PSS)',
    '06 08 How does Pod Security Admission work? What is Pod Security Standards (PSS)?',
  ],
  [
    '01 03 How does Terraform compare to other tools that help with Infrastructure as',
    '01 03 How does Terraform compare to other Infrastructure as Code (IaC) tools?',
  ],
  [
    '01 07 Can you give a Practical Example of Creating a New Git Repo and Pushing it',
    '01 07 Can you give a Practical Example of Creating a New Git Repo and Pushing it to GitHub?',
  ],
  [
    '03 03 How Can You Pause Your Work and Come Back Later Without Losing Anything? (',
    '03 03 How Can You Pause Your Work and Come Back Later Without Losing Anything? (Git Stash)',
  ],
  // Typo, grammar and clarity fixes.
  [
    '01 03 What is Continuous Integration (CI) and Continuous Deployment (CD)?',
    '01 03 What is Continuous Integration (CI), Continuous Delivery and Continuous Deployment (CD)?',
  ],
  ['01 04 How can your run Kubernetes?', '01 04 How can you run Kubernetes?'],
  ['09 06 What is a Operator?', '09 06 What is an Operator?'],
  ['08 08 What is need for Probes?', '08 08 Why do we need Probes?'],
  [
    '04 02 Can you recommended a Terraform Project File Structure?',
    '04 02 Can you recommend a Terraform Project File Structure?',
  ],
  ['02 05 What is a Forking?', '02 05 What is Forking?'],
  ['06 03 Practical Example? RBAC with Service Account', '06 03 Practical Example: RBAC with Service Account'],
  [
    '03 05 Scenario How to Quickly Find the Commit That Introduced a Bug in Git',
    '03 05 Scenario: How to Quickly Find the Commit That Introduced a Bug in Git',
  ],
  [
    '03 06 Scenario How Can You Create Git Shortcuts to Save Time and Type Less?',
    '03 06 Scenario: How Can You Create Git Shortcuts to Save Time and Type Less?',
  ],
  [
    '00 Getting Started with Cloud Interview AWS, Azure and Google Cloud Interview',
    '00 Getting Started with Cloud Interviews (AWS, Azure and Google Cloud)',
  ],
  ['02 04 Where is Structured Data stored OLAP vs OLTP', '02 04 Where is Structured Data Stored? OLTP vs OLAP'],
  [
    '02 05 Where is Semi Structured Data stored NoSQL Databases',
    '02 05 Where is Semi-Structured Data Stored? NoSQL Databases',
  ],
  [
    '02 06 Where is Unstructured Data stored File, Block, or Object storage',
    '02 06 Where is Unstructured Data Stored? File, Block, or Object Storage',
  ],
]);

// Description fixes keyed by item id: transcription typos, outdated or wrong claims, and
// wording that contradicts the interview answers. Each [from, to] must match exactly.
const DESCRIPTION_REPAIRS = new Map([
  ['s03-l16', [[
    'Understand that container images are immutable; modify a running container and commit a new image using docker run, docker exec, and docker commit.',
    'Understand that container images are immutable: you change an image by updating the Dockerfile and building a new version. docker commit can snapshot a running container, but it is not used for real releases.',
  ]]],
  ['s04-l08', [['and volumes from,', 'and --volumes-from,']]],
  ['s05-l08', [[
    'and the latest tag.',
    'and the latest tag, and why teams now sign images with Sigstore Cosign, Notation or AWS Signer instead.',
  ]]],
  ['s05-l17', [['and use dev.env with docker compose up.', 'and use docker compose --env-file dev.env up.']]],
  ['s06-l02', [[', -network,', ', --network,']]],
  ['s07-l09', [['with master and worker nodes', 'with control plane and worker nodes']]],
  ['s07-l10', [[
    'distinguishing master (control plane) and worker (data plane) nodes',
    'distinguishing the control plane and worker nodes (data plane)',
  ]]],
  ['s07-l18', [['Explore cluster ip, node port, and load balancer in Kubernetes', 'Explore ClusterIP, NodePort, and LoadBalancer Services in Kubernetes']]],
  ['s07-l20', [[
    'currency exchange dot default dot service dot cluster dot local',
    'currency-exchange.default.svc.cluster.local',
  ]]],
  ['s07-l34', [['service-name.namespace.sec.cluster.local', 'service-name.namespace.svc.cluster.local']]],
  ['s08-l13', [[
    'secrets are base64 encoded, config maps store plain text configuration.',
    'config maps store plain-text settings, while secrets are only base64-encoded (encoding, not encryption), so enable encryption at rest.',
  ]]],
  ['s09-l03', [['and master and worker nodes', 'and control plane and worker nodes']]],
  ['s09-l07', [['port-to-port', 'pod-to-pod']]],
  ['s09-l12', [['Clare', 'Clair']]],
  ['s09-l22', [['including master taints for gpu attached nodes', 'including control-plane taints and reserving GPU nodes']]],
  ['s09-l23', [['including master nodes', 'including control plane nodes']]],
  ['s09-l37', [
    ['deploy available clusters', 'deploy highly available clusters'],
    ['Helm and customize', 'Helm and Kustomize'],
  ]],
  ['s09-l38', [[
    'containerd, cri-o, and Docker',
    'containerd and CRI-O (Docker Engine support via dockershim was removed in Kubernetes 1.24)',
  ]]],
  ['s09-l41', [['three or more master nodes', 'three or more control plane nodes']]],
  ['s09-l46', [['Explore customize', 'Explore Kustomize']]],
  ['s09-l47', [['customize uses overlays', 'Kustomize uses overlays']]],
  ['s10-l21', [['Google Cloud Firestore', 'Google Cloud Filestore']]],
  ['s12-l20', [[
    'and provision an Apache web server using a provisioner.',
    'and install an Apache web server at boot (the course uses a provisioner; user_data is the preferred approach).',
  ]]],
  ['s12-l25', [[
    'and lock with dynamodb to prevent concurrent applies.',
    'and lock it with S3 native locking (use_lockfile) to prevent concurrent applies; DynamoDB locking is the older method.',
  ]]],
  ['s12-l26', [['lock-based collaboration with DynamoDB.', 'lock-based collaboration with S3 native locking.']]],
  ['s12-l28', [['optional DynamoDB locking, and encryption', 'S3 native locking (use_lockfile), and encryption']]],
  ['s12-l32', [[
    'Use dev.tf and stage.tf with locals.tf and terraform.tfvars for environment-specific workflows.',
    'For multiple environments, give each one (dev, stage, prod) its own folder and terraform.tfvars, and keep reusable code in modules.',
  ]]],
  ['s12-l34', [[
    'enabling safe testing and multi-environment provisioning.',
    'enabling safe testing and multi-environment provisioning. Workspaces suit identical test copies; for production, separate folders give stronger isolation.',
  ]]],
  ['s13-l06', [['golden standard', 'gold standard']]],
  ['s13-l28', [['.git/hooks/commit_message', '.git/hooks/commit-msg']]],
]);

const appliedDescRepairs = new Set();

function repairDescription(itemId, description) {
  const fixes = DESCRIPTION_REPAIRS.get(itemId);
  if (!fixes) return description;
  let out = description;
  for (const [from, to] of fixes) {
    if (!out.includes(from)) {
      throw new Error(`DESCRIPTION_REPAIRS ${itemId}: text not found: ${JSON.stringify(from)}`);
    }
    out = out.replace(from, to);
  }
  appliedDescRepairs.add(itemId);
  return out;
}

function pad2(num) {
  return String(num).padStart(2, '0');
}

function parseSectionHeader(rawHeader) {
  const match = rawHeader.match(/^(.*?)\s+\d+\s+lectures?(?:\s*[•·]\s*([^•·]+?)|\s*0)?\s*$/i);
  if (!match) {
    return { title: rawHeader.trim(), durationText: null };
  }
  const title = match[1].trim();
  const durationText = match[2] ? match[2].trim() : null;
  return { title, durationText };
}

function main() {
  if (!fs.existsSync(INPUT_PATH)) {
    throw new Error(`Input file not found: ${INPUT_PATH}`);
  }

  const rawData = JSON.parse(fs.readFileSync(INPUT_PATH, 'utf8'));
  if (!Array.isArray(rawData.sections)) {
    throw new Error('Expected "sections" array in curriculum-source.json');
  }

  const appliedRepairs = new Set();
  let totalItems = 0;
  let totalLectures = 0;
  let totalRoleplays = 0;
  let totalMeta = 0;

  const sections = rawData.sections.map((rawSection) => {
    const id = rawSection.sectionNumber;
    const domain = SECTION_DOMAINS.get(id);
    if (!domain) {
      throw new Error(`No domain mapping defined for section ${id}`);
    }

    const rawHeader = rawSection.header;
    const { title: sectionTitle, durationText } = parseSectionHeader(rawHeader);

    let lectureIndex = 0;
    let roleplayIndex = 0;

    const items = rawSection.items.map((rawItem) => {
      const isRolePlay = Boolean(rawItem.isRolePlay);
      const type = isRolePlay ? 'roleplay' : 'lecture';

      let itemId;
      if (isRolePlay) {
        roleplayIndex += 1;
        totalRoleplays += 1;
        itemId = `s${pad2(id)}-rp${pad2(roleplayIndex)}`;
      } else {
        lectureIndex += 1;
        totalLectures += 1;
        itemId = `s${pad2(id)}-l${pad2(lectureIndex)}`;
      }
      totalItems += 1;

      const rawTitle = rawItem.title;
      const isMeta = META_TITLE_PATTERN.test(rawTitle);
      if (isMeta) {
        totalMeta += 1;
      }

      let title = rawTitle.trim();
      if (TITLE_REPAIRS.has(rawTitle)) {
        title = TITLE_REPAIRS.get(rawTitle);
        appliedRepairs.add(rawTitle);
      }

      return {
        id: itemId,
        sectionId: id,
        domain,
        type,
        isMeta,
        title,
        rawTitle,
        duration: rawItem.duration ?? null,
        isPreview: Boolean(rawItem.isPreview),
        description: repairDescription(itemId, typeof rawItem.description === 'string' ? rawItem.description : ''),
      };
    });

    return {
      id,
      title: sectionTitle,
      rawHeader,
      lectureCount: lectureIndex,
      roleplayCount: roleplayIndex,
      durationText,
      domain,
      items,
    };
  });

  const unusedRepairs = [...TITLE_REPAIRS.keys()].filter((k) => !appliedRepairs.has(k));
  if (unusedRepairs.length > 0) {
    throw new Error(`Unused TITLE_REPAIRS entries: ${JSON.stringify(unusedRepairs)}`);
  }
  const unusedDescRepairs = [...DESCRIPTION_REPAIRS.keys()].filter((k) => !appliedDescRepairs.has(k));
  if (unusedDescRepairs.length > 0) {
    throw new Error(`Unused DESCRIPTION_REPAIRS entries: ${JSON.stringify(unusedDescRepairs)}`);
  }

  const output = {
    courseTitle: COURSE_TITLE,
    sourceUrl: SOURCE_URL,
    generatedAt: new Date().toISOString(),
    totals: {
      sections: sections.length,
      items: totalItems,
      lectures: totalLectures,
      roleplays: totalRoleplays,
      meta: totalMeta,
    },
    sections,
  };

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify(output, null, 2)}\n`, 'utf8');

  console.log(`Built ${OUTPUT_PATH}`);
  console.log(
    `Totals: sections=${output.totals.sections}, items=${output.totals.items}, lectures=${output.totals.lectures}, roleplays=${output.totals.roleplays}, meta=${output.totals.meta}, titleRepairs=${appliedRepairs.size}`
  );
}

main();

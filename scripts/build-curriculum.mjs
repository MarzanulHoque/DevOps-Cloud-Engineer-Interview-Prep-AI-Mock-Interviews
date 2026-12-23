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
]);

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
        description: typeof rawItem.description === 'string' ? rawItem.description : '',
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

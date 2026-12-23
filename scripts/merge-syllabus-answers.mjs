import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const curriculumPath = path.join(root, 'app/data/curriculum.json');
const srcDir = path.join(root, 'scripts/data-src');
const outPath = path.join(root, 'app/data/syllabus-answers.json');

const SOURCE_FILES = [
  'answers-intro-devops-git.json',
  'answers-docker.json',
  'answers-k8s-core.json',
  'answers-k8s-adv.json',
  'answers-cloud.json',
  'answers-terraform.json',
];

const curriculum = JSON.parse(fs.readFileSync(curriculumPath, 'utf8'));
const expectedIds = curriculum.sections
  .flatMap((s) => s.items)
  .filter((i) => i.type === 'lecture' && !i.isMeta)
  .map((i) => i.id);
const expectedSet = new Set(expectedIds);

const merged = {};
const dupes = [];
const extras = [];

for (const file of SOURCE_FILES) {
  const fullPath = path.join(srcDir, file);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Missing source file: ${file}`);
  }
  const data = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  for (const [id, entry] of Object.entries(data)) {
    if (merged[id]) dupes.push(`${id} (in ${file})`);
    if (!expectedSet.has(id)) extras.push(`${id} (in ${file})`);
    if (!entry || typeof entry.summary !== 'string' || !entry.summary.trim()) {
      throw new Error(`Invalid/empty summary for ${id} in ${file}`);
    }
    if (typeof entry.answer !== 'string' || !entry.answer.trim()) {
      throw new Error(`Invalid/empty answer for ${id} in ${file}`);
    }
    if (!Array.isArray(entry.keyTakeaways) || entry.keyTakeaways.length === 0) {
      throw new Error(`Missing keyTakeaways for ${id} in ${file}`);
    }
    const clean = {
      summary: entry.summary.trim(),
      answer: entry.answer.trim(),
      keyTakeaways: entry.keyTakeaways.map((k) => String(k).trim()).filter(Boolean),
    };
    if (typeof entry.code === 'string' && entry.code.trim()) {
      clean.code = entry.code.replace(/\r\n/g, '\n').trimEnd();
    }
    merged[id] = clean;
  }
}

const missing = expectedIds.filter((id) => !merged[id]);
if (dupes.length || extras.length || missing.length) {
  console.error('Merge failed:');
  if (dupes.length) console.error('  Duplicates:', dupes);
  if (extras.length) console.error('  Unexpected IDs:', extras);
  if (missing.length) console.error(`  Missing IDs (${missing.length}):`, missing.slice(0, 20));
  process.exit(1);
}

// Preserve curriculum lecture order for clean diffs
const ordered = {};
for (const id of expectedIds) {
  ordered[id] = merged[id];
}

const payload = { version: 1, count: expectedIds.length, answers: ordered };
fs.writeFileSync(outPath, JSON.stringify(payload, null, 2) + '\n', 'utf8');
console.log(`Wrote ${outPath} (${expectedIds.length} syllabus lecture answers).`);

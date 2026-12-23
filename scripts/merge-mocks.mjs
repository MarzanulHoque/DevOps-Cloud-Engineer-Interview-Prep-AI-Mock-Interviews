import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT_DIR, 'scripts', 'data-src');
const CURRICULUM_PATH = path.join(ROOT_DIR, 'app', 'data', 'curriculum.json');
const OUTPUT_PATH = path.join(ROOT_DIR, 'app', 'data', 'mock-interviews.json');

const SOURCE_FILES = [
  'mock-s07-k8s-core.json',
  'mock-s14-docker.json',
  'mock-s15-k8s-part1.json',
  'mock-s15-k8s-part2.json',
  'mock-s16-cloud.json',
  'mock-s17-terraform.json',
  'mock-s18-git.json',
];

const curriculum = JSON.parse(fs.readFileSync(CURRICULUM_PATH, 'utf8'));
const expectedRoleplays = [];
const rpById = new Map();

for (const section of curriculum.sections) {
  for (const item of section.items) {
    if (item.type === 'roleplay') {
      const entry = {
        id: item.id,
        sectionId: section.id,
        domain: item.domain,
        title: item.title,
      };
      expectedRoleplays.push(entry);
      rpById.set(entry.id, entry);
    }
  }
}

const byCurriculumId = new Map();
const seenRoundIds = new Set();
const errors = [];

for (const file of SOURCE_FILES) {
  const fullPath = path.join(SRC_DIR, file);
  const items = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  if (!Array.isArray(items)) {
    throw new Error(`${file} must export a JSON array`);
  }
  for (const round of items) {
    if (seenRoundIds.has(round.id)) {
      errors.push(`Duplicate round id: ${round.id} (in ${file})`);
    }
    seenRoundIds.add(round.id);

    if (byCurriculumId.has(round.curriculumItemId)) {
      errors.push(`Duplicate curriculumItemId: ${round.curriculumItemId} (in ${file})`);
    }
    const expected = rpById.get(round.curriculumItemId);
    if (!expected) {
      errors.push(`Unknown curriculumItemId: ${round.curriculumItemId} (in ${file})`);
      continue;
    }
    if (round.id !== `mock-${expected.id}`) {
      errors.push(`Unexpected round id "${round.id}" (expected "mock-${expected.id}")`);
    }
    if (round.sectionId !== expected.sectionId) {
      errors.push(`sectionId mismatch for ${expected.id}: got ${round.sectionId}, expected ${expected.sectionId}`);
    }
    if (round.domain !== expected.domain) {
      errors.push(`domain mismatch for ${expected.id}: got "${round.domain}", expected "${expected.domain}"`);
    }
    if (round.title !== expected.title) {
      errors.push(`title mismatch for ${expected.id}:\n  got:      "${round.title}"\n  expected: "${expected.title}"`);
    }
    const serialized = JSON.stringify(round);
    if (/\b(TODO|FIXME|PLACEHOLDER|LOREM IPSUM|TO BE DETERMINED)\b/i.test(serialized)) {
      errors.push(`Placeholder marker found in ${round.id}`);
    }
    byCurriculumId.set(round.curriculumItemId, round);
  }
}

for (const expected of expectedRoleplays) {
  if (!byCurriculumId.has(expected.id)) {
    errors.push(`Missing round for curriculum item ${expected.id} ("${expected.title}")`);
  }
}

if (errors.length > 0) {
  console.error('Merge failed with errors:');
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

const orderedRounds = expectedRoleplays.map((rp) => byCurriculumId.get(rp.id));
const output = {
  version: 1,
  rounds: orderedRounds,
};

fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify(output, null, 2)}\n`, 'utf8');

const byDomain = {};
const bySection = {};
for (const r of orderedRounds) {
  byDomain[r.domain] = (byDomain[r.domain] || 0) + 1;
  bySection[r.sectionId] = (bySection[r.sectionId] || 0) + 1;
}

console.log(`Wrote ${OUTPUT_PATH}`);
console.log(`Total rounds: ${orderedRounds.length}`);
console.log('By domain:', byDomain);
console.log('By section:', bySection);

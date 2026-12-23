import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'app', 'data');

const PARTIAL_MODE = process.argv.includes('--partial');

const EXPECTED_TOTALS = {
  sections: 19,
  items: 371,
  lectures: 320,
  roleplays: 51,
  meta: 17,
};

const VALID_DOMAINS = new Set([
  'intro',
  'devops',
  'docker',
  'kubernetes',
  'cloud',
  'terraform',
  'git',
  'career',
]);

const VALID_DIFFICULTIES = new Set(['core', 'intermediate', 'advanced']);

const REQUIRED_CHEATSHEET_TABS = [
  'cloud-matrix',
  'docker',
  'kubernetes',
  'terraform',
  'git',
  'devops',
];

const CLIPPED_ENDING_PATTERNS = [
  { label: 'trailing "Containe"', re: /\bContaine$/i },
  { label: 'trailing "explain"', re: /\bexplain$/i },
  { label: 'trailing "of"', re: /\bof$/i },
  { label: 'trailing "Like events"', re: /Like events$/i },
  { label: 'trailing "Infrastructure as"', re: /Infrastructure as$/i },
  { label: 'trailing "Pushing it"', re: /Pushing it$/i },
  { label: 'trailing "("', re: /\($/ },
  {
    label: 'dangling trailing preposition/conjunction/article',
    re: /\b(the|a|an|to|in|and|or|for|with|from|as|at|by|on|into|between|about)$/i,
  },
];

const errors = [];
const warnings = [];
const summaries = [];

function fail(scope, message) {
  errors.push(`[${scope}] ${message}`);
}

function warn(scope, message) {
  warnings.push(`[${scope}] ${message}`);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function hasBalancedParens(text) {
  let depth = 0;
  for (const ch of text) {
    if (ch === '(') depth += 1;
    else if (ch === ')') {
      depth -= 1;
      if (depth < 0) return false;
    }
  }
  return depth === 0;
}

function readJsonFile(filename) {
  const fullPath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(fullPath)) {
    return { exists: false, fullPath, data: null };
  }
  try {
    const raw = fs.readFileSync(fullPath, 'utf8');
    return { exists: true, fullPath, data: JSON.parse(raw) };
  } catch (err) {
    fail(filename, `Invalid JSON in ${fullPath}: ${err.message}`);
    return { exists: true, fullPath, data: null };
  }
}

function validateCurriculum(data) {
  const scope = 'curriculum.json';
  if (!data || typeof data !== 'object') {
    fail(scope, 'Root value must be an object.');
    return null;
  }

  for (const field of ['courseTitle', 'sourceUrl', 'generatedAt']) {
    if (!isNonEmptyString(data[field])) {
      fail(scope, `Missing or empty top-level field "${field}".`);
    }
  }

  if (!data.totals || typeof data.totals !== 'object') {
    fail(scope, 'Missing top-level "totals" object.');
  } else {
    for (const [key, expected] of Object.entries(EXPECTED_TOTALS)) {
      if (data.totals[key] !== expected) {
        fail(scope, `totals.${key} expected ${expected}, got ${data.totals[key]}.`);
      }
    }
  }

  if (!Array.isArray(data.sections)) {
    fail(scope, '"sections" must be an array.');
    return null;
  }

  if (data.sections.length !== EXPECTED_TOTALS.sections) {
    fail(scope, `Expected ${EXPECTED_TOTALS.sections} sections, got ${data.sections.length}.`);
  }

  const sectionIds = new Set();
  const itemIds = new Set();
  const roleplays = [];
  let totalItems = 0;
  let totalLectures = 0;
  let totalRoleplays = 0;
  let totalMeta = 0;

  for (const section of data.sections) {
    if (!section || typeof section !== 'object') {
      fail(scope, 'Encountered non-object section entry.');
      continue;
    }

    const sid = section.id;
    const sLabel = `section ${sid}`;
    if (!Number.isInteger(sid) || sid < 1 || sid > EXPECTED_TOTALS.sections) {
      fail(scope, `Invalid section id: ${sid}.`);
    } else if (sectionIds.has(sid)) {
      fail(scope, `Duplicate section id: ${sid}.`);
    } else {
      sectionIds.add(sid);
    }

    if (!isNonEmptyString(section.title)) {
      fail(scope, `${sLabel} has empty title.`);
    }
    if (!isNonEmptyString(section.rawHeader)) {
      fail(scope, `${sLabel} has empty rawHeader.`);
    }
    if (!VALID_DOMAINS.has(section.domain)) {
      fail(scope, `${sLabel} has invalid domain "${section.domain}".`);
    }
    if (section.durationText !== null && !isNonEmptyString(section.durationText)) {
      fail(scope, `${sLabel} durationText must be a non-empty string or null.`);
    }
    if (!Array.isArray(section.items)) {
      fail(scope, `${sLabel} items must be an array.`);
      continue;
    }

    let secLectures = 0;
    let secRoleplays = 0;

    for (const item of section.items) {
      totalItems += 1;
      if (!item || typeof item !== 'object') {
        fail(scope, `${sLabel} has non-object item.`);
        continue;
      }

      const itemLabel = `${sLabel} item "${item.id ?? '<missing>'}"`;
      if (!isNonEmptyString(item.id)) {
        fail(scope, `${itemLabel} has missing or empty id.`);
      } else if (itemIds.has(item.id)) {
        fail(scope, `Duplicate item id: "${item.id}".`);
      } else {
        itemIds.add(item.id);
      }

      if (item.sectionId !== sid) {
        fail(scope, `${itemLabel} sectionId (${item.sectionId}) does not match parent section (${sid}).`);
      }
      if (!VALID_DOMAINS.has(item.domain)) {
        fail(scope, `${itemLabel} has invalid domain "${item.domain}".`);
      } else if (item.domain !== section.domain) {
        fail(scope, `${itemLabel} domain ("${item.domain}") does not match section domain ("${section.domain}").`);
      }

      if (item.type === 'lecture') {
        secLectures += 1;
        totalLectures += 1;
      } else if (item.type === 'roleplay') {
        secRoleplays += 1;
        totalRoleplays += 1;
        roleplays.push(item);
      } else {
        fail(scope, `${itemLabel} has invalid type "${item.type}".`);
      }

      if (typeof item.isMeta !== 'boolean') {
        fail(scope, `${itemLabel} isMeta must be a boolean.`);
      } else if (item.isMeta) {
        totalMeta += 1;
      }

      if (!isNonEmptyString(item.title)) {
        fail(scope, `${itemLabel} has empty title.`);
      } else {
        if (!hasBalancedParens(item.title)) {
          fail(scope, `${itemLabel} has unmatched parentheses in title: "${item.title}".`);
        }
        const trimmedTitle = item.title.trim();
        for (const pattern of CLIPPED_ENDING_PATTERNS) {
          if (pattern.re.test(trimmedTitle)) {
            fail(scope, `${itemLabel} appears clipped (${pattern.label}): "${item.title}".`);
          }
        }
      }

      if (!isNonEmptyString(item.rawTitle)) {
        fail(scope, `${itemLabel} has empty rawTitle.`);
      }
      if (item.duration !== null && typeof item.duration !== 'string') {
        fail(scope, `${itemLabel} duration must be string or null.`);
      }
      if (typeof item.isPreview !== 'boolean') {
        fail(scope, `${itemLabel} isPreview must be a boolean.`);
      }
      if (typeof item.description !== 'string') {
        fail(scope, `${itemLabel} description must be a string.`);
      }
    }

    if (section.lectureCount !== secLectures) {
      fail(scope, `${sLabel} lectureCount (${section.lectureCount}) does not match computed count (${secLectures}).`);
    }
    if (section.roleplayCount !== secRoleplays) {
      fail(scope, `${sLabel} roleplayCount (${section.roleplayCount}) does not match computed count (${secRoleplays}).`);
    }
  }

  if (totalItems !== EXPECTED_TOTALS.items) {
    fail(scope, `Computed items count expected ${EXPECTED_TOTALS.items}, got ${totalItems}.`);
  }
  if (totalLectures !== EXPECTED_TOTALS.lectures) {
    fail(scope, `Computed lectures count expected ${EXPECTED_TOTALS.lectures}, got ${totalLectures}.`);
  }
  if (totalRoleplays !== EXPECTED_TOTALS.roleplays) {
    fail(scope, `Computed roleplays count expected ${EXPECTED_TOTALS.roleplays}, got ${totalRoleplays}.`);
  }
  if (totalMeta !== EXPECTED_TOTALS.meta) {
    fail(scope, `Computed meta count expected ${EXPECTED_TOTALS.meta}, got ${totalMeta}.`);
  }

  summaries.push(
    `curriculum.json: sections=${data.sections.length}, items=${totalItems}, lectures=${totalLectures}, roleplays=${totalRoleplays}, meta=${totalMeta}`
  );

  return { roleplays };
}

function validateFlashcards(data) {
  const scope = 'flashcards.json';
  if (!data || typeof data !== 'object' || !Array.isArray(data.cards)) {
    fail(scope, 'Root object must contain a "cards" array.');
    return;
  }

  if (data.cards.length < 140) {
    fail(scope, `Expected at least 140 flashcards, got ${data.cards.length}.`);
  }

  const ids = new Set();
  for (const [index, card] of data.cards.entries()) {
    const label = `card[${index}] (${card?.id ?? '<missing>'})`;
    if (!card || typeof card !== 'object') {
      fail(scope, `${label} must be an object.`);
      continue;
    }
    if (!isNonEmptyString(card.id)) {
      fail(scope, `${label} has missing or empty id.`);
    } else if (ids.has(card.id)) {
      fail(scope, `Duplicate card id: "${card.id}".`);
    } else {
      ids.add(card.id);
    }

    if (!Number.isInteger(card.sectionId) || card.sectionId < 1 || card.sectionId > EXPECTED_TOTALS.sections) {
      fail(scope, `${label} has invalid sectionId: ${card.sectionId}.`);
    }
    if (!VALID_DOMAINS.has(card.domain)) {
      fail(scope, `${label} has invalid domain: "${card.domain}".`);
    }
    if (!VALID_DIFFICULTIES.has(card.difficulty)) {
      fail(scope, `${label} has invalid difficulty: "${card.difficulty}".`);
    }
    if (!isNonEmptyString(card.front)) {
      fail(scope, `${label} has empty front.`);
    }
    if (!isNonEmptyString(card.back)) {
      fail(scope, `${label} has empty back.`);
    }
    if (!Array.isArray(card.tags)) {
      fail(scope, `${label} tags must be an array.`);
    } else if (card.tags.some((t) => !isNonEmptyString(t))) {
      fail(scope, `${label} tags must contain only non-empty strings.`);
    }
  }

  summaries.push(`flashcards.json: cards=${data.cards.length}`);
}

function validateMockInterviews(data, curriculumRoleplays) {
  const scope = 'mock-interviews.json';
  if (!data || typeof data !== 'object' || !Array.isArray(data.rounds)) {
    fail(scope, 'Root object must contain a "rounds" array.');
    return;
  }

  if (data.rounds.length !== EXPECTED_TOTALS.roleplays) {
    fail(scope, `Expected exactly ${EXPECTED_TOTALS.roleplays} mock interview rounds, got ${data.rounds.length}.`);
  }

  const rpById = new Map();
  if (curriculumRoleplays) {
    for (const rp of curriculumRoleplays) {
      rpById.set(rp.id, rp);
    }
  }

  const roundIds = new Set();
  const matchedCurriculumIds = new Set();

  for (const [index, round] of data.rounds.entries()) {
    const label = `round[${index}] (${round?.id ?? '<missing>'})`;
    if (!round || typeof round !== 'object') {
      fail(scope, `${label} must be an object.`);
      continue;
    }

    if (!isNonEmptyString(round.id)) {
      fail(scope, `${label} has missing or empty id.`);
    } else if (roundIds.has(round.id)) {
      fail(scope, `Duplicate round id: "${round.id}".`);
    } else {
      roundIds.add(round.id);
    }

    if (!isNonEmptyString(round.curriculumItemId)) {
      fail(scope, `${label} has missing or empty curriculumItemId.`);
    } else if (matchedCurriculumIds.has(round.curriculumItemId)) {
      fail(scope, `${label} duplicates curriculumItemId "${round.curriculumItemId}".`);
    } else {
      matchedCurriculumIds.add(round.curriculumItemId);
      if (curriculumRoleplays) {
        const expected = rpById.get(round.curriculumItemId);
        if (!expected) {
          fail(scope, `${label} curriculumItemId "${round.curriculumItemId}" does not match any role-play item in curriculum.json.`);
        } else if (round.title !== expected.title) {
          fail(scope, `${label} title "${round.title}" does not match curriculum role-play title "${expected.title}".`);
        }
      }
    }

    if (!isNonEmptyString(round.title)) {
      fail(scope, `${label} has empty title.`);
    }
    if (!isNonEmptyString(round.scenario)) {
      fail(scope, `${label} has empty scenario.`);
    }

    if (!Array.isArray(round.questions) || round.questions.length < 3) {
      fail(scope, `${label} must have at least 3 questions.`);
    } else {
      for (const [qIdx, q] of round.questions.entries()) {
        if (!q || !isNonEmptyString(q.prompt) || !isNonEmptyString(q.hint)) {
          fail(scope, `${label} questions[${qIdx}] must have non-empty prompt and hint.`);
        }
      }
    }

    if (!Array.isArray(round.followUps) || round.followUps.length < 2) {
      fail(scope, `${label} must have at least 2 followUps.`);
    } else if (round.followUps.some((f) => !isNonEmptyString(f))) {
      fail(scope, `${label} followUps must contain only non-empty strings.`);
    }

    if (!Array.isArray(round.rubric) || round.rubric.length < 4) {
      fail(scope, `${label} must have at least 4 rubric items.`);
    } else if (round.rubric.some((r) => !isNonEmptyString(r))) {
      fail(scope, `${label} rubric must contain only non-empty strings.`);
    }

    const ma = round.modelAnswer;
    if (!ma || typeof ma !== 'object') {
      fail(scope, `${label} missing modelAnswer object.`);
    } else {
      if (!isNonEmptyString(ma.summary)) {
        fail(scope, `${label} modelAnswer.summary must be non-empty.`);
      }
      if (!Array.isArray(ma.keyPoints) || ma.keyPoints.length < 3 || ma.keyPoints.some((p) => !isNonEmptyString(p))) {
        fail(scope, `${label} modelAnswer.keyPoints must contain at least 3 non-empty strings.`);
      }
      if (!isNonEmptyString(ma.sampleResponse)) {
        fail(scope, `${label} modelAnswer.sampleResponse must be non-empty.`);
      }
    }
  }

  if (curriculumRoleplays) {
    for (const rp of curriculumRoleplays) {
      if (!matchedCurriculumIds.has(rp.id)) {
        fail(scope, `Missing mock interview round for curriculum role-play "${rp.id}" ("${rp.title}").`);
      }
    }
  }

  summaries.push(`mock-interviews.json: rounds=${data.rounds.length}`);
}

function validateCheatsheets(data) {
  const scope = 'cheatsheets.json';
  if (!data || typeof data !== 'object' || !Array.isArray(data.tabs)) {
    fail(scope, 'Root object must contain a "tabs" array.');
    return;
  }

  const tabsById = new Map();
  for (const [index, tab] of data.tabs.entries()) {
    if (!tab || typeof tab !== 'object' || !isNonEmptyString(tab.id)) {
      fail(scope, `tabs[${index}] missing valid id.`);
      continue;
    }
    if (tabsById.has(tab.id)) {
      fail(scope, `Duplicate tab id: "${tab.id}".`);
      continue;
    }
    tabsById.set(tab.id, tab);

    if (!Array.isArray(tab.sections) || tab.sections.length === 0) {
      fail(scope, `Tab "${tab.id}" must have non-empty "sections" array.`);
      continue;
    }

    for (const [sIdx, section] of tab.sections.entries()) {
      const label = `tab "${tab.id}" sections[${sIdx}]`;
      if (!section || typeof section !== 'object') {
        fail(scope, `${label} must be an object.`);
        continue;
      }
      if (!isNonEmptyString(section.heading)) {
        fail(scope, `${label} must have non-empty heading.`);
      }
      const hasRows = Array.isArray(section.rows) && section.rows.length > 0;
      const hasSnippets = Array.isArray(section.snippets) && section.snippets.length > 0;
      const hasBullets = Array.isArray(section.bullets) && section.bullets.length > 0;

      if (!hasRows && !hasSnippets && !hasBullets) {
        fail(scope, `${label} must contain non-empty rows, snippets, or bullets.`);
      }
      if (Array.isArray(section.rows) && section.rows.length > 0) {
        if (section.rows.some((row) => !Array.isArray(row) || row.length === 0)) {
          fail(scope, `${label} rows must be non-empty arrays.`);
        }
      }
      if (Array.isArray(section.snippets) && section.snippets.length > 0) {
        if (section.snippets.some((sn) => !sn || !isNonEmptyString(sn.label) || !isNonEmptyString(sn.code))) {
          fail(scope, `${label} snippets must have non-empty label and code.`);
        }
      }
      if (Array.isArray(section.bullets) && section.bullets.length > 0) {
        if (section.bullets.some((b) => !isNonEmptyString(b))) {
          fail(scope, `${label} bullets must be non-empty strings.`);
        }
      }
    }
  }

  for (const requiredId of REQUIRED_CHEATSHEET_TABS) {
    if (!tabsById.has(requiredId)) {
      fail(scope, `Missing required cheat sheet tab "${requiredId}".`);
    }
  }

  summaries.push(`cheatsheets.json: tabs=${data.tabs.length}`);
}

function validateSyllabusAnswers(data, nonMetaLectures) {
  const scope = 'syllabus-answers.json';
  if (!data || typeof data !== 'object' || !data.answers || typeof data.answers !== 'object') {
    fail(scope, 'Root object must contain an "answers" object keyed by lecture id.');
    return;
  }

  const entries = Object.entries(data.answers);
  if (nonMetaLectures && entries.length !== nonMetaLectures.length) {
    fail(scope, `Expected exactly ${nonMetaLectures.length} non-meta lecture answers, got ${entries.length}.`);
  }

  const expectedIds = new Set((nonMetaLectures || []).map((l) => l.id));
  for (const [id, ans] of entries) {
    if (nonMetaLectures && !expectedIds.has(id)) {
      fail(scope, `Unexpected answer key "${id}" (not a non-meta lecture).`);
    }
    if (!ans || typeof ans !== 'object') {
      fail(scope, `Answer "${id}" must be an object.`);
      continue;
    }
    if (!isNonEmptyString(ans.summary)) fail(scope, `Answer "${id}" missing non-empty summary.`);
    if (!isNonEmptyString(ans.answer)) fail(scope, `Answer "${id}" missing non-empty answer.`);
    if (!Array.isArray(ans.keyTakeaways) || ans.keyTakeaways.length === 0 || ans.keyTakeaways.some((k) => !isNonEmptyString(k))) {
      fail(scope, `Answer "${id}" keyTakeaways must be a non-empty array of non-empty strings.`);
    }
    // Check only actual command spans (backticked inline code and ans.code lines) so prose warnings do not false-positive.
    const cmdLines = [];
    for (const m of `${ans.summary || ''}\n${ans.answer || ''}`.matchAll(/`([^`]+)`/g)) {
      cmdLines.push(m[1]);
    }
    if (typeof ans.code === 'string') {
      cmdLines.push(...ans.code.split('\n').filter((line) => !line.trim().startsWith('#')));
    }
    for (const cmd of cmdLines) {
      if (/\bdocker logs\b[^`]*--previous\b/i.test(cmd)) {
        fail(scope, `Answer "${id}" contains invalid command "${cmd}".`);
      }
      if (/\bkubectl logs\b.*(?:(?:\s-f\b|\s--follow\b).*\s--previous\b|\s--previous\b.*(?:\s-f\b|\s--follow\b))/i.test(cmd)) {
        fail(scope, `Answer "${id}" combines invalid "kubectl logs -f --previous" in "${cmd}".`);
      }
    }
  }

  if (nonMetaLectures) {
    const missing = nonMetaLectures.filter((l) => !data.answers[l.id]).map((l) => l.id);
    if (missing.length > 0) {
      fail(scope, `Missing answers for ${missing.length} non-meta lecture(s): ${missing.slice(0, 10).join(', ')}`);
    }
  }

  summaries.push(`syllabus-answers.json: answers=${entries.length}`);
}

function validateLabs(data, validIds) {
  const scope = 'labs.json';
  if (!data || typeof data !== 'object' || !Array.isArray(data.labs)) {
    fail(scope, 'Root object must contain a "labs" array.');
    return;
  }
  if (data.labs.length < 13) {
    fail(scope, `Expected at least 13 labs, got ${data.labs.length}.`);
  }
  const seen = new Set();
  for (const [idx, lab] of data.labs.entries()) {
    const label = `lab[${idx}] (${lab?.id ?? '<missing>'})`;
    if (!isNonEmptyString(lab.id) || seen.has(lab.id)) {
      fail(scope, `${label} missing or duplicate id.`);
    } else {
      seen.add(lab.id);
    }
    if (!isNonEmptyString(lab.title) || !isNonEmptyString(lab.path) || !isNonEmptyString(lab.summary)) {
      fail(scope, `${label} missing title, path, or summary.`);
    }
    if (!Array.isArray(lab.files) || lab.files.length === 0) {
      fail(scope, `${label} must include at least 1 file.`);
    } else if (lab.files.some((f) => !isNonEmptyString(f.name) || !isNonEmptyString(f.content))) {
      fail(scope, `${label} contains an empty file name or content.`);
    }
    if (validIds && Array.isArray(lab.lectureIds)) {
      for (const lid of lab.lectureIds) {
        if (!validIds.has(lid)) {
          fail(scope, `${label} references unknown lectureId "${lid}".`);
        }
      }
    }
  }
  summaries.push(`labs.json: labs=${data.labs.length}`);
}

function main() {
  const modeLabel = PARTIAL_MODE ? 'partial' : 'strict';
  console.log(`Verifying app/data datasets (${modeLabel} mode)...`);

  const curriculumFile = readJsonFile('curriculum.json');
  let curriculumContext = null;
  if (!curriculumFile.exists) {
    fail('curriculum.json', `Required file missing: ${curriculumFile.fullPath}`);
  } else if (curriculumFile.data) {
    curriculumContext = validateCurriculum(curriculumFile.data);
  }

  const nonMetaLectures = curriculumContext
    ? curriculumFile.data.sections
        .flatMap((s) => s.items || [])
        .filter((i) => i.type === 'lecture' && !i.isMeta)
    : null;

  const allCurriculumIds = curriculumContext
    ? new Set(curriculumFile.data.sections.flatMap((s) => s.items || []).map((i) => i.id))
    : null;

  const optionalFiles = [
    { name: 'flashcards.json', validate: (d) => validateFlashcards(d) },
    {
      name: 'mock-interviews.json',
      validate: (d) => validateMockInterviews(d, curriculumContext?.roleplays ?? null),
    },
    { name: 'cheatsheets.json', validate: (d) => validateCheatsheets(d) },
    { name: 'syllabus-answers.json', validate: (d) => validateSyllabusAnswers(d, nonMetaLectures) },
    { name: 'labs.json', validate: (d) => validateLabs(d, allCurriculumIds) },
  ];

  for (const entry of optionalFiles) {
    const file = readJsonFile(entry.name);
    if (!file.exists) {
      if (!PARTIAL_MODE) {
        fail(entry.name, `Required file missing in strict mode: ${file.fullPath}`);
      } else {
        warn(entry.name, 'Not present yet (skipped in --partial mode).');
      }
    } else if (file.data) {
      entry.validate(file.data);
    }
  }

  for (const s of summaries) {
    console.log(`  OK  ${s}`);
  }
  for (const w of warnings) {
    console.warn(`  SKIP ${w}`);
  }

  if (errors.length > 0) {
    console.error(`\nVerification FAILED with ${errors.length} error(s):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(`\nVerification PASSED (${modeLabel} mode).`);
}

main();

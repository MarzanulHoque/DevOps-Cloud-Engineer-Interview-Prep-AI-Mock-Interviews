#!/usr/bin/env node
/**
 * Deterministic Markdown generator from app/data/*.json (single source of truth).
 *
 * Generates:
 *   - PROGRESS.md
 *   - study-guide/07-mock-interview-playbook.md
 *   - study-guide/08-cheatsheets.md
 *
 * Zero external dependencies. Plain Node.js ESM.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'app', 'data');

const DOMAIN_META = [
  { key: 'intro', label: 'Introduction', guide: 'study-guide/01-devops-fundamentals.md' },
  { key: 'devops', label: 'DevOps Fundamentals', guide: 'study-guide/01-devops-fundamentals.md' },
  { key: 'docker', label: 'Docker', guide: 'study-guide/02-docker.md' },
  { key: 'kubernetes', label: 'Kubernetes', guide: 'study-guide/03-kubernetes.md' },
  { key: 'cloud', label: 'AWS, Azure & GCP Cloud', guide: 'study-guide/04-cloud-aws-azure-gcp.md' },
  { key: 'terraform', label: 'Terraform & IaC', guide: 'study-guide/05-terraform-iac.md' },
  { key: 'git', label: 'Git & GitHub', guide: 'study-guide/06-git-github.md' },
  { key: 'career', label: 'Career & Wrap-Up', guide: null },
];

const MOCK_DOMAIN_ORDER = ['docker', 'kubernetes', 'cloud', 'terraform', 'git'];

function readJson(filename) {
  const fullPath = path.join(DATA_DIR, filename);
  return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
}

function writeDoc(relPath, content) {
  const fullPath = path.join(ROOT, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  const normalized = content.replace(/\r\n/g, '\n').trimEnd() + '\n';
  fs.writeFileSync(fullPath, normalized, 'utf8');
  return normalized.split('\n').length;
}

function escapeCell(value) {
  return String(value ?? '')
    .replace(/\|/g, '\\|')
    .replace(/\r?\n/g, '<br>');
}

function parseDurationSeconds(duration) {
  if (!duration || typeof duration !== 'string') return 0;
  const parts = duration.split(':').map(Number);
  if (parts.some(Number.isNaN)) return 0;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 0;
}

function formatTotalDuration(totalSec) {
  const hours = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

function inferCodeLang(tabId, label, code) {
  const lowerLabel = String(label || '').toLowerCase();
  const sample = String(code || '').trim();
  if (lowerLabel.includes('dockerfile') || /^FROM\s+/m.test(sample)) return 'dockerfile';
  if (lowerLabel.includes('compose.yaml') || /^services:\s*$/m.test(sample)) return 'yaml';
  if (lowerLabel.includes('networkpolicy') || /^apiVersion:\s+/m.test(sample)) return 'yaml';
  if (tabId === 'terraform' && (/\bterraform\s*\{/.test(sample) || /\bvariable\s+"/.test(sample) || /\bresource\s+"/.test(sample))) return 'hcl';
  if (tabId === 'git' && lowerLabel.includes('aliases')) return 'bash';
  if (/^(docker|kubectl|terraform|git|helm|kustomize|trivy|#)\b/m.test(sample)) return 'bash';
  return 'bash';
}

function generateProgress(curriculum, flashcards) {
  const lines = [];
  const totalSec = curriculum.sections.reduce(
    (sum, s) => sum + s.items.reduce((acc, it) => acc + parseDurationSeconds(it.duration), 0),
    0
  );

  lines.push('# DevOps & Cloud Engineer Interview Prep — Progress Tracker');
  lines.push('');
  lines.push('> Auto-generated from [`app/data/curriculum.json`](app/data/curriculum.json) and [`app/data/flashcards.json`](app/data/flashcards.json) by [`scripts/generate-docs.mjs`](scripts/generate-docs.mjs). Do not edit manually; re-run `node scripts/generate-docs.mjs` after data changes.');
  lines.push('');
  lines.push(`**Course Baseline:** *${curriculum.courseTitle}*  `);
  lines.push(`**Totals:** ${curriculum.totals.sections} sections · ${curriculum.totals.items} items (${curriculum.totals.lectures} lectures + ${curriculum.totals.roleplays} Role Plays) · ${curriculum.totals.meta} \`[Meta]\` items · ${formatTotalDuration(totalSec)} video · ${flashcards.cards.length} flashcards  `);
  lines.push('**Quick Links:** [README](README.md) · [Mock Interview Playbook](study-guide/07-mock-interview-playbook.md) · [Cheat Sheets](study-guide/08-cheatsheets.md)');
  lines.push('');
  lines.push('## Summary by Domain');
  lines.push('');
  lines.push('| Domain | Sections | Items | Lectures | Role Plays | Meta | Flashcards | Study Guide |');
  lines.push('|---|---:|---:|---:|---:|---:|---:|---|');

  const flashcardsByDomain = new Map();
  for (const card of flashcards.cards) {
    flashcardsByDomain.set(card.domain, (flashcardsByDomain.get(card.domain) || 0) + 1);
  }

  for (const dom of DOMAIN_META) {
    const secs = curriculum.sections.filter((s) => s.domain === dom.key);
    const items = secs.reduce((n, s) => n + s.items.length, 0);
    const lectures = secs.reduce((n, s) => n + s.lectureCount, 0);
    const roleplays = secs.reduce((n, s) => n + s.roleplayCount, 0);
    const meta = secs.reduce((n, s) => n + s.items.filter((i) => i.isMeta).length, 0);
    const cards = flashcardsByDomain.get(dom.key) || 0;
    const secNums = secs.map((s) => s.id).join(', ');
    const guideLink = dom.guide ? `[${path.basename(dom.guide)}](${dom.guide})` : '—';
    lines.push(`| ${dom.label} | ${secNums} | ${items} | ${lectures} | ${roleplays} | ${meta} | ${cards} | ${guideLink} |`);
  }

  lines.push(`| **Total** | **1–19** | **${curriculum.totals.items}** | **${curriculum.totals.lectures}** | **${curriculum.totals.roleplays}** | **${curriculum.totals.meta}** | **${flashcards.cards.length}** | — |`);
  lines.push('');
  lines.push('> Items tagged `[Meta]` are intro/review/resource-link or pep-talk items (17 total) excluded from technical flashcards and hideable in the web app.');
  lines.push('');
  lines.push('## Syllabus Checklist (All 19 Sections)');
  lines.push('');

  for (const sec of curriculum.sections) {
    const domLabel = DOMAIN_META.find((d) => d.key === sec.domain)?.label ?? sec.domain;
    const parts = [];
    if (sec.lectureCount > 0) parts.push(`${sec.lectureCount} lecture${sec.lectureCount === 1 ? '' : 's'}`);
    if (sec.roleplayCount > 0) parts.push(`${sec.roleplayCount} Role Play${sec.roleplayCount === 1 ? '' : 's'}`);
    if (sec.durationText) parts.push(sec.durationText);

    lines.push(`### Section ${sec.id}: ${sec.title}`);
    lines.push('');
    lines.push(`*Domain:* ${domLabel} · *Scope:* ${parts.join(' · ')}`);
    lines.push('');

    for (const item of sec.items) {
      const tags = [];
      if (item.isMeta) tags.push('`[Meta]`');
      if (item.type === 'roleplay') tags.push('`[Role Play]`');
      const prefix = tags.length > 0 ? `${tags.join(' ')} ` : '';
      const durationStr = item.duration ? ` *(${item.duration})*` : '';
      const titlePart =
        item.type === 'roleplay'
          ? `[${item.title}](study-guide/07-mock-interview-playbook.md#${item.id})`
          : item.title;
      lines.push(`- [ ] \`${item.id}\` ${prefix}${titlePart}${durationStr}`);
    }

    lines.push('');
  }

  return lines.join('\n');
}

function generateMockPlaybook(mockData) {
  const lines = [];
  const rounds = mockData.rounds;

  lines.push('# 07 — Mock Interview Playbook (All 51 Role Play Rounds)');
  lines.push('');
  lines.push('> Auto-generated from [`app/data/mock-interviews.json`](../app/data/mock-interviews.json) by [`scripts/generate-docs.mjs`](../scripts/generate-docs.mjs). Do not edit manually; re-run `node scripts/generate-docs.mjs` after data changes.');
  lines.push('');
  lines.push('Use these 51 structured mock interview rounds aloud (or with a partner / timer) alongside the interactive simulator in `app/`. Each round includes a realistic scenario, ordered core questions with hints, interviewer follow-ups, a self-scoring rubric, and a collapsible model answer.');
  lines.push('');
  lines.push('**Related Study Guides:** [Docker](02-docker.md) · [Kubernetes](03-kubernetes.md) · [Cloud (AWS/Azure/GCP)](04-cloud-aws-azure-gcp.md) · [Terraform](05-terraform-iac.md) · [Git & GitHub](06-git-github.md) · [Cheat Sheets](08-cheatsheets.md)');
  lines.push('');
  lines.push('## Round Overview');
  lines.push('');
  lines.push('| Domain | Rounds | Sections | Total Target Time | Study Guide |');
  lines.push('|---|---:|---|---:|---|');

  for (const domKey of MOCK_DOMAIN_ORDER) {
    const domRounds = rounds.filter((r) => r.domain === domKey);
    const meta = DOMAIN_META.find((d) => d.key === domKey);
    const secList = [...new Set(domRounds.map((r) => r.sectionId))].sort((a, b) => a - b).join(', ');
    const mins = domRounds.reduce((n, r) => n + (r.recommendedMinutes || 0), 0);
    const guideFile = meta?.guide ? path.basename(meta.guide) : null;
    const guideLink = guideFile ? `[${guideFile}](${guideFile})` : '—';
    lines.push(`| [${meta?.label ?? domKey}](#${domKey}-rounds) | ${domRounds.length} | ${secList} | ${mins} min | ${guideLink} |`);
  }

  const uniqueSections = [...new Set(rounds.map((r) => r.sectionId))].sort((a, b) => a - b);
  const ranges = [];
  for (const id of uniqueSections) {
    const last = ranges[ranges.length - 1];
    if (last && id === last[1] + 1) last[1] = id;
    else ranges.push([id, id]);
  }
  const sectionRangeLabel = ranges.map(([s, e]) => (s === e ? `${s}` : `${s}–${e}`)).join(', ');
  const totalMins = rounds.reduce((n, r) => n + (r.recommendedMinutes || 0), 0);
  lines.push(`| **Total** | **${rounds.length}** | **${sectionRangeLabel}** | **${totalMins} min** | — |`);
  lines.push('');

  for (const domKey of MOCK_DOMAIN_ORDER) {
    const domRounds = rounds.filter((r) => r.domain === domKey);
    const meta = DOMAIN_META.find((d) => d.key === domKey);

    lines.push(`<a id="${domKey}-rounds"></a>`);
    lines.push('');
    lines.push(`## ${meta?.label ?? domKey} (${domRounds.length} Rounds)`);
    lines.push('');
    lines.push('**Jump to round:**');
    lines.push('');
    for (const r of domRounds) {
      lines.push(`- [\`${r.curriculumItemId}\` — ${r.title}](#${r.curriculumItemId}) *(${r.difficulty}, ${r.recommendedMinutes} min)*`);
    }
    lines.push('');

    for (const r of domRounds) {
      lines.push(`<a id="${r.curriculumItemId}"></a>`);
      lines.push('');
      lines.push(`### ${r.curriculumItemId}: ${r.title}`);
      lines.push('');
      lines.push(`- **ID:** \`${r.id}\` · **Section:** ${r.sectionId} · **Domain:** ${meta?.label ?? r.domain} · **Difficulty:** \`${r.difficulty}\` · **Recommended Time:** ${r.recommendedMinutes} min`);
      lines.push('');
      lines.push('#### Scenario');
      lines.push('');
      lines.push(r.scenario.trim());
      lines.push('');
      lines.push('#### Core Questions');
      lines.push('');
      r.questions.forEach((q, idx) => {
        lines.push(`${idx + 1}. **${q.prompt.trim()}**`);
        if (q.hint) {
          lines.push(`   - *Hint:* ${q.hint.trim()}`);
        }
      });
      lines.push('');
      if (Array.isArray(r.followUps) && r.followUps.length > 0) {
        lines.push('#### Follow-Up Questions');
        lines.push('');
        for (const fu of r.followUps) {
          lines.push(`- ${fu.trim()}`);
        }
        lines.push('');
      }
      lines.push('#### Self-Scoring Rubric');
      lines.push('');
      for (const crit of r.rubric) {
        lines.push(`- [ ] ${crit.trim()}`);
      }
      lines.push('');
      lines.push('<details>');
      lines.push('<summary>Model Answer</summary>');
      lines.push('');
      if (r.modelAnswer.summary) {
        lines.push(`**Summary:** ${r.modelAnswer.summary.trim()}`);
        lines.push('');
      }
      if (Array.isArray(r.modelAnswer.keyPoints) && r.modelAnswer.keyPoints.length > 0) {
        lines.push('**Key Talking Points:**');
        lines.push('');
        for (const pt of r.modelAnswer.keyPoints) {
          lines.push(`- ${pt.trim()}`);
        }
        lines.push('');
      }
      if (r.modelAnswer.sampleResponse) {
        lines.push('**Sample Spoken Response:**');
        lines.push('');
        lines.push(r.modelAnswer.sampleResponse.trim());
        lines.push('');
      }
      lines.push('</details>');
      lines.push('');
      lines.push('---');
      lines.push('');
    }
  }

  return lines.join('\n');
}

function generateCheatsheets(cheatsheets) {
  const lines = [];

  lines.push('# 08 — Quick-Reference Cheat Sheets & Multi-Cloud Matrix');
  lines.push('');
  lines.push('> Auto-generated from [`app/data/cheatsheets.json`](../app/data/cheatsheets.json) by [`scripts/generate-docs.mjs`](../scripts/generate-docs.mjs). Do not edit manually; re-run `node scripts/generate-docs.mjs` after data changes.');
  lines.push('');
  lines.push('Rapid last-minute interview revision across all 6 reference tabs. Use the interactive **Cheat Sheets** view inside `app/` for one-click copy buttons and quick filtering.');
  lines.push('');
  lines.push('## Tabs');
  lines.push('');
  for (const tab of cheatsheets.tabs) {
    lines.push(`- [${tab.title}](#${tab.id}) — ${tab.description}`);
  }
  lines.push('');

  for (const tab of cheatsheets.tabs) {
    lines.push(`<a id="${tab.id}"></a>`);
    lines.push('');
    lines.push(`## ${tab.title}`);
    lines.push('');
    lines.push(tab.description);
    lines.push('');

    for (const sec of tab.sections) {
      lines.push(`### ${sec.heading}`);
      lines.push('');

      if (Array.isArray(sec.columns) && Array.isArray(sec.rows) && sec.rows.length > 0) {
        lines.push(`| ${sec.columns.map(escapeCell).join(' | ')} |`);
        lines.push(`| ${sec.columns.map(() => '---').join(' | ')} |`);
        for (const row of sec.rows) {
          lines.push(`| ${row.map(escapeCell).join(' | ')} |`);
        }
        lines.push('');
      }

      if (Array.isArray(sec.bullets) && sec.bullets.length > 0) {
        for (const bullet of sec.bullets) {
          lines.push(`- ${bullet.trim()}`);
        }
        lines.push('');
      }

      if (Array.isArray(sec.snippets) && sec.snippets.length > 0) {
        for (const sn of sec.snippets) {
          const lang = inferCodeLang(tab.id, sn.label, sn.code);
          if (sn.label) {
            lines.push(`**${sn.label}:**`);
            lines.push('');
          }
          lines.push(`\`\`\`${lang}`);
          lines.push(String(sn.code).replace(/\r\n/g, '\n').trimEnd());
          lines.push('```');
          lines.push('');
        }
      }
    }
  }

  return lines.join('\n');
}

function generateSyllabusQA(curriculum, syllabusAnswers) {
  const answers = syllabusAnswers?.answers || {};
  const lines = [];

  lines.push('# 09 — Complete Syllabus Q&A Guide (All 303 Lectures)');
  lines.push('');
  lines.push('> Auto-generated from [`app/data/curriculum.json`](../app/data/curriculum.json) and [`app/data/syllabus-answers.json`](../app/data/syllabus-answers.json) by [`scripts/generate-docs.mjs`](../scripts/generate-docs.mjs). Do not edit manually; re-run `node scripts/generate-docs.mjs` after data changes.');
  lines.push('');
  lines.push('Every non-meta lecture across all 19 sections with a concise, interview-ready answer, optional CLI/YAML/HCL snippet, and key takeaways. Role Plays link straight to [`07-mock-interview-playbook.md`](07-mock-interview-playbook.md).');
  lines.push('');
  lines.push('## Sections');
  lines.push('');
  for (const s of curriculum.sections) {
    lines.push(`- [Section ${s.id}: ${s.title}](#section-${s.id})`);
  }
  lines.push('');

  for (const s of curriculum.sections) {
    lines.push(`<a id="section-${s.id}"></a>`);
    lines.push('');
    lines.push(`## Section ${s.id}: ${s.title}`);
    lines.push('');

    const items = (s.items || []).filter((i) => !i.isMeta);
    if (items.length === 0) {
      lines.push('*No technical lectures in this section.*');
      lines.push('');
      continue;
    }

    for (const item of items) {
      if (item.type === 'roleplay') {
        lines.push(`- **[Role Play]** ${item.title} — [Open Mock Round](07-mock-interview-playbook.md#${item.id})`);
        lines.push('');
        continue;
      }

      const ans = answers[item.id];
      const dur = item.duration ? ` (\`${item.duration}\`)` : '';
      lines.push(`### ${item.title}${dur}`);
      lines.push('');
      if (!ans) {
        lines.push(item.description ? item.description.trim() : '*Answer not available.*');
        lines.push('');
        continue;
      }

      lines.push(`**Summary:** ${ans.summary.trim()}`);
      lines.push('');
      lines.push(ans.answer.trim());
      lines.push('');

      if (typeof ans.code === 'string' && ans.code.trim()) {
        const lang = inferCodeLang(item.domain, item.title, ans.code);
        lines.push(`\`\`\`${lang}`);
        lines.push(ans.code.replace(/\r\n/g, '\n').trimEnd());
        lines.push('```');
        lines.push('');
      }

      if (Array.isArray(ans.keyTakeaways) && ans.keyTakeaways.length > 0) {
        lines.push('**Key Takeaways:**');
        lines.push('');
        for (const k of ans.keyTakeaways) {
          lines.push(`- ${k.trim()}`);
        }
        lines.push('');
      }
    }
  }

  return lines.join('\n');
}

function main() {
  const curriculum = readJson('curriculum.json');
  const mockData = readJson('mock-interviews.json');
  const cheatsheets = readJson('cheatsheets.json');
  const flashcards = readJson('flashcards.json');
  const syllabusAnswersPath = path.join(DATA_DIR, 'syllabus-answers.json');
  const syllabusAnswers = fs.existsSync(syllabusAnswersPath)
    ? readJson('syllabus-answers.json')
    : null;

  // Guard against accidental empty inputs
  if (!Array.isArray(curriculum.sections) || curriculum.sections.length !== 19) {
    throw new Error(`Expected 19 sections in curriculum.json, got ${curriculum.sections?.length}`);
  }
  if (!Array.isArray(mockData.rounds) || mockData.rounds.length !== 51) {
    throw new Error(`Expected 51 rounds in mock-interviews.json, got ${mockData.rounds?.length}`);
  }
  if (!Array.isArray(cheatsheets.tabs) || cheatsheets.tabs.length !== 6) {
    throw new Error(`Expected 6 tabs in cheatsheets.json, got ${cheatsheets.tabs?.length}`);
  }

  const progressLines = writeDoc('PROGRESS.md', generateProgress(curriculum, flashcards));
  const playbookLines = writeDoc(
    'study-guide/07-mock-interview-playbook.md',
    generateMockPlaybook(mockData)
  );
  const cheatsheetLines = writeDoc(
    'study-guide/08-cheatsheets.md',
    generateCheatsheets(cheatsheets)
  );

  console.log('Generated documentation from app/data/*.json:');
  console.log(`  PROGRESS.md                              ${progressLines} lines`);
  console.log(`  study-guide/07-mock-interview-playbook.md ${playbookLines} lines`);
  console.log(`  study-guide/08-cheatsheets.md             ${cheatsheetLines} lines`);

  if (syllabusAnswers) {
    const qaLines = writeDoc(
      'study-guide/09-syllabus-qa.md',
      generateSyllabusQA(curriculum, syllabusAnswers)
    );
    console.log(`  study-guide/09-syllabus-qa.md             ${qaLines} lines`);
  }
}

main();

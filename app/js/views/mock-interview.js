// Mock Interview Simulator view: two-column round picker & interactive workspace,
// live timer (cleared on destroy/switch/reset), hints, follow-ups, rubric checklist,
// model answer reveal, self-rating, attempt persistence, and history.

import { el, clear, icon, formatDuration, appendInlineFormatted } from '../dom.js';

const DOMAIN_OPTIONS = [
  ['all', 'All domains'],
  ['kubernetes', 'Kubernetes'],
  ['docker', 'Docker'],
  ['cloud', 'Cloud'],
  ['terraform', 'Terraform'],
  ['git', 'Git'],
];

const STATUS_OPTIONS = [
  ['all', 'All rounds'],
  ['todo', 'Not attempted'],
  ['attempted', 'Attempted'],
];

const RATING_LABELS = {
  1: 'Needs Work',
  2: 'Developing',
  3: 'Solid',
  4: 'Strong',
  5: 'Hire Ready',
};

function formatDateTime(ts) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ts));
  } catch {
    return new Date(ts).toLocaleString();
  }
}

function createParagraphs(text, className = '') {
  const frag = el('div', { className: `stack-sm ${className}`.trim() });
  const parts = String(text ?? '').split(/\n\s*\n/).filter(Boolean);
  for (const part of parts) {
    const p = el('p', { style: { lineHeight: '1.65' } });
    appendInlineFormatted(p, part.replace(/\n/g, ' '));
    frag.appendChild(p);
  }
  return frag;
}

function getBestScore(attempts) {
  if (!attempts || attempts.length === 0) return null;
  let bestRubricPct = -1;
  let bestLabel = '';
  let bestRating = 0;
  for (const a of attempts) {
    const pct = a.totalRubric > 0 ? a.checkedRubric.length / a.totalRubric : 0;
    if (pct > bestRubricPct || (pct === bestRubricPct && a.rating > bestRating)) {
      bestRubricPct = pct;
      bestRating = a.rating;
      bestLabel = `${a.checkedRubric.length}/${a.totalRubric}`;
    }
  }
  return { label: bestLabel, rating: bestRating, count: attempts.length };
}

let activeTimerId = null;
let activeUnsubscribe = null;

function stopTimer() {
  if (activeTimerId !== null) {
    clearInterval(activeTimerId);
    activeTimerId = null;
  }
}

export function render(container, ctx) {
  destroy();
  const { data, store, params, navigate, announce, toast } = ctx;
  const rounds = data?.mockInterviews?.rounds || [];

  const paramDomain = (params?.get('domain') || 'all').toLowerCase();
  const paramRound = params?.get('round') || null;

  let domainFilter = DOMAIN_OPTIONS.some(([id]) => id === paramDomain) ? paramDomain : 'all';
  let statusFilter = 'all';
  let searchQuery = '';

  const initialRound =
    (paramRound &&
      rounds.find((r) => r.id === paramRound || r.curriculumItemId === paramRound)) ||
    (domainFilter !== 'all' && rounds.find((r) => r.domain === domainFilter)) ||
    rounds[0] ||
    null;

  let selectedRoundId = initialRound?.id ?? null;

  // Per-active-round working state
  let elapsedSec = 0;
  let isRunning = false;
  let openHints = new Set();
  let followUpsOpen = false;
  let revealOpen = false;
  let checkedRubric = new Set();
  let selectedRating = 0;
  let draftNotes = '';
  let markSyllabusDone = true;
  let saveFeedback = null;

  // Live DOM refs for timer & history updates without full re-render
  let timerDisplayEl = null;
  let elapsedSubEl = null;
  let startPauseBtnEl = null;
  let historyCardEl = null;

  function resetRoundDraftState() {
    stopTimer();
    elapsedSec = 0;
    isRunning = false;
    openHints = new Set();
    followUpsOpen = false;
    revealOpen = false;
    checkedRubric = new Set();
    selectedRating = 0;
    draftNotes = '';
    markSyllabusDone = true;
    saveFeedback = null;
  }

  function getSelectedRound() {
    return rounds.find((r) => r.id === selectedRoundId) || null;
  }

  function updateTimerDom() {
    const round = getSelectedRound();
    if (!round || !timerDisplayEl) return;
    const recSec = Math.max(60, (Number(round.recommendedMinutes) || 8) * 60);
    const remaining = recSec - elapsedSec;

    timerDisplayEl.classList.toggle('is-warning', remaining <= 60 && remaining > 0);
    timerDisplayEl.classList.toggle('is-overtime', remaining < 0);

    if (remaining >= 0) {
      timerDisplayEl.textContent = formatDuration(remaining);
    } else {
      timerDisplayEl.textContent = `+${formatDuration(Math.abs(remaining))}`;
    }

    if (elapsedSubEl) {
      elapsedSubEl.textContent =
        remaining < 0
          ? `Overtime · Elapsed ${formatDuration(elapsedSec)}`
          : `Elapsed ${formatDuration(elapsedSec)} of ${formatDuration(recSec)}`;
    }

    if (startPauseBtnEl) {
      clear(startPauseBtnEl);
      startPauseBtnEl.appendChild(icon(isRunning ? 'pause' : 'play', 14));
      startPauseBtnEl.appendChild(document.createTextNode(isRunning ? 'Pause' : 'Start'));
    }
  }

  function startTimer() {
    if (isRunning) return;
    stopTimer();
    isRunning = true;
    activeTimerId = setInterval(() => {
      elapsedSec += 1;
      updateTimerDom();
    }, 1000);
    updateTimerDom();
  }

  function pauseTimer() {
    stopTimer();
    isRunning = false;
    updateTimerDom();
  }

  function resetTimer() {
    stopTimer();
    isRunning = false;
    elapsedSec = 0;
    updateTimerDom();
  }

  function selectRound(roundId) {
    if (roundId === selectedRoundId) return;
    resetRoundDraftState();
    selectedRoundId = roundId;
    renderPicker();
    renderWorkspace();
    const r = getSelectedRound();
    if (r) announce(`Opened mock round: ${r.title}`);
  }

  // Shell layout
  const header = el(
    'header',
    { className: 'view-header' },
    el(
      'div',
      { className: 'view-header-copy' },
      el('h1', {}, 'Mock Interview Simulator'),
      el(
        'p',
        { className: 'view-subtitle' },
        `Practice all ${rounds.length} role-play scenarios with a live timer, hints, rubrics, and model answers.`
      )
    )
  );

  // Picker controls
  const domainSelect = el(
    'select',
    {
      className: 'select',
      'aria-label': 'Filter mock rounds by domain',
      value: domainFilter,
      onChange: (e) => {
        domainFilter = e.target.value;
        renderPicker();
      },
    },
    ...DOMAIN_OPTIONS.map(([val, label]) => el('option', { value: val }, label))
  );

  const statusSelect = el(
    'select',
    {
      className: 'select',
      'aria-label': 'Filter mock rounds by attempt status',
      value: statusFilter,
      onChange: (e) => {
        statusFilter = e.target.value;
        renderPicker();
      },
    },
    ...STATUS_OPTIONS.map(([val, label]) => el('option', { value: val }, label))
  );

  const searchInput = el('input', {
    type: 'search',
    className: 'input',
    placeholder: 'Search rounds…',
    'aria-label': 'Search mock interview rounds',
    onInput: (e) => {
      searchQuery = e.target.value;
      renderPicker();
    },
  });

  const pickerCountEl = el('div', { className: 'card-subtitle tabular-nums' });
  const roundListEl = el('div', { className: 'round-list', role: 'list', 'aria-label': 'Mock interview rounds' });

  const pickerCard = el(
    'aside',
    { className: 'card card-compact stack' },
    el('div', { className: 'row-between' }, el('h2', { style: { fontSize: '0.96rem' } }, 'Rounds'), pickerCountEl),
    el('div', { className: 'stack-sm' }, searchInput, el('div', { className: 'grid-2', style: { gap: 'var(--space-2)' } }, domainSelect, statusSelect)),
    roundListEl
  );

  const workspaceEl = el('section', { className: 'stack', 'aria-label': 'Active mock interview workspace' });
  const layout = el('div', { className: 'split-layout' }, pickerCard, workspaceEl);

  container.append(header, layout);

  function renderPicker() {
    clear(roundListEl);
    const state = store.getState();
    const q = searchQuery.trim().toLowerCase();

    const filtered = rounds.filter((r) => {
      if (domainFilter !== 'all' && r.domain !== domainFilter) return false;
      const attempts = state.mockAttempts[r.id] || [];
      if (statusFilter === 'todo' && attempts.length > 0) return false;
      if (statusFilter === 'attempted' && attempts.length === 0) return false;
      if (q) {
        const hay = `${r.title} ${r.domain} ${r.scenario || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    pickerCountEl.textContent = `${filtered.length} / ${rounds.length}`;

    if (filtered.length === 0) {
      roundListEl.appendChild(
        el(
          'div',
          { className: 'card-subtitle', style: { padding: 'var(--space-4)', textAlign: 'center' } },
          'No rounds match these filters.'
        )
      );
      return;
    }

    for (const r of filtered) {
      const attempts = state.mockAttempts[r.id] || [];
      const best = getBestScore(attempts);
      const selected = r.id === selectedRoundId;

      roundListEl.appendChild(
        el(
          'button',
          {
            className: `round-item${selected ? ' is-selected' : ''}`,
            type: 'button',
            role: 'listitem',
            'aria-current': selected ? 'true' : false,
            onClick: () => selectRound(r.id),
          },
          el(
            'div',
            { className: 'row-between', style: { width: '100%' } },
            el('span', { className: `badge badge-domain-${r.domain}` }, r.domain),
            best
              ? el('span', { className: 'badge badge-success tabular-nums' }, `Best ${best.label}`)
              : el('span', { className: 'badge tabular-nums' }, `${r.recommendedMinutes}m`)
          ),
          el(
            'div',
            {
              style: {
                fontSize: '0.84rem',
                fontWeight: selected ? '650' : '550',
                color: 'var(--ink)',
                lineHeight: '1.35',
              },
            },
            r.title
          ),
          el(
            'div',
            { className: 'card-subtitle tabular-nums' },
            `${r.recommendedMinutes} min · ${r.difficulty}` + (best ? ` · ${best.count} attempt${best.count === 1 ? '' : 's'}` : '')
          )
        )
      );
    }
  }

  function renderHistoryInto(host, round) {
    clear(host);
    const attempts = store.getMockAttempts(round.id).slice().reverse();

    host.appendChild(
      el(
        'div',
        { className: 'row-between' },
        el('h3', {}, `Attempt History (${attempts.length})`),
        attempts.length > 0
          ? el('span', { className: 'card-subtitle' }, 'Newest first')
          : null
      )
    );

    if (attempts.length === 0) {
      host.appendChild(
        el(
          'p',
          { className: 'card-subtitle' },
          'No attempts saved for this round yet. Draft your answer, reveal the rubric, and save your first score.'
        )
      );
      return;
    }

    for (let i = 0; i < attempts.length; i += 1) {
      const a = attempts[i];
      const hasNotes = Boolean(a.notes && a.notes.trim());
      host.appendChild(
        el(
          'details',
          { className: 'section-panel' },
          el(
            'summary',
            { style: { padding: 'var(--space-3) var(--space-4)' } },
            el('span', { className: 'section-chevron', style: { display: 'inline-flex' } }, icon('chevronDown', 16)),
            el(
              'div',
              { className: 'cluster', style: { flex: '1' } },
              el('span', { style: { fontWeight: '600', fontSize: '0.86rem' } }, formatDateTime(a.timestamp)),
              el('span', { className: 'badge badge-accent tabular-nums' }, `Rubric ${a.checkedRubric.length}/${a.totalRubric}`),
              a.rating > 0
                ? el('span', { className: 'badge badge-success tabular-nums' }, `Rating ${a.rating}/5`)
                : null,
              el('span', { className: 'badge tabular-nums' }, icon('clock', 11), formatDuration(a.elapsedSec))
            )
          ),
          el(
            'div',
            { className: 'section-body stack-sm', style: { padding: 'var(--space-4)' } },
            hasNotes
              ? el(
                  'div',
                  { className: 'stack-sm' },
                  el('div', { className: 'field-label' }, 'Saved Candidate Notes'),
                  el(
                    'p',
                    {
                      style: {
                        whiteSpace: 'pre-wrap',
                        fontSize: '0.86rem',
                        color: 'var(--ink-secondary)',
                        lineHeight: '1.55',
                      },
                    },
                    a.notes
                  )
                )
              : el('p', { className: 'card-subtitle' }, 'No written notes saved with this attempt.'),
            a.checkedRubric.length > 0
              ? el(
                  'div',
                  { className: 'stack-sm' },
                  el('div', { className: 'field-label' }, 'Rubric Points Covered'),
                  el(
                    'ul',
                    { style: { margin: '0', paddingLeft: '1.25rem', fontSize: '0.84rem', color: 'var(--ink-secondary)' } },
                    ...a.checkedRubric.map((idx) => {
                      const li = el('li', {});
                      appendInlineFormatted(li, round.rubric?.[idx] ?? `Item #${idx + 1}`);
                      return li;
                    })
                  )
                )
              : null
          )
        )
      );
    }
  }

  function renderWorkspace() {
    clear(workspaceEl);
    const round = getSelectedRound();
    if (!round) {
      historyCardEl = null;
      workspaceEl.appendChild(
        el(
          'div',
          { className: 'state-panel' },
          el('h2', {}, 'No mock interview round selected'),
          el('p', { className: 'view-subtitle' }, 'Pick a round from the list to begin practicing.')
        )
      );
      return;
    }

    const rubricItems = Array.isArray(round.rubric) ? round.rubric : [];
    const followUps = Array.isArray(round.followUps) ? round.followUps : [];
    const questions = Array.isArray(round.questions) ? round.questions : [];
    const model = round.modelAnswer || {};

    // Timer controls
    timerDisplayEl = el('div', { className: 'timer-display', role: 'timer', 'aria-live': 'off' }, formatDuration((Number(round.recommendedMinutes) || 8) * 60));
    elapsedSubEl = el('div', { className: 'card-subtitle tabular-nums' });

    startPauseBtnEl = el(
      'button',
      {
        className: 'btn btn-primary btn-sm',
        type: 'button',
        onClick: () => (isRunning ? pauseTimer() : startTimer()),
      },
      icon(isRunning ? 'pause' : 'play', 14),
      isRunning ? 'Pause' : 'Start'
    );

    const resetBtn = el(
      'button',
      {
        className: 'btn btn-secondary btn-sm',
        type: 'button',
        onClick: resetTimer,
      },
      icon('reset', 14),
      'Reset'
    );

    updateTimerDom();

    // Workspace header card
    const topCard = el(
      'div',
      { className: 'card stack' },
      el(
        'div',
        { className: 'row-between', style: { flexWrap: 'wrap', alignItems: 'flex-start' } },
        el(
          'div',
          { className: 'stack-sm', style: { flex: '1', minWidth: '240px' } },
          el(
            'div',
            { className: 'cluster' },
            el('span', { className: `badge badge-domain-${round.domain}` }, round.domain),
            el('span', { className: 'badge' }, round.difficulty),
            el('span', { className: 'badge tabular-nums' }, icon('clock', 11), `${round.recommendedMinutes} min`),
            round.curriculumItemId
              ? el(
                  'a',
                  {
                    className: 'badge badge-accent',
                    href: `#syllabus?section=${round.sectionId}&item=${encodeURIComponent(round.curriculumItemId)}`,
                    onClick: (e) => {
                      e.preventDefault();
                      navigate('syllabus', { section: round.sectionId, item: round.curriculumItemId });
                    },
                  },
                  `Section ${round.sectionId}`
                )
              : null
          ),
          el('h2', { style: { fontSize: '1.25rem' } }, round.title)
        ),
        el(
          'div',
          {
            style: {
              padding: 'var(--space-3) var(--space-4)',
              borderRadius: 'var(--radius-md)',
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-end',
              gap: '6px',
            },
          },
          timerDisplayEl,
          elapsedSubEl,
          el('div', { className: 'cluster' }, startPauseBtnEl, resetBtn)
        )
      ),
      el(
        'div',
        { className: 'scenario-box' },
        el(
          'div',
          {
            className: 'stat-label',
            style: { marginBottom: '6px', color: 'var(--accent-text)' },
          },
          'Interviewer Scenario'
        ),
        createParagraphs(round.scenario)
      )
    );

    // Questions card
    const questionsCard = el(
      'div',
      { className: 'card stack' },
      el('h3', {}, `Core Questions (${questions.length})`),
      ...questions.map((q, idx) => {
        const hintOpen = openHints.has(idx);
        const hintId = `mock-hint-${round.id}-${idx}`;
        const hintBox = q.hint
          ? el(
              'div',
              {
                id: hintId,
                hidden: !hintOpen,
                className: 'alert',
                style: { fontSize: '0.84rem', color: 'var(--ink-secondary)' },
              },
              el('div', {}, el('strong', {}, 'Hint: '), (() => {
                const span = el('span', {});
                appendInlineFormatted(span, q.hint);
                return span;
              })())
            )
          : null;

        return el(
          'div',
          { className: 'question-card' },
          el(
            'div',
            { className: 'row-between', style: { alignItems: 'flex-start' } },
            el(
              'div',
              { style: { flex: '1', fontWeight: '600', fontSize: '0.94rem', lineHeight: '1.45' } },
              `${idx + 1}. `,
              (() => {
                const span = el('span', {});
                appendInlineFormatted(span, q.prompt);
                return span;
              })()
            ),
            q.hint
              ? el(
                  'button',
                  {
                    className: 'btn btn-ghost btn-sm',
                    type: 'button',
                    'aria-expanded': hintOpen ? 'true' : 'false',
                    'aria-controls': hintId,
                    onClick: (e) => {
                      const next = !openHints.has(idx);
                      if (next) openHints.add(idx);
                      else openHints.delete(idx);
                      hintBox.hidden = !next;
                      e.currentTarget.setAttribute('aria-expanded', next ? 'true' : 'false');
                      e.currentTarget.textContent = next ? 'Hide Hint' : 'Hint';
                    },
                  },
                  hintOpen ? 'Hide Hint' : 'Hint'
                )
              : null
          ),
          hintBox
        );
      }),
      followUps.length > 0
        ? el(
            'div',
            { className: 'stack-sm', style: { marginTop: 'var(--space-2)' } },
            (() => {
              const fuId = `mock-followups-${round.id}`;
              const fuPanel = el(
                'div',
                {
                  id: fuId,
                  hidden: !followUpsOpen,
                  className: 'question-card',
                  style: { background: 'var(--bg-subtle)' },
                },
                el(
                  'ul',
                  { style: { margin: '0', paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.9rem' } },
                  ...followUps.map((f) => {
                    const li = el('li', {});
                    appendInlineFormatted(li, f);
                    return li;
                  })
                )
              );
              const fuBtn = el(
                'button',
                {
                  className: 'btn btn-secondary btn-sm',
                  type: 'button',
                  'aria-expanded': followUpsOpen ? 'true' : 'false',
                  'aria-controls': fuId,
                  style: { alignSelf: 'flex-start' },
                  onClick: (e) => {
                    followUpsOpen = !followUpsOpen;
                    fuPanel.hidden = !followUpsOpen;
                    e.currentTarget.setAttribute('aria-expanded', followUpsOpen ? 'true' : 'false');
                    e.currentTarget.textContent = followUpsOpen
                      ? `Hide Follow-up Questions (${followUps.length})`
                      : `Show Follow-up Questions (${followUps.length})`;
                  },
                },
                followUpsOpen
                  ? `Hide Follow-up Questions (${followUps.length})`
                  : `Show Follow-up Questions (${followUps.length})`
              );
              return el('div', { className: 'stack-sm' }, fuBtn, fuPanel);
            })()
          )
        : null
    );

    // Notes card
    const notesTextarea = el('textarea', {
      className: 'textarea',
      id: `mock-notes-${round.id}`,
      rows: '5',
      placeholder: 'Outline your spoken answer, architecture choices, CLI commands, and trade-offs…',
      value: draftNotes,
      onInput: (e) => {
        draftNotes = e.target.value;
      },
    });

    const notesCard = el(
      'div',
      { className: 'card stack-sm' },
      el('label', { htmlFor: `mock-notes-${round.id}`, className: 'field-label', style: { fontSize: '0.92rem', color: 'var(--ink)' } }, 'Your Answer / Interview Notes'),
      notesTextarea
    );

    // Reveal rubric & model answer section
    const rubricHeaderBadge = el('span', { className: 'badge badge-accent tabular-nums' }, `${checkedRubric.size} / ${rubricItems.length} checked`);
    const rubricToggleBadge = el(
      'span',
      { className: 'badge badge-accent tabular-nums', hidden: revealOpen },
      `${checkedRubric.size} / ${rubricItems.length} checked`
    );
    const revealPanel = el('div', { className: 'stack', hidden: !revealOpen });

    function updateRubricScoreBadges() {
      const label = `${checkedRubric.size} / ${rubricItems.length} checked`;
      rubricHeaderBadge.textContent = label;
      rubricToggleBadge.textContent = label;
    }

    revealPanel.append(
      el(
        'div',
        { className: 'stack-sm' },
        el('div', { className: 'row-between' }, el('h3', {}, 'Self-Check Rubric'), rubricHeaderBadge),
        el(
          'div',
          { className: 'rubric-list' },
          ...rubricItems.map((text, idx) =>
            el(
              'label',
              { className: 'rubric-item' },
              el('input', {
                type: 'checkbox',
                className: 'checkbox-input',
                checked: checkedRubric.has(idx),
                style: { marginTop: '2px' },
                onChange: (e) => {
                  if (e.target.checked) checkedRubric.add(idx);
                  else checkedRubric.delete(idx);
                  updateRubricScoreBadges();
                },
              }),
              (() => {
                const span = el('span', { style: { fontSize: '0.88rem', lineHeight: '1.45' } });
                appendInlineFormatted(span, text);
                return span;
              })()
            )
          )
        )
      ),
      el(
        'div',
        {
          className: 'card stack',
          style: { background: 'var(--bg-subtle)', borderColor: 'var(--accent)' },
        },
        el('h3', {}, 'Model Answer'),
        model.summary
          ? el(
              'div',
              { className: 'stack-sm' },
              el('div', { className: 'stat-label' }, 'Executive Summary'),
              createParagraphs(model.summary)
            )
          : null,
        Array.isArray(model.keyPoints) && model.keyPoints.length > 0
          ? el(
              'div',
              { className: 'stack-sm' },
              el('div', { className: 'stat-label' }, 'Key Points'),
              el(
                'ul',
                { style: { margin: '0', paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.9rem' } },
                ...model.keyPoints.map((kp) => {
                  const li = el('li', {});
                  appendInlineFormatted(li, kp);
                  return li;
                })
              )
            )
          : null,
        model.sampleResponse
          ? el(
              'div',
              { className: 'stack-sm' },
              el('div', { className: 'stat-label' }, 'Sample Spoken Response'),
              createParagraphs(model.sampleResponse)
            )
          : null
      )
    );

    const revealBtn = el(
      'button',
      {
        className: revealOpen ? 'btn btn-secondary' : 'btn btn-primary',
        type: 'button',
        'aria-expanded': revealOpen ? 'true' : 'false',
        onClick: () => {
          revealOpen = !revealOpen;
          revealPanel.hidden = !revealOpen;
          rubricToggleBadge.hidden = revealOpen;
          revealBtn.className = revealOpen ? 'btn btn-secondary' : 'btn btn-primary';
          revealBtn.setAttribute('aria-expanded', revealOpen ? 'true' : 'false');
          revealBtn.textContent = revealOpen
            ? 'Hide Rubric & Model Answer'
            : 'Reveal Rubric & Model Answer';
          announce(revealOpen ? 'Rubric and model answer revealed.' : 'Rubric and model answer hidden.');
        },
      },
      revealOpen ? 'Hide Rubric & Model Answer' : 'Reveal Rubric & Model Answer'
    );

    const rubricCard = el('div', { className: 'card stack' }, el('div', { className: 'row-between', style: { flexWrap: 'wrap' } }, revealBtn, rubricToggleBadge), revealPanel);

    // Self-rating & Save card
    const ratingButtons = [];
    const ratingGroup = el(
      'div',
      { className: 'cluster', role: 'group', 'aria-label': 'Self-rating from 1 to 5' },
      ...[1, 2, 3, 4, 5].map((score) => {
        const btn = el(
          'button',
          {
            className: `btn btn-sm ${selectedRating === score ? 'btn-primary' : 'btn-secondary'}`,
            type: 'button',
            'aria-pressed': selectedRating === score ? 'true' : 'false',
            onClick: () => {
              selectedRating = selectedRating === score ? 0 : score;
              ratingButtons.forEach(({ score: s, btn: b }) => {
                const active = selectedRating === s;
                b.className = `btn btn-sm ${active ? 'btn-primary' : 'btn-secondary'}`;
                b.setAttribute('aria-pressed', active ? 'true' : 'false');
              });
            },
          },
          `${score} · ${RATING_LABELS[score]}`
        );
        ratingButtons.push({ score, btn });
        return btn;
      })
    );

    const markDoneCheckbox = el('input', {
      type: 'checkbox',
      className: 'checkbox-input',
      id: `mock-mark-done-${round.id}`,
      checked: markSyllabusDone,
      onChange: (e) => {
        markSyllabusDone = e.target.checked;
      },
    });

    const feedbackSlot = el('div', {});
    function renderFeedback() {
      clear(feedbackSlot);
      if (!saveFeedback) return;
      feedbackSlot.appendChild(
        el('div', { className: 'alert alert-success', role: 'status' }, icon('check', 16), el('span', {}, saveFeedback))
      );
    }
    renderFeedback();

    historyCardEl = el('div', { className: 'card stack' });

    const saveBtn = el(
      'button',
      {
        className: 'btn btn-primary',
        type: 'button',
        onClick: () => {
          pauseTimer();
          const saved = store.saveMockAttempt(round.id, {
            checkedRubric: Array.from(checkedRubric).sort((a, b) => a - b),
            totalRubric: rubricItems.length,
            rating: selectedRating,
            notes: draftNotes,
            elapsedSec,
          });
          if (markSyllabusDone && round.curriculumItemId) {
            store.setItemsCompleted([round.curriculumItemId], true);
          }
          saveFeedback =
            `Saved attempt: ${saved.checkedRubric.length}/${saved.totalRubric} rubric points` +
            (saved.rating > 0 ? `, rating ${saved.rating}/5` : '') +
            `, ${formatDuration(saved.elapsedSec)}.`;
          toast('Mock attempt saved.');
          announce(saveFeedback);
          renderFeedback();
        },
      },
      icon('check', 16),
      'Save Attempt'
    );

    const saveCard = el(
      'div',
      { className: 'card stack' },
      el('div', { className: 'field-label', style: { fontSize: '0.92rem', color: 'var(--ink)' } }, 'Self-Rating & Save'),
      ratingGroup,
      round.curriculumItemId
        ? el(
            'label',
            {
              htmlFor: `mock-mark-done-${round.id}`,
              className: 'row',
              style: { gap: 'var(--space-2)', cursor: 'pointer', fontSize: '0.86rem' },
            },
            markDoneCheckbox,
            'Mark corresponding syllabus Role Play complete on save'
          )
        : null,
      el(
        'div',
        { className: 'cluster' },
        saveBtn,
        el(
          'button',
          {
            className: 'btn btn-secondary',
            type: 'button',
            onClick: () => {
              resetRoundDraftState();
              renderWorkspace();
              announce('Draft cleared for a fresh attempt.');
            },
          },
          icon('reset', 15),
          'Clear Draft'
        )
      ),
      feedbackSlot
    );

    renderHistoryInto(historyCardEl, round);
    workspaceEl.append(topCard, questionsCard, notesCard, rubricCard, saveCard, historyCardEl);
  }

  renderPicker();
  renderWorkspace();

  activeUnsubscribe = store.subscribe(() => {
    renderPicker();
    const round = getSelectedRound();
    if (round && historyCardEl) {
      renderHistoryInto(historyCardEl, round);
    }
  });

  return { destroy };
}

export function destroy() {
  stopTimer();
  if (activeUnsubscribe) {
    activeUnsubscribe();
    activeUnsubscribe = null;
  }
}

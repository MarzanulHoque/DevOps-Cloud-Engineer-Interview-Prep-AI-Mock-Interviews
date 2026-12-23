// Dashboard view: overall readiness ring, key metrics, domain breakdown,
// quick-start actions, and recent mock interview attempts.

import { el, clear, icon, formatDuration } from '../dom.js';

const CORE_DOMAINS = [
  { id: 'devops', label: 'DevOps Fundamentals', desc: 'CI/CD, IaC & observability' },
  { id: 'docker', label: 'Docker', desc: 'Containers, networking & security' },
  { id: 'kubernetes', label: 'Kubernetes', desc: 'Architecture, storage & ops' },
  { id: 'cloud', label: 'Cloud (AWS/Azure/GCP)', desc: 'Compute, storage, network & AI' },
  { id: 'terraform', label: 'Terraform & IaC', desc: 'HCL, state, modules & drift' },
  { id: 'git', label: 'Git & GitHub', desc: 'Branching, rebasing & recovery' },
];

const SVG_NS = 'http://www.w3.org/2000/svg';

function createReadinessRing(pct, subtitle) {
  const clamped = Math.max(0, Math.min(100, Math.round(pct)));
  const size = 136;
  const stroke = 11;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped / 100);

  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `Overall interview readiness: ${clamped}%`);
  svg.style.display = 'block';
  svg.style.flexShrink = '0';

  const track = document.createElementNS(SVG_NS, 'circle');
  track.setAttribute('cx', String(size / 2));
  track.setAttribute('cy', String(size / 2));
  track.setAttribute('r', String(radius));
  track.setAttribute('fill', 'none');
  track.setAttribute('stroke', 'var(--bg-subtle)');
  track.setAttribute('stroke-width', String(stroke));

  const bar = document.createElementNS(SVG_NS, 'circle');
  bar.setAttribute('cx', String(size / 2));
  bar.setAttribute('cy', String(size / 2));
  bar.setAttribute('r', String(radius));
  bar.setAttribute('fill', 'none');
  bar.setAttribute('stroke', clamped >= 80 ? 'var(--success)' : 'var(--accent)');
  bar.setAttribute('stroke-width', String(stroke));
  bar.setAttribute('stroke-linecap', 'round');
  bar.setAttribute('stroke-dasharray', String(circumference));
  bar.setAttribute('stroke-dashoffset', String(offset));
  bar.setAttribute('transform', `rotate(-90 ${size / 2} ${size / 2})`);
  bar.style.transition = 'stroke-dashoffset 420ms var(--ease-out)';

  svg.appendChild(track);
  svg.appendChild(bar);

  const wrap = el(
    'div',
    {
      style: {
        position: 'relative',
        width: `${size}px`,
        height: `${size}px`,
        flexShrink: '0',
      },
    },
    svg,
    el(
      'div',
      {
        style: {
          position: 'absolute',
          inset: '0',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
        },
      },
      el(
        'span',
        {
          className: 'tabular-nums',
          style: { fontSize: '1.75rem', fontWeight: '700', lineHeight: '1.1', color: 'var(--ink)' },
        },
        `${clamped}%`
      ),
      el(
        'span',
        { style: { fontSize: '0.72rem', fontWeight: '600', color: 'var(--ink-muted)', marginTop: '2px' } },
        subtitle
      )
    )
  );

  return wrap;
}

function formatAttemptDate(timestamp) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(timestamp));
  } catch {
    return new Date(timestamp).toLocaleDateString();
  }
}

function computeDashboardMetrics(data, store) {
  const now = Date.now();
  const state = store.getState();
  const { hideMeta } = state.prefs;
  const completed = state.completedItems;
  const sections = data?.curriculum?.sections || [];
  const cards = data?.flashcards?.cards || [];
  const rounds = data?.mockInterviews?.rounds || [];

  let lecturesDone = 0;
  let lecturesTotal = 0;
  let metaTotal = 0;
  let roleplaysDone = 0;
  let roleplaysTotal = 0;
  let allItemsDone = 0;
  let allItemsTotal = 0;
  let nextIncompleteSectionId = sections[0]?.id ?? 1;
  let foundIncompleteSection = false;

  const domainMap = new Map(
    CORE_DOMAINS.map((d) => [
      d.id,
      {
        ...d,
        syllabusDone: 0,
        syllabusTotal: 0,
        cardsMastered: 0,
        cardsDue: 0,
        cardsTotal: 0,
        roundsAttempted: 0,
        roundsTotal: 0,
      },
    ])
  );

  for (const section of sections) {
    let sectionHasIncomplete = false;
    for (const item of section.items || []) {
      if (item.isMeta) metaTotal += 1;
      const include = !hideMeta || !item.isMeta;
      const isDone = Boolean(completed[item.id]);

      if (include) {
        allItemsTotal += 1;
        if (isDone) allItemsDone += 1;
        else sectionHasIncomplete = true;
      }

      if (item.type === 'roleplay') {
        roleplaysTotal += 1;
        if (isDone) roleplaysDone += 1;
      } else if (include) {
        lecturesTotal += 1;
        if (isDone) lecturesDone += 1;
      }

      const dBucket = domainMap.get(item.domain || section.domain);
      if (dBucket && include) {
        dBucket.syllabusTotal += 1;
        if (isDone) dBucket.syllabusDone += 1;
      }
    }
    if (!foundIncompleteSection && sectionHasIncomplete) {
      nextIncompleteSectionId = section.id;
      foundIncompleteSection = true;
    }
  }

  let cardsNew = 0;
  let cardsDue = 0;
  let cardsLearning = 0;
  let cardsMastered = 0;

  for (const card of cards) {
    const status = store.getCardStatus(card.id, now);
    if (status === 'new') cardsNew += 1;
    else if (status === 'due') cardsDue += 1;
    else if (status === 'learning') cardsLearning += 1;
    else if (status === 'mastered') cardsMastered += 1;

    const dBucket = domainMap.get(card.domain);
    if (dBucket) {
      dBucket.cardsTotal += 1;
      if (status === 'mastered') dBucket.cardsMastered += 1;
      if (status === 'due') dBucket.cardsDue += 1;
    }
  }

  let roundsAttempted = 0;
  let nextMockRound = rounds[0] || null;
  let foundNextMock = false;
  const recentAttempts = [];
  let ratingSum = 0;
  let ratingCount = 0;

  for (const round of rounds) {
    const attempts = state.mockAttempts[round.id] || [];
    const dBucket = domainMap.get(round.domain);
    if (dBucket) dBucket.roundsTotal += 1;

    if (attempts.length > 0) {
      roundsAttempted += 1;
      if (dBucket) dBucket.roundsAttempted += 1;
      for (const a of attempts) {
        if (a.rating > 0) {
          ratingSum += a.rating;
          ratingCount += 1;
        }
        recentAttempts.push({
          ...a,
          roundId: round.id,
          title: round.title,
          domain: round.domain,
        });
      }
    } else if (!foundNextMock) {
      nextMockRound = round;
      foundNextMock = true;
    }
  }

  recentAttempts.sort((a, b) => b.timestamp - a.timestamp);

  const syllabusPct = allItemsTotal > 0 ? allItemsDone / allItemsTotal : 0;
  const cardPct = cards.length > 0 ? cardsMastered / cards.length : 0;
  const mockPct = rounds.length > 0 ? roundsAttempted / rounds.length : 0;
  const readinessPct = Math.round(((syllabusPct + cardPct + mockPct) / 3) * 100);

  return {
    hideMeta,
    metaTotal,
    lecturesDone,
    lecturesTotal,
    roleplaysDone,
    roleplaysTotal,
    allItemsDone,
    allItemsTotal,
    cardsTotal: cards.length,
    cardsNew,
    cardsDue,
    cardsLearning,
    cardsMastered,
    roundsTotal: rounds.length,
    roundsAttempted,
    totalAttempts: recentAttempts.length,
    avgRating: ratingCount > 0 ? ratingSum / ratingCount : null,
    readinessPct,
    syllabusPct: Math.round(syllabusPct * 100),
    cardPct: Math.round(cardPct * 100),
    mockPct: Math.round(mockPct * 100),
    nextIncompleteSectionId,
    nextMockRoundId: nextMockRound?.id ?? null,
    domains: Array.from(domainMap.values()),
    recentAttempts: recentAttempts.slice(0, 6),
  };
}

let activeUnsubscribe = null;

export function render(container, ctx) {
  destroy();
  const { data, store, navigate } = ctx;

  function draw() {
    clear(container);
    const m = computeDashboardMetrics(data, store);

    const flashcardActionParams = m.cardsDue > 0 ? { status: 'due' } : { status: 'new' };
    const flashcardActionLabel = m.cardsDue > 0
      ? `Study Due Flashcards (${m.cardsDue})`
      : 'Study New Flashcards';

    // Header
    const header = el(
      'header',
      { className: 'view-header' },
      el(
        'div',
        { className: 'view-header-copy' },
        el('h1', {}, 'Interview Readiness Dashboard'),
        el(
          'p',
          { className: 'view-subtitle' },
          'Track syllabus progress, SM-2 flashcard mastery, and timed mock interview rounds.'
        )
      )
    );

    // Readiness hero + quick start
    const heroCard = el(
      'section',
      {
        className: 'card',
        'aria-label': 'Overall readiness and quick-start actions',
        style: {
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 'var(--space-6)',
        },
      },
      createReadinessRing(m.readinessPct, 'Readiness'),
      el(
        'div',
        { className: 'stack', style: { flex: '1', minWidth: '240px' } },
        el(
          'div',
          { className: 'stack-sm' },
          el('h2', {}, 'Overall Progress'),
          el(
            'p',
            { className: 'card-subtitle' },
            `Equal blend of Syllabus (${m.syllabusPct}%), Flashcard Mastery (${m.cardPct}%), and Mock Coverage (${m.mockPct}%).`
          )
        ),
        el(
          'div',
          { className: 'cluster' },
          el(
            'button',
            {
              className: 'btn btn-primary',
              type: 'button',
              onClick: () => navigate('flashcards', flashcardActionParams),
            },
            icon('flashcards', 16),
            flashcardActionLabel
          ),
          m.nextMockRoundId
            ? el(
                'button',
                {
                  className: 'btn btn-secondary',
                  type: 'button',
                  onClick: () => navigate('mock', { round: m.nextMockRoundId }),
                },
                icon('mock', 16),
                'Start Next Mock Interview'
              )
            : null,
          el(
            'button',
            {
              className: 'btn btn-secondary',
              type: 'button',
              onClick: () => navigate('cheatsheets', { tab: 'cloud-matrix' }),
            },
            icon('cheatsheets', 16),
            'Open Cloud Matrix'
          ),
          el(
            'button',
            {
              className: 'btn btn-ghost',
              type: 'button',
              onClick: () => navigate('syllabus', { section: m.nextIncompleteSectionId }),
            },
            icon('syllabus', 16),
            'Resume Syllabus'
          )
        )
      )
    );

    // Summary stats
    const statsGrid = el(
      'section',
      { className: 'stats-grid', 'aria-label': 'Summary statistics' },
      el(
        'div',
        { className: 'stat-card' },
        el('div', { className: 'stat-label' }, 'Lectures Completed'),
        el('div', { className: 'stat-value' }, `${m.lecturesDone} / ${m.lecturesTotal}`),
        el(
          'div',
          { className: 'stat-meta' },
          m.hideMeta
            ? `${m.metaTotal} meta items hidden`
            : `Includes ${m.metaTotal} meta videos`
        )
      ),
      el(
        'div',
        { className: 'stat-card' },
        el('div', { className: 'stat-label' }, 'Role Plays Done'),
        el('div', { className: 'stat-value' }, `${m.roleplaysDone} / ${m.roleplaysTotal}`),
        el(
          'div',
          { className: 'stat-meta' },
          `${m.roleplaysTotal > 0 ? Math.round((m.roleplaysDone / m.roleplaysTotal) * 100) : 0}% of mock scenarios marked done`
        )
      ),
      el(
        'div',
        { className: 'stat-card' },
        el('div', { className: 'stat-label' }, 'Flashcards Mastered'),
        el('div', { className: 'stat-value' }, `${m.cardsMastered} / ${m.cardsTotal}`),
        el(
          'div',
          { className: 'stat-meta tabular-nums' },
          `${m.cardsDue} due · ${m.cardsLearning} learning · ${m.cardsNew} new`
        )
      ),
      el(
        'div',
        { className: 'stat-card' },
        el('div', { className: 'stat-label' }, 'Mock Rounds Attempted'),
        el('div', { className: 'stat-value' }, `${m.roundsAttempted} / ${m.roundsTotal}`),
        el(
          'div',
          { className: 'stat-meta tabular-nums' },
          m.avgRating !== null
            ? `Avg self-rating: ${m.avgRating.toFixed(1)} / 5 (${m.totalAttempts} saved)`
            : m.totalAttempts > 0
              ? `${m.totalAttempts} saved attempt${m.totalAttempts === 1 ? '' : 's'} (unrated)`
              : 'No saved attempts yet'
        )
      )
    );

    // Domain breakdown cards
    const domainSection = el(
      'section',
      { className: 'stack', 'aria-labelledby': 'dash-domains-heading' },
      el(
        'div',
        { className: 'row-between' },
        el('h2', { id: 'dash-domains-heading' }, 'Domain Breakdown'),
        el('span', { className: 'card-subtitle' }, 'Jump directly into filtered study queues')
      ),
      el(
        'div',
        { className: 'grid-3' },
        ...m.domains.map((d) => {
          const pct = d.syllabusTotal > 0 ? Math.round((d.syllabusDone / d.syllabusTotal) * 100) : 0;
          return el(
            'article',
            { className: 'card card-compact stack' },
            el(
              'div',
              { className: 'row-between' },
              el('span', { className: `badge badge-domain-${d.id}` }, d.id),
              el('span', { className: 'card-subtitle tabular-nums', style: { fontWeight: '600' } }, `${pct}%`)
            ),
            el(
              'div',
              { className: 'stack-sm' },
              el('h3', {}, d.label),
              el('p', { className: 'card-subtitle' }, d.desc)
            ),
            el(
              'div',
              { className: 'stack-sm' },
              el(
                'div',
                {
                  className: 'progress progress-sm',
                  role: 'progressbar',
                  'aria-label': `${d.label} syllabus completion`,
                  'aria-valuemin': '0',
                  'aria-valuemax': '100',
                  'aria-valuenow': String(pct),
                },
                el('div', {
                  className: `progress-bar progress-bar-${d.id}`,
                  style: { width: `${pct}%` },
                })
              ),
              el(
                'div',
                { className: 'card-subtitle tabular-nums' },
                `Syllabus ${d.syllabusDone}/${d.syllabusTotal} · Cards ${d.cardsMastered}/${d.cardsTotal}` +
                  (d.cardsDue > 0 ? ` (${d.cardsDue} due)` : '') +
                  (d.roundsTotal > 0 ? ` · Mocks ${d.roundsAttempted}/${d.roundsTotal}` : '')
              )
            ),
            el(
              'div',
              { className: 'cluster', style: { marginTop: 'auto' } },
              el(
                'button',
                {
                  className: 'btn btn-ghost btn-sm',
                  type: 'button',
                  onClick: () => navigate('syllabus', { domain: d.id }),
                },
                'Syllabus'
              ),
              el(
                'button',
                {
                  className: 'btn btn-ghost btn-sm',
                  type: 'button',
                  onClick: () => navigate('flashcards', { domain: d.id }),
                },
                'Flashcards'
              ),
              d.roundsTotal > 0
                ? el(
                    'button',
                    {
                      className: 'btn btn-ghost btn-sm',
                      type: 'button',
                      onClick: () => navigate('mock', { domain: d.id }),
                    },
                    'Mock'
                  )
                : null
            )
          );
        })
      )
    );

    // Recent mock interview attempts
    const recentSection = el(
      'section',
      { className: 'card stack', 'aria-labelledby': 'dash-recent-heading' },
      el(
        'div',
        { className: 'row-between' },
        el(
          'div',
          {},
          el('h2', { id: 'dash-recent-heading' }, 'Recent Mock Attempts'),
          el('p', { className: 'card-subtitle' }, 'Latest saved practice sessions across all rounds')
        ),
        el(
          'button',
          {
            className: 'btn btn-secondary btn-sm',
            type: 'button',
            onClick: () => navigate('mock'),
          },
          'View All Rounds',
          icon('arrowRight', 14)
        )
      ),
      m.recentAttempts.length > 0
        ? el(
            'div',
            { className: 'stack-sm' },
            ...m.recentAttempts.map((a) =>
              el(
                'button',
                {
                  className: 'round-item',
                  type: 'button',
                  onClick: () => navigate('mock', { round: a.roundId }),
                },
                el(
                  'div',
                  { className: 'row-between', style: { width: '100%', flexWrap: 'wrap' } },
                  el(
                    'div',
                    { className: 'row', style: { minWidth: '0', flex: '1' } },
                    el('span', { className: `badge badge-domain-${a.domain}` }, a.domain),
                    el(
                      'span',
                      { style: { fontWeight: '600', fontSize: '0.88rem', color: 'var(--ink)' } },
                      a.title
                    )
                  ),
                  el(
                    'div',
                    { className: 'cluster tabular-nums' },
                    el('span', { className: 'badge badge-accent' }, `Rubric ${a.checkedRubric.length}/${a.totalRubric}`),
                    a.rating > 0
                      ? el('span', { className: 'badge badge-success' }, `${a.rating}/5`)
                      : null,
                    el('span', { className: 'card-subtitle' }, formatDuration(a.elapsedSec)),
                    el('span', { className: 'card-subtitle' }, formatAttemptDate(a.timestamp))
                  )
                )
              )
            )
          )
        : el(
            'div',
            {
              style: {
                padding: 'var(--space-6)',
                textAlign: 'center',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-subtle)',
              },
              className: 'stack-sm',
            },
            el('p', { style: { fontWeight: '600' } }, 'No mock interview attempts saved yet'),
            el(
              'p',
              { className: 'card-subtitle' },
              'Pick any of the 51 role-play scenarios, start the timer, and save your rubric self-score.'
            ),
            m.nextMockRoundId
              ? el(
                  'div',
                  { style: { marginTop: 'var(--space-2)' } },
                  el(
                    'button',
                    {
                      className: 'btn btn-primary btn-sm',
                      type: 'button',
                      onClick: () => navigate('mock', { round: m.nextMockRoundId }),
                    },
                    icon('play', 14),
                    'Launch First Mock Round'
                  )
                )
              : null
          )
    );

    container.append(header, heroCard, statsGrid, domainSection, recentSection);
  }

  draw();
  activeUnsubscribe = store.subscribe(() => {
    draw();
  });

  return { destroy };
}

export function destroy() {
  if (activeUnsubscribe) {
    activeUnsubscribe();
    activeUnsubscribe = null;
  }
}

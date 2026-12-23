// Flashcards view: interactive 3D flip card (CSS grid stacking), SM-2 scheduling
// ratings with live interval previews, domain/difficulty/status filters, shuffle,
// keyboard shortcuts guarded with isTypingTarget, and full destroy() cleanup.

import { el, clear, icon, copyToClipboard, isTypingTarget, appendInlineFormatted } from '../dom.js';

const DOMAIN_OPTIONS = [
  ['all', 'All domains'],
  ['devops', 'DevOps'],
  ['docker', 'Docker'],
  ['kubernetes', 'Kubernetes'],
  ['cloud', 'Cloud'],
  ['terraform', 'Terraform'],
  ['git', 'Git'],
];

const DIFFICULTY_OPTIONS = [
  ['all', 'All difficulties'],
  ['core', 'Core'],
  ['intermediate', 'Intermediate'],
  ['advanced', 'Advanced'],
];

const STATUS_OPTIONS = [
  ['all', 'All statuses'],
  ['due', 'Due now'],
  ['new', 'New'],
  ['learning', 'Learning'],
  ['mastered', 'Mastered'],
];

const RATING_ACTIONS = [
  { key: '1', quality: 1, label: 'Again', className: 'sm2-btn-again' },
  { key: '2', quality: 3, label: 'Hard', className: 'sm2-btn-hard' },
  { key: '3', quality: 4, label: 'Good', className: 'sm2-btn-good' },
  { key: '4', quality: 5, label: 'Easy', className: 'sm2-btn-easy' },
];

function formatIntervalPreview(intervalDays) {
  if (!intervalDays || intervalDays <= 0) return '10m';
  if (intervalDays === 1) return '1 day';
  if (intervalDays < 30) return `${intervalDays} days`;
  if (intervalDays < 365) {
    const months = Math.round((intervalDays / 30) * 10) / 10;
    return `${months} mo`;
  }
  const years = Math.round((intervalDays / 365) * 10) / 10;
  return `${years} yr`;
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildFormattedAnswer(rawText) {
  const wrap = el('div', {
    className: 'flashcard-answer stack-sm',
    style: { whiteSpace: 'normal' },
  });

  const lines = String(rawText ?? '').split(/\r?\n/);
  let currentList = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      currentList = null;
      continue;
    }

    if (line.startsWith('• ') || line.startsWith('- ')) {
      if (!currentList) {
        currentList = el('ul', {
          style: {
            margin: '0',
            paddingLeft: '1.25rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
          },
        });
        wrap.appendChild(currentList);
      }
      const li = el('li', {});
      appendInlineFormatted(li, line.slice(2));
      currentList.appendChild(li);
    } else {
      currentList = null;
      const p = el('p', {});
      appendInlineFormatted(p, line);
      wrap.appendChild(p);
    }
  }

  return wrap;
}

function statusBadgeClass(status) {
  if (status === 'mastered') return 'badge-success';
  if (status === 'due') return 'badge-warning';
  if (status === 'learning') return 'badge-accent';
  return '';
}

let activeKeydownHandler = null;
let activeUnsubscribe = null;

export function render(container, ctx) {
  destroy();
  const { data, store, params, announce, toast } = ctx;
  const allCards = data?.flashcards?.cards || [];

  const paramDomain = (params?.get('domain') || 'all').toLowerCase();
  const paramDiff = (params?.get('difficulty') || 'all').toLowerCase();
  const paramStatus = (params?.get('status') || 'all').toLowerCase();
  const deepCardId = params?.get('card') || null;

  let domainFilter = DOMAIN_OPTIONS.some(([id]) => id === paramDomain) ? paramDomain : 'all';
  let diffFilter = DIFFICULTY_OPTIONS.some(([id]) => id === paramDiff) ? paramDiff : 'all';
  let statusFilter = STATUS_OPTIONS.some(([id]) => id === paramStatus) ? paramStatus : 'all';
  let shuffled = false;

  let queue = [];
  let currentIndex = 0;
  let isFlipped = false;
  let sessionComplete = false;
  let sessionStats = { reviewed: 0, again: 0, hard: 0, good: 0, easy: 0 };

  function buildQueue({ preserveCardId = null, resetStats = false } = {}) {
    const now = Date.now();
    let filtered = allCards.filter((card) => {
      if (domainFilter !== 'all' && card.domain !== domainFilter) return false;
      if (diffFilter !== 'all' && card.difficulty !== diffFilter) return false;
      if (statusFilter !== 'all' && store.getCardStatus(card.id, now) !== statusFilter) return false;
      return true;
    });

    if (shuffled) {
      filtered = shuffleArray(filtered);
    }

    queue = filtered;
    isFlipped = false;
    sessionComplete = false;
    if (resetStats) {
      sessionStats = { reviewed: 0, again: 0, hard: 0, good: 0, easy: 0 };
    }

    if (preserveCardId) {
      const idx = queue.findIndex((c) => c.id === preserveCardId);
      currentIndex = idx >= 0 ? idx : 0;
    } else {
      currentIndex = 0;
    }
  }

  // UI elements
  const domainSelect = el(
    'select',
    {
      className: 'select',
      'aria-label': 'Filter flashcards by domain',
      value: domainFilter,
      onChange: (e) => {
        domainFilter = e.target.value;
        buildQueue({ resetStats: true });
        draw();
      },
    },
    ...DOMAIN_OPTIONS.map(([val, label]) => el('option', { value: val }, label))
  );

  const diffSelect = el(
    'select',
    {
      className: 'select',
      'aria-label': 'Filter flashcards by difficulty',
      value: diffFilter,
      onChange: (e) => {
        diffFilter = e.target.value;
        buildQueue({ resetStats: true });
        draw();
      },
    },
    ...DIFFICULTY_OPTIONS.map(([val, label]) => el('option', { value: val }, label))
  );

  const statusSelect = el(
    'select',
    {
      className: 'select',
      'aria-label': 'Filter flashcards by status',
      value: statusFilter,
      onChange: (e) => {
        statusFilter = e.target.value;
        buildQueue({ resetStats: true });
        draw();
      },
    },
    ...STATUS_OPTIONS.map(([val, label]) => el('option', { value: val }, label))
  );

  const shuffleBtn = el(
    'button',
    {
      className: 'btn btn-secondary',
      type: 'button',
      'aria-pressed': 'false',
      onClick: () => {
        shuffled = !shuffled;
        shuffleBtn.setAttribute('aria-pressed', shuffled ? 'true' : 'false');
        shuffleBtn.className = `btn ${shuffled ? 'btn-primary' : 'btn-secondary'}`;
        buildQueue({ resetStats: false });
        draw();
        toast(shuffled ? 'Queue shuffled.' : 'Queue ordered sequentially.');
      },
    },
    icon('shuffle', 15),
    'Shuffle'
  );

  const header = el(
    'header',
    { className: 'view-header' },
    el(
      'div',
      { className: 'view-header-copy' },
      el('h1', {}, 'Flashcards'),
      el(
        'p',
        { className: 'view-subtitle' },
        'Spaced repetition powered by SM-2. Press Space to flip and 1–4 to rate recall.'
      )
    )
  );

  const filterBar = el('div', { className: 'filter-bar' }, domainSelect, diffSelect, statusSelect, shuffleBtn);
  const summaryRow = el('div', { className: 'row-between', style: { flexWrap: 'wrap' } });
  const stageHost = el('div', { className: 'stack' });

  container.append(header, filterBar, summaryRow, stageHost);

  function computeStatusCounts() {
    const now = Date.now();
    const counts = { due: 0, new: 0, learning: 0, mastered: 0 };
    for (const card of allCards) {
      if (domainFilter !== 'all' && card.domain !== domainFilter) continue;
      if (diffFilter !== 'all' && card.difficulty !== diffFilter) continue;
      const st = store.getCardStatus(card.id, now);
      if (counts[st] !== undefined) counts[st] += 1;
    }
    return counts;
  }

  function renderSummary() {
    clear(summaryRow);
    const counts = computeStatusCounts();
    const progressText = queue.length > 0 && !sessionComplete
      ? `Card ${currentIndex + 1} of ${queue.length}`
      : sessionComplete
        ? `Session complete · ${sessionStats.reviewed} rated`
        : '0 cards matching filter';

    summaryRow.append(
      el(
        'span',
        {
          className: 'tabular-nums',
          style: { fontSize: '0.88rem', fontWeight: '650', color: 'var(--ink)' },
        },
        progressText
      ),
      el(
        'div',
        { className: 'cluster' },
        ...[
          ['due', 'Due', counts.due, 'badge-warning'],
          ['new', 'New', counts.new, ''],
          ['learning', 'Learning', counts.learning, 'badge-accent'],
          ['mastered', 'Mastered', counts.mastered, 'badge-success'],
        ].map(([st, label, val, cls]) =>
          el(
            'button',
            {
              className: `badge ${cls} tabular-nums`,
              type: 'button',
              style: {
                cursor: 'pointer',
                borderColor: statusFilter === st ? 'var(--accent)' : 'transparent',
              },
              'aria-pressed': statusFilter === st ? 'true' : 'false',
              onClick: () => {
                statusFilter = statusFilter === st ? 'all' : st;
                statusSelect.value = statusFilter;
                buildQueue({ resetStats: true });
                draw();
              },
            },
            `${label}: ${val}`
          )
        )
      )
    );
  }

  function flipCard(forceValue = null) {
    if (queue.length === 0 || sessionComplete) return;
    isFlipped = typeof forceValue === 'boolean' ? forceValue : !isFlipped;
    const cardEl = stageHost.querySelector('.flashcard');
    if (cardEl) {
      cardEl.classList.toggle('is-flipped', isFlipped);
      cardEl.setAttribute('aria-label', isFlipped ? 'Flashcard answer shown. Click to flip back.' : 'Flashcard question shown. Click to reveal answer.');
    }
    const actionsSlot = stageHost.querySelector('#fc-actions-slot');
    if (actionsSlot) {
      renderActionsInto(actionsSlot, queue[currentIndex]);
    }
    announce(isFlipped ? 'Answer revealed.' : 'Showing question.');
  }

  function rateCurrentCard(ratingAction) {
    if (!isFlipped || sessionComplete || queue.length === 0) return;
    const card = queue[currentIndex];
    if (!card) return;

    const updated = store.reviewCard(card.id, ratingAction.quality, Date.now());
    sessionStats.reviewed += 1;
    const statKey = ratingAction.label.toLowerCase();
    if (statKey in sessionStats) sessionStats[statKey] += 1;

    announce(`Rated ${ratingAction.label}. Next review in ${formatIntervalPreview(updated.interval)}.`);

    if (currentIndex + 1 >= queue.length) {
      sessionComplete = true;
      isFlipped = false;
    } else {
      currentIndex += 1;
      isFlipped = false;
    }
    draw();
  }

  function goPrev() {
    if (queue.length <= 1 || sessionComplete) return;
    currentIndex = (currentIndex - 1 + queue.length) % queue.length;
    isFlipped = false;
    draw();
  }

  function goNext() {
    if (queue.length <= 1 || sessionComplete) return;
    currentIndex = (currentIndex + 1) % queue.length;
    isFlipped = false;
    draw();
  }

  function renderActionsInto(slot, card) {
    clear(slot);
    if (!card) return;

    if (isFlipped) {
      const now = Date.now();
      slot.appendChild(
        el(
          'div',
          { className: 'sm2-actions', role: 'group', 'aria-label': 'Rate your recall' },
          ...RATING_ACTIONS.map((action) => {
            const preview = store.previewCardReview(card.id, action.quality, now);
            return el(
              'button',
              {
                className: `sm2-btn ${action.className}`,
                type: 'button',
                onClick: () => rateCurrentCard(action),
              },
              el('span', { className: 'sm2-btn-label' }, `${action.label} [${action.key}]`),
              el('span', { className: 'sm2-btn-interval' }, formatIntervalPreview(preview.interval))
            );
          })
        )
      );
    } else {
      slot.appendChild(
        el(
          'div',
          { style: { display: 'flex', justifyContent: 'center' } },
          el(
            'button',
            {
              className: 'btn btn-primary btn-lg',
              type: 'button',
              onClick: () => flipCard(true),
            },
            icon('rotate', 17),
            'Reveal Answer [Space]'
          )
        )
      );
    }
  }

  function draw() {
    renderSummary();
    clear(stageHost);

    if (queue.length === 0) {
      stageHost.appendChild(
        el(
          'div',
          { className: 'state-panel' },
          el('div', { className: 'state-icon' }, icon('flashcards', 22)),
          el('h2', {}, statusFilter === 'due' ? 'No flashcards due right now' : 'No flashcards match your filters'),
          el(
            'p',
            { className: 'view-subtitle' },
            statusFilter === 'due'
              ? 'Great work staying on top of reviews! Try studying New cards or viewing All statuses.'
              : 'Adjust the domain, difficulty, or status filter to build a study queue.'
          ),
          el(
            'div',
            { className: 'cluster', style: { marginTop: 'var(--space-2)' } },
            statusFilter !== 'new'
              ? el(
                  'button',
                  {
                    className: 'btn btn-primary btn-sm',
                    type: 'button',
                    onClick: () => {
                      statusFilter = 'new';
                      statusSelect.value = 'new';
                      buildQueue({ resetStats: true });
                      draw();
                    },
                  },
                  'Study New Cards'
                )
              : null,
            el(
              'button',
              {
                className: 'btn btn-secondary btn-sm',
                type: 'button',
                onClick: () => {
                  domainFilter = 'all';
                  diffFilter = 'all';
                  statusFilter = 'all';
                  domainSelect.value = 'all';
                  diffSelect.value = 'all';
                  statusSelect.value = 'all';
                  buildQueue({ resetStats: true });
                  draw();
                },
              },
              'Show All Cards'
            )
          )
        )
      );
      return;
    }

    if (sessionComplete) {
      stageHost.appendChild(
        el(
          'div',
          { className: 'state-panel' },
          el('div', { className: 'state-icon' }, icon('sparkles', 22)),
          el('h2', {}, 'Session Complete!'),
          el(
            'p',
            { className: 'view-subtitle' },
            `You rated ${sessionStats.reviewed} flashcard${sessionStats.reviewed === 1 ? '' : 's'} in this queue.`
          ),
          el(
            'div',
            { className: 'cluster tabular-nums', style: { justifyContent: 'center' } },
            el('span', { className: 'badge badge-danger' }, `Again: ${sessionStats.again}`),
            el('span', { className: 'badge badge-warning' }, `Hard: ${sessionStats.hard}`),
            el('span', { className: 'badge badge-accent' }, `Good: ${sessionStats.good}`),
            el('span', { className: 'badge badge-success' }, `Easy: ${sessionStats.easy}`)
          ),
          el(
            'div',
            { className: 'cluster', style: { marginTop: 'var(--space-2)' } },
            el(
              'button',
              {
                className: 'btn btn-primary',
                type: 'button',
                onClick: () => {
                  buildQueue({ resetStats: true });
                  draw();
                },
              },
              icon('reset', 15),
              'Study Queue Again'
            ),
            el(
              'button',
              {
                className: 'btn btn-secondary',
                type: 'button',
                onClick: () => {
                  statusFilter = 'all';
                  statusSelect.value = 'all';
                  buildQueue({ resetStats: true });
                  draw();
                },
              },
              'Browse All Cards'
            )
          )
        )
      );
      return;
    }

    const card = queue[currentIndex];
    const cardStatus = store.getCardStatus(card.id, Date.now());
    const tags = Array.isArray(card.tags) ? card.tags : [];

    // Optional code snippet on back
    let codeNode = null;
    if (card.code) {
      const copyBtn = el(
        'button',
        {
          className: 'btn btn-ghost btn-sm',
          type: 'button',
          style: { color: '#cbd5e1' },
          onClick: (e) => {
            e.stopPropagation();
            copyToClipboard(card.code, copyBtn);
          },
        },
        icon('copy', 14),
        'Copy'
      );
      codeNode = el(
        'div',
        {
          className: 'code-block',
          onClick: (e) => e.stopPropagation(),
        },
        el('div', { className: 'code-header' }, el('span', {}, 'Snippet'), copyBtn),
        el('pre', { className: 'code-pre' }, el('code', {}, card.code))
      );
    }

    const flashcardEl = el(
      'div',
      {
        className: `flashcard${isFlipped ? ' is-flipped' : ''}`,
        role: 'group',
        'aria-label': isFlipped
          ? 'Flashcard answer shown. Click to flip back.'
          : 'Flashcard question shown. Click to reveal answer.',
        onClick: (e) => {
          if (e.target.closest('button, a, .code-block')) return;
          flipCard();
        },
      },
      el(
        'div',
        { className: 'flashcard-inner' },
        // Front face
        el(
          'div',
          { className: 'flashcard-face flashcard-front' },
          el(
            'div',
            { className: 'row-between', style: { flexWrap: 'wrap' } },
            el(
              'div',
              { className: 'cluster' },
              el('span', { className: `badge badge-domain-${card.domain}` }, card.domain),
              el('span', { className: 'badge' }, card.difficulty),
              el('span', { className: `badge ${statusBadgeClass(cardStatus)}` }, cardStatus)
            ),
            el('span', { className: 'card-subtitle' }, `Section ${card.sectionId}`)
          ),
          el('div', { className: 'flashcard-question' }, card.front),
          el(
            'div',
            { className: 'row-between', style: { marginTop: 'auto', flexWrap: 'wrap' } },
            el(
              'span',
              { className: 'card-subtitle', style: { display: 'inline-flex', alignItems: 'center', gap: '6px' } },
              icon('rotate', 14),
              'Click card or press Space to reveal answer'
            ),
            tags.length > 0
              ? el(
                  'div',
                  { className: 'cluster' },
                  ...tags.map((t) => el('span', { className: 'badge' }, `#${t}`))
                )
              : null
          )
        ),
        // Back face
        el(
          'div',
          { className: 'flashcard-face flashcard-back' },
          el(
            'div',
            { className: 'row-between', style: { flexWrap: 'wrap' } },
            el(
              'div',
              { className: 'cluster' },
              el('span', { className: `badge badge-domain-${card.domain}` }, card.domain),
              el('span', { className: 'badge' }, card.difficulty),
              el('span', { className: 'badge badge-accent' }, 'Answer')
            ),
            el(
              'button',
              {
                className: 'btn btn-ghost btn-sm',
                type: 'button',
                onClick: (e) => {
                  e.stopPropagation();
                  flipCard(false);
                },
              },
              icon('rotate', 14),
              'Show Question'
            )
          ),
          buildFormattedAnswer(card.back),
          codeNode,
          tags.length > 0
            ? el(
                'div',
                { className: 'cluster', style: { marginTop: 'auto' } },
                ...tags.map((t) => el('span', { className: 'badge' }, `#${t}`))
              )
            : null
        )
      )
    );

    const actionsSlot = el('div', { id: 'fc-actions-slot' });
    renderActionsInto(actionsSlot, card);

    const navRow = el(
      'div',
      {
        className: 'row-between',
        style: { maxWidth: '760px', width: '100%', margin: '0 auto' },
      },
      el(
        'button',
        {
          className: 'btn btn-secondary btn-sm',
          type: 'button',
          disabled: queue.length <= 1,
          onClick: goPrev,
        },
        '← Previous'
      ),
      el(
        'span',
        { className: 'card-subtitle' },
        'Shortcuts: Space flip · 1–4 rate · ←/→ navigate'
      ),
      el(
        'button',
        {
          className: 'btn btn-secondary btn-sm',
          type: 'button',
          disabled: queue.length <= 1,
          onClick: goNext,
        },
        'Next →'
      )
    );

    stageHost.append(el('div', { className: 'flashcard-stage' }, flashcardEl), actionsSlot, navRow);
  }

  activeKeydownHandler = (event) => {
    if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
    if (isTypingTarget(event.target) || isTypingTarget(document.activeElement)) return;
    if (document.querySelector('dialog[open]')) return;

    if (event.key === ' ' || event.code === 'Space') {
      if (event.target?.closest?.('button, a, summary, [role="button"]')) return;
      event.preventDefault();
      flipCard();
      return;
    }

    if (event.key === 'ArrowLeft') {
      goPrev();
      return;
    }
    if (event.key === 'ArrowRight') {
      goNext();
      return;
    }

    if (isFlipped && ['1', '2', '3', '4'].includes(event.key)) {
      const action = RATING_ACTIONS.find((a) => a.key === event.key);
      if (action) {
        event.preventDefault();
        rateCurrentCard(action);
      }
    }
  };

  window.addEventListener('keydown', activeKeydownHandler);

  buildQueue({ preserveCardId: deepCardId, resetStats: true });
  draw();

  // Keep summary counts, card status badge, and SM-2 previews fresh if store changes externally (e.g. import/reset)
  let lastCardCount = Object.keys(store.getState().cards || {}).length;
  activeUnsubscribe = store.subscribe((nextState) => {
    const nextCardCount = Object.keys(nextState.cards || {}).length;
    const currentCard = queue[currentIndex];
    renderSummary();
    if (currentCard && !sessionComplete) {
      const actionsSlot = stageHost.querySelector('#fc-actions-slot');
      if (actionsSlot && isFlipped) {
        renderActionsInto(actionsSlot, currentCard);
      }
      const statusBadge = stageHost.querySelector('.flashcard-front .badge:nth-child(3)');
      if (statusBadge) {
        const nextStatus = store.getCardStatus(currentCard.id, Date.now());
        statusBadge.className = `badge ${statusBadgeClass(nextStatus)}`;
        statusBadge.textContent = nextStatus;
      }
    }
    if (nextCardCount === 0 && lastCardCount > 0) {
      announce('Flashcard progress was reset.');
    } else if (Math.abs(nextCardCount - lastCardCount) > 1) {
      announce('Flashcard progress updated from backup.');
    }
    lastCardCount = nextCardCount;
  });

  return { destroy };
}

export function destroy() {
  if (activeKeydownHandler) {
    window.removeEventListener('keydown', activeKeydownHandler);
    activeKeydownHandler = null;
  }
  if (activeUnsubscribe) {
    activeUnsubscribe();
    activeUnsubscribe = null;
  }
}

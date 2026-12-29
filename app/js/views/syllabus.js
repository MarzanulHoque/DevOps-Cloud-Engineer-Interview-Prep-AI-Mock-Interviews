// Syllabus view: 19 expandable section accordions, domain filter pills,
// text search (titles, descriptions & answers), inline interview answers,
// hide-meta toggle synced with store, per-section & per-item completion.

import { el, clear, icon, copyToClipboard, appendInlineFormatted } from '../dom.js';

function renderAnswerBody(text) {
  const wrap = el('div', { className: 'syllabus-answer-body' });
  const lines = String(text || '').replace(/\r\n/g, '\n').split('\n');
  let listEl = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      listEl = null;
      continue;
    }
    const bulletMatch = line.match(/^(?:•|-|\*)\s+(.*)$/);
    if (bulletMatch) {
      if (!listEl) {
        listEl = el('ul', {});
        wrap.appendChild(listEl);
      }
      const li = el('li', {});
      appendInlineFormatted(li, bulletMatch[1], '');
      listEl.appendChild(li);
    } else {
      listEl = null;
      const p = el('p', {});
      appendInlineFormatted(p, line, '');
      wrap.appendChild(p);
    }
  }
  return wrap;
}

function buildAnswerPanel(item, ans, panelId) {
  const copyText = [
    item.title,
    '',
    ans.summary,
    '',
    ans.answer,
    ans.code ? `\n${ans.code}` : '',
    Array.isArray(ans.keyTakeaways) && ans.keyTakeaways.length
      ? `\nKey takeaways:\n${ans.keyTakeaways.map((k) => `- ${k}`).join('\n')}`
      : '',
  ].join('\n').trim();

  const copyAnswerBtn = el(
    'button',
    {
      className: 'btn btn-ghost btn-sm syllabus-answer-btn',
      type: 'button',
      onClick: () => copyToClipboard(copyText, copyAnswerBtn),
    },
    icon('copy', 12),
    'Copy answer'
  );

  const summaryP = el('p', { className: 'syllabus-answer-summary' });
  appendInlineFormatted(summaryP, ans.summary, '');

  let codeBlock = null;
  if (ans.code && ans.code.trim()) {
    const copyCodeBtn = el(
      'button',
      {
        className: 'btn btn-ghost btn-sm',
        type: 'button',
        style: { height: '24px', padding: '0 0.45rem', fontSize: '0.72rem' },
        onClick: () => copyToClipboard(ans.code, copyCodeBtn),
      },
      icon('copy', 12),
      'Copy'
    );
    codeBlock = el(
      'div',
      { className: 'code-block' },
      el(
        'div',
        { className: 'code-block-header' },
        el('span', { className: 'code-block-label' }, 'Snippet'),
        copyCodeBtn
      ),
      el('pre', {}, el('code', {}, ans.code))
    );
  }

  let takeawaysWrap = null;
  if (Array.isArray(ans.keyTakeaways) && ans.keyTakeaways.length > 0) {
    const ul = el('ul', { className: 'syllabus-answer-takeaways' });
    for (const point of ans.keyTakeaways) {
      const li = el('li', {});
      appendInlineFormatted(li, point, '');
      ul.appendChild(li);
    }
    takeawaysWrap = el(
      'div',
      { className: 'syllabus-answer-takeaways-wrap' },
      el('span', { className: 'syllabus-answer-takeaways-title' }, 'Key Takeaways'),
      ul
    );
  }

  return el(
    'div',
    { id: panelId, className: 'syllabus-answer-panel', role: 'region', 'aria-label': `Interview answer for ${item.title}` },
    el(
      'div',
      { className: 'syllabus-answer-header' },
      el('span', { className: 'syllabus-answer-label' }, 'Interview Answer'),
      copyAnswerBtn
    ),
    summaryP,
    renderAnswerBody(ans.answer),
    codeBlock,
    takeawaysWrap
  );
}

const DOMAIN_PILLS = [
  { id: 'all', label: 'All' },
  { id: 'devops', label: 'DevOps' },
  { id: 'docker', label: 'Docker' },
  { id: 'kubernetes', label: 'Kubernetes' },
  { id: 'cloud', label: 'Cloud' },
  { id: 'terraform', label: 'Terraform' },
  { id: 'git', label: 'Git' },
  { id: 'intro-career', label: 'Intro / Career' },
];

function matchesDomain(domainFilter, itemDomain, sectionDomain) {
  if (domainFilter === 'all') return true;
  const d = itemDomain || sectionDomain;
  if (domainFilter === 'intro-career') {
    return d === 'intro' || d === 'career';
  }
  return d === domainFilter;
}

let activeUnsubscribe = null;
let activeAudioCleanup = null;

function buildReelPlayerPanel(item, reel, panelId, controller) {
  const playIconHost = el('span', { style: { display: 'inline-flex' } }, icon('play', 18));
  const playBtn = el(
    'button',
    {
      className: 'reel-play-btn',
      type: 'button',
      'aria-label': `Play reel audio for ${item.title}`,
      onClick: () => controller.togglePlay(item.id, reel, uiRefs),
    },
    playIconHost
  );

  const seekInput = el('input', {
    className: 'reel-seek',
    type: 'range',
    min: '0',
    max: '100',
    step: '0.1',
    value: '0',
    'aria-label': 'Seek reel audio',
    onInput: (e) => controller.seek(item.id, Number(e.target.value)),
  });

  const timeLabel = el('span', { className: 'reel-time' }, `0:00 / ${formatSec(reel.estimatedSeconds || 45)}`);
  const statusNote = el('span', { style: { fontSize: '0.76rem', color: 'var(--danger-text)' }, hidden: true });

  const speedButtons = new Map();
  const speedGroup = el(
    'div',
    { className: 'reel-speed-group', role: 'group', 'aria-label': 'Playback speed' },
    ...[0.9, 1, 1.25, 1.5].map((spd) => {
      const btn = el(
        'button',
        {
          className: 'reel-speed-btn',
          type: 'button',
          'aria-pressed': controller.getSpeed() === spd ? 'true' : 'false',
          onClick: () => controller.setSpeed(spd),
        },
        `${spd}x`
      );
      speedButtons.set(spd, btn);
      return btn;
    })
  );

  const nextId = controller.getNextReelId(item.id);
  const nextBtn = nextId
    ? el(
        'button',
        {
          className: 'btn btn-secondary btn-sm',
          type: 'button',
          onClick: () => controller.playById(nextId, true),
        },
        'Next Reel',
        icon('arrowRight', 13)
      )
    : null;

  const scriptBox = el('div', { className: 'reel-script-box', hidden: true });
  appendInlineFormatted(scriptBox, reel.script, '');

  const scriptToggleBtn = el(
    'button',
    {
      className: 'btn btn-ghost btn-sm syllabus-answer-btn',
      type: 'button',
      'aria-expanded': 'false',
      onClick: (e) => {
        const show = scriptBox.hidden;
        scriptBox.hidden = !show;
        e.currentTarget.setAttribute('aria-expanded', show ? 'true' : 'false');
        e.currentTarget.textContent = show ? 'Hide Script' : 'Read Along Script';
      },
    },
    'Read Along Script'
  );

  const autoPlayLabel = el(
    'label',
    {
      className: 'row',
      style: { gap: '6px', fontSize: '0.74rem', color: 'var(--ink-secondary)', cursor: 'pointer' },
    },
    el('input', {
      type: 'checkbox',
      className: 'checkbox-input',
      style: { width: '14px', height: '14px' },
      checked: controller.getAutoAdvance(),
      onChange: (e) => controller.setAutoAdvance(e.target.checked),
    }),
    'Auto-play next'
  );

  const voiceShort = String(reel.voice || 'Neural').replace(/^en-[A-Z]+-/, '').replace(/MultilingualNeural|Neural/g, '');

  const uiRefs = {
    itemId: item.id,
    playBtn,
    playIconHost,
    seekInput,
    timeLabel,
    speedButtons,
    statusNote,
    setPlayingState(isPlaying) {
      clear(playIconHost);
      playIconHost.appendChild(icon(isPlaying ? 'pause' : 'play', 18));
      playBtn.setAttribute('aria-label', isPlaying ? `Pause reel audio for ${item.title}` : `Play reel audio for ${item.title}`);
    },
    setSpeedUI(spd) {
      for (const [k, btn] of speedButtons.entries()) {
        btn.setAttribute('aria-pressed', k === spd ? 'true' : 'false');
      }
    },
    setProgress(current, duration) {
      const safeDur = Number.isFinite(duration) && duration > 0 ? duration : reel.estimatedSeconds || 0;
      const pct = safeDur > 0 ? Math.min(100, (current / safeDur) * 100) : 0;
      seekInput.value = String(pct);
      timeLabel.textContent = `${formatSec(current)} / ${formatSec(safeDur)}`;
    },
    setError(msg) {
      if (msg) {
        statusNote.textContent = msg;
        statusNote.hidden = false;
      } else {
        statusNote.textContent = '';
        statusNote.hidden = true;
      }
    },
  };

  controller.registerUI(item.id, uiRefs);

  const storyCard = (label, text) => {
    const p = el('div', {});
    appendInlineFormatted(p, text, '');
    return el(
      'div',
      { className: 'reel-story-card' },
      el('span', { className: 'reel-story-label' }, label),
      p
    );
  };

  const panel = el(
    'div',
    { id: panelId, className: 'reel-panel', role: 'region', 'aria-label': `Reel voice explainer for ${item.title}` },
    el(
      'div',
      { className: 'reel-header' },
      el(
        'div',
        { className: 'cluster' },
        el('span', { className: 'reel-badge' }, icon('sparkles', 14), 'Reel Voice Explainer'),
        el('span', { className: 'badge' }, `${voiceShort} Neural`)
      ),
      el('div', { className: 'cluster' }, autoPlayLabel, scriptToggleBtn, nextBtn)
    ),
    el(
      'div',
      { className: 'reel-controls' },
      playBtn,
      el('div', { className: 'reel-seek-wrap' }, seekInput, timeLabel),
      speedGroup
    ),
    statusNote,
    el(
      'div',
      { className: 'reel-story-grid' },
      storyCard('Hook', reel.hook),
      storyCard('Easy Analogy', reel.analogy),
      storyCard('Real Example', reel.example),
      storyCard('One-Line Takeaway', reel.takeaway)
    ),
    scriptBox
  );

  return panel;
}

function formatSec(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

function buildLabPanel(item, labsList, panelId) {
  const sections = labsList.map((lab) => {
    const copyPathBtn = el(
      'button',
      {
        className: 'btn btn-ghost btn-sm syllabus-answer-btn',
        type: 'button',
        onClick: () => copyToClipboard(lab.path, copyPathBtn),
      },
      icon('copy', 12),
      'Copy path'
    );

    const runCmdsText = (lab.runCommands || []).join('\n');
    const copyCmdsBtn = el(
      'button',
      {
        className: 'btn btn-ghost btn-sm',
        type: 'button',
        style: { height: '24px', padding: '0 0.45rem', fontSize: '0.72rem' },
        onClick: () => copyToClipboard(runCmdsText, copyCmdsBtn),
      },
      icon('copy', 12),
      'Copy commands'
    );

    const files = lab.files || [];
    let activeFileIndex = 0;
    const fileButtons = [];
    const fileCodeEl = el('code', {}, files[0]?.content || '');
    const fileLabelEl = el('span', { className: 'code-block-label' }, files[0]?.name || 'file');
    const copyFileBtn = el(
      'button',
      {
        className: 'btn btn-ghost btn-sm',
        type: 'button',
        style: { height: '24px', padding: '0 0.45rem', fontSize: '0.72rem' },
        onClick: () => copyToClipboard(files[activeFileIndex]?.content || '', copyFileBtn),
      },
      icon('copy', 12),
      'Copy file'
    );

    const tabsEl = el(
      'div',
      { className: 'lab-file-tabs', role: 'tablist', 'aria-label': `Files in ${lab.path}` },
      ...files.map((file, idx) => {
        const tabBtn = el(
          'button',
          {
            className: 'lab-file-tab',
            type: 'button',
            role: 'tab',
            'aria-selected': idx === 0 ? 'true' : 'false',
            onClick: () => {
              activeFileIndex = idx;
              fileLabelEl.textContent = file.name;
              fileCodeEl.textContent = file.content;
              fileButtons.forEach((b, bIdx) => b.setAttribute('aria-selected', bIdx === idx ? 'true' : 'false'));
            },
          },
          file.name
        );
        fileButtons.push(tabBtn);
        return tabBtn;
      })
    );

    return el(
      'div',
      { className: 'stack-sm' },
      el(
        'div',
        { className: 'syllabus-answer-header' },
        el(
          'div',
          { className: 'cluster' },
          el('span', { className: 'badge badge-success' }, 'Hands-On Repo Lab'),
          el('code', { className: 'code-inline' }, lab.path)
        ),
        copyPathBtn
      ),
      el('div', { style: { fontWeight: '650', color: 'var(--ink)', fontSize: '0.95rem' } }, lab.title),
      el('p', { style: { margin: '0', fontSize: '0.86rem', color: 'var(--ink-secondary)' } }, lab.summary),
      runCmdsText
        ? el(
            'div',
            { className: 'code-block' },
            el(
              'div',
              { className: 'code-block-header' },
              el('span', { className: 'code-block-label' }, 'Run in Terminal'),
              copyCmdsBtn
            ),
            el('pre', {}, el('code', {}, runCmdsText))
          )
        : null,
      files.length > 0 ? tabsEl : null,
      files.length > 0
        ? el(
            'div',
            { className: 'code-block' },
            el(
              'div',
              { className: 'code-block-header' },
              fileLabelEl,
              copyFileBtn
            ),
            el('pre', {}, fileCodeEl)
          )
        : null
    );
  });

  return el(
    'div',
    { id: panelId, className: 'lab-panel', role: 'region', 'aria-label': `Hands-on lab for ${item.title}` },
    ...sections
  );
}

export function render(container, ctx) {
  destroy();
  const { data, store, params, navigate, announce, toast } = ctx;
  const sections = data?.curriculum?.sections || [];
  const answersMap = data?.syllabusAnswers?.answers || {};
  const reelsMap = data?.audioReels?.reels || {};
  const labsById = new Map((data?.labs?.labs || []).map((l) => [l.id, l]));
  const lectureToLabIds = data?.labs?.lectureToLabIds || {};
  const reelIdsOrdered = sections
    .flatMap((s) => s.items || [])
    .filter((i) => Boolean(reelsMap[i.id]))
    .map((i) => i.id);
  const totalReelsCount = reelIdsOrdered.length;

  let onlyReels = false;
  let playbackSpeed = 1;
  let autoAdvance = true;
  let activeReelId = null;
  const reelUIRefs = new Map();
  const reelRowButtons = new Map();
  const audioEl = typeof Audio !== 'undefined' ? new Audio() : null;
  if (audioEl) audioEl.preload = 'none';

  function syncRowReelBtn(itemId) {
    const btn = reelRowButtons.get(itemId);
    if (!btn) return;
    const isPlaying = Boolean(audioEl && activeReelId === itemId && !audioEl.paused);
    btn.classList.toggle('is-playing', isPlaying);
    clear(btn);
    btn.append(icon(isPlaying ? 'pause' : 'play', 11), isPlaying ? 'Playing…' : 'Reel Voice');
  }

  function syncAllPlayingStates() {
    for (const [id, ui] of reelUIRefs.entries()) {
      ui.setPlayingState(Boolean(audioEl && activeReelId === id && !audioEl.paused));
    }
    for (const id of reelRowButtons.keys()) {
      syncRowReelBtn(id);
    }
  }

  if (audioEl) {
    audioEl.addEventListener('timeupdate', () => {
      if (!activeReelId) return;
      const ui = reelUIRefs.get(activeReelId);
      if (ui) ui.setProgress(audioEl.currentTime, audioEl.duration);
    });
    audioEl.addEventListener('play', syncAllPlayingStates);
    audioEl.addEventListener('pause', syncAllPlayingStates);
    audioEl.addEventListener('error', () => {
      if (!activeReelId) return;
      const ui = reelUIRefs.get(activeReelId);
      if (ui) ui.setError('Could not load audio file. Make sure app/audio/*.mp3 exists and you are serving app/ over HTTP.');
      syncAllPlayingStates();
    });
    audioEl.addEventListener('ended', () => {
      const finishedId = activeReelId;
      syncAllPlayingStates();
      if (autoAdvance && finishedId) {
        const nextId = reelController.getNextReelId(finishedId);
        if (nextId) {
          reelController.playById(nextId, true);
        }
      }
    });
  }

  const reelController = {
    getSpeed: () => playbackSpeed,
    getAutoAdvance: () => autoAdvance,
    setAutoAdvance: (val) => {
      autoAdvance = Boolean(val);
    },
    setSpeed(spd) {
      playbackSpeed = spd;
      if (audioEl) audioEl.playbackRate = spd;
      for (const ui of reelUIRefs.values()) ui.setSpeedUI(spd);
    },
    getNextReelId(id) {
      const idx = reelIdsOrdered.indexOf(id);
      return idx >= 0 && idx + 1 < reelIdsOrdered.length ? reelIdsOrdered[idx + 1] : null;
    },
    registerUI(id, ui) {
      reelUIRefs.set(id, ui);
      ui.setSpeedUI(playbackSpeed);
      if (activeReelId === id && audioEl) {
        ui.setPlayingState(!audioEl.paused);
        ui.setProgress(audioEl.currentTime, audioEl.duration);
      }
    },
    seek(id, pct) {
      if (!audioEl || activeReelId !== id) return;
      const dur = Number.isFinite(audioEl.duration) && audioEl.duration > 0 ? audioEl.duration : 0;
      if (dur > 0) audioEl.currentTime = (Math.max(0, Math.min(100, pct)) / 100) * dur;
    },
    togglePlay(id, reel, ui) {
      if (!audioEl) return;
      if (activeReelId === id) {
        if (audioEl.paused) {
          ui?.setError('');
          audioEl.playbackRate = playbackSpeed;
          audioEl.play().catch(() => ui?.setError('Playback was blocked by the browser. Click Play again.'));
        } else {
          audioEl.pause();
        }
        return;
      }
      activeReelId = id;
      ui?.setError('');
      audioEl.src = reel.audioUrl;
      audioEl.playbackRate = playbackSpeed;
      audioEl.play().catch(() => ui?.setError('Could not start audio playback.'));
      syncAllPlayingStates();
    },
    playById(id, scroll = false) {
      const reel = reelsMap[id];
      if (!reel) return;
      if (activeReelId && activeReelId !== id) {
        expandedReels.delete(activeReelId);
      }
      const ownerSection = sections.find((s) => (s.items || []).some((i) => i.id === id));
      if (ownerSection) openSections.add(ownerSection.id);
      expandedAnswers.delete(id);
      expandedReels.add(id);
      renderSections();
      requestAnimationFrame(() => {
        const ui = reelUIRefs.get(id);
        if (ui) reelController.togglePlay(id, reel, ui);
        if (scroll) {
          const elTarget = container.querySelector(`#syllabus-item-${CSS.escape(id)}`);
          elTarget?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    },
  };

  activeAudioCleanup = () => {
    if (audioEl) {
      audioEl.pause();
      audioEl.removeAttribute('src');
      audioEl.load();
    }
    activeReelId = null;
    reelUIRefs.clear();
    reelRowButtons.clear();
  };

  const totalMetaCount = sections.reduce(
    (sum, s) => sum + (s.items || []).filter((i) => i.isMeta).length,
    0
  );

  const initialDomainParam = (params?.get('domain') || 'all').toLowerCase();
  const validDomainIds = new Set(DOMAIN_PILLS.map((p) => p.id));
  let domainFilter = validDomainIds.has(initialDomainParam)
    ? initialDomainParam
    : initialDomainParam === 'intro' || initialDomainParam === 'career'
      ? 'intro-career'
      : 'all';

  let searchQuery = '';
  const deepSectionId = params?.get('section') ? Number(params.get('section')) : null;
  const deepItemId = params?.get('item') || null;

  const openSections = new Set();
  if (deepSectionId && Number.isFinite(deepSectionId)) {
    openSections.add(deepSectionId);
  } else if (sections.length > 0) {
    openSections.add(sections[0].id);
  }

  const expandedDescs = new Set();
  const expandedAnswers = new Set();
  const expandedReels = new Set();
  const expandedLabs = new Set();
  // item id -> function that hides that row's Answer / Reel / Lab panels (rebuilt every render).
  const itemPanelClosers = new Map();
  let showAllAnswers = false;
  if (deepItemId) {
    expandedDescs.add(deepItemId);
    if (answersMap[deepItemId]) expandedAnswers.add(deepItemId);
    else if (reelsMap[deepItemId]) expandedReels.add(deepItemId);
  }

  const toggleAllAnswersBtn = el(
    'button',
    {
      className: 'btn btn-primary btn-sm',
      type: 'button',
      'aria-pressed': 'false',
      onClick: () => {
        showAllAnswers = !showAllAnswers;
        if (showAllAnswers) {
          expandedReels.clear();
          if (audioEl && !audioEl.paused) audioEl.pause();
          for (const s of sections) {
            openSections.add(s.id);
            for (const i of s.items || []) {
              if (answersMap[i.id]) expandedAnswers.add(i.id);
            }
          }
        } else {
          expandedAnswers.clear();
        }
        toggleAllAnswersBtn.textContent = showAllAnswers ? 'Hide All Answers' : 'Show All Answers';
        toggleAllAnswersBtn.className = `btn btn-sm ${showAllAnswers ? 'btn-secondary' : 'btn-primary'}`;
        toggleAllAnswersBtn.setAttribute('aria-pressed', showAllAnswers ? 'true' : 'false');
        renderSections();
        announce(showAllAnswers ? 'Expanded all interview answers.' : 'Collapsed all interview answers.');
      },
    },
    'Show All Answers'
  );

  const playStarterReelsBtn = totalReelsCount > 0
    ? el(
        'button',
        {
          className: 'btn btn-secondary btn-sm',
          type: 'button',
          style: {
            borderColor: 'color-mix(in srgb, var(--domain-terraform) 45%, var(--border-strong))',
            color: 'var(--domain-terraform)',
          },
          onClick: () => {
            reelController.playById(reelIdsOrdered[0], true);
            announce(`Starting reel voice playlist (${totalReelsCount} clips).`);
          },
        },
        icon('play', 14),
        `Play Reels (${totalReelsCount})`
      )
    : null;

  // Header
  const header = el(
    'header',
    { className: 'view-header' },
    el(
      'div',
      { className: 'view-header-copy' },
      el('h1', {}, 'Course Syllabus'),
      el(
        'p',
        { className: 'view-subtitle' },
        `All ${sections.length} sections with inline interview answers, completion tracking, and direct mock-interview links.`
      )
    ),
    el(
      'div',
      { className: 'cluster' },
      playStarterReelsBtn,
      Object.keys(answersMap).length > 0 ? toggleAllAnswersBtn : null,
      el(
        'button',
        {
          className: 'btn btn-secondary btn-sm',
          type: 'button',
          onClick: () => {
            for (const s of sections) openSections.add(s.id);
            renderSections();
            announce('Expanded all sections.');
          },
        },
        'Expand All'
      ),
      el(
        'button',
        {
          className: 'btn btn-secondary btn-sm',
          type: 'button',
          onClick: () => {
            openSections.clear();
            renderSections();
            announce('Collapsed all sections.');
          },
        },
        'Collapse All'
      )
    )
  );

  // Domain pills
  const pillButtons = new Map();
  const domainBar = el(
    'div',
    { className: 'cluster', role: 'group', 'aria-label': 'Filter syllabus by domain' },
    ...DOMAIN_PILLS.map((pill) => {
      const btn = el(
        'button',
        {
          className: 'btn btn-sm ' + (domainFilter === pill.id ? 'btn-primary' : 'btn-secondary'),
          type: 'button',
          'aria-pressed': domainFilter === pill.id ? 'true' : 'false',
          onClick: () => {
            domainFilter = pill.id;
            updateDomainPills();
            renderSections();
          },
        },
        pill.label
      );
      pillButtons.set(pill.id, btn);
      return btn;
    })
  );

  function updateDomainPills() {
    for (const [id, btn] of pillButtons.entries()) {
      const active = id === domainFilter;
      btn.className = `btn btn-sm ${active ? 'btn-primary' : 'btn-secondary'}`;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    }
  }

  // Search + hideMeta filter bar
  const searchInput = el('input', {
    type: 'search',
    className: 'input filter-search',
    placeholder: 'Filter sections, lectures, answers, or keywords…',
    'aria-label': 'Filter syllabus items',
    onInput: (e) => {
      searchQuery = e.target.value;
      renderSections();
    },
  });

  const hideMetaCheckbox = el('input', {
    type: 'checkbox',
    className: 'checkbox-input',
    id: 'syllabus-hide-meta',
    checked: store.getState().prefs.hideMeta,
    onChange: (e) => {
      store.setHideMeta(e.target.checked);
    },
  });

  const filterBar = el(
    'div',
    { className: 'filter-bar' },
    searchInput,
    totalReelsCount > 0
      ? el(
          'label',
          {
            htmlFor: 'syllabus-only-reels',
            className: 'row',
            style: { gap: 'var(--space-2)', cursor: 'pointer', fontSize: '0.84rem', whiteSpace: 'nowrap' },
          },
          el('input', {
            type: 'checkbox',
            className: 'checkbox-input',
            id: 'syllabus-only-reels',
            checked: onlyReels,
            onChange: (e) => {
              onlyReels = e.target.checked;
              if (onlyReels) {
                for (const s of sections) openSections.add(s.id);
              }
              renderSections();
            },
          }),
          `Has Reel Voice (${totalReelsCount})`
        )
      : null,
    el(
      'label',
      {
        htmlFor: 'syllabus-hide-meta',
        className: 'row',
        style: { gap: 'var(--space-2)', cursor: 'pointer', fontSize: '0.84rem', whiteSpace: 'nowrap' },
      },
      hideMetaCheckbox,
      `Hide meta / pep-talk videos (${totalMetaCount})`
    )
  );

  // Summary bar
  const summaryLabel = el('span', { className: 'card-subtitle tabular-nums' });
  const summaryBar = el('div', { className: 'progress-bar' });
  const summaryTrack = el(
    'div',
    {
      className: 'progress progress-sm',
      role: 'progressbar',
      'aria-label': 'Filtered syllabus completion',
      'aria-valuemin': '0',
      'aria-valuemax': '100',
      'aria-valuenow': '0',
    },
    summaryBar
  );
  const summaryCard = el(
    'div',
    { className: 'card card-compact stack-sm' },
    el('div', { className: 'row-between' }, el('span', { style: { fontWeight: '600', fontSize: '0.86rem' } }, 'Filtered Progress'), summaryLabel),
    summaryTrack
  );

  const listHost = el('div', { className: 'stack' });
  let lastHideMeta = store.getState().prefs.hideMeta;
  let renderedSectionsState = [];
  let renderedItemsMap = new Map();

  function syncCompletionInPlace(state) {
    const completed = state.completedItems || {};
    let shownDone = 0;
    let shownTotal = 0;

    for (const [itemId, ref] of renderedItemsMap.entries()) {
      const done = Boolean(completed[itemId]);
      if (ref.checkboxEl.checked !== done) {
        ref.checkboxEl.checked = done;
      }
      ref.rowEl.classList.toggle('is-completed', done);
    }

    for (const secRef of renderedSectionsState) {
      const secTotal = secRef.itemIds.length;
      const secDone = secRef.itemIds.filter((id) => Boolean(completed[id])).length;
      const secPct = secTotal > 0 ? Math.round((secDone / secTotal) * 100) : 0;
      const allDone = secDone === secTotal;
      secRef.allDone = allDone;

      shownDone += secDone;
      shownTotal += secTotal;

      secRef.badgeEl.className = `badge tabular-nums ${allDone ? 'badge-success' : 'badge-accent'}`;
      secRef.badgeEl.textContent = `${secDone} / ${secTotal} (${secPct}%)`;

      clear(secRef.toggleBtnEl);
      secRef.toggleBtnEl.append(
        icon(allDone ? 'reset' : 'check', 14),
        allDone ? 'Mark incomplete' : 'Mark section complete'
      );
    }

    const renderedCount = renderedSectionsState.length;
    const overallPct = shownTotal > 0 ? Math.round((shownDone / shownTotal) * 100) : 0;
    summaryLabel.textContent = `${shownDone} / ${shownTotal} items (${overallPct}%) across ${renderedCount} section${renderedCount === 1 ? '' : 's'}`;
    summaryBar.style.width = `${overallPct}%`;
    summaryTrack.setAttribute('aria-valuenow', String(overallPct));
  }

  function renderSections() {
    clear(listHost);
    reelUIRefs.clear();
    reelRowButtons.clear();
    itemPanelClosers.clear();
    renderedSectionsState = [];
    renderedItemsMap = new Map();

    const state = store.getState();
    const { hideMeta } = state.prefs;
    lastHideMeta = hideMeta;
    const completed = state.completedItems;

    if (hideMetaCheckbox.checked !== hideMeta) {
      hideMetaCheckbox.checked = hideMeta;
    }

    const q = searchQuery.trim().toLowerCase();
    const terms = q.split(/\s+/).filter(Boolean);

    let shownDone = 0;
    let shownTotal = 0;
    let renderedCount = 0;

    for (const section of sections) {
      const visibleItems = [];
      for (const item of section.items || []) {
        if (hideMeta && item.isMeta) continue;
        if (onlyReels && !reelsMap[item.id]) continue;
        if (!matchesDomain(domainFilter, item.domain, section.domain)) continue;
        if (terms.length > 0) {
          const ans = answersMap[item.id];
          const hay = [
            section.title,
            item.title,
            item.description || '',
            item.domain || '',
            ans?.summary || '',
            ans?.answer || '',
            ...(ans?.keyTakeaways || []),
          ].join(' ').toLowerCase();
          if (!terms.every((t) => hay.includes(t))) continue;
        }
        visibleItems.push(item);
      }

      if (visibleItems.length === 0) continue;

      const secIds = visibleItems.map((i) => i.id);
      const secDone = visibleItems.filter((i) => completed[i.id]).length;
      const secTotal = visibleItems.length;
      const secPct = Math.round((secDone / secTotal) * 100);
      const allDone = secDone === secTotal;

      shownDone += secDone;
      shownTotal += secTotal;
      renderedCount += 1;

      const shouldOpen = terms.length > 0 || openSections.has(section.id);

      const secBadgeEl = el(
        'span',
        { className: `badge tabular-nums ${allDone ? 'badge-success' : 'badge-accent'}` },
        `${secDone} / ${secTotal} (${secPct}%)`
      );

      const secRef = {
        sectionId: section.id,
        itemIds: secIds,
        badgeEl: secBadgeEl,
        toggleBtnEl: null,
        allDone,
      };

      const toggleSecBtn = el(
        'button',
        {
          className: 'btn btn-ghost btn-sm',
          type: 'button',
          onClick: (e) => {
            e.preventDefault();
            e.stopPropagation();
            const targetDone = !secRef.allDone;
            store.setItemsCompleted(secIds, targetDone);
            toast(
              targetDone
                ? `Marked Section ${section.id} complete (${secTotal} items).`
                : `Marked Section ${section.id} incomplete.`
            );
          },
        },
        icon(allDone ? 'reset' : 'check', 14),
        allDone ? 'Mark incomplete' : 'Mark section complete'
      );

      secRef.toggleBtnEl = toggleSecBtn;
      renderedSectionsState.push(secRef);

      const details = el(
        'details',
        {
          className: 'section-panel',
          id: `syllabus-section-${section.id}`,
          open: shouldOpen,
          onToggle: (e) => {
            if (terms.length > 0) return;
            if (e.currentTarget.open) openSections.add(section.id);
            else openSections.delete(section.id);
          },
        },
        el(
          'summary',
          {
            // Accordion: opening one section by hand closes the others (search results stay all-open).
            onClick: (e) => {
              const current = e.currentTarget.parentElement;
              if (terms.length > 0 || current.open) return;
              for (const other of listHost.querySelectorAll('details.section-panel[open]')) {
                if (other !== current) other.open = false;
              }
            },
          },
          el('span', { className: 'section-chevron', style: { display: 'inline-flex' } }, icon('chevronDown', 18)),
          el(
            'div',
            { style: { flex: '1', minWidth: '200px', display: 'flex', flexDirection: 'column', gap: '4px' } },
            el(
              'div',
              { className: 'cluster' },
              el('span', { style: { fontWeight: '700', fontSize: '0.78rem', color: 'var(--ink-muted)' } }, `SECTION ${section.id}`),
              el('span', { className: `badge badge-domain-${section.domain}` }, section.domain),
              section.durationText
                ? el('span', { className: 'badge tabular-nums' }, icon('clock', 11), section.durationText)
                : null
            ),
            el('div', { style: { fontWeight: '650', fontSize: '0.96rem', color: 'var(--ink)' } }, section.title)
          ),
          el(
            'div',
            { className: 'cluster', style: { marginLeft: 'auto' } },
            secBadgeEl,
            toggleSecBtn
          )
        ),
        el(
          'div',
          { className: 'section-body' },
          ...visibleItems.map((item) => {
            const done = Boolean(completed[item.id]);
            const hasDesc = Boolean(item.description && item.description.trim().length > 0);
            const descOpen = terms.length > 0 || expandedDescs.has(item.id);
            const descId = `desc-${item.id}`;
            const reel = reelsMap[item.id] || null;
            const hasReel = Boolean(reel);
            const reelOpen = hasReel && expandedReels.has(item.id);
            const reelPanelId = `reel-${item.id}`;
            const ans = answersMap[item.id] || null;
            const hasAnswer = Boolean(ans);
            const answerOpen = hasAnswer && expandedAnswers.has(item.id);
            const answerId = `answer-${item.id}`;
            const itemLabs = (lectureToLabIds[item.id] || []).map((lid) => labsById.get(lid)).filter(Boolean);
            const hasLab = itemLabs.length > 0;
            const labOpen = hasLab && expandedLabs.has(item.id);
            const labPanelId = `lab-${item.id}`;
            const isHighlighted = deepItemId && item.id === deepItemId;

            let reelNode = null;
            if (hasReel && reelOpen) {
              reelNode = buildReelPlayerPanel(item, reel, reelPanelId, reelController);
            }

            let answerNode = null;
            if (hasAnswer && answerOpen) {
              answerNode = buildAnswerPanel(item, ans, answerId);
            }

            const isThisPlaying = Boolean(audioEl && activeReelId === item.id && !audioEl.paused);
            let reelToggle = null;
            let answerToggle = null;

            // Opening a panel on this row hides the panels on every other row ("Show All Answers" keeps them all open).
            const closeOtherRows = () => {
              if (showAllAnswers) return;
              for (const [id, close] of itemPanelClosers) if (id !== item.id) close();
            };

            const setReelOpen = (open) => {
              if (!hasReel) return;
              if (open) {
                closeOtherRows();
                setAnswerOpen(false);
                expandedReels.add(item.id);
                if (!reelNode) {
                  reelNode = buildReelPlayerPanel(item, reel, reelPanelId, reelController);
                  bodyEl.appendChild(reelNode);
                } else {
                  reelNode.hidden = false;
                }
                reelToggle?.setAttribute('aria-expanded', 'true');
                const ui = reelUIRefs.get(item.id);
                if (activeReelId !== item.id || (audioEl && audioEl.paused)) {
                  reelController.togglePlay(item.id, reel, ui);
                }
              } else {
                expandedReels.delete(item.id);
                if (reelNode) reelNode.hidden = true;
                reelToggle?.setAttribute('aria-expanded', 'false');
                if (activeReelId === item.id && audioEl && !audioEl.paused) {
                  audioEl.pause();
                }
              }
            };

            const setAnswerOpen = (open) => {
              if (!hasAnswer) return;
              if (open) {
                closeOtherRows();
                setReelOpen(false);
                expandedAnswers.add(item.id);
                if (!answerNode) {
                  answerNode = buildAnswerPanel(item, ans, answerId);
                  bodyEl.appendChild(answerNode);
                } else {
                  answerNode.hidden = false;
                }
              } else {
                expandedAnswers.delete(item.id);
                if (answerNode) answerNode.hidden = true;
              }
              if (answerToggle) {
                answerToggle.className = `btn btn-sm syllabus-answer-btn ${open ? 'btn-primary' : 'btn-secondary'}`;
                answerToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
                answerToggle.textContent = open ? 'Hide Answer' : 'Answer';
              }
            };

            reelToggle = hasReel
              ? el(
                  'button',
                  {
                    className: `btn btn-sm reel-btn${isThisPlaying ? ' is-playing' : ''}`,
                    type: 'button',
                    'aria-expanded': reelOpen ? 'true' : 'false',
                    'aria-controls': reelPanelId,
                    onClick: () => setReelOpen(!expandedReels.has(item.id)),
                  },
                  icon(isThisPlaying ? 'pause' : 'play', 11),
                  isThisPlaying ? 'Playing…' : 'Reel Voice'
                )
              : null;

            if (reelToggle) reelRowButtons.set(item.id, reelToggle);

            answerToggle = hasAnswer
              ? el(
                  'button',
                  {
                    className: `btn btn-sm syllabus-answer-btn ${answerOpen ? 'btn-primary' : 'btn-secondary'}`,
                    type: 'button',
                    'aria-expanded': answerOpen ? 'true' : 'false',
                    'aria-controls': answerId,
                    onClick: () => setAnswerOpen(!expandedAnswers.has(item.id)),
                  },
                  answerOpen ? 'Hide Answer' : 'Answer'
                )
              : null;

            let labNode = null;
            if (hasLab && labOpen) {
              labNode = buildLabPanel(item, itemLabs, labPanelId);
            }

            const labToggle = hasLab
              ? el(
                  'button',
                  {
                    className: 'btn btn-sm lab-btn',
                    type: 'button',
                    'aria-expanded': labOpen ? 'true' : 'false',
                    'aria-controls': labPanelId,
                    onClick: (e) => {
                      const btn = e.currentTarget;
                      const nextOpen = !expandedLabs.has(item.id);
                      if (nextOpen) closeOtherRows();
                      if (nextOpen) expandedLabs.add(item.id);
                      else expandedLabs.delete(item.id);
                      if (nextOpen && !labNode) {
                        labNode = buildLabPanel(item, itemLabs, labPanelId);
                        bodyEl.appendChild(labNode);
                      } else if (labNode) {
                        labNode.hidden = !nextOpen;
                      }
                      btn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
                      btn.textContent = nextOpen ? 'Hide Lab' : 'Hands-On Lab';
                    },
                  },
                  labOpen ? 'Hide Lab' : 'Hands-On Lab'
                )
              : null;

            itemPanelClosers.set(item.id, () => {
              if (expandedAnswers.has(item.id)) setAnswerOpen(false);
              if (expandedReels.has(item.id)) setReelOpen(false);
              if (expandedLabs.has(item.id)) {
                expandedLabs.delete(item.id);
                if (labNode) labNode.hidden = true;
                labToggle.setAttribute('aria-expanded', 'false');
                labToggle.textContent = 'Hands-On Lab';
              }
            });

            const descNode = hasDesc
              ? el(
                  'p',
                  {
                    id: descId,
                    className: 'curriculum-item-desc',
                    hidden: !descOpen,
                  },
                  item.description
                )
              : null;

            const descToggle = hasDesc
              ? el(
                  'button',
                  {
                    className: 'btn btn-ghost btn-sm',
                    type: 'button',
                    'aria-expanded': descOpen ? 'true' : 'false',
                    'aria-controls': descId,
                    style: { height: '24px', padding: '0 0.45rem', fontSize: '0.73rem' },
                    onClick: (e) => {
                      const nextOpen = !expandedDescs.has(item.id);
                      if (nextOpen) expandedDescs.add(item.id);
                      else expandedDescs.delete(item.id);
                      descNode.hidden = !nextOpen;
                      e.currentTarget.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
                      e.currentTarget.textContent = nextOpen ? 'Hide notes' : 'Notes';
                    },
                  },
                  descOpen ? 'Hide notes' : 'Notes'
                )
              : null;

            const checkboxEl = el('input', {
              type: 'checkbox',
              className: 'checkbox-input',
              checked: done,
              'aria-label': `Mark "${item.title}" complete`,
              style: { marginTop: '3px' },
              onChange: () => {
                const nowDone = store.toggleCompleted(item.id);
                announce(`${item.title} marked ${nowDone ? 'complete' : 'incomplete'}.`);
              },
            });

            const bodyEl = el(
              'div',
              { className: 'curriculum-item-body' },
              el('div', { className: 'curriculum-item-title' }, item.title),
              el(
                'div',
                { className: 'cluster' },
                item.duration
                  ? el('span', { className: 'badge tabular-nums' }, icon('clock', 11), item.duration)
                  : null,
                item.type === 'roleplay'
                  ? el('span', { className: 'badge badge-accent' }, 'Role Play')
                  : null,
                item.isPreview
                  ? el('span', { className: 'badge badge-success' }, 'Preview')
                  : null,
                item.isMeta
                  ? el('span', { className: 'badge badge-warning' }, 'Meta')
                  : null,
                reelToggle,
                answerToggle,
                labToggle,
                descToggle
              ),
              descNode,
              reelNode,
              answerNode,
              labNode
            );

            const rowEl = el(
              'div',
              {
                id: `syllabus-item-${item.id}`,
                className: `curriculum-item${done ? ' is-completed' : ''}${item.isMeta ? ' is-meta' : ''}`,
                style: isHighlighted
                  ? { background: 'var(--accent-soft)', boxShadow: 'inset 3px 0 0 var(--accent)' }
                  : null,
              },
              checkboxEl,
              bodyEl,
              item.type === 'roleplay'
                ? el(
                    'a',
                    {
                      className: 'btn btn-secondary btn-sm',
                      href: `#mock?round=${encodeURIComponent(item.id)}`,
                      style: { flexShrink: '0', textDecoration: 'none' },
                      onClick: (e) => {
                        e.preventDefault();
                        navigate('mock', { round: item.id });
                      },
                    },
                    icon('mock', 14),
                    'Practice Mock'
                  )
                : null
            );

            renderedItemsMap.set(item.id, { rowEl, checkboxEl });
            return rowEl;
          })
        )
      );

      listHost.appendChild(details);
    }

    const overallPct = shownTotal > 0 ? Math.round((shownDone / shownTotal) * 100) : 0;
    summaryLabel.textContent = `${shownDone} / ${shownTotal} items (${overallPct}%) across ${renderedCount} section${renderedCount === 1 ? '' : 's'}`;
    summaryBar.style.width = `${overallPct}%`;
    summaryTrack.setAttribute('aria-valuenow', String(overallPct));

    if (renderedCount === 0) {
      listHost.appendChild(
        el(
          'div',
          { className: 'state-panel' },
          el('div', { className: 'state-icon' }, icon('search', 20)),
          el('h2', {}, 'No matching syllabus items'),
          el('p', { className: 'view-subtitle' }, 'Try clearing your search filter or switching domains.'),
          el(
            'button',
            {
              className: 'btn btn-secondary btn-sm',
              type: 'button',
              onClick: () => {
                domainFilter = 'all';
                searchQuery = '';
                searchInput.value = '';
                updateDomainPills();
                renderSections();
              },
            },
            'Reset Filters'
          )
        )
      );
    }
  }

  container.append(header, domainBar, filterBar, summaryCard, listHost);
  renderSections();

  // Scroll deep-linked item or section into view once mounted
  if (deepItemId || deepSectionId) {
    requestAnimationFrame(() => {
      const target =
        (deepItemId && container.querySelector(`#syllabus-item-${CSS.escape(deepItemId)}`)) ||
        (deepSectionId && container.querySelector(`#syllabus-section-${deepSectionId}`));
      if (target && typeof target.scrollIntoView === 'function') {
        target.scrollIntoView({ behavior: 'auto', block: 'center' });
      }
    });
  }

  activeUnsubscribe = store.subscribe((nextState) => {
    if (nextState.prefs.hideMeta !== lastHideMeta) {
      renderSections();
    } else {
      syncCompletionInPlace(nextState);
    }
  });

  return { destroy };
}

export function destroy() {
  if (activeUnsubscribe) {
    activeUnsubscribe();
    activeUnsubscribe = null;
  }
  if (activeAudioCleanup) {
    activeAudioCleanup();
    activeAudioCleanup = null;
  }
}

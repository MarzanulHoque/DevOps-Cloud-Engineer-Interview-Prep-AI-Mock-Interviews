// App shell bootstrap: hash router, view lifecycle cleanup, theme manager,
// global search <dialog> (Ctrl/Cmd+K), settings & backup <dialog>, mobile drawer.

import { loadAllData } from './data.js';
import { store } from './store.js';
import { el, clear, icon, copyToClipboard } from './dom.js';

const VIEWS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', modulePath: './views/dashboard.js' },
  { id: 'syllabus', label: 'Syllabus', icon: 'syllabus', modulePath: './views/syllabus.js' },
  { id: 'flashcards', label: 'Flashcards', icon: 'flashcards', modulePath: './views/flashcards.js' },
  { id: 'mock', label: 'Mock Interviews', icon: 'mock', modulePath: './views/mock-interview.js' },
  { id: 'cheatsheets', label: 'Cheat Sheets', icon: 'cheatsheets', modulePath: './views/cheatsheets.js' },
];

const VIEW_MAP = new Map(VIEWS.map((v) => [v.id, v]));
const THEME_CYCLE = ['system', 'light', 'dark'];
const THEME_LABELS = {
  system: 'System theme',
  light: 'Light theme',
  dark: 'Dark theme',
};
const THEME_ICONS = {
  system: 'system',
  light: 'sun',
  dark: 'moon',
};

const appState = {
  data: null,
  loadError: null,
  activeView: null, // { id, destroy }
  routeToken: 0,
  searchIndex: [],
  searchActiveIndex: 0,
  searchMatches: [],
  confirmResetOpen: false,
  settingsMessage: null, // { kind: 'success'|'error', text: string }
  settingsRefs: null,
  lastFocusBeforeDialog: null,
  suppressFocusRestore: false,
};

const mobileMedia = window.matchMedia('(max-width: 899px)');

const dom = {
  navList: document.getElementById('nav-list'),
  sidebar: document.getElementById('sidebar'),
  sidebarBackdrop: document.getElementById('sidebar-backdrop'),
  sidebarCloseBtn: document.getElementById('sidebar-close-btn'),
  sidebarProgressValue: document.getElementById('sidebar-progress-value'),
  sidebarProgressBar: document.getElementById('sidebar-progress-bar'),
  sidebarProgressCount: document.getElementById('sidebar-progress-count'),
  menuBtn: document.getElementById('menu-btn'),
  topbarTitle: document.getElementById('topbar-title'),
  searchBtn: document.getElementById('search-btn'),
  searchBtnIcon: document.getElementById('search-btn-icon'),
  searchKbd: document.getElementById('search-kbd'),
  themeBtn: document.getElementById('theme-btn'),
  settingsBtn: document.getElementById('settings-btn'),
  viewRoot: document.getElementById('view-root'),
  liveAnnouncer: document.getElementById('live-announcer'),
  toastRegion: document.getElementById('toast-region'),
  searchDialog: document.getElementById('search-dialog'),
  searchModalIcon: document.getElementById('search-modal-icon'),
  searchInput: document.getElementById('search-input'),
  searchCloseBtn: document.getElementById('search-close-btn'),
  searchResults: document.getElementById('search-results'),
  searchStatus: document.getElementById('search-status'),
  settingsDialog: document.getElementById('settings-dialog'),
  settingsCloseBtn: document.getElementById('settings-close-btn'),
  settingsDoneBtn: document.getElementById('settings-done-btn'),
  settingsBody: document.getElementById('settings-body'),
};

function announce(message) {
  if (!dom.liveAnnouncer) return;
  dom.liveAnnouncer.textContent = '';
  requestAnimationFrame(() => {
    dom.liveAnnouncer.textContent = message;
  });
}

function toast(message, durationMs = 2600) {
  if (!dom.toastRegion) return;
  const node = el('div', { className: 'toast', role: 'status' }, message);
  dom.toastRegion.appendChild(node);
  setTimeout(() => {
    node.remove();
  }, durationMs);
}

function applyTheme(mode) {
  const root = document.documentElement;
  if (mode === 'dark' || mode === 'light') {
    root.dataset.theme = mode;
  } else {
    delete root.dataset.theme;
  }

  if (dom.themeBtn) {
    clear(dom.themeBtn);
    dom.themeBtn.appendChild(icon(THEME_ICONS[mode] || 'system', 18));
    const next = THEME_CYCLE[(THEME_CYCLE.indexOf(mode) + 1) % THEME_CYCLE.length];
    dom.themeBtn.setAttribute('aria-label', `Theme: ${THEME_LABELS[mode] || 'System'}. Click for ${THEME_LABELS[next]}.`);
    dom.themeBtn.title = `Theme: ${THEME_LABELS[mode] || 'System'} (click to switch)`;
  }
}

function parseHash() {
  const raw = window.location.hash.replace(/^#/, '').trim();
  if (!raw) {
    return { viewId: 'dashboard', params: new URLSearchParams() };
  }
  const qIdx = raw.indexOf('?');
  const candidate = (qIdx >= 0 ? raw.slice(0, qIdx) : raw).replace(/^\/+/, '').toLowerCase();
  const query = qIdx >= 0 ? raw.slice(qIdx + 1) : '';
  const viewId = VIEW_MAP.has(candidate) ? candidate : 'dashboard';
  return { viewId, params: new URLSearchParams(query) };
}

function navigate(viewId, params = null) {
  const safeId = VIEW_MAP.has(viewId) ? viewId : 'dashboard';
  let hash = `#${safeId}`;
  if (params && typeof params === 'object') {
    const sp = params instanceof URLSearchParams ? params : new URLSearchParams();
    if (!(params instanceof URLSearchParams)) {
      for (const [k, v] of Object.entries(params)) {
        if (v !== null && v !== undefined && String(v).length > 0) {
          sp.set(k, String(v));
        }
      }
    }
    const qs = sp.toString();
    if (qs) hash += `?${qs}`;
  }

  closeSidebar({ restoreFocus: false });
  if (window.location.hash === hash) {
    handleRouteChange();
  } else {
    window.location.hash = hash;
  }
}

function syncSidebarInert() {
  if (!dom.sidebar) return;
  const isOpen = document.body.classList.contains('sidebar-open');
  if (mobileMedia.matches && !isOpen) {
    dom.sidebar.setAttribute('inert', '');
  } else {
    dom.sidebar.removeAttribute('inert');
  }
}

function openSidebar() {
  document.body.classList.add('sidebar-open');
  syncSidebarInert();
  dom.menuBtn?.setAttribute('aria-expanded', 'true');
  dom.sidebarCloseBtn?.focus();
}

function closeSidebar({ restoreFocus = true } = {}) {
  const wasOpen = document.body.classList.contains('sidebar-open');
  document.body.classList.remove('sidebar-open');
  syncSidebarInert();
  dom.menuBtn?.setAttribute('aria-expanded', 'false');
  if (wasOpen && restoreFocus && mobileMedia.matches) {
    dom.menuBtn?.focus();
  }
}

function getSyllabusCounts() {
  if (!appState.data?.curriculum?.sections) {
    return { done: 0, total: 0, pct: 0 };
  }
  const { prefs, completedItems } = store.getState();
  let done = 0;
  let total = 0;
  for (const section of appState.data.curriculum.sections) {
    for (const item of section.items || []) {
      if (prefs.hideMeta && item.isMeta) continue;
      total += 1;
      if (completedItems[item.id]) done += 1;
    }
  }
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return { done, total, pct };
}

function getDueBadgeCount() {
  const cards = appState.data?.flashcards?.cards;
  if (!Array.isArray(cards)) return null;
  const now = Date.now();
  return store.getDueCards(cards, now).length;
}

function renderSidebarNav(activeViewId) {
  if (!dom.navList) return;
  clear(dom.navList);

  const dueCount = getDueBadgeCount();
  const mockCount = appState.data?.mockInterviews?.rounds?.length ?? null;
  const tabCount = appState.data?.cheatsheets?.tabs?.length ?? null;
  const syllabusCounts = getSyllabusCounts();

  for (const view of VIEWS) {
    let badgeText = null;
    if (view.id === 'syllabus' && syllabusCounts.total > 0) {
      badgeText = `${syllabusCounts.pct}%`;
    } else if (view.id === 'flashcards' && dueCount !== null && dueCount > 0) {
      badgeText = `${dueCount} due`;
    } else if (view.id === 'mock' && mockCount !== null) {
      badgeText = String(mockCount);
    } else if (view.id === 'cheatsheets' && tabCount !== null) {
      badgeText = String(tabCount);
    }

    const link = el(
      'a',
      {
        className: 'nav-link',
        href: `#${view.id}`,
        'aria-current': view.id === activeViewId ? 'page' : false,
        onClick: (e) => {
          e.preventDefault();
          navigate(view.id);
        },
      },
      icon(view.icon, 18),
      el('span', {}, view.label),
      badgeText ? el('span', { className: 'nav-badge' }, badgeText) : null
    );
    dom.navList.appendChild(el('li', {}, link));
  }

  if (dom.sidebarProgressValue) dom.sidebarProgressValue.textContent = `${syllabusCounts.pct}%`;
  if (dom.sidebarProgressBar) {
    dom.sidebarProgressBar.style.width = `${syllabusCounts.pct}%`;
    dom.sidebarProgressBar.setAttribute('aria-valuenow', String(syllabusCounts.pct));
  }
  if (dom.sidebarProgressCount) {
    dom.sidebarProgressCount.textContent = `${syllabusCounts.done} / ${syllabusCounts.total} items`;
  }
}

function destroyActiveView() {
  if (appState.activeView?.destroy) {
    try {
      appState.activeView.destroy();
    } catch (err) {
      console.error(`Error cleaning up view "${appState.activeView.id}":`, err);
    }
  }
  appState.activeView = null;
}

function renderLoadingState() {
  clear(dom.viewRoot);
  dom.viewRoot.appendChild(
    el(
      'div',
      { className: 'state-panel', role: 'status' },
      el('div', { className: 'spinner', 'aria-hidden': 'true' }),
      el('h2', {}, 'Loading study workspace…'),
      el('p', { className: 'view-subtitle' }, 'Reading curriculum, flashcards, mock interviews, and cheat sheets.')
    )
  );
}

function makeCommandBlock(label, cmd) {
  const copyBtn = el(
    'button',
    {
      className: 'btn btn-ghost btn-sm',
      type: 'button',
      style: { color: '#cbd5e1' },
      onClick: () => copyToClipboard(cmd, copyBtn),
    },
    icon('copy', 14),
    'Copy'
  );
  return el(
    'div',
    { className: 'code-block' },
    el('div', { className: 'code-header' }, el('span', {}, label), copyBtn),
    el('pre', { className: 'code-pre' }, el('code', {}, cmd))
  );
}

function renderDataError(error) {
  destroyActiveView();
  clear(dom.viewRoot);

  const isFileProtocol = error?.code === 'FILE_PROTOCOL';
  const body = isFileProtocol
    ? [
        el(
          'p',
          { className: 'view-subtitle' },
          'Browsers block fetch() requests for local JSON files when opened over file://. Start a lightweight local HTTP server pointing at the app/ folder and open the printed URL:'
        ),
        makeCommandBlock('Option 1 — Node.js (npx)', 'npx serve app'),
        makeCommandBlock('Option 2 — Python 3', 'python -m http.server 8000 --directory app'),
        el(
          'p',
          { className: 'view-subtitle' },
          'You can also open app/ with VS Code Live Server.'
        ),
      ]
    : [
        el('p', { className: 'view-subtitle' }, error?.message || 'Unable to load JSON datasets from ./data/.'),
        el(
          'div',
          { className: 'row', style: { marginTop: '8px' } },
          el(
            'button',
            {
              className: 'btn btn-primary',
              type: 'button',
              onClick: () => bootstrapData(),
            },
            icon('reset', 16),
            'Retry loading'
          )
        ),
      ];

  dom.viewRoot.appendChild(
    el(
      'section',
      { className: 'state-panel state-panel-error', role: 'alert' },
      el('div', { className: 'row' },
        el('div', { className: 'state-icon' }, icon('settings', 20)),
        el('div', {},
          el('h2', {}, isFileProtocol ? 'Local HTTP server required' : 'Failed to load study data'),
          el('p', { className: 'card-subtitle' }, isFileProtocol ? 'Detected file:// protocol' : 'Dataset fetch error')
        )
      ),
      ...body
    )
  );
}

function renderMissingViewPlaceholder(viewMeta) {
  clear(dom.viewRoot);

  const data = appState.data;
  const counts = data
    ? [
        ['Sections', data.curriculum?.sections?.length ?? 0],
        ['Curriculum items', data.curriculum?.totals?.items ?? 0],
        ['Flashcards', data.flashcards?.cards?.length ?? 0],
        ['Mock rounds', data.mockInterviews?.rounds?.length ?? 0],
        ['Cheat sheet tabs', data.cheatsheets?.tabs?.length ?? 0],
      ]
    : [];

  dom.viewRoot.appendChild(
    el(
      'section',
      { className: 'state-panel' },
      el('div', { className: 'state-icon' }, icon(viewMeta.icon, 22)),
      el('h2', {}, `${viewMeta.label} view not yet built`),
      el(
        'p',
        { className: 'view-subtitle' },
        `The shell, router, styling, and store are ready. View module "${viewMeta.modulePath}" will plug in here.`
      ),
      counts.length > 0
        ? el(
            'div',
            { className: 'cluster', style: { justifyContent: 'center', marginTop: '8px' } },
            ...counts.map(([label, val]) =>
              el('span', { className: 'badge badge-accent tabular-nums' }, `${label}: ${val}`)
            )
          )
        : null
    )
  );
}

async function handleRouteChange() {
  const { viewId, params } = parseHash();
  const viewMeta = VIEW_MAP.get(viewId) || VIEWS[0];
  const token = ++appState.routeToken;

  if (dom.topbarTitle) dom.topbarTitle.textContent = viewMeta.label;
  document.title = `${viewMeta.label} · DevOps & Cloud Interview Prep`;
  renderSidebarNav(viewMeta.id);

  if (appState.loadError) {
    renderDataError(appState.loadError);
    return;
  }
  if (!appState.data) {
    renderLoadingState();
    return;
  }

  destroyActiveView();
  clear(dom.viewRoot);

  let mod;
  try {
    mod = await import(viewMeta.modulePath);
  } catch (err) {
    if (token !== appState.routeToken) return;
    console.info(`View module not available yet: ${viewMeta.modulePath}`, err);
    renderMissingViewPlaceholder(viewMeta);
    announce(`${viewMeta.label} view is not yet available.`);
    return;
  }

  if (token !== appState.routeToken) return;

  const entryFn = mod.mount || mod.render || (typeof mod.default === 'function' ? mod.default : null);
  if (typeof entryFn !== 'function') {
    renderMissingViewPlaceholder(viewMeta);
    return;
  }

  const ctx = {
    data: appState.data,
    store,
    params,
    navigate,
    announce,
    toast,
    openSearch: openSearchDialog,
    openSettings: openSettingsDialog,
  };

  let result;
  try {
    result = await entryFn(dom.viewRoot, ctx);
  } catch (err) {
    if (token !== appState.routeToken) return;
    console.error(`Error rendering view "${viewMeta.id}":`, err);
    clear(dom.viewRoot);
    dom.viewRoot.appendChild(
      el(
        'section',
        { className: 'state-panel state-panel-error', role: 'alert' },
        el('div', { className: 'row' },
          el('div', { className: 'state-icon' }, icon('settings', 20)),
          el('div', {},
            el('h2', {}, `Failed to render ${viewMeta.label}`),
            el('p', { className: 'card-subtitle' }, 'An unexpected view error occurred')
          )
        ),
        el('p', { className: 'view-subtitle' }, err?.message || 'Unknown error while mounting view.'),
        el('div', { className: 'row' },
          el('button', {
            className: 'btn btn-primary',
            type: 'button',
            onClick: () => handleRouteChange(),
          }, icon('reset', 16), 'Retry')
        )
      )
    );
    announce(`Error rendering ${viewMeta.label}.`);
    return;
  }

  const cleanup = typeof result === 'function'
    ? result
    : typeof result?.destroy === 'function'
      ? () => result.destroy()
      : null;

  if (token !== appState.routeToken) {
    if (cleanup) {
      try {
        cleanup();
      } catch (err) {
        console.error(`Error cleaning up cancelled view "${viewMeta.id}":`, err);
      }
    }
    return;
  }

  appState.activeView = {
    id: viewMeta.id,
    destroy: cleanup,
  };

  announce(`Navigated to ${viewMeta.label}.`);
}

// Global Search Index & Dialog
function buildSearchIndex(data) {
  const index = [];
  const roundByCurriculumId = new Map();

  for (const round of data?.mockInterviews?.rounds || []) {
    if (round.curriculumItemId) {
      roundByCurriculumId.set(round.curriculumItemId, round.id);
    }
    index.push({
      group: 'Mock Interviews',
      title: round.title,
      snippet: round.scenario || '',
      badge: round.domain || 'mock',
      searchText: [
        round.title,
        round.domain,
        round.scenario,
        ...(round.questions || []).map((q) => `${q.prompt} ${q.hint || ''}`),
        ...(round.followUps || []),
        ...(round.rubric || []),
        round.modelAnswer?.summary || '',
      ].join(' ').toLowerCase(),
      action: () => navigate('mock', { round: round.id }),
    });
  }

  const syllabusAnswersMap = data?.syllabusAnswers?.answers || {};
  for (const section of data?.curriculum?.sections || []) {
    for (const item of section.items || []) {
      const mockId = item.type === 'roleplay' ? roundByCurriculumId.get(item.id) : null;
      const ans = syllabusAnswersMap[item.id];
      index.push({
        group: item.type === 'roleplay' ? 'Syllabus · Role Plays' : 'Syllabus',
        title: item.title,
        snippet: ans?.summary || `Section ${section.id}: ${section.title}`,
        badge: item.domain || section.domain || 'syllabus',
        isMeta: Boolean(item.isMeta),
        searchText: [
          item.title,
          item.description,
          section.title,
          item.domain,
          ans?.summary || '',
          ans?.answer || '',
          ...(ans?.keyTakeaways || []),
        ].join(' ').toLowerCase(),
        action: () =>
          mockId
            ? navigate('mock', { round: mockId })
            : navigate('syllabus', { section: section.id, item: item.id }),
      });
    }
  }

  for (const card of data?.flashcards?.cards || []) {
    index.push({
      group: 'Flashcards',
      title: card.front,
      snippet: card.back.replace(/\s+/g, ' ').slice(0, 110),
      badge: card.domain || 'flashcard',
      searchText: [card.front, card.back, card.domain, card.difficulty, ...(card.tags || [])]
        .join(' ')
        .toLowerCase(),
      action: () => navigate('flashcards', { domain: card.domain, card: card.id }),
    });
  }

  for (const tab of data?.cheatsheets?.tabs || []) {
    const tabLabel = tab.title || tab.label || tab.id;
    for (const sec of tab.sections || []) {
      const snippetParts = [];
      if (Array.isArray(sec.bullets)) snippetParts.push(sec.bullets.slice(0, 2).join(' · '));
      if (Array.isArray(sec.snippets)) snippetParts.push(sec.snippets.map((s) => s.label).join(' · '));
      if (Array.isArray(sec.rows)) snippetParts.push(`${sec.rows.length} reference rows`);

      index.push({
        group: 'Cheat Sheets',
        title: `${tabLabel} — ${sec.heading}`,
        snippet: snippetParts.join(' · '),
        badge: tab.id,
        searchText: [
          tabLabel,
          tab.description || '',
          sec.heading,
          ...(sec.bullets || []),
          ...(sec.snippets || []).map((s) => `${s.label} ${s.code}`),
          ...(sec.rows || []).flat().map(String),
        ].join(' ').toLowerCase(),
        action: () => navigate('cheatsheets', { tab: tab.id }),
      });
    }
  }

  return index;
}

function renderSearchResults() {
  if (!dom.searchResults) return;
  clear(dom.searchResults);

  const query = (dom.searchInput?.value || '').trim().toLowerCase();
  const hideMeta = store.getState().prefs.hideMeta;
  const terms = query.split(/\s+/).filter(Boolean);

  if (terms.length === 0) {
    appState.searchMatches = [];
    appState.searchActiveIndex = 0;
    dom.searchStatus.textContent = appState.searchIndex.length
      ? `${appState.searchIndex.length} searchable entries ready`
      : 'Type to search across all datasets';

    dom.searchResults.appendChild(
      el(
        'div',
        { className: 'search-empty' },
        'Try searching for ',
        el('span', { className: 'code-inline' }, 'ENTRYPOINT'),
        ', ',
        el('span', { className: 'code-inline' }, 'Ingress'),
        ', ',
        el('span', { className: 'code-inline' }, 'terraform state'),
        ', or ',
        el('span', { className: 'code-inline' }, 'rebase'),
        '.'
      )
    );
    return;
  }

  const matched = [];
  for (const entry of appState.searchIndex) {
    if (hideMeta && entry.isMeta) continue;
    let ok = true;
    for (const t of terms) {
      if (!entry.searchText.includes(t)) {
        ok = false;
        break;
      }
    }
    if (ok) {
      matched.push(entry);
      if (matched.length >= 40) break;
    }
  }

  appState.searchMatches = matched;
  if (appState.searchActiveIndex >= matched.length) {
    appState.searchActiveIndex = Math.max(0, matched.length - 1);
  }

  if (matched.length === 0) {
    dom.searchStatus.textContent = `No matches for "${query}"`;
    dom.searchResults.appendChild(
      el('div', { className: 'search-empty' }, `No results found for "${query}".`)
    );
    return;
  }

  dom.searchStatus.textContent =
    matched.length === 40 ? 'Showing top 40 matches' : `${matched.length} match${matched.length === 1 ? '' : 'es'}`;

  let lastGroup = null;
  matched.forEach((item, idx) => {
    if (item.group !== lastGroup) {
      lastGroup = item.group;
      dom.searchResults.appendChild(el('div', { className: 'search-group-label' }, item.group));
    }

    const row = el(
      'button',
      {
        className: `search-result${idx === appState.searchActiveIndex ? ' is-active' : ''}`,
        type: 'button',
        role: 'option',
        'aria-selected': idx === appState.searchActiveIndex ? 'true' : 'false',
        dataset: { idx: String(idx) },
        onClick: () => {
          appState.suppressFocusRestore = true;
          closeDialog(dom.searchDialog);
          item.action();
        },
        onMouseEnter: () => {
          setActiveSearchIndex(idx, false);
        },
      },
      el(
        'div',
        { className: 'search-result-copy' },
        el('div', { className: 'search-result-title' }, item.title),
        item.snippet ? el('div', { className: 'search-result-snippet' }, item.snippet) : null
      ),
      el('span', { className: `badge badge-domain-${item.badge}` }, item.badge)
    );
    dom.searchResults.appendChild(row);
  });
}

function setActiveSearchIndex(nextIdx, scroll = true) {
  appState.searchActiveIndex = nextIdx;
  const rows = dom.searchResults?.querySelectorAll('.search-result') || [];
  rows.forEach((row) => {
    const isActive = Number(row.dataset.idx) === nextIdx;
    row.classList.toggle('is-active', isActive);
    row.setAttribute('aria-selected', isActive ? 'true' : 'false');
    if (isActive && scroll) {
      row.scrollIntoView({ block: 'nearest' });
    }
  });
}

function openDialog(dialog) {
  if (!dialog || dialog.open) return;
  appState.lastFocusBeforeDialog = document.activeElement;
  dialog.showModal();
}

function closeDialog(dialog) {
  if (!dialog || !dialog.open) return;
  dialog.close();
}

function setupDialogLightDismiss(dialog) {
  if (!dialog) return;
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) {
      closeDialog(dialog);
    }
  });
  dialog.addEventListener('close', () => {
    const prev = appState.lastFocusBeforeDialog;
    const skipRestore = appState.suppressFocusRestore;
    appState.lastFocusBeforeDialog = null;
    appState.suppressFocusRestore = false;
    if (!skipRestore && prev && typeof prev.focus === 'function' && document.contains(prev)) {
      prev.focus();
    }
  });
}

function openSearchDialog() {
  if (!dom.searchDialog) return;
  closeSidebar({ restoreFocus: false });
  if (dom.settingsDialog?.open) {
    appState.suppressFocusRestore = true;
    closeDialog(dom.settingsDialog);
  }
  openDialog(dom.searchDialog);
  renderSearchResults();
  dom.searchInput?.focus();
  dom.searchInput?.select();
}

// Settings & Backup Dialog
function updateSettingsAlert() {
  const refs = appState.settingsRefs;
  if (!refs?.alertSlot) return;
  clear(refs.alertSlot);
  if (!appState.settingsMessage) return;
  refs.alertSlot.appendChild(
    el(
      'div',
      {
        className: `alert alert-${appState.settingsMessage.kind}`,
        role: appState.settingsMessage.kind === 'error' ? 'alert' : 'status',
      },
      el('span', {}, appState.settingsMessage.text)
    )
  );
}

function updateSettingsSummaryAndControls() {
  const refs = appState.settingsRefs;
  if (!refs) return;
  const state = store.getState();
  const { prefs } = state;

  for (const [mode, btn] of Object.entries(refs.themeButtons)) {
    btn.setAttribute('aria-pressed', prefs.theme === mode ? 'true' : 'false');
  }
  if (refs.hideMetaCheckbox && refs.hideMetaCheckbox.checked !== prefs.hideMeta) {
    refs.hideMetaCheckbox.checked = prefs.hideMeta;
  }

  const completedCount = Object.keys(state.completedItems).length;
  const reviewedCards = Object.keys(state.cards).length;
  const mockAttemptCount = Object.values(state.mockAttempts).reduce((sum, list) => sum + list.length, 0);
  if (refs.summaryText) {
    refs.summaryText.textContent =
      `Currently saved: ${completedCount} completed items · ${reviewedCards} reviewed cards · ${mockAttemptCount} mock attempts.`;
  }
  updateSettingsAlert();
}

function updateResetSlot(focusTarget = null) {
  const refs = appState.settingsRefs;
  if (!refs?.resetSlot) return;
  clear(refs.resetSlot);

  if (appState.confirmResetOpen) {
    const confirmBtn = el(
      'button',
      {
        className: 'btn btn-danger',
        type: 'button',
        onClick: () => {
          store.resetState();
          appState.confirmResetOpen = false;
          appState.settingsMessage = { kind: 'success', text: 'All local progress has been reset.' };
          toast('Progress reset.');
          updateSettingsSummaryAndControls();
          updateResetSlot('trigger');
        },
      },
      icon('trash', 15),
      'Confirm reset'
    );
    const cancelBtn = el(
      'button',
      {
        className: 'btn btn-secondary',
        type: 'button',
        onClick: () => {
          appState.confirmResetOpen = false;
          updateResetSlot('trigger');
        },
      },
      'Cancel'
    );
    refs.resetSlot.appendChild(
      el(
        'div',
        { className: 'stack-sm' },
        el(
          'p',
          { className: 'settings-desc', style: { color: 'var(--danger-text)', fontWeight: '600' } },
          'Are you sure? This cannot be undone unless you exported a backup.'
        ),
        el('div', { className: 'cluster' }, confirmBtn, cancelBtn)
      )
    );
    if (focusTarget === 'confirm') confirmBtn.focus();
  } else {
    const triggerBtn = el(
      'button',
      {
        className: 'btn btn-danger-outline',
        type: 'button',
        onClick: () => {
          appState.confirmResetOpen = true;
          updateResetSlot('confirm');
        },
      },
      icon('trash', 15),
      'Reset all progress…'
    );
    refs.resetSlot.appendChild(el('div', {}, triggerBtn));
    if (focusTarget === 'trigger') triggerBtn.focus();
  }
}

function handleExportBackup() {
  const json = store.exportState();
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const dateStamp = new Date().toISOString().slice(0, 10);
  const link = el('a', {
    href: url,
    download: `devops-interview-prep-backup-${dateStamp}.json`,
  });
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  appState.settingsMessage = { kind: 'success', text: 'Progress backup downloaded as JSON.' };
  toast('Backup exported.');
  updateSettingsAlert();
}

function handleImportFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const result = store.importState(String(reader.result ?? ''));
    if (result.ok) {
      appState.settingsMessage = { kind: 'success', text: 'Backup imported and verified. Progress restored.' };
      toast('Backup imported.');
      updateSettingsSummaryAndControls();
    } else {
      appState.settingsMessage = {
        kind: 'error',
        text: `Import rejected — existing progress kept intact. (${result.error})`,
      };
      updateSettingsAlert();
    }
  };
  reader.onerror = () => {
    appState.settingsMessage = { kind: 'error', text: 'Could not read the selected file.' };
    updateSettingsAlert();
  };
  reader.readAsText(file);
}

function renderSettingsBody() {
  if (!dom.settingsBody) return;
  clear(dom.settingsBody);

  const alertSlot = el('div', {});
  const themeButtons = {};
  const themeGroup = el(
    'div',
    { className: 'segmented', role: 'group', 'aria-label': 'Color theme' },
    ...THEME_CYCLE.map((mode) => {
      const btn = el(
        'button',
        {
          className: 'segmented-btn',
          type: 'button',
          'aria-pressed': 'false',
          onClick: () => {
            store.setTheme(mode);
            updateSettingsSummaryAndControls();
          },
        },
        icon(THEME_ICONS[mode], 14),
        mode[0].toUpperCase() + mode.slice(1)
      );
      themeButtons[mode] = btn;
      return btn;
    })
  );

  const hideMetaCheckbox = el('input', {
    type: 'checkbox',
    className: 'checkbox-input',
    onChange: (e) => {
      store.setHideMeta(e.target.checked);
      updateSettingsSummaryAndControls();
    },
  });

  const summaryText = el('div', { className: 'settings-desc tabular-nums' });

  const fileInput = el('input', {
    type: 'file',
    accept: 'application/json,.json',
    className: 'sr-only',
    hidden: true,
    id: 'import-backup-input',
    onChange: (e) => {
      const file = e.target.files?.[0];
      handleImportFile(file);
      e.target.value = '';
    },
  });

  const resetSlot = el('div', {});

  appState.settingsRefs = {
    alertSlot,
    themeButtons,
    hideMetaCheckbox,
    summaryText,
    resetSlot,
  };

  dom.settingsBody.append(
    alertSlot,
    // Appearance
    el(
      'div',
      { className: 'settings-section' },
      el(
        'div',
        { className: 'settings-row' },
        el(
          'div',
          { className: 'settings-copy' },
          el('div', { className: 'settings-label' }, 'Color theme'),
          el('div', { className: 'settings-desc' }, 'Match your OS setting or pin light/dark mode.')
        ),
        themeGroup
      ),
      el(
        'label',
        { className: 'settings-row', style: { cursor: 'pointer' } },
        el(
          'div',
          { className: 'settings-copy' },
          el('div', { className: 'settings-label' }, 'Hide meta & pep-talk items'),
          el('div', { className: 'settings-desc' }, 'Exclude "Ready to Learn/Review" and mindset videos from counts & search.')
        ),
        hideMetaCheckbox
      )
    ),

    // Backup & Restore
    el(
      'div',
      { className: 'settings-section' },
      el(
        'div',
        { className: 'settings-copy' },
        el('div', { className: 'settings-label' }, 'Backup & portability'),
        summaryText
      ),
      el(
        'div',
        { className: 'cluster' },
        el(
          'button',
          {
            className: 'btn btn-secondary',
            type: 'button',
            onClick: handleExportBackup,
          },
          icon('download', 16),
          'Export JSON backup'
        ),
        el(
          'button',
          {
            className: 'btn btn-secondary',
            type: 'button',
            onClick: () => fileInput.click(),
          },
          icon('upload', 16),
          'Import JSON backup'
        ),
        fileInput
      )
    ),

    // Danger zone (two-step inline confirmation)
    el(
      'div',
      { className: 'settings-section' },
      el(
        'div',
        { className: 'danger-zone' },
        el(
          'div',
          { className: 'settings-copy' },
          el('div', { className: 'settings-label', style: { color: 'var(--danger-text)' } }, 'Reset progress'),
          el('div', { className: 'settings-desc' }, 'Clears all syllabus checkmarks, flashcard scheduling, mock attempts, and preferences.')
        ),
        resetSlot
      )
    )
  );

  updateSettingsSummaryAndControls();
  updateResetSlot();
}

function openSettingsDialog() {
  if (!dom.settingsDialog) return;
  closeSidebar({ restoreFocus: false });
  if (dom.searchDialog?.open) {
    appState.suppressFocusRestore = true;
    closeDialog(dom.searchDialog);
  }
  appState.confirmResetOpen = false;
  appState.settingsMessage = null;
  renderSettingsBody();
  openDialog(dom.settingsDialog);
}

function bindEvents() {
  dom.menuBtn?.addEventListener('click', openSidebar);
  dom.sidebarCloseBtn?.addEventListener('click', () => closeSidebar({ restoreFocus: true }));
  dom.sidebarBackdrop?.addEventListener('click', () => closeSidebar({ restoreFocus: true }));
  mobileMedia.addEventListener('change', () => {
    if (!mobileMedia.matches && document.body.classList.contains('sidebar-open')) {
      document.body.classList.remove('sidebar-open');
      dom.menuBtn?.setAttribute('aria-expanded', 'false');
    }
    syncSidebarInert();
  });

  dom.searchBtn?.addEventListener('click', openSearchDialog);
  dom.searchCloseBtn?.addEventListener('click', () => closeDialog(dom.searchDialog));

  dom.themeBtn?.addEventListener('click', () => {
    const current = store.getState().prefs.theme;
    const next = THEME_CYCLE[(THEME_CYCLE.indexOf(current) + 1) % THEME_CYCLE.length];
    store.setTheme(next);
    toast(`Switched to ${THEME_LABELS[next]}.`);
  });

  dom.settingsBtn?.addEventListener('click', openSettingsDialog);
  dom.settingsCloseBtn?.addEventListener('click', () => closeDialog(dom.settingsDialog));
  dom.settingsDoneBtn?.addEventListener('click', () => closeDialog(dom.settingsDialog));

  setupDialogLightDismiss(dom.searchDialog);
  setupDialogLightDismiss(dom.settingsDialog);

  dom.searchInput?.addEventListener('input', () => {
    appState.searchActiveIndex = 0;
    renderSearchResults();
  });

  dom.searchInput?.addEventListener('keydown', (e) => {
    const total = appState.searchMatches.length;
    if (e.key === 'ArrowDown' && total > 0) {
      e.preventDefault();
      setActiveSearchIndex((appState.searchActiveIndex + 1) % total);
    } else if (e.key === 'ArrowUp' && total > 0) {
      e.preventDefault();
      setActiveSearchIndex((appState.searchActiveIndex - 1 + total) % total);
    } else if (e.key === 'Enter' && total > 0) {
      e.preventDefault();
      const target = appState.searchMatches[appState.searchActiveIndex];
      if (target) {
        appState.suppressFocusRestore = true;
        closeDialog(dom.searchDialog);
        target.action();
      }
    }
  });

  window.addEventListener('hashchange', handleRouteChange);

  document.addEventListener('keydown', (e) => {
    if (e.isComposing) return;

    // Close mobile sidebar drawer on Escape
    if (e.key === 'Escape' && document.body.classList.contains('sidebar-open')) {
      closeSidebar();
      return;
    }

    // Global Search shortcut: Ctrl+K / Cmd+K (guard against Shift/Alt combos)
    const isK = e.key?.toLowerCase() === 'k';
    if (isK && (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey) {
      e.preventDefault();
      if (dom.searchDialog?.open) {
        closeDialog(dom.searchDialog);
      } else {
        openSearchDialog();
      }
    }
  });

  store.subscribe((nextState) => {
    applyTheme(nextState.prefs.theme);
    const { viewId } = parseHash();
    renderSidebarNav(viewId);
  });
}

function hydrateShellIcons() {
  dom.menuBtn?.appendChild(icon('menu', 20));
  dom.sidebarCloseBtn?.appendChild(icon('close', 18));
  dom.searchBtnIcon?.appendChild(icon('search', 16));
  dom.searchModalIcon?.appendChild(icon('search', 18));
  dom.settingsBtn?.appendChild(icon('settings', 18));
  dom.settingsCloseBtn?.appendChild(icon('close', 18));

  const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '');
  if (dom.searchKbd) dom.searchKbd.textContent = isMac ? '⌘ K' : 'Ctrl K';
}

async function bootstrapData() {
  appState.loadError = null;
  renderLoadingState();
  try {
    const data = await loadAllData();
    appState.data = data;
    appState.searchIndex = buildSearchIndex(data);
    const { viewId } = parseHash();
    renderSidebarNav(viewId);
    await handleRouteChange();
  } catch (err) {
    appState.loadError = err;
    console.error('Failed to initialize data:', err);
    renderDataError(err);
  }
}

function init() {
  hydrateShellIcons();
  applyTheme(store.getState().prefs.theme);
  syncSidebarInert();
  bindEvents();
  const { viewId } = parseHash();
  renderSidebarNav(viewId);
  bootstrapData();
}

init();

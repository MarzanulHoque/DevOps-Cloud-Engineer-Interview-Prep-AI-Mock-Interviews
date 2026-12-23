// Cheat Sheets view: accessible ARIA tablist (Left/Right/Home/End keys),
// deep-linkable ?tab=<id>, live filter across active tab, sticky-first-column tables,
// copyable CLI/YAML/HCL snippets, and safe inline backtick rendering.

import { el, clear, icon, copyToClipboard, appendInlineFormatted } from '../dom.js';

function makeRichNode(tag, text, attrs = {}) {
  const node = el(tag, attrs);
  appendInlineFormatted(node, text);
  return node;
}

export function render(container, ctx) {
  const { data, params, announce } = ctx;
  const tabs = data?.cheatsheets?.tabs || [];

  if (tabs.length === 0) {
    container.appendChild(
      el(
        'div',
        { className: 'state-panel' },
        el('h2', {}, 'No cheat sheets available'),
        el('p', { className: 'view-subtitle' }, 'The cheatsheets dataset is empty.')
      )
    );
    return;
  }

  const paramTab = (params?.get('tab') || '').toLowerCase();
  let activeTabId = tabs.some((t) => t.id === paramTab) ? paramTab : tabs[0].id;
  let filterQuery = '';

  const header = el(
    'header',
    { className: 'view-header' },
    el(
      'div',
      { className: 'view-header-copy' },
      el('h1', {}, 'Cheat Sheets & Cloud Matrix'),
      el(
        'p',
        { className: 'view-subtitle' },
        'Fast side-by-side references, copyable CLI/YAML/HCL snippets, and troubleshooting checklists.'
      )
    ),
    el(
      'button',
      {
        className: 'btn btn-secondary btn-sm',
        type: 'button',
        onClick: () => window.print(),
      },
      'Print Sheet'
    )
  );

  // Tablist
  const tabButtons = [];
  const tablistEl = el('div', {
    className: 'tabs',
    role: 'tablist',
    'aria-label': 'Cheat sheet topics',
  });

  function activateTab(tabId, { focus = false, announceChange = true } = {}) {
    activeTabId = tabId;
    tabButtons.forEach(({ id, btn }) => {
      const selected = id === activeTabId;
      btn.setAttribute('aria-selected', selected ? 'true' : 'false');
      btn.setAttribute('tabindex', selected ? '0' : '-1');
      if (selected && focus) btn.focus();
    });

    // Keep URL hash in sync for refresh/sharing without re-mounting view
    const desiredHash = `#cheatsheets?tab=${encodeURIComponent(activeTabId)}`;
    if (window.location.hash !== desiredHash && typeof history?.replaceState === 'function') {
      history.replaceState(null, '', desiredHash);
    }

    renderPanel();
    if (announceChange) {
      const tab = tabs.find((t) => t.id === activeTabId);
      if (tab) announce(`Showing ${tab.title || tab.id} cheat sheet.`);
    }
  }

  tabs.forEach((tab, idx) => {
    const selected = tab.id === activeTabId;
    const btn = el(
      'button',
      {
        className: 'tab',
        type: 'button',
        role: 'tab',
        id: `cs-tab-${tab.id}`,
        'aria-selected': selected ? 'true' : 'false',
        'aria-controls': `cs-panel-${tab.id}`,
        tabindex: selected ? '0' : '-1',
        onClick: () => activateTab(tab.id, { focus: false }),
        onKeydown: (e) => {
          let nextIdx = -1;
          if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
          else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
          else if (e.key === 'Home') nextIdx = 0;
          else if (e.key === 'End') nextIdx = tabs.length - 1;
          if (nextIdx >= 0) {
            e.preventDefault();
            activateTab(tabs[nextIdx].id, { focus: true });
          }
        },
      },
      tab.title || tab.id
    );
    tabButtons.push({ id: tab.id, btn });
    tablistEl.appendChild(btn);
  });

  // Filter bar
  const filterInput = el('input', {
    type: 'search',
    className: 'input filter-search',
    placeholder: 'Filter rows, commands, or bullets in this tab…',
    'aria-label': 'Filter active cheat sheet',
    onInput: (e) => {
      filterQuery = e.target.value;
      renderPanel();
    },
  });

  const matchBadge = el('span', { className: 'badge tabular-nums' });
  const clearFilterBtn = el(
    'button',
    {
      className: 'btn btn-ghost btn-sm',
      type: 'button',
      hidden: true,
      onClick: () => {
        filterQuery = '';
        filterInput.value = '';
        renderPanel();
        filterInput.focus();
      },
    },
    'Clear'
  );

  const filterBar = el('div', { className: 'filter-bar' }, filterInput, matchBadge, clearFilterBtn);
  const panelHost = el('div', {});

  container.append(header, tablistEl, filterBar, panelHost);

  function renderPanel() {
    clear(panelHost);
    const tab = tabs.find((t) => t.id === activeTabId) || tabs[0];
    const q = filterQuery.trim().toLowerCase();
    const terms = q.split(/\s+/).filter(Boolean);
    clearFilterBtn.hidden = terms.length === 0;

    const matchesText = (text) => {
      if (terms.length === 0) return true;
      const hay = String(text ?? '').toLowerCase();
      return terms.every((t) => hay.includes(t));
    };

    const panel = el('section', {
      className: 'stack-lg',
      role: 'tabpanel',
      id: `cs-panel-${tab.id}`,
      'aria-labelledby': `cs-tab-${tab.id}`,
    });

    if (tab.description) {
      panel.appendChild(el('p', { className: 'view-subtitle' }, tab.description));
    }

    let totalMatches = 0;
    let renderedSections = 0;

    for (const sec of tab.sections || []) {
      const headingMatches = matchesText(sec.heading);

      const rows = Array.isArray(sec.rows)
        ? sec.rows.filter((row) => headingMatches || matchesText(row.join(' ')))
        : [];
      const bullets = Array.isArray(sec.bullets)
        ? sec.bullets.filter((b) => headingMatches || matchesText(b))
        : [];
      const snippets = Array.isArray(sec.snippets)
        ? sec.snippets.filter((sn) => headingMatches || matchesText(`${sn.label} ${sn.code}`))
        : [];

      const countHere = rows.length + bullets.length + snippets.length;
      if (terms.length > 0 && countHere === 0) continue;

      totalMatches += countHere;
      renderedSections += 1;

      const card = el('article', { className: 'card stack' }, el('h2', {}, sec.heading));

      // Bullet checklist
      if (bullets.length > 0) {
        card.appendChild(
          el(
            'ul',
            {
              style: {
                margin: '0',
                paddingLeft: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                fontSize: '0.9rem',
                lineHeight: '1.55',
              },
            },
            ...bullets.map((b) => makeRichNode('li', b))
          )
        );
      }

      // Responsive table with sticky first column
      if (rows.length > 0 && Array.isArray(sec.columns)) {
        const theadRow = el(
          'tr',
          {},
          ...sec.columns.map((col, colIdx) =>
            el(
              'th',
              {
                scope: 'col',
                className: colIdx === 0 ? 'table-sticky-col' : null,
              },
              col
            )
          )
        );

        const tbodyRows = rows.map((row) =>
          el(
            'tr',
            {},
            ...row.map((cell, colIdx) =>
              makeRichNode('td', cell, {
                className: colIdx === 0 ? 'table-sticky-col' : null,
              })
            )
          )
        );

        card.appendChild(
          el(
            'div',
            { className: 'table-wrap' },
            el('table', { className: 'data-table' }, el('thead', {}, theadRow), el('tbody', {}, ...tbodyRows))
          )
        );
      }

      // Copyable CLI / YAML / HCL snippets
      if (snippets.length > 0) {
        const snipStack = el('div', { className: 'stack' });
        for (const sn of snippets) {
          const copyBtn = el(
            'button',
            {
              className: 'btn btn-ghost btn-sm',
              type: 'button',
              style: { color: '#cbd5e1' },
              onClick: () => copyToClipboard(sn.code, copyBtn),
            },
            icon('copy', 14),
            'Copy'
          );
          snipStack.appendChild(
            el(
              'div',
              { className: 'code-block' },
              el('div', { className: 'code-header' }, el('span', {}, sn.label || 'Snippet'), copyBtn),
              el('pre', { className: 'code-pre' }, el('code', {}, sn.code))
            )
          );
        }
        card.appendChild(snipStack);
      }

      panel.appendChild(card);
    }

    if (terms.length === 0) {
      matchBadge.textContent = `${renderedSections} section${renderedSections === 1 ? '' : 's'}`;
    } else {
      matchBadge.textContent = `${totalMatches} match${totalMatches === 1 ? '' : 'es'}`;
    }

    if (renderedSections === 0) {
      panel.appendChild(
        el(
          'div',
          { className: 'state-panel' },
          el('div', { className: 'state-icon' }, icon('search', 20)),
          el('h2', {}, 'No matching cheat sheet entries'),
          el(
            'p',
            { className: 'view-subtitle' },
            `Nothing in "${tab.title}" matched "${filterQuery}".`
          ),
          el(
            'button',
            {
              className: 'btn btn-secondary btn-sm',
              type: 'button',
              onClick: () => {
                filterQuery = '';
                filterInput.value = '';
                renderPanel();
              },
            },
            'Clear Filter'
          )
        )
      );
    }

    panelHost.appendChild(panel);
  }

  renderPanel();
}

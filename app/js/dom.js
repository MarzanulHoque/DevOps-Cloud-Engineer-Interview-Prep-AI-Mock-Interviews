// Safe DOM helpers, inline SVG icon factory, clipboard & formatting utilities.
// Zero innerHTML usage for dynamic content.

const SVG_NS = 'http://www.w3.org/2000/svg';

const BOOLEAN_ATTRS = new Set([
  'disabled',
  'checked',
  'hidden',
  'open',
  'selected',
  'required',
  'readonly',
  'autofocus',
  'multiple',
  'novalidate',
]);

// Crisp 24x24 stroke-based icon geometry definitions (SVGElement tag + attrs)
const ICON_PATHS = {
  dashboard: [
    ['rect', { x: '3', y: '3', width: '7', height: '9', rx: '1.5' }],
    ['rect', { x: '14', y: '3', width: '7', height: '5', rx: '1.5' }],
    ['rect', { x: '14', y: '12', width: '7', height: '9', rx: '1.5' }],
    ['rect', { x: '3', y: '16', width: '7', height: '5', rx: '1.5' }],
  ],
  syllabus: [
    ['path', { d: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20' }],
    ['path', { d: 'M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z' }],
    ['path', { d: 'M8 7h8' }],
    ['path', { d: 'M8 11h6' }],
  ],
  flashcards: [
    ['rect', { x: '3', y: '6', width: '15', height: '13', rx: '2' }],
    ['path', { d: 'M7 6V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-1' }],
    ['path', { d: 'M7 12h7' }],
    ['path', { d: 'M7 15h4' }],
  ],
  mock: [
    ['path', { d: 'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z' }],
    ['path', { d: 'M19 10v2a7 7 0 0 1-14 0v-2' }],
    ['line', { x1: '12', y1: '19', x2: '12', y2: '22' }],
    ['line', { x1: '8', y1: '22', x2: '16', y2: '22' }],
  ],
  cheatsheets: [
    ['path', { d: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z' }],
    ['polyline', { points: '14 2 14 8 20 8' }],
    ['line', { x1: '8', y1: '13', x2: '16', y2: '13' }],
    ['line', { x1: '8', y1: '17', x2: '13', y2: '17' }],
  ],
  search: [
    ['circle', { cx: '11', cy: '11', r: '7' }],
    ['line', { x1: '20', y1: '20', x2: '16.1', y2: '16.1' }],
  ],
  sun: [
    ['circle', { cx: '12', cy: '12', r: '4' }],
    ['path', { d: 'M12 2v2' }],
    ['path', { d: 'M12 20v2' }],
    ['path', { d: 'm4.93 4.93 1.41 1.41' }],
    ['path', { d: 'm17.66 17.66 1.41 1.41' }],
    ['path', { d: 'M2 12h2' }],
    ['path', { d: 'M20 12h2' }],
    ['path', { d: 'm6.34 17.66-1.41 1.41' }],
    ['path', { d: 'm19.07 4.93-1.41 1.41' }],
  ],
  moon: [
    ['path', { d: 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z' }],
  ],
  system: [
    ['rect', { x: '2', y: '3', width: '20', height: '14', rx: '2' }],
    ['line', { x1: '8', y1: '21', x2: '16', y2: '21' }],
    ['line', { x1: '12', y1: '17', x2: '12', y2: '21' }],
  ],
  settings: [
    ['circle', { cx: '12', cy: '12', r: '3' }],
    ['path', { d: 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z' }],
  ],
  download: [
    ['path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' }],
    ['polyline', { points: '7 10 12 15 17 10' }],
    ['line', { x1: '12', y1: '15', x2: '12', y2: '3' }],
  ],
  upload: [
    ['path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' }],
    ['polyline', { points: '17 8 12 3 7 8' }],
    ['line', { x1: '12', y1: '3', x2: '12', y2: '15' }],
  ],
  trash: [
    ['polyline', { points: '3 6 5 6 21 6' }],
    ['path', { d: 'M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6' }],
    ['path', { d: 'M10 11v6' }],
    ['path', { d: 'M14 11v6' }],
    ['path', { d: 'M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2' }],
  ],
  check: [
    ['polyline', { points: '20 6 9 17 4 12' }],
  ],
  copy: [
    ['rect', { x: '9', y: '9', width: '13', height: '13', rx: '2' }],
    ['path', { d: 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' }],
  ],
  close: [
    ['line', { x1: '18', y1: '6', x2: '6', y2: '18' }],
    ['line', { x1: '6', y1: '6', x2: '18', y2: '18' }],
  ],
  menu: [
    ['line', { x1: '4', y1: '6', x2: '20', y2: '6' }],
    ['line', { x1: '4', y1: '12', x2: '20', y2: '12' }],
    ['line', { x1: '4', y1: '18', x2: '20', y2: '18' }],
  ],
  play: [
    ['polygon', { points: '6 4 20 12 6 20 6 4' }],
  ],
  pause: [
    ['rect', { x: '6', y: '4', width: '4', height: '16', rx: '1' }],
    ['rect', { x: '14', y: '4', width: '4', height: '16', rx: '1' }],
  ],
  reset: [
    ['path', { d: 'M3 12a9 9 0 1 0 3-6.7L3 8' }],
    ['polyline', { points: '3 3 3 8 8 8' }],
  ],
  chevronDown: [
    ['polyline', { points: '6 9 12 15 18 9' }],
  ],
  arrowRight: [
    ['line', { x1: '5', y1: '12', x2: '19', y2: '12' }],
    ['polyline', { points: '12 5 19 12 12 19' }],
  ],
  clock: [
    ['circle', { cx: '12', cy: '12', r: '9' }],
    ['polyline', { points: '12 7 12 12 15.5 14' }],
  ],
  sparkles: [
    ['path', { d: 'm12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z' }],
  ],
  filter: [
    ['polygon', { points: '22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3' }],
  ],
  shuffle: [
    ['polyline', { points: '16 3 21 3 21 8' }],
    ['line', { x1: '4', y1: '20', x2: '21', y2: '3' }],
    ['polyline', { points: '21 16 21 21 16 21' }],
    ['line', { x1: '15', y1: '15', x2: '21', y2: '21' }],
    ['line', { x1: '4', y1: '4', x2: '9', y2: '9' }],
  ],
  rotate: [
    ['path', { d: 'M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8' }],
    ['polyline', { points: '21 3 21 8 16 8' }],
  ],
};

function appendChildSafe(parent, child) {
  if (child === null || child === undefined || child === false) return;
  if (Array.isArray(child)) {
    for (const nested of child) {
      appendChildSafe(parent, nested);
    }
    return;
  }
  if (typeof Node !== 'undefined' && child instanceof Node) {
    parent.appendChild(child);
    return;
  }
  parent.appendChild(document.createTextNode(String(child)));
}

/**
 * Safely creates a DOM element with attributes and children (text via createTextNode).
 * @param {string} tag
 * @param {Record<string, any>} [attrs]
 * @param  {...any} children
 * @returns {HTMLElement}
 */
export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  let hasDeferredValue = false;
  let deferredValue;

  if (attrs && typeof attrs === 'object') {
    for (const [key, value] of Object.entries(attrs)) {
      if (value === null || value === undefined || value === false) {
        if (key.startsWith('aria-') && value === false) {
          node.setAttribute(key, 'false');
        }
        continue;
      }

      if (key === 'className' || key === 'class') {
        node.className = Array.isArray(value) ? value.filter(Boolean).join(' ') : String(value);
      } else if (key === 'dataset' && typeof value === 'object') {
        for (const [dKey, dVal] of Object.entries(value)) {
          if (dVal !== null && dVal !== undefined) {
            node.dataset[dKey] = String(dVal);
          }
        }
      } else if (key === 'style' && typeof value === 'object') {
        for (const [sKey, sVal] of Object.entries(value)) {
          if (sVal !== null && sVal !== undefined) {
            node.style.setProperty(
              sKey.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`),
              String(sVal)
            );
          }
        }
      } else if (key.startsWith('on')) {
        if (typeof value === 'function') {
          node.addEventListener(key.slice(2).toLowerCase(), value);
        }
      } else if (BOOLEAN_ATTRS.has(key)) {
        if (value) {
          node.setAttribute(key, '');
          if (key in node) node[key] = true;
        }
      } else if (key === 'htmlFor') {
        node.setAttribute('for', String(value));
      } else if (key === 'value' && ('value' in node)) {
        hasDeferredValue = true;
        deferredValue = String(value);
      } else if (key.startsWith('aria-')) {
        node.setAttribute(key, String(value));
      } else {
        node.setAttribute(key, String(value));
      }
    }
  }

  for (const child of children) {
    appendChildSafe(node, child);
  }

  if (hasDeferredValue) {
    node.value = deferredValue;
  }

  return node;
}

/**
 * Removes all child nodes from a container.
 * @param {Element} node
 */
export function clear(node) {
  if (!node) return;
  if (typeof node.replaceChildren === 'function') {
    node.replaceChildren();
    return;
  }
  while (node.firstChild) {
    node.removeChild(node.firstChild);
  }
}

/**
 * Creates a crisp inline SVG icon element.
 * @param {string} name
 * @param {number} [size=18]
 * @returns {SVGSVGElement}
 */
export function icon(name, size = 18) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('xmlns', SVG_NS);
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');

  const shapes = ICON_PATHS[name] || [['circle', { cx: '12', cy: '12', r: '3' }]];
  for (const [shapeTag, attrs] of shapes) {
    const shape = document.createElementNS(SVG_NS, shapeTag);
    for (const [k, v] of Object.entries(attrs)) {
      shape.setAttribute(k, v);
    }
    svg.appendChild(shape);
  }

  return svg;
}

const copyTimers = new WeakMap();

/**
 * Copies text to the clipboard with fallback and updates optional trigger button feedback.
 * @param {string} text
 * @param {HTMLElement | null} [triggerBtn]
 * @returns {Promise<boolean>}
 */
export async function copyToClipboard(text, triggerBtn = null) {
  const content = String(text ?? '');
  let copied = false;

  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(content);
      copied = true;
    }
  } catch {
    copied = false;
  }

  if (!copied && typeof document !== 'undefined') {
    const ta = document.createElement('textarea');
    ta.value = content;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    try {
      ta.select();
      copied = document.execCommand('copy');
    } catch {
      copied = false;
    } finally {
      ta.remove();
    }
  }

  if (triggerBtn) {
    const existing = copyTimers.get(triggerBtn);
    if (existing) {
      clearTimeout(existing.timerId);
    }
    const prevNodes = existing
      ? existing.prevNodes
      : Array.from(triggerBtn.childNodes).map((n) => n.cloneNode(true));
    const prevAria = existing ? existing.prevAria : triggerBtn.getAttribute('aria-label');

    clear(triggerBtn);
    triggerBtn.appendChild(icon(copied ? 'check' : 'close', 14));
    triggerBtn.appendChild(document.createTextNode(copied ? 'Copied' : 'Copy failed'));
    triggerBtn.setAttribute('aria-label', copied ? 'Copied to clipboard' : 'Failed to copy');
    triggerBtn.dataset.copied = copied ? 'true' : 'false';

    const timerId = setTimeout(() => {
      clear(triggerBtn);
      for (const n of prevNodes) {
        triggerBtn.appendChild(n.cloneNode(true));
      }
      if (prevAria === null) triggerBtn.removeAttribute('aria-label');
      else triggerBtn.setAttribute('aria-label', prevAria);
      delete triggerBtn.dataset.copied;
      copyTimers.delete(triggerBtn);
    }, 1800);

    copyTimers.set(triggerBtn, { timerId, prevNodes, prevAria });
  }

  return copied;
}

/**
 * Formats seconds as MM:SS (e.g. 0 -> "00:00", 125 -> "02:05").
 * @param {number} totalSec
 * @returns {string}
 */
export function formatDuration(totalSec) {
  const safe = Number.isFinite(totalSec) ? Math.max(0, Math.floor(totalSec)) : 0;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Returns true when an event target is an editable text field where shortcuts should be ignored.
 * @param {EventTarget | null} target
 * @returns {boolean}
 */
export function isTypingTarget(target) {
  if (!target || typeof target !== 'object') return false;
  const tag = typeof target.tagName === 'string' ? target.tagName.toUpperCase() : '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable === true) return true;
  if (typeof target.closest === 'function' && target.closest('[contenteditable="true"]')) {
    return true;
  }
  return false;
}

/**
 * Safely renders inline `code`, **bold**, and *italic* tokens using DOM nodes (zero innerHTML).
 * Recurses inside bold/italic spans so nested inline code like **`DROP TABLE`** renders cleanly.
 * @param {HTMLElement} parent
 * @param {string} text
 * @param {string} [codeClass]
 */
export function appendInlineFormatted(parent, text, codeClass = 'code-inline') {
  const s = String(text ?? '');
  const tokenRe = /`([^`]+)`|\*\*([^*]+)\*\*|\*([^*\s\n][^*\n]*)\*/g;
  let last = 0;
  let match;
  while ((match = tokenRe.exec(s)) !== null) {
    if (match.index > last) {
      parent.appendChild(document.createTextNode(s.slice(last, match.index)));
    }
    if (match[1] !== undefined) {
      parent.appendChild(el('code', codeClass ? { className: codeClass } : {}, match[1]));
    } else if (match[2] !== undefined) {
      const strong = el('strong', {});
      appendInlineFormatted(strong, match[2], codeClass);
      parent.appendChild(strong);
    } else if (match[3] !== undefined) {
      const em = el('em', {});
      appendInlineFormatted(em, match[3], codeClass);
      parent.appendChild(em);
    }
    last = tokenRe.lastIndex;
  }
  if (last < s.length) {
    parent.appendChild(document.createTextNode(s.slice(last)));
  }
}

// Pure ES module state store + SM-2 spaced-repetition scheduler.
// Works in both browser (localStorage) and Node.js (injectable/in-memory storage).

export const STORAGE_KEY = 'devops-interview-prep.v1';

const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * MINUTE_MS;
const MIN_EASE = 1.3;
const DEFAULT_EASE = 2.5;
const MASTERED_INTERVAL_DAYS = 21;
const VALID_THEMES = new Set(['system', 'light', 'dark']);

function round4(n) {
  return Math.round(n * 10000) / 10000;
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function createDefaultState() {
  return {
    version: 1,
    completedItems: {},
    cards: {},
    mockAttempts: {},
    prefs: {
      theme: 'system',
      hideMeta: true,
    },
  };
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function createMemoryStorage() {
  const map = new Map();
  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, val) {
      map.set(key, String(val));
    },
    removeItem(key) {
      map.delete(key);
    },
  };
}

function getDefaultStorage() {
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      const probe = '__devops_prep_probe__';
      globalThis.localStorage.setItem(probe, '1');
      globalThis.localStorage.removeItem(probe);
      return globalThis.localStorage;
    }
  } catch {
    // Fall back to in-memory storage if localStorage is unavailable or blocked.
  }
  return createMemoryStorage();
}

function validateCardEntry(cardId, entry) {
  if (!isPlainObject(entry)) {
    return `cards["${cardId}"] must be an object.`;
  }
  if (typeof entry.interval !== 'number' || !Number.isFinite(entry.interval) || entry.interval < 0) {
    return `cards["${cardId}"].interval must be a non-negative finite number.`;
  }
  if (typeof entry.ease !== 'number' || !Number.isFinite(entry.ease) || entry.ease < MIN_EASE) {
    return `cards["${cardId}"].ease must be a finite number >= ${MIN_EASE}.`;
  }
  if (!Number.isInteger(entry.reps) || entry.reps < 0) {
    return `cards["${cardId}"].reps must be a non-negative integer.`;
  }
  if (!Number.isInteger(entry.lapses) || entry.lapses < 0) {
    return `cards["${cardId}"].lapses must be a non-negative integer.`;
  }
  if (typeof entry.dueAt !== 'number' || !Number.isFinite(entry.dueAt)) {
    return `cards["${cardId}"].dueAt must be a finite timestamp.`;
  }
  if (
    entry.lastReviewedAt !== null &&
    (typeof entry.lastReviewedAt !== 'number' || !Number.isFinite(entry.lastReviewedAt))
  ) {
    return `cards["${cardId}"].lastReviewedAt must be a finite timestamp or null.`;
  }
  return null;
}

function validateAttemptEntry(roundId, index, entry) {
  const label = `mockAttempts["${roundId}"][${index}]`;
  if (!isPlainObject(entry)) {
    return `${label} must be an object.`;
  }
  if (typeof entry.timestamp !== 'number' || !Number.isFinite(entry.timestamp)) {
    return `${label}.timestamp must be a finite number.`;
  }
  if (
    !Array.isArray(entry.checkedRubric) ||
    entry.checkedRubric.some((n) => !Number.isInteger(n) || n < 0)
  ) {
    return `${label}.checkedRubric must be an array of non-negative integers.`;
  }
  if (!Number.isInteger(entry.totalRubric) || entry.totalRubric < 0) {
    return `${label}.totalRubric must be a non-negative integer.`;
  }
  if (entry.totalRubric > 0 && entry.checkedRubric.some((n) => n >= entry.totalRubric)) {
    return `${label}.checkedRubric indices must be < totalRubric (${entry.totalRubric}).`;
  }
  if (!Number.isInteger(entry.rating) || entry.rating < 0 || entry.rating > 5) {
    return `${label}.rating must be an integer between 0 and 5.`;
  }
  if (typeof entry.notes !== 'string') {
    return `${label}.notes must be a string.`;
  }
  if (typeof entry.elapsedSec !== 'number' || !Number.isFinite(entry.elapsedSec) || entry.elapsedSec < 0) {
    return `${label}.elapsedSec must be a non-negative finite number.`;
  }
  return null;
}

function validateStateSchema(data) {
  if (!isPlainObject(data)) {
    return 'Backup root must be a JSON object.';
  }
  if (data.version !== 1) {
    return `Unsupported backup version: ${String(data.version)} (expected 1).`;
  }
  if (!isPlainObject(data.completedItems)) {
    return 'Backup field "completedItems" must be an object.';
  }
  for (const [id, val] of Object.entries(data.completedItems)) {
    if (typeof val !== 'boolean') {
      return `completedItems["${id}"] must be a boolean.`;
    }
  }

  if (!isPlainObject(data.cards)) {
    return 'Backup field "cards" must be an object.';
  }
  for (const [cardId, entry] of Object.entries(data.cards)) {
    const err = validateCardEntry(cardId, entry);
    if (err) return err;
  }

  if (!isPlainObject(data.mockAttempts)) {
    return 'Backup field "mockAttempts" must be an object.';
  }
  for (const [roundId, list] of Object.entries(data.mockAttempts)) {
    if (!Array.isArray(list)) {
      return `mockAttempts["${roundId}"] must be an array.`;
    }
    for (let i = 0; i < list.length; i += 1) {
      const err = validateAttemptEntry(roundId, i, list[i]);
      if (err) return err;
    }
  }

  if (!isPlainObject(data.prefs)) {
    return 'Backup field "prefs" must be an object.';
  }
  if (!VALID_THEMES.has(data.prefs.theme)) {
    return `prefs.theme must be one of "system", "light", "dark".`;
  }
  if (typeof data.prefs.hideMeta !== 'boolean') {
    return 'prefs.hideMeta must be a boolean.';
  }

  return null;
}

function sanitizeState(data) {
  const completedItems = {};
  for (const [id, val] of Object.entries(data.completedItems)) {
    if (val === true) completedItems[id] = true;
  }

  const cards = {};
  for (const [cardId, entry] of Object.entries(data.cards)) {
    cards[cardId] = {
      interval: entry.interval,
      ease: Math.max(MIN_EASE, entry.ease),
      reps: entry.reps,
      lapses: entry.lapses,
      dueAt: entry.dueAt,
      lastReviewedAt: entry.lastReviewedAt,
    };
  }

  const mockAttempts = {};
  for (const [roundId, list] of Object.entries(data.mockAttempts)) {
    mockAttempts[roundId] = list.map((a) => ({
      timestamp: a.timestamp,
      checkedRubric: Array.from(new Set(a.checkedRubric)).sort((x, y) => x - y),
      totalRubric: a.totalRubric,
      rating: a.rating,
      notes: a.notes,
      elapsedSec: Math.round(a.elapsedSec),
    }));
  }

  return {
    version: 1,
    completedItems,
    cards,
    mockAttempts,
    prefs: {
      theme: data.prefs.theme,
      hideMeta: data.prefs.hideMeta,
    },
  };
}

function computeSm2(prevCard, quality, now) {
  const q = Math.max(0, Math.min(5, Math.round(Number(quality) || 0)));
  const prev = prevCard || {
    interval: 0,
    ease: DEFAULT_EASE,
    reps: 0,
    lapses: 0,
    dueAt: 0,
    lastReviewedAt: null,
  };

  // Standard SM-2 ease adjustment with 1.3 floor
  const easeDelta = 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02);
  const ease = Math.max(MIN_EASE, round4(prev.ease + easeDelta));

  if (q < 3) {
    // Again: learning step of 10 minutes, reset reps, record lapse
    return {
      interval: 0,
      ease,
      reps: 0,
      lapses: prev.lapses + 1,
      dueAt: now + 10 * MINUTE_MS,
    };
  }

  let interval;
  if (q === 3) {
    // Hard
    interval = prev.reps === 0 ? 1 : Math.max(1, Math.round(Math.max(1, prev.interval) * 1.2));
  } else if (q === 4) {
    // Good
    if (prev.reps === 0) interval = 1;
    else if (prev.reps === 1) interval = 6;
    else interval = Math.max(1, Math.round(Math.max(1, prev.interval) * ease));
  } else {
    // Easy (q === 5)
    if (prev.reps === 0) interval = 4;
    else if (prev.reps === 1) interval = 10;
    else interval = Math.max(1, Math.round(Math.max(1, prev.interval) * ease * 1.3));
  }

  return {
    interval,
    ease,
    reps: prev.reps + 1,
    lapses: prev.lapses,
    dueAt: now + interval * DAY_MS,
  };
}

export function createStore(storageAdapter = getDefaultStorage()) {
  const storage = storageAdapter || createMemoryStorage();
  const listeners = new Set();

  function loadInitial() {
    try {
      const raw = storage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      if (validateStateSchema(parsed) === null) {
        return sanitizeState(parsed);
      }
    } catch {
      // Ignore corrupt persisted state and start fresh.
    }
    return createDefaultState();
  }

  let state = loadInitial();

  function persist() {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors so UI remains responsive.
    }
  }

  function notify() {
    const snapshot = clone(state);
    for (const fn of listeners) {
      try {
        fn(snapshot);
      } catch (err) {
        console.error('Store subscriber threw an error:', err);
      }
    }
  }

  function getState() {
    return clone(state);
  }

  function subscribe(fn) {
    if (typeof fn !== 'function') {
      throw new TypeError('subscribe listener must be a function');
    }
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  }

  function toggleCompleted(itemId) {
    if (!itemId || typeof itemId !== 'string') return false;
    const nextDone = !state.completedItems[itemId];
    if (nextDone) {
      state.completedItems[itemId] = true;
    } else {
      delete state.completedItems[itemId];
    }
    persist();
    notify();
    return nextDone;
  }

  function setItemsCompleted(itemIds, done) {
    if (!Array.isArray(itemIds)) return;
    const markDone = Boolean(done);
    let changed = false;
    for (const itemId of itemIds) {
      if (!itemId || typeof itemId !== 'string') continue;
      if (markDone && !state.completedItems[itemId]) {
        state.completedItems[itemId] = true;
        changed = true;
      } else if (!markDone && state.completedItems[itemId]) {
        delete state.completedItems[itemId];
        changed = true;
      }
    }
    if (changed) {
      persist();
      notify();
    }
  }

  function isCompleted(itemId) {
    return Boolean(state.completedItems[itemId]);
  }

  function previewCardReview(cardId, quality, now = Date.now()) {
    return computeSm2(state.cards[cardId], quality, now);
  }

  function reviewCard(cardId, quality, now = Date.now()) {
    if (!cardId || typeof cardId !== 'string') {
      throw new TypeError('cardId must be a non-empty string');
    }
    const next = computeSm2(state.cards[cardId], quality, now);
    state.cards[cardId] = {
      ...next,
      lastReviewedAt: now,
    };
    persist();
    notify();
    return { ...state.cards[cardId] };
  }

  function getCardStatus(cardId, now = Date.now()) {
    const entry = state.cards[cardId];
    if (!entry || entry.lastReviewedAt === null || entry.lastReviewedAt === undefined) {
      return 'new';
    }
    if (entry.dueAt <= now) {
      return 'due';
    }
    if (entry.interval >= MASTERED_INTERVAL_DAYS) {
      return 'mastered';
    }
    return 'learning';
  }

  /**
   * Returns cards whose status is 'due' (previously reviewed and dueAt <= now).
   * Accepts an array of card objects ({ id }) or string card IDs.
   */
  function getDueCards(cards, now = Date.now()) {
    if (!Array.isArray(cards)) return [];
    return cards.filter((card) => {
      const id = typeof card === 'string' ? card : card?.id;
      return id ? getCardStatus(id, now) === 'due' : false;
    });
  }

  function saveMockAttempt(roundId, attempt) {
    if (!roundId || typeof roundId !== 'string') {
      throw new TypeError('roundId must be a non-empty string');
    }
    if (!isPlainObject(attempt)) {
      throw new TypeError('attempt must be an object');
    }

    const checkedRubric = Array.isArray(attempt.checkedRubric)
      ? Array.from(
          new Set(
            attempt.checkedRubric.filter((n) => Number.isInteger(n) && n >= 0)
          )
        ).sort((a, b) => a - b)
      : [];

    const totalRubric =
      Number.isInteger(attempt.totalRubric) && attempt.totalRubric >= 0
        ? attempt.totalRubric
        : checkedRubric.length;

    const rawRating = Number(attempt.rating);
    const rating = Number.isFinite(rawRating)
      ? Math.max(0, Math.min(5, Math.round(rawRating)))
      : 0;

    const rawElapsed = Number(attempt.elapsedSec);
    const elapsedSec = Number.isFinite(rawElapsed) ? Math.max(0, Math.round(rawElapsed)) : 0;

    const record = {
      timestamp:
        typeof attempt.timestamp === 'number' && Number.isFinite(attempt.timestamp)
          ? attempt.timestamp
          : Date.now(),
      checkedRubric,
      totalRubric,
      rating,
      notes: typeof attempt.notes === 'string' ? attempt.notes : '',
      elapsedSec,
    };

    if (!state.mockAttempts[roundId]) {
      state.mockAttempts[roundId] = [];
    }
    state.mockAttempts[roundId].push(record);
    persist();
    notify();
    return { ...record, checkedRubric: [...record.checkedRubric] };
  }

  function getMockAttempts(roundId) {
    const list = state.mockAttempts[roundId];
    if (!Array.isArray(list)) return [];
    return list.map((a) => ({
      ...a,
      checkedRubric: [...a.checkedRubric],
    }));
  }

  function setTheme(mode) {
    if (!VALID_THEMES.has(mode)) {
      throw new TypeError(`Invalid theme "${mode}". Expected "system", "light", or "dark".`);
    }
    if (state.prefs.theme === mode) return;
    state.prefs.theme = mode;
    persist();
    notify();
  }

  function setHideMeta(hide) {
    const value = Boolean(hide);
    if (state.prefs.hideMeta === value) return;
    state.prefs.hideMeta = value;
    persist();
    notify();
  }

  function exportState() {
    return JSON.stringify(state, null, 2);
  }

  function importState(rawJson) {
    if (typeof rawJson !== 'string' || rawJson.trim().length === 0) {
      return { ok: false, error: 'Backup file is empty or not valid JSON text.' };
    }

    let parsed;
    try {
      parsed = JSON.parse(rawJson);
    } catch (err) {
      return { ok: false, error: `Invalid JSON: ${err.message}` };
    }

    const validationError = validateStateSchema(parsed);
    if (validationError) {
      return { ok: false, error: validationError };
    }

    state = sanitizeState(parsed);
    persist();
    notify();
    return { ok: true };
  }

  function resetState() {
    state = createDefaultState();
    try {
      storage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage error and persist empty state.
    }
    persist();
    notify();
  }

  return {
    getState,
    subscribe,
    toggleCompleted,
    setItemsCompleted,
    isCompleted,
    previewCardReview,
    reviewCard,
    getCardStatus,
    getDueCards,
    saveMockAttempt,
    getMockAttempts,
    setTheme,
    setHideMeta,
    exportState,
    importState,
    resetState,
  };
}

export const store = createStore();

export const getState = () => store.getState();
export const subscribe = (fn) => store.subscribe(fn);
export const toggleCompleted = (itemId) => store.toggleCompleted(itemId);
export const setItemsCompleted = (itemIds, done) => store.setItemsCompleted(itemIds, done);
export const isCompleted = (itemId) => store.isCompleted(itemId);
export const previewCardReview = (cardId, quality, now) => store.previewCardReview(cardId, quality, now);
export const reviewCard = (cardId, quality, now) => store.reviewCard(cardId, quality, now);
export const getCardStatus = (cardId, now) => store.getCardStatus(cardId, now);
export const getDueCards = (cards, now) => store.getDueCards(cards, now);
export const saveMockAttempt = (roundId, attempt) => store.saveMockAttempt(roundId, attempt);
export const getMockAttempts = (roundId) => store.getMockAttempts(roundId);
export const setTheme = (mode) => store.setTheme(mode);
export const setHideMeta = (hide) => store.setHideMeta(hide);
export const exportState = () => store.exportState();
export const importState = (rawJson) => store.importState(rawJson);
export const resetState = () => store.resetState();

export default store;

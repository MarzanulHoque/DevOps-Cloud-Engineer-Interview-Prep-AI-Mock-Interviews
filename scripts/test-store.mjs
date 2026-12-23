import assert from 'node:assert/strict';
import { createStore, createMemoryStorage, STORAGE_KEY } from '../app/js/store.js';

const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * MINUTE_MS;
const NOW = Date.UTC(2026, 11, 23, 12, 0, 0);

let passed = 0;

function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    console.error(`  FAIL  ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

test('default state schema and initial persistence isolation', () => {
  const mem = createMemoryStorage();
  const s = createStore(mem);
  const st = s.getState();

  assert.equal(st.version, 1);
  assert.deepEqual(st.completedItems, {});
  assert.deepEqual(st.cards, {});
  assert.deepEqual(st.mockAttempts, {});
  assert.deepEqual(st.prefs, { theme: 'system', hideMeta: true });

  // Mutating returned snapshot must not mutate internal store state
  st.completedItems['hack'] = true;
  assert.equal(s.isCompleted('hack'), false);
});

test('toggleCompleted and setItemsCompleted update state and persist', () => {
  const mem = createMemoryStorage();
  const s = createStore(mem);
  let notifications = 0;
  const unsub = s.subscribe(() => { notifications += 1; });

  assert.equal(s.toggleCompleted('s02-l02'), true);
  assert.equal(s.isCompleted('s02-l02'), true);
  assert.equal(notifications, 1);

  assert.equal(s.toggleCompleted('s02-l02'), false);
  assert.equal(s.isCompleted('s02-l02'), false);
  assert.equal(notifications, 2);

  s.setItemsCompleted(['s03-l01', 's03-l02', 's03-l03'], true);
  assert.equal(s.isCompleted('s03-l01'), true);
  assert.equal(s.isCompleted('s03-l03'), true);
  assert.equal(notifications, 3);

  // Re-marking already done items should not emit redundant notifications
  s.setItemsCompleted(['s03-l01', 's03-l02'], true);
  assert.equal(notifications, 3);

  s.setItemsCompleted(['s03-l02'], false);
  assert.equal(s.isCompleted('s03-l02'), false);

  // Confirm persisted in storage adapter
  const raw = JSON.parse(mem.getItem(STORAGE_KEY));
  assert.equal(raw.completedItems['s03-l01'], true);
  assert.equal(raw.completedItems['s03-l02'], undefined);

  unsub();
  s.toggleCompleted('s03-l02');
  assert.equal(notifications, 4); // unsubscribed listener not called again
});

test('SM-2 scheduling: Again resets reps & increments lapses with 10m step', () => {
  const s = createStore(createMemoryStorage());

  // Build up reps first
  const r1 = s.reviewCard('c1', 4, NOW); // Good: 1d
  assert.equal(r1.reps, 1);
  assert.equal(r1.interval, 1);
  assert.equal(r1.dueAt, NOW + 1 * DAY_MS);

  const r2 = s.reviewCard('c1', 4, NOW + DAY_MS); // Good: 6d
  assert.equal(r2.reps, 2);
  assert.equal(r2.interval, 6);
  assert.equal(r2.dueAt, NOW + 7 * DAY_MS);

  // Again resets reps, increments lapses, sets 10-minute learning step
  const failAt = NOW + 7 * DAY_MS;
  const r3 = s.reviewCard('c1', 0, failAt);
  assert.equal(r3.reps, 0);
  assert.equal(r3.lapses, 1);
  assert.equal(r3.interval, 0);
  assert.equal(r3.dueAt, failAt + 10 * MINUTE_MS);
  assert.ok(r3.ease >= 1.3);
});

test('SM-2 scheduling: Hard / Good / Easy intervals grow and ease floor >= 1.3', () => {
  const s = createStore(createMemoryStorage());

  // Easy path
  const e1 = s.previewCardReview('easy-card', 5, NOW);
  assert.equal(e1.interval, 4);
  assert.equal(e1.reps, 1);
  s.reviewCard('easy-card', 5, NOW);

  const e2 = s.reviewCard('easy-card', 5, NOW + 4 * DAY_MS);
  assert.equal(e2.interval, 10);
  assert.equal(e2.reps, 2);

  const e3 = s.reviewCard('easy-card', 5, NOW + 14 * DAY_MS);
  assert.ok(e3.interval > 10, `Expected interval > 10, got ${e3.interval}`);

  // Hard path from new card
  const h1 = s.reviewCard('hard-card', 3, NOW);
  assert.equal(h1.interval, 1);
  assert.ok(h1.ease < 2.5);

  const h2 = s.reviewCard('hard-card', 3, NOW + DAY_MS);
  assert.ok(h2.interval >= 1);

  // Repeated Again never drops ease below 1.3
  let last = null;
  for (let i = 0; i < 10; i += 1) {
    last = s.reviewCard('floor-card', 0, NOW + i * MINUTE_MS);
    assert.ok(last.ease >= 1.3, `Ease dropped below 1.3: ${last.ease}`);
  }
  assert.equal(last.ease, 1.3);
  assert.equal(last.lapses, 10);
});

test('getCardStatus transitions and getDueCards filtering', () => {
  const s = createStore(createMemoryStorage());
  const cards = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];

  assert.equal(s.getCardStatus('a', NOW), 'new');
  assert.deepEqual(s.getDueCards(cards, NOW), []);

  // Review 'a' with Good (1d -> learning)
  s.reviewCard('a', 4, NOW);
  assert.equal(s.getCardStatus('a', NOW + 1000), 'learning');
  assert.equal(s.getCardStatus('a', NOW + DAY_MS), 'due');
  assert.deepEqual(s.getDueCards(cards, NOW + DAY_MS).map((c) => c.id), ['a']);

  // Push 'a' to >= 21 day interval -> mastered
  s.reviewCard('a', 4, NOW + DAY_MS); // 6d
  s.reviewCard('a', 5, NOW + 7 * DAY_MS); // Math.round(6 * 2.6 * 1.3) = 20d
  const next = s.reviewCard('a', 5, NOW + 27 * DAY_MS); // well above 21d
  assert.ok(next.interval >= 21);
  assert.equal(s.getCardStatus('a', NOW + 28 * DAY_MS), 'mastered');
  assert.equal(s.getCardStatus('a', next.dueAt + 1), 'due');
});

test('saveMockAttempt persists validated records and returns cloned history', () => {
  const s = createStore(createMemoryStorage());

  const saved = s.saveMockAttempt('s14-rp01', {
    timestamp: NOW,
    checkedRubric: [2, 0, 2, -1],
    totalRubric: 5,
    rating: 4,
    notes: 'Explained layered caching and multi-stage builds.',
    elapsedSec: 312.7,
  });

  assert.deepEqual(saved.checkedRubric, [0, 2]);
  assert.equal(saved.elapsedSec, 313);
  assert.equal(saved.rating, 4);

  const history = s.getMockAttempts('s14-rp01');
  assert.equal(history.length, 1);
  assert.equal(history[0].notes, 'Explained layered caching and multi-stage builds.');

  // Mutating returned array does not mutate store
  history[0].notes = 'tampered';
  assert.equal(s.getMockAttempts('s14-rp01')[0].notes, 'Explained layered caching and multi-stage builds.');
});

test('exportState / importState round-trip preserves full state', () => {
  const s1 = createStore(createMemoryStorage());
  s1.toggleCompleted('s02-l02');
  s1.reviewCard('fc-docker-1', 5, NOW);
  s1.saveMockAttempt('s14-rp01', {
    timestamp: NOW,
    checkedRubric: [0, 1, 3],
    totalRubric: 4,
    rating: 5,
    notes: 'Strong answer',
    elapsedSec: 400,
  });
  s1.setTheme('dark');
  s1.setHideMeta(false);

  const exported = s1.exportState();

  const s2 = createStore(createMemoryStorage());
  const res = s2.importState(exported);
  assert.deepEqual(res, { ok: true });
  assert.deepEqual(s2.getState(), s1.getState());
});

test('importState rejects malformed or incompatible backups without wiping existing state', () => {
  const s = createStore(createMemoryStorage());
  s.toggleCompleted('keep-me');
  s.reviewCard('keep-card', 4, NOW);
  s.setTheme('light');
  const snapshotBefore = s.getState();

  const invalidInputs = [
    '',
    'not valid json {',
    '[]',
    'null',
    JSON.stringify({ version: 2, completedItems: {}, cards: {}, mockAttempts: {}, prefs: { theme: 'dark', hideMeta: true } }),
    JSON.stringify({ version: 1, completedItems: 'bad', cards: {}, mockAttempts: {}, prefs: { theme: 'dark', hideMeta: true } }),
    JSON.stringify({ version: 1, completedItems: { a: 'yes' }, cards: {}, mockAttempts: {}, prefs: { theme: 'dark', hideMeta: true } }),
    JSON.stringify({ version: 1, completedItems: {}, cards: { x: { interval: 1, ease: 1.0, reps: 1, lapses: 0, dueAt: NOW, lastReviewedAt: NOW } }, mockAttempts: {}, prefs: { theme: 'dark', hideMeta: true } }),
    JSON.stringify({ version: 1, completedItems: {}, cards: {}, mockAttempts: { r1: 'oops' }, prefs: { theme: 'dark', hideMeta: true } }),
    JSON.stringify({ version: 1, completedItems: {}, cards: {}, mockAttempts: { r1: [{ timestamp: NOW, checkedRubric: [0], totalRubric: 2, rating: 9, notes: '', elapsedSec: 10 }] }, prefs: { theme: 'dark', hideMeta: true } }),
    JSON.stringify({ version: 1, completedItems: {}, cards: {}, mockAttempts: { r1: [{ timestamp: NOW, checkedRubric: [0], totalRubric: 2, rating: 3.5, notes: '', elapsedSec: 10 }] }, prefs: { theme: 'dark', hideMeta: true } }),
    JSON.stringify({ version: 1, completedItems: {}, cards: {}, mockAttempts: { r1: [{ timestamp: NOW, checkedRubric: [2], totalRubric: 2, rating: 3, notes: '', elapsedSec: 10 }] }, prefs: { theme: 'dark', hideMeta: true } }),
    JSON.stringify({ version: 1, completedItems: {}, cards: {}, mockAttempts: {}, prefs: { theme: 'neon', hideMeta: true } }),
    JSON.stringify({ version: 1, completedItems: {}, cards: {}, mockAttempts: {}, prefs: { theme: 'dark', hideMeta: 'nope' } }),
  ];

  for (const bad of invalidInputs) {
    const res = s.importState(bad);
    assert.equal(res.ok, false, `Expected failure for input: ${bad.slice(0, 60)}`);
    assert.ok(typeof res.error === 'string' && res.error.length > 0);
    assert.deepEqual(s.getState(), snapshotBefore);
  }
});

test('resetState clears progress and prefs cleanly', () => {
  const mem = createMemoryStorage();
  const s = createStore(mem);
  s.toggleCompleted('s02-l02');
  s.reviewCard('c1', 5, NOW);
  s.setTheme('dark');
  s.resetState();

  assert.deepEqual(s.getState(), {
    version: 1,
    completedItems: {},
    cards: {},
    mockAttempts: {},
    prefs: { theme: 'system', hideMeta: true },
  });
});

test('throwing subscriber does not prevent other subscribers from running', () => {
  const s = createStore(createMemoryStorage());
  let called = 0;
  const origError = console.error;
  console.error = () => {};
  try {
    s.subscribe(() => { throw new Error('boom'); });
    s.subscribe(() => { called += 1; });
    s.toggleCompleted('s01-l01');
  } finally {
    console.error = origError;
  }
  assert.equal(called, 1);
  assert.equal(s.isCompleted('s01-l01'), true);
});

if (process.exitCode && process.exitCode !== 0) {
  console.error('\nStore tests FAILED.');
  process.exit(1);
}
console.log(`\nStore tests PASSED (${passed} test cases).`);

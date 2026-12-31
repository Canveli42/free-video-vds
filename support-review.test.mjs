import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { createSupportStore } from './lib/support-store.mjs';

const day = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit',
}).format(new Date());
const contact = { reason: 'contact', message: 'Test message', day, rateKey: 'sender' };
const report = {
  ...contact, reason: 'permission', profile: { id: 'test-card', name: 'Display name' },
};
function database(t) {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  return db;
}
function assertRedacted(db, id) {
  const row = db.prepare('SELECT * FROM support_messages WHERE id=?').get(id);
  assert.deepEqual({ ...row }, {
    id, reviewed: 1, message: '', reason: '', profile_id: null, profile_name: null,
    created_at: 0, rate_key: '', day: '',
  });
}

test('support keeps a stable profile reference and removes all case data on review', t => {
  const db = database(t), store = createSupportStore(db);
  assert.equal(store.submit(report), 201);
  const [item] = store.inbox();
  assert.equal(item.profileId, report.profile.id);
  assert.equal(item.profileName, report.profile.name);
  assert.equal(item.message, report.message);
  assert.equal(item.reason, report.reason);
  assert.equal('rateKey' in item, false);
  assert.equal('rate_key' in item, false);
  assert.equal(db.prepare('SELECT rate_key FROM support_messages').get().rate_key, '');
  for (const badId of [0, -1, 1.5, '1', null, 22]) assert.equal(store.markReviewed(badId), false);
  assert.equal(store.pending(), 1);
  assert.equal(store.markReviewed(item.id), true);
  assertRedacted(db, item.id);
  assert.equal(store.markReviewed(item.id), false);
  assert.deepEqual(store.page(), { messages: [], total: 0, nextBefore: null });
  assert.equal(store.submit(contact), 201);
  assert.ok(store.inbox()[0].id > item.id);
});

test('reviewed messages count towards the daily limit until day rollover', t => {
  const db = database(t), store = createSupportStore(db);
  for (let i = 1; i <= 8; i++) {
    assert.equal(store.submit(contact), 201);
    assert.equal(store.markReviewed(i), true);
  }
  assert.equal(store.submit(contact), 429);
  assert.equal(store.submit({ ...contact, rateKey: 'another' }), 201);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM support_messages').get().n, 9);
  const tomorrow = new Date(Date.parse(day + 'T12:00:00Z') + 86400000).toISOString().slice(0, 10);
  assert.equal(store.expire(tomorrow), 2);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM support_daily_limits').get().n, 0);
  assert.equal(store.submit({ ...contact, day: tomorrow }), 201);
  assert.equal(store.pending(), 2);
});

test('legacy setup redacts old reviews once, retains open messages and only today’s combined quota', t => {
  const db = database(t);
  db.exec(`CREATE TABLE support_messages (
    id INTEGER PRIMARY KEY, profile_id TEXT, profile_name TEXT, reason TEXT NOT NULL,
    message TEXT NOT NULL, created_at INTEGER NOT NULL, day TEXT NOT NULL,
    rate_key TEXT NOT NULL, reviewed INTEGER NOT NULL DEFAULT 0
  );
  CREATE INDEX support_messages_rate ON support_messages(day, rate_key);`);
  const add = db.prepare(`INSERT INTO support_messages VALUES (?, 'test-card', 'Display name',
    'permission', 'Legacy test', 100, ?, 'sender', ?)`);
  add.run(1, '2000-01-01', 1);
  add.run(2, day, 1);
  add.run(3, day, 0);
  add.run(4, '2000-01-01', 0);
  createSupportStore(db);
  const store = createSupportStore(db);
  assertRedacted(db, 1);
  assertRedacted(db, 2);
  assert.equal(store.pending(), 2);
  assert.deepEqual(store.inbox().map(row => [row.id, row.message, row.profileId]),
    [[4, 'Legacy test', 'test-card'], [3, 'Legacy test', 'test-card']]);
  assert.equal(db.prepare("SELECT COUNT(*) n FROM support_messages WHERE rate_key <> '' OR day <> ''").get().n, 0);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM support_daily_limits').get().n, 1);
  assert.equal(db.prepare('SELECT used FROM support_daily_limits').get().used, 2);
  for (let i = 0; i < 6; i++) assert.equal(store.submit(contact), 201);
  assert.equal(store.submit(contact), 429);
});

test('inbox keyset pagination stays stable across new submissions and reviews', t => {
  const store = createSupportStore(database(t));
  for (let i = 0; i < 102; i++) assert.equal(store.submit({ ...contact, rateKey: 'key-' + i }), 201);
  const first = store.page();
  assert.equal(first.total, 102);
  assert.equal(first.messages.length, 50);
  assert.equal(first.nextBefore, 53);
  assert.equal(store.submit(contact), 201);
  assert.equal(store.markReviewed(first.nextBefore), true);
  const second = store.page(first.nextBefore);
  const last = store.page(second.nextBefore);
  assert.equal(second.total, 102);
  assert.equal(last.nextBefore, null);
  assert.deepEqual([...first.messages, ...second.messages, ...last.messages].map(row => row.id),
    Array.from({ length: 102 }, (_, i) => 102 - i));
  assert.equal(store.page().messages[0].id, 103);
});

test('validation and failed inserts never charge a sender', t => {
  const db = database(t), store = createSupportStore(db);
  for (const invalid of [ { message: '' }, { message: ' '.repeat(45) }, { message: 'x'.repeat(1001) },
    { reason: 'permission' }, { profile: report.profile }, { message: 1 } ]) {
    assert.equal(store.submit({ ...contact, ...invalid }), 400);
  }
  db.exec("CREATE TRIGGER reject_message BEFORE INSERT ON support_messages BEGIN SELECT RAISE(ABORT, 'test failure'); END;");
  assert.throws(() => store.submit(contact), /test failure/);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM support_daily_limits').get().n, 0);
  assert.equal(store.pending(), 0);
  db.exec('DROP TRIGGER reject_message');
  assert.equal(store.submit({ ...report, message: '' }), 201);
});

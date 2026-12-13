import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {
  setupMessenger, recordMessengerEntry, recordMessengerClick, compactMessenger, messengerDays
} from './messenger.mjs';

function database(t) {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  setupMessenger(db);
  return db;
}

const day = '2026-12-13';

test('entries and clickers are distinct per browser/day and retain the first country', t => {
  const db = database(t);
  recordMessengerEntry(db, day, 'a', 'pk');
  recordMessengerEntry(db, day, 'a', 'TR');
  recordMessengerEntry(db, day, 'b', 'PK');
  recordMessengerEntry(db, day, 'c', 'TR');
  recordMessengerClick(db, day, 'a');
  recordMessengerClick(db, day, 'a');
  recordMessengerClick(db, day, 'c');
  recordMessengerClick(db, day, 'not-attributed');
  recordMessengerClick(db, day, undefined);
  setupMessenger(db);
  assert.deepEqual(messengerDays(db,day,day), [{
    day, visitors:3, entries:4, clickers:2, clicks:3,
    countries:[{code:'PK',visitors:2,clickers:1},{code:'TR',visitors:1,clickers:1}]
  }]);
});

test('invalid or absent country is unknown, days use distinct keys and inclusive ranges', t => {
  const db = database(t);
  const next = '2026-12-14';
  recordMessengerEntry(db, day, 'same', 'not a country');
  recordMessengerEntry(db, day, 'same');
  recordMessengerClick(db, next, 'same');
  recordMessengerEntry(db, next, 'same', 'TR');
  recordMessengerClick(db, next, 'same');
  assert.deepEqual(messengerDays(db,day,next), [
    {day:next,visitors:1,entries:1,clickers:1,clicks:1,countries:[{code:'TR',visitors:1,clickers:1}]},
    {day,visitors:1,entries:2,clickers:0,clicks:0,countries:[{code:'ZZ',visitors:1,clickers:0}]}
  ]);
  assert.equal(db.prepare('SELECT COUNT(DISTINCT browser) n FROM messenger_visitors').get().n, 2);
  assert.deepEqual(messengerDays(db,'2026-12-15','2026-12-20'), []);
  assert.equal(messengerDays(db,next,next).length, 1);
});

test('rolling back the parent transaction also undoes totals and deduplication', t => {
  const db = database(t);
  db.exec('BEGIN IMMEDIATE');
  recordMessengerEntry(db,day,'abc','TR');
  recordMessengerClick(db,day,'abc');
  db.exec('ROLLBACK');
  assert.deepEqual(messengerDays(db,day,day), []);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM messenger_visitors').get().n, 0);
});

test('mixed origins retain one visitor and first country per scope with independent clickers', t => {
  const db = database(t);
  recordMessengerEntry(db,day,'visitor','TR','site');
  recordMessengerClick(db,day,'visitor','site');
  recordMessengerEntry(db,day,'visitor','PK','site');
  recordMessengerEntry(db,day,'visitor','PK');
  recordMessengerEntry(db,day,'other','PK','site');
  recordMessengerClick(db,day,'other','site');
  recordMessengerClick(db,day,'other'); // No matching Messenger entry.
  assert.equal(messengerDays(db,day,day)[0].clickers, 0);
  recordMessengerClick(db,day,'visitor','site');
  recordMessengerClick(db,day,'visitor','messenger');

  const site = [{day,visitors:2,entries:3,clickers:2,clicks:3,countries:[
    {code:'PK',visitors:1,clickers:1}, {code:'TR',visitors:1,clickers:1}
  ]}];
  const messenger = [{day,visitors:1,entries:1,clickers:1,clicks:1,countries:[
    {code:'PK',visitors:1,clickers:1}
  ]}];
  assert.deepEqual(messengerDays(db,day,day,'site'),site);
  assert.deepEqual(messengerDays(db,day,day),messenger);
  assert.equal(compactMessenger(db,'2026-12-16',1),1);
  assert.equal(compactMessenger(db,'2026-12-16'),2);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM messenger_visitors').get().n,0);
  assert.deepEqual(messengerDays(db,day,day,'site'),site);
  assert.deepEqual(messengerDays(db,day,day,'messenger'),messenger);
});

test('bounded cleanup keeps three Istanbul calendar days and preserves long-term aggregates', t => {
  const db = database(t);
  const dates = ['2026-12-24','2026-12-29','2026-12-30','2026-12-31','2027-01-01'];
  for (const d of dates) {
    recordMessengerEntry(db,d,'abc','TR');
    recordMessengerClick(db,d,'abc');
  }
  const before = messengerDays(db,dates[0],dates.at(-1));
  assert.equal(compactMessenger(db,dates.at(-1),1),1);
  assert.equal(compactMessenger(db,dates.at(-1)),1);
  assert.equal(compactMessenger(db,dates.at(-1)),0);
  assert.deepEqual(db.prepare('SELECT day FROM messenger_visitors ORDER BY day').all().map(x=>x.day), dates.slice(-3));
  assert.deepEqual(messengerDays(db,dates[0],dates.at(-1)),before);
  assert.equal(messengerDays(db,dates[0],dates.at(-1)).length,5);
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { cancel, queue } from './craft.mjs';

const c1 = Object.freeze({ id: 'C1', item: 'medkit', cost: 30 });
const c2 = Object.freeze({ id: 'C2', item: 'medkit', cost: 30 });
const fresh = () => ({ scrap: 100, pending: [], canceled: [] });

test('queueing and canceling a pending order refunds once and preserves inputs', () => {
  const start = fresh();
  const queued = queue(start, c1);
  assert.deepEqual(queued, {
    scrap: 70,
    pending: [{ id: 'C1', item: 'medkit', cost: 30 }],
    canceled: [],
  });
  assert.deepEqual(start, fresh());

  const undone = cancel(queued, c1);
  assert.deepEqual(undone, {
    scrap: 100,
    pending: [],
    canceled: ['C1'],
  });
  assert.deepEqual(queued, {
    scrap: 70,
    pending: [{ id: 'C1', item: 'medkit', cost: 30 }],
    canceled: [],
  });
});

test('canceling the same order twice after a serialized reload changes nothing', () => {
  const afterCancel = cancel(queue(fresh(), c1), c1);
  const loaded = JSON.parse(JSON.stringify(afterCancel));
  assert.deepEqual(cancel(loaded, c1), {
    scrap: 100,
    pending: [],
    canceled: ['C1'],
  });
});

test('a second order for the same item type still queues and cancels cleanly', () => {
  const afterFirst = cancel(queue(fresh(), c1), c1);
  const queuedSecond = queue(afterFirst, c2);
  assert.deepEqual(queuedSecond, {
    scrap: 70,
    pending: [{ id: 'C2', item: 'medkit', cost: 30 }],
    canceled: ['C1'],
  });
  assert.deepEqual(cancel(queuedSecond, c2), {
    scrap: 100,
    pending: [],
    canceled: ['C1', 'C2'],
  });
});

test('a late repeat cancel of C1 while C2 is pending changes nothing', () => {
  const withC2 = queue(cancel(queue(fresh(), c1), c1), c2);
  assert.deepEqual(cancel(withC2, c1), {
    scrap: 70,
    pending: [{ id: 'C2', item: 'medkit', cost: 30 }],
    canceled: ['C1'],
  });
});

test('two independent save slots can queue and cancel C1 independently', () => {
  const slotA = cancel(queue(fresh(), c1), c1);
  const slotB = queue(fresh(), c1);
  assert.equal(slotA.scrap, 100);
  assert.equal(slotB.scrap, 70);
  assert.equal(cancel(slotB, c1).scrap, 100);
});

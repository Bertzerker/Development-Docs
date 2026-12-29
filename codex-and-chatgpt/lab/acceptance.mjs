import assert from 'node:assert/strict';
import test from 'node:test';
import { deliver } from './reward.mjs';

const a = Object.freeze({ id: 'A17', route: 'docks', reward: 40 });
const b = Object.freeze({ id: 'B22', route: 'docks', reward: 25 });
const fresh = () => ({ credits: 100, paid: [] });

test('first delivery pays once and preserves the input save', () => {
  const original = fresh();
  assert.deepEqual(deliver(original, a), { credits: 140, paid: ['A17'] });
  assert.deepEqual(original, fresh());
});

test('same delivery after loading a serialized save changes nothing', () => {
  const loaded = JSON.parse(JSON.stringify(deliver(fresh(), a)));
  assert.deepEqual(deliver(loaded, a), { credits: 140, paid: ['A17'] });
});

test('another delivery on the same route earns its own reward', () => {
  const both = deliver(deliver(fresh(), a), b);
  assert.deepEqual(both, { credits: 165, paid: ['A17', 'B22'] });
});

test('a late repeat cannot pay again or append another receipt', () => {
  const both = deliver(deliver(fresh(), a), b);
  assert.deepEqual(deliver(both, a), { credits: 165, paid: ['A17', 'B22'] });
});

test('two save slots can earn the same delivery independently', () => {
  const left = fresh();
  const right = fresh();
  assert.equal(deliver(left, a).credits, 140);
  assert.equal(deliver(right, a).credits, 140);
});

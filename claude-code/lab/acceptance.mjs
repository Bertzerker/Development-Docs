import assert from 'node:assert/strict';
import test from 'node:test';
import { applyBuff, tickBuffs } from './buff.mjs';

const haste = Object.freeze({ source: 'haste', bonus: 20, duration: 30 });
const tailwind = Object.freeze({ source: 'tailwind', bonus: 15, duration: 10 });
const fresh = () => ({ baseSpeed: 100, speed: 100, buffs: [] });

test('applying and expiring one buff returns to baseSpeed and preserves inputs', () => {
  const start = fresh();
  const buffed = applyBuff(start, haste);
  assert.deepEqual(buffed, {
    baseSpeed: 100,
    speed: 120,
    buffs: [{ source: 'haste', bonus: 20, remaining: 30 }],
  });
  assert.deepEqual(start, fresh());

  const expired = tickBuffs(buffed, 30);
  assert.deepEqual(expired, { baseSpeed: 100, speed: 100, buffs: [] });
  assert.equal(buffed.buffs[0].remaining, 30);
});

test('reapplying haste after a serialized reload does not stack bonus speed', () => {
  const loaded = JSON.parse(JSON.stringify(tickBuffs(applyBuff(fresh(), haste), 10)));
  const refreshed = applyBuff(loaded, haste);
  assert.equal(refreshed.speed, 120);
  assert.equal(refreshed.buffs.length, 1);
  assert.equal(refreshed.buffs[0].source, 'haste');
});

test('distinct buff sources stack and expire independently', () => {
  const both = applyBuff(applyBuff(fresh(), haste), tailwind);
  assert.equal(both.speed, 135);
  const afterTailwind = tickBuffs(both, 10);
  assert.equal(afterTailwind.speed, 120);
  assert.deepEqual(afterTailwind.buffs, [
    { source: 'haste', bonus: 20, remaining: 20 },
  ]);
});

test('reapplying an active buff refreshes its remaining duration', () => {
  const aged = tickBuffs(applyBuff(fresh(), haste), 10);
  const refreshed = applyBuff(aged, haste);
  assert.equal(refreshed.speed, 120);
  assert.equal(refreshed.buffs.length, 1);
  const afterTwenty = tickBuffs(refreshed, 20);
  assert.equal(afterTwenty.speed, 120);
  assert.deepEqual(afterTwenty.buffs, [
    { source: 'haste', bonus: 20, remaining: 10 },
  ]);
});

test('two independent save slots track buffs separately', () => {
  const slotA = applyBuff(fresh(), haste);
  const slotB = fresh();
  assert.equal(slotA.speed, 120);
  assert.equal(slotB.speed, 100);
  assert.deepEqual(slotB.buffs, []);
});

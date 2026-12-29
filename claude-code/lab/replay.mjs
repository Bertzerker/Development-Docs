import { applyBuff, tickBuffs } from './buff.mjs';

const haste = { source: 'haste', bonus: 20, duration: 30 };
const tailwind = { source: 'tailwind', bonus: 15, duration: 10 };
const script = [
  ['apply', haste],
  ['tick', 10],
  ['reload', null],
  ['apply', haste],
  ['apply', tailwind],
  ['tick', 10],
];

let save = { baseSpeed: 100, speed: 100, buffs: [] };

console.log('step,event,source,bonus,duration,speed_after,remaining_after');
for (const [index, [event, payload]] of script.entries()) {
  const step = index + 1;
  if (event === 'reload') {
    save = JSON.parse(JSON.stringify(save));
    const rem = save.buffs.map((b) => b.remaining).join('|');
    console.log([step, 'reload', '', '', '', save.speed, rem].join(','));
  } else if (event === 'tick') {
    save = tickBuffs(save, payload);
    const rem = save.buffs.map((b) => b.remaining).join('|');
    console.log([step, 'tick', '', '', payload, save.speed, rem].join(','));
  } else {
    save = applyBuff(save, payload);
    const rem = save.buffs.map((b) => b.remaining).join('|');
    console.log([step, 'apply', payload.source, payload.bonus, payload.duration, save.speed, rem].join(','));
  }
}

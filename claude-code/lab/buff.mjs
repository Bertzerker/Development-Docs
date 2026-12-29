// Starter for the debugging exercise. Two bugs interact here:
// duplicate entries stack bonus speed, and speed is mutated separately from buffs.
export function applyBuff(save, buff) {
  return {
    ...save,
    speed: save.speed + buff.bonus,
    buffs: [
      ...save.buffs,
      { source: buff.source, bonus: buff.bonus, remaining: buff.duration },
    ],
  };
}

export function tickBuffs(save, seconds) {
  const nextBuffs = [];
  let lost = 0;
  for (const buff of save.buffs) {
    const remaining = buff.remaining - seconds;
    if (remaining > 0) {
      nextBuffs.push({ ...buff, remaining });
    } else {
      lost += buff.bonus;
    }
  }
  return {
    ...save,
    speed: save.speed - lost,
    buffs: nextBuffs,
  };
}

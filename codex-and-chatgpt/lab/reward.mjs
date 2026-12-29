// Starter for the debugging exercise. The playtest exposes a missing check.
export function deliver(save, job) {
  return {
    ...save,
    credits: save.credits + job.reward,
    paid: [...save.paid, job.id],
  };
}

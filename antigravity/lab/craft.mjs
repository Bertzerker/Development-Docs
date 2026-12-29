// Starter for the debugging exercise. The playtest exposes a missing guard.
export function queue(save, order) {
  return {
    ...save,
    scrap: save.scrap - order.cost,
    pending: [...save.pending, { id: order.id, item: order.item, cost: order.cost }],
  };
}

export function cancel(save, order) {
  return {
    ...save,
    scrap: save.scrap + order.cost,
    pending: save.pending.filter((entry) => entry.id !== order.id),
    canceled: [...save.canceled, order.id],
  };
}

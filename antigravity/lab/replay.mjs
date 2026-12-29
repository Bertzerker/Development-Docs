import { cancel, queue } from './craft.mjs';

const c1 = { id: 'C1', item: 'medkit', cost: 30 };
const c2 = { id: 'C2', item: 'medkit', cost: 30 };
const script = [
  ['queue', c1],
  ['reload', null],
  ['cancel', c1],
  ['cancel', c1],
  ['queue', c2],
  ['cancel', c1],
];

let save = { scrap: 100, pending: [], canceled: [] };

console.log('step,event,order_id,item,cost,scrap_after');
for (const [index, [event, order]] of script.entries()) {
  const step = index + 1;
  if (event === 'reload') {
    save = JSON.parse(JSON.stringify(save));
    console.log([step, 'reload', '', '', '', save.scrap].join(','));
  } else {
    save = event === 'queue' ? queue(save, order) : cancel(save, order);
    console.log([step, event, order.id, order.item, order.cost, save.scrap].join(','));
  }
}

import { deliver } from './reward.mjs';

const first = { id: 'A17', route: 'docks', reward: 40 };
const second = { id: 'B22', route: 'docks', reward: 25 };
let save = { credits: 100, paid: [] };

console.log('step,event,delivery_id,route,reward,credits_after');
for (const [index, job] of [first, null, first, second, first].entries()) {
  const step = index + 1;
  if (job === null) {
    save = JSON.parse(JSON.stringify(save));
    console.log([step, 'reload', '', '', '', save.credits].join(','));
  } else {
    save = deliver(save, job);
    console.log([step, 'complete', job.id, job.route, job.reward, save.credits].join(','));
  }
}

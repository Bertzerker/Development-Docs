import http from 'node:http';
import { cancel, queue } from './craft.mjs';

const port = Number(process.env.PORT || 4173);
const host = '127.0.0.1';
const orders = {
  C1: { id: 'C1', item: 'medkit', cost: 30 },
  C2: { id: 'C2', item: 'medkit', cost: 30 },
};

const initial = () => ({ scrap: 100, pending: [], canceled: [] });
let save = initial();
let trace = [];

const page = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Crafting Workbench Lab</title>
  <style>
    :root { color-scheme: dark; font-family: system-ui, sans-serif; }
    body { margin: 0; padding: 24px; background: #101418; color: #e6edf3; }
    main { max-width: 680px; margin: 0 auto; }
    h1 { margin: 0 0 8px; font-size: 1.4rem; }
    p { color: #9fb0c0; margin: 0 0 18px; }
    .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 18px; }
    .card { background: #171d24; border: 1px solid #2b3540; border-radius: 8px; padding: 12px; }
    .label { color: #8b9bab; font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.04em; }
    .value { font-size: 1.35rem; font-weight: 600; margin-top: 4px; }
    .warn { color: #ff8e72; }
    .actions { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 18px; }
    button { background: #1f6feb; color: #fff; border: 1px solid #388bfd; border-radius: 6px; padding: 8px 12px; font-size: 0.9rem; cursor: pointer; }
    button.alt { background: #212932; border-color: #36414d; color: #d6e0ea; }
    table { width: 100%; border-collapse: collapse; background: #171d24; border: 1px solid #2b3540; border-radius: 8px; overflow: hidden; }
    th, td { padding: 8px 10px; border-bottom: 1px solid #252e38; text-align: left; font-size: 0.88rem; }
    th { color: #8b9bab; font-weight: 600; }
  </style>
</head>
<body>
  <main>
    <h1>Crafting Workbench Lab</h1>
    <p>Synthetic save starting at 100 scrap. Each order ID can refund once per save.</p>
    <section class="stats">
      <div class="card"><div class="label">Scrap</div><div id="scrap" class="value">100</div></div>
      <div class="card"><div class="label">Pending</div><div id="pending" class="value">[]</div></div>
      <div class="card"><div class="label">Canceled</div><div id="canceled" class="value">[]</div></div>
    </section>
    <section class="actions">
      <button data-action="queue" data-id="C1">Queue C1 (30)</button>
      <button data-action="reload" class="alt">Reload save</button>
      <button data-action="cancel" data-id="C1">Cancel C1 (30)</button>
      <button data-action="queue" data-id="C2">Queue C2 (30)</button>
      <button data-action="reset" class="alt">Reset</button>
    </section>
    <table>
      <thead><tr><th>Step</th><th>Event</th><th>Order</th><th>Scrap after</th></tr></thead>
      <tbody id="log"></tbody>
    </table>
  </main>
  <script>
    function render(data) {
      const scrapEl = document.getElementById('scrap');
      scrapEl.textContent = String(data.save.scrap);
      scrapEl.className = data.save.scrap > 100 ? 'value warn' : 'value';
      document.getElementById('pending').textContent = JSON.stringify(data.save.pending.map(e => e.id));
      document.getElementById('canceled').textContent = JSON.stringify(data.save.canceled);
      const tbody = document.getElementById('log');
      tbody.innerHTML = data.trace.map(row =>
        '<tr><td>' + row.step + '</td><td>' + row.event + '</td><td>' + (row.orderId || '-') + '</td><td>' + row.scrapAfter + '</td></tr>'
      ).join('');
    }
    async function send(action, orderId) {
      const res = await fetch('/api/' + action, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ orderId: orderId || '' }),
      });
      render(await res.json());
    }
    for (const btn of document.querySelectorAll('button')) {
      btn.addEventListener('click', () => send(btn.dataset.action, btn.dataset.id));
    }
    fetch('/api/state').then(r => r.json()).then(render);
  </script>
</body>
</html>`;

const sendJson = (res, status, body) => {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
};

const readBody = (req) =>
  new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 4096) reject(new Error('Body too large'));
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
  });

const server = http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/') {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(page);
    return;
  }
  if (req.method === 'GET' && req.url === '/api/state') {
    sendJson(res, 200, { save, trace });
    return;
  }
  if (req.method === 'POST' && req.url?.startsWith('/api/')) {
    const action = req.url.slice('/api/'.length);
    let body = {};
    try {
      body = await readBody(req);
    } catch {
      sendJson(res, 400, { error: 'Invalid JSON body' });
      return;
    }
    if (action === 'reset') {
      save = initial();
      trace = [];
      sendJson(res, 200, { save, trace });
      return;
    }
    if (action === 'reload') {
      save = JSON.parse(JSON.stringify(save));
      trace.push({ step: trace.length + 1, event: 'reload', orderId: '', scrapAfter: save.scrap });
      sendJson(res, 200, { save, trace });
      return;
    }
    const order = orders[body.orderId];
    if (!order || (action !== 'queue' && action !== 'cancel')) {
      sendJson(res, 400, { error: 'Unknown action or orderId' });
      return;
    }
    save = action === 'queue' ? queue(save, order) : cancel(save, order);
    trace.push({ step: trace.length + 1, event: action, orderId: order.id, scrapAfter: save.scrap });
    sendJson(res, 200, { save, trace });
    return;
  }
  res.writeHead(404);
  res.end('Not found');
});

server.listen(port, host, () => {
  console.log(`Crafting workbench listening at http://${host}:${port}`);
});

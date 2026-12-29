import { execFileSync } from 'node:child_process';

let raw = '';
process.stdin.on('data', (chunk) => {
  raw += chunk;
});
process.stdin.on('end', () => {
  try {
    const event = JSON.parse(raw.replace(/^\uFEFF/, '') || '{}');
    const cwd = event.cwd || process.cwd();
    const rev = execFileSync('git', ['log', '-1', '--format=Starting revision %h'], {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    // Plain-text stdout on SessionStart is added directly as session context.
    console.log(`${rev}. Confirm git status and branch before editing.`);
  } catch {
    // Non-blocking context hook: stay silent on failure.
  }
});

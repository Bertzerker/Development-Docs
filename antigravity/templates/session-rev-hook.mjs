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
    console.log(
      JSON.stringify({
        injectSteps: [
          {
            systemMessage: {
              systemMessage: `${rev}. Confirm git status and branch before editing.`,
            },
          },
        ],
      }),
    );
  } catch {
    // Non-blocking context hook: fail silently with an empty JSON object.
    console.log(JSON.stringify({}));
  }
});

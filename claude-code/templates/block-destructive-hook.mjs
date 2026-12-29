// Optional PreToolUse safety hook for Bash. Fails closed with exit code 2.
let raw = '';
process.stdin.on('data', (chunk) => {
  raw += chunk;
});
process.stdin.on('end', () => {
  let command = '';
  try {
    const input = JSON.parse(raw.replace(/^\uFEFF/, '') || '{}');
    command = String(input?.tool_input?.command ?? '');
  } catch {
    console.error('Blocked: hook could not parse stdin JSON');
    process.exit(2);
  }

  if (/\brm\s+-rf\b|\bgit\s+push\s+--force\b|\bgit\s+reset\s+--hard\b/i.test(command)) {
    console.error(`Blocked destructive command by policy hook: ${command}`);
    process.exit(2);
  }

  process.exit(0); // No decision: normal permission flow applies.
});

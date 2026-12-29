# 10 · Worktrees, agent teams, and `claude -p`

[Course](README.md) · 20 minutes · **Claude Code** · [Next → More game workflows](recipes.md)

Scale up only when tasks are genuinely independent—and keep your **test process** separate from your LLM report so a failing assertion always fails CI.

## 1. Isolate parallel writers with Git worktrees

Create separate branches and folders from the same committed starter (matching [Codex, Claude, and Antigravity](../game-development.md#codex-claude-and-antigravity)):

```sh
git status --short --branch
git rev-parse HEAD
git worktree add -b practice/buff-lead ../buff-lead HEAD
git worktree add -b practice/buff-fix ../buff-fix HEAD
git worktree add -b practice/buff-qa ../buff-qa HEAD
git worktree list
```

You can also launch Claude directly in a fresh worktree with `claude --worktree`. Assign disjoint ownership:

- **`buff-fix/`** owns only `claude-code/lab/buff.mjs`
- **`buff-qa/`** owns only `claude-code/lab/preservation.test.mjs`
- **`buff-lead/`** reviews both SHAs, merges sequentially, and runs `node replay.mjs` + `node --test acceptance.mjs preservation.test.mjs` (expect `speed: 120`, `remaining: 20`, **6/6 pass**)

### Subagents vs. experimental Agent Teams

| Pattern | Best for | Key detail |
| --- | --- | --- |
| **Subagents** | Focused research or audits returning a summary. | Lower token cost; works in both interactive and `-p` mode. |
| **Agent teams** *(experimental)* | Multi-role debate/coordination messaging each other directly. | Disabled by default; requires `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` and an interactive session (`-p` runs them as regular subagents). Higher token cost. |

[Agent teams docs](https://code.claude.com/docs/en/agent-teams)

## 2. Run headless analysis with `claude -p`

Use `claude -p` for scripts and CI pipelines. [Headless docs](https://code.claude.com/docs/en/headless)

```sh
# 1. Run tests separately so exit code reflects reality.
node --test acceptance.mjs || exit 1

# 2. Ask Claude to interpret the replay CSV into structured JSON.
node replay.mjs | claude --bare -p \
  "Analyze ONLY this CSV trace. Base speed is 100. Matching buff sources refresh duration without stacking. Do not call tools." \
  --output-format json \
  --json-schema "$(cat ../templates/report-schema.json)"
```

On Windows PowerShell 5.1, read the schema file into a variable (and note inline double quotes can be stripped—prefer WSL2 or a tiny wrapper script in CI). Always check two fields before trusting the response:

1. **`is_error`** must be `false` (API/auth failures can still emit `"subtype": "success"` with `is_error: true`!).
2. **`structured_output`** must be present (omitted if the run ended without valid structured output).

> **Critical `--bare` vs. non-bare tradeoff**
> - **With `--bare`**: skips auto-discovery of hooks, MCP, skills, subagents, auto memory, and `CLAUDE.md` (fast, safe default for CI). **Requires `ANTHROPIC_API_KEY`** (or `apiKeyHelper` in `--settings`)—does *not* use subscription login.
> - **Without `--bare`**: `claude -p` **executes project hooks in `.claude/settings.json` and connects `.mcp.json` even in untrusted folders** with no trust dialog! Never run non-bare `claude -p` on untrusted PR checkouts.

If background subagents/commands run during `-p`, Claude waits up to 10 minutes by default (`CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS` overrides it).

## 3. Draft honest release notes

Paste the exact test output, revision SHA, and unrun checks above this prompt:

```text
Turn the attached evidence into two drafts:
1. A two-sentence player note about the behavior under test.
2. An internal release decision with tested revision, scope, missing
   evidence, and one next action.
Label unknowns explicitly. Do not claim existing saves are repaired or
that a packaged game build passed unless the evidence proves it.
```

**Example internal call** — "In the Node lab, replay ends at `speed: 120`, `remaining: 20`, and 5/5 acceptance checks pass (6/6 with `preservation.test.mjs`). Hold release until QA tests the buff in-engine with frame-rate delta jitter and loads a pre-patch save that already holds duplicate `haste` entries."

**Recurring checks** — For an active interactive session, `/loop` schedules recurring check-ins; for nightly CI, prefer your CI runner executing `node --test` first and `--bare -p` only for reporting.

<details>
<summary>Self-check · Your `claude -p --output-format json` CI step prints `"subtype": "success"`, so you merge. What check did you miss?</summary>

Check `is_error` first (rate limits and auth failures can leave `"subtype": "success"` while setting `is_error: true`), confirm `structured_output` is present, and always gate merges on the separate `node --test` exit code.

</details>

[← Hooks and Bash `/sandbox`](09-hooks-and-sandboxing.md) · [More game workflows](recipes.md) · [Quick reference](reference.md)

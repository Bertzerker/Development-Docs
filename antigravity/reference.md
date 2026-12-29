# Antigravity quick reference

[Course](README.md) · [15-minute lab](01-first-fix.md) · [Game workflows](recipes.md) · [Remote Agents](remote-agents.md) · [Python SDK](python-sdk.md) · [Delivery comparison](delivery-lab-comparison.md)

## Pick the right feature

| Need | Use | What to bring |
| --- | --- | --- |
| Settle open design choices before coding | `/grill-me` or `/plan /grill-me` | Symptom, constraints, and one edge case. |
| Reproduce a web UI or local workbench bug | `/browser` | Local URL, ordered clicks, and an end condition. |
| Enforce universal project rules | `AGENTS.md` or `GEMINI.md` | Short invariants and exact test commands. |
| Enforce rules only on matching files | `.agents/rules/*.md` (`trigger: glob`) | Glob patterns and exact conventions. |
| Capture a correction from the current chat | `/learn` | Recent failing attempt and the winning fix. |
| Reuse a multi-step review on demand | `.agents/skills/<name>/SKILL.md` | Known good case, known bad case, and negative triggers. |
| Query external docs, trackers, or local DBs | MCP (`.agents/mcp_config.json`) or Plugin | Server name, minimal tool allowlist, and auth scope. |
| Run a script on lifecycle events | `.agents/hooks.json` | Cross-platform command (e.g. `node`) and JSON contract. |
| Audit or research in isolated context | Subagent (`.agents/agents/<name>.md`) | Explicit tool list and read-only boundary. |
| Solve one tough, tangled bug | `/boost` *(paid plans)* | Repro trace, constraints, and pass condition. |
| Split work across independent files | `/swarm` | Disjoint file ownership and a verifier. |
| Script CI interpretation | `agy -p --output-format json` | Schema file, explicit `--mode`, and separate test exit check. |
| Run a recurring report | `/automation` *(App/Web)* or `/schedule` *(in-session)* | Tested prompt, `CRON_TZ`, and scoped permissions. |
| Work while your laptop sleeps | [Remote Agents](remote-agents.md) (`agy --remote-agent`) | Pushed GitHub repo, `.agents/environment.json`, network secrets. |
| Embed agents inside Python QA tooling | [Python SDK](python-sdk.md) (`google-antigravity`) | PyPI wheel, Pydantic `response_schema`, explicit `policies`. |

## Three prompts worth keeping

**Before editing code**

```text
/plan /grill-me Reproduce [symptom] using [trace or URL]. Separate
observed facts, intended rules, and hypotheses. Ask one question at a
time only for decisions the repository cannot answer. Include one
control case that must keep working. Stop at the plan artifact.
```

**While patching in a scoped checkout**

```text
Verify the branch, worktree root, and git status first. Reproduce with
[command] before editing. Change only [allowed files]. Preserve
[signatures and save format]. Run [test] and [control] after editing.
Report the diff summary, exact outputs, and anything you could not run.
Leave changes uncommitted for review.
```

**Before handing the work off**

```text
Write a handoff for someone without this chat. Include commit SHA,
changed files, confirmed facts, test commands with exact pass counts,
and the smallest open uncertainty. Give the next command, its directory,
and the expected result.
```

## Shell (`agy`) vs. interactive composer (`/`)

Run the left column in your **shell**. Type the right column inside an open **Antigravity App** or **CLI** chat composer. Some commands (such as `/skills reload`, `/context`, and `/diff`) are CLI-specific; run `/help` or `agy --help` for your installed version. [CLI reference](https://antigravity.google/docs/cli/reference) · [Cheatsheet](https://antigravity.google/docs/cheatsheet)

| Shell (`agy`) | Interactive composer (`/`) |
| --- | --- |
| `agy --version` — check installed CLI version | `/plan` — draft a reviewable implementation plan |
| `agy --sandbox --mode plan` — start sandboxed in plan mode | `/grill-me` — settle open design questions one by one |
| `agy -p "..." --output-format json` — headless single turn | `/browser` — delegate live web UI check or screenshot |
| `agy mcp list` — list configured MCP servers | `/learn` — propose a rule or skill from corrections |
| `agy plugin list` — list installed plugins | `/skills` (`/skills reload` in CLI) — inspect loaded skills |
| `agy agents` / `agy models` — list agents or model slugs | `/hooks`, `/mcp`, `/agents` — inspect extensions |
| `agy --hub` — open the local Web UI on port 4400 | `/swarm` · `/swarm board` — run/view parallel workers |
| `agy --continue` / `agy -c` — resume last conversation | `/diff` (CLI) · `/artifact` (CLI) — review edits & plans |

## Customization layout and limits

Antigravity loads from the workspace folder up to the repository root (`.git`) plus `~/.gemini/config/`. It scans each subfolder **one level deep** unless listed in a discovery manifest (`rules.json`, `skills.json`, `agents.json`, `plugins.json`). [Customization discovery](https://antigravity.google/docs/customization-discovery)

| Type | Workspace path | Personal path | Key limit / gotcha |
| --- | --- | --- | --- |
| Rules (always on) | `AGENTS.md`, `GEMINI.md` | `~/.gemini/config/AGENTS.md` | 24 KB per file; 20k token rules budget |
| Rules (modular) | `.agents/rules/*.md` | `~/.gemini/config/rules/*.md` | Must have YAML `trigger:` or silently dropped |
| Skills | `.agents/skills/<name>/SKILL.md` | `~/.gemini/config/skills/<name>/SKILL.md` | 24 KB preloaded body; 20k shared customization budget |
| Custom agents | `.agents/agents/<name>.md` | `~/.gemini/config/agents/<name>.md` | Double-check exact tool names in `tools:` |
| Hooks | `.agents/hooks.json` | `~/.gemini/config/hooks.json` | User/workspace hooks fail open; exit `0` to deny |
| MCP servers | `.agents/mcp_config.json` | `~/.gemini/config/mcp_config.json` | Streamable HTTP uses `serverUrl` (not SSE) |
| Plugins | `.agents/plugins/<name>/` | `~/.gemini/config/plugins/<name>/` | Blocked in Restricted Mode until trusted |

## Coming from Claude Code or Codex

| Claude Code / Codex concept | Antigravity equivalent |
| --- | --- |
| `CLAUDE.md` / `AGENTS.md` | `AGENTS.md`, `GEMINI.md`, or `.agents/rules/*.md` |
| `.claude/skills/` / `.agents/skills/` | `.agents/skills/<name>/SKILL.md` (same open standard!) |
| `.codex/hooks.json` / `.claude/settings.json` hooks | `.agents/hooks.json` (`SessionStart`, `PreToolUse`, `PostToolUse`, `PreInvocation`, `PostInvocation`, `Stop`) |
| `codex mcp add` / `.mcp.json` | `agy mcp add` / `.agents/mcp_config.json` (lazy loading by default) |
| `codex exec` / `claude -p` | `agy -p` with `--output-format json` and `--json-schema` |
| Subagents / agent teams | Custom `.agents/agents/*.md`, `/boost`, `/swarm`, `/teamwork` |
| Importing existing config | `/migrate-agent-settings` ([Codex](https://antigravity.google/docs/migration/codex), [Claude Code](https://antigravity.google/docs/migration/claude-code)) |

## Troubleshooting

| Symptom | First check | Recovery |
| --- | --- | --- |
| A file in `.agents/rules/` is ignored | YAML frontmatter and directory depth. | Add a valid lowercase `trigger:` and move it directly under `.agents/rules/` (or list it in `rules.json`). |
| A hook or workspace MCP server never runs | Workspace Trust and `cmd.exe` vs `sh`. | Trust the workspace folder; use cross-platform commands like `node ./scripts/hook.mjs` instead of `.sh`. |
| A `PreToolUse` safety hook lets a bad call through | Exit code and JSON validity. | Catch errors and exit `0` with `{"decision":"deny","reason":"..."}` — execution failures fail open. |
| A custom subagent hangs | Exact tool names in YAML `tools:`. | Verify names like `read_file`, `edit_file`, `run_command`, `send_message` (not legacy names). |
| `--json-schema` fails in PowerShell 5.1 | Inline double-quote stripping. | Save the schema to a `.json` file and pass `--json-schema schema.json`. |
| `/browser` cannot connect in CLI or IDE | Chrome version and remote debugging. | Open Chrome `v144+`, enable `chrome://inspect/#remote-debugging`, and approve within 60 seconds. |
| Workbench shows 130 after fixing `craft.mjs` | Server caches old module in memory. | Restart `node workbench.mjs` (or click Reset on a fresh server) after changing `craft.mjs`. |

[Copy the templates](README.md#copy-into-your-project) · [Official Antigravity docs](https://antigravity.google/docs/overview)

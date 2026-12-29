# Claude Code quick reference

[Course](README.md) · [15-minute lab](01-first-fix.md) · [Game workflows](recipes.md)

## Pick the right feature

| Need | Use | What to bring |
| --- | --- | --- |
| Universal repo facts and commands | `CLAUDE.md` (or `AGENTS.md`) | Under ~200 lines, verifiable commands. |
| Rules only on certain files | `.claude/rules/*.md` (`paths:`) | Glob list and exact invariants. |
| Audit stale or conflicting rules | `/doctor prompt-audit` | Existing instruction files (`v2.1.283+`). |
| Reusable procedure or slash command | `.claude/skills/<name>/SKILL.md` | Good case, bad case, optional `disable-model-invocation: true`. |
| Launch/verify a running app | `/run-skill-generator` → `/run` / `/verify` | Build and launch steps. |
| Undo recent Edit/Write mistakes | `/rewind` (`/undo`, double `Esc`) | Know that Bash-only edits stay outside checkpoints. |
| Read-only audit in clean context | `.claude/agents/<name>.md` | Exact `tools:` list (e.g. `Read, Grep, Glob`). |
| Connect external API/tracker | `claude mcp add --transport http` / `.mcp.json` | Trusted server, `"type": "http"` for URLs. |
| Block risky Bash calls deterministically | `PreToolUse` hook (`exit 2`) | Cross-platform `node` script; fail closed. |
| Restrict shell writes/network | `/sandbox` *(macOS, Linux, WSL2)* | Note: Bash/PowerShell/Monitor only, not Read/Edit/Write. |
| Non-interactive CI check | `claude -p --output-format json` | `--bare` + `ANTHROPIC_API_KEY`, check `is_error`. |
| Parallel independent writers | Git worktrees (or experimental Agent Teams) | Separate branch, folder, and runtime ports. |

## Three prompts worth keeping

**Before editing code**

```text
Inspect [trace] and [files] in Plan Mode. Separate observed facts,
agreed gameplay rules, and hypotheses. Identify the first divergent
step and one control case that must keep working. Ask only about
missing design decisions. Stop before editing files.
```

**While patching in a scoped checkout**

```text
Confirm the branch and git status first. Run [replay] and [tests]
before editing. Change only [allowed files]. Preserve [signatures and
save format]. Re-run both commands after editing. Report the diff,
exact outputs, and anything you could not run. Leave it uncommitted.
```

**Before handing the work off**

```text
Write a handoff for someone without this chat. Include commit SHA,
changed files, confirmed facts, exact test counts, and the smallest
open uncertainty. Give the next command, working directory, and
expected output.
```

## Shell (`claude`) vs. interactive composer (`/`)

Run the left column in your **shell**. Type the right column inside an open **Claude Code** session. [CLI reference](https://code.claude.com/docs/en/cli-reference)

| Shell (`claude`) | Interactive composer (`/`) |
| --- | --- |
| `claude --version` — check installed release | `/init` — draft starter `CLAUDE.md` |
| `claude doctor` — read-only install diagnostics | `/doctor` · `/doctor prompt-audit` — setup & rule audit |
| `claude -r` / `claude --resume` — resume session | `/context all` — see loaded memory/instruction files |
| `claude mcp add --transport http <name> <url>` | `/rewind` (`/undo`, double `Esc`) — checkpoint menu |
| `claude -p "..." --output-format json` — headless run | `/code-review` · `/debug` — bundled review/debug skills |
| `claude --bare -p "..."` — clean CI run (API key) | `/sandbox` — configure Bash sandboxing |
| `claude --worktree` — launch in a Git worktree | `/plugin install <pkg>` — install plugin bundles |
| `claude purge` — delete project transcripts/state | `/loop` — recurring in-session wakeup |

## Compare Codex, Antigravity, and Claude Code

| Concept | Codex | Antigravity | Claude Code |
| --- | --- | --- | --- |
| Project instructions | `AGENTS.md` / `AGENTS.override.md` | `AGENTS.md` / `GEMINI.md` | `CLAUDE.md`, `CLAUDE.local.md`, or `AGENTS.md` |
| Scoped rules | Path hierarchy | `.agents/rules/*.md` (`trigger:`) | `.claude/rules/*.md` (`paths:`) |
| Skills | `.agents/skills/` (`$name`) | `.agents/skills/` (`/name`) | `.claude/skills/` (`/name`; commands merged) |
| Custom subagents | Subagents | `.agents/agents/*.md` | `.claude/agents/*.md` |
| Blocking hook | Hook config | `exit 0` + `{"decision":"deny"}` (**fail open** on crash) | **`exit 2`** + stderr (or `permissionDecision: "deny"`) |
| MCP config | `codex mcp add` / `config.toml` | `.agents/mcp_config.json` (`serverUrl`) | `.mcp.json` / `claude mcp add` (`"type": "http"`) |
| Parallel teams | Subagents + worktrees | `/swarm`, `/boost`, `/teamwork`, worktrees | Subagents, Agent Teams *(exp.)*, worktrees |
| Headless CI | `codex exec` | `agy -p --json-schema file` | `claude -p --bare --output-format json` |

## Troubleshooting

| Symptom | First check | Recovery |
| --- | --- | --- |
| `AGENTS.md` stopped loading | Check for `CLAUDE.md` or `CLAUDE.local.md` above cwd. | Set **Project instructions** to `claude-md-and-agents-md`, or import `@AGENTS.md`. |
| `@path` import ignored on Windows | Path separators or quotes. | Use forward slashes (`@C:/...`) and backslash-escape spaces; never wrap in quotes. |
| `.mcp.json` HTTP server skipped | Missing `"type"` field. | Add `"type": "http"` (or `"streamable-http"`) next to `"url"`. |
| `PreToolUse` hook didn't block | Exit code used. | Exit **`2`** (with stderr reason) or `0` with `permissionDecision: "deny"`; exit `1` is non-blocking. |
| `/rewind` missed file changes | File only touched by Bash or background subagent. | Use Git (`git diff` / `git checkout -- <file>`) for untracked changes. |
| `claude --bare -p` fails auth | Subscription login ignored in bare mode. | Set `ANTHROPIC_API_KEY` (or `apiKeyHelper` in `--settings`). |
| `claude -p` returns an error as `result` | Check `is_error` field in JSON envelope. | Always check `is_error == false` before reading `result` or `structured_output`. |

[Copy the templates](README.md#copy-into-your-project) · [Official Claude Code docs](https://code.claude.com/docs/en/overview)

# Codex & ChatGPT quick reference

[Course](README.md) · [15-minute lab](01-first-fix.md) · [Game workflows](recipes.md)

## Pick a starting point

| Need | Start with | What to bring |
| --- | --- | --- |
| Agree on intended behavior | [ChatGPT project](02-projects.md) | Player report, design constraints and one counterexample. |
| Find the first unexpected event | [ChatGPT analysis](03-evidence.md) | Trace, starting state, units and stable IDs. |
| Change and test code | [Codex in a checkout](04-codex.md) | Starting revision, allowed files and a command that fails. |
| Share project conventions | [AGENTS.md](05-instructions.md) | Short instructions and exact build commands. |
| Reuse an investigative procedure | [Skill](07-skills.md) | A known good case and a known failure. |
| Retrieve current external data | [Connected app or MCP](08-tools.md) | A named source and the minimum required access. |
| Run a local action on a session event | [Hook](08-tools.md#try-a-local-session-hook) | A reviewed command, trigger and way to verify it ran. |
| Investigate in parallel | [Subagents or worktrees](09-parallel.md) | Independent questions or separate files and branches. |
| Run a check on a schedule | [Scheduled task](10-release.md#4-schedule-only-after-a-manual-run) | A tested prompt, durable inputs and a time zone. |

## Three prompts worth keeping

**ChatGPT · Before writing code**

```text
Turn [player report] and [evidence] into one reproducible issue.
Separate observation, expected behavior and hypothesis. Identify the
first divergent event and one similar action that must remain valid.
Ask about any missing decision that changes the expected answer.
```

**Codex · While changing code**

```text
Reproduce [issue] with [command] in [folder]. Check the branch and
existing edits. Change only [scope]. Preserve [interface or behavior].
Run [focused test] and [control] before and after. Return the diff
summary, exact results and checks you could not run. Leave it local.
```

**Either · Before passing the work on**

```text
Write a handoff for someone who cannot see this conversation. Include
revision, touched files, confirmed facts and the smallest remaining
uncertainty. Quote the actual check results. Give the next command,
its working directory and the expected output.
```

## Keep the two command lines straight

Run the left column in your **shell**. Type the right column in an open **Codex CLI** session. The columns are independent lists. For an unfamiliar version, inspect `codex --help` and the `/` menu. [CLI](https://learn.chatgpt.com/docs/codex/cli) · [Slash commands](https://learn.chatgpt.com/docs/developer-commands?surface=cli)

| Shell | Codex CLI composer |
| --- | --- |
| `codex --version` — identify the installed release | `/status` — inspect session settings |
| `codex --cd "path/to/project"` — start in a folder | `/plan` — plan a change |
| `codex resume` — select a prior local session | `/compact` — shorten context |
| `codex review --uncommitted` — review working changes | `/diff` — inspect changes |
| `codex mcp list` — list configured servers | `/mcp` — inspect available MCP tools |
| `codex exec "Summarize this repository"` — run one task | `/skills` — find a reusable procedure |

## Troubleshooting

| Symptom | First check | Useful recovery |
| --- | --- | --- |
| ChatGPT quotes an old test result | Check the source name, build and capture date. | Attach the new trace and ask for side-by-side results. |
| A rule seems to be ignored | Confirm the starting folder and any override file. | Start a new session there and ask for the effective instructions. |
| “Tests passed” has no supporting output | Look for a command, exit result and test count. | Run the exact test in the same folder and record failures. |
| A command cannot write or reach a service | Check the sandbox, active connection and workspace policy. | Inspect the precise action required. Prefer a local fixture or request only the necessary permission. |
| A listed MCP server cannot fetch a page | Check the active server name, available tools and authentication. | Try one harmless read. Distinguish configuration from a successful call. |
| A worker's changes are missing | Compare checkout paths, branches and commit IDs. | Check `git worktree list` and whether the work was committed. |
| The fixed replay still shows 245 | Check whether you opened the archived CSV. | Run `node replay.mjs` in the patched lab. Preserve the original capture. |

[Copy the templates](README.md#copy-into-your-project) · [OpenAI best practices](https://learn.chatgpt.com/guides/best-practices)

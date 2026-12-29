# Claude Code for Game Development

[Development Docs](../README.md) · **[Start the 15-minute lab](01-first-fix.md)** · [Quick reference](reference.md) · [Templates](#copy-into-your-project) · [More game workflows](recipes.md)

> You drink one haste tonic, wait 10 seconds, reload your save, and drink another haste tonic. Your speed jumps from 120 to 140 instead of refreshing the timer at 120. When tailwind expires, the extra 20 speed stays stuck.

This guide adapts the 10-module structure of [luongnv89/claude-howto](https://github.com/luongnv89/claude-howto) to the evidence-first game-development style of this repository. Every lesson works on one tiny, zero-dependency status-effect lab in [six rows of CSV](lab/playtest.csv).

```mermaid
flowchart LR
    A["Playtest<br/>6 events"] --> B["Plan Mode + CLAUDE.md<br/>Confirm refresh vs. stack"]
    B --> C["Replay + Checkpoints<br/>Reproduce before editing"]
    C --> D["Claude Code<br/>Patch buff.mjs"]
    D --> E{"Tests, /code-review,<br/>and refresh pass?"}
    E -- No --> D
    E -- Yes --> F["Hooks + human review<br/>Decide what ships"]
```

> **Note on verification** — The Node.js lab, tests, and hook scripts in this folder were executed locally. Claude Code flags, hook contracts, file paths, and version notes were verified against the official documentation at [code.claude.com/docs](https://code.claude.com/docs/en/overview) (December 2026) without an active Claude subscription—run `claude --version` and `/help` to confirm behavior on your installed release.

## Choose a path

| What you have | Start here | What you will leave with |
| --- | --- | --- |
| A checkout and 15 minutes | [01](01-first-fix.md) | A failing replay, a scoped fix, and verified before/after checks. |
| Messy instructions or unclear rules | [02](02-memory-and-rules.md) → [03](03-evidence-and-plan.md) | Layered `CLAUDE.md`/`AGENTS.md`, `paths:` rules, and a clean plan before editing. |
| A patch you need to trust (or undo) | [04](04-checkpoints-and-rewind.md) → [05](05-review.md) | Safe `/rewind` habits and a review that catches a skipped-refresh bug. |
| A team automating repeatable checks | [06](06-skills-and-commands.md) → [07](07-subagents.md) → [08](08-mcp-and-plugins.md) → [09](09-hooks-and-sandboxing.md) → [10](10-parallel-and-headless.md) | Reusable skills, read-only subagents, MCP/plugins, fail-closed `exit 2` hooks, and `claude -p` CI checks. |

## Ten lessons

Times are estimates with Claude Code and Node.js 22+ installed. Each lesson includes a copy-ready prompt and a self-check.

| # | Lesson | Practice | Time |
| --- | --- | --- | --- |
| 01 | [One potion, double speed](01-first-fix.md) | Follow the bug from playtest CSV to a verified fix. | 15 min |
| 02 | [`CLAUDE.md`, `AGENTS.md`, and rules](02-memory-and-rules.md) | Layer project instructions, `paths:` rules, auto memory, and `/doctor prompt-audit`. | 10 min |
| 03 | [Read a trace and plan before editing](03-evidence-and-plan.md) | Check step-by-step error deltas, rule out reload, and use Plan Mode. | 15 min |
| 04 | [Checkpoints and `/rewind`](04-checkpoints-and-rewind.md) | Roll back code or conversation safely—and learn what `/rewind` does *not* track. | 10 min |
| 05 | [Review a convincing but wrong patch](05-review.md) | Break a skip-without-refresh guard and add a checkpoint preservation test. | 15 min |
| 06 | [Skills and merged custom commands](06-skills-and-commands.md) | Build `.claude/skills/` with `SKILL.md` and try bundled `/verify` and `/debug`. | 10 min |
| 07 | [Delegate with custom subagents](07-subagents.md) | Keep exploration out of main context with a read-only `.claude/agents/` specialist. | 10 min |
| 08 | [Connect MCP servers and plugins](08-mcp-and-plugins.md) | Add HTTP/stdio MCP cleanly, avoid `.mcp.json` traps, and bundle plugins. | 15 min |
| 09 | [Hooks and Bash `/sandbox`](09-hooks-and-sandboxing.md) | Write a fail-closed `exit 2` safety hook and understand sandbox boundaries. | 15 min |
| 10 | [Worktrees, agent teams, and `claude -p`](10-parallel-and-headless.md) | Isolate parallel writers, compare Agent Teams, and script CI with `--bare` caveats. | 20 min |

## Check your starting point

Try answering before expanding each question. Follow the link on the first one you miss.

<details>
<summary>Adding `CLAUDE.local.md` to a repo that uses `AGENTS.md`—what stops loading?</summary>

By default (`claude-md-or-agents-md`), any `CLAUDE.md`, `.claude/CLAUDE.md`, or `CLAUDE.local.md` in the working folder or above makes Claude Code skip `AGENTS.md`. Set **Project instructions** to `claude-md-and-agents-md` (or `@AGENTS.md` import) to keep both. [Memory and rules](02-memory-and-rules.md).

</details>

<details>
<summary>A `PreToolUse` hook crashes and exits with code 1. Did it block the Bash command?</summary>

No. Exit code `1` without blocking JSON is a non-blocking error. Exit code **`2`** (with a reason on `stderr`)—or exit `0` with `hookSpecificOutput.permissionDecision: "deny"`—blocks the call. [Hooks and sandboxing](09-hooks-and-sandboxing.md).

</details>

<details>
<summary>You run `claude -p` in an untrusted repository without `--bare`. What can execute automatically?</summary>

Without `--bare`, `claude -p` discovers and runs project hooks in `.claude/settings.json` and connects MCP servers in `.mcp.json` without a trust prompt. Passing `--bare` skips auto-discovery (and requires `ANTHROPIC_API_KEY` instead of subscription login). [Parallel and headless](10-parallel-and-headless.md).

</details>

### Get a personal learning path

Paste this into Claude Code from the course directory (or any chat with the lesson table above).

```text
Use the ten lesson titles and practice goals to give me a placement
quiz. Ask one scenario at a time. Cover CLAUDE.md/AGENTS.md,
evidence and Plan Mode, checkpoints, hooks exit codes, and headless
CI. Wait for my answer before explaining the trade-off. After five
questions, recommend the two lessons that would help me most and one
exercise to prove I have improved.
```

## Copy into your project

| File | How to use it |
| --- | --- |
| [CLAUDE.md example](templates/CLAUDE.example.md) | Merge the relevant rules and verification commands into your project's `CLAUDE.md`. |
| [Path-scoped rule example](templates/buff-rules.example.md) | Copy into `.claude/rules/buff-state.md` to load only on matching status-effect files. |
| [Handoff](templates/handoff.md) | Fill in the blanks for a bug ticket, a fresh chat, or another teammate. |
| [Buff-stacking review skill](templates/review-buff-stacking/SKILL.md) | Copy into `.claude/skills/review-buff-stacking/` in a practice checkout ([lesson 06](06-skills-and-commands.md)). |
| [Read-only custom subagent](templates/buff-auditor.md) | Copy into `.claude/agents/buff-auditor.md` in a practice checkout ([lesson 07](07-subagents.md)). |
| [Settings + hooks](templates/settings.example.json) | Copy `session-rev-hook.mjs` and optionally `block-destructive-hook.mjs` into `.claude/hooks/` and merge `settings.example.json` into `.claude/settings.json` ([lesson 09](09-hooks-and-sandboxing.md)). |
| [Headless report schema](templates/report-schema.json) | Pass to `claude -p --output-format json --json-schema` ([lesson 10](10-parallel-and-headless.md)). |
| [Replay, source, and checks](lab/) | Run from a disposable checkout. The starter deliberately contains the stacking and drift bugs. |

The lab uses synthetic data. Opening this repository leaves your `~/.claude/` configuration untouched.

## Take it into a game (and compare all three tools)

- For a new game, connect your status replay to [an isolated test scene](../game-development.md#3-make-a-sandbox) before adding particle effects or HUD bars.
- For a port, record the same input ticks on both builds and use [the parity checklist](../reverse-engineering-and-porting.md#parity-verification-checklist).
- Compare sibling guides on this repo: [Codex & ChatGPT](../codex-and-chatgpt/README.md) (delivery double-payout lab) and [Google Antigravity](../antigravity/README.md) (crafting double-refund lab + `/browser` workbench), plus the three-way table in [reference.md](reference.md#compare-codex-antigravity-and-claude-code).

The 10-module layout takes inspiration from [luongnv89/claude-howto](https://github.com/luongnv89/claude-howto). The buff-stacking case, scripts, and exercises were written for this repository.

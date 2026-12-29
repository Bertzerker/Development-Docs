# 07 · Delegate with custom subagents

[Course](README.md) · 10 minutes · **Claude Code** · [Next → MCP and plugins](08-mcp-and-plugins.md)

Reading huge logs, scanning dozens of C++/C# files, or tracing save callers fills your main context window fast. **Subagents** run that side work in an isolated context window with restricted tools and return only a concise summary. [Subagents docs](https://code.claude.com/docs/en/sub-agents)

## 1. Built-in vs. custom subagents

Claude Code ships built-in helpers:

- **`Explore`** — Fast read-only search/analysis (excludes `Edit`, `Write`, `NotebookEdit`). Starts without `CLAUDE.md` to stay lean.
- **`Plan`** — Read-only planning helper used in Plan Mode.
- **`General-purpose`** — Full toolset for complex multi-step tasks.

Create a **custom subagent** under `.claude/agents/` (project) or `~/.claude/agents/` (personal) when you repeat the same specialist role with strict tool boundaries.

## 2. Try a read-only `buff-auditor`

Copy [templates/buff-auditor.md](templates/buff-auditor.md) into `.claude/agents/buff-auditor.md` in your practice checkout:

```markdown
---
name: buff-auditor
description: Read-only specialist that audits status-effect code and playtest traces for unintended stacking, skipped refreshes, derived-stat drift, or checkpoint mutation.
tools: Read, Grep, Glob
model: sonnet
---
```

Run two independent checks without polluting your main thread:

```text
Use two read-only subagents. Do not edit files.
- Use buff-auditor to trace haste through applyBuff, JSON reload, and
  tickBuffs in claude-code/lab.
- Use Explore to find the shortest sequence that exposes a
  skip-without-refresh guard (lesson 05) using only playtest data.
Combine both answers and name the first test I should run.
```

> **Context & cost tips**
> - Every subagent request counts toward your plan usage. Use `model: haiku` or `model: sonnet` for routine exploration and audits.
> - Keep `description` fields crisp: if combined custom subagent descriptions exceed **15,000 tokens**, Claude Code warns on startup. Move detail into the Markdown body, which loads only when invoked.
> - Subagent file edits usually do **not** enter the parent session's `/rewind` checkpoints—keep audit subagents read-only (`Read, Grep, Glob`) and use Git for recovery.

<details>
<summary>Self-check · Should `buff-auditor` include `Bash` in `tools:` if it only needs to inspect code?</summary>

Only if it must execute `node replay.mjs` or `node --test`. Leaving `Bash` out keeps the auditor strictly read-only at the tool layer.

</details>

[← Skills and commands](06-skills-and-commands.md) · [Next → Connect MCP servers and plugins](08-mcp-and-plugins.md)

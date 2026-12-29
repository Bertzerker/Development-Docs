# 02 · `CLAUDE.md`, `AGENTS.md`, and rules

[Course](README.md) · 10 minutes · **Claude Code** · [Next → Evidence and Plan Mode](03-evidence-and-plan.md)

Every Claude Code session starts with an empty context window. Two mechanisms carry knowledge forward: **instruction files** you write (`CLAUDE.md`, `AGENTS.md`, `.claude/rules/*.md`) and **auto memory** Claude maintains itself (`MEMORY.md`, first 200 lines or 25 KB loaded). Neither is an enforced security boundary—they are context. [Memory docs](https://code.claude.com/docs/en/memory)

## 1. Choose the right scope

| Scope | Path | Use for |
| --- | --- | --- |
| **User global** | `~/.claude/CLAUDE.md` | Personal style/tooling preferences across all projects. |
| **Project shared** | `./CLAUDE.md` or `./.claude/CLAUDE.md` | Team-shared commands, architecture, invariants (<200 lines). |
| **Project local** | `./CLAUDE.local.md` (gitignored) | Personal sandbox URLs or notes for this repo. |
| **Path-scoped rules** | `.claude/rules/*.md` (`paths:` frontmatter) | Rules loaded only when Claude reads/edits matching files. |
| **Cross-tool repo rules** | `./AGENTS.md` | Shared across Codex, Antigravity, and Claude Code (`v2.1.277+`). |

```mermaid
flowchart TD
    M["Managed policy CLAUDE.md"] --> U["~/.claude/CLAUDE.md"]
    U --> P["Project CLAUDE.md / AGENTS.md<br/>(and parent dirs above cwd)"]
    P --> R[".claude/rules/*.md<br/>(paths: matched on Read/Edit/Write)"]
    R --> A["Auto memory MEMORY.md<br/>(first 200 lines / 25 KB)"]
```

## 2. Try `CLAUDE.md` and a `paths:` rule

In your **practice checkout** only:

1. Copy [templates/CLAUDE.example.md](templates/CLAUDE.example.md) to `claude-code/lab/CLAUDE.md` (or run `/init` — set `CLAUDE_CODE_NEW_INIT=1` first for the interactive proposal flow).
2. Copy [templates/buff-rules.example.md](templates/buff-rules.example.md) to `claude-code/lab/.claude/rules/buff-state.md`.

Notice `paths:` is the **only** frontmatter key Claude Code reads in `.claude/rules/*.md`:

```yaml
---
paths:
  - "**/buff*.mjs"
  - "**/status*.mjs"
---
```

> **Two subtle traps**
> 1. **Windows `@path` imports** require forward slashes (`@C:/Users/me/docs/rules.md`) and backslash-escaped spaces; quoted paths are skipped.
> 2. **`sed -i` / Bash edits** do *not* trigger `paths:` rules—only `Read`, `Write`, `Edit`, and read-like Bash commands (`cat`, `head`) do.

Start a fresh session in `claude-code/lab/`, run `/context all` to verify loaded **Memory files**, then ask:

```text
Before editing anything, list the active instruction files, protected
files, replay command, and test command for this folder. Make no edits.
```

## 3. Watch out for the `AGENTS.md` trap

By default (**Project instructions** = `claude-md-or-agents-md`), Claude Code reads `AGENTS.md` **only if no `CLAUDE.md`, `.claude/CLAUDE.md`, or `CLAUDE.local.md` exists** in your working directory or above it. Adding a personal `CLAUDE.local.md` silently stops `AGENTS.md` from loading!

- **Keep both active**: set **Project instructions** in `/config` to `claude-md-and-agents-md`, *or* explicitly add `@AGENTS.md` inside `CLAUDE.md`.
- **Audit stale/conflicting rules**: run `/doctor prompt-audit` (`v2.1.283+`) to catch outdated instructions, dead commands, or contradictions across `CLAUDE.md`, `AGENTS.md`, rules, skills, and subagents before editing.

<details>
<summary>Self-check · You put "Never edit files outside lab/" in CLAUDE.md. Is that enforced?</summary>

No. `CLAUDE.md` is guidance, not enforcement. Use permission rules, Bash `/sandbox`, or a blocking `PreToolUse` hook (`exit 2`) to enforce hard boundaries. [Hooks and sandboxing](09-hooks-and-sandboxing.md).

</details>

[← First fix](01-first-fix.md) · [Next → Read a trace and plan before editing](03-evidence-and-plan.md)

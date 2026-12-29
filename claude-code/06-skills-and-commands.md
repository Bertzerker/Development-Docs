# 06 · Skills and merged custom commands

[Course](README.md) · 10 minutes · **Claude Code** · [Next → Subagents](07-subagents.md)

In current Claude Code, **custom commands have been merged into skills**. Existing `.claude/commands/*.md` files still work, but new reusable workflows belong in `.claude/skills/<name>/SKILL.md` so you can bundle reference files or scripts and load bodies on demand. [Skills docs](https://code.claude.com/docs/en/skills)

## 1. Install the buff-stacking review skill

1. Inspect [templates/review-buff-stacking/SKILL.md](templates/review-buff-stacking/SKILL.md).
2. In your **practice checkout**, copy the folder `claude-code/templates/review-buff-stacking` into `.claude/skills/review-buff-stacking`.
3. Confirm the file lives at `.claude/skills/review-buff-stacking/SKILL.md`.

Invoke it directly with `/review-buff-stacking` (or let Claude activate it automatically when reviewing status-effect code):

```text
/review-buff-stacking Review buff.mjs and playtest.csv. Base speed is
100; matching sources refresh duration without stacking. Keep the
review read-only and separate defects in current code from archived
CSV rows.
```

> **Control who invokes a skill** — Add `disable-model-invocation: true` in YAML frontmatter when a skill (like a release or deploy checklist) should run **only** when you type `/<name>` manually.

## 2. Know the bundled skills worth using

Claude Code ships several prompt-based bundled skills out of the box:

| Command | Use it for |
| --- | --- |
| `/doctor` | Check install health, unused extensions, `CLAUDE.md` bloat, and usage tips. |
| `/doctor prompt-audit` | Audit instruction files for outdated/conflicting rules (`v2.1.283+`). |
| `/code-review` | Review diffs for defects and missing tests. |
| `/debug` | Structured troubleshooting of failing behavior or logs. |
| `/run-skill-generator` → `/run` / `/verify` | Record and reuse how to build, launch, and verify your app/game. |
| `/batch` · `/loop` | Bulk changes or recurring in-session wakeups. |

> **Pre-commit shortcut** — If you place a project or personal skill named `verify` or `simplify` (without `disable-model-invocation: true`), Claude Code (`v2.1.286+`) instructs Claude to run it before committing non-doc/non-test changes.

## 3. Test three boundaries

- **Starter code** — Expect findings on duplicate `haste` stacking, drifted `speed`, and `remaining` `10|20`.
- **Fixed code** — The old `playtest.csv` still shows `140`. The review should ask for or cite a fresh `node replay.mjs` run instead of calling the fix broken.
- **Unrelated task** — Ask for three potion icon names without mentioning the skill. It should stay silent; if it triggers, tighten `description`.

**Cross-tool note** — Both `.claude/skills/` and `.agents/skills/` follow the [Agent Skills](https://agentskills.io) standard, so you can share the core `SKILL.md` across Claude Code, Codex, and Antigravity.

<details>
<summary>Self-check · Should `review-buff-stacking` assume matching sources always refresh instead of stack?</summary>

No. A poison DoT might intentionally stack up to 5 charges while haste refreshes duration. The skill checks code *against* the declared rule and flags ambiguity for the owner.

</details>

[← Review](05-review.md) · [Next → Delegate with custom subagents](07-subagents.md)

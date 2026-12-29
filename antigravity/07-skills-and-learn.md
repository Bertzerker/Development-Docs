# 07 · Capture fixes with `/learn` and skills

[Course](README.md) · 10 minutes · **App, CLI, IDE** · [Next → MCP, plugins, and hooks](08-mcp-plugins-hooks.md)

The same review keeps coming back for crafting cancels, shop refunds, and skill respecs. Instead of re-explaining the checklist in every chat, package the *procedure* in an **Agent Skill**—and let `/learn` capture hard-won corrections from live sessions.

## 1. Try `/learn` after a real correction

Antigravity does not remember past conversations. When you catch a mistake in a session—say, the agent ran `npm test` in a folder with no `package.json`, or forgot to restart `workbench.mjs`—run:

```text
/learn
```

Or pass the exact lesson directly:

```text
/learn in antigravity/lab run node --test acceptance.mjs and restart workbench.mjs before /browser checks
```

`/learn` **never edits configuration files immediately**. It classifies the lesson as either a **rule** (short invariant) or a **skill** (multi-step procedure), prefers updating an existing file over creating duplicates, and opens a reviewable **`learning_proposal.md`** artifact. Leave inline comments if you want a narrower scope, and approve only when it looks right. [Learn command](https://antigravity.google/docs/commands/learn)

## 2. Inspect a complete skill

Read [templates/review-craft-refund/SKILL.md](templates/review-craft-refund/SKILL.md). It uses the open Agent Skills format: YAML frontmatter (`name`, `description`) followed by plain Markdown instructions. Notice two details that prevent noisy activation:

- **Progressive disclosure** — Antigravity sees only `name` and `description` on every turn (sharing a 20,000-token customization budget). It loads the full body only when the task matches or you run `/review-craft-refund`.
- **Negative triggers** — The description explicitly states `"Don't use for balance tuning, art assets, or unrelated gameplay changes."` so the skill stays quiet on unrelated prompts.

| Check in `review-craft-refund` | Bug it catches |
| --- | --- |
| Repeat cancel across reload | Receipts dropped during serialization or held only in memory. |
| Queue a second valid order (same item), then replay the first cancel | Guarding by item type or `pending.length === 0`. |
| Second independent save + spoofed `cost` | Global receipt sets or trusting caller-supplied refund amounts. |

## 3. Enable it in your practice checkout

1. Copy `antigravity/templates/review-craft-refund` to `.agents/skills/review-craft-refund` inside your practice checkout (keep the folder directly inside `skills/`—Antigravity scans only one level deep).
2. Confirm the file lives at `.agents/skills/review-craft-refund/SKILL.md`.
3. In the **App**, Antigravity rereads skills before your next message. In the **CLI**, run `/skills reload` and verify it appears in `/skills`.

Invoke it explicitly as a slash command (unless `disable-slash-command: true` is set):

```text
/review-craft-refund Review craft.mjs and playtest.csv. Starting scrap is
100 and each order ID refunds once per save while pending. Keep the
review read-only. Separate defects in current code from old trace rows.
```

[Agent skills](https://antigravity.google/docs/skills)

## 4. Test three boundaries

- **Starter code** — Expect a defect on the unconditional refund in `cancel` (first divergence at step 4, final scrap 130).
- **Fixed code** — The archived `playtest.csv` still shows 130. The skill should ask for or cite a fresh `node replay.mjs` run instead of declaring the patch broken.
- **Unrelated task** — Ask for three medkit flavor descriptions without naming the skill. It should **not** trigger a refund review; if it does, tighten `description`.

> **Cross-tool tip** — Keep shared team skills in `<repo>/.agents/skills/` (works in both Antigravity and Codex!). Use `~/.gemini/config/skills/` for personal Antigravity skills across all projects.

<details>
<summary>Self-check · Should the skill hard-code "always refund once per save"?</summary>

No. An account-wide store purchase uses a different identity boundary than a per-character crafting queue. A reusable skill asks *which identity owns the receipt* before flagging code.

</details>

[← Review](06-review.md) · [Next → Connect MCP servers, plugins, and hooks](08-mcp-plugins-hooks.md)

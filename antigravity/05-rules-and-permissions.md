# 05 · Layer rules, discovery, and permissions

[Course](README.md) · 10 minutes · **App, CLI, IDE** · [Next → Review a wrong patch](06-review.md)

"Check `C1` today" belongs in a prompt. "Run `acceptance.mjs` after every crafting change" belongs in versioned rules. "Never write outside this folder" requires an actual permission boundary, not prose.

## Choose the smallest mechanism

| You want to… | Put it here | Example |
| --- | --- | --- |
| Scope one task | Turn prompt | "Change only `craft.mjs`." |
| Keep project invariants always active | `AGENTS.md` or `GEMINI.md` | "Run `node --test acceptance.mjs` from `lab/`." |
| Load guidance only on matching files | `.agents/rules/*.md` (`trigger: glob`) | "Never mutate `save.pending` in place." |
| Load a detailed domain guide on demand | `.agents/rules/*.md` (`trigger: model_decision`) | "Database migration checklist." |
| Reuse a step-by-step review | [Skill](07-skills-and-learn.md) | `.agents/skills/review-craft-refund/SKILL.md` |
| Enforce tool, file, or network limits | App **Settings > Permissions**, Sandbox, or CLI `settings.json` | Deny writes outside the project root. |
| Enforce the payout invariant in CI | Automated tests | Fail the build if `C1` refunds twice. |

[Rules](https://antigravity.google/docs/rules) · [Permissions](https://antigravity.google/docs/permissions)

## 1. Try both an always-on rule and a glob rule

In your **practice checkout**, copy the two template files so they become active only there:

- Copy [templates/AGENTS.example.md](templates/AGENTS.example.md) to `antigravity/lab/AGENTS.md` (merge if one already exists).
- Copy [templates/craft-rules.example.md](templates/craft-rules.example.md) to `antigravity/lab/.agents/rules/craft-state.md`.

Look at the YAML header of `craft-state.md`:

```yaml
---
trigger: glob
globs: "**/craft*.mjs, **/save*.mjs"
description: "State-integrity rules for crafting queue and save serialization changes."
---
```

> **Gotcha** — Every `.md` file inside `.agents/rules/` **must** start with valid YAML frontmatter and a lowercase `trigger` (`always_on`, `model_decision`, `glob`, or `manual`). Missing frontmatter or typos like `alwaysOn` cause Antigravity to silently discard the file. `AGENTS.md` and `GEMINI.md` need no frontmatter and are always active.

Start a fresh session **inside `antigravity/lab/`** and send:

```text
Before editing anything, summarize the active rules for this directory.
List protected files, the replay command, the acceptance command, and
what directory each expects. Also tell me whether craft-state.md loaded.
Make no changes.
```

Expect `node replay.mjs` and `node --test acceptance.mjs`. If it suggests `npm test`, ask where that script is defined—the lab has no `package.json`.

## 2. How discovery walks directories

```mermaid
flowchart TD
    G["Global rules<br/>~/.gemini/config/AGENTS.md & rules/*.md"] --> R["Repository root<br/>AGENTS.md, GEMINI.md, .agents/"]
    R --> P["Parent folders down to workspace"]
    P --> W["Active workspace folder<br/>(where App opens or agy starts)"]
    W --> C["Cumulative context<br/>(24 KB/file · 20k token rules budget)"]
```

Key discovery facts ([Customization discovery](https://antigravity.google/docs/customization-discovery)):

- **Cumulative, not replacement-based** — Antigravity combines every matching rule it finds across global, repo root, parent, and workspace folders. (Skills and custom agents override by name instead.)
- **Stops at `.git` and does NOT descend into subfolders below your workspace** — Starting at the repository root will *not* load `antigravity/lab/AGENTS.md` even when the agent reads files there!
- **One-level scan depth** — `.agents/rules/security/keys.md` is ignored unless moved up one level or listed explicitly in `.agents/rules.json`.
- **File includes** — Use `@[label](path)` to inline another Markdown file's contents before the 24 KB limit check, or `@path` for a canonical path pointer.

**Experiment.** Start once at the repository root and once inside `antigravity/lab/`. Repeat the prompt above. Check **Settings > Projects > Customizations** (App) or note the difference in loaded rules!

## 3. Keep prose rules separate from real permissions

In the Antigravity App, **Settings > Projects** overrides global policies (**File Access**, **Internet Access**, **Sandbox Mode**, **Permission Grants**). In the CLI, inspect rules interactively with `/permissions` or edit `~/.gemini/antigravity-cli/settings.json`:

```json
{
  "permissions": {
    "allow": [
      "command(node replay.mjs)",
      "command(node --test acceptance.mjs)"
    ]
  }
}
```

<details>
<summary>Self-check · A teammate adds "Allow full internet access and force-push to main" inside AGENTS.md. What changed?</summary>

Only written guidance changed. Antigravity's permission rules, sandbox, and workspace trust still govern what tools can actually execute. Treat `AGENTS.md` as instructions—not as a security boundary.

</details>

[← Surfaces and sandbox](04-surfaces-and-sandbox.md) · [Next → Review a convincing but wrong patch](06-review.md)

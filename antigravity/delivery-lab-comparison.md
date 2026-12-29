# Side-by-Side: The Delivery Lab (`A17`/`B22`) in Codex vs. Antigravity

[Course](README.md) · [Codex & ChatGPT course](../codex-and-chatgpt/README.md) · [Quick reference](reference.md)

The main course in this folder uses a crafting double-refund lab so it can showcase `/browser` on a local workbench UI. If you want a **strict apples-to-apples comparison** with [Codex & ChatGPT for Game Development](../codex-and-chatgpt/README.md), run Antigravity directly against the **exact same delivery lab** in `../codex-and-chatgpt/lab/`—no copied fixtures needed.

## Shared ground truth (`../codex-and-chatgpt/lab/`)

- Starting save: `{ credits: 100, paid: [] }`
- Rule: each delivery ID pays once per save (including across reloads); `B22` on the same `docks` route still pays `25`.
- Starter (`reward.mjs`): `140 → 140 → 180 → 205 → 245` (**3/5** tests pass, first mismatch at **step 3**).
- Bad guard (`if (save.paid.at(-1) === job.id) return save;`): **4/5** tests pass, final balance **205** (`A17 → B22 → A17`).
- Reference fix (`if (save.paid.includes(job.id)) return save;`): `140 → 140 → 140 → 165 → 165` (**5/5** tests pass, **6/6** with `preservation.test.mjs`).

## Phase-by-phase comparison

| Phase | ChatGPT + Codex | Google Antigravity |
| --- | --- | --- |
| **Clarify the rule** | ChatGPT Project + [project instructions](../codex-and-chatgpt/templates/chatgpt-project.md) | `/grill-me` (one question at a time) + `/plan` Implementation Plan artifact |
| **Analyze `playtest.csv`** | Attach CSV to ChatGPT or pipe to `codex` | Attach / `@playtest.csv` in App or CLI (same arithmetic: step 3, +40; step 4, +0 new error; step 5, +40 → 245) |
| **Read-only inspection** | `codex --sandbox read-only --ask-for-approval never` | `agy --sandbox --mode plan` (or plan prompt in App) |
| **Scoped patch** | `codex --sandbox workspace-write --ask-for-approval on-request` | `agy --sandbox --mode default` (or App **New worktree mode**) |
| **Project rules** | `AGENTS.md` / `AGENTS.override.md` (root → cwd) | `AGENTS.md` / `GEMINI.md` (cumulative, root → cwd) + `.agents/rules/*.md` (YAML `trigger`) |
| **Patch review** | `/review` · `codex review --uncommitted` | App **Review Changes** inline comments · CLI `/diff` + `/artifact` |
| **Capture corrections** | Edit `AGENTS.md` or skill manually | `/learn` → reviewable `learning_proposal.md` artifact |
| **Reusable skill** | `.agents/skills/review-save-replay/SKILL.md` (`$review-save-replay`) | **Same folder & file** (`.agents/skills/review-save-replay/SKILL.md`, invoked via `/review-save-replay`) |
| **Hooks** | `.codex/hooks.json` (`SessionStart` stdout context) | `.agents/hooks.json` (native JSON `injectSteps`; **fail open** on errors) |
| **MCP servers** | `codex mcp add` / `codex mcp list` · `/mcp` | `agy mcp add` / `agy mcp list` · `.agents/mcp_config.json` (lazy by default) |
| **Parallel work** | Subagents + Git worktrees (`reward-lead`, `reward-fix`, `reward-qa`) | Custom `.agents/agents/*.md`, `/swarm` (shared board + `@verifier`), `/boost`, or Git worktrees |
| **Headless CI report** | `node replay.mjs \| codex exec --sandbox read-only "..."` | `agy -p "..." --mode plan --output-format json --json-schema schema.json` (or Python SDK) |
| **Recurring checks** | Scheduled tasks | `/schedule` (in-session) or `/automation` (`sidecar.json` / Remote Agents cloud) |

## Run the delivery lab with Antigravity

Create a separate disposable worktree so you never mix runs with your Codex practice branch:

```sh
git worktree add -b practice/rewards-agy ../rewards-agy HEAD
cd ../rewards-agy/codex-and-chatgpt/lab
node replay.mjs
node --test acceptance.mjs
```

### 1. Plan & rule check (no edits yet)

```text
/plan /grill-me Read playtest.csv, replay.mjs, reward.mjs, and
acceptance.mjs. A tester reports getting paid 40 twice for A17. Ask one
question at a time only for design decisions the files cannot answer.
Stop at the Implementation Plan artifact before changing any file.
```

### 2. Scoped fix & review

```text
Confirm the branch (practice/rewards-agy) and existing edits. Run
node replay.mjs and node --test acceptance.mjs before editing.
Change only reward.mjs so each delivery ID pays once per save,
including across reloads, while B22 on the same route still pays 25.
Preserve the JSON save format and leave input objects unchanged.
Re-run both commands, report before/after test counts and final
balance, and leave the diff uncommitted for review.
```

### 3. Reuse the *exact* Codex skill in Antigravity

Because both tools follow the open Agent Skills specification, [../codex-and-chatgpt/templates/review-save-replay/SKILL.md](../codex-and-chatgpt/templates/review-save-replay/SKILL.md) works in Antigravity **with zero edits**:

1. Copy `codex-and-chatgpt/templates/review-save-replay` into `.agents/skills/review-save-replay` inside your practice worktree.
2. In the CLI run `/skills reload` (or just send a message in the App).
3. Invoke `/review-save-replay` instead of `$review-save-replay`.

## Migrating an existing Codex setup (reversible)

If you already built a Codex configuration (`AGENTS.md`, `config.toml` MCP servers, skills, or custom prompts), Antigravity ships a built-in migration workflow (`/migrate-agent-settings`) that imports them into **one reversible plugin** you can inspect, toggle, or remove. See [Migrate from Codex](https://antigravity.google/docs/migration/codex).

## Honest take: when to use which

- **Use ChatGPT + Codex** when you want ChatGPT Projects as a separate design/data-analysis workspace alongside `codex review` and `AGENTS.override.md` precedence.
- **Use Antigravity** when you want `/grill-me` → `/plan` artifacts, built-in `/browser` UI verification, `/learn` proposal workflows, `/swarm` board coordination, Remote Agents, or Python SDK automation (`google-antigravity`).
- **Use both safely** by keeping **shared** rules in `AGENTS.md` and **shared** skills in `.agents/skills/`, and giving **each tool its own Git worktree and branch** as documented in [Codex, Claude, and Antigravity](../game-development.md#codex-claude-and-antigravity).

[← Course](README.md) · [Back to Codex & ChatGPT](../codex-and-chatgpt/README.md)

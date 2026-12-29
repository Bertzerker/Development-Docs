# 09 · Delegate with subagents, `/swarm`, and worktrees

[Course](README.md) · 20 minutes · **App, CLI** · [Next → Release checks and automations](10-release.md)

For a five-line fix in `craft.mjs`, one focused session beats a fleet of agents. Parallelism pays off when questions or file ownership split cleanly—and every writer gets its own isolated checkout.

## Pick the lightest pattern

| Pattern | Best for | Coordination |
| --- | --- | --- |
| **Single chat** | Tightly coupled bug fixes in 1–2 files. | One context window, lowest quota use. |
| **Subagents** | Focused background reads, audits, or browser checks. | Clean context per child; reports back to parent. |
| **`/boost`** *(paid plans)* | One hard, tangled bug (race condition, tricky math). | Iterative implement → challenge → verify rounds. |
| **`/swarm`** *(preview)* | Independent files or tracks needing parallel edits + review. | Named workers + `@verifier` + `@monitor` on one shared board. |
| **`/teamwork`** *(paid plans)* | Multi-milestone migrations or broad campaigns. | Scoping interview, specialist roles, audit gates. |

[Subagents](https://antigravity.google/docs/subagents) · [Swarm](https://antigravity.google/docs/swarm) · [Boost](https://antigravity.google/docs/boost)

## 1. Define a read-only custom subagent

Copy [templates/refund-auditor.md](templates/refund-auditor.md) into `.agents/agents/refund-auditor.md` in your practice checkout. It restricts the worker to `read_file`, `run_command`, and `send_message` with `commandExecutionPolicy: sandbox` and `model: flash`.

> **Gotcha** — Double-check every tool name in YAML `tools:` (`read_file`, `edit_file`, `write_file`, `run_command`, `send_message`). A misspelled or retired tool name can cause the subagent to hang.

Invoke two read-only checks in parallel (or run them sequentially in one chat if conserving quota):

```text
Use two read-only subagents. Do not edit files or publish.
- Subagent A (use refund-auditor): trace save.canceled through JSON
  serialization and reload in antigravity/lab.
- Subagent B: find the shortest replay that breaks the
  save.pending.length === 0 guard in lesson 06.
Reconcile both answers and tell me the single check to run first.
```

**Expected synthesis** — JSON round-tripping keeps `canceled` intact; `queue C1 → cancel C1 → queue C2 → cancel C1` breaks the `pending.length` guard without any reload.

## 2. Coordinate parallel edits with `/swarm`

When files are cleanly disjoint, `/swarm` creates a coordinator, named workers, a `@verifier`, and a `@monitor` that sleeps until the team stalls. Every worker uses its own agent loop (and quota), so keep worker count proportional to real independence and ask for a lighter model on routine work.

```text
/swarm Work only in antigravity/lab.
- @fixer owns only craft.mjs (fix cancel to check pending and canceled,
  use stored pending cost, preserve inputs).
- @qa owns only preservation.test.mjs (test canceling C1 while C2 is
  pending with a spoofed cost of 999 and check checkpoint immutability).
- @verifier runs node replay.mjs and
  node --test acceptance.mjs preservation.test.mjs after both report.
Keep playtest.csv, replay.mjs, and acceptance.mjs untouched. Leave all
changes uncommitted.
```

Watch live progress via **Open the Swarm UI** (**Board**, **Members**, **Graph** tabs) in the App, or `/swarm board` (`Alt+S`) in the CLI.

## 3. Isolate writers with Git worktrees

For multi-tool teams (matching [Codex, Claude, and Antigravity](../game-development.md#codex-claude-and-antigravity)) or longer parallel branches, give **every writing session** its own branch and worktree from the same clean committed starter:

```sh
git status --short --branch
git rev-parse HEAD
git worktree add -b practice/craft-lead ../craft-lead HEAD
git worktree add -b practice/craft-fix ../craft-fix HEAD
git worktree add -b practice/craft-qa ../craft-qa HEAD
git worktree list
```

```mermaid
flowchart TD
    S["Same committed starter"] --> F["craft-fix/<br/>craft.mjs"]
    S --> Q["craft-qa/<br/>preservation.test.mjs"]
    S --> L["craft-lead/<br/>integration"]
    F --> R["Review both diffs and SHAs"]
    Q --> R
    R --> L
    L --> V{"Replay = 70 and<br/>6/6 tests pass?"}
    V -- No --> W["Send failure back to its owner"]
    V -- Yes --> H["Human reviews combined change"]
```

In the Antigravity App, **New worktree mode** provisions an isolated Git worktree automatically when starting a conversation on a Git project. Remember runtime isolation too: if two worktrees both run [workbench.mjs](lab/workbench.mjs), start them with different `PORT` values (e.g., `PORT=4173` and `PORT=4174`).

Once each worker reviews and commits only its assigned file locally, integrate sequentially inside `craft-lead/`:

```sh
git status --short --branch
git diff --stat HEAD...practice/craft-fix
git diff --stat HEAD...practice/craft-qa
git merge --ff-only practice/craft-fix
git merge --no-edit practice/craft-qa
cd antigravity/lab
node replay.mjs
node --test acceptance.mjs preservation.test.mjs
```

Expect final scrap **70** and **6/6 passing**. Stop immediately if any diff touches unexpected files or a merge conflicts.

<details>
<summary>Self-check · Two worktrees never touch the same file, yet their runs corrupt each other. Why?</summary>

Git worktrees isolate tracked source files—not runtime resources. Shared OS save folders, databases, temp files, or identical localhost ports (`4173`) still collide unless separated per worker.

</details>

[← MCP, plugins, and hooks](08-mcp-plugins-hooks.md) · [Next → Release checks, headless CI, and automations](10-release.md)

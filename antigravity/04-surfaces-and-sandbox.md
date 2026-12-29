# 04 · Choose a surface and sandbox

[Course](README.md) · 15 minutes · **App, CLI, IDE, Remote** · [Next → Rules and permissions](05-rules-and-permissions.md)

You have a rule and a reproduction. Before letting an agent edit anything, decide *which* Antigravity surface runs it, *which* folder or worktree it opens, and *which* permissions restrict it.

## Choose a surface

| Surface | Best first task | Confirm before editing |
| --- | --- | --- |
| **Antigravity App** | Multi-folder projects, visual diffs, side-panel `/browser`, and parallel worktrees. | **Local mode** vs. **New worktree mode**, project folder, and permission preset. |
| **Antigravity CLI (`agy`)** | Terminal-first triage, scripted `agy -p` checks, and SSH sessions. | Current working directory, `--mode`, `--sandbox`, and `agy --version`. |
| **IDE / extensions** | Inline diffs and localized refactors (VS Code, JetBrains, Visual Studio, Zed, Xcode, Eclipse). | Workspace root and open file context. |
| **Remote Agents / Mobile** | Cloud-hosted runs on a GitHub repo or steering your paired desktop via Remote Control. | Branch/commit pushed to remote; local uncommitted edits are invisible to cloud runs. |

[Choose your Antigravity](https://antigravity.google/docs/overview) · [Projects](https://antigravity.google/docs/projects) · [Terminal sandbox](https://antigravity.google/docs/sandbox)

## 1. Start with a read-only map

Open your practice `lab/` checkout. From the **shell**, inspect the repo and launch `agy` sandboxed in `plan` mode (or open the project in the App and pick a read-only plan prompt):

```sh
git rev-parse --show-toplevel
git status --short --branch
node --version
agy --version
agy --sandbox --mode plan
```

Wait for the TUI, then send this message inside Antigravity:

```text
Map the lab from replay input to saved scrap. Cite the file and
function for every state transition. Name the test in acceptance.mjs
that isolates a late repeat without reloading. List which commands you
actually ran versus what you only inferred from reading code. Do not
edit files or call external tools.
```

Expect a trace from `script` in `replay.mjs` through `queue` and `cancel` in `craft.mjs`. The reload step is a `JSON.parse(JSON.stringify(save))` round trip. A trustworthy answer separates *executed* checks from static code reading.

## 2. Check execution modes and sandboxing

In the CLI, press `Shift+Tab` to cycle modes (`default` → `accept-edits` → `auto` → `plan`; `auto` only where available) or pass `--mode` on startup. [Modes](https://antigravity.google/docs/cli/modes)

| Mode | What it allows without prompting | Good for |
| --- | --- | --- |
| `plan` | Read-only exploration and plan drafting. | Audits, tracing, and design scoping. |
| `default` | Asks before edits and risky shell commands. | Careful patches on unfamiliar code. |
| `accept-edits` | Applies workspace edits without pausing; still gates commands. | Focused refactors once the plan is approved. |
| `auto` | Runs edits and safe/sandboxed commands; pauses for risky or irreversible actions. | Trusted local repos with OS sandbox enabled. |

## 3. Switch to editing deliberately

Exit the read-only session (`Ctrl+D` or `/exit`) and start a fresh scoped session in `lab/`:

```sh
agy --sandbox --mode default
```

```text
Reproduce the double refund in this lab with node replay.mjs and
node --test acceptance.mjs. Edit only craft.mjs so each order ID
refunds once per save while pending, using the stored pending cost.
Keep signatures, JSON fields, and all fixture/test files unchanged.
Run both commands again and report the diff and any untested gaps.
```

Inspect the result visually in the App review pane, with `/diff` in the CLI, or with `git diff HEAD` and `git status --short` in your shell.

## Handy composer commands

Type `/` inside any chat composer to browse commands available in your version. [CLI reference](https://antigravity.google/docs/cli/reference)

| Command | Use it when… |
| --- | --- |
| `/model` · `/effort` | You want to pick a lighter or deeper model/thinking level for this task. |
| `/btw <question>` | You want a quick read-only side question without polluting the active thread. |
| `/diff` *(CLI)* | You want to inspect uncommitted changes and per-turn diffs. |
| `/artifact` *(CLI)* | You want to review, comment on, and approve plan or report artifacts. |
| `/context` *(CLI)* | You want to see what is consuming your context window. |
| `/compact` | A long conversation needs a checkpoint summary; keep durable decisions in files. |

<details>
<summary>Self-check · A Remote Agent run passes all tests, but your local game still shows 130 scrap. What do you compare first?</summary>

Compare commit SHA, uncommitted local edits, environment/Node version, active server restarts, and exact test command. Cloud Remote Agents only see committed repository state—not local uncommitted files or a stale local `workbench.mjs` process.

</details>

[← Evidence and `/browser`](03-evidence-and-browser.md) · [Next → Layer rules, discovery, and permissions](05-rules-and-permissions.md)

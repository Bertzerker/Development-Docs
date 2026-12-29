# 04 · Work in a checkout with Codex

[Course](README.md) · 15 minutes · **Codex** · [Next → Instructions](05-instructions.md)

You have a reproduction and a rule. The next question is which copy of the game the agent will inspect and which commands it can actually run.

## Choose a surface

| Surface | A good first task | Confirm before editing |
| --- | --- | --- |
| [Codex in the desktop app](https://learn.chatgpt.com/docs/quickstart) | Open the practice folder and review a small change. | Local folder or worktree, branch and working directory. |
| [CLI](https://learn.chatgpt.com/docs/codex/cli) | Reproduce an issue from the same terminal you use to test it. | Current directory, executable versions and permissions. |
| [IDE extension](https://learn.chatgpt.com/docs/codex/ide) | Ask about a selected function and inspect its callers. | Workspace root and which files the request refers to. |
| [Cloud environment](https://learn.chatgpt.com/docs/environments/cloud-environments) | Run a self-contained task against a remote checkout. | Available revision, build tools and fixtures. Local uncommitted changes may be missing. |

For a first terminal session, follow the [installation instructions](https://learn.chatgpt.com/docs/codex/cli) for your OS. Run `codex` and use the sign-in flow. The lab needs no API calls from the sample code.

## Start with a map

Use the [practice checkout](01-first-fix.md) and open the lab directory. For an inspection session in the CLI, run these **shell commands**.

```sh
git rev-parse --show-toplevel
git status --short --branch
node --version
codex --version
codex --sandbox read-only --ask-for-approval never
```

The last command starts an interactive session with read-only shell access and no approval requests. A blocked command stays blocked. Connected tools have their own permissions. Inspect what is connected before handing over private data. [Sandbox and approvals](https://learn.chatgpt.com/docs/agent-approvals-security)

**Inside Codex**, send the following message.

```text
Map the lab from replay input to saved credits. Cite the file and
function for each change of state. Find a case in acceptance.mjs that
separates loading from replay. Tell me which commands you could run
and what you only inferred. Do not edit files or call external tools.
```

Expect a trace from the ordered jobs in `replay.mjs` through `deliver` in `reward.mjs`. The reload is a JSON round trip. A healthy report distinguishes a read of the code from a test that actually ran.

## Switch to an edit deliberately

Finish the inspection session. In the same practice directory, start `codex --sandbox workspace-write --ask-for-approval on-request`. Provide the task again so the new session can stand alone. In the desktop app, check the selected folder and permission controls before sending it.

```text
Reproduce duplicate payouts in this lab. Keep the function signature,
JSON fields and existing tests. Edit only reward.mjs so every ID pays
once per save. Run the five acceptance checks and the replay before
and after. Show the diff, changed behavior and any untested boundaries.
If the behavior is already correct, verify it and leave the files alone.
```

For the GUI, read the diff in the review pane. From the terminal, verify with `git diff HEAD` and `git status --short`. The latter also reveals any new untracked files.

## Commands inside an interactive CLI session

Type `/` to see your version's menu. These commands belong in the Codex composer. Availability can vary between clients. [CLI slash commands](https://learn.chatgpt.com/docs/developer-commands?surface=cli)

| Command | Use it when… |
| --- | --- |
| `/status` | You want to confirm the session settings before work begins. |
| `/plan` | You need a plan for a multi-file change before editing. |
| `/diff` | You want to see the current edits. |
| `/review` | You want a second pass over a change. |
| `/compact` | A long conversation needs a shorter working summary. Keep essential decisions in files. |

<details>
<summary>Self-check · The cloud run passes, but the game still fails locally. Which comparison comes first?</summary>

Compare the revision, local edits, test inputs, runtime and command. A clean remote checkout can be missing the very fixture that reproduces your problem. Record them before changing the implementation.

</details>

[← Evidence](03-evidence.md) · [Next → Decide where instructions belong](05-instructions.md)

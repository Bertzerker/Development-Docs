# 04 · Checkpoints and `/rewind`

[Course](README.md) · 10 minutes · **Claude Code** · [Next → Review a wrong patch](05-review.md)

Every prompt you send in Claude Code creates a **checkpoint**—a snapshot of files touched by Claude's editing tools (`Write`, `Edit`, `NotebookEdit`). Think of it as fast session-level undo before you commit to Git. [Checkpointing docs](https://code.claude.com/docs/en/checkpointing)

## 1. Practice a safe rollback

In your disposable `practice/buffs` checkout:

1. Ask Claude to try a quick experiment in `buff.mjs` (for example, adding a hard cap `Math.min(135, ...)` instead of deduplicating buffs).
2. Run `node --test acceptance.mjs` and confirm the workaround still fails.
3. Run `/rewind` (alias `/undo`)—or press **`Esc` twice** on an empty prompt input—to open the rewind menu.

| Action | Reverts files? | Reverts chat? | When to pick it |
| --- | :---: | :---: | --- |
| **Restore code and conversation** | Yes | Yes | Abandon a dead-end attempt cleanly. |
| **Restore code** | Yes | No | Keep the diagnosis, undo only the bad patch. |
| **Restore conversation** | No | Yes | Keep the edit, reset the chat path. |
| **Summarize from here / up to here** | No | Compresses | Free context without losing working code. |

Claude Code keeps snapshots for the **100 most recent checkpoints** per session, saved alongside the conversation (~30-day default retention via `cleanupPeriodDays`).

## 2. Know what `/rewind` does *not* protect

Checkpoints are not a substitute for Git. Memorize these four blind spots:

- **Bash-only edits**: If a file was modified *only* by a shell command (like `sed`, `python`, or a formatter), it is **not** tracked. (Once Claude edits a file with `Edit`/`Write`, later Bash changes to that file *are* reverted by `/rewind`.)
- **Background subagent edits**: Edits made by background subagents (or background forked skills) to files the parent never edited are **not** captured.
- **External edits**: Restoring a tracked file can discard manual changes you or another terminal made afterward—commit or copy first.
- **Symlinks and hard links**: Skipped during restore (`Restored the code, but skipped N files`).

To explore two approaches without erasing the first, use `/branch` (or `claude --continue --fork-session`) instead of rewinding.

<details>
<summary>Self-check · A background subagent rewrote `buff.mjs` and broke tests. Is `/rewind` guaranteed to restore it?</summary>

Not if the main conversation never edited `buff.mjs` itself. Use `git status` and `git diff` / `git restore buff.mjs` (and keep a clean baseline commit before spawning writers).

</details>

[← Evidence and Plan Mode](03-evidence-and-plan.md) · [Next → Review a convincing but wrong patch](05-review.md)

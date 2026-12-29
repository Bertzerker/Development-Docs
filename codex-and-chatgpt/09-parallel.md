# 09 · Split an investigation safely

[Course](README.md) · 20 minutes · **Codex** · [Next → Release](10-release.md)

For a one-line fix, a single developer can finish faster than a team. Parallel work helps when different people can answer independent questions, such as whether the receipt survives loading and whether a second job is still playable.

## Start with two readers

If your client offers subagents, ask explicitly for independent investigations. They consume additional resources. You can also run the two questions sequentially in one chat. [Subagent workflows](https://learn.chatgpt.com/docs/agent-configuration/subagents)

```text
Use two read-only subagents if available. Otherwise answer the two
questions separately. Neither reviewer should edit files or publish.
Reviewer A should trace the paid list during a save and reload in the lab.
Reviewer B should find the shortest replay that breaks a last-ID-only guard.
Return each conclusion with file evidence or a predicted state.
Reconcile disagreements and identify the first check the lead should run.
```

**Expected synthesis** — The JSON round trip in the lab retains the array. A17 → B22 → A17 exposes the last-ID bug even without a reload. The lead can run the late-repeat test first.

## Give each writer a checkout

This repository uses [one worktree and branch per writing agent](../game-development.md#codex-claude-and-antigravity). Use this drill from a **clean, committed starter** at the repository root. Choose unused branch names and sibling directories. A worktree created at `HEAD` starts with committed files. Uncommitted edits from a different checkout stay there. [Worktrees in Codex](https://learn.chatgpt.com/docs/environments/git-worktrees)

```sh
git status --short --branch
git rev-parse HEAD
git worktree add -b practice/reward-lead ../reward-lead HEAD
git worktree add -b practice/reward-fix ../reward-fix HEAD
git worktree add -b practice/reward-qa ../reward-qa HEAD
git worktree list
```

Before launching an agent, check each folder's branch, Node version and lab files. In a real project, also prepare any ignored tools, local paths and assets needed by that checkout. Give each run its own save directory, output folder and port if needed.

```mermaid
flowchart TD
    S["Same committed starter"] --> F["Fix checkout<br/>reward.mjs"]
    S --> Q["QA checkout<br/>new preservation test"]
    S --> L["Lead checkout<br/>integration"]
    F --> R["Review both diffs"]
    Q --> R
    R --> L
    L --> V{"Replay and six checks pass?"}
    V -- No --> W["Send failing case to its owner"]
    V -- Yes --> H["Human reviews combined change"]
```

## Assign disjoint outputs

Open each session in its own folder. The following prompts assume the session starts at its worktree root.

**Fix owner · reward-fix**

```text
Confirm you are on practice/reward-fix. In codex-and-chatgpt/lab,
edit only reward.mjs. Pay each ID once per save, preserving B22 on the
same route. Run the replay and acceptance suite before and after.
Return a local diff and results. Leave integration to the lead.
```

**QA owner · reward-qa**

```text
Confirm you are on practice/reward-qa. Create only
codex-and-chatgpt/lab/preservation.test.mjs. Check that delivering
B22 from a save already containing A17 leaves the input checkpoint
unchanged and awards the correct total. Run the new test in isolation.
Report whether it passes on the starter and what it proves.
```

The [sixth check](06-review.md#3-add-a-check-the-original-suite-missed) can pass even while the payout bug is present. It covers a separate regression. Review each diff and the contents of new files. Have the owner commit just the reviewed file locally in each worker checkout before continuing.

## Integrate in reward-lead

Check both worker commits exist with the expected files. Run the following in the **lead** folder, one command at a time. Stop if a diff is unexpected, a merge conflicts or a command fails.

```sh
git status --short --branch
git diff --stat HEAD...practice/reward-fix
git diff --stat HEAD...practice/reward-qa
git merge --ff-only practice/reward-fix
git merge --no-edit practice/reward-qa
cd codex-and-chatgpt/lab
node replay.mjs
node --test acceptance.mjs preservation.test.mjs
```

Expect 165 credits and six passes. If either worker branch moved after review, check the exact commits before integrating. This drill ends on the local practice branch.

<details>
<summary>Self-check · Why can two isolated worktrees still interfere with each other?</summary>

The game might use the same OS-level save folder or a shared database. Separate checkouts isolate tracked files. Runtime resources need their own isolation too.

</details>

[← Tools](08-tools.md) · [Next → Make a release call](10-release.md)

# Codex & ChatGPT for Game Development

[Development Docs](../README.md) · **[Start the 15-minute lab](01-first-fix.md)** · [Quick reference](reference.md) · [Templates](#copy-into-your-project) · [More game workflows](recipes.md)

> You deliver one package, reload your save and get paid again. The playtester blames the loading screen. How would you check?

Use ChatGPT to turn a playtest into a testable bug report. Give Codex a small checkout where it can reproduce the problem, change one function and run the tests. Then try to break the fix. The whole case fits in [five rows of CSV](lab/playtest.csv).

```mermaid
flowchart LR
    A["Playtest<br/>5 events"] --> B["ChatGPT<br/>Find the first mismatch"]
    B --> C["Developer<br/>Confirm the rule"]
    C --> D["Codex<br/>Replay and patch"]
    D --> E{"Tests and<br/>controls pass?"}
    E -- No --> D
    E -- Yes --> F["Human review<br/>Decide what ships"]
```

This is one useful division of work. Both tools can reason about code. Choose the surface that has access to the evidence and can run the check you need. Available tools depend on your client, plan and workspace. [OpenAI quickstart](https://learn.chatgpt.com/docs/quickstart)

## Choose a path

| What you have | Start here | What you will leave with |
| --- | --- | --- |
| A browser and a playtest report | [02](02-projects.md) → [03](03-evidence.md) | A project brief, a checked calculation and a reproducible ticket. |
| A checkout and 15 minutes | [01](01-first-fix.md) | A failing replay, a small fix and a way to verify it. |
| A patch you need to trust | [04](04-codex.md) → [05](05-instructions.md) → [06](06-review.md) | A scoped session, project rules and a review that catches a plausible bad fix. |
| A team repeating the same checks | [07](07-skills.md) → [08](08-tools.md) → [09](09-parallel.md) → [10](10-release.md) | A reusable review, a tool setup, isolated tasks and a release decision. |

## Ten lessons

Times are estimates for the exercises with the tools already installed. Each lesson includes a prompt and a way to check the answer.

| # | Lesson | Practice | Time |
| --- | --- | --- | --- |
| 01 | [One delivery, two payouts](01-first-fix.md) | Follow the case from player report to working patch. | 15 min |
| 02 | [Give ChatGPT a project brief](02-projects.md) | Separate design decisions from observations and open questions. | 10 min |
| 03 | [Read a trace and check a claim](03-evidence.md) | Analyze a CSV, test a hypothesis and verify a source. | 15 min |
| 04 | [Work in a checkout with Codex](04-codex.md) | Choose a client, inspect the folder and control edits. | 15 min |
| 05 | [Decide where instructions belong](05-instructions.md) | Try a local rule and diagnose a conflicting instruction. | 10 min |
| 06 | [Review a convincing but wrong patch](06-review.md) | Construct a counterexample and strengthen the test suite. | 15 min |
| 07 | [Turn a review into a skill](07-skills.md) | Install a sample in a practice checkout and test its boundaries. | 10 min |
| 08 | [Connect tools and use hooks](08-tools.md) | Compare a plugin, an MCP server and a session hook. | 15 min |
| 09 | [Split an investigation safely](09-parallel.md) | Delegate independent checks and isolate each writer. | 20 min |
| 10 | [Make a release call](10-release.md) | Run a repeatable check and draft honest release notes. | 15 min |

## Check your starting point

Try answering before expanding each question. Follow the link on the first one you miss.

<details>
<summary>The first wrong balance appears right after a reload. What does that prove?</summary>

It locates the first visible mismatch. A replay without reloading can tell you whether loading is necessary. [Work through the evidence](03-evidence.md).

</details>

<details>
<summary>Where should the command for testing every reward change live?</summary>

Put the command in versioned project guidance such as `AGENTS.md`. Put the executable assertion in the test suite. A one-off request belongs in the task prompt. [Choose a scope](05-instructions.md).

</details>

<details>
<summary>All five checks pass. Can you promise that existing saves are repaired?</summary>

The exercise starts with valid saves. It never loads an already overpaid account or specifies a repair policy. [Review the claims](10-release.md).

</details>

### Get a personal learning path

Paste this into ChatGPT with the lesson table above, or use it in Codex from the course directory.

```text
Use the ten lesson titles and practice goals to give me a placement
quiz. Ask one scenario at a time. Cover evidence, project instructions,
testing, tools and parallel work. Wait for my answer before explaining
the trade-off. After five questions, recommend the two lessons that
would help me most and one exercise to prove I have improved.
```

## Copy into your project

| File | How to use it |
| --- | --- |
| [Project instructions](templates/chatgpt-project.md) | Paste into a ChatGPT project's instructions and adapt the audience. |
| [Handoff](templates/handoff.md) | Fill in the blanks for an issue, a new chat or a second developer. |
| [AGENTS.md example](templates/AGENTS.example.md) | Merge the relevant checks into your project's instructions. Replace the lab commands. |
| [Save replay review skill](templates/review-save-replay/SKILL.md) | Follow [lesson 07](07-skills.md) to make it available in a practice checkout. |
| [Replay, source and checks](lab/) | Run from a disposable checkout. The starter deliberately contains the bug. |

The lab uses synthetic data. Opening this repository leaves your configuration alone. The optional setup exercises explain which settings you would change.

## Take it into a game

- For a new game, connect the replay to [an isolated test scene](../game-development.md#3-make-a-sandbox) before building the rest of the mission.
- For a port, record the same inputs on both builds and use [the parity checklist](../reverse-engineering-and-porting.md#parity-verification-checklist) to compare state after each event.

The course format takes inspiration from [luongnv89/claude-howto](https://github.com/luongnv89/claude-howto). The delivery case and exercises were written for this repository.

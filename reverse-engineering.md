# AI-Assisted Reverse Engineering

**A practical primer for investigating games with AI agents**

> Pick one behavior you can reproduce. Capture a baseline, read the closest available source, then inspect the target where the evidence leaves a gap.

## Table of Contents

- [1. Define the question](#1-define-the-question)
- [2. Choose a method](#2-choose-a-method)
- [3. Make the test repeatable](#3-make-the-test-repeatable)
- [4. Give agents a narrow job](#4-give-agents-a-narrow-job)
  - [Codex, Claude and Antigravity](#codex-claude-and-antigravity)
  - [Copy-ready start prompts](#copy-ready-start-prompts)
- [5. Work through an example with Brink](#5-work-through-an-example-with-brink)
- [Golden Rules](#golden-rules)

## 1. Define the question

Write down the target build, the behavior or interface you care about and the decision the answer will support. A settings inspector needs to know where a value comes from and how it persists. A source port starts with existing source to adapt. A runtime compatibility layer also needs to account for how existing code calls into it, including calling conventions, data layout and ownership where they matter.

**Example first milestone** — Explain what happens to one documented setting across a change, a normal exit and a restart. Record enough evidence for someone else to repeat the test.

## 2. Choose a method

The terms describe how much you can see of **the system you are investigating**. You can use all three methods in one project.

| Method | What you use | What it can tell you |
| --- | --- | --- |
| **Black-box** | Inputs, settings, visible behavior and normal outputs | Whether a changed value survives restart under the tested conditions |
| **White-box** | Source code for the implementation under study | Which code handles startup or writes a configuration file in that implementation |
| **Gray-box (grey-box)** | External behavior plus partial visibility through artifacts such as logs, symbols, a debugger or decompiler | Which likely path explains a target behavior and where the evidence still has gaps |

Reading Doom 3 source gives you a white-box view of Doom 3. Using that source alongside observations from Brink gives you hypotheses to test against Brink. A Ghidra listing offers a view into the target binary, with inferred names and types that carry varying levels of confidence.

**Start with the cheapest decisive check.** If the exact source is available, a short source read may answer the question first. If you only need to know whether a behavior occurs, a controlled run may be sufficient. Bring in Ghidra or REA when you need to explain a discrepancy or identify an internal boundary.

```mermaid
flowchart LR
    BB["Black-Box<br/>Inputs → Target Binary → Outputs & Saves"] --> HYP["Hypothesis & Cheapest<br/>Decisive Check"]
    WB["White-Box Reference<br/>Closest Source · e.g. Doom 3 / ETQW"] --> HYP
    HYP --> GAP{"Discrepancy or<br/>Internal Gap?"}
    GAP -- "No" --> FIND["Verified Finding<br/>(Document Build & Scope)"]
    GAP -- "Yes" --> GB["Gray-Box Inspection<br/>Config Diffs · Logs · Ghidra / REA"]
    GB --> FIND
```

## 3. Make the test repeatable

1. **Identify the build.** Record the platform, executable version or hash and relevant settings. For source references, record the commit when you use them in a finding.
2. **Capture a baseline.** Start from a known profile or copy. Record the input, starting state and observable output. Keep the artifacts needed to repeat the comparison.
3. **Change one variable.** State what each plausible explanation predicts. Run the test and record any conditions that could affect the result.
4. **Inspect the smallest relevant path.** Start from a setting name, call site or existing annotation. Follow a reader and writer when persistence is the question. Use function locations with an explicit address type and image base where applicable.
5. **Record the finding.** Write down the claim, evidence, scope, confidence and one follow-up when uncertainty remains. Turn the observation into a repeatable check before using it as a requirement for a tool or adapter.

```mermaid
flowchart LR
    S1["1. Identify Build<br/>Platform · Hash · Commit"] --> S2["2. Capture Baseline<br/>Clean Profile · Inputs · Output"]
    S2 --> S3["3. Change 1 Variable<br/>Predict · Run Test"]
    S3 --> S4["4. Smallest Path<br/>Setting · Reader · Writer"]
    S4 --> S5["5. Record Finding<br/>Claim · Evidence · Confidence"]
    S5 -. "Uncertainty remains" .-> S3
```

## 4. Give agents a narrow job

> [!IMPORTANT]
> **Give every writing agent its own Git worktree and branch, including the lead.** Verify the folder and branch before editing. Keep writable game profiles, analysis databases and captures separate too. [See the Codex, Claude and Antigravity setup](README.md#codex-claude-and-antigravity).

For example, Codex owns the question and final findings. Claude records its comparison in `handoffs/analysis.md`. Antigravity independently repeats the test and commits `handoffs/verification.md`. Both report the build and commit IDs to Codex. Only the lead combines their evidence in the shared findings note.

Keep stable working rules in `AGENTS.md`. Put build-specific evidence in a findings note. Keep the chat focused on the current question and include artifact paths so a fresh chat can recover the details without rereading a full decompile.

| Role | Owns | Handoff |
| --- | --- | --- |
| Lead | Scope, reference selection and decisions about which differences matter | The next question and what would answer it |
| Analysis | One target behavior or source comparison | A claim with build, locations and confidence |
| Verification | A repeat run or a test of a competing explanation | Inputs, observed output and differences |

One agent can fill all three roles. When work is delegated, the source comparison and baseline capture can proceed independently. Give each worker its own writable profile if both need to launch the game.

**Model choice** — Use Sol to inventory artifacts, run bounded checks and write up verified findings. Use Astra when plausible explanations still compete after the first pass. Give Astra the current evidence and the exact disagreement to resolve. Switch models in the same chat while the question is current. For a new question, start from the findings note.

### Codex, Claude and Antigravity

Start both worker branches from the same commit. Codex shares the build ID, inputs and question. Antigravity records its observations before reading Claude’s interpretation so the two reports remain independent.

```mermaid
flowchart TD
    Lead["Codex · Lead<br/>RE-lead/ · research/integration<br/>Define the question and pin the build"]
    Lead --> C["Claude Code · Analysis<br/>RE-analysis/ · research/analysis<br/>Compare sources and predict behavior"]
    Lead --> A["Antigravity · Verification<br/>RE-verify/ · research/verification<br/>Replay inputs in a separate profile"]
    C -->|analysis.md and commit ID| Review
    A -->|verification.md and commit ID| Review
    subgraph Integration["Codex · RE-lead/ · research/integration"]
        Review["Check build IDs, inputs and evidence<br/>Merge each reviewed handoff separately"]
        Review --> Match{"Does the observed behavior<br/>support the prediction?"}
        Match -->|Yes| Record["Record the finding, evidence and confidence"]
        Match -->|No or unclear| Check["Log the discrepancy and choose<br/>one test that separates the explanations"]
    end
    Check -.->|Revise prediction| C
    Check -.->|Repeat independently| A
    Check -->|No decisive test available| Open["Keep the question open<br/>Document the missing evidence"]
    Record --> Publish["Merge reviewed findings into main"]
```

Merging a report preserves the observation. It does not settle the question. If the results disagree, keep both reports and have the lead explain what would resolve the disagreement.

### Copy-ready start prompts

Use these in your **local investigation repository**. Start Codex first. Once it reports the three paths, open each worker in its assigned folder and copy its entire prompt. Append the path, branch and base SHA that Codex reported for that worker. These examples use one local Git repository. If the tools have separate chats, paste each worker’s final message back into the original Codex chat. All three sessions can read committed files by SHA.

#### Codex · Lead and worktree setup

```text
You are the investigation lead. Read AGENTS.md if present. Inspect
git worktree list, git branch --list and git status --short --branch.
Confirm the intended project and main baseline. Never switch, clean or
stash another session's checkout. Leave active work untouched.

Run the following from the repository root for a fresh setup. For each
worktree, skip creation if already assigned to this team on the correct
branch. If a branch exists but is unused, attach it without -b or a start
point after checking its history. Stop on conflicting ownership, unrelated
edits or a missing baseline. Do not reset branches or force any operation.

git worktree add -b research/integration ../RE-lead main

Work only in ../RE-lead from here. Verify the absolute root and branch.
Write BRIEF.md with the Brink build, platform, mode, available references
and the question: does saved FOV match the value applied after restart?
Define the baseline, allowed inputs and evidence format. Keep predictions
out of the brief. If build details are missing, ask before dispatch.
Commit only the shared setup. From RE-lead, run:
git worktree add -b research/analysis ../RE-analysis HEAD
git worktree add -b research/verification ../RE-verify HEAD
git worktree list

Verify both workers start at the shared commit. Report absolute paths,
branches and base SHA. Wait for both handoffs. Do not assume the other
tools have started or that you can read their chats.

If a worker reports no commit, resolve the blocker before merging.
On receipt, verify each final SHA belongs to the assigned branch. Inspect
git diff BASE...SHA and git show SHA:handoffs/NAME.md using actual values.
Check ownership and evidence before merging each reviewed SHA separately
into research/integration. Stop on conflicts and return fixes to the owner.
Compare the prediction against the independent observation. If they
disagree, preserve both reports and request one discriminating test.
Write FINDINGS.md with build, evidence, uncertainty and next steps.
A merged report alone does not confirm a claim.
Report the result. Leave main and remote publishing to the maintainer.
```

#### Claude Code · Analysis

```text
You are the analysis worker. Codex owns setup and integration.
Expected folder: RE-analysis/
Expected branch: research/analysis
Run git rev-parse --show-toplevel, git branch --show-current, git rev-parse
HEAD and git status --short. Compare with the lead's assignment and base.
If missing, mismatched or unexpectedly dirty, stop and tell Codex. Never
switch branches or create a substitute checkout. Read AGENTS.md if present
and BRIEF.md. Use separate local profiles and evidence folders.

Read the agreed reference sources. Trace how the FOV setting is loaded,
overridden and saved. Record source versions and file/line references.
Predict what should happen after restarting Brink and name an observation
that would disprove it. Distinguish reference behavior from verified Brink
behavior. Do not read the verification report before committing.

Write only handoffs/analysis.md. Include build ID, method, results,
confidence, limitations and what remains untested. Keep raw captures,
game files and private paths out of Git. Commit only this report.
Run git rev-parse HEAD. Return this message with actual values:
Codex | research/analysis | final SHA | handoffs/analysis.md |
result | blockers | next action
If blocked before committing, say "no commit". Do not merge or push.
```

#### Antigravity · Verification

```text
You are the verification worker. Codex owns setup and integration.
Expected folder: RE-verify/
Expected branch: research/verification
Run git rev-parse --show-toplevel, git branch --show-current, git rev-parse
HEAD and git status --short. Compare with the lead's assignment and base.
If missing, mismatched or unexpectedly dirty, stop and tell Codex. Never
switch branches or create a substitute checkout. Read AGENTS.md if present
and BRIEF.md. Use separate local profiles and evidence folders.

Use an isolated local profile and the agreed Brink build. Record the
baseline FOV, change it using a supported control, exit normally and relaunch
in the same mode. Compare the saved value with the observed value or a
fixed-view capture. Record the inputs, restart steps and local evidence paths.
Commit your observations before reading the analysis. If the build or an
isolated profile is unavailable, report the missing prerequisite.

Write only handoffs/verification.md. Include build ID, method, results,
confidence, limitations and what remains untested. Keep raw captures,
game files and private paths out of Git. Commit only this report.
Run git rev-parse HEAD. Return this message with actual values:
Codex | research/verification | final SHA | handoffs/verification.md |
result | blockers | next action
If blocked before committing, say "no commit". Do not merge or push.
```

### Prompt for the lead agent

> Read the applicable `AGENTS.md` and existing findings. Investigate [one question] for [build and platform] so we can decide [project decision]. Use [local artifacts] and [reference sources]. State what observation would distinguish the plausible explanations, then run the smallest available check. Inspect the relevant Ghidra or REA output if the check leaves an ambiguity that affects the decision. Record the build, inputs, observations, source or binary locations and confidence. Close with the decision the evidence supports or the exact check still needed.

## 5. Work through an example with Brink

Splash Damage described Brink as based on id Tech 4 and substantially overhauled. For a settings investigation, start with the Doom 3 GPL source for the engine-side reference. Consult the *Enemy Territory: Quake Wars* 1.5 SDK for related Splash Damage code when it covers the subsystem. A shared developer or engine family gives you places to look. Confirm each claimed match against the Brink build. [Splash Damage developer interview](https://www.gamedeveloper.com/business/thinking-brink-splash-damage-s-console-evolution) · [Doom 3 source release](https://github.com/id-Software/DOOM-3) · [ETQW SDK announcement](https://www.splashdamage.com/news/etqw-1-5-software-development-kit-available/)

**Question** — Can a local Brink settings inspector report the saved field-of-view value, or does it need to distinguish a saved value from the value applied at startup? Splash Damage’s PC changelog mentions `ui_fov` as a starting point for the investigation. The steps below are a test plan for one build. [Brink PC update changelog](https://www.splashdamage.com/news/brink-pc-update-released/)

| Pass | What the agent does | What to keep |
| --- | --- | --- |
| Black-box | In a local profile, capture the baseline. Change the FOV through a supported control for that build, exit normally and relaunch in the same mode. Compare the exposed value or a fixed-view capture with the baseline. | Build ID, setting and values tested, restart procedure and observed result |
| White-box reference | Read Doom 3’s startup and console-variable code. Identify where configuration runs, how command-line settings are applied and how variables are written. | Source locations and a prediction to check in Brink |
| Gray-box | Compare local configuration artifacts before and after the change. If the stored and applied values disagree, use existing Ghidra or REA results to inspect the relevant Brink setting reference and its readers or writers. Check whether a later assignment explains the discrepancy. | Artifact diff, binary locations and the explanation supported by the evidence |

For the Doom 3 pass, `Common.cpp` and `CVarSystem.cpp` provide starting points for configuration execution and variable handling. [Doom 3 startup code](https://github.com/id-Software/DOOM-3/blob/master/neo/framework/Common.cpp) · [Doom 3 console-variable code](https://github.com/id-Software/DOOM-3/blob/master/neo/framework/CVarSystem.cpp)

```mermaid
flowchart LR
    Q["ui_fov Question<br/>Saved == Applied?"] --> P1["1. Black-Box<br/>Baseline → change FOV<br/>exit → relaunch"]
    Q --> P2["2. White-Box Ref<br/>Doom 3 Common.cpp<br/>& CVarSystem.cpp"]
    Q --> P3["3. Gray-Box<br/>Diff local config<br/>artifacts"]

    P1 --> CHK{"Values<br/>Match?"}
    P2 --> CHK
    P3 --> CHK

    CHK -- "Disagree" --> RE["Ghidra / REA<br/>Inspect ui_fov<br/>readers & writers"]
    RE --> REP["Repeat from<br/>Same Baseline"]
    CHK -- "Match" --> REP
    REP --> DONE["Inspector Output<br/>Label saved value ·<br/>prove applied separately"]
```

**Definition of done** — Repeat the test from the same baseline. If the build stores a value you can identify, label that field as the **saved value** in the inspector. Report an **applied value** only when you have a separate observation that supports it. A match across the tested runs supports the result for that build, setting and mode.

## Golden Rules

1. **One question per investigation.** Write down the decision it will inform.
2. **Save the evidence once.** Keep build IDs, artifact paths and reproducible steps with the finding.
3. **Treat related source as a reference.** Verify the behavior at the target boundary.
4. **Expand when a discrepancy matters.** Stop once the evidence supports the decision.

[Back to AI Game Development](README.md)

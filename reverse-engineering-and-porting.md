# Reverse Engineering, Source Porting & Cross-Engine Porting

**A practical, agent-ready guide to investigating existing games, porting source code, and moving projects to another engine**

> Pick one behavior you can reproduce. Capture a baseline, read the closest available source, inspect the target where evidence leaves a gap, and verify every port step against the original install.

> [!IMPORTANT]
> **Keep original game installs strictly read-only, and give every writing agent its own Git worktree and branch.** Keep writable profiles, analysis databases, generated indexes, and captures separate per session. [See the three-agent setup](game-development.md#codex-claude-and-antigravity).

**Companion guide** — [Making a Game from Scratch (With or Without a Pre-Made Engine)](game-development.md) covers designing, building, testing, optimizing, and shipping an original game with AI agents.

**Hands-on example** — [Compare a port with the original build](codex-and-chatgpt/recipes.md#2-compare-a-port-with-the-original-build) using ChatGPT to align traces and Codex to investigate the first divergent input.

## Table of Contents

- [1. Define the question](#1-define-the-question)
- [2. Choose a method](#2-choose-a-method)
- [3. Make the test repeatable](#3-make-the-test-repeatable)
- [4. Give agents a narrow job](#4-give-agents-a-narrow-job)
  - [Codex, Claude and Antigravity](#codex-claude-and-antigravity)
  - [Copy-ready start prompts](#copy-ready-start-prompts)
- [5. Work through an example with Brink](#5-work-through-an-example-with-brink)
- [6. Source Porting (Adapting Existing Code)](#6-source-porting-adapting-existing-code)
- [7. Porting to Another Engine (Cross-Engine Porting)](#7-porting-to-another-engine-cross-engine-porting)
- [8. Agent Tooling Stack](#8-agent-tooling-stack)
  - [Core repositories & non-negotiable rules](#core-repositories--non-negotiable-rules)
  - [Recommended code-quality, map & graph additions](#recommended-code-quality-map--graph-additions)
  - [Evaluated & intentionally excluded repositories](#evaluated--intentionally-excluded-repositories)
  - [Phased execution workflow](#phased-execution-workflow)
  - [Adoption order & `headroom` quick setup](#adoption-order--headroom-quick-setup)
  - [Project layout & copy-paste templates](#project-layout--copy-paste-templates)
  - [Keeping up with upstream repositories](#keeping-up-with-upstream-repositories)
- [Golden Rules](#golden-rules)
- [Sources & References](#sources--references)

---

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
> **Give every writing agent its own Git worktree and branch, including the lead.** Verify the folder and branch before editing. Keep writable game profiles, analysis databases and captures separate too. [See the Codex, Claude and Antigravity setup](game-development.md#codex-claude-and-antigravity).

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

---

## 6. Source Porting (Adapting Existing Code)

Choose a source port when you have playable source code (or a verified decompilation/SDK base) and want it running natively on modern platforms, compilers, or graphics APIs while preserving original gameplay and data compatibility.

| Goal | Best Approach | Primary Boundary |
| --- | --- | --- |
| Keep original binary, add features or fix bugs | Runtime compatibility layer / adapter DLL / launcher | Calling conventions, ABI, struct layout, ownership |
| Compile existing source on modern OS, CPU, or renderer | **Source port** (this section) | Platform abstraction layer, compiler/UB fixes, asset loading |
| Replace the runtime with a different engine | **Cross-engine port** (Section 7) | Asset conversion, coordinate/unit translation, behavior parity |

### Source-port workflow

```mermaid
flowchart LR
    P0["1. Pin Baseline & Rights<br/>Read-only install · clean repo"] --> P1["2. Build Verbatim First<br/>Match original behavior"]
    P1 --> P2["3. Isolate Platform Shims<br/>OS · FS · Audio · Input · Net"]
    P2 --> P3["4. Modernize 1 Layer<br/>64-bit · Renderer · Timing"]
    P3 --> P4["5. Verify Parity<br/>Demos · Saves · Captures"]
    P4 -. "Next subsystem" .-> P3
```

1. **Pin the baseline and separate proprietary assets.** Keep original game files in a read-only external directory (never committed to Git). Record the exact source commit, license constraints, and target original install build/hash.
2. **Build and run verbatim before modernizing.** Replicate the original behavior (or closest known reference build) before rewriting subsystems. Do not mix bugfixes, refactors, and portability changes in the same commit.
3. **Isolate OS and hardware dependencies behind thin shims.** Wrap windowing, input, audio, threading, sockets, timers, and filesystem access (e.g., SDL3 or a thin `platform/` module). Handle case-insensitive paths explicitly on Linux/macOS when original assets assume Windows naming.
4. **Fix portability hazards explicitly:**
   - Replace implicit integer widths with fixed-width types (`int32_t`, `uint32_t`, `size_t`) on file formats, network packets, and save structs.
   - Audit 32-to-64-bit pointer truncation, struct packing/alignment, endianness, strict-aliasing UB, and uninitialized memory.
   - Preserve fixed-timestep logic and original floating-point/rounding behavior where physics, movement tricks (e.g., strafe-jumping), or demo playback depend on them.
5. **Swap heavy subsystems one at a time.** Upgrade the renderer (e.g., legacy OpenGL/D3D9 → modern OpenGL, Vulkan, or DX12), audio backend, or build system (e.g., legacy MSVC/Make → CMake) behind an explicit interface contract so you can compare old vs. new output on the exact same frame.
6. **Verify parity on every milestone.** Replay recorded demos/inputs, load legacy saves, diff console/log output, verify config round-trips, and compare fixed-camera screenshots against the original install.

### Common source-port pitfalls for AI agents

- **Silent modernization drift:** An agent "cleans up" math, RNG, or tick order and subtly breaks movement feel, AI timing, or demo compatibility.
- **Unverified ABI/struct edits:** Changing struct fields directly used by binary serialization (`fread`/`fwrite`) or network packets breaks original saves and demos.
- **Mixed commits:** Bundling CMake migration, warning cleanup, and renderer changes makes regressions impossible to bisect. Require one change category per branch.

---

## 7. Porting to Another Engine (Cross-Engine Porting)

Choose a cross-engine port when moving an existing game, mod, or subsystem into a different target engine (e.g., id Tech / Source / custom → Godot, Unreal, Unity, or a custom runtime).

### Choose a migration strategy

| Strategy | How It Works | Trade-Off |
| --- | --- | --- |
| **Asset pipeline + reimplementation** | Build automated importers for maps, models, textures, materials, and audio; reimplement gameplay cleanly in the target engine | Cleanest long-term maintenance; highest up-front gameplay translation effort |
| **Hybrid / adapter bridge** | Reuse original parsers, game rules, or VM logic as a library/module inside the new engine's rendering and input shell | Faster parity on core rules; harder boundary ownership and debugging |
| **Clean-room spec-driven rewrite** | Extract behavior contracts from the original (no copied proprietary code), verify with black-box tests, and implement natively | Best for strict licensing boundaries; requires thorough contract specs and parity tests |

### Subsystem translation checklist

Before porting content at scale, document the exact mapping for each subsystem in a **Verified Interface Contract** (Section 8):

| Subsystem | What to Translate & Verify |
| --- | --- |
| **Units & coordinates** | Scale (e.g., game units → meters), handedness (right- vs. left-handed), up-axis (Z-up vs. Y-up), rotation order (Euler vs. quaternion) |
| **Textures & materials** | Color space (sRGB vs. linear), normal map convention (OpenGL +Y vs. DirectX -Y), alpha cutout vs. blend, shader stages, lightmaps, scrolling UVs |
| **Geometry & maps** | BSP/brush/mesh winding order, portals/vis/occlusion data, skyboxes, collision hulls vs. render meshes, spawn/trigger volumes |
| **Models & animations** | Bone hierarchy, bind pose, root motion, blend curves, IK targets, frame rate, indirect model-to-animation tag links |
| **Physics & movement** | Fixed tick rate, gravity, friction, acceleration curves, step height, slope limits, jump/crouch bounding boxes |
| **Scripts & entities** | Entity spawn flags, trigger chains, state machines, scripted events, timers, indirect string/tag references |
| **Audio** | Attenuation curve, Doppler/pitch scaling, occlusion, reverb zones, looping points, ambient cues |
| **UI, HUD & menus** | Aspect-ratio scaling, font metrics, localization keys, cvar/setting bindings, input remapping |
| **Saves & demos** | Whether legacy saves/demos must load directly, convert one-way via importer, or are cleanly out of scope |

### Cross-engine migration pipeline

```mermaid
flowchart LR
    ORIG["Original Install<br/>(Strictly Read-Only)"] --> PIPE["1. Unpack & Parse<br/>Offline astack Pipeline"]
    PIPE --> IDX["2. Dependency Index<br/>mstack / SQLite MCP"]
    IDX --> SPEC["3. Subsystem Mapping<br/>Verified Contract"]
    SPEC --> IMP["4. Automated Importers<br/>& Target Scene Builder"]
    IMP --> GAME["5. Target Engine Slice<br/>1 Map · 1 Loop · Parity Harness"]
    GAME --> VER["6. Side-by-Side Parity<br/>vs. Original Install"]
    VER -. "Next map / subsystem" .-> IMP
```

**Start with one representative slice** — Port **one small map, one player controller, one interaction/trigger chain, and one UI screen** end-to-end before batch-converting hundreds of assets. Every conversion bug you fix in the importer fixes the entire library automatically.

### Parity verification checklist

- [ ] **Geometry & scale:** Player height, jump arc, door clearance, and sightlines match the original reference map.
- [ ] **Indirect references:** Zero missing shaders, animations, sounds, or trigger targets resolved only via config/JSON/script indirection.
- [ ] **Visual baseline:** Fixed-camera screenshots match lighting direction, surface orientation, transparency, and normal-map depth within agreed tolerances.
- [ ] **Gameplay feel:** Movement acceleration, friction, turning, weapon/interaction timing, and physics edge cases match recorded reference runs.
- [ ] **Reproducibility:** Wiping generated imports and re-running the importer pipeline reproduces the target scene deterministically from the read-only original install.

---

## 8. Agent Tooling Stack

The five core upstream repositories (`pstack`, `mstack`, `headroom`, `gstack`, `astack`) plus three recommended code-intelligence/anti-entropy additions (`aoci-code`, `depwire`, `CodeEraser`) and one optional cross-project memory tool (`cortex`) address the biggest bottlenecks in agent-driven reverse engineering, source porting, and cross-engine porting: **losing context across sessions, missing indirect cross-references, mutating original installs, breaking dependents on refactors, duplicating code, drowning in bulky logs/JSON dumps, and skipping verification.**

> **Core Principle:** Upstream sync is **Mirror → Diff → Triage → PR** (never auto-overwrite live rules). Project execution is **Guard → Index → Map & Check Blast Radius → Compress (Reversibly) → Investigate → Implement & Guard Writes → Verify → Checkpoint & Sync Map**.

### Core repositories & non-negotiable rules

| Repo | Shape & Stability | Role in Workflow | Key Patterns / Commands | Caveat / Boundary |
| --- | --- | --- | --- | --- |
| **[`pstack`](https://github.com/cursor/plugins/tree/main/pstack)** | Subdirectory (`pstack/`) of `cursor/plugins` monorepo (`main`) | Investigation playbooks, tool-building, verification, formal checks, lesson encoding | `/poteto-mode`, `/setup-pstack`, `/how`, `/why`, `/recall`, `/teach`, `/correct`, `/create-verification-skill`, `/create-formal-verification-skill` | Sparse-checkout `pstack` only when mirroring so unrelated Cursor plugins are excluded. |
| **[`mstack`](https://github.com/markustripp/mstack)** | Standalone Rust repo (`main`, "copy, own, adapt" template) | Local deterministic Knowledge MCP server (`rmcp` + embedded Turso/SQLite + Axum) | `services/template`, `skills/mstack-sync`, `skills/mstack-deploy`, `cargo run -- serve`, optional Better Auth | Provides the *backend/MCP architecture*, not domain-specific RE tools; you implement custom query tools on top. |
| **[`headroom`](https://github.com/headroomlabs-ai/headroom)** | Standalone Python + TypeScript repo (`main`, library + proxy + MCP) | Local-first, **reversible** context compression (CCR) and optional cross-agent proxy memory | `headroom proxy --port 8787`, `headroom wrap claude --memory`, `headroom_retrieve`, `SmartCrusher`, `LogCompressor`, `DiffCompressor`, `SearchCompressor`, `headroom-ai` (PyPI / npm) | Never trust compressed output alone for hex/offsets, file-format specs, or contract invariants—call `headroom_retrieve` first. Keep CCR cache out of git. |
| **[`gstack`](https://github.com/garrytan/gstack)** | Fast-moving standalone repo (`main`, frequent commits/refactors) | Safety guards, session checkpoints, persistent memory, PR/merge discipline | `/guard` (`/careful` + `/freeze`), `/context-save`, `/context-restore`, `/sync-gbrain`, `/investigate`, `/review`, `/ship`, `gstack-ship-queue` / `merge-queue`, `gstack-upgrade` | Frequently refactors or renames slash commands. Note: `/pair-agent` is for browser/remote-agent pairing QA, **not** git worktree merging. |
| **[`astack`](https://github.com/astack-tech/astack)** | Public-beta TypeScript framework (`master`, APIs shift between beta releases) | **Offline** batch asset-to-spec preprocessing pipeline | `@astack-tech/core@beta`, `@astack-tech/components@beta`, `@astack-tech/tools`, `@astack-tech/integrations`, HLang/RxJS `Component`, `Pipeline`, `Port.I()` / `Port.O()` | Default branch is **`master`** (not `main`). Pin beta versions. Do **not** embed `astack` inside your interactive coding agent loop. |

### Recommended code-quality, map & graph additions

Evaluated on 2026-12-27 against the Windows + Codex/Claude/Antigravity multi-worktree RE, source-porting, and game-dev workflow:

| Repo | Recommendation & License | Role (Complements Core Stack) | Key Features / Host Support | Caveats & Boundaries |
| --- | --- | --- | --- | --- |
| **[`aoci-spec/aoci-code`](https://github.com/aoci-spec/aoci-code)** | **Recommended** · `FSL-1.1-MIT` *(Fair Source / source-available, not OSI OSS)* · Go binary (`aoci.exe`) | Persistent, Git-versioned **whole-system code & DB map** (`aoci.txt`, `aoci.meta.txt`, `aoci.code.txt`) with one FRAS line per file (`F` purpose, `R` relations, `A` public API, `S` non-obvious invariants) | 9 MCP tools; native `--agent antigravity` (`.agents/plugins/aoci/`), `codex`, `claude`, `cursor`, `opencode`; local-only, no telemetry; optional Postgres/MySQL/MongoDB/SQLite schema map | Initial index takes time & tokens (~1 hr per 200k LOC). **Multi-worktree rule:** only the **lead** updates/aligns shared `aoci.code.txt` after merging to avoid conflicts. Do **not** use it for read-only binary/asset dumps (`astack`/`mstack` handle those). Verify release signatures. |
| **[`depwire/depwire`](https://github.com/depwire/depwire)** | **Recommended** · `BUSL-1.1` *(internal use/OSS OK; commercial third-party analysis service banned until 2029-02-25 → Apache-2.0)* · TS CLI + 24 MCP tools | Deterministic tree-sitter **dependency graph & blast-radius simulator** before editing/porting source code | 16 languages **incl. C, C++, C#, Rust, Python, TS, Go, Java** (+ `CMakeLists.txt`, Conan, vcpkg, `.csproj` edges); `whatif` (delete/move/rename/split/merge), `verify-change`, `diff <ref1> <ref2>`, C++ health checks (circular includes, missing header guards, raw pointer fields, missing virtual destructors) | Run `depwire security --no-dependency-audit` (`dependencyAudit: false`) to prevent package-metadata calls to registries/advisory services. Earlier benchmark claims were withdrawn by the author after an audit—judge on your own repo. Does not run builds/tests or resolve `.pak`/JSON asset links. |
| **[`skymanbp/CodeEraser`](https://github.com/skymanbp/CodeEraser)** | **Recommended** · `Apache-2.0` · Rust + Haskell (`ce-core`), Windows NSIS installer | Deterministic (no-LLM) **write-time anti-entropy guard** stopping agents from copying functions, bloating files, duplicating docs, or leaving commented-out/disabled residue | AST/tree-sitter for **C, C++, Rust, Python, TS/TSX, Lua, Go, Java, Haskell, R** (size-only for JS/CSS/Shell/YAML; docdup/graph for MD/HTML); `PreToolUse` hook, Stop audit, `ce precommit`, `ce arch`, `ce deadcode`, `ce flow`, 21 read-only MCP tools | No C#/GDScript AST grammar. Hooks cannot intercept direct shell writes (CI / `ce precommit` remain the backstop). Release binaries are unsigned—verify `SHA256SUMS`. `ce erase` deletes byte-identical doc spans only (dry-run by default). |
| **[`gzoonet/cortex`](https://github.com/gzoonet/cortex)** | **Optional (cross-project only)** · `MIT` · Node.js 20+, SQLite + LanceDB, 12 MCP tools | Local-first **cross-project meta-knowledge graph** over Markdown docs, configs, and TS/JS/PY files, with contradiction detection and Ollama/cloud hybrid routing | Watches `md`, `ts`, `js`, `py`, `json`, `yaml`; `cortex contradictions`; `cortex privacy set <dir> restricted`; `local-only` mode via Ollama | Does **not** replace `mstack` (no `.pak` indexing), `aoci-code` (no governed FRAS source map), or `.agent/` checkpoints (LLM-extracted, not deterministic). Does not watch C/C++/C#/Rust directly. Use only to search `DECISIONS.md`/contracts/findings *across multiple repos*. |

### Evaluated & intentionally excluded repositories

Documented so future sessions avoid re-evaluating overlapping or off-scope tools:

| Repo | License / Status | Verdict | Why Excluded | Revisit If… |
| --- | --- | --- | --- | --- |
| [`JoeGlenn1213/ActionD`](https://github.com/JoeGlenn1213/ActionD) | `MIT` · 0★ · Go 1.25+ | **Skip** | Tightly coupled to `LGH` (Local Git Hub) and macOS/Linux (`Homebrew`, LaunchAgents, systemd `--user`). Worktrees, `verify-<app>`, `CodeEraser precommit`, and GitHub Actions already cover local verification more cleanly on Windows. | You adopt `LGH` as your primary local Git host on macOS or Linux. |
| [`rafim-dev/mcp-context-condenser`](https://github.com/rafim-dev/mcp-context-condenser) | `MIT` · 0★ · TypeScript/esbuild | **Skip** | Redundant with **`headroom`**, which already provides reversible CCR (`headroom_retrieve`), log/diff/search/JSON compressors, and proxy/MCP support. Lacks reversible caching (risky for RE offsets/specs) and focuses on TS examples; README also links paid Gumroad/itch.io listings despite MIT. | You specifically need a tiny standalone TS-only AST skeleton MCP without Python or `headroom`. |
| [`SupportPages-io/wtfm`](https://github.com/SupportPages-io/wtfm) | `Apache-2.0` · 129★ · Node.js | **Skip for RE/Game** | Generates end-user help docs with mocked HTML/CSS screenshots rendered in headless Chromium from web templates (SvelteKit, Angular, Rails)—not usable for native games/engines. macOS/Linux only (WSL on Windows). Note: `init`/`analyse` run agents unattended with permission-bypass flags. | You build a separate web app, launcher portal, or SaaS dashboard needing user manuals. |
| [`Selfware/liquid`](https://github.com/Selfware/liquid) | `AGPL-3.0-only` *(in `pyproject.toml`; root `LICENSE` missing, README links old org)* · 3★ · Python (`develop`) | **Skip for RE/Game** | Runtime adapter discovery for external REST/GraphQL/SQL/IoT (MQTT/Modbus/OPC UA)/email APIs—solves external data integration rather than reverse engineering, porting, or game code. Early maturity and AGPL license. | You need self-healing runtime connectors for external APIs/IoT instead of n8n/Pipedream. |
| [`opentabs-dev/opentabs`](https://github.com/opentabs-dev/opentabs) | `MIT` · 1,059★ · TypeScript + Chrome Ext | **Skip for Core Stack** | Strong tool for calling authenticated web-app APIs (Discord, Jira, GitHub, Notion, Figma, Slack, Stripe) through your live Chrome session, but unrelated to RE/binary/engine work and exposes authenticated browser session surface (even though permissions default to Off). | You separately want browser-session API automation for project management or web research. |

**Eleven non-negotiable rules** (reference these in project-level `AGENTS.md` / `CLAUDE.md`):

1. **Protect read-only originals (`gstack` `/guard` discipline):** Treat original game installs, extracted baseline dumps, and reference binaries as strictly read-only. Never write, move, clean, mutate, or run destructive commands targeting them. Restrict edits strictly to the active project boundary (`/freeze`) and warn before destructive commands (`/careful`).
2. **Investigate before editing (`pstack` `/how`, `/why`, `/recall`):** Before writing or modifying any adapter, importer, decoder, or shim, run a read-only investigation and produce a **Verified Interface Contract**.
3. **Build deterministic tools instead of manual grepping:** When exploring unpacked archives or cross-directory assets (e.g., `.pak`/`.pk3`, `.cfg`, `.shader`, `.json`, headers), write a reusable indexing script or query the local MCP server rather than feeding files manually or guessing with raw regex searches.
4. **Check blast radius & block entropy before landing edits (`depwire` + `CodeEraser`):** On C/C++/C#/Rust/Python/TS/Lua codebases, run `depwire whatif` / `verify-change` before moves, renames, splits, or deletes (passing `--no-dependency-audit` / `dependencyAudit: false` when offline), and let `CodeEraser` block duplicate code, oversized files, and commented-out erasure residue.
5. **Compress bulky context reversibly (`headroom` CCR discipline):** Route high-volume tool outputs (build/test logs, JSON dumps, grep bursts, large diffs) through `headroom` locally. Whenever a block carries a compression/hash marker and affects **exact offsets, hex/binary bytes, schema fields, error causes, or Verified Interface Contracts**, call `headroom_retrieve` to inspect the raw cached output first.
6. **Verify against ground truth (`pstack` verification skills):** Never claim an adapter, parser, shim, or importer works from compilation or unit mocks alone. Generate and run a project-local verification harness (`verify-<app>`) against the read-only original install, and add formal/property checks for parsers, decoders, and state machines.
7. **Encode repeated corrections structurally (`pstack` `/correct`):** When the same mistake happens twice, fix it at the highest possible level: (1) architecture/boundary design → (2) types, linters, hooks, or CI → (3) automated tests/verification scripts → (4) prose rules/docs *(last resort)*.
8. **Persist one canonical memory (`gstack` `/context-save` + `/context-restore`):** Keep `.agent/brain/` and ~20–30 line git-anchored checkpoints as the **single source of truth** across sessions and worktrees. Treat optional `headroom --memory` and `cortex` strictly as secondary search/cache layers—never store canonical invariants there alone.
9. **Align shared `aoci-code` maps from the lead worktree only:** If `aoci-code` is enabled, worker branches read `aoci.code.txt` but do **not** rewrite it concurrently. Only the **lead** updates/aligns the index (`aoci verify` + `aoci check`) after sequential merges.
10. **Isolate parallel edits & serialize merges (`gstack` merge-queue discipline):** Run independent tasks in separate git worktrees/branches. Every branch carries verification proof before landing. Re-test sequentially (`A`, then `A + B`) when landing parallel branches to catch logical conflicts git merges cleanly.
11. **Never blindly apply upstream changes:** Treat `upstream/` mirrors and Atom feed updates as read-only inputs. Diff, triage, and PR only verified patterns relevant to your stack.

### Phased execution workflow

```mermaid
flowchart TD
    U["Upstream Repos (pstack, mstack, headroom, gstack, astack)"] -->|"Mirror, Diff, Triage PR"| R["Personal Agent Stack & Rules"]
    R --> P0["Phase 0: Session Boot, Guardrails & Proxy (gstack + pstack + headroom)"]
    P0 --> P1{"New target binary or asset dump?"}
    P1 -->|"Yes"| A1["Phase 1: Offline Asset-to-Spec Pipeline (astack)"]
    A1 --> P2["Phase 2: Knowledge Index MCP Server (mstack / SQLite)"]
    P1 -->|"No (already indexed)"| P2
    P2 --> P3["Phase 3: Read-Only Investigation & Contract (pstack)"]
    P3 --> P4["Phase 4: Implement & Verify in Worktree (pstack + gstack)"]
    P4 --> P5["Phase 5: Merge Queue, Checkpoint & /correct (gstack + pstack)"]
    P5 -->|"Next task / session"| P0
    H["headroom Local CCR Proxy (Compress logs, JSON, diffs; headroom_retrieve on demand)"]
    P2 -.->|"Bulky tool outputs"| H
    P3 -.->|"Raw inspect via CCR"| H
    P4 -.->|"Build / test logs & diffs"| H
```

- **Phase 0 — Session Boot, Guardrails & Context Restore (`gstack` + `pstack` + `headroom`):** Confirm the writable worktree boundary (`/freeze`) and all read-only paths; restore `.agent/checkpoints/latest.md` (`/context-restore` + `/recall`); verify GBrain/index sync if configured (`/sync-gbrain`); verify `headroom_retrieve` is reachable when the proxy is enabled. Exit when you can state boundaries, active CCR status, goal, and invariants in ≤ 10 lines.
- **Phase 1 — Offline Asset-to-Spec Pipeline (`astack`, new targets only):** Run offline outside the coding agent:

  ```text
  Unpack archives (e.g., .pak/.pk3)
    → Parse configs, scripts, JSON, shaders, asset headers
    → Group by subsystem (deterministic rules + optional LLM classification)
    → Cross-reference SDK headers, whitepapers, and verified notes
    → Emit Markdown subsystem specs + SQLite dependency index
  ```

  Model each stage as an `@astack-tech/core@beta` `Component` with named ports (`Port.I()` / `Port.O()`) wired in a `Pipeline` graph (HLang/RxJS). Pin beta versions, run deterministic parsers first, log parse failures to a manifest, and write only to `docs/specs/` and `index/`.
- **Phase 2 — Local Knowledge Index MCP Server (`mstack` / SQLite + `headroom`):** Index every unpacked archive file and parsed caller/callee/indirect-tag edge, subsystem tags mapped to globs, and SDK/whitepaper snippets tagged with confidence (`verified`, `inferred`, `unknown`). Implement **custom** tools on top of `mstack`'s `services/template` (these do not ship pre-built in `mstack`): `find_callers(asset_or_symbol)`, `get_subsystem_spec(subsystem)`, `trace_indirect_ref(identifier)`, and `get_invariants(topic)`. For small single-user projects, use a minimal local SQLite MCP server without Better Auth or Docker. Keep `headroom`'s CCR cache out of git.
- **Phase 3 — Read-Only Investigation & Contract (`pstack` + `aoci-code` + `depwire` + `headroom_retrieve`):** Read the `aoci` whole-system map once (if initialized), query `mstack` for indirect asset/script references and `depwire whatif` / `verify-change` for code blast radius, read SDK/source references with zero edits, retrieve raw content via `headroom_retrieve` before locking any offset/layout/enum, separate facts from assumptions, and write `docs/contracts/<task>.md`.
- **Phase 4 — Implementation, Verification & Formal Checks (`pstack` + `gstack` + `CodeEraser` + `headroom`):** Implement the minimal shim/adapter/importer inside the assigned worktree with `CodeEraser` guarding writes against duplicate blocks, oversized files, and commented-out erasure residue. Generate and run `verify-<app>` against the read-only original install, capturing concrete artifacts (transcripts, diffs, frames, screenshots, hashes, logs). Add formal/property/round-trip/fuzz checks for parsers, decoders, and state machines. Call `headroom_retrieve` when diagnosing failures from compressed logs.
- **Phase 5 — Merge Queue, Checkpoint & Structural Lessons (`gstack` + `pstack` + `aoci-code`):** Review the **uncompressed** diff (`/review`); merge parallel worktrees sequentially while re-running verification on each combined head (`merge-queue` / `gstack-ship-queue`); align the shared `aoci-code` index **from the lead worktree only** (`aoci verify` + `aoci check`); save a fresh ~20–30 line git-anchored checkpoint in `.agent/checkpoints/latest.md` and update `.agent/brain/` + MCP index; promote repeated mistakes structurally via `/correct`.

### Adoption order & `headroom` quick setup

Adopt incrementally for the fastest return:

1. **`pstack` verification + `/correct` loop** (`verify-<app>` harness against original install + structural fixes).
2. **`CodeEraser` + `depwire`** (immediate deterministic anti-entropy write guards and C/C++/C#/Rust/TS/Python blast-radius checks with zero LLM cost; run `depwire security --no-dependency-audit`).
3. **Small `mstack` (or lightweight SQLite) MCP server** (unpacked archive cross-references, subsystem tags, SDK notes).
4. **`gstack` `/guard` (`/careful` + `/freeze`) rules + checkpoints** (read-only originals + cross-worktree continuity).
5. **`aoci-code` whole-system map** (for larger source-port/codebase repos; single-lead updates, check `FSL-1.1-MIT` terms).
6. **`headroom` local CCR proxy** (token/context savings on bulky logs, JSON dumps, search bursts, and diffs).
7. **`astack` offline pipeline** (when onboarding a new large target or automating asset-to-spec extraction) and optional **`cortex`** (only if you want cross-project natural-language search across Markdown notes/decisions).

```powershell
# Install headroom (Python package; TypeScript SDK: npm install headroom-ai)
uv tool install --python 3.13 "headroom-ai[all]"
# or: pip install "headroom-ai[all]"

# Terminal 1: start local compression proxy (add --memory only for optional cross-agent cache)
headroom proxy --port 8787

# Terminal 2 (Windows PowerShell): point Claude Code or OpenAI-compatible client at proxy
$env:ANTHROPIC_BASE_URL = 'http://localhost:8787'
claude
# OpenAI-compatible: $env:OPENAI_BASE_URL = 'http://localhost:8787/v1'
# Wrapper shortcut:  headroom wrap claude
```

### Project layout & copy-paste templates

```text
<project-root>/
├── AGENTS.md                   # Project boundaries + workflow reference
├── original/                   # STRICTLY READ-ONLY (or external path declared read-only)
├── upstream/                   # Read-only stack mirrors (Option A; git-ignored for Option B)
├── .headroom/                  # Optional/example local CCR cache dir (ALWAYS git-ignored)
├── .agent/
│   ├── checkpoints/            # Lean 20–30 line git-anchored session checkpoints (canonical)
│   ├── brain/                  # Format quirks, memory layouts, SDK/whitepaper notes (canonical)
│   └── skills/
│       ├── verify-<app>/       # Project-local end-to-end verification skill (pstack)
│       └── verify-formal/      # Optional parser/state-machine formal checks (pstack)
├── pipeline/                   # Offline astack TypeScript asset-to-spec pipeline
├── mcp/                        # Local mstack (Rust/rmcp/Turso) or SQLite Knowledge MCP server
├── tools/                      # Deterministic one-time indexers/analyzers
├── docs/
│   ├── specs/                  # Generated subsystem specs (output of pipeline/)
│   └── contracts/              # Verified Interface Contracts (Phase 3 outputs)
├── src/                        # Writable adapter / shim / importer / port code
└── tests/                      # Unit, round-trip, property, parity, and integration tests
```

#### Minimal `AGENTS.md` snippet

```markdown
## Workflow & Boundaries
Follow the reverse engineering, porting, and agent stack guide.
- **Writable paths:** `src/`, `tests/`, `tools/`, `docs/contracts/`, `.agent/checkpoints/`, `.agent/brain/`.
- **Read-only paths (never modify/clean/delete):** `<PATH_TO_ORIGINAL_INSTALL>`, `upstream/`, `docs/specs/` (regenerate only via `pipeline/`).
- **Compression rule:** When `headroom` CCR is active, call `headroom_retrieve` before locking byte offsets, hex/binary formats, error causes, or interface contracts. Keep `.agent/` checkpoints/brain as canonical memory.
- **Before coding:** Restore `.agent/checkpoints/latest.md`, query MCP index (`mcp/`), and produce `docs/contracts/<task>.md`.
- **Before merging:** Review uncompressed diffs, run `.agent/skills/verify-<app>/` against the read-only original install, and attach output evidence.
- **At session end:** Write an updated checkpoint and convert repeated mistakes into structural checks.
```

#### Verified Interface Contract (`docs/contracts/<task>.md`)

```markdown
# Contract: <Task / Subsystem Name>

- **Status:** Draft | Verified | Implemented
- **Branch / Worktree:** `<branch>`
- **Subsystem Tag:** `<e.g., animations | physics | ui | network | renderer>`
- **Raw Sources Verified (if `headroom` active):** yes (no unresolved CCR markers) | n/a

## Source References (Read-Only Evidence)
- Unpacked / original files: `<path>` (`<what it defines>`)
- MCP / indirect refs: `<caller → callee / tag → target>`
- SDK / whitepaper notes: `<citation / offset / rule>`

## Interface Specification
- **Inputs:** `<types, ranges, encodings, coordinate conventions, units>`
- **Outputs:** `<types, side effects, invariants>`
- **State transitions / failure modes:** `<edge cases, invalid input behavior>`

## Facts vs. Assumptions
- **Verified facts:** `<with evidence>`
- **Assumptions to confirm:** `<test plan for each>`
- **Open unknowns:** `<blocked items>`

## Verification Plan
- **End-to-end check (`verify-<app>`):** `<command & expected match vs. original install>`
- **Formal / property check (if parser or state machine):** `<invariant / round-trip / transition check>`
```

#### Lean Session Checkpoint (`.agent/checkpoints/latest.md`, ~20–30 lines)

```markdown
# Checkpoint: <YYYY-MM-DD HH:MM>

- **Branch / HEAD:** `<branch>` @ `<short-sha>`
- **Worktree state:** clean | `<dirty files>`
- **Active task:** `<one-line goal>`
- **Contract:** `docs/contracts/<task>.md`

## Verified Decisions & Discoveries
- `<decision or quirk>` — evidence: `<path / offset / command>`

## Reversals / Rejected Approaches
- `<what failed & why so next session does not retry>`

## Verification Status
- Last run: `<command>` → PASS | FAIL (`<summary>`)

## Next Concrete Steps
1. `<first exact action>`
2. `<second exact action>`

## Candidate `/correct` Promotions
- `<repeated mistake → proposed type/lint/test/hook fix>`
```

#### Upstream Diff Triage Checklist

- [ ] Does the diff contain **new guardrails, verification patterns, or investigation playbooks** worth adopting?
- [ ] Were any `gstack` slash commands renamed, split, or removed that our docs/rules reference?
- [ ] Did `astack` beta change `Component`, `Pipeline`, `Port`, or provider signatures used by `pipeline/`?
- [ ] Did `mstack` update `rmcp`, Turso, auth, or `services/template` patterns relevant to `mcp/`?
- [ ] Did `headroom` change proxy flags, MCP tool names (`headroom_retrieve`), CCR cache behavior, or compressor defaults?
- [ ] Did `pstack` change skill layout or `SKILL.md` conventions under `pstack/`?
- [ ] Did `aoci-code`, `depwire`, or `CodeEraser` change CLI flags, MCP tool names, license terms, language grammars, or hook contracts (e.g., `ce.toml` `knobs_digest` re-pinning)?
- [ ] **Never merge upstream mirror PRs blindly into live rules:** keep `upstream/` updated, then cherry-pick approved patterns in a separate focused edit.

### Keeping up with upstream repositories

| Approach | Latency | Best For | Maintenance |
| --- | --- | --- | --- |
| **Option A: Atom Feed → Webhook → GitHub Action** *(Recommended)* | 1–5 min | Maintaining a personal `my-work-stack` repo via auto-opened PRs | Low |
| **Option B: Local Sparse Mirror + Agent Check Skill** | On-demand / 30 min–hourly | Local-only rules (`.claude/`, `.cursor/`, Obsidian vault) with zero cloud setup | Very low |
| **Option C: Native Auto-Update** | Automatic | Running `pstack` / `gstack` directly as installed tools rather than cherry-picking ideas | Zero |

#### Option A: Near-instant sync via Atom feeds + GitHub Actions

Poll these verified Atom feeds with n8n, Pipedream, Make, or Huginn (note **`pstack.atom`** for `cursor/plugins` and **`master.atom`** for `astack`):

```text
https://github.com/garrytan/gstack/commits/main.atom
https://github.com/cursor/plugins/commits/main/pstack.atom
https://github.com/astack-tech/astack/commits/master.atom
https://github.com/markustripp/mstack/commits/main.atom
https://github.com/headroomlabs-ai/headroom/commits/main.atom
https://github.com/aoci-spec/aoci-code/commits/main.atom
https://github.com/depwire/depwire/commits/main.atom
https://github.com/skymanbp/CodeEraser/commits/main.atom
# Optional (cross-project memory only):
# https://github.com/gzoonet/cortex/commits/main.atom
```

On update, send `POST https://api.github.com/repos/<YOUR_USER>/<YOUR_WORK_STACK_REPO>/dispatches` with `Authorization: Bearer <GITHUB_PAT>` (fine-grained PAT scoped to `contents: write`), `Content-Type: application/json`, and body `{ "event_type": "upstream-stack-updated" }`.

Add `.github/workflows/sync-upstreams.yml` to your personal stack repo:

```yaml
name: Sync Upstream Stacks

on:
  repository_dispatch:
    types: [upstream-stack-updated]
  schedule:
    - cron: '0 * * * *' # Fallback hourly check
  workflow_dispatch:

permissions:
  contents: write
  pull-requests: write

jobs:
  sync:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Mirror upstream repos
        shell: bash
        run: |
          set -euo pipefail
          mkdir -p upstream

          for repo in \
            "garrytan/gstack" \
            "astack-tech/astack" \
            "markustripp/mstack" \
            "headroomlabs-ai/headroom" \
            "aoci-spec/aoci-code" \
            "depwire/depwire" \
            "skymanbp/CodeEraser"; do
            name=$(basename "$repo")
            rm -rf "upstream/$name"
            git clone --depth 1 "https://github.com/$repo.git" "upstream/$name"
            rm -rf "upstream/$name/.git"
          done

          rm -rf upstream/pstack /tmp/cursor-plugins
          git clone --depth 1 --filter=blob:none --sparse https://github.com/cursor/plugins.git /tmp/cursor-plugins
          git -C /tmp/cursor-plugins sparse-checkout set pstack
          cp -r /tmp/cursor-plugins/pstack upstream/pstack
          rm -rf /tmp/cursor-plugins

      - name: Open PR if anything changed
        uses: peter-evans/create-pull-request@v7
        with:
          branch: sync/upstream-stacks
          title: "chore: sync upstream agent stacks"
          body: "Automated mirror update from gstack, pstack, astack, mstack, headroom, aoci-code, depwire, and CodeEraser. Review diffs using the Upstream Diff Triage Checklist before cherry-picking changes into your live stack."
          delete-branch: true
```

*(Optional AI triage: before `create-pull-request`, pipe `git diff --stat upstream/` and selected hunks to an LLM CLI to list genuinely new patterns, guardrails, or breaking changes in the PR body. Add `"gzoonet/cortex"` to the loop if you adopt it.)*

#### Option B: Local reference mirror (Windows PowerShell + Unix)

Save as `sync-stack-radar.ps1` and schedule via Windows Task Scheduler (every 30–60 min) or run manually:

```powershell
$ErrorActionPreference = 'Stop'
$radar = Join-Path $HOME '.stack-radar'
$tmp   = Join-Path $env:TEMP 'cursor-plugins-radar'

if (-not (Test-Path (Join-Path $radar '.git'))) {
  New-Item -ItemType Directory -Force -Path $radar | Out-Null
  git -C $radar init | Out-Null
}

foreach ($repo in @(
  'garrytan/gstack',
  'astack-tech/astack',
  'markustripp/mstack',
  'headroomlabs-ai/headroom',
  'aoci-spec/aoci-code',
  'depwire/depwire',
  'skymanbp/CodeEraser'
  # Optional: 'gzoonet/cortex'
)) {
  $name = Split-Path $repo -Leaf
  $dest = Join-Path $radar $name
  if (Test-Path $dest) { Remove-Item -Recurse -Force $dest }
  git clone --depth 1 "https://github.com/$repo.git" $dest
  Remove-Item -Recurse -Force (Join-Path $dest '.git')
}

$pstackDest = Join-Path $radar 'pstack'
if (Test-Path $pstackDest) { Remove-Item -Recurse -Force $pstackDest }
if (Test-Path $tmp) { Remove-Item -Recurse -Force $tmp }
git clone --depth 1 --filter=blob:none --sparse https://github.com/cursor/plugins.git $tmp
git -C $tmp sparse-checkout set pstack
Copy-Item -Recurse (Join-Path $tmp 'pstack') $pstackDest
Remove-Item -Recurse -Force $tmp

git -C $radar add -A
if (git -C $radar status --porcelain) {
  $stamp = Get-Date -Format 'yyyy-MM-dd HH:mm:ss'
  git -C $radar commit -m "chore: snapshot upstreams ($stamp)"
}
```

On macOS / Linux, run the same shallow/sparse sync logic from `cron` (every 30 min) or a `launchd` plist targeting `~/.stack-radar/`.

Create a local `/check-upstreams` skill/prompt:

> Run `git -C <radar-path> log --stat -p --since="24 hours ago"` (or since the last reviewed commit SHA). Compare against my personal rules/skills directory. Ignore churn, typos, and unrelated plugins. List only genuinely new workflow patterns, safety guardrails, verification techniques, compression/CCR changes, or breaking API changes (especially `astack` beta, `headroom` proxy flags, and `gstack` renamed commands), and propose targeted diffs without auto-applying them.

#### Option C: Native auto-updates *(direct tool usage only)*

- **`pstack` in Claude Code:** Third-party marketplace auto-update defaults to off; enable via `/plugin` → **Marketplaces** → `cursor-plugins` → **Enable auto-update**.
- **`gstack`:** Includes the built-in `gstack-upgrade` workflow tracking released versions.
- Skip Option C if you only cherry-pick ideas into your own stack.

---

## Golden Rules

1. **One question per investigation.** Write down the decision it will inform.
2. **Save the evidence once.** Keep build IDs, artifact paths and reproducible steps with the finding.
3. **Treat related source as a reference.** Verify behavior at the target boundary before relying on it.
4. **Expand when a discrepancy matters.** Stop once the evidence supports the decision.
5. **Keep original installs read-only.** Never mutate, clean, or overwrite baseline game files.
6. **Port verbatim first, modernize one layer at a time.** Separate portability fixes, refactors, and visual upgrades into distinct commits.
7. **Retrieve raw sources before locking invariants.** Never base offsets, binary layouts, or interface contracts on compressed output alone (`headroom_retrieve`).
8. **Verify parity automatically and fix mistakes structurally.** Prove adapters and importers against the original install, and turn repeated corrections into checks, types, or tests.

## Sources & References

- **Brink / id Tech 4 references:** [Splash Damage developer interview](https://www.gamedeveloper.com/business/thinking-brink-splash-damage-s-console-evolution) · [Doom 3 source release](https://github.com/id-Software/DOOM-3) · [ETQW 1.5 SDK](https://www.splashdamage.com/news/etqw-1-5-software-development-kit-available/) · [Brink PC update changelog](https://www.splashdamage.com/news/brink-pc-update-released/)
- **Agent stack repositories (core):** [`garrytan/gstack`](https://github.com/garrytan/gstack) · [`cursor/plugins` (`pstack`)](https://github.com/cursor/plugins/tree/main/pstack) ([README](https://github.com/cursor/plugins/blob/main/pstack/README.md), [Guide](https://github.com/cursor/plugins/blob/main/pstack/docs/guide/README.md), [Setup](https://github.com/cursor/plugins/blob/main/pstack/docs/guide/01-setup.md)) · [`markustripp/mstack`](https://github.com/markustripp/mstack) · [`headroomlabs-ai/headroom`](https://github.com/headroomlabs-ai/headroom) · [`astack-tech/astack`](https://github.com/astack-tech/astack) *(default branch: `master`)*
- **Recommended additions & optional cross-project tool:** [`aoci-spec/aoci-code`](https://github.com/aoci-spec/aoci-code) (`FSL-1.1-MIT`) · [`depwire/depwire`](https://github.com/depwire/depwire) (`BUSL-1.1` → Apache-2.0 on 2029-02-25) · [`skymanbp/CodeEraser`](https://github.com/skymanbp/CodeEraser) (`Apache-2.0`) · [`gzoonet/cortex`](https://github.com/gzoonet/cortex) (`MIT`, optional)

[Back to Development Docs](README.md) · [Making a Game from Scratch](game-development.md)

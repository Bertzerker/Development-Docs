# AI Game Development
**A practical primer for directing a team of AI agents**

> Build one playable scene. Give each agent a way to test its work in isolation. Bring the pieces together while changes are still small.

> [!IMPORTANT]
> **One writing agent, one Git worktree, one branch.** This includes the lead and any QA agent that writes files. Open each session in its assigned folder. Two agents in the same folder can overwrite each other before either makes a commit. [See the three-agent setup](#codex-claude-and-antigravity).

**Companion guide** — [AI-assisted reverse engineering](reverse-engineering.md) covers how to investigate an existing game with repeatable tests, source references and focused agent tasks.

## Table of Contents

- [1. Define the game](#1-define-the-game)
- [2. Make a sandbox](#2-make-a-sandbox)
- [GitHub in five minutes](#github-in-five-minutes)
- [3. Establish an Agent Hierarchy](#3-establish-an-agent-hierarchy)
  - [Codex, Claude and Antigravity](#codex-claude-and-antigravity)
  - [Copy-ready start prompts](#copy-ready-start-prompts)
- [4. Build a Vertical Slice](#4-build-a-vertical-slice)
  - [Test Everything in Parallel](#test-everything-in-parallel)
- [5. Make the Game](#5-make-the-game)
- [6. Models and motion capture](#6-models-and-motion-capture)
- [7. Sound Design](#7-sound-design)
- [8. Optimize Aggressively](#8-optimize-aggressively)
- [9. Package and Release](#9-package-and-release)
- [Golden Rules](#golden-rules)

**Workflow at a glance**

```mermaid
flowchart LR
    subgraph Prep["1–3 · Define & Setup"]
        direction TB
        D["1. Define Game<br/>GAME_DESIGN.md"] --> S["2. Make Sandbox<br/>ENGINE.md"]
        S --> H["3. Agent Hierarchy<br/>AGENTS.md"]
    end

    subgraph Build["4–7 · Build & Test Loop"]
        direction TB
        V["4. Vertical Slice<br/>1st Playable Mission"] --> M["5. Expand in Batches<br/>6–7. Models, Mocap, Sound"]
        M --> QA{"Parallel QA<br/>Checks Pass?"}
        QA -- "Fix in worker branch" --> M
    end

    subgraph Ship["8–9 · Optimize & Ship"]
        direction TB
        O["8. Profile & Optimize<br/>Target Hardware"] --> R["9. Package & Release<br/>Tagged Build"]
    end

    H --> V
    QA -- "Verified" --> O
```

## 1. Define the game

Write a short `GAME_DESIGN.md` that every agent can refer to. Answer five questions before assigning work.

- **What does the player do repeatedly?** Name the genre, core actions and reward for completing a loop.
- **How should it feel?** Describe the art direction, camera, physics and control style.
- **How big is the game?** Set limits on locations, missions and playable characters. List ideas that can wait.
- **Where and how will people play?** Choose platforms, minimum hardware, input devices and single-player or multiplayer support.
- **What counts as finished?** Give the first playable build and the full release separate acceptance criteria.

**Example first milestone** — Walk down one street, enter a car, complete a delivery, then save and reload. Build the city once that loop works.

## 2. Make a sandbox

Choose an engine such as Godot, Unreal, Source or id Tech, or build a small custom runtime. Make features load independently like mods. A vehicle developer should be able to spawn a car on a test track without loading the city.

Document units, coordinates, events, asset formats and save data in `ENGINE.md`. Give each worker a fast way to reproduce the same situation.

- Load one module with a small test scene and substitute unfinished dependencies with simple stand-ins.
- Support hot reloading where practical. Otherwise provide a quick scene restart.
- Add debug commands to spawn objects, reset the scene and jump to a mission checkpoint.
- Log inputs, events and errors. Let automated tests launch the same scene with a fixed starting state.

```mermaid
flowchart LR
    subgraph Contract["Shared Contract · ENGINE.md"]
        direction TB
        IF["Shared Interfaces<br/>& Events"]
        DBG["Debug Commands<br/>Spawn · Reset · Checkpoint"]
        LOG["Structured Logs<br/>Inputs · Events · Errors"]
    end

    subgraph Sandbox["Isolated Worker Sandbox · e.g. Vehicles"]
        direction TB
        SCENE["Small Test Scene<br/>Test Track"]
        MOD["Vehicle Module<br/>Steering · Braking · Damage"]
        STANDIN["Simple Stand-Ins<br/>Flat Road · Mock Driver"]
        ITER(["Edit → Hot Reload / Reset → Replay"])
    end

    IF --> MOD
    STANDIN -. "Substitutes unfinished deps" .-> MOD
    SCENE --> MOD
    DBG --> SCENE
    MOD --> LOG
    MOD --> ITER
    ITER --> SCENE
```

Try the sandbox yourself. Can you change the braking force, reset the car and repeat the same stop without loading the open world?

## GitHub in five minutes

**Git** records project history. **GitHub** hosts the shared repository. Think of a commit as a save point for the project.

| Term | When to use it |
| --- | --- |
| Fork | Make your own copy of another repository on GitHub. |
| Branch | Develop a feature without changing the stable version. |
| Worktree | Give each active agent a separate folder with its own branch. |
| Merge | Bring a tested feature into the shared game. |
| Tag | Name a known good commit, such as `playable-01`. |
| Rollback | Recover a working version when an integration breaks. |

Keep `main` playable. Combine features on `development`, test them together, then merge into `main` and tag the build. Let AI handle routine commits, pulls and pushes in the background.

```mermaid
gitGraph
    commit id: "init sandbox"
    branch development
    checkout development
    commit id: "ENGINE.md interfaces"
    branch vehicles
    checkout vehicles
    commit id: "steering + braking"
    checkout development
    branch characters
    checkout characters
    commit id: "enter/exit car"
    checkout development
    merge vehicles id: "merge vehicles"
    merge characters id: "merge characters"
    commit id: "slice QA pass"
    checkout main
    merge development id: "playable build" tag: "playable-01"
```

> **When things go wrong** — Save unfinished work on a rescue branch. Start a recovery branch from the last good tag. On shared branches, revert faulty commits to preserve history. Require approval before force-pushing or discarding work.

Use Git LFS for large binary assets. Back up originals separately. Exclude caches, generated builds and secrets.

## 3. Establish an Agent Hierarchy

Start with one **lead agent**. Give it the game design, the current project and your first playable milestone. Ask it to identify what the engine must provide before workers can build features independently.

### Codex, Claude and Antigravity

For the delivery mission, split the work at the car door. Claude handles the character approaching the door. Antigravity handles the car accepting a driver. Codex defines the shared event and tests both halves together. You can swap tools between roles. Give every additional writing session its own row, even when two sessions use the same model.

| Session | Open this folder | Branch | Owns |
| --- | --- | --- | --- |
| Codex · Lead | `Game-lead/` | `development` | Shared events, integration scene, `WORKERS.md` and merges |
| Claude Code · Characters | `Game-characters/` | `feature/characters` | `characters/`, entry animation and character tests |
| Antigravity · Vehicles | `Game-vehicles/` | `feature/vehicles` | `vehicles/`, seat occupancy and vehicle tests |

**Parallel development, one integration branch**

```mermaid
flowchart TD
    Lead["Codex · Lead<br/>Game-lead/ · development<br/>Commit the shared event and tests"]
    Lead -->|Same base commit| C
    Lead -->|Same base commit| A
    C["Claude Code · Characters<br/>Game-characters/ · feature/characters<br/>Test the entry animation"]
    A["Antigravity · Vehicles<br/>Game-vehicles/ · feature/vehicles<br/>Test seat occupancy"]
    C -->|Commit ID and test report| R
    A -->|Commit ID and test report| R
    subgraph Integration["Codex · Game-lead/ · development"]
        R["Review both handoffs and diffs"]
        R --> M1["Merge characters and run character tests"]
        M1 --> M2["Merge vehicles and run vehicle tests"]
        M2 --> Q{"Delivery mission passes?"}
    end
    Q -->|Yes| Main["Promote tested build to main"]
    Q -->|No| Fix["Assign the failure to its owner"]
    Fix -.->|Revised commit and tests| R
```

Only Codex merges into `development`. Stop at the first failed check. The responsible agent fixes the issue in its own worktree. Codex reviews the new commit and resumes at the failed step.

**If Antigravity is already running**, keep it in its current folder. Ask it to report its branch, completed tasks, commit IDs and pending edits. Run `git worktree list` and check `git status --short --branch` in that folder. Never switch its branch, stash its changes or reset its files from another session. Start the lead in a separate folder from a known good commit. A new worktree sees committed history only. Let Antigravity finish and commit its work before integrating it. If it occupies `development`, use a fresh integration branch for the lead.

#### Set up a new team

From a clean `Game/` checkout on `main`, the coordinator runs the following once. This example assumes the three branch names and sibling folders are unused. If a branch already exists and is free, use `git worktree add ../Game-lead development` to check it out. If a folder is already assigned, leave it with its owner.

```bash
git worktree list
git worktree add -b development ../Game-lead main
```

Open **only** `Game-lead/` in Codex. Have it commit the rules, test scene and event contract on `development`. For example, the car emits `DriverSeated(driverId, vehicleId)` once after accepting a seat request. From `Game-lead/`, create both worker branches from that same commit.

```bash
git worktree add -b feature/characters ../Game-characters development
git worktree add -b feature/vehicles ../Game-vehicles development
git worktree list
```

Open the matching folder in each tool. Paste this check into **every** session before granting it a task. Fill in the expected values from the assignment table.

> Run `git rev-parse --show-toplevel`, `git branch --show-current` and `git status --short`. Report the results. Stop before editing if the folder or branch differs from [folder] and [branch], or if you find unexplained edits. Read `AGENTS.md` and `ENGINE.md` explicitly. Edit only [owned paths] and your own handoff. Keep builds, caches and test saves separate. Never change another session’s checkout.

#### Bring the two halves together

1. **Agree on the contract.** Claude tests the animation with a simulated seat response. Antigravity tests an empty seat and an occupied seat with a dummy driver. Only Codex edits the shared scene and event definition. Give binary assets such as a Blender file a single owner too.
2. **Hand off a commit.** Each worker commits its implementation, then commits a short note such as `handoffs/vehicles.md` with the implementation SHA, test command, result and open issues. Send the branch and final commit ID to the lead. Separate chats do not automatically share updates. On another machine, push the branch and have the lead fetch it.
3. **Review one change at a time.** Codex reads each committed note with `git show feature/vehicles:handoffs/vehicles.md` or the equivalent character path. Review the diff, merge the reviewed commit into `development` and run the relevant tests before taking the next change. Worktrees isolate edits, but overlapping changes can still conflict at merge time.
4. **Play the handoff.** Enter the car twice. The first request should trigger one animation and one HUD switch. The second should leave the occupied seat unchanged. If both events fire twice, the lead records the failure and assigns the fix to the owner. Promote the tested result to `main` only after the mission passes.

### Copy-ready start prompts

Use these in your **game repository**. Start Codex first. Once it reports the three paths, open each worker in its assigned folder and copy its entire prompt. Append the path, branch and base SHA that Codex reported for that worker. These examples use one local Git repository. If the tools have separate chats, paste each worker’s final message back into the original Codex chat. All three sessions can read committed files by SHA.

#### Codex · Lead and worktree setup

```text
You are the game development lead. Read AGENTS.md if present. Inspect
git worktree list, git branch --list and git status --short --branch.
Confirm the intended project and main baseline. Never switch, clean or
stash another session's checkout. Leave active work untouched.

Run the following from the repository root for a fresh setup. For each
worktree, skip creation if already assigned to this team on the correct
branch. If a branch exists but is unused, attach it without -b or a start
point after checking its history. Stop on conflicting ownership, unrelated
edits or a missing baseline. Do not reset branches or force any operation.

git worktree add -b development ../Game-lead main

Work only in ../Game-lead from here. Verify the absolute root and branch.
Read GAME_DESIGN.md and ENGINE.md. Define the seat request, rejection
and DriverSeated(driverId, vehicleId) event in ENGINE.md. Prepare the
shared test scene and document how to run it. Own the integration files
and WORKERS.md. Keep feature code with its assigned worker.
Commit only the shared setup. From Game-lead, run:
git worktree add -b feature/characters ../Game-characters HEAD
git worktree add -b feature/vehicles ../Game-vehicles HEAD
git worktree list

Verify both workers start at the shared commit. Report absolute paths,
branches and base SHA. Wait for both handoffs. Do not assume the other
tools have started or that you can read their chats.

If a worker reports no commit, resolve the blocker before merging.
On receipt, verify each final SHA belongs to the assigned branch. Inspect
git diff BASE...SHA and git show SHA:handoffs/NAME.md using actual values.
Check ownership and evidence before merging each reviewed SHA separately
into development. Stop on conflicts and return fixes to the owner.
Test after each merge. Replay the delivery and check that entering twice
produces one animation and one HUD change. Record merged SHAs, failures
and remaining work in WORKERS.md.
Report the result. Leave main and remote publishing to the maintainer.
```

#### Claude Code · Characters

```text
You are the characters worker. Codex owns setup and integration.
Expected folder: Game-characters/
Expected branch: feature/characters
Run git rev-parse --show-toplevel, git branch --show-current, git rev-parse
HEAD and git status --short. Compare with the lead's assignment and base.
If missing, mismatched or unexpectedly dirty, stop and tell Codex. Never
switch branches or create a substitute checkout. Read AGENTS.md if present
and ENGINE.md and GAME_DESIGN.md. Use separate local builds, caches and saves.

Own characters/ and its tests. Implement the door interaction and entry
animation using the shared seat contract. Simulate an accepted request,
a rejection and a repeated event. Verify that entry plays once on success
and never on rejection. Leave the car and shared scene to their owners.

Commit only your feature and tests. Then commit handoffs/characters.md
separately with the implementation SHA, changed files, test commands,
actual results, skipped checks and blockers. Flag shared interface changes
for Codex instead of editing shared files.
Run git rev-parse HEAD. Return this message with actual values:
Codex | feature/characters | final SHA | handoffs/characters.md |
result | blockers | next action
If blocked before committing, say "no commit". Do not merge or push.
```

#### Antigravity · Vehicles

```text
You are the vehicles worker. Codex owns setup and integration.
Expected folder: Game-vehicles/
Expected branch: feature/vehicles
Run git rev-parse --show-toplevel, git branch --show-current, git rev-parse
HEAD and git status --short. Compare with the lead's assignment and base.
If missing, mismatched or unexpectedly dirty, stop and tell Codex. Never
switch branches or create a substitute checkout. Read AGENTS.md if present
and ENGINE.md and GAME_DESIGN.md. Use separate local builds, caches and saves.

Own vehicles/ and its tests. Implement seat occupancy with a dummy driver.
Emit DriverSeated(driverId, vehicleId) once on acceptance. Test a free seat,
a duplicate request and a competing driver. Confirm the original occupant
remains seated. Leave character animation and the shared scene untouched.

Commit only your feature and tests. Then commit handoffs/vehicles.md
separately with the implementation SHA, changed files, test commands,
actual results, skipped checks and blockers. Flag shared interface changes
for Codex instead of editing shared files.
Run git rev-parse HEAD. Return this message with actual values:
Codex | feature/vehicles | final SHA | handoffs/vehicles.md |
result | blockers | next action
If blocked before committing, say "no commit". Do not merge or push.
```

### Prompt for the lead agent

> Verify your dedicated lead worktree and branch first. List active worktrees and record each assignment, base commit and owned paths in `WORKERS.md`. Reserve a separate worktree and branch for each writer before starting it.
>
> Read `GAME_DESIGN.md` and inspect the project. Build the smallest sandbox that supports our first mission. Document the shared interfaces in `ENGINE.md` and the working rules in `AGENTS.md`. Write a separate, ready-to-use prompt for each worker. Include its branch, worktree, files, dependencies, test scene and definition of done.
>
> Keep your own coding focused on the engine, integration and fixes where systems meet. Review worker handoffs, merge tested changes and update `WORKERS.md`. Send feature-specific bugs back to the worker responsible.

### GTA-style example · Who builds what?

Each worker owns the logic for one part of the game. Give workers simple stand-ins for unfinished dependencies so they can start in parallel.

| Agent | Owns | First independent test |
| --- | --- | --- |
| Lead | Engine, shared events, loading and saves | Load one test scene, save and restore it |
| Open world | Streets, buildings, collision and streaming | Cross a district boundary without falling through the road |
| Vehicles | Steering, braking, suspension and damage | Drive a slalom and brake on a slope |
| Characters | Walking, interaction and animation | Enter and leave a stationary car |
| Weapons | Firing, ammunition and hit detection | Hit a moving target and reload |
| NPCs | Pedestrian behavior, traffic and navigation | Reroute around a blocked street |
| Missions | Objectives, rewards and failure conditions | Complete a delivery and receive payment once |
| Audio | Engine sounds, impacts and spatial mixing | Hear a passing car move across the stereo field |
| UI | Prompts, map and HUD | Switch from a walking prompt to a speedometer |
| QA | Automated scenarios and regression tests | Replay the mission from a clean save |

**How the pieces fit together** — When the player enters a car, the character system requests a seat. The vehicle system confirms it and emits a `DriverSeated` event. The camera, HUD and audio respond independently. The UI worker can simulate that event before the car is drivable.

```mermaid
sequenceDiagram
    participant C as Characters
    participant V as Vehicles
    participant Bus as Shared Event Bus
    participant Cam as Camera
    participant UI as UI / HUD
    participant Aud as Audio

    C->>V: RequestSeat()
    V-->>C: ConfirmSeat()
    V->>Bus: Emit DriverSeated

    par Independent Responses
        Bus->>Cam: Switch to driving camera
    and
        Bus->>UI: Swap walk prompt for speedometer
    and
        Bus->>Aud: Enable cabin & engine mix
    end

    Note over Bus,UI: UI worker can simulate DriverSeated<br/>in isolation before Vehicles is drivable
```

### Prompt for a worker

> Verify your assigned worktree and branch before editing. Stop if either is wrong. Read `GAME_DESIGN.md`, `ENGINE.md` and `AGENTS.md`. Implement [feature] on [branch] in [worktree]. Edit only [owned files]. Use [shared interface] and demonstrate [expected behavior] in [test scene]. Flag any required interface change to the lead. Write a handoff in `handoffs/[worker].md` with the commit ID, what changed, how to run it, test results and outstanding issues.

The lead summarizes these files in `WORKERS.md`. Keep confirmed bugs in `BUGS.md` and record decisions worth preserving in `DECISIONS.md` so the next session can pick up where the last one ended.

```mermaid
flowchart LR
    GD["GAME_DESIGN.md"] --> LEAD["Lead Agent<br/>Engine · Integration · Merges"]
    LEAD --> SPEC["ENGINE.md & AGENTS.md<br/>Interfaces · Rules"]

    subgraph WT["Parallel Worktrees · Own Branch & Test Scene"]
        direction TB
        W1["Feature Workers (1 system each)<br/>World · Vehicles · Characters · Weapons<br/>NPCs · Missions · Audio · UI"]
        QA["QA Agent (Own Save Folders)"]
    end

    SPEC --> WT
    WT --> HO["handoffs/[worker].md<br/>Commit · Changes · Tests"]
    HO -. "Review & merge" .-> LEAD
    LEAD --> MEM["Project Memory<br/>WORKERS.md · BUGS.md · DECISIONS.md"]
```

## 4. Build a Vertical Slice

A vertical slice is a small, playable section that shows how the finished game should feel. Pick one mission that exercises the core systems together. For the GTA-style game, build **one block, one car, one character and one delivery**.

1. **Start on foot.** Find the parked car using the map and approach the driver’s door.
2. **Get in.** Check that the animation, camera, controls, sound and HUD switch together.
3. **Drive the route.** Navigate a tight corner, avoid a pedestrian and stop at the destination.
4. **Finish the job.** Exit the car, deliver the package and collect the reward.
5. **Save and reload.** Confirm the car stays parked, the mission stays complete and the player cannot collect twice.

Try breaking the sequence. Block the driver’s door, abandon the car halfway through or reload just before delivery. Ask QA to turn each failure into a repeatable test.

```mermaid
flowchart TB
    subgraph Slice["Playable Vertical Slice · 1 Block, 1 Car, 1 Delivery"]
        direction LR
        S1["1. On Foot<br/>Find Parked Car"] --> S2["2. Get In<br/>DriverSeated Switch"]
        S2 --> S3["3. Drive Route<br/>Corner & Traffic"]
        S3 --> S4["4. Deliver<br/>Pay Once"]
        S4 --> S5["5. Save & Reload<br/>Verify State"]
    end

    Slice -. "Failure modes · Block door · Abandon car · Reload mid-run" .-> QA["QA Regression Test<br/>Turn Every Failure into a Repeatable Check"]
```

### Test Everything in Parallel

Start testing with the first playable slice and keep these checks running throughout production. Give QA agents the same build and separate save folders so they can work simultaneously without changing each other’s results.

| Test | What to check in the delivery mission |
| --- | --- |
| Unit and integration | Check the reward calculation alone, then confirm that completing the mission pays exactly once. |
| Automated gameplay | Replay recorded inputs from a known starting state. Check each objective and the final balance. |
| Physics and collision | Hit a curb, brake on a slope and try exiting beside a wall. Check for clipping and stuck characters. |
| Visual regression | Compare screenshots from fixed camera positions under the same lighting. Review unexpected changes to shadows, animation and HUD layout. |
| Save and load | Reload before and after payment. Open an older save and check inventory, position and mission state. |
| Stress and stability | Increase traffic and loop the route across district boundaries. Watch for crashes, memory growth and missing scenery. |
| Multiplayer, if supported | Disconnect and rejoin during the delivery. Compare vehicle ownership, mission state and rewards across clients. |

**Workers** run their own test scenes as they build. **The lead** merges one tested change at a time into `development` and reruns the mission after each merge. Mark every check as passed, failed or untested.

**Make failures reproducible.** In `BUGS.md`, record the build ID, starting save, inputs, expected result and actual result. Attach relevant logs, screenshots or a short recording. Keep a test for each fixed bug so it stays fixed.

```mermaid
flowchart LR
    W["Workers<br/>Test Scenes Pass"] --> L["Lead<br/>Merge 1 Change<br/>into development"]
    L --> B["Shared Build +<br/>Separate QA Saves"]

    subgraph QA["Parallel QA Suite"]
        direction TB
        Q1["Unit · Gameplay · Physics"]
        Q2["Visual · Save/Load · Stress"]
        Q3["Multiplayer (if supported)"]
    end

    B --> QA
    QA --> G{"All Pass?"}
    G -- "No" --> BUG["BUGS.md →<br/>Worker Fix"]
    BUG -.-> W
    G -- "Yes" --> PLAY["Human Playtest →<br/>Merge main & Tag"]
```

**Keep human playtesting in the loop.** Watch a first-time player navigate without hints. Ask where the controls felt awkward, whether the camera was comfortable and when the mission dragged. Use that feedback to refine the slice.

> **Ready to expand?** Hand the game to someone without explaining the controls. Can they finish the mission unaided? Do they want another run? If the drive feels dull, tune the handling or route before building more streets.

## 5. Make the Game

Once the first mission works, tag it as a playable checkpoint. Expand in small batches. Add a second vehicle to test whether handling can vary without rewriting the controller. Add a second district to exercise streaming. Then ask the mission worker to create a route that crosses both districts.

### Give the agents a clear optimization policy

> Prioritize gameplay and correctness. Record performance problems, but spend time on them during development only when they block testing or make the game unplayable. If that happens, measure the bottleneck and make the smallest useful fix. Leave the final frame-rate target for the optimization pass.
>
> Preserve original assets. Ask before compressing textures or audio, reducing mesh detail, lowering simulation quality or removing content. Keep unrelated refactoring and dependency upgrades out of feature work.

## 6. Models and motion capture

Use Higgsfield for character references. In Blender, prepare the mesh and enable tools or add-ons for rigging, weight painting and volume preservation.

1. Fit the skeleton to the character and check where the elbows and knees bend.
2. Start with automatic weights. Paint corrections where a joint pulls nearby clothing or collapses the mesh.
3. Set up inverse kinematics for planted feet and hands gripping the steering wheel. Check volume around the shoulders and hips in a seated pose.
4. Export one short clip and verify scale, facing direction and root motion in the engine before recording a full set.

### Six-color motion capture

**Starter kit** — Black fitted clothing, fluorescent markers, even lighting, a tripod and one 1080p or 4K camera at 60 fps. Record with OBS Studio. Start with three colors for a single view. Add three more for the reverse view.

| Performer’s side | Front | Back |
| --- | --- | --- |
| Right | 🟢 Green | 🔵 Blue |
| Center | 🟡 Yellow | 🟠 Orange |
| Left | 🔴 Red | 🟣 Purple |

![Front and back marker placement on the head, torso, arms and legs](motion-capture.png)

Use multiple markers per color. Place them over joint landmarks and along the torso. Left and right always belong to the performer. Record a neutral pose, then a short turn to check visibility and color separation.

1. **Track** with MediaPipe for pose estimates and OpenCV for colored markers. Use joint positions to distinguish markers of the same color.
2. **Reconstruct** with synchronized, calibrated cameras for 3D work. Explore FreeMoCap for this step. One camera works well for side-view references, but depth remains uncertain.
3. **Retarget** the tracked motion to the Blender rig. Have AI flag missing frames and smooth jitter. Check foot contact and hand placement in the engine.
4. **Capture details** in separate close-ups. Record fingers against a plain background. For expressions, use small skin-safe markers and contrasting lipstick.

## 7. Sound Design

Build a reusable library of original recordings and synthesized sounds. Keep clean masters and label each take by source, action and microphone position.

- **Shape the sound.** Pitch-bend an engine rev, stretch a scrape or filter a door slam to suggest a closed cabin.
- **Synthesize new textures.** Loop short waveform cycles in a wavetable synth for sustained tones. Try granular synthesis on a gravel recording for tire skids.
- **Layer and vary.** Combine a sharp impact with a low thump and a short rattle. Randomize takes and vary pitch slightly so repeated impacts sound distinct.
- **Mix in context.** Use compression to control peaks. Test distance, direction, occlusion behind walls and reverb in tunnels.

**Example vehicle mix** — Tie engine pitch to RPM, transmission sounds to gear changes, tire noise to slip and wind to speed. Listen inside the cabin, beside the road and in a tunnel. If a gear change masks a mission cue, adjust that layer independently.

## 8. Optimize Aggressively

Once the game is feature-complete, give the agents a measurable target and a repeatable benchmark. Specify the graphics preset so every run uses the same settings.

| Example target | Budget |
| --- | --- |
| CPU | Intel Core i5-8400 |
| GPU | NVIDIA GTX 1070 |
| System memory | 8 GB RAM |
| Display | 1920 × 1080 at the medium preset |
| Performance | 60 fps, about 16.7 ms per frame |

**Profile first.** Record a baseline on the target machine. Drive through dense traffic, cross a district boundary and enter a busy intersection. Capture CPU and GPU frame times, memory use and individual stutters. An average of 60 fps can hide a long pause whenever the next district loads.

| If the profiler shows… | Investigate |
| --- | --- |
| CPU time spent on traffic | Stagger distant AI updates, simplify distant physics and move independent work to other threads. |
| GPU time spent drawing the city | Test levels of detail, occlusion culling, batching and fewer draw calls. |
| Memory pressure | Check for retained assets, cap caches and unload unused districts. Test approved texture and audio compression on copies. |
| Hitches on first use | Separate asset loading from shader compilation. Try preloading nearby assets or warming up shaders. |

Change one thing at a time and replay the route. Compare timings, screenshots and gameplay against the baseline. Keep changes that improve the measured problem without breaking the agreed quality target.

```mermaid
flowchart LR
    BASE["Baseline<br/>i5-8400 · GTX 1070<br/>60 fps (16.7 ms)"] --> PROF["Profile Route<br/>CPU · GPU · Mem · Shaders"]
    PROF --> CHG["Pick Top Bottleneck<br/>Change 1 Variable"]
    CHG --> CMP["Replay & Compare<br/>Against Baseline"]
    CMP --> OK{"Faster &<br/>Quality OK?"}
    OK -- "Yes" --> KEEP["Keep Change"]
    KEEP -.-> PROF
    OK -- "No" --> REV["Revert"]
    REV -.-> CHG
```

Evaluate Vulkan or DirectX backends on the hardware you support. If you add RTX effects, keep ray tracing optional and test the standard rendering path on the GTX 1070.

### Test one final time

Run the full [parallel test suite](#test-everything-in-parallel) from Step 4 against the optimized release candidate. Repeat the benchmark on minimum hardware and check each supported renderer. Then have a person play through the delivery from a fresh start and an older save. Check for changes in handling, timing, audio and visual quality. If a fix changes the build, rerun the affected tests before signing off.

## 9. Package and Release

Automate the build so another developer can reproduce it from the same commit, tool versions and dependencies.

- [ ] **Build cleanly.** Package from a fresh checkout. Verify that required assets are included and local credentials, caches and development files are excluded.
- [ ] **Check rights and credits.** Review licenses for dependencies, models, fonts, music and recordings. Include required notices.
- [ ] **Install on a clean machine.** Launch without the editor or development tools. Test updates and uninstall behavior.
- [ ] **Check player settings.** Verify graphics presets, audio levels, remappable controls, subtitles and accessibility options persist after restarting.
- [ ] **Protect saves.** Back up a representative older save, upgrade it and confirm progress survives. Test recovery using the backup.
- [ ] **Verify diagnostics.** Confirm a controlled test failure produces a useful crash report with the correct build ID.
- [ ] **Prepare rollback.** Tag the exact commit, archive the tested package and release notes, and verify that the previous working build can be restored.

Ship the package you tested. Keep the build ID visible so players can tell you which version produced a bug.

---

## Golden Rules

1. **One worktree and branch per writing agent, including the lead.** Verify the folder, branch and file ownership before editing.
2. **Define interfaces before distributing work.** Agree on how systems communicate.
3. **Build small, test independently, integrate frequently.** Keep one mission playable throughout development.
4. **Use files as persistent agent memory.** Record decisions, handoffs and known bugs.
5. **Keep the project under version control.** Tag working builds and back up original assets independently.
6. **Never let AI silently sacrifice quality for performance.** Require approval for quality trade-offs.
7. **Prove the game is fun before scaling production.** Watch real people play.
8. **Optimize against measured targets.** Verify improvements on the hardware you promised to support.

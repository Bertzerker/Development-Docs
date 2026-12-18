# AI Game Development
**A practical primer for directing a team of AI agents**

> Build one playable scene. Give each agent a way to test its work in isolation. Bring the pieces together while changes are still small.

## 01 · Define the game

Write `GAME_DESIGN.md`. Describe what the player does repeatedly, what makes it fun, the art direction, multiplayer needs, target hardware and what counts as finished. List what can wait.

**Example first milestone** — Walk down one street, enter a car, complete a delivery, then save and reload. Build the city once that loop works.

## 02 · Make a sandbox

Choose an engine such as Godot, Unreal, Source or id Tech, or build a small custom runtime. Make features load independently like mods. A vehicle developer should be able to spawn a car on a test track without loading the city.

Document units, coordinates, events, asset formats and save data in `ENGINE.md`. Add quick reloads, debug commands, logging and a repeatable test scene.

## 03 · GitHub in five minutes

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

> **When things go wrong** — Save unfinished work on a rescue branch. Start a recovery branch from the last good tag. On shared branches, revert faulty commits to preserve history. Require approval before force-pushing or discarding work.

Use Git LFS for large binary assets. Back up originals separately. Exclude caches, generated builds and secrets.

## 04 · Set up the agents

Give the lead agent the design and engine rules. Ask it to write one prompt per worker. Keep the lead focused on the engine, shared interfaces, integration and fixes.

| Worker | Owns | Quick test |
| --- | --- | --- |
| World | Streets and streaming | Cross a district boundary |
| Vehicles | Handling and damage | Brake, turn and collide |
| Characters | Movement and animation | Enter and exit a car |
| Weapons | Firing and impacts | Hit a moving target |
| NPCs | Traffic and navigation | Reroute around a blocked road |

**Reusable worker prompt**

> Read GAME_DESIGN.md, ENGINE.md and AGENTS.md. Implement [feature] on [branch] within [owned files]. Demonstrate [acceptance test] in [test scene]. Ask the lead before changing shared interfaces. Report changes, test results, blockers and the commit ID in your own handoff file.

Have the lead consolidate handoffs in `WORKERS.md` so workers never overwrite one another’s reports.

## 05 · Build and test in parallel

Run worker tests alongside development. After each merge, replay the first mission, check save compatibility and compare screenshots. Give QA the build ID, inputs, expected result and actual result for each bug. Play it yourself to judge feel and pacing.

**Defer optimization until the game works.** Log performance issues and fix anything blocking playtesting. Require approval before reducing quality, compressing assets or replacing originals.

## 06 · Models and motion capture

Use Higgsfield for character references. Prepare the game mesh in Blender with rigging, weight painting and volume-preserving deformation tools. Check shoulders, knees and elbows in extreme poses before recording a full animation set.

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

## 07 · Build sound in layers

Record original sounds and keep clean masters. Use a sampler for playback, pitch bends and filtering. Turn short cycles into wavetables for sustained tones. Layer and compress the result as needed.

For a car, drive engine pitch from RPM, tire noise from slip and wind from speed. Test each layer alone, then listen from inside and outside the car.

## 08 · Optimize and ship

**Example target** — Core i5-8400 · GTX 1070 · 8 GB RAM · 1080p · 60 fps · 16.7 ms per frame.

Replay a demanding route on target hardware. Measure CPU and GPU time, memory and frame spikes. Fix the biggest bottleneck, repeat the route and compare visual quality. Evaluate Vulkan or DirectX against those measurements. Keep hardware ray tracing optional for supported GPUs.

Before release, test a clean install, older saves, controls, accessibility settings and asset licenses. Tag the exact build you ship and keep a tested recovery point.

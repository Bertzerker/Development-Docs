# AI Game Development
**A practical primer for directing a team of AI agents**

> Build one playable scene. Give each agent a way to test its work in isolation. Bring the pieces together while changes are still small.

## 01 · Define the game

Write `GAME_DESIGN.md`. Describe what the player does repeatedly, what makes it fun, the art direction, multiplayer needs, target hardware and what counts as finished. List what can wait.

**Example first milestone** — Walk down one street, enter a car, complete a delivery, then save and reload. Build the city once that loop works.

## 02 · Make a sandbox

Choose an engine such as Godot, Unreal, Source or id Tech, or build a small custom runtime. Make features load independently like mods. A vehicle developer should be able to spawn a car on a test track without loading the city.

Document units, coordinates, events, asset formats and save data in `ENGINE.md`. Add quick reloads, debug commands, logging and a repeatable test scene.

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

> **When things go wrong** — Save unfinished work on a rescue branch. Start a recovery branch from the last good tag. On shared branches, revert faulty commits to preserve history. Require approval before force-pushing or discarding work.

Use Git LFS for large binary assets. Back up originals separately. Exclude caches, generated builds and secrets.

## 03 · Establish an Agent Hierarchy

Start with one **lead agent**. Give it the game design, the current project and your first playable milestone. Ask it to identify what the engine must provide before workers can build features independently.

### Prompt for the lead agent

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

### Prompt for a worker

> Read `GAME_DESIGN.md`, `ENGINE.md` and `AGENTS.md`. Implement [feature] on [branch] in [worktree]. Edit only [owned files]. Use [shared interface] and demonstrate [expected behavior] in [test scene]. Flag any required interface change to the lead. Write a handoff in `handoffs/[worker].md` with the commit ID, what changed, how to run it, test results and outstanding issues.

The lead summarizes these files in `WORKERS.md`. Keep confirmed bugs in `BUGS.md` and record decisions worth preserving in `DECISIONS.md` so the next session can pick up where the last one ended.

## 04 · Build a Vertical Slice

A vertical slice is a small, playable section that shows how the finished game should feel. Pick one mission that exercises the core systems together. For the GTA-style game, build **one block, one car, one character and one delivery**.

1. **Start on foot.** Find the parked car using the map and approach the driver’s door.
2. **Get in.** Check that the animation, camera, controls, sound and HUD switch together.
3. **Drive the route.** Navigate a tight corner, avoid a pedestrian and stop at the destination.
4. **Finish the job.** Exit the car, deliver the package and collect the reward.
5. **Save and reload.** Confirm the car stays parked, the mission stays complete and the player cannot collect twice.

Try breaking the sequence. Block the driver’s door, abandon the car halfway through or reload just before delivery. Ask QA to turn each failure into a repeatable test.

> **Ready to expand?** Hand the game to someone without explaining the controls. Can they finish the mission unaided? Do they want another run? If the drive feels dull, tune the handling or route before building more streets.

## 05 · Make the Game

Once the first mission works, tag it as a playable checkpoint. Expand in small batches. Add a second vehicle to test whether handling can vary without rewriting the controller. Add a second district to exercise streaming. Then ask the mission worker to create a route that crosses both districts.

### Give the agents a clear optimization policy

> Prioritize gameplay and correctness. Record performance problems, but spend time on them during development only when they block testing or make the game unplayable. If that happens, measure the bottleneck and make the smallest useful fix. Leave the final frame-rate target for the optimization pass.
>
> Preserve original assets. Ask before compressing textures or audio, reducing mesh detail, lowering simulation quality or removing content. Keep unrelated refactoring and dependency upgrades out of feature work.

### Test in parallel, integrate frequently

- **Workers** run their own test scenes while other features are being built. Report what passed, what failed and what was never run.
- **The lead** merges one tested change at a time into `development`. Replay the delivery after each merge so a new failure is easy to trace.
- **QA agents** split the work across physics, save compatibility, visual comparisons and long sessions. For multiplayer, include disconnects and reconnects. Attach the build ID, reproduction steps, expected result, actual result and relevant logs or footage.
- **You** judge steering feel, camera comfort, pacing and whether the next mission is worth playing. Feed those decisions back into the design before scaling up content.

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

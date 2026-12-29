# Four more workflows for your own game

[Course](README.md) · [Quick reference](reference.md) · [Handoff template](templates/handoff.md)

Each pair starts with a design or evidence question in ChatGPT and ends with a small task for Codex. Replace the bracketed fields. Pass the approved answer between sessions along with the files the next step requires.

## 1. Turn “the jump feels floaty” into a test

**Give ChatGPT** a clip description, your physics tick rate and a target jump height. If you have consecutive frames, include the frame numbers and player position.

```text
The jump feels floaty. Physics runs at [ticks/second]. The target
height is [height and unit]. Compare changing ascent time, descent
time and input buffering. Which measurement would distinguish each
problem? Draft a three-run playtest that changes one variable at a time.
Mark any numeric targets that still need the designer's approval.
```

**Give Codex** the approved measurement plan and a test scene.

```text
Find the movement controller and the fixed-step update. In [test scene]
record takeoff, apex, landing and the input tick for one scripted jump.
Use existing debug tooling where possible. Keep tuning values unchanged.
Report the tick rate, height, ascent time and descent time for each run.
Flag measurements affected by camera motion or variable frame rate.
```

**Check** — An apex 18 simulation ticks after takeoff at 60 ticks per second is 0.30 seconds. A change to the camera alone should leave the measured world-space height unchanged.

## 2. Compare a port with the original build

**Give ChatGPT** two short state traces captured from the same input sequence.

```text
Compare the two traces by input ID and simulation tick. The original
reports centimeters and the port reports meters. Convert both to meters.
Show the first difference over [tolerance] and the last matching event.
Flag missing IDs separately. Avoid inferring a cause from the first
different screenshot.
```

**Give Codex** the first divergent input and the two traces.

```text
Follow input [ID] through the port's movement code. Find the unit
conversion and the simulation step. Propose a fixture that fails at the
first divergent tick. Preserve the reference capture and list any
unknown coordinate conventions. Stop after the test and diagnosis.
```

**Check** — 250 centimeters and 2.50 meters match. If an event exists in only one trace, aligning by row number can make every later event appear wrong. [Porting checklist](../reverse-engineering-and-porting.md#parity-verification-checklist)

## 3. Investigate a frame spike

**Give ChatGPT** a short redacted frame log with build, scene, frame ID, total frame time and phase durations.

```text
Our target is 60 frames per second. Separate warm-up from the measured
interval. For each build show sample count, median frame time and count
of frames above 1000/60 ms. List the three slowest frame IDs. Suggest
one controlled rerun. State whether the recordings are comparable.
```

**Give Codex** one suspect frame and the corresponding log lines.

```text
Trace the events near frame [ID] to existing instrumentation in [scene].
Check whether the CPU and GPU samples refer to the same frame and whether
the loading phase overlaps rendering. Give a minimal experiment that
could rule out asset loading. Avoid changing graphics settings or making
an optimization until the baseline is reproducible.
```

**Check** — For measured frames of 14, 17, 15, 31 and 16 ms, the median is 16 ms. Two frames exceed the budget. A low median can hide frequent misses. [Optimization guide](../game-development.md#9-optimize-aggressively)

## 4. Turn a screenshot into a UI regression case

**Give ChatGPT** two screenshots from the same menu, viewport size, language and UI scale. Mark which one is the approved baseline. [Image inputs](https://learn.chatgpt.com/docs/image-inputs)

```text
Compare these pause-menu screenshots. Describe visible overlap,
truncation and the selected control. Separate visible differences
from guessed causes. Write a manual check a tester can repeat using
a controller. Flag anything that needs an interaction to verify.
```

**Give Codex** the approved check, the screenshots and the name of the menu scene.

```text
Trace focus order and label sizing in [menu scene]. Reproduce the
longest localized label at [viewport and scale] using the project's UI
test harness. Check navigation down, up, cancel and reopen. Keep the
existing translation. Report which steps were exercised and which
still need a controller or a packaged build.
```

**Check** — A screenshot can show a clipped label. Demonstrating a working focus loop requires an input sequence and the resulting focus state.

[Back to the course](README.md) · [Quick reference](reference.md)

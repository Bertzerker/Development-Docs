# Four more Antigravity workflows for your own game

[Course](README.md) · [Quick reference](reference.md) · [Handoff template](templates/handoff.md)

Each recipe matches a common game-development problem to the Antigravity feature that fits it best. Replace the bracketed fields before running.

## 1. Lock down coyote time and input buffering

**When to use:** `/grill-me` + `/plan` (before touching the player controller).

```text
/plan /grill-me The jump feels unresponsive near platform ledges.
Physics runs at [ticks/second]. Ask one question at a time to settle
coyote time, jump buffer duration, and whether wall-jumps reset either
timer. Inspect the movement controller first instead of asking what the
code already answers. Stop at an implementation plan with a scripted
three-run test matrix. Keep tuning values unchanged until approved.
```

**Check** — At 60 ticks per second, a 6-tick coyote window is 0.10 seconds. Verify the plan distinguishes input-tick timing from camera motion or variable frame rate.

## 2. Check cross-engine port parity in parallel

**When to use:** Two read-only subagents (or `/swarm` when files are cleanly split) + golden trace fixture.

```text
Run two read-only subagents if available. Subagent A compares the
original trace [ref.csv] and port trace [port.csv] by input ID and
simulation tick (converting centimeters to meters, tolerance [tol]).
Flag missing IDs separately instead of aligning by row index.
Subagent B locates the first divergent input ID inside [port file] and
checks unit conversion and fixed-step order. Return one combined table
with the last matching event, first divergence, and a proposed fixture.
Do not edit source files.
```

**Check** — 250 centimeters and 2.50 meters match. One dropped event should show up as a missing ID, not shift every later tick into a false mismatch. [Parity checklist](../reverse-engineering-and-porting.md#parity-verification-checklist)

## 3. Chase a frame spike with `/boost`

**When to use:** `/boost` (available on paid plans) when a single hard timing or race-condition issue keeps resisting a quick fix; otherwise start with a normal planning session and a reproducible log excerpt.

```text
/boost Here is a redacted frame log from [build/scene] targeting 60 fps.
Separate warm-up frames from measured frames. Compute sample count,
median frame time, and frames over 16.67 ms. Trace the three slowest
frame IDs against existing instrumentation. Test whether asset loading
or shader compilation overlaps rendering before proposing any
optimization. Give one minimal experiment to confirm the root cause.
```

**Check** — For measured frames of 14, 17, 15, 31, and 16 ms, the median is 16 ms while two frames miss the budget. A low median hides recurring hitches. [Optimization guide](../game-development.md#9-optimize-aggressively)

## 4. Catch localized HUD clipping live with `/browser`

**When to use:** `/browser` against a local build or web HUD preview (built-in browser in the Antigravity App on eligible accounts, or Chrome DevTools MCP in CLI/IDE).

```text
/browser Open [http://127.0.0.1:PORT/menu], switch to the longest
localized label set ([locale]), and resize to [width]x[height]. Walk
down, up, cancel, and reopen with the keyboard. Capture a screenshot of
the pause menu and report any clipped text, overlap, console errors, or
broken focus return. Do not edit files.
```

**Check** — A static screenshot proves clipping or overlap. Proving focus loops work requires testing the ordered key sequence and recording which element held focus after each step.

[Back to the course](README.md) · [Quick reference](reference.md)

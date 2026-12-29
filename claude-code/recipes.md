# Four more Claude Code workflows for your own game

[Course](README.md) · [Quick reference](reference.md) · [Handoff template](templates/handoff.md)

Each workflow pairs a concrete game-dev task with the Claude Code feature built for it. Replace the bracketed fields before running.

## 1. Tune jump feel with checkpoints and `/rewind`

**When to use:** Interactive tuning experiments + `/rewind` (double `Esc`).

```text
Start in Plan Mode. Inspect the movement controller and fixed-step
update at [ticks/second]. Propose three single-variable experiments to
fix a floaty jump (ascent gravity, descent gravity, input buffer).
Wait for approval before editing. After each edit, run [scripted test]
and report takeoff, apex, landing tick, and max height. Keep tuning
values reversible so I can /rewind if feel regresses.
```

**Check** — An apex 18 ticks after takeoff at 60 ticks/s is 0.30 seconds. Remember `/rewind` tracks Edit/Write tool changes—not files modified only via Bash scripts.

## 2. Audit a cross-engine port with `Explore`

**When to use:** Read-only built-in `Explore` subagent (keeps big traces out of main context).

```text
Use Explore to compare [ref.csv] and [port.csv] by input ID and
simulation tick. Convert centimeters to meters before comparing against
tolerance [tol]. Report the last matching event, first divergent input
ID, and any IDs missing from one side separately. Trace the divergent
input to the port file and stop before editing anything.
```

**Check** — 250 cm equals 2.50 m. Aligning by row number instead of input ID turns one missing event into a cascade of false mismatches. [Parity checklist](../reverse-engineering-and-porting.md#parity-verification-checklist)

## 3. Triage a frame spike with `/debug`

**When to use:** Bundled `/debug` skill + controlled Bash log analysis.

```text
/debug Analyze this redacted frame log targeting 60 fps. Separate
warm-up frames from measured frames. Compute sample count, median frame
time, and count above 16.67 ms. Map the three slowest frame IDs to
CPU/GPU or loading phases before proposing any optimization. Suggest
one controlled rerun that isolates asset loading. Do not edit code.
```

**Check** — On 14, 17, 15, 31, and 16 ms frames, median is 16 ms while 2 frames miss the 16.67 ms budget. [Optimization guide](../game-development.md#9-optimize-aggressively)

## 4. Check save migration compatibility in CI

**When to use:** `claude -p` with `--output-format json`, `--json-schema`, and explicit `is_error` verification.

```sh
# Keep the real migration test exit code separate from Claude's summary.
node --test tests/save-migration.test.mjs || exit 1
git diff main...HEAD -- src/save/ | claude --bare -p \
  "Review only this diff for legacy save compatibility. Flag removed fields, default values, and irreversible migrations. Do not call tools." \
  --output-format json \
  --json-schema '{"type":"object","properties":{"breaking_changes":{"type":"array","items":{"type":"string"}},"needs_migration_test":{"type":"boolean"}},"required":["breaking_changes","needs_migration_test"]}'
```

**Check** — Remember `--bare` requires `ANTHROPIC_API_KEY` (not subscription login) and skips hooks/MCP/`CLAUDE.md` discovery; always inspect `is_error` before trusting `result` or `structured_output`.

[Back to the course](README.md) · [Quick reference](reference.md)

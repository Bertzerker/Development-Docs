---
name: review-save-replay
description: Review game save and reload behavior for duplicated rewards or lost progress when events replay. Use for a read-only review of a save contract, trace or change.
---

Trace one event from its stable identity to its durable effect. State the scope of uniqueness and which state is serialized. If the code and the design disagree about identity, flag the decision for the owner.

Try three counterexamples against the supplied evidence.

- Apply the same event twice across a save and reload.
- Apply another valid event that shares a route, item type or reward amount, then replay the first event.
- Start a second save and apply the original event there.

Compare both the player-visible state and the stored receipts. Identify the first divergent step. Distinguish an observed trace from an inferred cause and a proposed test from an executed one.

Report each supported finding with the file or trace row, sequence, expected and actual state, and the smallest check that would catch it. If none are supported, name the untested boundary. Keep this review read-only and leave publication to the caller.

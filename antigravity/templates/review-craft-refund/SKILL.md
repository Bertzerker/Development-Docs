---
name: review-craft-refund
description: Reviews game crafting, queue, and order-cancel logic for duplicate refunds, spoofed costs, or lost receipts across save reloads. Use for read-only reviews of cancel handlers, save contracts, or playtest traces. Don't use for balance tuning, art assets, or unrelated gameplay changes.
---

Trace one crafting order from its stable ID through queueing, serialization, and cancellation. State the uniqueness scope (per save, per character, or per account) and which fields survive reload. Flag any disagreement between code and design for the owner before recommending a fix.

Check three counterexamples against the supplied evidence:

1. Cancel the same order ID twice after a save and reload.
2. Queue a second valid order for the same item type, then replay a cancel for the first order ID.
3. Cancel an order in a second independent save slot, and check whether a caller-supplied cost can override the stored cost.

Compare both player-visible currency (`scrap`) and durable state (`pending` and `canceled`). Identify the first divergent step and check for in-place mutation of previous save checkpoints.

Report each supported finding with the file or CSV row, sequence, expected versus actual state, and the smallest test that catches it. Separate observed traces from inferred causes and proposed checks from executed ones. Keep this review read-only.

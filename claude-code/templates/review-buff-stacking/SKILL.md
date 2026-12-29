---
name: review-buff-stacking
description: Reviews game buff, debuff, and status-effect logic for unintended stacking, dropped timer refreshes, or derived-stat drift across reloads. Use for read-only reviews of status handlers, save contracts, or playtest traces.
---

Trace one buff from its `source` key through apply, tick/expire, and save reload. State whether matching sources refresh duration, stack, or replace, and flag any gap between code and design for the owner.

Test three counterexamples against the supplied evidence:

1. Apply the same source twice after ticking down and reloading the save: check both the derived stat and `remaining`.
2. Apply a distinct valid source while the first is active, then expire each independently.
3. Start a second independent save slot, and check whether modifying the returned save mutates the previous checkpoint.

Compare both player-visible `speed` and durable `buffs`. Name the first divergent step, separate executed checks from static reasoning, and keep this review read-only.

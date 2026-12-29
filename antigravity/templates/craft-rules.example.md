---
trigger: glob
globs: "**/craft*.mjs, **/save*.mjs"
description: "State-integrity rules for crafting queue and save serialization changes."
---

# Crafting state rules

- Never mutate `save`, `save.pending`, or `save.canceled` in place; return new objects and arrays.
- Resolve refund amounts from stored `save.pending` entries rather than incoming request payloads.
- Track uniqueness by stable order ID, never by item type or array length alone.

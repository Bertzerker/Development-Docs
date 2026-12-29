---
paths:
  - "**/buff*.mjs"
  - "**/status*.mjs"
---

# Status-effect state rules

- Always compute derived stats (`speed`) from `baseSpeed` and active `buffs` instead of adding/subtracting running totals.
- Refresh matching `source` entries in place conceptually by returning new objects and arrays; never mutate prior checkpoints.
- Test both duplicate stacking *and* duration refresh after a serialized reload.

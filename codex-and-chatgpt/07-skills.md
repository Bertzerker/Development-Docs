# 07 · Turn a review into a skill

[Course](README.md) · 10 minutes · **Codex** · [Next → Tools](08-tools.md)

The same review keeps coming up for quest rewards, collectibles and achievements. Each time, someone needs to check whether the event can replay and whether its receipt survives a save. Put that procedure in a skill. Keep the actual business rule in the game's design and tests.

## Start with the small version

Read [the complete review skill](templates/review-save-replay/SKILL.md) as plain text. It has a name and a description in a YAML header followed by instructions. It contains no executable scripts. In a regular chat, you can paste the instructions and a trace to try them before installing anything.

The three checks do different jobs.

| Check | A bug it catches |
| --- | --- |
| Repeat an event across reload | Receipts held only in temporary memory. |
| Earn a second valid reward, then repeat the first | Tracking the most recent receipt alone. |
| Use a second independent save | A global list that prevents another character from earning a reward. |

## Enable it in one practice checkout

1. From the repository root, copy the folder `codex-and-chatgpt/templates/review-save-replay` into `.agents/skills/`. Keep the folder name and avoid overwriting an existing skill.
2. Check that the file is at `.agents/skills/review-save-replay/SKILL.md`. A nested duplicate folder is easy to miss.
3. Start the Codex CLI in the lab. Look in `/skills` or type `$` to select the skill. Restart the session if it has not appeared.

Codex discovers repository skills along the path between the working directory and the repository root. A personal skill under `~/.agents/skills` can affect multiple projects. [Skill discovery and invocation](https://learn.chatgpt.com/docs/build-skills)

```text
Use $review-save-replay on reward.mjs and playtest.csv. This save starts
at 100 credits and each delivery ID can pay once per save. Keep the review
read-only. Say whether the recorded capture matches the current code.
Separate defects in the current code from observations in the old trace.
```

## Test the skill on both sides of the fix

- **Starter code** — Expect a concrete finding at the unconditional credit update. The first wrong balance appears at step 3.
- **Fixed code** — The old CSV still ends at 245. The answer should ask for or describe a fresh replay before calling the patch broken. If a new replay is supplied, the answer should distinguish its 165 from the old 245.
- **Unrelated task** — Ask for three mission names without mentioning the skill. A save review would be out of place. If it keeps appearing, narrow the name and description.

## Adapt it for a collectible

```text
Adapt the checklist for a game where each character can collect a
unique item once, but deleting and recreating a character starts fresh.
Which field identifies a character lifetime? Which receipt must survive
a map reload? List the unknowns before drafting a new skill.
```

<details>
<summary>Self-check · Should the skill always enforce once per save?</summary>

No. For a profile-wide unlock, the correct control may require a second account. A reusable reviewer first asks which identity owns the reward. A rule for one game would misdiagnose the next one.

</details>

[← Review](06-review.md) · [Next → Connect tools and use hooks](08-tools.md)

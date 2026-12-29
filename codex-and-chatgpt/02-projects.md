# 02 · Give ChatGPT a project brief

[Course](README.md) · 10 minutes · **ChatGPT** · [Next → Evidence](03-evidence.md)

A tester writes, “Loading a save gave me another 40.” Before filing a bug, the developer needs to know whether the game pays **per route**, **per delivery** or **per visit**. Those choices lead to different fixes.

## Set up the investigation

1. Open a new project in ChatGPT and call it *Delivery playtest*. A single chat works for a one-off investigation.
2. Open the project's settings and paste the [project instructions](templates/chatgpt-project.md). These instructions apply inside the project and take precedence over global custom instructions there. [Projects in ChatGPT](https://help.openai.com/en/articles/10169521-projects-in-chatgpt)
3. Add [playtest.csv](lab/playtest.csv) as a source. For a real bug, use a short excerpt with build ID, platform, units and ordered events. Remove personal identifiers, credentials and unrelated logs.
4. Start a project chat. State the initial balance and share the player's words. Hold back the payout rule for this first exercise.

```text
We started with 100 credits. The tester says "Loading a save gave me
another 40." Read playtest.csv and list what the file establishes.
Ask me the single design question whose answer would change which
events count as a bug. Give two possible answers and show which step
would distinguish them. Keep implementation ideas for later.
```

A useful question is “Can two deliveries on the same route both earn credits?” Step 4 distinguishes the policies. An answer that begins by recommending a cooldown has skipped the design decision.

| Candidate rule | Step 3 · repeat A17 | Step 4 · first B22 | Intended final balance |
| --- | --- | --- | --- |
| Once per route | Ignore | Ignore | 140 |
| Once per delivery ID in a save | Ignore | Pay 25 | 165 |
| Every completion event | Pay 40 | Pay 25 | 245 |

## Record the decision

Reply with the actual design. Give each new fact a clear owner.

```text
We decided to pay once per delivery ID in each save. Two deliveries
can use the same route. Reload retains paid IDs.
Make a decision note with the rule, why B22 matters, and an example
that would break a route-based implementation. Mark the cause as open.
Keep the note under 90 words.
```

Save the reviewed response as a project source if you want to reuse it across chats. A ChatGPT project can hold shared sources and conversations. Give a local coding session the approved note or put it in a versioned design document so it has the same evidence. [Project sources](https://help.openai.com/en/articles/10169521-projects-in-chatgpt) · [Local folders and projects](https://learn.chatgpt.com/docs/projects)

## Test the handoff in a fresh chat

Start another chat in that project. If you are using ordinary chats, paste the approved note and the trace again.

```text
Draft a bug ticket from the approved payout rule and playtest.csv.
Use a title a player would recognize. Include exact steps, expected
and observed balances, one valid action to preserve, and unknowns.
Name the evidence for each number. If either source is missing, say so.
```

<details>
<summary>Compare with a ticket ready for triage</summary>

**Repeated delivery pays another 40 credits**

Start at 100. Complete A17 at the docks, reload, then receive A17 again. Steps 1 and 2 show 140. Step 3 shows 180. Under the agreed rule it should still show 140. Allow B22 on the same route to pay 25 at step 4. A17 must still be ignored at step 5. The capture ends at 245, 80 above the intended 165.

The trace lacks the build, platform and internal event source. Check whether replaying A17 without reloading also pays twice.

</details>

## Use the same approach before a feature exists

```text
We are designing a checkpoint for a two-player co-op mission. One player
reaches the gate while the other is down. Compare immediate activation
with waiting for both players. Give one failure case and one playtest
for each. Ask which experience the team wants before drafting a rule.
```

**Self-check** — If a fresh chat knows that B22 should pay but cannot find the trace, it can explain the rule. It still needs the file to report the observed balance.

[← First fix](01-first-fix.md) · [Next → Read a trace and check a claim](03-evidence.md)

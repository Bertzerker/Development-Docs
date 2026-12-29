# 03 · Read a trace and check a claim

[Course](README.md) · 15 minutes · **ChatGPT** · [Next → Codex](04-codex.md)

There are three different questions here. How much did the player earn? Which event first violated the rule? What caused it? The capture answers the first two when paired with the design. You need a new experiment for the third.

## Ask for a calculation you can inspect

Upload [playtest.csv](lab/playtest.csv) or paste its raw text. ChatGPT can analyze a spreadsheet and show the method it used. For a larger file, ask for the filtering and grouping steps before accepting a chart. [OpenAI's data analysis guide](https://help.openai.com/en/articles/8437071-data-analysis-with-chatgpt)

```text
Process playtest.csv in step order, starting at 100 credits.
Track a set of previously paid delivery IDs within this save.
For a first completion add the reward. On reload retain the balance
and the set. Ignore repeated IDs. Show expected and observed balance,
the excess so far, and the newly introduced error on each row.
Explain how you handled the empty fields. Show the calculation.
```

| Step | Event | Expected | Observed | Excess so far | New error |
| --- | --- | ---: | ---: | ---: | ---: |
| 1 | A17 | 140 | 140 | 0 | 0 |
| 2 | Reload | 140 | 140 | 0 | 0 |
| 3 | A17 | 140 | 180 | 40 | 40 |
| 4 | B22 | 165 | 205 | 40 | 0 |
| 5 | A17 | 165 | 245 | 80 | 40 |

Step 4 is where an attractive shortcut fails. The player is already 40 credits ahead. Both balances rise by 25, so B22 introduces **zero** new error. Summing the excess column would count the same mistake repeatedly. Subtract the last expected balance from the last observed one.

## Separate competing explanations

```text
Consider two hypotheses. Loading loses the list of paid deliveries.
Or the reward handler pays every completion even with an intact list.
Design the smallest replay that distinguishes them. Predict both
balances and name a field to inspect along the way.
```

```mermaid
flowchart TD
    A["Complete A17 from 100"] --> B["Repeat A17 without loading"]
    B --> C{"Balance?"}
    C -- "180" --> D["Inspect the payout check<br/>Reload was unnecessary"]
    C -- "140" --> E["Load the saved state<br/>Compare paid IDs before and after"]
    C -- "Other" --> F["Check the setup and event order"]
```

A repeat without reload that reaches 180 rules out lost state *during loading* as the sole explanation. It still leaves several possible causes. Inspect the handler and the receipt list before naming one.

## Check an external claim

Use web search for public behavior such as a tool's documented file support. Keep the private trace out of the search. Open the linked source and find the exact passage that supports the answer. [Searching the web with ChatGPT](https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt)

```text
Search OpenAI's Help Center for current guidance on preparing a CSV
for ChatGPT data analysis. Link the original article and identify two
layout recommendations. Then separately give your own suggestion for
representing a reload event. Label that last suggestion as your design.
```

A single header row and one event per row fit the [published guidance](https://help.openai.com/en/articles/8437071-data-analysis-with-chatgpt). Leaving delivery fields empty on reload is a convention of this lab. A citation for CSV layout cannot establish the game's payout rule.

## Send only what the next person needs

Use the [handoff template](templates/handoff.md). Here is a compact example you can paste straight into Codex.

```text
Delivery replay, synthetic save, starting balance 100. In playtest.csv,
step 3 reports 180 instead of 140 after a repeated A17. A delivery ID
can pay once per save. Preserve B22 on the same route. Compare a repeat
with and without reload. Inspect paid IDs alongside credits. Look in
reward.mjs and run node --test acceptance.mjs from the lab. Report the
first divergence and likely cause with evidence before changing files.
```

<details>
<summary>Self-check · What if the file mixes two players?</summary>

You need a stable save or player identifier and an order within each stream. One global set of paid IDs can silently suppress a valid reward for another player. With no way to separate the streams, ask for a new capture.

</details>

[← Project briefs](02-projects.md) · [Next → Work in a checkout with Codex](04-codex.md)

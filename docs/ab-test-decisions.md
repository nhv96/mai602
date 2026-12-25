# A/B test: decisions

Date: 2026-12-25 · Status: **built** (2026-12-25)

Labels:

- **Agreed**: decided by the team.
- **Proposed**: suggested, not yet confirmed.
- **Open**: still to be decided.

## 1. Question

**Hypothesis:** without transparency, the user's experience and trust in the AI are much lower.

- Version **A**: transparent (the app as it is today).
- Version **B**: less transparent.

## 2. Decisions

| # | Decision (**Agreed**) | Reason | Not chosen |
|---|---|---|---|
| 1 | One app, with a switch for A or B | One codebase and one server to maintain | A separate branch for version B |
| 2 | The link picks the version (`?s=1` is A, `?s=2` is B), remembered for that browser tab | Testers can try both. Neutral numbers make it harder to guess which is the "worse" one | An on-screen switch, which would reveal the test |
| 3 | B changes the **information**, not the look | If B also looks worse, we cannot tell whether missing transparency or poor quality lowered trust | Removing layout and effects in B |
| 4 | Loading movement (moving bar, spinner) stays in both versions | A screen that seems frozen may lower trust for reasons unrelated to transparency (see section 5) | Hiding the loading animations in B |
| 5 | B shows one price (the "most likely" value), no range | The range tells the user how unsure the model is, so it is part of transparency | Keeping the range in B |
| 6 | Warnings such as "All costs are estimates. Check the rules…" stay in both | No tester should be misled about a real purchase | Hiding all explanatory text |
| 7 | Testers may use both the private buyer and dealer screens, as new users would. B therefore covers both | Testers choose what to explore | Testing the private buyer screens only |

## 3. What differs between A and B (**Agreed**)

| Screen | A | B |
|---|---|---|
| Start page | "Based on 1.6 million car ads…", link to how the price is estimated | Hidden |
| Menu and links | "How it works" page | Hidden |
| Paste ad | "What happens to your ad text" | Hidden |
| Loading | "Reading the ad…", "Our AI model is picking out the details…" | "Loading…" |
| Loading | Moving bar, seconds counter, "Still working…" | Same as A |
| Buyer result | Price range, range bar, "8 out of 10" note, confidence and reason, "Why this price?", similar ads | One price only |
| Buyer result | "This price is within the fair range…" | For example "This price is close to our price" |
| Compare countries | Ranges, confidence, "too close to call" | Hidden |
| Dealer screens | "Fair range" column, confidence, factors, similar ads, saved ranges | Hidden, one price where a price is needed |

This list comes from a text search of the code. Each screen must be checked in B after building, so that no range or explanation is left visible.

### How it is built

`src/variant.ts` reads `?s=` from the link. Each screen asks `isTransparent()` and shows or hides its information. `src/variant.test.tsx` walks both journeys in B and fails if words such as "confidence", "range" or "similar" appear.

| Version | Link |
|---|---|
| A | `https://your-address/?s=1` (also the default) |
| B | `https://your-address/?s=2` |

### Choices made while building (**Proposed**, to confirm)

| Choice in B | Reason |
|---|---|
| The "How it works" card and "We read only what you paste" on the paste screen are hidden | They explain the process |
| The empty column on the paste screen stays | Same layout as A |
| "The price looks wrong? Report it" stays | It is something the user can do, not an explanation |
| "Above market" / "Below market" verdicts and the "much cheaper than normal" warning stay | Same verdict in both versions, and the warning protects the user |
| The cost screens are the same as in A, including notes such as "unverified" and "example value" | They explain import costs, not the AI's price |
| "Please check what we read" and "Not found in the ad" stay | Users need them to correct wrong details |

## 4. How to run the test

**Agreed:** ask two separate questions after each version, because accuracy and reliance are not the same thing:

1. "How close do you think this is to the real price?"
2. "Would you rely on this to decide on a purchase?"

**Proposed:**

- Half of the testers start with A, half with B.
- Use a different car ad in each round, and swap which ad goes with which version.
- Start each round in a new private window, because the app saves some inputs in the browser.
- Answer on a scale from 1 to 7.
- Look at the first round on its own too. Testers who see A first will miss its explanations in B.
- Tell testers afterwards what the test was about.

## 5. Related research

Ryan W. Buell and Michael I. Norton (2011). "The Labor Illusion: How Operational Transparency Increases Perceived Value." *Management Science*, 57(9), 1564–1579. <https://doi.org/10.1287/mnsc.1110.1376>

- **What it found:** people can value a website's service more when it shows the work it is doing while they wait, even compared with a faster answer that shows nothing.
- **Why it matters here:** what is shown during loading can affect how users judge the result.
- **Limit:** it studied online travel and dating services and measured *perceived value*, not trust in the accuracy of an AI. It supports the idea but does not prove our hypothesis.

## 6. Limits of our test

- A group of friends is small and not representative. The result can show a tendency, not proof.
- B removes many things at once, so we can only draw conclusions about the whole package, not about a single element.
- A single price may look **more** precise than a range. Some testers may trust B's accuracy more. That would be a result worth reporting, not an error.

## 7. Open

- Confirm the choices under "Choices made while building".
- Check B with the real model. It was built and checked with the demo (mock) model only.

(Settled: in B the dealer table shows "Loading…" instead of "Reading…" and "Waiting…". **Agreed**.)

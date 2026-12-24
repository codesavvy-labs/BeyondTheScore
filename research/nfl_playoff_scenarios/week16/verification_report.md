# Phase 1 verification — December 24, 2026

The leading combination has probability **9.207907%**. Cincinnati wins and KC, PIT, NE and CLE lose. The difference of −0.002093 percentage points from 9.21% is consistent with rounding. The draft estimate was used only for comparison.

## Inputs and provenance

Human-verified transcription of DraftKings screenshots dated December 24, 2026. The requester visually verified all ten prices and supplied the transcription. The calculator used those prices directly. Records came from the supplied brief.

|Team|Record|Line|Opponent|Line|
|---|---|---:|---|---:|
|CIN|9-5-0|-387|IND|+307|
|KC|9-5-0|+152|SF|-182|
|PIT|8-5-1|+132|CAR|-156|
|NE|8-6-0|+124|NYJ|-146|
|CLE|8-6-0|+130|BAL|-154|

## Findings and scope

[Full calculated tables](analysis.md) cover raw and normalized prices, overround, modal records, ranked outcomes, underdog counts, Cleveland events and standings. [All 32 scenarios](scenarios.csv) include each resulting record and cumulative probability.

The first five outcomes cover 34.911877%. At least one favorite loses in 90.792093% of the probability mass. At least one of KC, PIT, NE and CLE wins with probability 87.945112%. The first event also includes Indianapolis winning while all four listed underdogs lose. Expected listed underdog wins are 1.64196008.

Cleveland wins with probability 41.762578%. Cleveland wins and at least one of Pittsburgh or New England loses with probability 34.335035%. Requiring both losses reduces that to 13.959941%.

**Verified record implications.** The [NFL Week 16 capsules for the December 27 game](https://media.nfl.com/content/dam/communications/football-communications/2026/capsules/Week%2016%20Capsules.pdf#page=8) list Baltimore at 4-9-1, outside contention for this week's highest division percentage. With ties worth half a win, Pittsburgh finishes with 8.5 or 9.5 win equivalents. It leads on percentage only when it wins and Cincinnati loses (9.784284%). Cincinnati holds or shares the best percentage otherwise (90.215716%). Cleveland can only share it at 9-6 when CLE wins and CIN and PIT lose (5.776822%). This is included in Cincinnati's figure.

**Unverified playoff implication.** The [NFL's December 22 clinching release](https://media.nfl.com/football-information/2026/playoff-scenarios/week-16-playoff-scenarios) addresses clinches. The [December 22 NFL postseason analysis](https://amp.nfl.com/news/nfl-postseason-probabilities-how-week-16-can-impact-afc-nfc-playoff-pictures) discusses eventual qualification conditional on Cleveland's result. Neither establishes the complete combinations for Cleveland to occupy a playoff spot immediately after Week 16. That probability remains unverified. No seeding or division tiebreaker is inferred. A claim would require dated conference standings and verified resolution of all relevant ties and other contenders.

## Mathematical checks

- Independent exact rational arithmetic used a five-bit mask to multiply raw probabilities, then divided each weight by the sum of all 32 weights. All ranks matched. Every joint and cumulative value agreed within 1e-12. Exact total and final exported cumulative probability were both 1.
- Each enumerated win marginal matched its paired no-vig price. The maximum matched the product of the five larger probabilities. The complement checks any favorite losing.
- The coefficients of the product of (1 − p + pz) over four underdogs matched all five count bins. They sum to one. The mean matched the sum of win probabilities.
- With c, n, s and b denoting CLE, NE, PIT and CIN win probabilities, direct checks used (1−c)(1−n), c(1−s), c(1−n), c(1−b), c(1−sn) and c(1−s)(1−n). The shared best percentage check used c(1−b)(1−s).

The [Week 16 slate](https://www.nfl.com/schedules/2026/reg16/) has five distinct games. Team schedules checked December 24 give these remaining opponents.

|Team schedule|Week 17|Week 18|
|---|---|---|
|[CIN](https://www.bengals.com/schedule/)|BAL|CLE|
|[KC](https://www.chiefs.com/schedule/)|LAC|LV|
|[PIT](https://www.steelers.com/schedule/)|TEN|BAL|
|[NE](https://www.patriots.com/schedule/)|DEN|MIA|
|[CLE](https://www.clevelandbrowns.com/schedule/)|IND|CIN|

Counting CLE at CIN once gives 5 + 5 + 4 games. For n games, 2^n and 3^n give all six specified counts in the analysis. At most one new tie gives 2^14 + 14 × 2^13 = **131,072**. These are counts only.

## Implementation and execution

Seven new files under research/nfl_playoff_scenarios comprise README.md, playoff_scenarios.py, test_playoff_scenarios.py and week16/{market_inputs.csv, scenarios.csv, analysis.md, verification_report.md}. The standard-library CLI validates one slate, normalizes paired markets, enumerates independent decisive games and checks analytical identities before export. No existing tracked files changed. No structural deviations. Review materials live separately under review-playoff-phase1/.

Executed from the repository root and then the component directory.

```sh
npm ci --offline
ASTRO_TELEMETRY_DISABLED=1 npm run build
cd research/nfl_playoff_scenarios
python3 -B playoff_scenarios.py week16/market_inputs.csv week16 --week16
python3 -B -m unittest -v
```

Python 3.12.3 passed all eight tests including synthetic fair and 25% games, invalid inputs, duplicates, tie preservation, exact enumeration and byte-identical regeneration. An initial strict equality assertion on 4/7 differed by one floating-point step and was corrected to the specified tolerance. The final Astro production build passed with 40 pages. Browser tests were outside this research-only change.

The market snapshot is conditional on decisive games and independence. It does not measure correlations, new ties or market movement. The unresolved playoff-field claim is excluded from numerical findings. No article integration, Bayesian model changes, commit, push or deployment.

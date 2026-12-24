# NFL playoff scenario research

Run from the repository root with Python 3.10 or newer. No packages or network access are needed.

```sh
cd research/nfl_playoff_scenarios
python3 -B playoff_scenarios.py week16/market_inputs.csv week16 --week16
python3 -B -m unittest -v
```

For another slate use `python3 -B playoff_scenarios.py INPUT.csv OUTPUT_DIR`. The command creates the directory if necessary and replaces scenarios.csv and analysis.md. The optional --week16 switch validates the specific 2026 matchups and records and adds Cleveland, AFC North and schedule sections. The verification report records the human-reviewed snapshot separately and is never overwritten by the calculator.

Copy the header from [market_inputs.csv](week16/market_inputs.csv). Supply one focal team per independent game, with uppercase 2–3 letter codes, a four-digit season, regular-season week 1–18, nonnegative pregame wins, losses and ties, and both integer American moneylines (absolute value at least 100). Use one sportsbook and ISO YYYY-MM-DD snapshot date. Team codes must be unique across both sides. Validation checks structure and record bounds. Source accuracy and team identities require human review.

Raw implied probabilities are 100/(M+100) for positive M and |M|/(|M|+100) for negative M. Divide the focal team's raw probability by the pair's sum and take the complement for a loss. This proportional margin removal assumes decisive outcomes. No new ties are priced. Existing ties persist. Games are assumed independent. No subjective adjustments or simulations enter the calculation.

The program materializes all 2^n combinations, so use small slates. CSV probabilities are fractions of one at full float precision. Rank by decreasing joint probability, then lexicographic L before W in input order. Pick'em games have two equally likely records and no favorite. Underdogs count only focal teams below 50%. An upset of a favored focal team also counts toward any favorite losing.

[Analysis](week16/analysis.md) · [Scenarios](week16/scenarios.csv) · [Verification](week16/verification_report.md)

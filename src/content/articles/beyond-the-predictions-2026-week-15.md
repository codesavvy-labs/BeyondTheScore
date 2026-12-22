---
title: "Beyond the Predictions — Evaluating an NFL Bayesian Model: Week 15 Results and Week 16 Outlook"
summary: "Week 15 results and Week 16 outlook: what the model gets right, where it struggles, and what we can learn."
published: "2026-12-22" # Provisional preview date. Confirm before release.
sport: nfl
category: NFL Analytics
series: Beyond the Predictions
original: true
author: thomas-haley
image: featured.png
alt: A football on the turf inside a stadium
order: 0
---

Can a mathematical model predict NFL games as accurately as the betting market? Where does it succeed, where does it struggle, and what can we learn from its mistakes?

These are some of the questions we intend to explore in a continuing series at GoBeyondTheScore.

Our starting point is a Python implementation of the Bayesian NFL forecasting model presented in Chapter 17 of Andrew Mack’s book, *Bayesian Sports Models in R*. The model uses historical scoring data to estimate team offensive and defensive strengths and simulate the outcomes of upcoming games.

For Week 15, we generated 10,000 simulations for each of the 16 NFL games. Our forecasts were recorded on December 16, before any of those games were played.

With Week 15 complete, we can now evaluate how the model performed.

## Week 15: How Did the Model Perform?

<div class="table-scroll" role="region" aria-label="Week 15 performance" tabindex="0">
<table>
<caption>Week 15 performance</caption>
<thead><tr><th scope="col">Performance measure</th><th scope="col">Model</th><th scope="col">Market</th></tr></thead>
<tbody>
<tr><th scope="row">Average absolute total points error</th><td>7.44</td><td>7.75</td></tr>
<tr><th scope="row">Average absolute point margin error</th><td>8.56</td><td>8.69</td></tr>
<tr><th scope="row">Correct winners</th><td>9</td><td>8</td></tr>
<tr><th scope="row">Incorrect winners</th><td>6</td><td>7</td></tr>
</tbody>
</table>
</div>

One game ended in a tie.

<figure aria-labelledby="chart-title">
<h3 id="chart-title">Week 15: Model vs. market</h3>
<p>Average absolute prediction error in points · Lower is better</p>
<div class="legend" aria-hidden="true"><span>Model</span><span>Market</span></div>
<div class="plot">
<strong>Total points error</strong>
<div class="bar" style="width: 74.4%"><span><span class="key">Model </span>7.44</span></div>
<div class="bar market" style="width: 77.5%"><span><span class="key">Market </span>7.75</span></div>
<strong>Point margin error</strong>
<div class="bar" style="width: 85.6%"><span><span class="key">Model </span>8.56</span></div>
<div class="bar market" style="width: 86.9%"><span><span class="key">Market </span>8.69</span></div>
<div class="axis" aria-hidden="true"><span>0</span><span>2</span><span>4</span><span>6</span><span>8</span><span>10</span></div>
</div>
<figcaption>2026 NFL Week 15 · 16 games. Preliminary results do not establish a predictive advantage.</figcaption>
</figure>

The model was slightly more accurate than our recorded market snapshot in both average absolute scoring error and point margin error.

Encouraging? Certainly. Conclusive? Not remotely.

Sixteen games represent a very small statistical sample. We will need substantially more evidence before making any claims about the model’s predictive capabilities.

## Jacksonville at Houston: An Interesting Result

One of the most interesting forecasts involved the Jacksonville Jaguars and Houston Texans.

The betting market favored Houston by three points. Our model favored Jacksonville by five.

**Jacksonville won 16–10.**

The model came within one point of predicting the actual margin of victory, despite Jacksonville quarterback Trevor Lawrence being unavailable — a circumstance the model did not explicitly account for.

However, the model projected a combined total of 50 points. The teams scored only 26.

Getting the winner right does not necessarily mean the model understood everything about the matchup.

## Is the Model Predicting Too Much Scoring?

Perhaps the most important observation from Week 15 was that the model projected higher scoring than the betting market in 15 of the 16 games.

On average, the model overestimated actual combined scoring by approximately 5.6 points per game.

Interestingly, three games accounted for approximately 75% of that net overestimation.

<div class="table-scroll" role="region" aria-label="Week 15 predicted and actual totals" tabindex="0">
<table>
<caption>Week 15 predicted and actual totals</caption>
<thead><tr><th scope="col">Matchup</th><th scope="col">Predicted total</th><th scope="col">Actual total</th></tr></thead>
<tbody>
<tr><th scope="row">Jacksonville–Houston</th><td>50</td><td>26</td></tr>
<tr><th scope="row">Indianapolis–Tennessee</th><td>56</td><td>34</td></tr>
<tr><th scope="row">Baltimore–Pittsburgh</th><td>47</td><td>26</td></tr>
</tbody>
</table>
</div>

Why did these discrepancies occur?

Were they simply the result of normal statistical variation? Were personnel changes or weather conditions a factor? Or are there mathematical characteristics of the model that contribute to elevated scoring projections?

These are questions we intend to investigate.

## A Lesson in Small Sample Sizes

The model correctly identified 10 of the 16 over/under outcomes relative to our recorded market lines.

That is a 62.5% success rate.

But there is an important qualification: simply selecting the over in every Week 15 game would have produced 11 correct selections.

This illustrates why evaluating a model requires more than reporting its winning percentage. Meaningful evaluation requires appropriate comparisons, sufficient observations and an understanding of statistical variation.

## Looking Ahead to Week 16

Our Week 16 forecasts were generated on December 22 using the same mathematical model, without adjustments based on Week 15’s results.

The model continues to project higher scoring than the market in most games — 14 of 16 this week.

Across the two weeks, the model has projected higher totals than the market in 29 of 32 games.

This recurring discrepancy warrants investigation, although it does not yet establish that the model systematically overestimates actual scoring.

Some of the largest discrepancies between the model’s forecasts and the betting market are illustrated in the following four matchups.

<div class="table-scroll" role="region" aria-label="Week 16 model and market forecasts" tabindex="0">
<table>
<caption>Week 16 model and market forecasts</caption>
<thead><tr><th scope="col">Matchup</th><th scope="col">Comparison type</th><th scope="col">Model forecast</th><th scope="col">Market line</th></tr></thead>
<tbody>
<tr><th scope="row">Jacksonville at Dallas</th><td>Predicted margin of victory</td><td>Jacksonville −13</td><td>Jacksonville −3.5</td></tr>
<tr><th scope="row">New England at NY Jets</th><td>Predicted margin of victory</td><td>New England −4</td><td>NY Jets −1.5</td></tr>
<tr><th scope="row">Houston at Philadelphia</th><td>Combined points scored by both teams</td><td>48</td><td>36.5</td></tr>
<tr><th scope="row">Arizona at New Orleans</th><td>Combined points scored by both teams</td><td>56</td><td>44.5</td></tr>
</tbody>
</table>
</div>

These differences are not necessarily betting opportunities. They are opportunities to learn more about the model.

## Where We Go From Here

Rather than immediately adjust the model to compensate for its Week 15 scoring errors, we will continue collecting forecasts using the unchanged methodology.

Separately, we intend to investigate:

* How the model estimates touchdowns, field goals and other scoring components.
* Historical performance across multiple NFL seasons.
* The reliability of predicted win probabilities.
* The potential value of incorporating personnel changes and weather conditions.

Our objective is not simply to predict football games. It is to better understand the mathematics behind those predictions, identify the limitations of our assumptions and improve our understanding of the game.

We will report the successes, the failures and what we learn from both.

That’s what going beyond the score is all about.

## Open Research and Transparency

We believe that meaningful sports analytics research should be transparent and open to scrutiny.

Our Python implementation, original forecasts, evaluation methodology and verified results are publicly available on GitHub.

* [Bayesian NFL Model — Python Implementation](https://github.com/codesavvy-labs/nfl_bayesian)
* [Week 15 — Original Forecasts](https://github.com/codesavvy-labs/nfl_bayesian/tree/d8605e5/reports/2026/week15)
* [Week 15 — Performance Evaluation](https://github.com/codesavvy-labs/nfl_bayesian/blob/21857c5/reports/2026/week15/week15_evaluation.md)
* [Week 16 — Prospective Forecasts](https://github.com/codesavvy-labs/nfl_bayesian/tree/a08011e/reports/2026/week16)

We welcome constructive feedback from football fans, statisticians, software engineers and fellow sports analytics researchers.

## Acknowledgments and Recommended Reading

Our research builds upon the Bayesian NFL forecasting model presented in Chapter 17 of Andrew Mack’s *Bayesian Sports Models in R*.

We highly recommend Andrew’s book to readers interested in Bayesian statistics and their practical application to sports analytics.

[Bayesian Sports Models in R — Andrew Mack (Amazon)](https://www.amazon.com/dp/B0D9HVP8TK)

We are grateful to Andrew for making these mathematical methodologies and accompanying R source code accessible. Our ongoing research aims to evaluate, better understand and explore potential extensions to his original model.

*Methodology note: Historical NFL data is supplied by nflverse. Market comparisons use recorded pregame snapshots, not necessarily closing lines. This series is intended for educational and analytical purposes, not as wagering advice.*

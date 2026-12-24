"""Independent, decisive games priced from paired American moneylines."""
import argparse
import csv
import re
from dataclasses import dataclass
from datetime import date
from fractions import Fraction
from itertools import product
from math import fsum, prod
from pathlib import Path

FIELDS = ("season week team opponent wins losses ties team_moneyline "
          "opponent_moneyline sportsbook snapshot_date").split()
WEEK16 = dict(CIN="IND", KC="SF", PIT="CAR", NE="NYJ", CLE="BAL")


def implied(line):
    if type(line) is not int or abs(line) < 100:
        raise ValueError(f"invalid American moneyline {line!r}")
    return (100 if line > 0 else -line) / (abs(line) + 100)


def normalize(team, opponent):
    a, b = implied(team), implied(opponent)
    return a / (a + b)


def percentage(record):
    w, _, t = record
    return Fraction(2*w + t, 2*sum(record))


@dataclass(frozen=True)
class Game:
    team: str
    opponent: str
    record: tuple
    line: int
    other: int

    @property
    def win(self):
        return normalize(self.line, self.other)

    def result(self, outcome):
        w, l, t = self.record
        return w + (outcome == "W"), l + (outcome == "L"), t


def read_games(path):
    games = []
    seen = set()
    snapshot = None
    missing = []
    with path.open(encoding="utf-8-sig", newline="") as stream:
        rows = csv.DictReader(stream, strict=True)
        if sorted(rows.fieldnames or []) != sorted(FIELDS):
            raise ValueError("expected columns " + ", ".join(FIELDS))
        for row in rows:
            if None in row or None in row.values():
                raise ValueError(f"wrong column count on line {rows.line_num}")
            r = {k: v.strip() for k, v in row.items()}
            team, opp = r["team"], r["opponent"]
            if team == opp or not all(re.fullmatch("[A-Z]{2,3}", x) for x in (team, opp)):
                raise ValueError("expected two distinct uppercase team codes")
            if seen.intersection((team, opp)):
                raise ValueError(f"duplicate game or team {team}/{opp}")
            seen.update((team, opp))
            for key in ("season", "week", "wins", "losses", "ties"):
                if not re.fullmatch("[0-9]+", r[key]):
                    raise ValueError(f"invalid {key} for {team}")
            season, week = int(r["season"]), int(r["week"])
            record = tuple(int(r[k]) for k in ("wins", "losses", "ties"))
            if not (1000 <= season <= 9999 and 1 <= week <= 18 and sum(record) < week):
                raise ValueError(f"invalid season, week or pregame record for {team}")
            day = date.fromisoformat(r["snapshot_date"])
            if day.isoformat() != r["snapshot_date"] or not r["sportsbook"]:
                raise ValueError("expected sportsbook and YYYY-MM-DD")
            key = season, week, r["sportsbook"], day
            if snapshot and key != snapshot:
                raise ValueError("mixed snapshots")
            snapshot = key
            lines = []
            for side, field in ((team, "team_moneyline"), (opp, "opponent_moneyline")):
                if not r[field]:
                    missing.append(side)
                    continue
                if not re.fullmatch("[+-]?[0-9]+", r[field]):
                    raise ValueError(f"invalid {field} for {side}")
                line = int(r[field])
                implied(line)
                lines.append(line)
            if len(lines) == 2:
                games.append(Game(team, opp, record, *lines))
    if missing:
        raise ValueError("missing moneylines for " + ", ".join(missing))
    if not games:
        raise ValueError("empty market")
    return snapshot, games


@dataclass(frozen=True)
class Scenario:
    outcomes: tuple
    probability: float


def enumerate_games(games):
    prices = [{"W": g.win, "L": 1-g.win} for g in games]
    rows = [Scenario(bits, prod(p[b] for p, b in zip(prices, bits)))
            for bits in product("LW", repeat=len(games))]
    return sorted(rows, key=lambda s: (-s.probability, s.outcomes))


def export(path, games, rows):
    with path.open("w", newline="", encoding="utf-8") as stream:
        writer = csv.writer(stream, lineterminator="\n")
        fields = [f"{g.team}_{k}" for g in games for k in ("outcome", "record")]
        writer.writerow(["rank", *fields, "joint_probability", "cumulative_probability"])
        cumulative = 0.0
        for rank, row in enumerate(rows, 1):
            cells = []
            for g, outcome in zip(games, row.outcomes):
                cells.extend((outcome, "-".join(map(str, g.result(outcome)))))
            cumulative += row.probability
            writer.writerow([rank, *cells, row.probability, cumulative])


def counts(n):
    return 2**n, 3**n, 2**n + n * 2**(n-1)


def findings(games, rows, week16=False):
    p = {g.team: g.win for g in games}
    events = [(dict(zip(p, s.outcomes)), s.probability) for s in rows]

    def mass(predicate):
        return fsum(weight for outcomes, weight in events if predicate(outcomes))

    results = {}

    def check(label, value, expected):
        if abs(value - expected) > 1e-12:
            raise ArithmeticError(f"{label} mismatch {value} vs {expected}")
        results[label] = value

    check("Total", mass(lambda o: True), 1)
    for g in games:
        check(g.team + " win", mass(lambda o: o[g.team] == "W"), g.win)
    favorite = prod(max(x, 1-x) for x in p.values())
    check("Most probable", rows[0].probability, favorite)
    check("At least one favorite loses",
          mass(lambda o: any((x > .5 and o[t] == "L") or (x < .5 and o[t] == "W")
                             for t, x in p.items())),
          1-prod(max(x, 1-x) for x in p.values() if x != .5))
    results["Top five combined"] = fsum(s.probability for s in rows[:5])
    dogs = [t for t in p if p[t] < .5]
    # Coefficients of the independent Bernoulli probability generating function.
    coeff = [1.]
    for t in dogs:
        coeff = [a*(1-p[t]) + b*p[t] for a, b in zip(coeff+[0], [0]+coeff)]
    dist = []
    for k, expected in enumerate(coeff):
        value = mass(lambda o: sum(o[t] == "W" for t in dogs) == k)
        check(f"Exactly {k} underdog wins", value, expected)
        dist.append(value)
    check("Distribution total", fsum(dist), 1)
    for k in (1, 2):
        check(f"At least {k} underdog wins", fsum(dist[k:]), 1-fsum(coeff[:k]))
    check("Expected wins", fsum(k*x for k, x in enumerate(dist)), fsum(p[t] for t in dogs))
    if week16:
        c, n, s, b = (p[t] for t in ("CLE", "NE", "PIT", "CIN"))
        for pattern, expected in [
            (dict(CLE="L", NE="L"), (1-c)*(1-n)),
            (dict(CLE="W", PIT="L"), c*(1-s)),
            (dict(CLE="W", NE="L"), c*(1-n)),
            (dict(CLE="W", CIN="L"), c*(1-b)),
            (dict(CLE="W", PIT="L", NE="L"), c*(1-s)*(1-n)),
        ]:
            check(" ".join(pattern_key + " " + result for pattern_key, result in pattern.items()),
                  mass(lambda o: pattern.items() <= o.items()), expected)
        check("CLE wins and at least one of PIT or NE loses",
              mass(lambda o: o["CLE"] == "W" and "L" in (o["PIT"], o["NE"])), c*(1-s*n))
        north = [g for g in games if g.team in ("CIN", "PIT", "CLE")]

        def best(o, team):
            rates = {g.team: percentage(g.result(o[g.team])) for g in north}
            return rates[team] == max(rates.values())

        for team, expected in dict(CIN=b+(1-b)*(1-s), PIT=(1-b)*s, CLE=c*(1-b)*(1-s)).items():
            check(team + " best or shared percentage", mass(lambda o: best(o, team)), expected)
    return dogs, results


def analysis(snapshot, games, rows, profile):
    season, week, book, day = snapshot
    dogs, results = findings(games, rows, profile)
    lines = [
        f"# {season} Week {week} market analysis", "",
        f"{book}, {day}. Independent games conditional on decisive outcomes.",
        "Records use wins-losses-ties. Overround is the sum of both raw probabilities minus one.",
        "", "|Team|Opponent|Raw team|Raw opponent|Overround|Win|Loss|Most likely record|",
        "|---|---|---:|---:|---:|---:|---:|---|",
    ]
    for g in games:
        a, b = implied(g.line), implied(g.other)
        modes = " or ".join("-".join(map(str, g.result(k))) for k in "WL"
                            if g.win == .5 or (g.win > .5) == (k == "W"))
        lines.append(f"|{g.team}|{g.opponent}|{a:.6%}|{b:.6%}|{a+b-1:.6%}|"
                     f"{g.win:.6%}|{1-g.win:.6%}|{modes}|")
    lines.extend(["", "## Highest probability combinations", "",
                  "Outcomes follow " + ", ".join(g.team for g in games) + ".", ""])
    for i, row in enumerate(rows[:5], 1):
        lines.append(f"{i}. {' '.join(row.outcomes)} ({row.probability:.6%})")
    lines.extend(["", "## Event probabilities", "",
                  "Underdogs among listed teams only — " + (", ".join(dogs) or "none") + ".",
                  "", "|Event|Value|", "|---|---:|"])
    for label, value in results.items():
        display = f"{value:.8f}" if label == "Expected wins" else f"{value:.6%}"
        lines.append(f"|{label}|{display}|")
    if profile:
        lines.extend(["", "Baltimore entered 4-9-1 and cannot catch Cincinnati this week. "
                      "A tie counts as half a win. Cleveland can only share the best percentage "
                      "with Cincinnati at 9-6 if CLE wins and CIN and PIT lose. "
                      "The best-percentage events overlap. No tiebreaker is applied.",
                      "", "**Unverified** — Cleveland entering the Week 16 playoff field. "
                      "No qualifying combinations or probability established. "
                      "Eventual qualification is a separate question.",
                      "", f"The leading scenario differs from the provisional 9.21% by "
                      f"{100*rows[0].probability-9.21:+.6f} percentage points.",
                      "", "## Distinct game outcomes", "",
                      "|Weeks|Games|Decisive only|Ties allowed|At most one new tie|",
                      "|---|---:|---:|---:|---:|"])
        for period, n in [("16", 5), ("16–17", 10), ("16–18", 14)]:
            a, b, c = counts(n)
            lines.append(f"|{period}|{n}|{a:,}|{b:,}|{c:,}|")
    return "\n".join(lines) + "\n"


def run(path, output, profile=False):
    snapshot, games = read_games(path)
    if profile:
        records = dict(CIN=(9, 5, 0), KC=(9, 5, 0), PIT=(8, 5, 1),
                       NE=(8, 6, 0), CLE=(8, 6, 0))
        if (snapshot[:2] != (2026, 16)
                or {g.team: g.opponent for g in games} != WEEK16
                or {g.team: g.record for g in games} != records):
            raise ValueError("incorrect 2026 Week 16 matchups or records")
    rows = enumerate_games(games)
    report = analysis(snapshot, games, rows, profile)
    output.mkdir(parents=True, exist_ok=True)
    export(output / "scenarios.csv", games, rows)
    (output / "analysis.md").write_text(report, encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--week16", action="store_true", help="include 2026 AFC case study")
    args = parser.parse_args()
    try:
        run(args.input, args.output, args.week16)
    except (ValueError, csv.Error, OSError) as error:
        parser.error(str(error))

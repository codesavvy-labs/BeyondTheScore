import csv
import math
import tempfile
import unittest
from fractions import Fraction as F
from pathlib import Path

import playoff_scenarios as ps

DATA = Path(__file__).parent / "week16"
INPUT = DATA / "market_inputs.csv"


class Tests(unittest.TestCase):
    def setUp(self):
        self.snapshot, self.games = ps.read_games(INPUT)
        self.rows = ps.enumerate_games(self.games)

    def test_prices(self):
        self.assertEqual(ps.implied(300), .25)
        self.assertEqual(ps.implied(-300), .75)
        self.assertAlmostEqual(ps.normalize(-200, 100), 4/7, delta=1e-12)
        for line in (0, 99, -99, True, None, "110", 100.5, float("nan")):
            with self.assertRaises(ValueError):
                ps.implied(line)

    def test_schema_and_duplicates(self):
        header, first, second, *_ = INPUT.read_text().splitlines()
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "input.csv"
            invalid = [first.replace(x, y) for x, y in [
                ("2026,", "x,"), (",16,", ",19,"), ("CIN", "IND"), ("9,5", "-1,5"),
                ("-387", "90"), ("+307", "1_00"), ("12-24", "02-30")]]
            for index in range(len(ps.FIELDS)):
                fields = first.split(",")
                fields[index] = ""
                invalid.append(",".join(fields))
            for body in invalid + ["", first+"\n"+first, first+"\n"+first.replace("CIN,IND", "IND,CIN"),
                                   first+"\n"+second.replace("12-24", "12-23"), first+",extra"]:
                path.write_text(header+"\n"+body)
                with self.subTest(body=body), self.assertRaises(ValueError):
                    ps.read_games(path)
            path.write_text(header.replace("ties", "x")+"\n"+first)
            with self.assertRaises(ValueError):
                ps.read_games(path)

    def test_equal_games(self):
        games = [ps.Game(t, u, (0, 0, 0), 100, -100) for t, u in [("AA","BB"), ("CC","DD")]]
        rows = ps.enumerate_games(games)
        self.assertEqual(["".join(r.outcomes) for r in rows], ["LL", "LW", "WL", "WW"])
        self.assertEqual([r.probability for r in rows], [.25]*4)
        self.assertEqual(ps.findings(games, rows)[1]["At least one favorite loses"], 0)

    def test_synthetic_dogs(self):
        games = [ps.Game(t, u, (0, 0, 0), 300, -300) for t, u in [("AA","BB"), ("CC","DD")]]
        _, stats = ps.findings(games, ps.enumerate_games(games))
        self.assertEqual([stats[f"Exactly {i} underdog wins"] for i in range(3)], [9/16, 6/16, 1/16])
        self.assertEqual(stats["Expected wins"], .5)

    def test_records(self):
        self.assertEqual(ps.percentage((8, 5, 1)), F(17, 28))
        self.assertEqual(ps.percentage((9, 6, 0)), F(3, 5))
        for row in self.rows:
            for g, outcome in zip(self.games, row.outcomes):
                w, l, t = g.result(outcome)
                self.assertEqual(t, int(g.team == "PIT"))
                self.assertEqual(w+l+t, 15)
                self.assertEqual((w-g.record[0], l-g.record[1]), (1,0) if outcome == "W" else (0,1))

    def test_events(self):
        dogs, stats = ps.findings(self.games, self.rows, True)
        self.assertEqual(dogs, ["KC", "PIT", "NE", "CLE"])
        self.assertAlmostEqual(sum(stats[f"Exactly {i} underdog wins"] for i in range(5)), 1, delta=1e-12)
        for i, g in enumerate(self.games):
            marginal = math.fsum(r.probability for r in self.rows if r.outcomes[i] == "W")
            self.assertAlmostEqual(marginal, g.win, delta=1e-12)
        self.assertAlmostEqual(stats["CLE wins and at least one of PIT or NE loses"],
                               stats["CLE W PIT L"] + stats["CLE W NE L"] - stats["CLE W PIT L NE L"],
                               delta=1e-12)

    def test_exact_export(self):
        # Independent raw fractions from the human transcription. Normalize by
        # conditioning unnormalized joint weights on the full sample space.
        pairs = [(F(387,487), F(100,407)), (F(100,252), F(182,282)),
                 (F(100,232), F(156,256)), (F(100,224), F(146,246)), (F(100,230), F(154,254))]
        weights = {}
        for mask in range(32):
            bits = tuple((mask >> i) & 1 for i in range(5))
            weights["".join("WL"[b] for b in bits)] = math.prod(pair[b] for pair, b in zip(pairs, bits))
        total = sum(weights.values())
        self.assertEqual(len(self.rows), 32)
        self.assertEqual(len({r.outcomes for r in self.rows}), 32)
        self.assertAlmostEqual(sum(r.probability for r in self.rows), 1, delta=1e-12)
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp)
            ps.run(INPUT, out, True)
            for name in ("analysis.md", "scenarios.csv"):
                self.assertEqual((out/name).read_bytes(), (DATA/name).read_bytes())
            with (out/"scenarios.csv").open() as stream:
                data = list(csv.DictReader(stream))
            self.assertEqual(len(data), 32)
            cumulative = F(0)
            for rank, key in enumerate(sorted(weights, key=lambda k: (-weights[k], k)), 1):
                row = data[rank-1]
                self.assertEqual(int(row["rank"]), rank)
                self.assertEqual("".join(row[g.team+"_outcome"] for g in self.games), key)
                self.assertEqual(row["PIT_record"], "9-5-1" if key[2]=="W" else "8-6-1")
                exact = weights[key]/total
                cumulative += exact
                self.assertAlmostEqual(float(row["joint_probability"]), float(exact), delta=1e-12)
                self.assertAlmostEqual(float(row["cumulative_probability"]), float(cumulative), delta=1e-12)
            self.assertEqual(cumulative, 1)

    def test_counts(self):
        self.assertEqual(ps.counts(5), (32, 243, 112))
        self.assertEqual(ps.counts(10), (1024, 59049, 6144))
        self.assertEqual(ps.counts(14), (16384, 4782969, 131072))

"""python -m unittest discover tests   (nessuna rete, nessuna dipendenza)"""
import json
import sys
import tempfile
import unittest
from datetime import date, timedelta
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))
import fetch_prices as fp

TODAY = date(2027, 1, 1)


class FakeAirbnb:
    """Applica la struttura tariffaria reale dell'annuncio."""

    def __init__(self, busy=(), minimum=2, price=None, broken=False):
        self.busy, self.minimum, self.broken = set(busy), minimum, broken
        self.price = price or (lambda i: 100 + (i * 7) % 60)

    def calendar(self):
        return {(TODAY + timedelta(i)).isoformat(): {"available": i not in self.busy, "min": self.minimum}
                for i in range(200)}

    def quote(self, start, nights, adults=2):
        i = (start - TODAY).days
        if self.broken and nights < 7 and i > 60:
            return None
        if nights < self.minimum or any(n in self.busy for n in range(i, i + nights)):
            return None
        base = sum(self.price(n) for n in range(i, i + nights))
        gross = base + (20 if nights <= 2 else 40) + 20 * max(0, adults - 2) * nights
        return gross, base * 0.08 if nights >= 7 else 0.0


class Prices(unittest.TestCase):
    def check(self, client, skipped=()):
        data = fp.build(client, TODAY)
        expected = {(TODAY + timedelta(i)).isoformat(): client.price(i)
                    for i in range(180) if i not in client.busy and i not in skipped}
        self.assertEqual({d: v["airbnb"] for d, v in data["giorni"].items()}, expected)
        return data

    def test_every_night_and_rules(self):
        data = self.check(FakeAirbnb())
        self.assertEqual(data["regole"]["pulizie"], {"airbnb": 40, "sito": 34})
        self.assertEqual(data["regole"]["pulizie_soggiorno_breve"], {"airbnb": 20, "sito": 17})
        self.assertEqual(data["regole"]["ospite_extra_notte"], {"airbnb": 20, "sito": 17})
        self.assertEqual(data["regole"]["ospiti_inclusi"], 2)
        self.assertEqual(data["regole"]["sconto_settimanale"], 0.08)
        for day in data["giorni"].values():
            self.assertEqual(day["sito"], round(day["airbnb"] * 0.85))

    def test_gaps_of_five_three_and_one_night(self):
        # libere 20-24 (5 notti), 26-28 (3), 30 (1: non vendibile con minimo 2)
        self.check(FakeAirbnb(busy=[19, 25, 29, 31]), skipped=[30])

    def test_two_night_gap_is_split(self):
        data = fp.build(FakeAirbnb(busy=[19, 22]), TODAY)
        got = [data["giorni"][(TODAY + timedelta(i)).isoformat()]["airbnb"] for i in (20, 21)]
        self.assertEqual(sum(got), sum(FakeAirbnb().price(i) for i in (20, 21)))

    def test_minimum_three_nights(self):
        self.check(FakeAirbnb(minimum=3))

    def test_incomplete_data_is_rejected(self):
        with self.assertRaises(fp.FetchError):
            fp.build(FakeAirbnb(broken=True), TODAY)

    def test_fully_blocked_calendar_is_rejected(self):
        with self.assertRaises(fp.FetchError):
            fp.build(FakeAirbnb(busy=range(200)), TODAY)


class Parsing(unittest.TestCase):
    def test_discounted_subtotal_is_not_a_discount(self):
        # Dai server negli USA (GitHub) Airbnb aggiunge il subtotale già scontato.
        self.assertEqual(fp.parse_details({
            "7 notti a 147,14\xa0€": "1030,00\xa0€",
            "Sconto per i soggiorni settimanali": "-79,20\xa0€",
            "Prezzo dopo lo sconto": "950,80\xa0€",
            "Totale": "950,80\xa0€",
        }), (1030.0, 79.2))

    def test_details(self):
        self.assertEqual(fp.parse_details({"3 notti a 139,33\xa0€": "418,00\xa0€"}), (418.0, 0.0))
        self.assertEqual(fp.parse_details({"8 notti a 131,00 €": "1.048,00 €",
                                           "Sconto per i soggiorni settimanali": "-80,64 €",
                                           "Totale": "967,36 €"}), (1048.0, 80.64))
        with self.assertRaises(fp.FetchError):
            fp.parse_details({"Prezzo medio mensile": "3960,00 €"})


class Saving(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.TemporaryDirectory()
        self.addCleanup(self.dir.cleanup)
        self.path = Path(self.dir.name) / "data" / "prezzi.json"

    def test_writes_only_on_change(self):
        self.assertTrue(fp.save_if_changed({"giorni": {"a": 1}}, self.path))
        before = self.path.read_bytes()
        self.assertFalse(fp.save_if_changed({"giorni": {"a": 1}}, self.path))
        self.assertEqual(self.path.read_bytes(), before)
        self.assertTrue(fp.save_if_changed({"giorni": {"a": 2}}, self.path))
        self.assertIn("aggiornato", json.loads(self.path.read_text(encoding="utf-8")))

    def test_failure_keeps_previous_file(self):
        fp.save_if_changed({"giorni": {"a": 1}}, self.path)
        before = self.path.read_bytes()
        for client in (mock.Mock(side_effect=ConnectionError("rete")), lambda: FakeAirbnb(broken=True)):
            with mock.patch.object(fp, "Airbnb", client), mock.patch.object(fp, "OUTPUT", self.path), \
                    mock.patch("sys.stderr"):
                self.assertEqual(fp.main(), 1)
            self.assertEqual(self.path.read_bytes(), before)

    def test_error_is_shown_on_github(self):
        with mock.patch.dict("os.environ", {"GITHUB_ACTIONS": "true"}), mock.patch("sys.stderr"), \
                mock.patch("builtins.print") as output:
            fp.report_error(fp.FetchError("blocco 403\n100%"))
        self.assertEqual(output.call_args.args[0],
                         "::error title=Lettura prezzi Airbnb::FetchError: blocco 403%0A100%25")


if __name__ == "__main__":
    unittest.main()

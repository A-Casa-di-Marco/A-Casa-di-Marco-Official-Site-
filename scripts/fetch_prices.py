"""Legge disponibilità e prezzi dell'annuncio Airbnb e scrive data/prezzi.json.

Il calendario pubblico di Airbnb dice quali notti sono libere ma non espone più
i prezzi (arrivano sempre vuoti). I prezzi si ricavano quindi dai preventivi di
soggiorno, per differenza. Per ogni notte N, con k = soggiorno minimo:

    prezzo(N) = totale(da N, k+1 notti) - totale(da N+1, k notti)

Il totale Airbnb è: notti + pulizie + supplemento ospiti extra - sconto
settimanale. Anche queste voci sono rilevate a ogni esecuzione.

Se qualcosa non torna lo script termina con errore SENZA toccare il file
precedente. Uso: python scripts/fetch_prices.py
"""
from __future__ import annotations

import json
import os
import re
import sys
import time
import warnings
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

ROOM_ID = "1181843855745217150"
OUTPUT = Path(__file__).resolve().parent.parent / "data" / "prezzi.json"
DAYS = 180
DISCOUNT = 0.15
MAX_GUESTS = 5
WORKERS = 3
RETRIES = 3
SHORT_STAY = 2          # Airbnb: "soggiorno breve" = 1-2 notti (pulizie ridotte)
MONTHLY = 28            # da qui Airbnb usa tariffe mensili: non gestite
MIN_COVERAGE = 0.90     # quota minima di notti vendibili con prezzo
PRICE_RANGE = (20, 2000)


class FetchError(RuntimeError):
    """Dati mancanti o incoerenti: il file precedente va conservato."""


def site_price(amount: float) -> int:
    return round(amount * (1 - DISCOUNT))


def both(amount: float) -> dict:
    return {"airbnb": tidy(amount), "sito": site_price(amount)}


def tidy(amount: float):
    amount = round(amount, 2)
    return int(amount) if amount == int(amount) else amount


def parse_euro(text: str) -> float:
    """'1.048,00 €' -> 1048.0"""
    clean = re.sub(r"[^\d,\-]", "", text)
    return float(clean.replace(",", "."))


def parse_details(details: dict) -> tuple[float, float]:
    """Restituisce (totale lordo, sconto durata) da un preventivo."""
    gross, discount = None, 0.0
    for label, value in details.items():
        if re.match(r"\d+\s+nott[ei]\s+a\s", label):
            gross = parse_euro(value)
        elif "sconto" in label.lower():
            # Solo gli importi negativi: "Prezzo dopo lo sconto" è un subtotale.
            discount += max(0.0, -parse_euro(value))
    if gross is None:
        raise FetchError(f"Formato del preventivo non riconosciuto: {details}")
    return gross, discount


class Airbnb:
    """Accesso alla libreria pyairbnb, con ritentativi e cache."""

    def __init__(self):
        import pyairbnb
        import pyairbnb.api
        import pyairbnb.price

        self._lib = pyairbnb
        self._price = pyairbnb.price
        self._cache: dict = {}
        self._key = self._retry(lambda: pyairbnb.api.get("", timeout=25))

    def _retry(self, call):
        for attempt in range(1, RETRIES + 1):
            try:
                return call()
            except (self._price.UnavailableError, FetchError):
                raise
            except Exception as error:  # rete, blocchi 403/429, risposte non valide
                if attempt == RETRIES:
                    raise FetchError(f"{type(error).__name__}: {error}") from error
                time.sleep(5 * 3 ** (attempt - 1))

    def calendar(self) -> dict:
        def call():
            with warnings.catch_warnings():
                warnings.simplefilter("ignore")
                return self._lib.get_calendar(api_key=self._key, room_id=ROOM_ID)

        nights = {
            day["calendarDate"]: {"available": bool(day["available"]), "min": int(day["minNights"] or 1)}
            for month in self._retry(call)
            for day in month["days"]
        }
        if not nights:
            raise FetchError("Airbnb ha restituito un calendario vuoto")
        return nights

    def quote(self, start: date, nights: int, adults: int = 2):
        """(lordo, sconto) oppure None se il soggiorno non è prenotabile."""
        key = (start, nights, adults)
        if key not in self._cache:
            try:
                result = self._retry(lambda: self._price.get(
                    ROOM_ID, start, start + timedelta(nights), adults=adults,
                    currency="EUR", language="it", api_key=self._key, timeout=25,
                ))
                self._cache[key] = parse_details(result["main"]["details"])
            except self._price.UnavailableError:
                self._cache[key] = None
        return self._cache[key]


def free_runs(calendar: dict, today: date, days: int = DAYS) -> list[list[date]]:
    """Gruppi di notti libere consecutive."""
    runs, current = [], []
    for offset in range(days):
        day = today + timedelta(offset)
        if calendar.get(day.isoformat(), {}).get("available"):
            current.append(day)
        elif current:
            runs.append(current)
            current = []
    if current:
        runs.append(current)
    return runs


def detect_rules(client, calendar: dict, runs: list[list[date]]) -> dict:
    """Ricava pulizie, ospite extra e sconto settimanale; servono 2 conferme uguali."""
    starts = [
        run[i] for run in runs for i in range(0, len(run) - 7, 7)
        if max(calendar[d.isoformat()]["min"] for d in run[i:i + 8]) <= 3
    ]
    step = max(1, len(starts) // 6)
    samples = Counter()
    rejected = []  # campioni scartati, per capire il motivo in caso di errore

    for start in starts[::step]:
        day = lambda n: start + timedelta(n)
        allows_short = calendar[start.isoformat()]["min"] <= SHORT_STAY
        gross = lambda n, length, adults=2: (client.quote(day(n), length, adults) or (None,))[0]
        four = [gross(n, 4) for n in range(3)]
        three = [gross(n, 3) for n in range(4)]
        guests = [gross(0, 3, adults) for adults in range(1, MAX_GUESTS + 1)]
        short = gross(0, SHORT_STAY) if allows_short else 0
        week = client.quote(start, 7)
        if None in four + three + guests + [short, week]:
            rejected.append(f"{start}: preventivi mancanti 4n={four} 3n={three} ospiti={guests} 2n={short} 7n={week}")
            continue

        nights = [four[n] - three[n + 1] for n in range(3)]
        cleaning = round(three[0] - sum(nights), 2)
        cleaning_short = round(short - nights[0] - nights[1], 2) if allows_short else cleaning
        steps = [round((b - a) / 3, 2) for a, b in zip(guests, guests[1:])]
        extra = steps[-1]
        included = 1 + sum(1 for s in steps if s == 0)
        linear = steps == [0] * (included - 1) + [extra] * (MAX_GUESTS - included)
        weekly = round(week[1] / (week[0] - cleaning), 3)
        if cleaning < 0 or cleaning_short < 0 or extra < 0 or not linear or not 0 <= weekly < 0.6:
            rejected.append(f"{start}: pulizie={cleaning}/{cleaning_short} ospiti={steps} settimana={weekly}")
            continue
        rule = (cleaning, cleaning_short, extra, included, weekly)
        samples[rule] += 1
        if samples[rule] == 2:
            break
    else:
        raise FetchError(f"Costi fissi non determinabili con certezza: {dict(samples)} {rejected[:2]}")

    return {
        "ospiti_inclusi": included,
        "ospite_extra_notte": both(extra),
        "notti_soggiorno_breve": SHORT_STAY,
        "pulizie_soggiorno_breve": both(cleaning_short),
        "pulizie": both(cleaning),
        "sconto_settimanale": weekly,
        "notti_massime": MONTHLY - 1,
    }


def night_prices(client, calendar: dict, runs: list[list[date]], rules: dict) -> tuple[dict, int]:
    """Prezzo Airbnb di ogni notte e numero di notti effettivamente vendibili."""
    minimum = lambda d: max(1, calendar[d.isoformat()]["min"])

    def cleaning(length: int) -> float:
        name = "pulizie_soggiorno_breve" if length <= SHORT_STAY else "pulizie"
        return rules[name]["airbnb"]

    def net(start: date, length: int):
        quote = client.quote(start, length)
        return None if quote is None else quote[0] - cleaning(length)

    # Coppie di preventivi la cui differenza vale una sola notte.
    plans, sellable = [], []
    for run in runs:
        if len(run) < minimum(run[0]):
            continue
        sellable.append(run)
        for i, night in enumerate(run):
            options = []
            if i + 1 < len(run):
                k = max(minimum(night), minimum(run[i + 1]))
                if i + k < len(run) and k + 1 < MONTHLY:
                    options.append(((night, k + 1), (run[i + 1], k)))
            k = minimum(night)
            if i - k >= 0:
                k = max(k, minimum(run[i - k]))
                if i - k >= 0 and k + 1 < MONTHLY:
                    options.append(((run[i - k], k + 1), (run[i - k], k)))
            plans.append((night, options))

    needed = list(dict.fromkeys(stay for _, options in plans for pair in options[:1] for stay in pair))
    with ThreadPoolExecutor(WORKERS) as pool:
        list(pool.map(lambda stay: client.quote(*stay), needed))

    prices = {}
    for night, options in plans:
        for longer, shorter in options:
            a, b = net(*longer), net(*shorter)
            if a is not None and b is not None and PRICE_RANGE[0] <= a - b <= PRICE_RANGE[1]:
                prices[night] = tidy(a - b)
                break

    # Periodi liberi molto corti: il resto del totale si divide fra le notti mancanti.
    for run in sellable:
        missing = [night for night in run if night not in prices]
        if missing and len(run) < MONTHLY:
            total = net(run[0], len(run))
            if total is not None:
                share = (total - sum(prices.get(night, 0) for night in run)) / len(missing)
                if PRICE_RANGE[0] <= share <= PRICE_RANGE[1]:
                    prices.update({night: tidy(share) for night in missing})

    return prices, sum(len(run) for run in sellable)


def build(client, today: date) -> dict:
    calendar = client.calendar()
    runs = free_runs(calendar, today)
    if not runs:
        raise FetchError("Nessuna notte disponibile: probabile risposta anomala")
    rules = detect_rules(client, calendar, runs)
    prices, sellable = night_prices(client, calendar, runs, rules)
    if not sellable or len(prices) < sellable * MIN_COVERAGE:
        raise FetchError(f"Prezzi incompleti: {len(prices)} notti su {sellable}")
    return {
        "valuta": "EUR",
        "sconto": DISCOUNT,
        "regole": rules,
        "giorni": {
            night.isoformat(): {**both(price), "min": calendar[night.isoformat()]["min"]}
            for night, price in sorted(prices.items())
        },
    }


def save_if_changed(data: dict, path: Path = OUTPUT) -> bool:
    """Scrittura atomica, solo se cambia qualcosa oltre alla data di aggiornamento."""
    try:
        previous = json.loads(path.read_text(encoding="utf-8"))
        previous.pop("aggiornato", None)
    except (OSError, ValueError, AttributeError):
        previous = None
    if previous == data:
        return False
    stamp = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_suffix(".tmp")
    temporary.write_text(
        json.dumps({"aggiornato": stamp, **data}, ensure_ascii=False, indent=1) + "\n",
        encoding="utf-8", newline="\n",
    )
    os.replace(temporary, path)
    return True


def report_error(error: Exception) -> None:
    message = f"{type(error).__name__}: {error}"[:1500]
    print(f"ERRORE: {message}\nIl file dei prezzi precedente non è stato modificato.", file=sys.stderr)
    if os.environ.get("GITHUB_ACTIONS"):
        # Rende il motivo visibile nella pagina dell'esecuzione, senza aprire il log.
        escaped = message.replace("%", "%25").replace("\r", "%0D").replace("\n", "%0A")
        print(f"::error title=Lettura prezzi Airbnb::{escaped}")


def main() -> int:
    try:
        data = build(Airbnb(), date.today())
        changed = save_if_changed(data)
    except Exception as error:
        report_error(error)
        return 1
    print(f"{len(data['giorni'])} notti lette. {'File aggiornato.' if changed else 'Nessuna variazione.'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

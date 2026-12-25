"""Refresh assets/econ.js with the latest U.S. economic data from FRED.

Run by .github/workflows/update-data.yml on weekdays. Needs only the standard library.
If a download fails or the numbers look wrong, it stops and leaves the old file in place.
"""
import csv
import io
import json
import re
import sys
import time
import urllib.request
from datetime import date, datetime, timezone
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "assets" / "econ.js"
START = 2016
URL = "https://fred.stlouisfed.org/graph/fredgraph.csv?id={}&cosd=2014-12-01"

# name, unit, FRED id, source, months per value, plausible range
SERIES = [
    ("Inflation", "percent change in consumer prices from a year earlier", "CPIAUCSL", "the BLS", 1, (-10, 30)),
    ("Unemployment", "percent of the labor force", "UNRATE", "the BLS", 1, (0, 40)),
    ("GDP growth", "real GDP, annualized percent change from the previous quarter", "A191RL1Q225SBEA", "the BEA", 3, (-60, 60)),
    ("Fed funds rate", "effective rate, percent", "FEDFUNDS", "the Federal Reserve", 1, (-2, 30)),
]


def download(series_id):
    """Return {date: value}, skipping months with no published number."""
    for attempt in range(3):
        try:
            with urllib.request.urlopen(URL.format(series_id), timeout=30) as r:
                text = r.read().decode("utf-8")
            break
        except OSError:
            if attempt == 2:
                raise
            time.sleep(5)
    out = {}
    for day, value in list(csv.reader(io.StringIO(text)))[1:]:
        if re.search(r"\d", value):
            out[date.fromisoformat(day)] = float(value)
    return out


def build(series_id, step):
    raw = download(series_id)
    last = max(raw)
    values, d = [], date(START, 1, 1)
    while d <= last:
        v = raw.get(d)
        if series_id == "CPIAUCSL":  # turn the price index into a yearly change
            before = raw.get(d.replace(year=d.year - 1))
            v = round(100 * (v / before - 1), 1) if v and before else None
        values.append(v)
        month = d.month + step
        d = date(d.year + (month > 12), month - 12 if month > 12 else month, 1)
    return values


def main():
    old = OUT.read_text(encoding="utf-8")
    old_values = [json.loads(m) for m in re.findall(r"values: (\[.*?\])", old)]
    blocks, new_values = [], []
    for i, (name, unit, sid, source, step, (lo, hi)) in enumerate(SERIES):
        values = build(sid, step)
        real = [v for v in values if v is not None]
        if len(values) < len(old_values[i]) or len(real) < 0.9 * len(values) or not all(lo <= v <= hi for v in real):
            sys.exit(f"{sid}: the download looks wrong, so nothing was changed.")
        print(f"{name}: {len(values)} values, latest {real[-1]}")
        new_values.append(values)
        blocks.append(f'  {{ name: "{name}", unit: "{unit}", id: "{sid}", source: "{source}", step: {step},\n'
                      f"    values: {json.dumps(values, separators=(',', ':'))} }},\n")
    if new_values == old_values:
        print("No new data.")
        return
    today = datetime.now(timezone.utc).date().isoformat()
    OUT.write_text(
        "// U.S. economic data from FRED (fred.stlouisfed.org). Written by scripts/update_econ.py, so don't edit by hand.\n"
        f"// Every series starts in January {START}. \"step\" is months per value. null marks a missing month.\n"
        f'const ECON_UPDATED = "{today}";\nconst ECON = [\n' + "".join(blocks) + "];\n",
        encoding="utf-8", newline="\n")
    print("Updated", OUT.name)


if __name__ == "__main__":
    main()

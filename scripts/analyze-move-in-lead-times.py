"""Reproduce the Jan-Apr 2026 planner benchmark from public monthly CSVs."""
import argparse
import csv
import datetime as dt
import json
from pathlib import Path
import statistics
from zoneinfo import ZoneInfo

BOROUGHS = {"Manhattan", "Brooklyn", "Queens", "Bronx", "Staten Island"}
NY = ZoneInfo("America/New_York")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data-dir", type=Path, default=Path("public/data"))
    args = parser.parse_args()
    pooled = []
    cohorts = []
    for month in range(1, 5):
        first = dt.date(2026, month, 1)
        target = dt.date(2026, month + 1, 1)
        leads = {}
        # Public files are partitioned by UTC; adjoining month contains the
        # last evening of the previous New York calendar month.
        for file_month in (month, month + 1):
            path = args.data_dir / f"2026-{file_month:02}.csv"
            with path.open(newline="", encoding="utf-8") as f:
                for row in csv.DictReader(f):
                    if (row["borough"] not in BOROUGHS or row["state"] != "NY"
                            or row["available_date"][:10] != target.isoformat()):
                        continue
                    t = dt.datetime.fromisoformat(row["created_at_utc"])
                    t = t.replace(tzinfo=dt.timezone.utc) if t.tzinfo is None else t
                    capture = t.astimezone(NY).date()
                    if first <= capture < target:
                        lead = (target - capture).days
                        previous = leads.setdefault(row["id"], lead)
                        if previous != lead:
                            raise ValueError(f"Conflicting lead days for an ID in {target}")
        days = list(leads.values())
        pooled.extend(days)
        cohorts.append({"move_in": target.isoformat(), **summarize(days)})
    print(json.dumps({"cohorts": cohorts, "pooled": summarize(pooled)}, indent=2))


def summarize(days):
    q1, median, q3 = statistics.quantiles(days, n=4, method="inclusive")
    return {"listings": len(days), "median_days": median, "q1_days": q1, "q3_days": q3,
            "within_14_days": sum(day <= 14 for day in days)}


if __name__ == "__main__":
    main()

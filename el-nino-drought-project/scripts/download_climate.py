"""Download and normalize NASA POWER monthly climate data for the PBL study locations.

This step retrieves real source data; it does not create observations.
Raw API JSON responses are preserved under data/raw/climate/.
A normalized monthly CSV is written to data/processed/climate/.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import pandas as pd
import requests

ROOT = Path(__file__).resolve().parents[1]
CONFIG = ROOT / "data" / "climate_regions.json"
RAW_DIR = ROOT / "data" / "raw" / "climate"
PROCESSED_DIR = ROOT / "data" / "processed" / "climate"
API_URL = "https://power.larc.nasa.gov/api/temporal/monthly/point"
PARAMETERS = "PRECTOTCORR_SUM,T2M"
TIMEOUT = 60


def fetch_region(region: dict, start_year: int, end_year: int) -> dict:
    params = {
        "parameters": PARAMETERS,
        "community": "AG",
        "longitude": region["longitude"],
        "latitude": region["latitude"],
        "start": start_year,
        "end": end_year,
        "format": "JSON",
    }
    response = requests.get(API_URL, params=params, timeout=TIMEOUT)
    response.raise_for_status()
    return response.json()


def normalize(payload: dict, region: dict) -> pd.DataFrame:
    parameters = payload.get("properties", {}).get("parameter", {})

    rainfall = parameters.get("PRECTOTCORR_SUM")
    temperature = parameters.get("T2M")

    if not rainfall or not temperature:
        raise ValueError(
            f"Missing expected parameters for {region['id']}."
        )

    rows = []

    # NASA POWER monthly responses contain monthly keys such as
    # 202001, 202002, etc., and may also contain an annual key
    # such as 2020. We only need the monthly observations.
    for key, rain_value in rainfall.items():

        key = str(key)

        # Ignore annual aggregate such as "2020".
        if len(key) != 6 or not key.isdigit():
            continue

        if key not in temperature:
            raise ValueError(
                f"Temperature missing for month {key} "
                f"in {region['id']}."
            )

        year = int(key[:4])
        month = int(key[4:6])

        # Safety check: only January–December.
        if not 1 <= month <= 12:
            continue

        date = pd.Timestamp(year=year, month=month, day=1)

        rows.append(
            {
                "date": date,
                "region_id": region["id"],
                "region_name": region["name"],
                "latitude": region["latitude"],
                "longitude": region["longitude"],
                "rainfall_mm": float(rain_value),
                "temperature_c": float(temperature[key]),
            }
        )

    if not rows:
        raise ValueError(
            f"No monthly observations found for {region['id']}."
        )

    df = pd.DataFrame(rows)

    df = df.sort_values("date").reset_index(drop=True)

    # NASA POWER uses negative sentinel values such as -999
    # when a value is unavailable.
    df.loc[df["rainfall_mm"] < 0, "rainfall_mm"] = pd.NA
    df.loc[df["temperature_c"] < -900, "temperature_c"] = pd.NA

    return df


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--start-year", type=int)
    parser.add_argument("--end-year", type=int)
    args = parser.parse_args()

    config = json.loads(CONFIG.read_text(encoding="utf-8"))
    start_year = args.start_year or config["start_year"]
    end_year = args.end_year or config["end_year"]
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    PROCESSED_DIR.mkdir(parents=True, exist_ok=True)

    frames = []
    for region in config["regions"]:
        print(f"Downloading {region['id']}...")
        payload = fetch_region(region, start_year, end_year)
        raw_path = RAW_DIR / f"{region['id']}.json"
        raw_path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
        frames.append(normalize(payload, region))

    combined = pd.concat(frames, ignore_index=True)
    combined["date"] = pd.to_datetime(combined["date"])
    combined = combined.sort_values(["region_id", "date"]).reset_index(drop=True)
    out = PROCESSED_DIR / "monthly_climate.csv"
    combined.to_csv(out, index=False)
    print(f"Wrote {len(combined):,} rows to {out}")


if __name__ == "__main__":
    main()

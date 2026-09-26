"""Align NOAA ONI observations with the study-region climate dataset."""

from __future__ import annotations

from pathlib import Path

import pandas as pd


ROOT = Path(__file__).resolve().parents[1]

ONI_FILE = ROOT / "data" / "raw" / "noaa_oni.txt"

CLIMATE_FILE = (
    ROOT
    / "data"
    / "processed"
    / "climate"
    / "monthly_climate_clean.csv"
)

OUTPUT_DIR = (
    ROOT
    / "data"
    / "processed"
    / "enso"
)

OUTPUT_FILE = (
    OUTPUT_DIR
    / "enso_climate_monthly.csv"
)


def load_oni() -> pd.DataFrame:
    """Read and classify NOAA ONI observations."""

    rows = []

    with ONI_FILE.open(
        "r",
        encoding="utf-8",
    ) as file:

        for line in file:
            parts = line.split()

            # NOAA format:
            # SEAS  YR  TOTAL  ANOM
            # DJF   1950 25.01 -1.32
            if len(parts) != 4:
                continue

            season = parts[0]

            try:
                year = int(parts[1])
                total = float(parts[2])
                anomaly = float(parts[3])
            except ValueError:
                # Skip the header or any non-data line.
                continue

            season_to_month = {
                "DJF": 1,
                "JFM": 2,
                "FMA": 3,
                "MAM": 4,
                "AMJ": 5,
                "MJJ": 6,
                "JJA": 7,
                "JAS": 8,
                "ASO": 9,
                "SON": 10,
                "OND": 11,
                "NDJ": 12,
            }

            if season not in season_to_month:
                continue

            month = season_to_month[season]

            if anomaly >= 0.5:
                phase = "El Niño"
            elif anomaly <= -0.5:
                phase = "La Niña"
            else:
                phase = "Neutral"

            rows.append(
                {
                    "year": year,
                    "month": month,
                    "oni_season": season,
                    "oni_value": anomaly,
                    "oni_phase": phase,
                }
            )

    oni = pd.DataFrame(rows)

    if oni.empty:
        raise ValueError(
            "No valid ONI observations were found."
        )

    return oni


def main() -> None:
    print("Loading NOAA ONI data...")

    oni = load_oni()

    print(
        f"ONI observations loaded: {len(oni):,}"
    )

    print("\nONI phase counts:")
    print(
        oni["oni_phase"]
        .value_counts()
        .to_string()
    )

    print("\nLoading climate dataset...")

    climate = pd.read_csv(
        CLIMATE_FILE,
        parse_dates=["date"],
    )

    climate["year"] = climate["date"].dt.year
    climate["month"] = climate["date"].dt.month

    # ---------------------------------------------------------
    # Align monthly climate observations with ONI.
    # ---------------------------------------------------------
    combined = climate.merge(
        oni,
        on=["year", "month"],
        how="left",
    )

    # The climate dataset covers 2020–2025.
    # Every climate observation should have an ONI value
    # after alignment.
    missing_oni = combined["oni_value"].isna().sum()

    if missing_oni:
        print(
            f"\nWarning: {missing_oni} climate rows "
            "have no matching ONI observation."
        )

    # ---------------------------------------------------------
    # Save combined dataset.
    # ---------------------------------------------------------
    OUTPUT_DIR.mkdir(
        parents=True,
        exist_ok=True,
    )

    combined.to_csv(
        OUTPUT_FILE,
        index=False,
        encoding="utf-8-sig",
    )

    # ---------------------------------------------------------
    # Show study-period ENSO phases.
    # ---------------------------------------------------------
    study_period = combined[
        combined["oni_phase"].notna()
    ]

    print("\n=== STUDY PERIOD ENSO PHASES ===")

    phase_summary = (
        study_period[
            [
                "year",
                "month",
                "oni_season",
                "oni_value",
                "oni_phase",
            ]
        ]
        .drop_duplicates()
        .sort_values(["year", "month"])
    )

    print(
        phase_summary.to_string(
            index=False,
        )
    )

    print("\n=== ENSO PHASE COUNTS IN STUDY PERIOD ===")

    print(
        phase_summary["oni_phase"]
        .value_counts()
        .to_string()
    )

    print("\n=== COMBINED DATASET ===")
    print(
        f"Rows: {len(combined):,}"
    )
    print(
        f"Regions: {combined['region_id'].nunique()}"
    )
    print(
        f"Date range: "
        f"{combined['date'].min().date()} "
        f"to "
        f"{combined['date'].max().date()}"
    )

    print(
        f"\nSaved:\n{OUTPUT_FILE}"
    )


if __name__ == "__main__":
    main()
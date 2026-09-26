"""Clean and validate the processed monthly climate dataset."""

from __future__ import annotations

from pathlib import Path

import pandas as pd


ROOT = Path(__file__).resolve().parents[1]

INPUT_FILE = (
    ROOT
    / "data"
    / "processed"
    / "climate"
    / "monthly_climate.csv"
)

OUTPUT_DIR = ROOT / "data" / "processed" / "climate"

OUTPUT_FILE = OUTPUT_DIR / "monthly_climate_clean.csv"


REQUIRED_COLUMNS = [
    "date",
    "region_id",
    "region_name",
    "latitude",
    "longitude",
    "rainfall_mm",
    "temperature_c",
]


def main() -> None:
    print("Loading climate dataset...")

    df = pd.read_csv(INPUT_FILE)

    # ---------------------------------------------------------
    # 1. Check required columns
    # ---------------------------------------------------------
    missing_columns = [
        column for column in REQUIRED_COLUMNS
        if column not in df.columns
    ]

    if missing_columns:
        raise ValueError(
            f"Missing required columns: {missing_columns}"
        )

    # ---------------------------------------------------------
    # 2. Convert data types
    # ---------------------------------------------------------
    df["date"] = pd.to_datetime(df["date"], errors="coerce")

    numeric_columns = [
        "latitude",
        "longitude",
        "rainfall_mm",
        "temperature_c",
    ]

    for column in numeric_columns:
        df[column] = pd.to_numeric(
            df[column],
            errors="coerce",
        )

    # ---------------------------------------------------------
    # 3. Check invalid dates
    # ---------------------------------------------------------
    invalid_dates = df["date"].isna().sum()

    if invalid_dates:
        raise ValueError(
            f"Found {invalid_dates} invalid dates."
        )

    # ---------------------------------------------------------
    # 4. Remove duplicate region-month records
    # ---------------------------------------------------------
    duplicates = df.duplicated(
        subset=["region_id", "date"]
    ).sum()

    print(f"Duplicate region-month records: {duplicates}")

    if duplicates:
        df = df.drop_duplicates(
            subset=["region_id", "date"],
            keep="first",
        )

    # ---------------------------------------------------------
    # 5. Validate rainfall and temperature
    # ---------------------------------------------------------
    invalid_rainfall = (
        df["rainfall_mm"].notna()
        & (df["rainfall_mm"] < 0)
    ).sum()

    if invalid_rainfall:
        raise ValueError(
            f"Found {invalid_rainfall} negative rainfall values."
        )

    # Extremely low values are treated as missing/sentinel values.
    invalid_temperature = (
        df["temperature_c"].notna()
        & (df["temperature_c"] < -90)
    ).sum()

    if invalid_temperature:
        df.loc[
            df["temperature_c"] < -90,
            "temperature_c",
        ] = pd.NA

    # ---------------------------------------------------------
    # 6. Sort chronologically
    # ---------------------------------------------------------
    df = df.sort_values(
        ["region_id", "date"]
    ).reset_index(drop=True)

    # ---------------------------------------------------------
    # 7. Report missing values
    # ---------------------------------------------------------
    print("\nMissing values:")
    print(df[REQUIRED_COLUMNS].isna().sum())

    # ---------------------------------------------------------
    # 8. Validate number of observations per region
    # ---------------------------------------------------------
    print("\nObservations per region:")

    region_counts = (
        df.groupby("region_id")["date"]
        .count()
        .sort_index()
    )

    print(region_counts.to_string())

    # ---------------------------------------------------------
    # 9. Validate monthly continuity
    # ---------------------------------------------------------
    print("\nChecking monthly continuity...")

    for region_id, group in df.groupby("region_id"):
        dates = group["date"].sort_values()

        expected_dates = pd.date_range(
            start=dates.min(),
            end=dates.max(),
            freq="MS",
        )

        if len(dates) != len(expected_dates):
            raise ValueError(
                f"Missing month(s) detected for {region_id}."
            )

        if not dates.reset_index(drop=True).equals(
            pd.Series(expected_dates)
        ):
            raise ValueError(
                f"Date sequence is not continuous for {region_id}."
            )

    # ---------------------------------------------------------
    # 10. Save clean dataset
    # ---------------------------------------------------------
    OUTPUT_DIR.mkdir(
        parents=True,
        exist_ok=True,
    )

    df.to_csv(
        OUTPUT_FILE,
        index=False,
    )

    # ---------------------------------------------------------
    # 11. Final summary
    # ---------------------------------------------------------
    print("\nPreprocessing completed successfully.")
    print(f"Rows: {len(df):,}")
    print(f"Regions: {df['region_id'].nunique()}")
    print(
        f"Date range: "
        f"{df['date'].min().date()} "
        f"to "
        f"{df['date'].max().date()}"
    )
    print(f"Output: {OUTPUT_FILE}")


if __name__ == "__main__":
    main()
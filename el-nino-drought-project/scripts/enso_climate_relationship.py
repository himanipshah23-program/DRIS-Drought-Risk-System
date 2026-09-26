from pathlib import Path

import pandas as pd


# ---------------------------------------------------------
# Project paths
# ---------------------------------------------------------
PROJECT_ROOT = Path(__file__).resolve().parents[1]

INPUT_FILE = (
    PROJECT_ROOT
    / "data"
    / "processed"
    / "enso"
    / "enso_climate_monthly.csv"
)

OUTPUT_DIR = (
    PROJECT_ROOT
    / "data"
    / "processed"
    / "enso"
)

REGIONAL_PHASE_FILE = OUTPUT_DIR / "regional_enso_summary.csv"
MONTHLY_PHASE_FILE = OUTPUT_DIR / "monthly_enso_summary.csv"
ANNUAL_PHASE_FILE = OUTPUT_DIR / "annual_enso_summary.csv"


# ---------------------------------------------------------
# Load data
# ---------------------------------------------------------
def load_data() -> pd.DataFrame:
    print("Loading ENSO-climate dataset...")

    df = pd.read_csv(INPUT_FILE)

    required_columns = {
        "date",
        "region_id",
        "region_name",
        "rainfall_mm",
        "temperature_c",
        "year",
        "month",
        "oni_value",
        "oni_phase",
    }

    missing = required_columns - set(df.columns)

    if missing:
        raise ValueError(
            f"Missing required columns: {sorted(missing)}"
        )

    df["date"] = pd.to_datetime(df["date"])

    return df


# ---------------------------------------------------------
# Regional ENSO comparison
# ---------------------------------------------------------
def regional_analysis(df: pd.DataFrame) -> pd.DataFrame:
    print("\n=== REGIONAL ENSO ANALYSIS ===")

    summary = (
        df.groupby(
            ["region_id", "region_name", "oni_phase"],
            as_index=False,
        )
        .agg(
            observations=("rainfall_mm", "count"),
            mean_rainfall_mm=("rainfall_mm", "mean"),
            mean_temperature_c=("temperature_c", "mean"),
            min_rainfall_mm=("rainfall_mm", "min"),
            max_rainfall_mm=("rainfall_mm", "max"),
        )
    )

    summary = summary.sort_values(
        ["region_id", "oni_phase"]
    )

    print(summary.to_string(index=False))

    summary.to_csv(
        REGIONAL_PHASE_FILE,
        index=False,
        encoding="utf-8-sig",
    )

    return summary


# ---------------------------------------------------------
# Monthly ENSO comparison
# ---------------------------------------------------------
def monthly_analysis(df: pd.DataFrame) -> pd.DataFrame:
    print("\n=== MONTHLY ENSO ANALYSIS ===")

    summary = (
        df.groupby(
            ["month", "oni_phase"],
            as_index=False,
        )
        .agg(
            observations=("rainfall_mm", "count"),
            mean_rainfall_mm=("rainfall_mm", "mean"),
            mean_temperature_c=("temperature_c", "mean"),
        )
    )

    summary = summary.sort_values(
        ["month", "oni_phase"]
    )

    print(summary.to_string(index=False))

    summary.to_csv(
        MONTHLY_PHASE_FILE,
        index=False,
        encoding="utf-8-sig",
    )

    return summary


# ---------------------------------------------------------
# Annual ENSO comparison
# ---------------------------------------------------------
def annual_analysis(df: pd.DataFrame) -> pd.DataFrame:
    print("\n=== ANNUAL ENSO ANALYSIS ===")

    annual = (
        df.groupby(
            ["region_id", "region_name", "year"],
            as_index=False,
        )
        .agg(
            annual_rainfall_mm=("rainfall_mm", "sum"),
            mean_temperature_c=("temperature_c", "mean"),
            mean_oni=("oni_value", "mean"),
        )
    )

    # Determine the dominant ENSO phase for each
    # region-year based on the monthly observations.
    phase_counts = (
        df.groupby(
            ["region_id", "year", "oni_phase"]
        )
        .size()
        .reset_index(name="count")
    )

    dominant_phase = (
        phase_counts.sort_values(
            ["region_id", "year", "count"],
            ascending=[True, True, False],
        )
        .drop_duplicates(
            ["region_id", "year"]
        )
        .rename(
            columns={
                "oni_phase": "dominant_enso_phase"
            }
        )
        [
            [
                "region_id",
                "year",
                "dominant_enso_phase",
            ]
        ]
    )

    annual = annual.merge(
        dominant_phase,
        on=["region_id", "year"],
        how="left",
    )

    annual = annual.sort_values(
        ["region_id", "year"]
    )

    print(annual.to_string(index=False))

    annual.to_csv(
        ANNUAL_PHASE_FILE,
        index=False,
        encoding="utf-8-sig",
    )

    return annual


# ---------------------------------------------------------
# Main
# ---------------------------------------------------------
def main() -> None:
    df = load_data()

    print("\nDataset shape:")
    print(f"Rows: {len(df)}")
    print(f"Regions: {df['region_id'].nunique()}")
    print(
        f"Date range: "
        f"{df['date'].min().date()} to "
        f"{df['date'].max().date()}"
    )

    print("\nENSO phase counts:")

    phase_counts = (
        df[["year", "month", "oni_phase"]]
        .drop_duplicates()
        ["oni_phase"]
        .value_counts()
    )

    print(phase_counts.to_string())

    regional_analysis(df)
    monthly_analysis(df)
    annual_analysis(df)

    print("\nAnalysis completed successfully.")

    print("\nOutput files:")
    print(REGIONAL_PHASE_FILE)
    print(MONTHLY_PHASE_FILE)
    print(ANNUAL_PHASE_FILE)


if __name__ == "__main__":
    main()
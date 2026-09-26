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
    / "drought"
)

OUTPUT_FILE = OUTPUT_DIR / "rainfall_anomaly.csv"


# ---------------------------------------------------------
# Load dataset
# ---------------------------------------------------------
def load_data() -> pd.DataFrame:
    print("Loading ENSO-climate dataset...")

    df = pd.read_csv(INPUT_FILE)

    required_columns = {
        "date",
        "region_id",
        "region_name",
        "rainfall_mm",
    }

    missing = required_columns - set(df.columns)

    if missing:
        raise ValueError(
            f"Missing required columns: {sorted(missing)}"
        )

    df["date"] = pd.to_datetime(df["date"])

    return df


# ---------------------------------------------------------
# Calculate monthly rainfall baseline
# ---------------------------------------------------------
def calculate_baseline(df: pd.DataFrame) -> pd.DataFrame:
    print("\nCalculating regional monthly rainfall baseline...")

    baseline = (
        df.groupby(
            ["region_id", "region_name", "month"],
            as_index=False,
        )
        .agg(
            normal_rainfall_mm=(
                "rainfall_mm",
                "mean",
            )
        )
    )

    return baseline


# ---------------------------------------------------------
# Calculate rainfall anomalies
# ---------------------------------------------------------
def calculate_anomalies(
    df: pd.DataFrame,
    baseline: pd.DataFrame,
) -> pd.DataFrame:

    print("Calculating rainfall anomalies...")

    result = df.merge(
        baseline,
        on=[
            "region_id",
            "region_name",
            "month",
        ],
        how="left",
    )

    # Absolute rainfall anomaly.
    result["rainfall_anomaly_mm"] = (
        result["rainfall_mm"]
        - result["normal_rainfall_mm"]
    )

    # Percentage rainfall anomaly.
    # Avoid division by zero.
    result["rainfall_anomaly_pct"] = (
        result["rainfall_anomaly_mm"]
        / result["normal_rainfall_mm"].replace(
            0,
            pd.NA,
        )
        * 100
    )

    return result


# ---------------------------------------------------------
# Classify rainfall anomaly
# ---------------------------------------------------------
def classify_anomaly(
    value: float,
) -> str:

    if pd.isna(value):
        return "Undefined"

    if value <= -50:
        return "Severely Below Normal"

    if value <= -25:
        return "Below Normal"

    if value < 25:
        return "Near Normal"

    if value < 50:
        return "Above Normal"

    return "Severely Above Normal"


# ---------------------------------------------------------
# Main
# ---------------------------------------------------------
def main() -> None:

    df = load_data()

    baseline = calculate_baseline(df)

    result = calculate_anomalies(
        df,
        baseline,
    )

    result["rainfall_anomaly_category"] = (
        result["rainfall_anomaly_pct"]
        .apply(classify_anomaly)
    )

    # -----------------------------------------------------
    # Sort final dataset.
    # -----------------------------------------------------
    result = result.sort_values(
        [
            "region_id",
            "date",
        ]
    )

    # -----------------------------------------------------
    # Create output directory.
    # -----------------------------------------------------
    OUTPUT_DIR.mkdir(
        parents=True,
        exist_ok=True,
    )

    # -----------------------------------------------------
    # Save results.
    # -----------------------------------------------------
    result.to_csv(
        OUTPUT_FILE,
        index=False,
        encoding="utf-8-sig",
    )

    # -----------------------------------------------------
    # Display summary.
    # -----------------------------------------------------
    print("\n=== RAINFALL ANOMALY SUMMARY ===")

    print(
        result[
            [
                "region_name",
                "date",
                "rainfall_mm",
                "normal_rainfall_mm",
                "rainfall_anomaly_mm",
                "rainfall_anomaly_pct",
                "rainfall_anomaly_category",
            ]
        ]
        .head(20)
        .to_string(index=False)
    )

    print("\n=== ANOMALY CATEGORY COUNTS ===")

    print(
        result["rainfall_anomaly_category"]
        .value_counts()
        .to_string()
    )

    print("\n=== DATASET SUMMARY ===")
    print(f"Rows: {len(result)}")
    print(
        f"Regions: {result['region_id'].nunique()}"
    )
    print(
        f"Date range: "
        f"{result['date'].min().date()} to "
        f"{result['date'].max().date()}"
    )

    print("\nRainfall anomaly calculation completed.")
    print(f"Output: {OUTPUT_FILE}")


if __name__ == "__main__":
    main()
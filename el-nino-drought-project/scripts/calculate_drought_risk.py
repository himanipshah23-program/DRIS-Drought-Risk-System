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
    / "drought"
    / "spi_3.csv"
)

OUTPUT_DIR = (
    PROJECT_ROOT
    / "data"
    / "processed"
    / "drought"
)

OUTPUT_FILE = OUTPUT_DIR / "drought_risk.csv"


# ---------------------------------------------------------
# Drought classification
# ---------------------------------------------------------
def classify_drought_risk(
    spi_value: float,
    rainfall_anomaly_pct: float,
    enso_phase: str,
) -> str:

    # SPI is the primary drought indicator.
    if pd.isna(spi_value):
        return "Insufficient Data"

    # -----------------------------------------------------
    # Extreme drought
    # -----------------------------------------------------
    if spi_value <= -2.0:
        return "Extreme Risk"

    # -----------------------------------------------------
    # Severe drought
    # -----------------------------------------------------
    if spi_value <= -1.5:
        return "High Risk"

    # -----------------------------------------------------
    # Moderate drought
    # -----------------------------------------------------
    if spi_value <= -1.0:
        return "Moderate Risk"

    # -----------------------------------------------------
    # Near-normal SPI, but strongly negative rainfall
    # -----------------------------------------------------
    if (
        not pd.isna(rainfall_anomaly_pct)
        and rainfall_anomaly_pct <= -50
    ):
        return "Moderate Risk"

    if (
        not pd.isna(rainfall_anomaly_pct)
        and rainfall_anomaly_pct <= -25
    ):
        return "Watch"

    # -----------------------------------------------------
    # Otherwise
    # -----------------------------------------------------
    return "Low Risk"


# ---------------------------------------------------------
# Main
# ---------------------------------------------------------
def main() -> None:

    print("Loading SPI dataset...")

    df = pd.read_csv(INPUT_FILE)

    required_columns = {
        "date",
        "region_id",
        "region_name",
        "rainfall_mm",
        "rainfall_anomaly_pct",
        "oni_value",
        "oni_phase",
        "spi_3",
    }

    missing = required_columns - set(df.columns)

    if missing:
        raise ValueError(
            f"Missing required columns: {sorted(missing)}"
        )

    df["date"] = pd.to_datetime(df["date"])

    # -----------------------------------------------------
    # Calculate drought risk.
    # -----------------------------------------------------
    print("\nCalculating drought risk...")

    df["drought_risk"] = df.apply(
        lambda row: classify_drought_risk(
            row["spi_3"],
            row["rainfall_anomaly_pct"],
            row["oni_phase"],
        ),
        axis=1,
    )

    # -----------------------------------------------------
    # Sort records.
    # -----------------------------------------------------
    df = df.sort_values(
        ["region_id", "date"]
    ).reset_index(drop=True)

    # -----------------------------------------------------
    # Save.
    # -----------------------------------------------------
    OUTPUT_DIR.mkdir(
        parents=True,
        exist_ok=True,
    )

    df.to_csv(
        OUTPUT_FILE,
        index=False,
        encoding="utf-8-sig",
    )

    # -----------------------------------------------------
    # Display recent results.
    # -----------------------------------------------------
    print("\n=== DROUGHT RISK RESULTS ===")

    print(
        df[
            [
                "region_name",
                "date",
                "oni_phase",
                "rainfall_anomaly_pct",
                "spi_3",
                "drought_risk",
            ]
        ]
        .head(30)
        .to_string(index=False)
    )

    # -----------------------------------------------------
    # Overall risk counts.
    # -----------------------------------------------------
    print("\n=== OVERALL RISK COUNTS ===")

    print(
        df["drought_risk"]
        .value_counts()
        .to_string()
    )

    # -----------------------------------------------------
    # Regional risk counts.
    # -----------------------------------------------------
    print("\n=== REGIONAL RISK COUNTS ===")

    regional_counts = pd.crosstab(
        df["region_name"],
        df["drought_risk"],
    )

    print(
        regional_counts.to_string()
    )

    # -----------------------------------------------------
    # ENSO phase vs drought risk.
    # -----------------------------------------------------
    print("\n=== ENSO PHASE VS DROUGHT RISK ===")

    enso_risk = pd.crosstab(
        df["oni_phase"],
        df["drought_risk"],
    )

    print(
        enso_risk.to_string()
    )

    print("\nDrought risk calculation completed.")
    print(f"Output: {OUTPUT_FILE}")


if __name__ == "__main__":
    main()
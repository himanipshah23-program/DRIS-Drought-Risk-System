from pathlib import Path
import pandas as pd


PROJECT_ROOT = Path(__file__).resolve().parents[1]

CLIMATE_FILE = (
    PROJECT_ROOT
    / "data"
    / "processed"
    / "climate"
    / "monthly_climate_clean.csv"
)

ENSO_FILE = (
    PROJECT_ROOT
    / "data"
    / "processed"
    / "enso"
    / "enso_climate_monthly.csv"
)

ANOMALY_FILE = (
    PROJECT_ROOT
    / "data"
    / "processed"
    / "drought"
    / "rainfall_anomaly.csv"
)

SPI_FILE = (
    PROJECT_ROOT
    / "data"
    / "processed"
    / "drought"
    / "spi_3.csv"
)

DROUGHT_FILE = (
    PROJECT_ROOT
    / "data"
    / "processed"
    / "drought"
    / "drought_risk.csv"
)

FORECAST_FILE = (
    PROJECT_ROOT
    / "data"
    / "processed"
    / "forecast"
    / "enso_predictions.csv"
)

WATER_FILE = (
    PROJECT_ROOT
    / "data"
    / "processed"
    / "water"
    / "forecast_water_deficit.csv"
)

OUTPUT_DIR = (
    PROJECT_ROOT
    / "data"
    / "processed"
    / "dashboard"
)

OUTPUT_FILE = OUTPUT_DIR / "dashboard_dataset.csv"


def load_file(path, name):
    if not path.exists():
        raise FileNotFoundError(
            f"{name} not found:\n{path}"
        )

    df = pd.read_csv(path)

    if "date" in df.columns:
        df["date"] = pd.to_datetime(df["date"])

    print(f"{name}: {len(df)} rows")

    return df


def main():

    print("\n=== BUILDING UNIFIED DASHBOARD DATASET ===\n")

    climate = load_file(
        CLIMATE_FILE,
        "Climate data"
    )

    enso = load_file(
        ENSO_FILE,
        "ENSO data"
    )

    anomaly = load_file(
        ANOMALY_FILE,
        "Rainfall anomaly"
    )

    spi = load_file(
        SPI_FILE,
        "SPI data"
    )

    drought = load_file(
        DROUGHT_FILE,
        "Drought risk"
    )

    forecast = load_file(
        FORECAST_FILE,
        "Forecast data"
    )

    water = load_file(
        WATER_FILE,
        "Water deficit"
    )

    # ---------------------------------------------------------
    # Select only the fields required for the dashboard
    # ---------------------------------------------------------

    climate_cols = [
        "date",
        "region_id",
        "region_name",
        "latitude",
        "longitude",
        "rainfall_mm",
        "temperature_c",
    ]

    climate = climate[[
        col for col in climate_cols
        if col in climate.columns
    ]]

    enso_cols = [
        "date",
        "region_id",
        "oni_value",
        "oni_phase",
    ]

    enso = enso[[
        col for col in enso_cols
        if col in enso.columns
    ]]

    anomaly_cols = [
        "date",
        "region_id",
        "rainfall_anomaly_mm",
        "rainfall_anomaly_pct",
        "anomaly_category",
    ]

    anomaly = anomaly[[
        col for col in anomaly_cols
        if col in anomaly.columns
    ]]

    spi_cols = [
        "date",
        "region_id",
        "spi_3",
        "spi_category",
    ]

    spi = spi[[
        col for col in spi_cols
        if col in spi.columns
    ]]

    drought_cols = [
        "date",
        "region_id",
        "drought_risk",
    ]

    drought = drought[[
        col for col in drought_cols
        if col in drought.columns
    ]]

    forecast_cols = [
        "date",
        "region_id",
        "predicted_rainfall_mm",
    ]

    forecast = forecast[[
        col for col in forecast_cols
        if col in forecast.columns
    ]]

    water_cols = [
        "date",
        "region_id",
        "normal_rainfall_mm",
        "forecast_rainfall_deficit_mm",
        "water_deficit_pct",
        "irrigation_requirement_proxy_mm",
        "water_stress",
    ]

    water = water[[
        col for col in water_cols
        if col in water.columns
    ]]

    # ---------------------------------------------------------
    # Merge everything using date + region_id
    # ---------------------------------------------------------

    dashboard = climate.merge(
        enso,
        on=["date", "region_id"],
        how="left"
    )

    dashboard = dashboard.merge(
        anomaly,
        on=["date", "region_id"],
        how="left"
    )

    dashboard = dashboard.merge(
        spi,
        on=["date", "region_id"],
        how="left"
    )

    dashboard = dashboard.merge(
        drought,
        on=["date", "region_id"],
        how="left"
    )

    dashboard = dashboard.merge(
        forecast,
        on=["date", "region_id"],
        how="left"
    )

    dashboard = dashboard.merge(
        water,
        on=["date", "region_id"],
        how="left"
    )

    # ---------------------------------------------------------
    # Sort and remove accidental duplicate records
    # ---------------------------------------------------------

    dashboard = dashboard.sort_values(
        ["region_id", "date"]
    )

    duplicate_count = dashboard.duplicated(
        subset=["date", "region_id"]
    ).sum()

    print(
        f"\nDuplicate date-region records: "
        f"{duplicate_count}"
    )

    dashboard = dashboard.drop_duplicates(
        subset=["date", "region_id"]
    )

    # ---------------------------------------------------------
    # Basic integrity checks
    # ---------------------------------------------------------

    print(
        f"Final dashboard rows: "
        f"{len(dashboard)}"
    )

    print(
        f"Final dashboard columns: "
        f"{len(dashboard.columns)}"
    )

    print("\nMissing values:")
    print(
        dashboard.isna()
        .sum()
        .to_string()
    )

    print("\nDate range:")
    print(
        dashboard["date"].min().date(),
        "to",
        dashboard["date"].max().date()
    )

    print("\nRegions:")
    print(
        dashboard[
            ["region_id", "region_name"]
        ]
        .drop_duplicates()
        .to_string(index=False)
    )

    # ---------------------------------------------------------
    # Save
    # ---------------------------------------------------------

    OUTPUT_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    dashboard.to_csv(
        OUTPUT_FILE,
        index=False,
        encoding="utf-8-sig"
    )

    print(
        f"\nDashboard dataset saved to:\n"
        f"{OUTPUT_FILE}"
    )


if __name__ == "__main__":
    main()
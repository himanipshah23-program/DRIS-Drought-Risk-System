from pathlib import Path
import pandas as pd
import numpy as np


PROJECT_ROOT = Path(__file__).resolve().parents[1]

FORECAST_FILE = (
    PROJECT_ROOT
    / "data"
    / "processed"
    / "forecast"
    / "enso_predictions.csv"
)

CLIMATE_FILE = (
    PROJECT_ROOT
    / "data"
    / "processed"
    / "climate"
    / "monthly_climate_clean.csv"
)

OUTPUT_DIR = (
    PROJECT_ROOT
    / "data"
    / "processed"
    / "water"
)

OUTPUT_FILE = OUTPUT_DIR / "forecast_water_deficit.csv"


def classify_water_stress(deficit_pct):
    if deficit_pct >= 50:
        return "Severe Water Stress"
    elif deficit_pct >= 25:
        return "High Water Stress"
    elif deficit_pct > 0:
        return "Moderate Water Stress"
    elif deficit_pct > -25:
        return "Low Water Stress"
    else:
        return "No Water Stress"


def main():
    forecast = pd.read_csv(FORECAST_FILE)
    climate = pd.read_csv(CLIMATE_FILE)

    forecast["date"] = pd.to_datetime(forecast["date"])
    climate["date"] = pd.to_datetime(climate["date"])

    # ---------------------------------------------------------
    # 1. Calculate historical monthly rainfall normal
    # ---------------------------------------------------------
    climate["month"] = climate["date"].dt.month

    monthly_normals = (
        climate.groupby(["region_id", "month"], as_index=False)
        ["rainfall_mm"]
        .mean()
        .rename(columns={"rainfall_mm": "normal_rainfall_mm"})
    )

    forecast["month"] = forecast["date"].dt.month

    # ---------------------------------------------------------
    # 2. Merge historical normal with forecast rainfall
    # ---------------------------------------------------------
    forecast = forecast.merge(
        monthly_normals,
        on=["region_id", "month"],
        how="left"
    )

    # ---------------------------------------------------------
    # 3. Calculate rainfall deficit
    # ---------------------------------------------------------
    forecast["forecast_rainfall_deficit_mm"] = (
        forecast["normal_rainfall_mm"]
        - forecast["predicted_rainfall_mm"]
    )

    # Positive value = predicted rainfall is below normal
    forecast["water_deficit_pct"] = (
        forecast["forecast_rainfall_deficit_mm"]
        / forecast["normal_rainfall_mm"]
        * 100
    )

    # ---------------------------------------------------------
    # 4. Agricultural irrigation requirement proxy
    # ---------------------------------------------------------
    forecast["irrigation_requirement_proxy_mm"] = (
        forecast["forecast_rainfall_deficit_mm"].clip(lower=0)
    )

    # ---------------------------------------------------------
    # 5. Water stress classification
    # ---------------------------------------------------------
    forecast["water_stress"] = forecast["water_deficit_pct"].apply(
        classify_water_stress
    )

    # ---------------------------------------------------------
    # 6. Clean output columns
    # ---------------------------------------------------------
    output_columns = [
        "date",
        "region_id",
        "region_name",
        "rainfall_mm",
        "oni_value",
        "oni_phase",
        "predicted_rainfall_mm",
        "normal_rainfall_mm",
        "forecast_rainfall_deficit_mm",
        "water_deficit_pct",
        "irrigation_requirement_proxy_mm",
        "water_stress",
    ]

    forecast = forecast[output_columns]

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    forecast.to_csv(
        OUTPUT_FILE,
        index=False,
        encoding="utf-8-sig"
    )

    # ---------------------------------------------------------
    # 7. Display results
    # ---------------------------------------------------------
    print("\n=== FORECAST WATER DEFICIT ===")
    print(f"Rows processed: {len(forecast)}")

    print("\nWater stress distribution:")
    print(
        forecast["water_stress"]
        .value_counts()
        .sort_index()
        .to_string()
    )

    # IMPORTANT:
    # Calculate regional percentage from aggregated rainfall,
    # NOT by averaging monthly percentages.
    regional_summary = (
        forecast.groupby(
            ["region_id", "region_name"],
            as_index=False
        )
        .agg(
            mean_predicted_rainfall_mm=(
                "predicted_rainfall_mm",
                "mean"
            ),
            mean_normal_rainfall_mm=(
                "normal_rainfall_mm",
                "mean"
            ),
            mean_deficit_mm=(
                "forecast_rainfall_deficit_mm",
                "mean"
            ),
            mean_irrigation_proxy_mm=(
                "irrigation_requirement_proxy_mm",
                "mean"
            ),
        )
    )

    regional_summary["mean_water_deficit_pct"] = (
        (
            regional_summary["mean_normal_rainfall_mm"]
            - regional_summary["mean_predicted_rainfall_mm"]
        )
        / regional_summary["mean_normal_rainfall_mm"]
        * 100
    )

    regional_summary = regional_summary[
        [
            "region_id",
            "region_name",
            "mean_predicted_rainfall_mm",
            "mean_normal_rainfall_mm",
            "mean_deficit_mm",
            "mean_water_deficit_pct",
            "mean_irrigation_proxy_mm",
        ]
    ]

    print("\nRegional summary:")
    print(regional_summary.to_string(index=False))

    print(f"\nOutput saved to: {OUTPUT_FILE}")


if __name__ == "__main__":
    main()
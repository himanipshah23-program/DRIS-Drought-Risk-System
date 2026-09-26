"""Generate baseline exploratory statistics from the clean climate dataset."""

from __future__ import annotations

from pathlib import Path

import pandas as pd


ROOT = Path(__file__).resolve().parents[1]

INPUT_FILE = (
    ROOT
    / "data"
    / "processed"
    / "climate"
    / "monthly_climate_clean.csv"
)

OUTPUT_DIR = ROOT / "data" / "processed" / "climate"


def main() -> None:
    print("Loading clean climate dataset...")

    df = pd.read_csv(
        INPUT_FILE,
        parse_dates=["date"],
    )

    # ---------------------------------------------------------
    # 1. Regional summary
    # ---------------------------------------------------------
    regional_summary = (
        df.groupby(
            ["region_id", "region_name"],
            as_index=False,
        )
        .agg(
            average_rainfall_mm=("rainfall_mm", "mean"),
            rainfall_std_mm=("rainfall_mm", "std"),
            minimum_rainfall_mm=("rainfall_mm", "min"),
            maximum_rainfall_mm=("rainfall_mm", "max"),
            average_temperature_c=("temperature_c", "mean"),
            minimum_temperature_c=("temperature_c", "min"),
            maximum_temperature_c=("temperature_c", "max"),
        )
        .sort_values("region_id")
    )

    # ---------------------------------------------------------
    # 2. Monthly climatology
    # ---------------------------------------------------------
    df["month"] = df["date"].dt.month

    monthly_summary = (
        df.groupby("month", as_index=False)
        .agg(
            average_rainfall_mm=("rainfall_mm", "mean"),
            average_temperature_c=("temperature_c", "mean"),
            rainfall_std_mm=("rainfall_mm", "std"),
        )
        .sort_values("month")
    )

    # Add readable month names.
    monthly_summary["month_name"] = pd.to_datetime(
        monthly_summary["month"],
        format="%m",
    ).dt.month_name()

    monthly_summary = monthly_summary[
        [
            "month",
            "month_name",
            "average_rainfall_mm",
            "rainfall_std_mm",
            "average_temperature_c",
        ]
    ]

    # ---------------------------------------------------------
    # 3. Annual regional rainfall
    # ---------------------------------------------------------
    df["year"] = df["date"].dt.year

    annual_rainfall = (
        df.groupby(
            ["region_id", "region_name", "year"],
            as_index=False,
        )
        .agg(
            annual_rainfall_mm=("rainfall_mm", "sum"),
            average_temperature_c=("temperature_c", "mean"),
        )
        .sort_values(
            ["region_id", "year"]
        )
    )

    # ---------------------------------------------------------
    # 4. Wettest and driest month in each region
    # ---------------------------------------------------------
    region_monthly = (
        df.groupby(
            [
                "region_id",
                "region_name",
                "month",
            ],
            as_index=False,
        )
        .agg(
            average_rainfall_mm=("rainfall_mm", "mean"),
        )
    )

    wettest = (
        region_monthly.loc[
            region_monthly.groupby("region_id")[
                "average_rainfall_mm"
            ].idxmax()
        ]
        .copy()
    )

    wettest["condition"] = "wettest"

    driest = (
        region_monthly.loc[
            region_monthly.groupby("region_id")[
                "average_rainfall_mm"
            ].idxmin()
        ]
        .copy()
    )

    driest["condition"] = "driest"

    extremes = pd.concat(
        [wettest, driest],
        ignore_index=True,
    ).sort_values(
        ["region_id", "condition"]
    )

    extremes["month_name"] = pd.to_datetime(
        extremes["month"],
        format="%m",
    ).dt.month_name()

    extremes = extremes[
        [
            "region_id",
            "region_name",
            "condition",
            "month",
            "month_name",
            "average_rainfall_mm",
        ]
    ]

    # ---------------------------------------------------------
    # 5. Save results
    # ---------------------------------------------------------
    OUTPUT_DIR.mkdir(
        parents=True,
        exist_ok=True,
    )

    regional_file = OUTPUT_DIR / "regional_summary.csv"
    monthly_file = OUTPUT_DIR / "monthly_climatology.csv"
    annual_file = OUTPUT_DIR / "annual_rainfall.csv"
    extremes_file = OUTPUT_DIR / "rainfall_extremes.csv"

    regional_summary.to_csv(
        regional_file,
        index=False,
    )

    monthly_summary.to_csv(
        monthly_file,
        index=False,
    )

    annual_rainfall.to_csv(
        annual_file,
        index=False,
    )

    extremes.to_csv(
        extremes_file,
        index=False,
    )

    # ---------------------------------------------------------
    # 6. Print useful results
    # ---------------------------------------------------------
    print("\n=== REGIONAL CLIMATE SUMMARY ===")
    print(
        regional_summary.to_string(
            index=False,
            float_format=lambda value: f"{value:.2f}",
        )
    )

    print("\n=== MONTHLY CLIMATOLOGY ===")
    print(
        monthly_summary.to_string(
            index=False,
            float_format=lambda value: f"{value:.2f}",
        )
    )

    print("\n=== WETTEST / DRIEST MONTHS ===")
    print(
        extremes.to_string(
            index=False,
            float_format=lambda value: f"{value:.2f}",
        )
    )

    print("\nAnalysis completed successfully.")

    print(f"\nSaved:")
    print(regional_file)
    print(monthly_file)
    print(annual_file)
    print(extremes_file)


if __name__ == "__main__":
    main()
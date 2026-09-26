from pathlib import Path

import pandas as pd


PROJECT_ROOT = Path(__file__).resolve().parents[1]

FORECAST_DIR = (
    PROJECT_ROOT
    / "data"
    / "processed"
    / "forecast"
)

BASELINE_FILE = (
    FORECAST_DIR
    / "baseline_metrics.csv"
)

ENSO_FILE = (
    FORECAST_DIR
    / "enso_metrics.csv"
)

OUTPUT_FILE = (
    FORECAST_DIR
    / "model_comparison.csv"
)


def main():

    baseline = pd.read_csv(
        BASELINE_FILE
    )

    enso = pd.read_csv(
        ENSO_FILE
    )

    # Keep only comparable regional rows.
    baseline = baseline[
        baseline["region_id"] != "ALL"
    ].copy()

    enso = enso[
        enso["region_id"] != "ALL"
    ].copy()

    comparison = baseline.merge(
        enso,
        on=[
            "region_id",
            "region_name",
        ],
        suffixes=(
            "_baseline",
            "_enso",
        ),
    )

    # Improvement:
    # positive value means the ENSO model
    # has a lower error than the baseline.
    comparison[
        "MAE_improvement_percent"
    ] = (
        (
            comparison["MAE_mm_baseline"]
            - comparison["MAE_mm_enso"]
        )
        / comparison["MAE_mm_baseline"]
        * 100
    )

    comparison[
        "RMSE_improvement_percent"
    ] = (
        (
            comparison["RMSE_mm_baseline"]
            - comparison["RMSE_mm_enso"]
        )
        / comparison["RMSE_mm_baseline"]
        * 100
    )

    comparison[
        "WAPE_improvement_percent"
    ] = (
        (
            comparison["WAPE_percent_baseline"]
            - comparison["WAPE_percent_enso"]
        )
        / comparison["WAPE_percent_baseline"]
        * 100
    )

    comparison.to_csv(
        OUTPUT_FILE,
        index=False,
    )

    print(
        "\n=== BASELINE VS ENSO-ENHANCED ==="
    )

    display_columns = [
        "region_name",
        "MAE_mm_baseline",
        "MAE_mm_enso",
        "MAE_improvement_percent",
        "RMSE_mm_baseline",
        "RMSE_mm_enso",
        "RMSE_improvement_percent",
        "WAPE_percent_baseline",
        "WAPE_percent_enso",
        "WAPE_improvement_percent",
    ]

    print(
        comparison[
            display_columns
        ].to_string(
            index=False
        )
    )

    # Overall comparison
    baseline_all = pd.read_csv(
        BASELINE_FILE
    )

    enso_all = pd.read_csv(
        ENSO_FILE
    )

    baseline_all = baseline_all[
        baseline_all["region_id"] == "ALL"
    ].iloc[0]

    enso_all = enso_all[
        enso_all["region_id"] == "ALL"
    ].iloc[0]

    overall_mae_improvement = (
        (
            float(baseline_all["MAE_mm"])
            - float(enso_all["MAE_mm"])
        )
        / float(baseline_all["MAE_mm"])
        * 100
    )

    overall_rmse_improvement = (
        (
            float(baseline_all["RMSE_mm"])
            - float(enso_all["RMSE_mm"])
        )
        / float(baseline_all["RMSE_mm"])
        * 100
    )

    overall_wape_improvement = (
        (
            float(
                baseline_all[
                    "WAPE_percent"
                ]
            )
            - float(
                enso_all[
                    "WAPE_percent"
                ]
            )
        )
        / float(
            baseline_all[
                "WAPE_percent"
            ]
        )
        * 100
    )

    print(
        "\n=== OVERALL RESULT ==="
    )

    print(
        f"Baseline MAE: "
        f"{float(baseline_all['MAE_mm']):.3f} mm"
    )

    print(
        f"ENSO MAE: "
        f"{float(enso_all['MAE_mm']):.3f} mm"
    )

    print(
        f"MAE improvement: "
        f"{overall_mae_improvement:.2f}%"
    )

    print(
        f"\nBaseline RMSE: "
        f"{float(baseline_all['RMSE_mm']):.3f} mm"
    )

    print(
        f"ENSO RMSE: "
        f"{float(enso_all['RMSE_mm']):.3f} mm"
    )

    print(
        f"RMSE improvement: "
        f"{overall_rmse_improvement:.2f}%"
    )

    print(
        f"\nBaseline WAPE: "
        f"{float(baseline_all['WAPE_percent']):.2f}%"
    )

    print(
        f"ENSO WAPE: "
        f"{float(enso_all['WAPE_percent']):.2f}%"
    )

    print(
        f"WAPE improvement: "
        f"{overall_wape_improvement:.2f}%"
    )

    print(
        f"\nComparison saved to: "
        f"{OUTPUT_FILE}"
    )


if __name__ == "__main__":
    main()
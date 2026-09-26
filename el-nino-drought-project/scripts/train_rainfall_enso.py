from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error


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
    / "forecast"
)

PREDICTIONS_FILE = (
    OUTPUT_DIR
    / "enso_predictions.csv"
)

METRICS_FILE = (
    OUTPUT_DIR
    / "enso_metrics.csv"
)


def add_features(df):
    df = df.copy()

    df["date"] = pd.to_datetime(
        df["date"]
    )

    df = df.sort_values(
        ["region_id", "date"]
    ).reset_index(drop=True)

    grouped = df.groupby(
        "region_id"
    )

    # Historical rainfall
    df["rainfall_lag_1"] = (
        grouped["rainfall_mm"]
        .shift(1)
    )

    df["rainfall_lag_2"] = (
        grouped["rainfall_mm"]
        .shift(2)
    )

    df["rainfall_lag_3"] = (
        grouped["rainfall_mm"]
        .shift(3)
    )

    # Historical temperature
    df["temperature_lag_1"] = (
        grouped["temperature_c"]
        .shift(1)
    )

    # Historical rainfall averages
    rainfall_shifted = (
        grouped["rainfall_mm"]
        .shift(1)
    )

    df["rainfall_rolling_3"] = (
        rainfall_shifted
        .groupby(df["region_id"])
        .transform(
            lambda x: x.rolling(3).mean()
        )
    )

    df["rainfall_rolling_6"] = (
        rainfall_shifted
        .groupby(df["region_id"])
        .transform(
            lambda x: x.rolling(6).mean()
        )
    )

    # Seasonal features
    df["month"] = (
        df["date"].dt.month
    )

    df["month_sin"] = np.sin(
        2 * np.pi * df["month"] / 12
    )

    df["month_cos"] = np.cos(
        2 * np.pi * df["month"] / 12
    )

    return df


def calculate_wape(actual, predicted):
    denominator = np.sum(
        np.abs(actual)
    )

    if denominator == 0:
        return np.nan

    return (
        np.sum(
            np.abs(
                actual - predicted
            )
        )
        / denominator
        * 100
    )


def calculate_metrics(actual, predicted):
    mae = mean_absolute_error(
        actual,
        predicted,
    )

    rmse = np.sqrt(
        mean_squared_error(
            actual,
            predicted,
        )
    )

    wape = calculate_wape(
        actual,
        predicted,
    )

    return mae, rmse, wape


def main():

    OUTPUT_DIR.mkdir(
        parents=True,
        exist_ok=True,
    )

    df = pd.read_csv(
        INPUT_FILE
    )

    # Confirm ONI exists.
    if "oni_value" not in df.columns:
        raise ValueError(
            "oni_value column was not found "
            "in the ENSO-climate dataset."
        )

    df = add_features(df)

    feature_columns = [
        "rainfall_lag_1",
        "rainfall_lag_2",
        "rainfall_lag_3",
        "temperature_lag_1",
        "rainfall_rolling_3",
        "rainfall_rolling_6",
        "month_sin",
        "month_cos",

        # ENSO enhancement
        "oni_value",
    ]

    required_columns = (
        feature_columns
        + [
            "rainfall_mm",
            "date",
            "region_id",
            "region_name",
        ]
    )

    df = df.dropna(
        subset=required_columns
    ).copy()

    # Same chronological split as baseline.
    train = df[
        df["date"].dt.year < 2019
    ].copy()

    test = df[
        df["date"].dt.year >= 2019
    ].copy()

    if train.empty or test.empty:
        raise ValueError(
            "Training or test dataset is empty."
        )

    all_predictions = []
    metric_rows = []

    for region_id, region_train in (
        train.groupby("region_id")
    ):

        region_test = test[
            test["region_id"] == region_id
        ].copy()

        if region_test.empty:
            continue

        model = RandomForestRegressor(
            n_estimators=300,
            random_state=42,
            n_jobs=-1,
            min_samples_leaf=2,
        )

        model.fit(
            region_train[feature_columns],
            region_train["rainfall_mm"],
        )

        region_test[
            "predicted_rainfall_mm"
        ] = model.predict(
            region_test[feature_columns]
        )

        all_predictions.append(
            region_test[
                [
                    "date",
                    "region_id",
                    "region_name",
                    "rainfall_mm",
                    "oni_value",
                    "oni_phase",
                    "predicted_rainfall_mm",
                ]
            ]
        )

        mae, rmse, wape = (
            calculate_metrics(
                region_test[
                    "rainfall_mm"
                ],
                region_test[
                    "predicted_rainfall_mm"
                ],
            )
        )

        metric_rows.append(
            {
                "region_id": region_id,
                "region_name": region_test[
                    "region_name"
                ].iloc[0],
                "MAE_mm": mae,
                "RMSE_mm": rmse,
                "WAPE_percent": wape,
            }
        )

    predictions = pd.concat(
        all_predictions,
        ignore_index=True,
    )

    metrics = pd.DataFrame(
        metric_rows
    )

    # Overall metrics
    overall_mae, overall_rmse, overall_wape = (
        calculate_metrics(
            predictions["rainfall_mm"],
            predictions[
                "predicted_rainfall_mm"
            ],
        )
    )

    metrics = pd.concat(
        [
            metrics,
            pd.DataFrame(
                [
                    {
                        "region_id": "ALL",
                        "region_name": "All Regions",
                        "MAE_mm": overall_mae,
                        "RMSE_mm": overall_rmse,
                        "WAPE_percent": overall_wape,
                    }
                ]
            ),
        ],
        ignore_index=True,
    )

    predictions.to_csv(
        PREDICTIONS_FILE,
        index=False,
    )

    metrics.to_csv(
        METRICS_FILE,
        index=False,
    )

    print(
        "\n=== ENSO-ENHANCED MODEL METRICS ==="
    )

    print(
        metrics.to_string(
            index=False
        )
    )

    print(
        f"\nPredictions saved to: "
        f"{PREDICTIONS_FILE}"
    )

    print(
        f"Metrics saved to: "
        f"{METRICS_FILE}"
    )


if __name__ == "__main__":
    main()
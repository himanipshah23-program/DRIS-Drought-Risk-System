from pathlib import Path

import numpy as np
import pandas as pd
from scipy.stats import gamma, norm


# ---------------------------------------------------------
# Project paths
# ---------------------------------------------------------
PROJECT_ROOT = Path(__file__).resolve().parents[1]

INPUT_FILE = (
    PROJECT_ROOT
    / "data"
    / "processed"
    / "drought"
    / "rainfall_anomaly.csv"
)

OUTPUT_DIR = (
    PROJECT_ROOT
    / "data"
    / "processed"
    / "drought"
)

OUTPUT_FILE = OUTPUT_DIR / "spi_3.csv"


# ---------------------------------------------------------
# Calculate SPI for one regional rainfall series
# ---------------------------------------------------------
def calculate_spi_series(
    rainfall: pd.Series,
    scale: int = 3,
) -> pd.Series:
    """
    Calculate SPI using a gamma distribution fitted to
    accumulated precipitation.

    Zero-precipitation observations are handled using
    the probability-of-zero adjustment.
    """

    rainfall = rainfall.astype(float)

    # Rolling accumulated precipitation.
    accumulated = rainfall.rolling(
        window=scale,
        min_periods=scale,
    ).sum()

    spi = pd.Series(
        np.nan,
        index=rainfall.index,
        dtype=float,
    )

    valid = accumulated.dropna()

    if len(valid) < 5:
        return spi

    # Probability of zero precipitation.
    zero_probability = (
        (valid <= 0).sum() / len(valid)
    )

    positive = valid[valid > 0]

    # Gamma distribution requires positive values.
    if len(positive) < 3:
        return spi

    shape, loc, scale_parameter = gamma.fit(
        positive,
        floc=0,
    )

    gamma_probability = pd.Series(
        np.nan,
        index=valid.index,
        dtype=float,
    )

    gamma_probability.loc[positive.index] = (
        gamma.cdf(
            positive,
            a=shape,
            loc=loc,
            scale=scale_parameter,
        )
    )

    # Probability of precipitation <= x:
    #
    # H(x) = q + (1-q)G(x)
    #
    # where q is the probability of zero rainfall.
    cumulative_probability = (
        zero_probability
        + (
            1 - zero_probability
        )
        * gamma_probability
    )

    # Handle zero accumulated rainfall.
    zero_mask = valid <= 0

    cumulative_probability.loc[
        zero_mask
    ] = zero_probability

    # Avoid exactly 0 or 1 because norm.ppf
    # would return +/- infinity.
    cumulative_probability = cumulative_probability.clip(
        lower=1e-6,
        upper=1 - 1e-6,
    )

    spi.loc[
        cumulative_probability.index
    ] = norm.ppf(
        cumulative_probability
    )

    return spi


# ---------------------------------------------------------
# SPI severity classification
# ---------------------------------------------------------
def classify_spi(value: float) -> str:

    if pd.isna(value):
        return "Insufficient Data"

    if value <= -2.0:
        return "Extreme Drought"

    if value <= -1.5:
        return "Severe Drought"

    if value <= -1.0:
        return "Moderate Drought"

    if value < 1.0:
        return "Near Normal"

    if value < 1.5:
        return "Moderately Wet"

    if value < 2.0:
        return "Very Wet"

    return "Extremely Wet"


# ---------------------------------------------------------
# Main
# ---------------------------------------------------------
def main() -> None:

    print("Loading rainfall anomaly dataset...")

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

    df = df.sort_values(
        ["region_id", "date"]
    ).reset_index(drop=True)

    # -----------------------------------------------------
    # Calculate SPI-3 independently for each region.
    # -----------------------------------------------------
    print("\nCalculating SPI-3...")

    df["spi_3"] = np.nan

    for region_id, group in df.groupby(
        "region_id",
        sort=False,
    ):
        indices = group.index

        spi_values = calculate_spi_series(
            group["rainfall_mm"],
            scale=3,
        )

        df.loc[indices, "spi_3"] = (
            spi_values.values
        )

    # -----------------------------------------------------
    # Classify SPI.
    # -----------------------------------------------------
    df["spi_3_category"] = (
        df["spi_3"]
        .apply(classify_spi)
    )

    # -----------------------------------------------------
    # Save output.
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
    # Display results.
    # -----------------------------------------------------
    print("\n=== SPI-3 RESULTS ===")

    print(
        df[
            [
                "region_name",
                "date",
                "rainfall_mm",
                "spi_3",
                "spi_3_category",
            ]
        ]
        .head(30)
        .to_string(index=False)
    )

    print("\n=== SPI CATEGORY COUNTS ===")

    print(
        df["spi_3_category"]
        .value_counts()
        .to_string()
    )

    print("\n=== SPI SUMMARY ===")

    print(
        df.groupby(
            "region_name"
        )["spi_3"]
        .agg(
            ["count", "mean", "min", "max"]
        )
        .to_string()
    )

    print("\nSPI-3 calculation completed.")
    print(f"Output: {OUTPUT_FILE}")


if __name__ == "__main__":
    main()
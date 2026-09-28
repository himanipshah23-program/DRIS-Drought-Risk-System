from __future__ import annotations

import hashlib
import math
from datetime import datetime, timedelta, timezone

import numpy as np
import pandas as pd


# ---------------------------------------------------------
# Helpers
# ---------------------------------------------------------

def _seed(value: str) -> int:
    digest = hashlib.sha256(value.encode("utf-8")).hexdigest()
    return int(digest[:8], 16)


def _clamp(value, low, high):
    return max(low, min(high, value))


def _numeric(series, default=0.0):
    values = pd.to_numeric(series, errors="coerce")
    if values.notna().any():
        return float(values.mean())
    return float(default)


def _seasonal_factor(day_of_year: int) -> float:
    """
    Smooth annual rainfall seasonality for an India-oriented prototype.

    Stronger monsoon signal around Jun-Sep, lower dry-season rainfall.
    This is a prototype model, not an official forecast.
    """
    x = 2 * math.pi * (day_of_year - 210) / 365.25
    monsoon = (math.sin(x) + 1) / 2

    # Monsoon enhancement with a little winter contribution.
    return 0.25 + 1.15 * (monsoon ** 2)


def _temperature_season(day_of_year: int) -> float:
    x = 2 * math.pi * (day_of_year - 110) / 365.25
    return math.sin(x)


def _phase_from_oni(oni: float) -> str:
    if oni >= 0.5:
        return "El Niño"
    if oni <= -0.5:
        return "La Niña"
    return "ENSO Neutral"


def _risk_from_spi(spi: float) -> str:
    if spi <= -2.0:
        return "Extreme Drought"
    if spi <= -1.5:
        return "Severe Drought"
    if spi <= -1.0:
        return "Moderate Drought"
    if spi <= -0.5:
        return "Dry"
    if spi < 0.5:
        return "Near Normal"
    return "Wet"


def _water_stress(deficit_pct: float) -> str:
    if deficit_pct >= 50:
        return "Severe"
    if deficit_pct >= 30:
        return "High"
    if deficit_pct >= 15:
        return "Moderate"
    if deficit_pct >= 5:
        return "Low"
    return "Normal"


# ---------------------------------------------------------
# Main generator
# ---------------------------------------------------------

class DemoClimateEngine:

    def __init__(self, base_df: pd.DataFrame):
        self.base = base_df.copy()

        if self.base.empty:
            raise ValueError("Dashboard dataset is empty.")

        if "date" in self.base.columns:
            self.base["date"] = pd.to_datetime(
                self.base["date"],
                errors="coerce"
            )

        numeric_columns = [
            "rainfall_mm",
            "temperature_c",
            "predicted_rainfall_mm",
            "normal_rainfall_mm",
            "rainfall_anomaly_mm",
            "rainfall_anomaly_pct",
            "spi_3",
            "oni_value",
            "water_deficit_pct",
            "irrigation_requirement_proxy_mm",
        ]

        for column in numeric_columns:
            if column in self.base.columns:
                self.base[column] = pd.to_numeric(
                    self.base[column],
                    errors="coerce"
                )

        self.region_columns = [
            c
            for c in [
                "region_id",
                "region_name",
                "latitude",
                "longitude",
            ]
            if c in self.base.columns
        ]

    # -----------------------------------------------------
    # Region baselines
    # -----------------------------------------------------

    def _region_baseline(self, region_id=None, region_name=None):

        df = self.base

        if region_id is not None and "region_id" in df.columns:
            match = df[
                df["region_id"].astype(str) == str(region_id)
            ]

            if not match.empty:
                df = match

        elif region_name and "region_name" in df.columns:
            match = df[
                df["region_name"].astype(str).str.lower()
                == str(region_name).lower()
            ]

            if not match.empty:
                df = match

        rainfall = _numeric(
            df["rainfall_mm"]
            if "rainfall_mm" in df
            else pd.Series(dtype=float),
            4.0
        )

        temperature = _numeric(
            df["temperature_c"]
            if "temperature_c" in df
            else pd.Series(dtype=float),
            28.0
        )

        normal_rainfall = _numeric(
            df["normal_rainfall_mm"]
            if "normal_rainfall_mm" in df
            else pd.Series(dtype=float),
            max(rainfall, 5.0)
        )

        oni = _numeric(
            df["oni_value"]
            if "oni_value" in df
            else pd.Series(dtype=float),
            0.8
        )

        latitude = _numeric(
            df["latitude"]
            if "latitude" in df
            else pd.Series(dtype=float),
            20.0
        )

        longitude = _numeric(
            df["longitude"]
            if "longitude" in df
            else pd.Series(dtype=float),
            77.0
        )

        # Use rainfall magnitude as a baseline, but keep generated
        # daily values physically plausible for a prototype.
        rainfall_daily = _clamp(rainfall, 0.5, 25.0)

        return {
            "rainfall": rainfall_daily,
            "temperature": _clamp(temperature, 15.0, 40.0),
            "normal_rainfall": _clamp(
                normal_rainfall,
                0.5,
                30.0
            ),
            "oni": _clamp(oni, -2.5, 2.5),
            "latitude": latitude,
            "longitude": longitude,
        }

    # -----------------------------------------------------
    # Dynamic observation
    # -----------------------------------------------------

    def _observation(
        self,
        region_id,
        region_name,
        when,
        day_index=0,
    ):

        baseline = self._region_baseline(
            region_id=region_id,
            region_name=region_name
        )

        seed = _seed(
            f"{region_id}-{when.date().isoformat()}"
        )

        rng = np.random.default_rng(seed)

        seasonal = _seasonal_factor(
            when.timetuple().tm_yday
        )

        temp_season = _temperature_season(
            when.timetuple().tm_yday
        )

        # Regional factor prevents every region from looking identical.
        regional_factor = (
            0.78
            + ((seed % 1000) / 1000.0) * 0.48
        )

        # Daily rainfall.
        rain_noise = rng.normal(1.0, 0.35)

        rainfall = (
            baseline["rainfall"]
            * seasonal
            * regional_factor
            * rain_noise
        )

        # Occasional heavy rainfall day.
        if seed % 17 == 0:
            rainfall *= 2.0

        rainfall = _clamp(
            rainfall,
            0.0,
            80.0
        )

        # Temperature changes smoothly through the year.
        temperature = (
            baseline["temperature"]
            + 3.8 * temp_season
            + rng.normal(0, 0.7)
        )

        temperature = _clamp(
            temperature,
            16.0,
            44.0
        )

        # Humidity responds to rainfall.
        humidity = (
            52
            + rainfall * 2.15
            + rng.normal(0, 4)
        )

        humidity = _clamp(
            humidity,
            32,
            97
        )

        # Soil moisture proxy:
        # rises following rainfall and gradually declines otherwise.
        soil_moisture = (
            0.20
            + min(rainfall / 100.0, 0.45)
            + humidity / 300.0
        )

        soil_moisture = _clamp(
            soil_moisture,
            0.08,
            0.92
        )

        normal = max(
            baseline["normal_rainfall"] * seasonal,
            1.0
        )

        anomaly = rainfall - normal

        anomaly_pct = (
            anomaly / normal * 100
            if normal > 0
            else 0
        )

        # Approximate SPI-3-like signal for prototype visualization.
        spi_3 = _clamp(
            (anomaly_pct / 45.0)
            + rng.normal(0, 0.18),
            -2.8,
            2.8
        )

        drought_risk = _risk_from_spi(spi_3)

        # Evaporative demand proxy.
        et0 = (
            3.1
            + 0.11 * max(temperature - 18, 0)
            + rng.normal(0, 0.25)
        )

        et0 = _clamp(
            et0,
            1.5,
            9.0
        )

        water_deficit = max(
            et0 - rainfall,
            0
        )

        water_deficit_pct = _clamp(
            (water_deficit / max(et0, 0.1)) * 100,
            0,
            100
        )

        water_stress = _water_stress(
            water_deficit_pct
        )

        irrigation_proxy = max(
            water_deficit * 0.75,
            0
        )

        oni = _clamp(
            baseline["oni"]
            + 0.08 * math.sin(
                day_index / 5.0
            ),
            -2.5,
            2.5
        )

        return {
            "date": when.strftime("%Y-%m-%d"),
            "region_id": region_id,
            "region_name": region_name,

            "latitude": baseline["latitude"],
            "longitude": baseline["longitude"],

            "rainfall_mm": round(
                rainfall,
                2
            ),

            "temperature_c": round(
                temperature,
                2
            ),

            "humidity_pct": round(
                humidity,
                1
            ),

            "soil_moisture": round(
                soil_moisture,
                3
            ),

            "predicted_rainfall_mm": round(
                rainfall * (
                    0.96
                    + rng.normal(0, 0.07)
                ),
                2
            ),

            "normal_rainfall_mm": round(
                normal,
                2
            ),

            "rainfall_anomaly_mm": round(
                anomaly,
                2
            ),

            "rainfall_anomaly_pct": round(
                anomaly_pct,
                2
            ),

            "spi_3": round(
                spi_3,
                2
            ),

            "drought_risk": drought_risk,

            "oni_value": round(
                oni,
                2
            ),

            "oni_phase": _phase_from_oni(
                oni
            ),

            "et0_mm": round(
                et0,
                2
            ),

            "forecast_rainfall_deficit_mm": round(
                water_deficit,
                2
            ),

            "water_deficit_pct": round(
                water_deficit_pct,
                2
            ),

            "irrigation_requirement_proxy_mm": round(
                irrigation_proxy,
                2
            ),

            "water_stress": water_stress,

            "data_status": "prototype_simulation",
            "source": "DRIS prototype simulation engine",
        }

    # -----------------------------------------------------
    # Regions
    # -----------------------------------------------------

    def regions(self):

        result = (
            self.base[self.region_columns]
            .drop_duplicates("region_id")
            .sort_values(
                "region_name"
            )
        )

        return result.to_dict(
            orient="records"
        )

    # -----------------------------------------------------
    # Recent climate
    # -----------------------------------------------------

    def recent(
        self,
        region=None,
        days=90
    ):

        region_df = self.base.copy()

        if region:
            region_text = str(region).strip()

            region_df = region_df[
                (
                    region_df["region_id"]
                    .astype(str)
                    == region_text
                )
                |
                (
                    region_df["region_name"]
                    .astype(str)
                    .str.lower()
                    == region_text.lower()
                )
            ]

        if region_df.empty:
            return []

        regions = (
            region_df[
                ["region_id", "region_name"]
            ]
            .drop_duplicates()
            .to_dict(
                orient="records"
            )
        )

        now = datetime.now(
            timezone.utc
        ).replace(
            hour=12,
            minute=0,
            second=0,
            microsecond=0
        )

        rows = []

        for region_index, region_info in enumerate(regions):

            for offset in range(days - 1, -1, -1):

                when = now - timedelta(
                    days=offset
                )

                row = self._observation(
                    region_info["region_id"],
                    region_info["region_name"],
                    when,
                    day_index=(
                        days
                        - offset
                        + region_index
                    )
                )

                rows.append(row)

        return rows

    # -----------------------------------------------------
    # Forecast
    # -----------------------------------------------------

    def forecast(
        self,
        region=None,
        days=14
    ):

        region_df = self.base.copy()

        if region:
            region_text = str(region).strip()

            region_df = region_df[
                (
                    region_df["region_id"]
                    .astype(str)
                    == region_text
                )
                |
                (
                    region_df["region_name"]
                    .astype(str)
                    .str.lower()
                    == region_text.lower()
                )
            ]

        if region_df.empty:
            return []

        regions = (
            region_df[
                ["region_id", "region_name"]
            ]
            .drop_duplicates()
            .to_dict(
                orient="records"
            )
        )

        now = datetime.now(
            timezone.utc
        ).replace(
            hour=12,
            minute=0,
            second=0,
            microsecond=0
        )

        rows = []

        for region_index, region_info in enumerate(regions):

            for day_ahead in range(1, days + 1):

                when = now + timedelta(
                    days=day_ahead
                )

                row = self._observation(
                    region_info["region_id"],
                    region_info["region_name"],
                    when,
                    day_index=(
                        day_ahead
                        + region_index
                    )
                )

                # Forecast values are deliberately different
                # from the observed rainfall.
                row["rainfall_mm"] = None

                prediction_noise = (
                    1.0
                    + (
                        math.sin(
                            day_ahead / 2.7
                        ) * 0.12
                    )
                )

                predicted = max(
                    (
                        row["normal_rainfall_mm"]
                        * prediction_noise
                    )
                    + (
                        math.sin(
                            day_ahead
                            + region_index
                        )
                        * 1.8
                    ),
                    0
                )

                row["predicted_rainfall_mm"] = round(
                    _clamp(
                        predicted,
                        0,
                        100
                    ),
                    2
                )

                deficit = max(
                    row["normal_rainfall_mm"]
                    - row["predicted_rainfall_mm"],
                    0
                )

                row[
                    "forecast_rainfall_deficit_mm"
                ] = round(
                    deficit,
                    2
                )

                row["data_status"] = (
                    "prototype_forecast_simulation"
                )

                rows.append(row)

        return rows


# ---------------------------------------------------------
# Pandas-compatible utility
# ---------------------------------------------------------

def make_engine(df):
    return DemoClimateEngine(df)
import hashlib
import math
from datetime import datetime, timedelta, timezone

import numpy as np
import pandas as pd


def seed(value):
    return int(
        hashlib.sha256(
            str(value).encode("utf-8")
        ).hexdigest()[:8],
        16
    )


def clamp(value, low, high):
    return max(low, min(high, value))


def risk_from_spi(spi):
    if spi <= -2:
        return "Extreme Drought"
    if spi <= -1.5:
        return "Severe Drought"
    if spi <= -1:
        return "Moderate Drought"
    if spi <= -0.5:
        return "Dry"
    if spi < 0.5:
        return "Near Normal"
    return "Wet"


def phase_from_oni(oni):
    if oni >= 0.5:
        return "El Niño"
    if oni <= -0.5:
        return "La Niña"
    return "ENSO Neutral"


def stress_from_deficit(deficit_pct):
    if deficit_pct >= 50:
        return "Severe"
    if deficit_pct >= 30:
        return "High"
    if deficit_pct >= 15:
        return "Moderate"
    if deficit_pct >= 5:
        return "Low"
    return "Normal"


class DemoClimateEngine:

    def __init__(self, df):
        self.base = df.copy()

        if "date" in self.base.columns:
            self.base["date"] = pd.to_datetime(
                self.base["date"],
                errors="coerce"
            )

        for column in [
            "rainfall_mm",
            "temperature_c",
            "normal_rainfall_mm",
            "oni_value",
            "latitude",
            "longitude",
        ]:
            if column in self.base.columns:
                self.base[column] = pd.to_numeric(
                    self.base[column],
                    errors="coerce"
                )

    def _region_rows(self, region=None):
        df = self.base

        if region:
            value = str(region).strip()

            df = df[
                (
                    df["region_id"]
                    .astype(str)
                    == value
                )
                |
                (
                    df["region_name"]
                    .astype(str)
                    .str.lower()
                    == value.lower()
                )
            ]

        return df

    def regions(self):
        columns = [
            "region_id",
            "region_name",
            "latitude",
            "longitude",
        ]

        columns = [
            c for c in columns
            if c in self.base.columns
        ]

        return (
            self.base[columns]
            .drop_duplicates("region_id")
            .sort_values("region_name")
            .to_dict(orient="records")
        )

    def _baseline(self, region_id, region_name):
        df = self._region_rows(region_id)

        if df.empty:
            df = self._region_rows(region_name)

        rainfall = (
            pd.to_numeric(
                df["rainfall_mm"],
                errors="coerce"
            ).mean()
            if "rainfall_mm" in df
            else 5
        )

        temperature = (
            pd.to_numeric(
                df["temperature_c"],
                errors="coerce"
            ).mean()
            if "temperature_c" in df
            else 28
        )

        normal = (
            pd.to_numeric(
                df["normal_rainfall_mm"],
                errors="coerce"
            ).mean()
            if "normal_rainfall_mm" in df
            else max(rainfall, 5)
        )

        oni = (
            pd.to_numeric(
                df["oni_value"],
                errors="coerce"
            ).mean()
            if "oni_value" in df
            else 0.4
        )

        latitude = (
            pd.to_numeric(
                df["latitude"],
                errors="coerce"
            ).mean()
            if "latitude" in df
            else 20
        )

        longitude = (
            pd.to_numeric(
                df["longitude"],
                errors="coerce"
            ).mean()
            if "longitude" in df
            else 77
        )

        return {
            "rainfall": clamp(
                0 if pd.isna(rainfall) else rainfall,
                0.5,
                20
            ),
            "temperature": clamp(
                28 if pd.isna(temperature) else temperature,
                16,
                40
            ),
            "normal": clamp(
                5 if pd.isna(normal) else normal,
                0.5,
                30
            ),
            "oni": clamp(
                0.4 if pd.isna(oni) else oni,
                -2.5,
                2.5
            ),
            "latitude": (
                20 if pd.isna(latitude)
                else float(latitude)
            ),
            "longitude": (
                77 if pd.isna(longitude)
                else float(longitude)
            ),
        }

    def _make_row(
        self,
        region_id,
        region_name,
        when,
        forecast=False
    ):
        key = f"{region_id}-{when.date()}"

        rng = np.random.default_rng(
            seed(key)
        )

        baseline = self._baseline(
            region_id,
            region_name
        )

        day = when.timetuple().tm_yday

        # Smooth India-oriented seasonal signal.
        monsoon = (
            0.5
            + 0.5 * math.sin(
                2 * math.pi
                * (day - 175)
                / 365.25
            )
        )

        rain_factor = (
            0.35
            + 1.4 * (monsoon ** 2)
        )

        regional_factor = (
            0.8
            + (seed(region_id) % 40) / 100
        )

        rainfall = (
            baseline["rainfall"]
            * rain_factor
            * regional_factor
            * rng.uniform(0.65, 1.35)
        )

        rainfall = clamp(
            rainfall,
            0,
            80
        )

        temperature = (
            baseline["temperature"]
            + 3.5 * math.sin(
                2 * math.pi
                * (day - 100)
                / 365.25
            )
            + rng.normal(0, 0.6)
        )

        temperature = clamp(
            temperature,
            16,
            44
        )

        humidity = clamp(
            48
            + rainfall * 2
            + rng.normal(0, 4),
            30,
            98
        )

        soil_moisture = clamp(
            0.18
            + rainfall / 120
            + humidity / 360,
            0.08,
            0.92
        )

        normal = max(
            baseline["normal"] * rain_factor,
            1
        )

        anomaly = rainfall - normal

        anomaly_pct = (
            anomaly / normal * 100
            if normal
            else 0
        )

        spi_3 = clamp(
            anomaly_pct / 45
            + rng.normal(0, 0.15),
            -2.8,
            2.8
        )

        oni = clamp(
            baseline["oni"]
            + math.sin(
                day / 35
            ) * 0.25,
            -2.5,
            2.5
        )

        et0 = clamp(
            3
            + 0.13 * max(
                temperature - 20,
                0
            )
            + rng.normal(0, 0.2),
            1.5,
            9
        )

        deficit = max(
            et0 - rainfall,
            0
        )

        deficit_pct = clamp(
            deficit / max(et0, 0.1) * 100,
            0,
            100
        )

        return {
            "date": when.strftime("%Y-%m-%d"),
            "region_id": region_id,
            "region_name": region_name,

            "latitude": round(
                baseline["latitude"],
                4
            ),
            "longitude": round(
                baseline["longitude"],
                4
            ),

            "rainfall_mm": (
                None
                if forecast
                else round(rainfall, 2)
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
                clamp(
                    normal
                    * (
                        0.95
                        + math.sin(
                            when.toordinal()
                            / 3
                        ) * 0.12
                        + rng.normal(0, 0.06)
                    ),
                    0,
                    100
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

            "drought_risk": risk_from_spi(
                spi_3
            ),

            "oni_value": round(
                oni,
                2
            ),

            "oni_phase": phase_from_oni(
                oni
            ),

            "et0_mm": round(
                et0,
                2
            ),

            "forecast_rainfall_deficit_mm": round(
                deficit,
                2
            ),

            "water_deficit_pct": round(
                deficit_pct,
                2
            ),

            "irrigation_requirement_proxy_mm": round(
                deficit * 0.75,
                2
            ),

            "water_stress": stress_from_deficit(
                deficit_pct
            ),

            "data_status": (
                "prototype_forecast_simulation"
                if forecast
                else "prototype_simulation"
            ),

            "source": (
                "DRIS prototype simulation engine"
            )
        }

    def recent(self, region=None, days=90):

        df = self._region_rows(region)

        if df.empty:
            return []

        region_list = (
            df[
                ["region_id", "region_name"]
            ]
            .drop_duplicates()
            .to_dict(orient="records")
        )

        today = datetime.now(
            timezone.utc
        ).replace(
            hour=12,
            minute=0,
            second=0,
            microsecond=0
        )

        rows = []

        for region_info in region_list:

            for offset in range(
                days - 1,
                -1,
                -1
            ):

                when = today - timedelta(
                    days=offset
                )

                rows.append(
                    self._make_row(
                        region_info["region_id"],
                        region_info["region_name"],
                        when,
                        forecast=False
                    )
                )

        return rows

    def forecast(self, region=None, days=14):

        df = self._region_rows(region)

        if df.empty:
            return []

        region_list = (
            df[
                ["region_id", "region_name"]
            ]
            .drop_duplicates()
            .to_dict(orient="records")
        )

        today = datetime.now(
            timezone.utc
        ).replace(
            hour=12,
            minute=0,
            second=0,
            microsecond=0
        )

        rows = []

        for region_info in region_list:

            for ahead in range(
                1,
                days + 1
            ):

                when = today + timedelta(
                    days=ahead
                )

                rows.append(
                    self._make_row(
                        region_info["region_id"],
                        region_info["region_name"],
                        when,
                        forecast=True
                    )
                )

        return rows


def make_engine(df):
    return DemoClimateEngine(df)
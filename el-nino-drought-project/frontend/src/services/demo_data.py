from __future__ import annotations

import hashlib
import json
import math
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen

import numpy as np
import pandas as pd


# =========================================================
# Configuration
# =========================================================

OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast"

# Cache live API responses so the dashboard does not repeatedly
# request the same data during page refreshes.
CACHE_SECONDS = 10 * 60

_api_cache = {}


# =========================================================
# Helpers
# =========================================================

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


def _cache_key(latitude, longitude, days, mode):
    return f"{latitude}:{longitude}:{days}:{mode}"


def _fetch_json(url, params):
    query = urlencode(params)
    full_url = f"{url}?{query}"

    request = Request(
        full_url,
        headers={
            "User-Agent": "DRIS-Climate-Risk-System/1.0"
        },
    )

    with urlopen(request, timeout=20) as response:
        return json.loads(response.read().decode("utf-8"))


# =========================================================
# Main engine
# =========================================================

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
            "latitude",
            "longitude",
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

    # =====================================================
    # Region baseline
    # =====================================================

    def _region_baseline(
        self,
        region_id=None,
        region_name=None
    ):

        df = self.base

        if region_id is not None and "region_id" in df.columns:

            match = df[
                df["region_id"].astype(str)
                == str(region_id)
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
            0.0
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

        return {
            "rainfall": _clamp(
                rainfall,
                0.1,
                80.0
            ),

            "temperature": _clamp(
                temperature,
                10.0,
                45.0
            ),

            "normal_rainfall": _clamp(
                normal_rainfall,
                0.5,
                100.0
            ),

            "oni": _clamp(
                oni,
                -2.5,
                2.5
            ),

            "latitude": latitude,
            "longitude": longitude,
        }

    # =====================================================
    # Regions
    # =====================================================

    def regions(self):

        result = (
            self.base[self.region_columns]
            .drop_duplicates("region_id")
            .sort_values("region_name")
        )

        return result.to_dict(
            orient="records"
        )

    # =====================================================
    # Find requested regions
    # =====================================================

    def _selected_regions(self, region=None):

        df = self.base.copy()

        if region:

            region_text = str(region).strip()

            df = df[
                (
                    df["region_id"].astype(str)
                    == region_text
                )
                |
                (
                    df["region_name"].astype(str).str.lower()
                    == region_text.lower()
                )
            ]

        if df.empty:
            return []

        return (
            df[
                [
                    "region_id",
                    "region_name"
                ]
            ]
            .drop_duplicates()
            .to_dict(orient="records")
        )

    # =====================================================
    # REAL WEATHER API
    # =====================================================

    def _live_weather(
        self,
        latitude,
        longitude,
        days=14,
        past_days=0
    ):

        mode = f"{days}:{past_days}"

        key = _cache_key(
            latitude,
            longitude,
            mode,
            "live"
        )

        cached = _api_cache.get(key)

        if cached:

            timestamp, data = cached

            if time.time() - timestamp < CACHE_SECONDS:
                return data

        params = {
            "latitude": latitude,
            "longitude": longitude,

            "hourly": ",".join([
                "temperature_2m",
                "relative_humidity_2m",
                "precipitation",
                "soil_moisture_0_to_7cm",
                "et0_fao_evapotranspiration",
            ]),

            "daily": ",".join([
                "precipitation_sum",
                "temperature_2m_mean",
                "et0_fao_evapotranspiration",
            ]),

            "timezone": "auto",

            "forecast_days": min(
                max(days, 1),
                16
            ),

            "past_days": min(
                max(past_days, 0),
                92
            ),
        }

        try:

            data = _fetch_json(
                OPEN_METEO_URL,
                params
            )

            _api_cache[key] = (
                time.time(),
                data
            )

            return data

        except Exception as exc:

            print(
                f"[DRIS] Live weather API failed: {exc}"
            )

            return None

    # =====================================================
    # Convert live response to daily records
    # =====================================================

    def _live_daily_records(
        self,
        region_id,
        region_name,
        latitude,
        longitude,
        data,
        normal_rainfall,
        oni
    ):

        if not data:
            return []

        daily = data.get("daily", {})

        dates = daily.get("time", [])

        rainfall = daily.get(
            "precipitation_sum",
            []
        )

        temperatures = daily.get(
            "temperature_2m_mean",
            []
        )

        et0_values = daily.get(
            "et0_fao_evapotranspiration",
            []
        )

        rows = []

        for index, date_text in enumerate(dates):

            rain = (
                rainfall[index]
                if index < len(rainfall)
                else 0
            )

            temperature = (
                temperatures[index]
                if index < len(temperatures)
                else 28
            )

            et0 = (
                et0_values[index]
                if index < len(et0_values)
                else max(
                    1.5,
                    3.1 + 0.11 * max(
                        temperature - 18,
                        0
                    )
                )
            )

            rain = float(rain or 0)
            temperature = float(
                temperature or 28
            )

            et0 = float(
                et0 or 0
            )

            normal = max(
                float(normal_rainfall),
                1.0
            )

            anomaly = rain - normal

            anomaly_pct = (
                anomaly / normal * 100
                if normal > 0
                else 0
            )

            # This remains an indicator approximation.
            # It is NOT a statistically fitted SPI calculation.
            spi_3 = _clamp(
                anomaly_pct / 45.0,
                -2.8,
                2.8
            )

            drought_risk = _risk_from_spi(
                spi_3
            )

            water_deficit = max(
                et0 - rain,
                0
            )

            water_deficit_pct = _clamp(
                (
                    water_deficit
                    / max(et0, 0.1)
                ) * 100,
                0,
                100
            )

            irrigation_proxy = (
                water_deficit * 0.75
            )

            rows.append({

                "date": date_text,

                "region_id": region_id,

                "region_name": region_name,

                "latitude": latitude,

                "longitude": longitude,

                "rainfall_mm": round(
                    rain,
                    2
                ),

                "temperature_c": round(
                    temperature,
                    2
                ),

                "humidity_pct": None,

                "soil_moisture": None,

                "predicted_rainfall_mm": round(
                    rain,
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

                "water_stress": _water_stress(
                    water_deficit_pct
                ),

                "data_status": "live_weather",

                "source": (
                    "Open-Meteo weather forecast"
                ),
            })

        return rows

    # =====================================================
    # LIVE / FALLBACK RECENT DATA
    # =====================================================

    def recent(
        self,
        region=None,
        days=90
    ):

        selected = self._selected_regions(
            region
        )

        if not selected:
            return []

        rows = []

        for region_info in selected:

            baseline = self._region_baseline(
                region_id=region_info["region_id"]
            )

            live = self._live_weather(
                baseline["latitude"],
                baseline["longitude"],
                days=1,
                past_days=min(days, 92)
            )

            if live:

                live_rows = self._live_daily_records(
                    region_info["region_id"],
                    region_info["region_name"],
                    baseline["latitude"],
                    baseline["longitude"],
                    live,
                    baseline["normal_rainfall"],
                    baseline["oni"]
                )

                rows.extend(live_rows)

                continue

            # -------------------------------------------------
            # Fallback simulation
            # -------------------------------------------------

            now = datetime.now(
                timezone.utc
            ).replace(
                hour=12,
                minute=0,
                second=0,
                microsecond=0
            )

            for offset in range(
                days - 1,
                -1,
                -1
            ):

                when = (
                    now
                    - timedelta(days=offset)
                )

                seed = _seed(
                    f"{region_info['region_id']}-"
                    f"{when.date().isoformat()}"
                )

                rng = np.random.default_rng(
                    seed
                )

                rainfall = max(
                    0,
                    baseline["rainfall"]
                    * (
                        0.65
                        + 0.55
                        * (
                            (
                                math.sin(
                                    2 * math.pi
                                    * when.timetuple().tm_yday
                                    / 365.25
                                )
                                + 1
                            )
                            / 2
                        )
                    )
                    * rng.normal(
                        1.0,
                        0.25
                    )
                )

                rainfall = _clamp(
                    rainfall,
                    0,
                    80
                )

                temperature = _clamp(
                    baseline["temperature"]
                    + rng.normal(0, 1.0),
                    16,
                    44
                )

                normal = max(
                    baseline["normal_rainfall"],
                    1
                )

                anomaly = (
                    rainfall - normal
                )

                anomaly_pct = (
                    anomaly / normal * 100
                )

                spi = _clamp(
                    anomaly_pct / 45,
                    -2.8,
                    2.8
                )

                et0 = _clamp(
                    3.1
                    + 0.11
                    * max(
                        temperature - 18,
                        0
                    ),
                    1.5,
                    9
                )

                deficit = max(
                    et0 - rainfall,
                    0
                )

                deficit_pct = _clamp(
                    deficit
                    / max(et0, 0.1)
                    * 100,
                    0,
                    100
                )

                rows.append({

                    "date": when.strftime(
                        "%Y-%m-%d"
                    ),

                    "region_id":
                        region_info["region_id"],

                    "region_name":
                        region_info["region_name"],

                    "latitude":
                        baseline["latitude"],

                    "longitude":
                        baseline["longitude"],

                    "rainfall_mm":
                        round(rainfall, 2),

                    "temperature_c":
                        round(temperature, 2),

                    "humidity_pct":
                        None,

                    "soil_moisture":
                        None,

                    "predicted_rainfall_mm":
                        round(rainfall, 2),

                    "normal_rainfall_mm":
                        round(normal, 2),

                    "rainfall_anomaly_mm":
                        round(anomaly, 2),

                    "rainfall_anomaly_pct":
                        round(anomaly_pct, 2),

                    "spi_3":
                        round(spi, 2),

                    "drought_risk":
                        _risk_from_spi(spi),

                    "oni_value":
                        round(
                            baseline["oni"],
                            2
                        ),

                    "oni_phase":
                        _phase_from_oni(
                            baseline["oni"]
                        ),

                    "et0_mm":
                        round(et0, 2),

                    "forecast_rainfall_deficit_mm":
                        round(deficit, 2),

                    "water_deficit_pct":
                        round(deficit_pct, 2),

                    "irrigation_requirement_proxy_mm":
                        round(
                            deficit * 0.75,
                            2
                        ),

                    "water_stress":
                        _water_stress(
                            deficit_pct
                        ),

                    "data_status":
                        "fallback_simulation",

                    "source":
                        "DRIS fallback simulation",
                })

        return rows

    # =====================================================
    # REAL FORECAST
    # =====================================================

    def forecast(
        self,
        region=None,
        days=14
    ):

        selected = self._selected_regions(
            region
        )

        if not selected:
            return []

        rows = []

        for region_info in selected:

            baseline = self._region_baseline(
                region_id=region_info["region_id"]
            )

            live = self._live_weather(
                baseline["latitude"],
                baseline["longitude"],
                days=min(days, 16),
                past_days=0
            )

            if live:

                live_rows = self._live_daily_records(
                    region_info["region_id"],
                    region_info["region_name"],
                    baseline["latitude"],
                    baseline["longitude"],
                    live,
                    baseline["normal_rainfall"],
                    baseline["oni"]
                )

                # Keep only future dates.
                today = datetime.now(
                    timezone.utc
                ).strftime(
                    "%Y-%m-%d"
                )

                future_rows = [
                    row
                    for row in live_rows
                    if row["date"] > today
                ]

                for row in future_rows[:days]:

                    row["data_status"] = (
                        "live_forecast"
                    )

                    row["source"] = (
                        "Open-Meteo forecast"
                    )

                rows.extend(
                    future_rows[:days]
                )

                continue

            # -------------------------------------------------
            # Fallback forecast
            # -------------------------------------------------

            now = datetime.now(
                timezone.utc
            ).replace(
                hour=12,
                minute=0,
                second=0,
                microsecond=0
            )

            for day_ahead in range(
                1,
                days + 1
            ):

                when = (
                    now
                    + timedelta(
                        days=day_ahead
                    )
                )

                seasonal = (
                    0.25
                    + 1.15
                    * (
                        (
                            math.sin(
                                2 * math.pi
                                * (
                                    when.timetuple().tm_yday
                                    - 210
                                )
                                / 365.25
                            )
                            + 1
                        )
                        / 2
                    ) ** 2
                )

                normal = max(
                    baseline["normal_rainfall"]
                    * seasonal,
                    1
                )

                prediction_noise = (
                    1.0
                    + math.sin(
                        day_ahead / 2.7
                    ) * 0.12
                )

                predicted = max(
                    normal
                    * prediction_noise,
                    0
                )

                predicted = _clamp(
                    predicted,
                    0,
                    100
                )

                deficit = max(
                    normal - predicted,
                    0
                )

                deficit_pct = (
                    deficit
                    / normal
                    * 100
                    if normal > 0
                    else 0
                )

                rows.append({

                    "date": when.strftime(
                        "%Y-%m-%d"
                    ),

                    "region_id":
                        region_info["region_id"],

                    "region_name":
                        region_info["region_name"],

                    "latitude":
                        baseline["latitude"],

                    "longitude":
                        baseline["longitude"],

                    "rainfall_mm":
                        None,

                    "temperature_c":
                        None,

                    "humidity_pct":
                        None,

                    "soil_moisture":
                        None,

                    "predicted_rainfall_mm":
                        round(
                            predicted,
                            2
                        ),

                    "normal_rainfall_mm":
                        round(
                            normal,
                            2
                        ),

                    "rainfall_anomaly_mm":
                        round(
                            predicted - normal,
                            2
                        ),

                    "rainfall_anomaly_pct":
                        round(
                            (
                                predicted
                                - normal
                            )
                            / normal
                            * 100,
                            2
                        ),

                    "spi_3":
                        round(
                            _clamp(
                                (
                                    predicted
                                    - normal
                                )
                                / normal
                                * 2,
                                -2.8,
                                2.8
                            ),
                            2
                        ),

                    "drought_risk":
                        _risk_from_spi(
                            _clamp(
                                (
                                    predicted
                                    - normal
                                )
                                / normal
                                * 2,
                                -2.8,
                                2.8
                            )
                        ),

                    "oni_value":
                        round(
                            baseline["oni"],
                            2
                        ),

                    "oni_phase":
                        _phase_from_oni(
                            baseline["oni"]
                        ),

                    "et0_mm":
                        None,

                    "forecast_rainfall_deficit_mm":
                        round(
                            deficit,
                            2
                        ),

                    "water_deficit_pct":
                        round(
                            deficit_pct,
                            2
                        ),

                    "irrigation_requirement_proxy_mm":
                        round(
                            deficit * 0.75,
                            2
                        ),

                    "water_stress":
                        _water_stress(
                            deficit_pct
                        ),

                    "data_status":
                        "fallback_forecast_simulation",

                    "source":
                        "DRIS fallback simulation",
                })

        return rows


# =========================================================
# Factory
# =========================================================

def make_engine(df):
    return DemoClimateEngine(df)
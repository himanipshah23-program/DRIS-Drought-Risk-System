from pathlib import Path
from datetime import datetime, timezone
from html.parser import HTMLParser
from urllib.request import Request, urlopen
import time

import pandas as pd
from flask import Blueprint, jsonify, request

from services.demo_data import make_engine


api = Blueprint("api", __name__)


# =========================================================
# Dataset
# =========================================================

BASE_DIR = Path(__file__).resolve().parents[2]

DATA_FILE = (
    BASE_DIR
    / "data"
    / "processed"
    / "dashboard"
    / "dashboard_dataset.csv"
)


# =========================================================
# NOAA ENSO
# =========================================================

NOAA_ONI_URL = (
    "https://www.cpc.ncep.noaa.gov/"
    "products/analysis_monitoring/enso/oni/v6/"
)

NOAA_CACHE_SECONDS = 6 * 60 * 60

_noaa_oni_cache = {
    "timestamp": 0,
    "rows": []
}


class _TableParser(HTMLParser):
    """
    Small standard-library HTML table parser.

    This avoids adding another Python dependency just to read
    NOAA's published ONI table.
    """

    def __init__(self):
        super().__init__()

        self.rows = []
        self.current_row = None
        self.current_cell = None
        self.in_td = False

    def handle_starttag(self, tag, attrs):

        tag = tag.lower()

        if tag == "tr":
            self.current_row = []

        elif tag in ("td", "th") and self.current_row is not None:
            self.current_cell = ""
            self.in_td = True

    def handle_data(self, data):

        if self.in_td and self.current_cell is not None:
            self.current_cell += data

    def handle_endtag(self, tag):

        tag = tag.lower()

        if tag in ("td", "th") and self.in_td:

            value = " ".join(
                self.current_cell.split()
            )

            self.current_row.append(value)

            self.current_cell = None
            self.in_td = False

        elif tag == "tr":

            if self.current_row:
                self.rows.append(
                    self.current_row
                )

            self.current_row = None


def _fetch_noaa_oni():

    now = time.time()

    if (
        _noaa_oni_cache["rows"]
        and now - _noaa_oni_cache["timestamp"]
        < NOAA_CACHE_SECONDS
    ):
        return _noaa_oni_cache["rows"]

    try:

        request = Request(
            NOAA_ONI_URL,
            headers={
                "User-Agent":
                    "DRIS-Climate-Risk-System/1.0"
            }
        )

        with urlopen(
            request,
            timeout=20
        ) as response:

            html = response.read().decode(
                "utf-8",
                errors="ignore"
            )

        parser = _TableParser()

        parser.feed(html)

        season_names = [
            "DJF",
            "JFM",
            "FMA",
            "MAM",
            "AMJ",
            "MJJ",
            "JJA",
            "JAS",
            "ASO",
            "SON",
            "OND",
            "NDJ",
        ]

        parsed = []

        for row in parser.rows:

            if not row:
                continue

            first = row[0].strip()

            if not first.isdigit():
                continue

            year = int(first)

            if year < 1950 or year > 2100:
                continue

            values = row[1:]

            for index, value in enumerate(values):

                if index >= len(season_names):
                    break

                try:
                    oni = float(value)
                except (
                    TypeError,
                    ValueError
                ):
                    continue

                parsed.append({
                    "year": year,
                    "season": season_names[index],
                    "oni_value": oni,
                })

        if not parsed:
            raise ValueError(
                "NOAA ONI table could not be parsed."
            )

        _noaa_oni_cache["timestamp"] = now
        _noaa_oni_cache["rows"] = parsed

        return parsed

    except Exception as exc:

        print(
            f"[DRIS] NOAA ENSO fetch failed: {exc}"
        )

        return _noaa_oni_cache["rows"]


def _oni_phase(oni):

    if oni >= 0.5:
        return "El Niño"

    if oni <= -0.5:
        return "La Niña"

    return "ENSO Neutral"


def _get_recent_noaa_enso(limit=90):

    rows = _fetch_noaa_oni()

    if not rows:
        return []

    # Keep the most recent observations.
    rows = rows[-limit:]

    result = []

    for row in rows:

        oni = float(
            row["oni_value"]
        )

        result.append({

            "period": (
                f"{row['year']}-"
                f"{row['season']}"
            ),

            "year": row["year"],

            "season": row["season"],

            "oni_value": round(
                oni,
                2
            ),

            # Kept for compatibility with
            # your existing React component.
            "roni_value": None,

            "phase": _oni_phase(
                oni
            ),

            "source": (
                "NOAA CPC ONI "
                "(ERSSTv6)"
            ),

            "data_status": "live_noaa",

        })

    return result


# =========================================================
# Dataset helpers
# =========================================================

def load_base_data():

    if not DATA_FILE.exists():

        raise FileNotFoundError(
            f"Dataset not found: {DATA_FILE}"
        )

    return pd.read_csv(
        DATA_FILE
    )


def get_engine():

    df = load_base_data()

    return make_engine(
        df
    )


def clean_records(records):

    df = pd.DataFrame(
        records
    )

    if df.empty:
        return []

    df = df.astype(object).where(
        pd.notnull(df),
        None
    )

    return df.to_dict(
        orient="records"
    )


def get_region():

    return (
        request.args.get(
            "region"
        )
        or request.args.get(
            "region_id"
        )
        or ""
    ).strip()


def get_limit(
    default=90,
    maximum=365
):

    try:

        value = int(
            request.args.get(
                "limit",
                default
            )
        )

    except (
        TypeError,
        ValueError
    ):

        value = default

    return max(
        1,
        min(
            value,
            maximum
        )
    )


# =========================================================
# HEALTH
# =========================================================

@api.get("/health")
def health():

    return jsonify({

        "service":
            "El Niño Drought Risk API",

        "status":
            "ok",

        "data_mode":
            "live_weather",

        "weather_source":
            "Open-Meteo",

        "enso_source":
            "NOAA CPC ONI",

    })


# =========================================================
# SUMMARY
# =========================================================

@api.get("/summary")
def summary():

    try:

        engine = get_engine()

        rows = engine.recent(
            region=get_region(),
            days=30
        )

        df = pd.DataFrame(
            rows
        )

        if df.empty:

            return jsonify({
                "status":
                    "no_data",

                "regions":
                    0,

                "total_observations":
                    0
            })

        latest_date = df["date"].max()

        latest = df[
            df["date"] == latest_date
        ]

        drought_counts = (
            latest[
                "drought_risk"
            ]
            .value_counts()
            .to_dict()
        )

        enso = _get_recent_noaa_enso(
            limit=1
        )

        latest_enso = (
            enso[-1]
            if enso
            else None
        )

        water_counts = (
            latest[
                "water_stress"
            ]
            .value_counts()
            .to_dict()
        )

        return jsonify({

            "latest_date":
                latest_date,

            "regions":
                int(
                    df[
                        "region_id"
                    ].nunique()
                ),

            "total_observations":
                int(len(df)),

            "mean_rainfall_mm":
                round(
                    float(
                        df[
                            "rainfall_mm"
                        ].mean()
                    ),
                    2
                ),

            "mean_temperature_c":
                round(
                    float(
                        df[
                            "temperature_c"
                        ].mean()
                    ),
                    2
                ),

            "drought_risk":
                drought_counts,

            "enso_phases":
                (
                    {
                        latest_enso[
                            "phase"
                        ]: 1
                    }
                    if latest_enso
                    else {}
                ),

            "water_stress":
                water_counts,

            "data_status":
                "live",

            "weather_source":
                "Open-Meteo",

            "enso_source":
                "NOAA CPC ONI",
        })

    except Exception as exc:

        return jsonify({

            "status":
                "error",

            "message":
                str(exc)

        }), 500


# =========================================================
# REGIONS
# =========================================================

@api.get("/regions")
def regions():

    try:

        engine = get_engine()

        result = engine.regions()

        return jsonify(
            clean_records(result)
        )

    except Exception as exc:

        return jsonify({

            "status":
                "error",

            "message":
                str(exc)

        }), 500


# =========================================================
# CLIMATE
# =========================================================

@api.get("/climate")
def climate():

    try:

        engine = get_engine()

        rows = engine.recent(
            region=get_region(),
            days=get_limit(
                default=90,
                maximum=365
            )
        )

        return jsonify(
            clean_records(rows)
        )

    except Exception as exc:

        return jsonify({

            "status":
                "error",

            "message":
                str(exc)

        }), 500


# =========================================================
# FORECAST
# =========================================================

@api.get("/forecast")
def forecast():

    try:

        engine = get_engine()

        rows = engine.forecast(
            region=get_region(),
            days=get_limit(
                default=14,
                maximum=60
            )
        )

        return jsonify(
            clean_records(rows)
        )

    except Exception as exc:

        return jsonify({

            "status":
                "error",

            "message":
                str(exc)

        }), 500


# =========================================================
# DROUGHT
# =========================================================

@api.get("/drought")
def drought():

    try:

        engine = get_engine()

        rows = engine.recent(
            region=get_region(),
            days=get_limit(
                default=90,
                maximum=365
            )
        )

        drought_rows = []

        for row in rows:

            drought_rows.append({

                "date":
                    row["date"],

                "region_id":
                    row["region_id"],

                "region_name":
                    row["region_name"],

                "spi_3":
                    row["spi_3"],

                "rainfall_anomaly_mm":
                    row[
                        "rainfall_anomaly_mm"
                    ],

                "rainfall_anomaly_pct":
                    row[
                        "rainfall_anomaly_pct"
                    ],

                "temperature_c":
                    row[
                        "temperature_c"
                    ],

                "soil_moisture":
                    row[
                        "soil_moisture"
                    ],

                "drought_risk":
                    row[
                        "drought_risk"
                    ],

                "oni_value":
                    row[
                        "oni_value"
                    ],

                "oni_phase":
                    row[
                        "oni_phase"
                    ],

                "data_status":
                    row.get(
                        "data_status",
                        "live_weather"
                    ),

            })

        return jsonify(
            clean_records(
                drought_rows
            )
        )

    except Exception as exc:

        return jsonify({

            "status":
                "error",

            "message":
                str(exc)

        }), 500


# =========================================================
# WATER
# =========================================================

@api.get("/water")
def water():

    try:

        engine = get_engine()

        rows = engine.forecast(
            region=get_region(),
            days=get_limit(
                default=30,
                maximum=90
            )
        )

        for row in rows:

            predicted = (
                row.get(
                    "predicted_rainfall_mm"
                )
                or 0
            )

            normal = (
                row.get(
                    "normal_rainfall_mm"
                )
                or 0
            )

            deficit = max(
                normal - predicted,
                0
            )

            row[
                "forecast_rainfall_deficit_mm"
            ] = round(
                deficit,
                2
            )

            row[
                "water_deficit_pct"
            ] = round(

                (
                    deficit
                    / normal
                    * 100
                    if normal > 0
                    else 0
                ),

                2
            )

            row[
                "irrigation_requirement_proxy_mm"
            ] = round(
                deficit * 0.75,
                2
            )

        return jsonify(
            clean_records(rows)
        )

    except Exception as exc:

        return jsonify({

            "status":
                "error",

            "message":
                str(exc)

        }), 500


# =========================================================
# ENSO — REAL NOAA DATA
# =========================================================

@api.get("/enso")
def enso():

    try:

        limit = get_limit(
            default=90,
            maximum=120
        )

        rows = _get_recent_noaa_enso(
            limit=limit
        )

        if rows:

            return jsonify(
                rows
            )

        # If NOAA is temporarily unavailable,
        # retain the old engine as fallback.
        engine = get_engine()

        fallback = engine.recent(
            region=get_region(),
            days=90
        )

        result = {}

        for row in fallback:

            result[row["date"]] = {

                "period":
                    row["date"],

                "oni_value":
                    row["oni_value"],

                "roni_value":
                    row["oni_value"],

                "phase":
                    row["oni_phase"],

                "source":
                    "DRIS fallback simulation",

                "data_status":
                    "fallback_simulation",
            }

        return jsonify(
            list(
                result.values()
            )
        )

    except Exception as exc:

        return jsonify({

            "status":
                "error",

            "message":
                str(exc)

        }), 500


# =========================================================
# DASHBOARD
# =========================================================

@api.get("/dashboard")
def dashboard():

    try:

        engine = get_engine()

        rows = engine.recent(
            region=get_region(),
            days=get_limit(
                default=90,
                maximum=365
            )
        )

        return jsonify(
            clean_records(rows)
        )

    except Exception as exc:

        return jsonify({

            "status":
                "error",

            "message":
                str(exc)

        }), 500


# =========================================================
# API INFO
# =========================================================

@api.get("/api-info")
def api_info():

    return jsonify({

        "service":
            "El Niño Drought Risk API",

        "version":
            "live-climate-1",

        "data_mode":
            "live_weather_and_enso",

        "weather_source":
            "Open-Meteo",

        "enso_source":
            "NOAA CPC ONI ERSSTv6",

        "dataset":
            str(DATA_FILE),

        "description":
            (
                "DRIS climate-risk API using live "
                "weather forecasts/observations from "
                "Open-Meteo and ENSO information from "
                "NOAA CPC ONI, with the project dataset "
                "retained for regional baselines."
            ),

        "endpoints": [

            "/api/health",
            "/api/summary",
            "/api/regions",
            "/api/climate",
            "/api/forecast",
            "/api/drought",
            "/api/enso",
            "/api/water",
            "/api/dashboard",
            "/api/api-info"

        ]

    })
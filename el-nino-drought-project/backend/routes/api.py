from pathlib import Path

import pandas as pd
from flask import Blueprint, jsonify, request

from services.demo_data import make_engine


api = Blueprint("api", __name__)


# ---------------------------------------------------------
# Dataset
# ---------------------------------------------------------

BASE_DIR = Path(__file__).resolve().parents[2]

DATA_FILE = (
    BASE_DIR
    / "data"
    / "processed"
    / "dashboard"
    / "dashboard_dataset.csv"
)


def load_base_data():
    if not DATA_FILE.exists():
        raise FileNotFoundError(
            f"Dataset not found: {DATA_FILE}"
        )

    return pd.read_csv(DATA_FILE)


def get_engine():
    df = load_base_data()
    return make_engine(df)


def clean_records(records):
    df = pd.DataFrame(records)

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
        request.args.get("region")
        or request.args.get("region_id")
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
        "service": "El Niño Drought Risk API",
        "status": "ok",
        "data_mode": "prototype_simulation"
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

        df = pd.DataFrame(rows)

        if df.empty:
            return jsonify({
                "status": "no_data",
                "regions": 0,
                "total_observations": 0
            })

        latest_date = df["date"].max()

        latest = df[
            df["date"] == latest_date
        ]

        drought_counts = (
            latest["drought_risk"]
            .value_counts()
            .to_dict()
        )

        enso_counts = (
            latest["oni_phase"]
            .value_counts()
            .to_dict()
        )

        water_counts = (
            latest["water_stress"]
            .value_counts()
            .to_dict()
        )

        return jsonify({
            "latest_date": latest_date,

            "regions": int(
                df["region_id"]
                .nunique()
            ),

            "total_observations": int(
                len(df)
            ),

            "mean_rainfall_mm": round(
                float(
                    df["rainfall_mm"]
                    .mean()
                ),
                2
            ),

            "mean_temperature_c": round(
                float(
                    df["temperature_c"]
                    .mean()
                ),
                2
            ),

            "drought_risk": drought_counts,

            "enso_phases": enso_counts,

            "water_stress": water_counts,

            "data_status": "prototype_simulation",
            "source": "DRIS prototype simulation engine"
        })

    except Exception as exc:

        return jsonify({
            "status": "error",
            "message": str(exc)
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
            "status": "error",
            "message": str(exc)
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
            "status": "error",
            "message": str(exc)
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
            "status": "error",
            "message": str(exc)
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
                "date": row["date"],
                "region_id": row["region_id"],
                "region_name": row["region_name"],

                "spi_3": row["spi_3"],

                "rainfall_anomaly_mm": (
                    row["rainfall_anomaly_mm"]
                ),

                "rainfall_anomaly_pct": (
                    row["rainfall_anomaly_pct"]
                ),

                "temperature_c": (
                    row["temperature_c"]
                ),

                "soil_moisture": (
                    row["soil_moisture"]
                ),

                "drought_risk": (
                    row["drought_risk"]
                ),

                "oni_value": (
                    row["oni_value"]
                ),

                "oni_phase": (
                    row["oni_phase"]
                ),

                "data_status": (
                    "prototype_simulation"
                )
            })

        return jsonify(
            clean_records(drought_rows)
        )

    except Exception as exc:

        return jsonify({
            "status": "error",
            "message": str(exc)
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
                    deficit / normal * 100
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
            "status": "error",
            "message": str(exc)
        }), 500


# =========================================================
# ENSO
# =========================================================

@api.get("/enso")
def enso():

    try:
        engine = get_engine()

        rows = engine.recent(
            region=get_region(),
            days=90
        )

        if not rows:
            return jsonify([])

        # Deduplicate ENSO signal into a clean time series.
        result = {}

        for row in rows:

            result[row["date"]] = {
                "period": row["date"],
                "oni_value": row["oni_value"],
                "roni_value": row["oni_value"],
                "phase": row["oni_phase"],
                "source": "DRIS prototype simulation"
            }

        return jsonify(
            list(result.values())
        )

    except Exception as exc:

        return jsonify({
            "status": "error",
            "message": str(exc)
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
            "status": "error",
            "message": str(exc)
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
            "prototype-2",

        "data_mode":
            "prototype_simulation",

        "dataset":
            str(DATA_FILE),

        "description":
            (
                "Dynamic prototype climate-data engine "
                "derived from the project's regional baseline "
                "dataset. Official live ingestion is planned "
                "as the next integration phase."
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
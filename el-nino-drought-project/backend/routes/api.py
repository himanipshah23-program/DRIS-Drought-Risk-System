from flask import Blueprint, jsonify, request
from pathlib import Path
import pandas as pd

api = Blueprint("api", __name__)

BASE_DIR = Path(__file__).resolve().parents[2]
DATA_FILE = BASE_DIR / "data" / "processed" / "dashboard" / "dashboard_dataset.csv"


def load_data():
    return pd.read_csv(DATA_FILE)


def clean_records(df):
    df = df.copy()

    if "date" in df.columns:
        df["date"] = pd.to_datetime(
            df["date"], errors="coerce"
        ).dt.strftime("%Y-%m-%d")

    # Convert to object first so NaN values can become JSON null
    df = df.astype(object).where(pd.notnull(df), None)

    return df.to_dict(orient="records")

def filter_region(df):
    region = request.args.get("region", "").strip()

    if region:
        df = df[
            (df["region_id"] == region)
            | (df["region_name"] == region)
        ]

    return df


@api.get("/health")
def health():
    return jsonify({
        "service": "El Niño Drought Risk API",
        "status": "ok"
    })


@api.get("/summary")
def summary():
    df = load_data()

    latest_date = df["date"].max()
    latest = df[df["date"] == latest_date]

    drought_counts = (
        latest["drought_risk"]
        .value_counts()
        .to_dict()
        if "drought_risk" in latest.columns
        else {}
    )

    enso_counts = (
        latest["oni_phase"]
        .value_counts()
        .to_dict()
        if "oni_phase" in latest.columns
        else {}
    )

    water_counts = (
        latest["water_stress"]
        .value_counts()
        .to_dict()
        if "water_stress" in latest.columns
        else {}
    )

    return jsonify({
        "latest_date": latest_date,
        "regions": int(df["region_id"].nunique()),
        "total_observations": int(len(df)),
        "mean_rainfall_mm": round(float(df["rainfall_mm"].mean()), 2),
        "mean_temperature_c": round(float(df["temperature_c"].mean()), 2),
        "drought_risk": drought_counts,
        "enso_phases": enso_counts,
        "water_stress": water_counts
    })


@api.get("/regions")
def regions():
    df = load_data()

    cols = [
        "region_id",
        "region_name",
        "latitude",
        "longitude"
    ]

    cols = [c for c in cols if c in df.columns]

    result = (
        df[cols]
        .drop_duplicates("region_id")
        .sort_values("region_name")
    )

    return jsonify(clean_records(result))


@api.get("/climate")
def climate():
    df = filter_region(load_data())

    columns = [
        "date",
        "region_id",
        "region_name",
        "rainfall_mm",
        "temperature_c",
        "oni_value",
        "oni_phase",
        "rainfall_anomaly_mm",
        "rainfall_anomaly_pct",
        "spi_3",
        "drought_risk"
    ]

    # Only request columns that actually exist in the dataset.
    columns = [c for c in columns if c in df.columns]

    return jsonify(clean_records(df[columns]))


@api.get("/forecast")
def forecast():
    df = filter_region(load_data())

    columns = [
        "date",
        "region_id",
        "region_name",
        "rainfall_mm",
        "predicted_rainfall_mm",
        "normal_rainfall_mm",
        "oni_value",
        "oni_phase"
    ]

    columns = [c for c in columns if c in df.columns]

    result = df[df["predicted_rainfall_mm"].notna()]

    return jsonify(clean_records(result[columns]))


@api.get("/water")
def water():
    df = filter_region(load_data())

    columns = [
        "date",
        "region_id",
        "region_name",
        "rainfall_mm",
        "predicted_rainfall_mm",
        "normal_rainfall_mm",
        "forecast_rainfall_deficit_mm",
        "water_deficit_pct",
        "irrigation_requirement_proxy_mm",
        "water_stress"
    ]

    columns = [c for c in columns if c in df.columns]

    result = df[df["predicted_rainfall_mm"].notna()]

    return jsonify(clean_records(result[columns]))


@api.get("/dashboard")
def dashboard():
    df = filter_region(load_data())

    return jsonify(clean_records(df))


@api.get("/api-info")
def api_info():
    return jsonify({
        "service": "El Niño Drought Risk API",
        "dataset": str(DATA_FILE),
        "endpoints": [
            "/api/health",
            "/api/summary",
            "/api/regions",
            "/api/climate",
            "/api/forecast",
            "/api/water",
            "/api/dashboard"
        ]
    })
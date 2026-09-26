"""Data loading utilities for the PBL climate/ENSO pipeline.

Step 1 only: establish a reproducible ENSO ingestion path. No scientific
calculations or forecasts are performed here.
"""

from __future__ import annotations

from io import StringIO
from pathlib import Path
from typing import Final

import pandas as pd

NOAA_ONI_URL: Final[str] = "https://www.cpc.ncep.noaa.gov/data/indices/oni.ascii.txt"
RAW_DATA_DIR: Final[Path] = Path(__file__).resolve().parents[2] / "data" / "raw"
DEFAULT_ONI_PATH: Final[Path] = RAW_DATA_DIR / "noaa_oni.txt"

REQUIRED_ONI_COLUMNS: Final[set[str]] = {"YR", "SEAS", "TOTAL", "ANOM"}
REQUIRED_CLIMATE_COLUMNS: Final[set[str]] = {
    "date", "region_id", "region_name", "latitude", "longitude",
    "rainfall_mm", "temperature_c",
}


def _validate_oni_frame(df: pd.DataFrame) -> pd.DataFrame:
    """Validate and normalize a NOAA ONI table without changing observations."""
    missing = REQUIRED_ONI_COLUMNS - set(df.columns)
    if missing:
        raise ValueError(f"NOAA ONI data is missing required columns: {sorted(missing)}")

    out = df[["YR", "SEAS", "TOTAL", "ANOM"]].copy()
    out["YR"] = pd.to_numeric(out["YR"], errors="raise").astype(int)
    out["SEAS"] = out["SEAS"].astype(str).str.upper()
    out["TOTAL"] = pd.to_numeric(out["TOTAL"], errors="raise")
    out["ANOM"] = pd.to_numeric(out["ANOM"], errors="raise")

    allowed_seasons = {"DJF", "JFM", "FMA", "MAM", "AMJ", "MJJ", "JJA", "JAS", "ASO", "SON", "OND", "NDJ"}
    invalid = sorted(set(out["SEAS"]) - allowed_seasons)
    if invalid:
        raise ValueError(f"Unexpected ONI season labels: {invalid}")

    return out.reset_index(drop=True)


def parse_noaa_oni(text: str) -> pd.DataFrame:
    """Parse NOAA CPC's whitespace-delimited ONI text into a tidy DataFrame."""
    if not text.strip():
        raise ValueError("NOAA ONI response is empty.")

    df = pd.read_csv(StringIO(text), sep=r"\s+", engine="python")
    return _validate_oni_frame(df)


def load_enso_data(path: str | Path = DEFAULT_ONI_PATH) -> pd.DataFrame:
    """Load a previously downloaded NOAA ONI file from data/raw/."""
    path = Path(path)
    if not path.exists():
        raise FileNotFoundError(
            f"ONI dataset not found at {path}. Run scripts/download_enso.py first."
        )
    return _validate_oni_frame(
        pd.read_csv(path, sep=r"\s+", engine="python")
    )


def load_climate_data(path: str | Path) -> pd.DataFrame:
    """Load a future regional climate CSV after its schema is verified."""
    path = Path(path)
    if not path.exists():
        raise FileNotFoundError(f"Climate dataset not found: {path}")
    return pd.read_csv(path)


def classify_oni(anomaly: float) -> str:
    """Classify one ONI 3-month season using NOAA's ±0.5°C threshold.

    This is a classification helper only. Episode-level classification requires
    persistence across consecutive overlapping seasons and is intentionally not
    implemented in Step 1.
    """
    if anomaly >= 0.5:
        return "El Niño"
    if anomaly <= -0.5:
        return "La Niña"
    return "Neutral"


def load_monthly_climate_data(path: str | Path) -> pd.DataFrame:
    """Load and validate the normalized NASA POWER monthly climate table."""
    path = Path(path)
    if not path.exists():
        raise FileNotFoundError(f"Climate dataset not found: {path}")

    df = pd.read_csv(path)
    missing = REQUIRED_CLIMATE_COLUMNS - set(df.columns)
    if missing:
        raise ValueError(
            f"Climate data is missing required columns: {sorted(missing)}"
        )

    out = df[["date", "region_id", "region_name", "latitude", "longitude", "rainfall_mm", "temperature_c"]].copy()
    out["date"] = pd.to_datetime(out["date"], errors="raise")
    out["region_id"] = out["region_id"].astype(str)
    out["region_name"] = out["region_name"].astype(str)
    for column in ["latitude", "longitude", "rainfall_mm", "temperature_c"]:
        out[column] = pd.to_numeric(out[column], errors="coerce")

    if out["date"].dt.day.ne(1).any():
        raise ValueError("Climate dates must be normalized to the first day of each month.")
    if out["region_id"].duplicated().any():
        # Duplicates are allowed only across different dates.
        duplicate_keys = out.duplicated(["region_id", "date"])
        if duplicate_keys.any():
            raise ValueError("Duplicate region/date observations found.")

    return out.sort_values(["region_id", "date"]).reset_index(drop=True)

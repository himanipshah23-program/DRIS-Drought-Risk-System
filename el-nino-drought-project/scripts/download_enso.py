"""Download the NOAA CPC Oceanic Niño Index (ONI) source file.

Usage:
    python scripts/download_enso.py

The script stores the source file unchanged under data/raw/. The project does
not fabricate or transform observations during download.
"""

from __future__ import annotations

from pathlib import Path
import sys

import requests

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from ml.src.data_loader import DEFAULT_ONI_PATH, NOAA_ONI_URL  # noqa: E402


def main() -> None:
    DEFAULT_ONI_PATH.parent.mkdir(parents=True, exist_ok=True)
    response = requests.get(NOAA_ONI_URL, timeout=30)
    response.raise_for_status()
    DEFAULT_ONI_PATH.write_text(response.text, encoding="utf-8")
    print(f"Downloaded NOAA ONI source to: {DEFAULT_ONI_PATH}")
    print(f"Source: {NOAA_ONI_URL}")


if __name__ == "__main__":
    main()

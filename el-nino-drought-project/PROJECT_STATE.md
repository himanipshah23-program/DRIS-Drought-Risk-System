# Project State: El Niño-Based Drought Risk & Agricultural Water Requirement Prediction

**Academic PBL Project Capstone**  
**Title:** El Niño-Based Drought Risk and Agricultural Water Requirement Prediction using Time-Series Forecasting  
**Current Milestone:** **Step 5 — Regional Climate Data Ingestion Foundation**  
**Last Updated:** September 2026  
**Status:** **Frontend prototype complete • NOAA ONI ingestion implemented • NASA POWER climate ingestion implemented**

---

## 1. Project Goal

Build a full-stack academic decision-support prototype that connects:

**ENSO / El Niño → rainfall & temperature analysis → time-series forecasting → rainfall anomaly + SPI → drought risk → agricultural water requirement → irrigation requirement/deficit.**

The research comparison will eventually evaluate a weather-only baseline against an ENSO-enhanced approach using actual holdout metrics. No model accuracy is invented.

---

## 2. Current Implementation Status

| Area | Status | Notes |
|---|---|---|
| React/Vite frontend | COMPLETE | Existing six-page application is runnable. |
| Premium dashboard UI | COMPLETE | Existing design retained. |
| Reusable charts | COMPLETE | Rainfall, temperature, anomaly, drought, ENSO and water charts exist. |
| India map | COMPLETE | Existing Leaflet state map uses local GeoJSON. |
| Centralized mock data | COMPLETE | Explicitly labelled development/mock data. |
| Flask API scaffold | COMPLETE | Seven required endpoints exist. |
| ENSO raw-data ingestion | **STEP 4 COMPLETE** | NOAA CPC ONI downloader + parser added. |
| Regional rainfall data | **INGESTION READY** | NASA POWER `PRECTOTCORR_SUM`; downloader + normalization implemented. |
| Regional temperature data | **INGESTION READY** | NASA POWER `T2M`; downloader + normalization implemented. |
| Data merge/preprocessing | PENDING | Climate schema is now defined; ONI/weather alignment comes next. |
| Forecasting | PENDING | No ARIMA/LSTM/XGBoost model implemented yet. |
| SPI/drought | PENDING | No scientific SPI result is currently exposed. |
| Water requirement | PENDING | No real agronomic calculation implemented. |
| Model evaluation | PENDING | No fabricated metrics. |
| Production API integration | PENDING | Existing APIs remain placeholders until real services are built. |

---

## 3. Step 4 — ENSO Integration

### Source

NOAA Climate Prediction Center Oceanic Niño Index (ONI):

`https://www.cpc.ncep.noaa.gov/data/indices/oni.ascii.txt`

NOAA's CPC documentation describes ONI as a three-month running mean of ERSST sea-surface-temperature anomalies in the Niño 3.4 region. The official historical page currently covers 1950–present and describes ±0.5°C warm/cold thresholds. The most recent values can be revised.

### Code added

- `ml/src/data_loader.py`
  - `parse_noaa_oni()`
  - `load_enso_data()`
  - `load_climate_data()`
  - `classify_oni()`
  - schema validation
- `scripts/download_enso.py`
  - downloads the source unchanged
- `ml/requirements.txt`
  - pandas, numpy, scikit-learn, requests

### Raw file

Expected after local download:

```text
data/raw/noaa_oni.txt
```

The raw file is intentionally gitignored and should not be manually edited.

### Scientific constraint

The loader does not convert ONI's overlapping three-month seasons into monthly rainfall predictors yet. That alignment will be designed during the merged climate-data preprocessing step to avoid accidental temporal leakage.

---

## 4. Existing API Contracts

The existing Flask endpoints remain available:

- `GET /api/health`
- `GET /api/enso`
- `GET /api/regions`
- `GET /api/forecast`
- `GET /api/drought`
- `GET /api/water-requirement`
- `GET /api/model-metrics`

They still return placeholder/pending scientific outputs until the real processing services are implemented.

---

## 5. Mock Data Policy

`frontend/src/data/mockData.js` remains for UI development only.

Mock values must never be presented as NOAA observations, IMD observations, trained-model predictions, SPI calculations, or agronomic prescriptions.

The eventual frontend/backend contract should allow mock data to be replaced by API data without redesigning the UI.

---

## 6. Step 5 — NASA POWER Climate Ingestion

The regional climate source and schema are now fixed.

Source:
`https://power.larc.nasa.gov/api/temporal/monthly/point`

Parameters:
- `PRECTOTCORR_SUM` — monthly corrected precipitation sum (mm)
- `T2M` — temperature at 2 m (°C)

The project uses six representative study locations matching the existing
dashboard regions. These are point/representative-location values, not
state-wide area averages.

### Download real climate data

From the project root:

```bash
pip install -r ml/requirements.txt
python scripts/download_climate.py
```

For a quick test:

```bash
python scripts/download_climate.py --start-year 2020 --end-year 2025
```

Raw JSON responses are saved under:

```text
data/raw/climate/
```

The normalized table is written to:

```text
data/processed/climate/monthly_climate.csv
```

No climate observations are bundled into the repository because they must be
retrieved from the source rather than fabricated.

### Next

After the climate download succeeds, the next implementation is **climate-data
validation + temporal alignment with NOAA ONI**. Forecasting, SPI, and water
requirement calculations remain blocked until that merged schema is validated.

---

## 7. Explicitly Pending

- verified rainfall dataset
- verified temperature dataset
- common region/time schema
- preprocessing and feature engineering
- rainfall forecast model
- ENSO-enhanced model
- actual MAE/RMSE/MAPE evaluation
- SPI-3/SPI-6 methodology and calculation
- drought classification
- ET0 / Penman-Monteith implementation if sufficient inputs are available
- crop coefficients and crop calendar source
- irrigation requirement/deficit calculation
- real Flask analytics services
- frontend/backend integration
- deployment

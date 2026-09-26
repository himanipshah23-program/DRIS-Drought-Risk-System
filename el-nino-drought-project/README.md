# El Niño-Based Drought Risk and Agricultural Water Requirement Prediction using Time-Series Forecasting

Academic full-stack PBL capstone for an explainable climate-intelligence decision-support prototype.

## Current status

**Frontend prototype complete. ENSO ingestion complete. NASA POWER regional climate ingestion foundation complete.**

The application currently contains:

- React + Vite frontend
- Flask backend scaffold
- reusable Recharts visualizations
- Leaflet India state map
- centralized mock-data layer
- NOAA CPC ONI ingestion utility

ML models and scientific drought/water calculations are intentionally not implemented yet.

## System workflow

```text
ENSO / El Niño
      +
Historical Rainfall
      +
Historical Temperature
      ↓
Data Preprocessing
      ↓
Time-Series Forecasting
      ↓
Rainfall / Temperature Forecast
      ↓
Rainfall Anomaly + SPI
      ↓
Drought Risk Assessment
      ↓
Agricultural Water Requirement
      ↓
Irrigation Requirement / Deficit
      ↓
Interactive Dashboard
```

## Data sources

### NOAA CPC ONI — Step 1 real-data source

Source:
`https://www.cpc.ncep.noaa.gov/data/indices/oni.ascii.txt`

Download it locally from the project root:

```bash
pip install -r ml/requirements.txt
python scripts/download_enso.py
```

The source is stored unchanged under `data/raw/noaa_oni.txt`.

### NASA POWER climate data — Step 2

Source:
`https://power.larc.nasa.gov/api/temporal/monthly/point`

Parameters:
- `PRECTOTCORR_SUM` — monthly corrected precipitation sum (mm)
- `T2M` — temperature at 2 m (°C)

Download and normalize the six configured study locations:

```bash
pip install -r ml/requirements.txt
python scripts/download_climate.py
```

For a quick test:

```bash
python scripts/download_climate.py --start-year 2020 --end-year 2025
```

Raw API responses are preserved under `data/raw/climate/`.
The normalized table is written to `data/processed/climate/monthly_climate.csv`.

The configured locations are representative points aligned with the existing
dashboard regions; they are not state-wide area averages.


## Run the existing application

### Backend

```bash
cd backend
python -m venv venv
# Windows PowerShell
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python test_api.py
python app.py
```

Backend default: `http://127.0.0.1:5001`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend: `http://localhost:5173`

## Project structure

```text
el-nino-drought-project/
├── frontend/
├── backend/
├── ml/
├── scripts/
├── data/
│   ├── raw/
│   └── processed/
├── models/
├── PROJECT_STATE.md
├── README.md
└── .gitignore
```

## Scientific integrity rules

- Never fabricate model metrics.
- Never present mock UI data as observed climate data.
- Preserve raw source files unchanged.
- Document data provenance and assumptions.
- Avoid temporal leakage when creating ENSO/weather predictors.
- Do not present academic model outputs as operational irrigation prescriptions.

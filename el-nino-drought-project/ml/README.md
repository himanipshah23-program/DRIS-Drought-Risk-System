# Machine Learning Subsystem

This module contains time-series forecasting algorithms, feature engineering pipelines, and drought risk predictive models for the PBL project:
**El Niño-Based Drought Risk and Agricultural Water Requirement Prediction using Time-Series Forecasting**.

### Planned Submodules (`ml/src/`)
- `data_loader.py`: Ingestion pipelines for NOAA ENSO indices, CHIRPS precipitation, and ERA5 weather grids.
- `preprocessing.py`: Imputation, anomaly filtering, seasonal decomposition, and standardization.
- `features.py`: Lagged features (ONI t-k), rolling precipitation indices, temperature anomalies, and SPEI derivations.
- `models.py`: Model architecture declarations (ARIMA/SARIMAX, LSTM/GRU, Gradient Boosters).
- `evaluate.py`: Cross-validation with walk-forward temporal splits and academic scoring metrics (RMSE, MAE, R², F1).

### Current Status
> **Pending Implementation**: In accordance with Project Step 1, ML models and training pipelines are intentionally uninstantiated and will be introduced in subsequent milestones.

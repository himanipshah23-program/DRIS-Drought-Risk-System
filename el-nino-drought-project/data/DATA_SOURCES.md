# Data Sources & Provenance

## NOAA CPC Oceanic Niño Index (ONI)

- Provider: NOAA Climate Prediction Center
- Source: https://www.cpc.ncep.noaa.gov/data/indices/oni.ascii.txt
- Role: ENSO predictor
- Raw storage: `data/raw/noaa_oni.txt`

## NASA POWER

- Provider: NASA Prediction Of Worldwide Energy Resources (POWER)
- API: https://power.larc.nasa.gov/api/temporal/monthly/point
- Role: monthly regional meteorological inputs
- Parameters:
  - `PRECTOTCORR_SUM`: corrected precipitation sum, millimeters
  - `T2M`: temperature at 2 meters, degrees Celsius
- Raw storage: `data/raw/climate/*.json`
- Normalized derivative: `data/processed/climate/monthly_climate.csv`

NASA POWER describes its data as free, analysis-ready solar and meteorological
data and provides API access for custom data requests. Source attribution and
any applicable NASA POWER terms should be retained in project documentation.

## Geography assumption

The first climate implementation uses six representative points matching the
existing dashboard regions. These values must not be described as official
state-average observations. A future spatial-aggregation phase can replace
these point estimates if the PBL scope requires state-wide gridded averages.

## Scientific integrity

Raw source responses are preserved unchanged. Normalization does not invent
missing observations. No forecasting, SPI, drought category, or irrigation
recommendation is generated from this step alone.

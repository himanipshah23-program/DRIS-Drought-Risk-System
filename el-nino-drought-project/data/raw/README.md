# Raw Data

This directory stores **unchanged source datasets** used by the project.

## Step 1 source: NOAA CPC ONI

The first real-data integration uses the NOAA Climate Prediction Center Oceanic Niño Index (ONI) source:

`https://www.cpc.ncep.noaa.gov/data/indices/oni.ascii.txt`

NOAA describes ONI as a three-month running mean of ERSST sea-surface-temperature anomalies in the Niño 3.4 region. The current CPC historical page covers 1950–present and explains the ±0.5°C warm/cold threshold. The project stores the downloaded source unchanged and performs parsing separately.

### Download locally

From the project root:

```bash
pip install -r ml/requirements.txt
python scripts/download_enso.py
```

This creates:

```text
data/raw/noaa_oni.txt
```

Do not edit the downloaded source manually.

## Important

- This is an empirical NOAA source, unlike the earlier frontend mock data.
- Do not mix raw observations with synthetic UI mock values.
- Do not use ONI values as monthly rainfall observations.
- Episode-level El Niño/La Niña classification requires persistence across overlapping seasons; the loader only parses and validates the observations at this stage.

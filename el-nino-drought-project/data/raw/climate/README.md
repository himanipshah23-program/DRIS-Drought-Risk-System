# Raw climate data

## Source

NASA Prediction Of Worldwide Energy Resources (POWER) monthly API:

`https://power.larc.nasa.gov/api/temporal/monthly/point`

Parameters used:
- `PRECTOTCORR_SUM` — corrected precipitation sum, mm
- `T2M` — temperature at 2 m, °C

The downloader stores each API response unchanged as JSON in this directory.

## Geography

The project currently uses six representative study locations aligned with the
existing dashboard regions. Their coordinates are documented in
`data/climate_regions.json`.

**Important:** these are point/representative-location values, not
area-weighted state averages. The project must describe them that way unless
a later phase replaces them with gridded regional aggregation.

## Time period

Default: 1981–2025, monthly.

The downloader can be narrowed for testing:

```bash
python scripts/download_climate.py --start-year 2020 --end-year 2025
```

Do not manually edit downloaded JSON files.

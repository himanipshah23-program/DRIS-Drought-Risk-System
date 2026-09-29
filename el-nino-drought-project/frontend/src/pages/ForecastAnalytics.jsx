import React, { useEffect, useMemo, useState } from 'react';

import {
  CloudRain,
  Thermometer,
  AlertTriangle,
  Droplets,
  Activity,
  RefreshCw,
} from 'lucide-react';

import RegionSelector from '../components/RegionSelector';
import PeriodSelector from '../components/PeriodSelector';

import RainfallForecastChart from '../charts/RainfallForecastChart';
import TemperatureTrendChart from '../charts/TemperatureTrendChart';
import RainfallAnomalyChart from '../charts/RainfallAnomalyChart';

import {
  getRegions,
  getForecast,
  getClimate,
} from '../services/api';


/* =========================================================
   RAIN PARTICLES
========================================================= */

const rainDrops = Array.from(
  { length: 35 },
  (_, index) => ({
    id: index,
    left: `${(index * 29) % 100}%`,
    delay: `${(index % 10) * 0.25}s`,
    duration: `${0.9 + (index % 4) * 0.2}s`,
  })
);


function RainAtmosphere() {
  return (
    <div className="forecast-atmosphere" aria-hidden="true">

      <div className="forecast-glow forecast-glow-one" />

      <div className="forecast-glow forecast-glow-two" />

      <div className="forecast-rain">
        {rainDrops.map((drop) => (
          <span
            key={drop.id}
            className="forecast-drop"
            style={{
              left: drop.left,
              animationDelay: drop.delay,
              animationDuration: drop.duration,
            }}
          />
        ))}
      </div>

    </div>
  );
}


/* =========================================================
   KPI CARD
========================================================= */

function ForecastCard({
  icon: Icon,
  label,
  value,
  detail,
  type,
}) {
  return (
    <div className={`simple-forecast-card ${type}`}>

      <div className="simple-forecast-icon">
        <Icon size={20} />
      </div>

      <div>
        <span>{label}</span>

        <strong>{value}</strong>

        <small>{detail}</small>
      </div>

    </div>
  );
}


/* =========================================================
   HELPERS
========================================================= */

function numberOrNull(value) {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  const number = Number(value);

  return Number.isFinite(number) ? number : null;
}


function formatDate(dateString) {
  if (!dateString) return '';

  const date = new Date(`${dateString}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return dateString;
  }

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
  });
}


function average(values) {
  const valid = values.filter(
    (value) => Number.isFinite(value)
  );

  if (!valid.length) return null;

  return (
    valid.reduce((sum, value) => sum + value, 0) /
    valid.length
  );
}


/* =========================================================
   MAIN PAGE
========================================================= */

export default function ForecastAnalytics() {

  const [selectedRegionId, setSelectedRegionId] =
    useState('maharashtra');

  const [selectedHorizon, setSelectedHorizon] =
    useState('6m');

  const [regions, setRegions] = useState([]);

  const [forecast, setForecast] = useState([]);

  const [climate, setClimate] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState('');


  /* =======================================================
     LOAD REGIONS
  ======================================================= */

  useEffect(() => {

    async function loadRegions() {

      try {

        const data = await getRegions();

        const regionList = Array.isArray(data)
          ? data
          : [];

        setRegions(regionList);

        if (
          regionList.length &&
          !regionList.some(
            (item) =>
              item.region_id === selectedRegionId
          )
        ) {
          setSelectedRegionId(
            regionList[0].region_id
          );
        }

      } catch (err) {

        console.error(err);

        setError(
          err.message ||
          'Unable to load regional data.'
        );

      }

    }

    loadRegions();

  }, [selectedRegionId]);


  /* =======================================================
     LOAD LIVE FORECAST + RECENT CLIMATE
  ======================================================= */

  useEffect(() => {

    if (!selectedRegionId) return;

    async function loadForecastData() {

      try {

        setLoading(true);
        setError('');

        const [
          forecastData,
          climateData,
        ] = await Promise.all([
          getForecast(selectedRegionId),
          getClimate(selectedRegionId),
        ]);

        setForecast(
          Array.isArray(forecastData)
            ? forecastData
            : []
        );

        setClimate(
          Array.isArray(climateData)
            ? climateData
            : []
        );

      } catch (err) {

        console.error(err);

        setError(
          err.message ||
          'Unable to load forecast analytics.'
        );

        setForecast([]);
        setClimate([]);

      } finally {

        setLoading(false);

      }

    }

    loadForecastData();

  }, [selectedRegionId]);


  /* =======================================================
     SELECTED REGION
  ======================================================= */

  const region = useMemo(() => {

    return (
      regions.find(
        (item) =>
          item.region_id === selectedRegionId
      ) || {
        region_id: selectedRegionId,
        region_name: 'Selected Region',
      }
    );

  }, [regions, selectedRegionId]);


  const regionName =
    region.region_name ||
    region.name ||
    'Selected Region';


  /* =======================================================
     LIVE FORECAST SERIES
  ======================================================= */

  const forecastSeries = useMemo(() => {

    return forecast.map((row) => ({

      date: formatDate(row.date),

      rawDate: row.date,

      forecast:
        numberOrNull(
          row.predicted_rainfall_mm
        ) ?? 0,

      normal:
        numberOrNull(
          row.normal_rainfall_mm
        ) ?? 0,

      historical: null,

    }));

  }, [forecast]);


  /* =======================================================
     RECENT OBSERVED SERIES
  ======================================================= */

  const historicalSeries = useMemo(() => {

    const recent = climate.slice(-30);

    return recent.map((row) => ({

      date: formatDate(row.date),

      rawDate: row.date,

      historical:
        numberOrNull(row.rainfall_mm) ?? 0,

      normal:
        numberOrNull(
          row.normal_rainfall_mm
        ) ?? 0,

      forecast: null,

    }));

  }, [climate]);


  /* =======================================================
     MAIN RAINFALL CHART
  ======================================================= */

  const rainfallData = useMemo(() => {

    if (
      selectedHorizon ===
      'historical_baseline'
    ) {
      return historicalSeries;
    }

    if (
      selectedHorizon ===
      'climatic_30yr'
    ) {
      return forecastSeries.map((item) => ({
        ...item,
        forecast: null,
        historical: null,
      }));
    }

    return [
      ...historicalSeries,
      ...forecastSeries,
    ];

  }, [
    historicalSeries,
    forecastSeries,
    selectedHorizon,
  ]);


  /* =======================================================
     TEMPERATURE SERIES
  ======================================================= */

  const temperatureData = useMemo(() => {

    const recentTemperature =
      climate.slice(-30).map((row) => ({
        date: formatDate(row.date),

        rawDate: row.date,

        historical:
          numberOrNull(
            row.temperature_c
          ) ?? 0,

        forecast: null,

        normal: null,
      }));


    const forecastTemperature =
      forecast.map((row) => ({
        date: formatDate(row.date),

        rawDate: row.date,

        historical: null,

        forecast:
          numberOrNull(
            row.temperature_c
          ) ?? 0,

        normal: null,
      }));


    if (
      selectedHorizon ===
      'historical_baseline'
    ) {
      return recentTemperature;
    }


    if (
      selectedHorizon ===
      'climatic_30yr'
    ) {
      return [];
    }


    return [
      ...recentTemperature,
      ...forecastTemperature,
    ];

  }, [
    climate,
    forecast,
    selectedHorizon,
  ]);


  /* =======================================================
     RAINFALL ANOMALY
  ======================================================= */

  const anomalyData = useMemo(() => {

    if (
      selectedHorizon ===
      'climatic_30yr'
    ) {
      return [];
    }


    const observed = climate
      .slice(-30)
      .map((row) => ({
        date: formatDate(row.date),

        rawDate: row.date,

        anomaly:
          numberOrNull(
            row.rainfall_anomaly_pct
          ) ?? 0,
      }));


    const projected = forecast.map((row) => ({
      date: formatDate(row.date),

      rawDate: row.date,

      anomaly:
        numberOrNull(
          row.rainfall_anomaly_pct
        ) ?? 0,
    }));


    if (
      selectedHorizon ===
      'historical_baseline'
    ) {
      return observed;
    }


    return [
      ...observed,
      ...projected,
    ];

  }, [
    climate,
    forecast,
    selectedHorizon,
  ]);


  /* =======================================================
     KPI VALUES
  ======================================================= */

  const forecastRainfall = useMemo(() => {

    return average(
      forecast.map((row) =>
        numberOrNull(
          row.predicted_rainfall_mm
        )
      )
    );

  }, [forecast]);


  const normalRainfall = useMemo(() => {

    return average(
      forecast.map((row) =>
        numberOrNull(
          row.normal_rainfall_mm
        )
      )
    );

  }, [forecast]);


  const rainfallAnomaly = useMemo(() => {

    return average(
      forecast.map((row) =>
        numberOrNull(
          row.rainfall_anomaly_pct
        )
      )
    );

  }, [forecast]);


  const rainfallAnomalyMm = useMemo(() => {

    return average(
      forecast.map((row) =>
        numberOrNull(
          row.rainfall_anomaly_mm
        )
      )
    );

  }, [forecast]);


  const meanTemperature = useMemo(() => {

    return average(
      forecast.map((row) =>
        numberOrNull(
          row.temperature_c
        )
      )
    );

  }, [forecast]);


  const recentMeanTemperature = useMemo(() => {

    return average(
      climate
        .slice(-30)
        .map((row) =>
          numberOrNull(
            row.temperature_c
          )
        )
    );

  }, [climate]);


  const temperatureAnomaly = useMemo(() => {

    if (
      meanTemperature === null ||
      recentMeanTemperature === null
    ) {
      return null;
    }

    return (
      meanTemperature -
      recentMeanTemperature
    );

  }, [
    meanTemperature,
    recentMeanTemperature,
  ]);


  const meanSpi = useMemo(() => {

    return average(
      forecast.map((row) =>
        numberOrNull(row.spi_3)
      )
    );

  }, [forecast]);


  const latestRisk = useMemo(() => {

    if (!forecast.length) {
      return 'Unavailable';
    }

    return (
      forecast[forecast.length - 1]
        ?.drought_risk ||
      'Unavailable'
    );

  }, [forecast]);


  /* =======================================================
     DATA STATUS
  ======================================================= */

  const dataStatus = useMemo(() => {

    const liveRow =
      forecast.find(
        (row) =>
          row.data_status ===
          'live_forecast'
      );

    if (liveRow) {
      return {
        label: 'LIVE WEATHER DATA',
        detail: 'Open-Meteo forecast',
        live: true,
      };
    }

    const fallbackRow =
      forecast.find(
        (row) =>
          row.data_status ===
          'fallback_simulation'
      );

    if (fallbackRow) {
      return {
        label: 'FALLBACK DATA',
        detail: 'Live weather unavailable',
        live: false,
      };
    }

    return {
      label: 'DATA UNAVAILABLE',
      detail: 'No forecast records',
      live: false,
    };

  }, [forecast]);


  /* =======================================================
     PERIOD LABEL
  ======================================================= */

  const periodLabel =
    selectedHorizon ===
    '6m'
      ? 'Available live forecast'
      : selectedHorizon ===
        'historical_baseline'
        ? 'Recent observed conditions'
        : 'Regional baseline reference';


  /* =======================================================
     LOADING STATE
  ======================================================= */

  if (loading && !forecast.length) {

    return (
      <div className="simple-forecast-page">

        <RainAtmosphere />

        <div className="simple-forecast-content">

          <div className="forecast-loading-state">

            <RefreshCw
              size={28}
              className="forecast-loading-icon"
            />

            <div>
              <span>
                FORECAST ANALYTICS
              </span>

              <h2>
                Loading live climate forecast
              </h2>

              <p>
                Reading regional weather and
                rainfall conditions...
              </p>
            </div>

          </div>

        </div>

      </div>
    );
  }


  /* =======================================================
     ERROR STATE
  ======================================================= */

  if (error && !forecast.length) {

    return (
      <div className="simple-forecast-page">

        <RainAtmosphere />

        <div className="simple-forecast-content">

          <div className="forecast-error-state">

            <AlertTriangle size={30} />

            <div>

              <span>
                FORECAST DATA
              </span>

              <h2>
                Unable to load forecast analytics
              </h2>

              <p>
                {error}
              </p>

              <button
                type="button"
                onClick={() =>
                  window.location.reload()
                }
              >
                Try again
              </button>

            </div>

          </div>

        </div>

      </div>
    );
  }


  /* =======================================================
     PAGE
  ======================================================= */

  return (
    <div className="simple-forecast-page">

      <RainAtmosphere />


      <div className="simple-forecast-content">


        {/* =================================================
            HEADER
        ================================================= */}

        <header className="simple-forecast-header">

          <div>

            <div className="forecast-eyebrow">

              <Activity size={14} />

              FORECAST ANALYTICS

            </div>


            <h1>

              Climate Forecast

              <span>
                Rainfall & temperature outlook
              </span>

            </h1>


            <p>
              {regionName}
            </p>

          </div>


          <div className="forecast-header-state">

            <span
              className={
                dataStatus.live
                  ? 'forecast-live-dot'
                  : 'forecast-fallback-dot'
              }
            />

            <div>

              <strong>
                {dataStatus.label}
              </strong>

              <small>
                {dataStatus.detail}
              </small>

            </div>

          </div>

        </header>


        {/* =================================================
            CONTROLS
        ================================================= */}

        <section className="simple-forecast-controls">

          <div className="forecast-control-item">

            <span>
              REGION
            </span>

            <RegionSelector
              selectedRegionId={
                selectedRegionId
              }
              onSelectRegion={
                setSelectedRegionId
              }
            />

          </div>


          <div className="forecast-control-item">

            <span>
              PERIOD
            </span>

            <PeriodSelector
              selectedPeriodId={
                selectedHorizon
              }
              onSelectPeriod={
                setSelectedHorizon
              }
            />

          </div>

        </section>


        {/* =================================================
            KEY INDICATORS
        ================================================= */}

        <section className="simple-forecast-metrics">

          <ForecastCard
            icon={CloudRain}
            label="FORECAST RAINFALL"
            value={
              forecastRainfall === null
                ? '—'
                : `${forecastRainfall.toFixed(1)} mm`
            }
            detail={
              normalRainfall === null
                ? 'Live forecast period'
                : `Regional baseline ${normalRainfall.toFixed(1)} mm`
            }
            type="rain"
          />


          <ForecastCard
            icon={Droplets}
            label="RAINFALL ANOMALY"
            value={
              rainfallAnomaly === null
                ? '—'
                : `${rainfallAnomaly >= 0 ? '+' : ''}${rainfallAnomaly.toFixed(1)}%`
            }
            detail={
              rainfallAnomalyMm === null
                ? 'Forecast departure'
                : `${rainfallAnomalyMm >= 0 ? '+' : ''}${rainfallAnomalyMm.toFixed(1)} mm from baseline`
            }
            type="water"
          />


          <ForecastCard
            icon={Thermometer}
            label="TEMPERATURE"
            value={
              temperatureAnomaly === null
                ? '—'
                : `${temperatureAnomaly >= 0 ? '+' : ''}${temperatureAnomaly.toFixed(1)}°C`
            }
            detail={
              meanTemperature === null
                ? 'Forecast temperature'
                : `Mean ${meanTemperature.toFixed(1)}°C`
            }
            type="heat"
          />


          <ForecastCard
            icon={AlertTriangle}
            label="DROUGHT INDEX"
            value={
              meanSpi === null
                ? '—'
                : meanSpi.toFixed(2)
            }
            detail={latestRisk}
            type="danger"
          />

        </section>


        {/* =================================================
            MAIN RAINFALL CHART
        ================================================= */}

        <section className="simple-chart-card main-forecast-chart">

          <div className="simple-chart-heading">

            <div>

              <span>
                RAINFALL OUTLOOK
              </span>

              <h2>
                Precipitation trajectory
              </h2>

              <p>
                {periodLabel}
              </p>

            </div>

            <CloudRain size={24} />

          </div>


          {selectedHorizon ===
          'climatic_30yr' ? (

            <div className="baseline-message">

              <div>
                <CloudRain size={28} />
              </div>

              <strong>
                Regional baseline reference
              </strong>

              <span>
                The current live API provides a
                regional rainfall baseline rather
                than a month-by-month 30-year
                climatology series.
              </span>

            </div>

          ) : rainfallData.length ? (

            <RainfallForecastChart
              data={rainfallData}
              title=""
              subtitle=""
              height={390}
            />

          ) : (

            <div className="baseline-message">

              <div>
                <CloudRain size={28} />
              </div>

              <strong>
                Forecast data unavailable
              </strong>

              <span>
                No rainfall observations or
                forecast records are currently
                available for this region.
              </span>

            </div>

          )}

        </section>


        {/* =================================================
            SECONDARY CHARTS
        ================================================= */}

        <section className="simple-chart-grid">


          {/* TEMPERATURE */}

          <div className="simple-chart-card">

            <div className="simple-chart-heading">

              <div>

                <span>
                  TEMPERATURE
                </span>

                <h2>
                  Thermal trend
                </h2>

              </div>

              <Thermometer size={22} />

            </div>


            {temperatureData.length ? (

              <TemperatureTrendChart
                data={temperatureData}
                title=""
                subtitle=""
                height={300}
              />

            ) : (

              <div className="baseline-message">

                <div>
                  <Thermometer size={28} />
                </div>

                <strong>
                  Temperature reference
                </strong>

                <span>
                  No temperature series is
                  available for this view.
                </span>

              </div>

            )}

          </div>


          {/* RAINFALL ANOMALY */}

          <div className="simple-chart-card">

            <div className="simple-chart-heading">

              <div>

                <span>
                  RAINFALL ANOMALY
                </span>

                <h2>
                  Moisture deviation
                </h2>

              </div>

              <Droplets size={22} />

            </div>


            {anomalyData.length ? (

              <RainfallAnomalyChart
                data={anomalyData}
                title=""
                subtitle=""
                height={300}
              />

            ) : (

              <div className="baseline-message">

                <div>
                  <Droplets size={28} />
                </div>

                <strong>
                  Baseline reference view
                </strong>

                <span>
                  Anomaly data is not applicable
                  to the regional baseline view.
                </span>

              </div>

            )}

          </div>


        </section>


      </div>

    </div>
  );
}
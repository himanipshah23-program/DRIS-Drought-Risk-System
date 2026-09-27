import React, { useMemo, useState } from 'react';

import {
  CloudRain,
  Thermometer,
  AlertTriangle,
  Droplets,
  Activity,
} from 'lucide-react';

import RegionSelector from '../components/RegionSelector';
import PeriodSelector from '../components/PeriodSelector';

import RainfallForecastChart from '../charts/RainfallForecastChart';
import TemperatureTrendChart from '../charts/TemperatureTrendChart';
import RainfallAnomalyChart from '../charts/RainfallAnomalyChart';

import {
  MOCK_REGIONS,
  getMonthlyRainfallSeries,
  getMonthlyTemperatureSeries,
  getRainfallAnomalySeries,
} from '../data/mockData';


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
   MAIN PAGE
========================================================= */

export default function ForecastAnalytics() {

  const [selectedRegionId, setSelectedRegionId] =
    useState('maharashtra');

  const [selectedHorizon, setSelectedHorizon] =
    useState('6m');


  const region =
    MOCK_REGIONS.find(
      (item) => item.id === selectedRegionId
    ) || MOCK_REGIONS[0];


  /*
   * Base project series
   */
  const rainfallSeries =
    getMonthlyRainfallSeries(selectedRegionId);

  const temperatureSeries =
    getMonthlyTemperatureSeries(selectedRegionId);

  const anomalySeries =
    getRainfallAnomalySeries(selectedRegionId);


  /*
   * IMPORTANT:
   * The selected period now actually changes
   * what is displayed.
   */
  const rainfallData = useMemo(() => {

    if (selectedHorizon === 'historical_baseline') {
      return rainfallSeries.filter(
        (item) => item.historical !== null
      );
    }

    if (selectedHorizon === 'climatic_30yr') {
      return rainfallSeries.map((item) => ({
        ...item,
        historical: null,
        forecast: null,
      }));
    }

    return rainfallSeries;

  }, [
    rainfallSeries,
    selectedHorizon,
  ]);


  const temperatureData = useMemo(() => {

    if (selectedHorizon === 'historical_baseline') {
      return temperatureSeries.filter(
        (item) => item.historical !== null
      );
    }

    if (selectedHorizon === 'climatic_30yr') {
      return temperatureSeries.map((item) => ({
        ...item,
        historical: null,
        forecast: null,
      }));
    }

    return temperatureSeries;

  }, [
    temperatureSeries,
    selectedHorizon,
  ]);


  const anomalyData = useMemo(() => {

    if (selectedHorizon === 'historical_baseline') {
      return anomalySeries.filter(
        (item) => !item.date.includes('(F)')
      );
    }

    if (selectedHorizon === 'climatic_30yr') {
      return [];
    }

    return anomalySeries;

  }, [
    anomalySeries,
    selectedHorizon,
  ]);


  const periodLabel =
    selectedHorizon === '6m'
      ? '6-Month Forecast'
      : selectedHorizon === 'historical_baseline'
        ? 'Historical 12-Month Cycle'
        : 'Climatological Baseline';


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
              {region.name}
            </p>

          </div>


          <div className="forecast-header-state">

            <span />

            <div>
              <strong>LIVE ANALYSIS</strong>

              <small>
                {periodLabel}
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
              selectedRegionId={selectedRegionId}
              onSelectRegion={setSelectedRegionId}
            />

          </div>


          <div className="forecast-control-item">

            <span>
              PERIOD
            </span>

            <PeriodSelector
              selectedPeriodId={selectedHorizon}
              onSelectPeriod={setSelectedHorizon}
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
            value={`${region.forecastRainfall} mm`}
            detail={`Baseline ${region.baselineRainfall} mm`}
            type="rain"
          />

          <ForecastCard
            icon={Droplets}
            label="RAINFALL ANOMALY"
            value={`${region.rainfallAnomaly}%`}
            detail={`${region.rainfallAnomalyMm} mm from normal`}
            type="water"
          />

          <ForecastCard
            icon={Thermometer}
            label="TEMPERATURE"
            value={`+${region.temperatureAnomaly}°C`}
            detail={`Mean ${region.meanTemperature}°C`}
            type="heat"
          />

          <ForecastCard
            icon={AlertTriangle}
            label="DROUGHT INDEX"
            value={region.spi.toFixed(2)}
            detail={region.droughtCategory}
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


          <RainfallForecastChart
            data={rainfallData}
            title=""
            subtitle=""
            height={390}
          />

        </section>


        {/* =================================================
            SECONDARY CHARTS
        ================================================= */}

        <section className="simple-chart-grid">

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


            <TemperatureTrendChart
              data={temperatureData}
              title=""
              subtitle=""
              height={300}
            />

          </div>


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


            {anomalyData.length > 0 ? (
              <RainfallAnomalyChart
                data={anomalyData}
                title=""
                subtitle=""
                height={300}
              />
            ) : (
              <div className="baseline-message">

                <div>
                  <CloudRain size={28} />
                </div>

                <strong>
                  Baseline reference view
                </strong>

                <span>
                  Anomaly data is not applicable to
                  the climatological baseline view.
                </span>

              </div>
            )}

          </div>

        </section>


        {/* =================================================
            SMALL INSIGHT
        ================================================= */}

        <section className="forecast-insight">

          <div className="forecast-insight-icon">
            <AlertTriangle size={21} />
          </div>

          <div>

            <span>
              CLIMATE SIGNAL
            </span>

            <p>
              {region.forecastRainfall < region.baselineRainfall
                ? `Forecast rainfall is ${Math.abs(region.rainfallAnomaly)}% below the regional baseline for ${region.name}.`
                : `Forecast rainfall is tracking near the regional baseline for ${region.name}.`
              }
            </p>

          </div>

        </section>

      </div>

    </div>
  );
}
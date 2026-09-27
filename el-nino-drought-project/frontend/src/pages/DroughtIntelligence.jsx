import React, { useEffect, useMemo, useState } from 'react';
import {
  getClimate,
  getForecast,
  getRegions,
} from '../services/api';

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';

import {
  AlertTriangle,
  ChevronDown,
  CloudRain,
  Droplets,
  Flame,
  Gauge,
  MapPin,
  Thermometer,
  TrendingDown,
  TrendingUp,
  Wind,
} from 'lucide-react';

const RISK_META = {
  'Extreme Risk': {
    label: 'EXTREME',
    color: '#ef4444',
    soft: 'rgba(239,68,68,0.14)',
  },
  'High Risk': {
    label: 'HIGH',
    color: '#fb7185',
    soft: 'rgba(251,113,133,0.13)',
  },
  'Moderate Risk': {
    label: 'MODERATE',
    color: '#f59e0b',
    soft: 'rgba(245,158,11,0.13)',
  },
  'Low Risk': {
    label: 'LOW',
    color: '#4ade80',
    soft: 'rgba(74,222,128,0.12)',
  },
};

function getRiskMeta(risk) {
  return (
    RISK_META[risk] || {
      label: 'UNKNOWN',
      color: '#94a3b8',
      soft: 'rgba(148,163,184,0.10)',
    }
  );
}

function formatNumber(value, digits = 1) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return '—';
  }

  return Number(value).toFixed(digits);
}

function getSpiDescription(spi) {
  if (spi === null || spi === undefined || Number.isNaN(Number(spi))) {
    return 'Insufficient data';
  }

  const value = Number(spi);

  if (value <= -2) return 'Exceptionally dry';
  if (value <= -1.5) return 'Severely dry';
  if (value <= -1) return 'Moderately dry';
  if (value < 1) return 'Near normal';
  if (value < 1.5) return 'Moderately wet';
  if (value < 2) return 'Very wet';

  return 'Exceptionally wet';
}

function getAnomalyDescription(anomaly) {
  if (
    anomaly === null ||
    anomaly === undefined ||
    Number.isNaN(Number(anomaly))
  ) {
    return 'No anomaly available';
  }

  const value = Number(anomaly);

  if (value <= -40) return 'Severe rainfall deficit';
  if (value <= -20) return 'Significant rainfall deficit';
  if (value < 0) return 'Below normal rainfall';
  if (value < 20) return 'Near normal rainfall';
  return 'Above normal rainfall';
}

function DroughtAtmosphere() {
  const particles = Array.from({ length: 26 });

  return (
    <div className="drought-atmosphere" aria-hidden="true">
      <div className="drought-sun" />

      <div className="drought-haze haze-one" />
      <div className="drought-haze haze-two" />

      <div className="drought-heat heat-one" />
      <div className="drought-heat heat-two" />

      {particles.map((_, index) => (
        <span
          key={index}
          className="drought-particle"
          style={{
            left: `${(index * 37) % 100}%`,
            top: `${(index * 19) % 100}%`,
            animationDelay: `${(index % 9) * 0.7}s`,
            animationDuration: `${5 + (index % 6)}s`,
          }}
        />
      ))}
    </div>
  );
}

function DroughtGauge({ value }) {
  const numeric =
    value === null || value === undefined || Number.isNaN(Number(value))
      ? null
      : Number(value);

  const bounded = numeric === null ? 0 : Math.max(-3, Math.min(3, numeric));

  const percentage = ((bounded + 3) / 6) * 100;

  return (
    <div className="drought-gauge">
      <div className="drought-gauge-track">
        <div
          className="drought-gauge-fill"
          style={{
            width: `${percentage}%`,
          }}
        />
          <div
            className="drought-gauge-marker"
            style={{
              left: `${percentage}%`,
            }}
          />
      </div>

      <div className="drought-gauge-labels">
        <span>Dry</span>
        <span>Normal</span>
        <span>Wet</span>
      </div>
    </div>
  );
}

export default function DroughtIntelligence() {
  const [regions, setRegions] = useState([]);
  const [selectedRegion, setSelectedRegion] = useState('');

  const [climate, setClimate] = useState([]);
  const [forecast, setForecast] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadRegions() {
      try {
        const data = await getRegions();

        setRegions(data);

        if (data.length > 0) {
          setSelectedRegion(data[0].region_id);
        }
      } catch (err) {
        setError(err.message || 'Unable to load regions.');
      }
    }

    loadRegions();
  }, []);

  useEffect(() => {
    if (!selectedRegion) return;

    async function loadData() {
      try {
        setLoading(true);
        setError('');

        const [climateData, forecastData] = await Promise.all([
          getClimate(selectedRegion),
          getForecast(selectedRegion),
        ]);

        setClimate(Array.isArray(climateData) ? climateData : []);
        setForecast(Array.isArray(forecastData) ? forecastData : []);
      } catch (err) {
        console.error(err);
        setError(err.message || 'Unable to load drought intelligence.');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [selectedRegion]);

  const selectedRegionName =
    regions.find((r) => r.region_id === selectedRegion)?.region_name ||
    'Selected Region';

  const latest = climate.length
    ? climate[climate.length - 1]
    : null;

  const riskMeta = getRiskMeta(latest?.drought_risk);

  const chartData = useMemo(() => {
    return climate
      .filter(
        (row) =>
          row.spi_3 !== null &&
          row.spi_3 !== undefined
      )
      .slice(-48)
      .map((row) => ({
        date: row.date?.slice(0, 7),
        spi: Number(row.spi_3),
        anomaly:
          row.rainfall_anomaly_pct === null ||
          row.rainfall_anomaly_pct === undefined
            ? null
            : Number(row.rainfall_anomaly_pct),
      }));
  }, [climate]);

  const rainfallTrend = useMemo(() => {
    const recent = climate
      .slice(-6)
      .map((row) => Number(row.rainfall_anomaly_pct))
      .filter((value) => !Number.isNaN(value));

    if (recent.length < 2) return null;

    const first = recent[0];
    const last = recent[recent.length - 1];

    return last - first;
  }, [climate]);

  const forecastSummary = useMemo(() => {
    if (!forecast.length) return null;

    const predicted = forecast.reduce(
      (sum, row) =>
        sum +
        (Number(row.predicted_rainfall_mm) || 0),
      0
    );

    const normal = forecast.reduce(
      (sum, row) =>
        sum +
        (Number(row.normal_rainfall_mm) || 0),
      0
    );

    const difference = predicted - normal;

    const percentage =
      normal !== 0
        ? (difference / normal) * 100
        : null;

    return {
      predicted,
      normal,
      difference,
      percentage,
    };
  }, [forecast]);

  const riskTrend = useMemo(() => {
    const recent = climate
      .slice(-6)
      .map((row) => Number(row.spi_3))
      .filter((value) => !Number.isNaN(value));

    if (recent.length < 2) return null;

    return recent[recent.length - 1] - recent[0];
  }, [climate]);

  if (loading && !climate.length) {
    return (
      <div className="drought-page">
        <DroughtAtmosphere />

        <div className="drought-loading">
          <div className="drought-loading-icon">
            <Flame size={28} />
          </div>

          <h2>Loading drought intelligence</h2>
          <p>
            Preparing regional rainfall, SPI and risk indicators…
          </p>
        </div>

        <DroughtPageStyles />
      </div>
    );
  }

  if (error) {
    return (
      <div className="drought-page">
        <DroughtAtmosphere />

        <div className="drought-error">
          <AlertTriangle size={30} />

          <h2>Unable to load drought intelligence</h2>

          <p>{error}</p>

          <button
            className="drought-retry"
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>

        <DroughtPageStyles />
      </div>
    );
  }

  const spi =
    latest?.spi_3 === null ||
    latest?.spi_3 === undefined
      ? null
      : Number(latest.spi_3);

  const anomaly =
    latest?.rainfall_anomaly_pct === null ||
    latest?.rainfall_anomaly_pct === undefined
      ? null
      : Number(latest.rainfall_anomaly_pct);

  const temperature =
    latest?.temperature_c === null ||
    latest?.temperature_c === undefined
      ? null
      : Number(latest.temperature_c);

  return (
    <div className="drought-page">
      <DroughtAtmosphere />

      <div className="drought-content">

        {/* HEADER */}
        <header className="drought-header">
          <div>
            <div className="drought-eyebrow">
              <span className="drought-live-dot" />
              DROUGHT INTELLIGENCE
            </div>

            <h1>
              Regional Drought
              <br />
              <span>Risk Monitor</span>
            </h1>

            <p>
              Monitor precipitation stress, drought severity
              and emerging dryness across the selected region.
            </p>
          </div>

          <div className="drought-region-control">
            <div className="drought-control-label">
              <MapPin size={14} />
              Monitoring region
            </div>

            <div className="drought-select-wrap">
              <select
                value={selectedRegion}
                onChange={(e) =>
                  setSelectedRegion(e.target.value)
                }
              >
                {regions.map((region) => (
                  <option
                    key={region.region_id}
                    value={region.region_id}
                  >
                    {region.region_name}
                  </option>
                ))}
              </select>

              <ChevronDown size={17} />
            </div>
          </div>
        </header>

        {/* HERO RISK PANEL */}
        <section className="drought-hero">

          <div className="drought-hero-main">
            <div className="drought-status-orbit">
              <div className="orbit-ring orbit-ring-one" />
              <div className="orbit-ring orbit-ring-two" />

              <div
                className="drought-status-core"
                style={{
                  '--risk-color': riskMeta.color,
                  '--risk-soft': riskMeta.soft,
                }}
              >
                <Flame size={30} />
                <span>RISK</span>
                <strong>{riskMeta.label}</strong>
              </div>
            </div>

            <div className="drought-hero-copy">
              <div className="drought-hero-label">
                CURRENT DROUGHT CONDITION
              </div>

              <h2>
                {latest?.drought_risk || 'No classification'}
              </h2>

              <p>
                {selectedRegionName} is currently being
                assessed using the latest available
                precipitation and SPI-3 indicators.
              </p>

              <div className="drought-date">
                <span>Latest assessment</span>
                <strong>{latest?.date || '—'}</strong>
              </div>
            </div>
          </div>

          <div className="drought-hero-side">
            <div className="hero-mini-label">
              SPI-3 CONDITION
            </div>

            <div className="hero-spi">
              {formatNumber(spi, 2)}
            </div>

            <div className="hero-spi-description">
              {getSpiDescription(spi)}
            </div>

            <DroughtGauge value={spi} />
          </div>
        </section>

        {/* PRIMARY INDICATORS */}
        <section className="drought-metrics">

          <div className="drought-metric">
            <div className="metric-icon metric-icon-orange">
              <Gauge size={20} />
            </div>

            <div>
              <span>SPI-3</span>

              <strong>
                {formatNumber(spi, 2)}
              </strong>

              <small>
                {getSpiDescription(spi)}
              </small>
            </div>
          </div>

          <div className="drought-metric">
            <div className="metric-icon metric-icon-red">
              <TrendingDown size={20} />
            </div>

            <div>
              <span>Rainfall anomaly</span>

              <strong>
                {anomaly === null
                  ? '—'
                  : `${formatNumber(anomaly, 1)}%`}
              </strong>

              <small>
                {getAnomalyDescription(anomaly)}
              </small>
            </div>
          </div>

          <div className="drought-metric">
            <div className="metric-icon metric-icon-amber">
              <Thermometer size={20} />
            </div>

            <div>
              <span>Temperature</span>

              <strong>
                {temperature === null
                  ? '—'
                  : `${formatNumber(temperature, 1)}°C`}
              </strong>

              <small>
                Latest observation
              </small>
            </div>
          </div>

          <div className="drought-metric">
            <div className="metric-icon metric-icon-blue">
              <CloudRain size={20} />
            </div>

            <div>
              <span>Forecast rainfall</span>

              <strong>
                {forecastSummary
                  ? `${forecastSummary.predicted.toFixed(0)} mm`
                  : '—'}
              </strong>

              <small>
                {forecastSummary?.percentage === null ||
                forecastSummary?.percentage === undefined
                  ? 'Forecast context'
                  : `${forecastSummary.percentage >= 0 ? '+' : ''}${forecastSummary.percentage.toFixed(0)}% vs normal`}
              </small>
            </div>
          </div>
        </section>

        {/* MAIN ANALYTICS */}
        <section className="drought-grid">

          <div className="drought-panel drought-chart-panel">

            <div className="panel-heading">
              <div>
                <span className="panel-kicker">
                  PRECIPITATION STRESS
                </span>

                <h3>Drought trajectory</h3>

                <p>
                  Recent SPI-3 movement for{' '}
                  {selectedRegionName}.
                </p>
              </div>

              <div
                className="panel-status"
                style={{
                  color: riskMeta.color,
                  background: riskMeta.soft,
                }}
              >
                <span />
                {riskMeta.label} RISK
              </div>
            </div>

            <div className="drought-chart">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid
                    stroke="rgba(148,163,184,0.10)"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="date"
                    tick={{
                      fill: '#718096',
                      fontSize: 11,
                    }}
                    axisLine={false}
                    tickLine={false}
                    minTickGap={35}
                  />

                  <YAxis
                    domain={[-3, 3]}
                    tick={{
                      fill: '#718096',
                      fontSize: 11,
                    }}
                    axisLine={false}
                    tickLine={false}
                    width={32}
                  />

                  <ReferenceLine
                    y={0}
                    stroke="rgba(148,163,184,0.35)"
                  />

                  <ReferenceLine
                    y={-1}
                    stroke="rgba(245,158,11,0.22)"
                    strokeDasharray="4 4"
                  />

                  <Tooltip
                    contentStyle={{
                      background: '#111827',
                      border:
                        '1px solid rgba(148,163,184,0.18)',
                      borderRadius: 12,
                      color: '#fff',
                    }}
                    labelStyle={{
                      color: '#94a3b8',
                    }}
                    formatter={(value) => [
                      Number(value).toFixed(2),
                      'SPI-3',
                    ]}
                  />

                  <Line
                    type="monotone"
                    dataKey="spi"
                    stroke="#f59e0b"
                    strokeWidth={3}
                    dot={false}
                    activeDot={{
                      r: 5,
                      strokeWidth: 0,
                    }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-footnote">
              <span>
                <i className="legend-line" />
                SPI-3
              </span>

              <span>
                <i className="legend-zero" />
                Normal reference
              </span>

              {riskTrend !== null && (
                <span
                  className={
                    riskTrend < 0
                      ? 'trend-negative'
                      : 'trend-positive'
                  }
                >
                  {riskTrend < 0 ? (
                    <TrendingDown size={14} />
                  ) : (
                    <TrendingUp size={14} />
                  )}

                  {riskTrend < 0
                    ? 'Dryness increasing'
                    : 'Conditions improving'}
                </span>
              )}
            </div>
          </div>

          {/* SIDE INSIGHT */}
          <div className="drought-panel drought-insight-panel">

            <div className="panel-heading">
              <div>
                <span className="panel-kicker">
                  CURRENT SIGNAL
                </span>

                <h3>What the indicators show</h3>
              </div>
            </div>

            <div className="insight-stack">

              <div className="insight-item">
                <div className="insight-icon">
                  <Droplets size={18} />
                </div>

                <div>
                  <strong>
                    Rainfall
                  </strong>

                  <p>
                    {getAnomalyDescription(anomaly)}
                    {anomaly !== null
                      ? ` (${formatNumber(anomaly, 1)}%)`
                      : '.'}
                  </p>
                </div>
              </div>

              <div className="insight-item">
                <div className="insight-icon">
                  <Gauge size={18} />
                </div>

                <div>
                  <strong>
                    Moisture signal
                  </strong>

                  <p>
                    SPI-3 indicates{' '}
                    {getSpiDescription(spi).toLowerCase()} conditions.
                  </p>
                </div>
              </div>

              <div className="insight-item">
                <div className="insight-icon">
                  <Wind size={18} />
                </div>

                <div>
                  <strong>
                    Risk direction
                  </strong>

                  <p>
                    {riskTrend === null
                      ? 'Trend requires more observations.'
                      : riskTrend < 0
                      ? 'The recent SPI trajectory is moving toward drier conditions.'
                      : 'The recent SPI trajectory is moving away from dry conditions.'}
                  </p>
                </div>
              </div>

              <div
                className="insight-callout"
                style={{
                  borderColor: riskMeta.color,
                  background: riskMeta.soft,
                }}
              >
                <AlertTriangle
                  size={18}
                  style={{ color: riskMeta.color }}
                />

                <div>
                  <strong>
                    Current assessment
                  </strong>

                  <p>
                    {latest?.drought_risk
                      ? `${latest.drought_risk} classification for ${selectedRegionName}.`
                      : 'No current drought classification is available.'}
                  </p>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* RAINFALL ANOMALY */}
        <section className="drought-panel drought-chart-panel wide-panel">

          <div className="panel-heading">
            <div>
              <span className="panel-kicker">
                RAINFALL DEPARTURE
              </span>

              <h3>Rainfall anomaly</h3>

              <p>
                Monthly rainfall departure from the regional
                normal.
              </p>
            </div>

            {rainfallTrend !== null && (
              <div
                className={
                  rainfallTrend < 0
                    ? 'anomaly-direction negative'
                    : 'anomaly-direction positive'
                }
              >
                {rainfallTrend < 0 ? (
                  <TrendingDown size={17} />
                ) : (
                  <TrendingUp size={17} />
                )}

                {rainfallTrend < 0
                  ? 'Recent deficit'
                  : 'Recent recovery'}
              </div>
            )}
          </div>

          <div className="drought-chart anomaly-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid
                  stroke="rgba(148,163,184,0.10)"
                  vertical={false}
                />

                <XAxis
                  dataKey="date"
                  tick={{
                    fill: '#718096',
                    fontSize: 11,
                  }}
                  axisLine={false}
                  tickLine={false}
                  minTickGap={35}
                />

                <YAxis
                  tick={{
                    fill: '#718096',
                    fontSize: 11,
                  }}
                  axisLine={false}
                  tickLine={false}
                  width={40}
                  tickFormatter={(value) => `${value}%`}
                />

                <ReferenceLine
                  y={0}
                  stroke="rgba(148,163,184,0.35)"
                />

                <Tooltip
                  contentStyle={{
                    background: '#111827',
                    border:
                      '1px solid rgba(148,163,184,0.18)',
                    borderRadius: 12,
                    color: '#fff',
                  }}
                  formatter={(value) => [
                    `${Number(value).toFixed(1)}%`,
                    'Rainfall anomaly',
                  ]}
                />

                <Bar
                  dataKey="anomaly"
                  fill="#fb7185"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={22}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* FORECAST CONTEXT */}
        {forecastSummary && (
          <section className="drought-forecast">

            <div className="forecast-icon">
              <CloudRain size={26} />
            </div>

            <div className="forecast-copy">
              <span>
                FORECAST CONTEXT
              </span>

              <h3>
                Expected precipitation
              </h3>

              <p>
                The available forecast provides additional
                context for how rainfall conditions may evolve.
              </p>
            </div>

            <div className="forecast-value">
              <small>Projected</small>

              <strong>
                {forecastSummary.predicted.toFixed(0)}
                <em>mm</em>
              </strong>
            </div>

            <div className="forecast-divider" />

            <div className="forecast-value">
              <small>Normal</small>

              <strong>
                {forecastSummary.normal.toFixed(0)}
                <em>mm</em>
              </strong>
            </div>

            <div
              className={
                forecastSummary.difference < 0
                  ? 'forecast-difference deficit'
                  : 'forecast-difference surplus'
              }
            >
              {forecastSummary.difference < 0
                ? 'Below normal'
                : 'Above normal'}

              <strong>
                {forecastSummary.difference >= 0
                  ? '+'
                  : ''}
                {forecastSummary.difference.toFixed(0)}
                mm
              </strong>
            </div>
          </section>
        )}

        {/* METHODOLOGY */}
        <section className="drought-methodology">
          <div>
            <span className="panel-kicker">
              INTERPRETATION
            </span>

            <h3>
              How this drought signal is interpreted
            </h3>
          </div>

          <p>
            Drought assessment combines SPI-3 and rainfall
            anomaly indicators. SPI-3 represents the standardized
            precipitation condition over a three-month window,
            while rainfall anomaly describes departure from the
            regional normal.
          </p>

          <div className="methodology-note">
            <AlertTriangle size={16} />

            <span>
              The displayed drought category is an analytical
              classification from the project's data pipeline,
              not an official government drought declaration.
            </span>
          </div>
        </section>

      </div>

      <DroughtPageStyles />
    </div>
  );
}

function DroughtPageStyles() {
  return (
    <style>{`
      .drought-page {
        position: relative;
        min-height: calc(100vh - 80px);
        overflow: hidden;
        background:
          radial-gradient(circle at 80% 8%, rgba(245,158,11,.13), transparent 26%),
          radial-gradient(circle at 12% 70%, rgba(239,68,68,.07), transparent 30%),
          linear-gradient(145deg, #090d14 0%, #11100d 52%, #0a0e13 100%);
        color: #e5e7eb;
      }

      .drought-content {
        position: relative;
        z-index: 2;
        max-width: 1500px;
        margin: 0 auto;
        padding: 42px 42px 70px;
      }

      .drought-atmosphere {
        position: absolute;
        inset: 0;
        pointer-events: none;
        overflow: hidden;
        z-index: 1;
      }

      .drought-sun {
        position: absolute;
        width: 420px;
        height: 420px;
        right: -130px;
        top: -180px;
        border-radius: 50%;
        background: radial-gradient(
          circle,
          rgba(245,158,11,.30) 0%,
          rgba(245,158,11,.10) 25%,
          transparent 68%
        );
        filter: blur(8px);
        animation: droughtSunPulse 6s ease-in-out infinite;
      }

      .drought-haze {
        position: absolute;
        width: 700px;
        height: 170px;
        border-radius: 50%;
        background: rgba(245,158,11,.045);
        filter: blur(35px);
        transform: rotate(-12deg);
      }

      .haze-one {
        top: 35%;
        left: -15%;
        animation: hazeMove 13s ease-in-out infinite;
      }

      .haze-two {
        top: 70%;
        right: -20%;
        animation: hazeMove 17s ease-in-out infinite reverse;
      }

      .drought-heat {
        position: absolute;
        width: 500px;
        height: 500px;
        border-radius: 50%;
        border: 1px solid rgba(245,158,11,.045);
        box-shadow:
          0 0 90px rgba(245,158,11,.035),
          inset 0 0 80px rgba(245,158,11,.025);
      }

      .heat-one {
        right: 10%;
        top: 15%;
        animation: heatPulse 8s ease-in-out infinite;
      }

      .heat-two {
        left: 12%;
        bottom: -260px;
        animation: heatPulse 11s ease-in-out infinite reverse;
      }

      .drought-particle {
        position: absolute;
        width: 3px;
        height: 3px;
        border-radius: 50%;
        background: rgba(245,158,11,.30);
        animation: particleFloat linear infinite;
      }

      .drought-header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 30px;
        margin-bottom: 30px;
      }

      .drought-eyebrow {
        display: flex;
        align-items: center;
        gap: 9px;
        color: #fbbf24;
        font-size: 12px;
        font-weight: 800;
        letter-spacing: .15em;
        margin-bottom: 12px;
      }

      .drought-live-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #f59e0b;
        box-shadow: 0 0 12px rgba(245,158,11,.8);
        animation: livePulse 1.8s ease-in-out infinite;
      }

      .drought-header h1 {
        margin: 0;
        font-size: clamp(34px, 4vw, 58px);
        line-height: .98;
        letter-spacing: -.04em;
        font-weight: 800;
        color: #f8fafc;
      }

      .drought-header h1 span {
        color: #f59e0b;
      }

      .drought-header p {
        max-width: 650px;
        margin: 18px 0 0;
        color: #9ca3af;
        font-size: 16px;
        line-height: 1.65;
      }

      .drought-region-control {
        min-width: 270px;
        padding-top: 8px;
      }

      .drought-control-label {
        display: flex;
        align-items: center;
        gap: 7px;
        color: #9ca3af;
        font-size: 12px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: .1em;
        margin-bottom: 9px;
      }

      .drought-select-wrap {
        position: relative;
      }

      .drought-select-wrap select {
        appearance: none;
        width: 100%;
        min-width: 270px;
        padding: 13px 42px 13px 15px;
        border-radius: 12px;
        border: 1px solid rgba(245,158,11,.18);
        background: rgba(17,24,39,.82);
        color: #f8fafc;
        font-size: 14px;
        outline: none;
        cursor: pointer;
      }

      .drought-select-wrap svg {
        position: absolute;
        right: 14px;
        top: 50%;
        transform: translateY(-50%);
        pointer-events: none;
        color: #f59e0b;
      }

      .drought-hero {
        display: grid;
        grid-template-columns: minmax(0, 1.55fr) minmax(260px, .75fr);
        gap: 0;
        min-height: 330px;
        overflow: hidden;
        border: 1px solid rgba(245,158,11,.14);
        border-radius: 24px;
        background:
          linear-gradient(120deg, rgba(245,158,11,.075), rgba(17,24,39,.72) 42%, rgba(9,13,20,.88));
        box-shadow:
          0 30px 90px rgba(0,0,0,.25),
          inset 0 1px rgba(255,255,255,.035);
      }

      .drought-hero-main {
        display: flex;
        align-items: center;
        gap: 48px;
        padding: 48px;
      }

      .drought-status-orbit {
        position: relative;
        width: 180px;
        height: 180px;
        flex: 0 0 180px;
      }

      .orbit-ring {
        position: absolute;
        inset: 0;
        border-radius: 50%;
        border: 1px solid rgba(245,158,11,.18);
      }

      .orbit-ring-one {
        animation: orbitSpin 14s linear infinite;
      }

      .orbit-ring-two {
        inset: 14px;
        border-style: dashed;
        border-color: rgba(239,68,68,.25);
        animation: orbitSpin 9s linear infinite reverse;
      }

      .drought-status-core {
        position: absolute;
        inset: 31px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-direction: column;
        gap: 4px;
        border-radius: 50%;
        color: var(--risk-color);
        background:
          radial-gradient(circle, var(--risk-soft), rgba(9,13,20,.96) 70%);
        border: 1px solid var(--risk-color);
        box-shadow:
          0 0 45px var(--risk-soft),
          inset 0 0 25px var(--risk-soft);
        animation: corePulse 3.5s ease-in-out infinite;
      }

      .drought-status-core span {
        font-size: 9px;
        font-weight: 800;
        letter-spacing: .18em;
        color: #9ca3af;
      }

      .drought-status-core strong {
        font-size: 16px;
        letter-spacing: .08em;
      }

      .drought-hero-copy {
        max-width: 650px;
      }

      .drought-hero-label,
      .hero-mini-label {
        color: #9ca3af;
        font-size: 11px;
        font-weight: 800;
        letter-spacing: .14em;
      }

      .drought-hero-copy h2 {
        margin: 10px 0 10px;
        color: #f8fafc;
        font-size: clamp(28px, 3vw, 44px);
        line-height: 1;
        letter-spacing: -.03em;
      }

      .drought-hero-copy p {
        color: #9ca3af;
        line-height: 1.6;
        font-size: 15px;
        margin: 0;
      }

      .drought-date {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-top: 25px;
        padding-top: 18px;
        border-top: 1px solid rgba(148,163,184,.10);
        color: #64748b;
        font-size: 12px;
      }

      .drought-date strong {
        color: #cbd5e1;
      }

      .drought-hero-side {
        display: flex;
        justify-content: center;
        flex-direction: column;
        padding: 42px;
        border-left: 1px solid rgba(148,163,184,.09);
        background: rgba(0,0,0,.12);
      }

      .hero-spi {
        margin-top: 8px;
        font-size: 58px;
        line-height: 1;
        font-weight: 800;
        letter-spacing: -.05em;
        color: #f59e0b;
      }

      .hero-spi-description {
        margin-top: 8px;
        color: #cbd5e1;
        font-size: 14px;
      }

      .drought-gauge {
        margin-top: 30px;
      }

      .drought-gauge-track {
        position: relative;
        height: 7px;
        border-radius: 999px;
        overflow: visible;
        background: linear-gradient(
          90deg,
          #ef4444 0%,
          #f59e0b 28%,
          #64748b 50%,
          #38bdf8 72%,
          #22c55e 100%
        );
      }

      .drought-gauge-fill {
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        background: rgba(255,255,255,.16);
        border-radius: inherit;
      }

      .drought-gauge-marker {
        position: absolute;
        top: 50%;
        width: 15px;
        height: 15px;
        transform: translate(-50%, -50%);
        border-radius: 50%;
        background: #f8fafc;
        border: 3px solid #f59e0b;
        box-shadow: 0 0 15px rgba(245,158,11,.65);
      }

      .drought-gauge-labels {
        display: flex;
        justify-content: space-between;
        margin-top: 11px;
        color: #64748b;
        font-size: 10px;
        text-transform: uppercase;
        letter-spacing: .08em;
      }

      .drought-metrics {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 14px;
        margin: 18px 0;
      }

      .drought-metric {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 20px;
        min-height: 92px;
        border: 1px solid rgba(148,163,184,.10);
        border-radius: 16px;
        background: rgba(15,23,42,.66);
        box-shadow: inset 0 1px rgba(255,255,255,.025);
        transition: transform .2s ease, border-color .2s ease;
      }

      .drought-metric:hover {
        transform: translateY(-2px);
        border-color: rgba(245,158,11,.22);
      }

      .drought-metric > div:last-child {
        min-width: 0;
      }

      .drought-metric span {
        display: block;
        color: #64748b;
        font-size: 11px;
        text-transform: uppercase;
        letter-spacing: .08em;
        font-weight: 700;
      }

      .drought-metric strong {
        display: block;
        margin-top: 5px;
        color: #f8fafc;
        font-size: 24px;
        line-height: 1;
      }

      .drought-metric small {
        display: block;
        margin-top: 6px;
        color: #94a3b8;
        font-size: 11px;
      }

      .metric-icon {
        display: grid;
        place-items: center;
        width: 43px;
        height: 43px;
        flex: 0 0 43px;
        border-radius: 12px;
      }

      .metric-icon-orange {
        color: #f59e0b;
        background: rgba(245,158,11,.10);
      }

      .metric-icon-red {
        color: #fb7185;
        background: rgba(251,113,133,.10);
      }

      .metric-icon-amber {
        color: #fbbf24;
        background: rgba(251,191,36,.10);
      }

      .metric-icon-blue {
        color: #38bdf8;
        background: rgba(56,189,248,.10);
      }

      .drought-grid {
        display: grid;
        grid-template-columns: minmax(0, 1.55fr) minmax(300px, .65fr);
        gap: 18px;
      }

      .drought-panel {
        border: 1px solid rgba(148,163,184,.10);
        border-radius: 20px;
        background: rgba(15,23,42,.70);
        box-shadow:
          inset 0 1px rgba(255,255,255,.025),
          0 18px 55px rgba(0,0,0,.10);
      }

      .drought-chart-panel {
        padding: 25px 25px 18px;
      }

      .panel-heading {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 20px;
      }

      .panel-kicker {
        color: #f59e0b;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: .14em;
      }

      .panel-heading h3 {
        margin: 6px 0 5px;
        color: #f8fafc;
        font-size: 21px;
        letter-spacing: -.02em;
      }

      .panel-heading p {
        margin: 0;
        color: #718096;
        font-size: 13px;
        line-height: 1.5;
      }

      .panel-status {
        display: flex;
        align-items: center;
        gap: 7px;
        padding: 8px 10px;
        border-radius: 999px;
        font-size: 9px;
        font-weight: 800;
        letter-spacing: .1em;
        white-space: nowrap;
      }

      .panel-status span {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: currentColor;
      }

      .drought-chart {
        width: 100%;
        height: 340px;
        margin-top: 22px;
      }

      .chart-footnote {
        display: flex;
        align-items: center;
        gap: 20px;
        flex-wrap: wrap;
        margin-top: 6px;
        color: #64748b;
        font-size: 11px;
      }

      .chart-footnote span {
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .legend-line {
        width: 18px;
        height: 2px;
        background: #f59e0b;
      }

      .legend-zero {
        width: 18px;
        height: 1px;
        border-top: 1px dashed #64748b;
      }

      .trend-negative {
        color: #fb7185 !important;
      }

      .trend-positive {
        color: #4ade80 !important;
      }

      .insight-stack {
        display: flex;
        flex-direction: column;
        gap: 12px;
        margin-top: 22px;
      }

      .insight-item {
        display: flex;
        gap: 12px;
        padding: 14px;
        border-radius: 13px;
        background: rgba(2,6,23,.34);
        border: 1px solid rgba(148,163,184,.07);
      }

      .insight-icon {
        display: grid;
        place-items: center;
        width: 34px;
        height: 34px;
        flex: 0 0 34px;
        border-radius: 9px;
        color: #f59e0b;
        background: rgba(245,158,11,.09);
      }

      .insight-item strong {
        display: block;
        color: #e2e8f0;
        font-size: 13px;
      }

      .insight-item p {
        margin: 4px 0 0;
        color: #718096;
        font-size: 12px;
        line-height: 1.5;
      }

      .insight-callout {
        display: flex;
        gap: 11px;
        padding: 15px;
        margin-top: 2px;
        border: 1px solid;
        border-radius: 13px;
      }

      .insight-callout strong {
        color: #e2e8f0;
        font-size: 12px;
      }

      .insight-callout p {
        margin: 5px 0 0;
        color: #94a3b8;
        font-size: 11px;
        line-height: 1.5;
      }

      .wide-panel {
        margin-top: 18px;
      }

      .anomaly-chart {
        height: 300px;
      }

      .anomaly-direction {
        display: flex;
        align-items: center;
        gap: 7px;
        padding: 8px 11px;
        border-radius: 9px;
        font-size: 11px;
        font-weight: 700;
      }

      .anomaly-direction.negative {
        color: #fb7185;
        background: rgba(251,113,133,.08);
      }

      .anomaly-direction.positive {
        color: #4ade80;
        background: rgba(74,222,128,.08);
      }

      .drought-forecast {
        display: grid;
        grid-template-columns: auto 1fr auto auto auto;
        align-items: center;
        gap: 24px;
        margin-top: 18px;
        padding: 24px;
        border: 1px solid rgba(56,189,248,.12);
        border-radius: 18px;
        background:
          linear-gradient(110deg, rgba(14,116,144,.10), rgba(15,23,42,.72));
      }

      .forecast-icon {
        display: grid;
        place-items: center;
        width: 54px;
        height: 54px;
        border-radius: 15px;
        color: #38bdf8;
        background: rgba(56,189,248,.10);
      }

      .forecast-copy span {
        color: #38bdf8;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: .13em;
      }

      .forecast-copy h3 {
        margin: 5px 0 4px;
        color: #f8fafc;
        font-size: 19px;
      }

      .forecast-copy p {
        margin: 0;
        color: #718096;
        font-size: 12px;
      }

      .forecast-value small {
        display: block;
        color: #64748b;
        font-size: 10px;
        text-transform: uppercase;
      }

      .forecast-value strong {
        display: block;
        margin-top: 4px;
        color: #f8fafc;
        font-size: 26px;
      }

      .forecast-value em {
        margin-left: 4px;
        color: #64748b;
        font-size: 12px;
        font-style: normal;
      }

      .forecast-divider {
        width: 1px;
        height: 44px;
        background: rgba(148,163,184,.12);
      }

      .forecast-difference {
        min-width: 105px;
        font-size: 11px;
        font-weight: 700;
      }

      .forecast-difference strong {
        display: block;
        margin-top: 4px;
        font-size: 17px;
      }

      .forecast-difference.deficit {
        color: #fb7185;
      }

      .forecast-difference.surplus {
        color: #4ade80;
      }

      .drought-methodology {
        display: grid;
        grid-template-columns: minmax(260px, .7fr) minmax(0, 1.3fr);
        gap: 25px;
        margin-top: 18px;
        padding: 24px;
        border-top: 1px solid rgba(148,163,184,.10);
      }

      .drought-methodology h3 {
        margin: 7px 0 0;
        color: #e2e8f0;
        font-size: 17px;
      }

      .drought-methodology > p {
        margin: 0;
        color: #718096;
        font-size: 13px;
        line-height: 1.7;
      }

      .methodology-note {
        grid-column: 2;
        display: flex;
        align-items: flex-start;
        gap: 9px;
        padding: 12px 14px;
        color: #94a3b8;
        background: rgba(148,163,184,.045);
        border-radius: 10px;
        font-size: 11px;
        line-height: 1.5;
      }

      .methodology-note svg {
        flex: 0 0 auto;
        color: #f59e0b;
      }

      .drought-loading,
      .drought-error {
        position: relative;
        z-index: 3;
        min-height: 65vh;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-direction: column;
        text-align: center;
        padding: 30px;
      }

      .drought-loading-icon {
        display: grid;
        place-items: center;
        width: 70px;
        height: 70px;
        margin-bottom: 20px;
        border-radius: 20px;
        color: #f59e0b;
        background: rgba(245,158,11,.10);
        animation: corePulse 2s ease-in-out infinite;
      }

      .drought-loading h2,
      .drought-error h2 {
        margin: 0;
        color: #f8fafc;
        font-size: 25px;
      }

      .drought-loading p,
      .drought-error p {
        color: #718096;
        margin-top: 9px;
      }

      .drought-error svg {
        color: #fb7185;
        margin-bottom: 15px;
      }

      .drought-retry {
        margin-top: 12px;
        padding: 10px 18px;
        border: 0;
        border-radius: 10px;
        background: #f59e0b;
        color: #111827;
        font-weight: 800;
        cursor: pointer;
      }

      @keyframes droughtSunPulse {
        0%, 100% { opacity: .75; transform: scale(1); }
        50% { opacity: 1; transform: scale(1.08); }
      }

      @keyframes hazeMove {
        0%, 100% { transform: translateX(0) rotate(-12deg); }
        50% { transform: translateX(80px) rotate(-8deg); }
      }

      @keyframes heatPulse {
        0%, 100% { transform: scale(.96); opacity: .55; }
        50% { transform: scale(1.05); opacity: 1; }
      }

      @keyframes livePulse {
        0%, 100% { opacity: .45; transform: scale(.8); }
        50% { opacity: 1; transform: scale(1.15); }
      }

      @keyframes orbitSpin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }

      @keyframes corePulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.035); }
      }

      @keyframes particleFloat {
        0% {
          transform: translateY(20px) translateX(0);
          opacity: 0;
        }
        20% { opacity: .5; }
        80% { opacity: .25; }
        100% {
          transform: translateY(-100px) translateX(25px);
          opacity: 0;
        }
      }

      @media (max-width: 1050px) {
        .drought-hero,
        .drought-grid {
          grid-template-columns: 1fr;
        }

        .drought-hero-side {
          border-left: 0;
          border-top: 1px solid rgba(148,163,184,.09);
        }

        .drought-metrics {
          grid-template-columns: repeat(2, 1fr);
        }

        .drought-forecast {
          grid-template-columns: auto 1fr auto;
        }

        .forecast-divider {
          display: none;
        }
      }

      @media (max-width: 760px) {
        .drought-content {
          padding: 28px 18px 50px;
        }

        .drought-header {
          flex-direction: column;
        }

        .drought-region-control {
          width: 100%;
        }

        .drought-select-wrap select {
          width: 100%;
        }

        .drought-hero-main {
          flex-direction: column;
          align-items: flex-start;
          padding: 32px 25px;
          gap: 28px;
        }

        .drought-status-orbit {
          width: 145px;
          height: 145px;
        }

        .drought-status-core {
          inset: 24px;
        }

        .drought-hero-side {
          padding: 28px 25px;
        }

        .drought-metrics {
          grid-template-columns: 1fr;
        }

        .drought-chart-panel {
          padding: 20px 14px 15px;
        }

        .drought-chart {
          height: 285px;
        }

        .drought-forecast {
          grid-template-columns: 1fr 1fr;
        }

        .forecast-icon,
        .forecast-copy {
          grid-column: span 2;
        }

        .drought-methodology {
          grid-template-columns: 1fr;
        }

        .methodology-note {
          grid-column: 1;
        }
      }
    `}</style>
  );
}
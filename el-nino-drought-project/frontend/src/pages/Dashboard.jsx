import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CloudRain,
  Droplets,
  Thermometer,
  AlertTriangle,
  Waves,
  ArrowUpRight,
  MapPin,
  Activity,
  CloudLightning,
  Gauge,
} from 'lucide-react';

import {
  getRegions,
  getDroughtData,
  getForecastData,
} from '../services/api';

const rainDrops = Array.from({ length: 45 }, (_, i) => ({
  id: i,
  left: `${(i * 37) % 100}%`,
  delay: `${(i % 12) * 0.17}s`,
  duration: `${0.7 + (i % 5) * 0.18}s`,
}));

function ClimateAtmosphere() {
  return (
    <div className="climate-atmosphere">
      <div className="atmosphere-glow glow-one" />
      <div className="atmosphere-glow glow-two" />

      <div className="rain-layer">
        {rainDrops.map((drop) => (
          <span
            key={drop.id}
            className="rain-drop"
            style={{
              left: drop.left,
              animationDelay: drop.delay,
              animationDuration: drop.duration,
            }}
          />
        ))}
      </div>

      <div className="lightning-flash" />
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  detail,
  tone,
}) {
  return (
    <div className={`climate-stat climate-stat-${tone}`}>
      <div className="stat-icon">
        <Icon size={19} />
      </div>

      <div className="stat-copy">
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        <div className="stat-detail">{detail}</div>
      </div>

      <div className="stat-scan" />
    </div>
  );
}

function normalizeRisk(value) {
  if (!value) return 'WATCH';

  const risk = String(value).trim().toUpperCase();

  if (risk.includes('SEVERE')) return 'SEVERE';
  if (risk.includes('EXTREME')) return 'SEVERE';
  if (risk.includes('HIGH')) return 'HIGH';
  if (risk.includes('MODERATE')) return 'MODERATE';
  if (risk.includes('DRY')) return 'WATCH';
  if (risk.includes('NORMAL')) return 'NORMAL';
  if (risk.includes('WET')) return 'NORMAL';
  if (risk.includes('WATCH')) return 'WATCH';

  return risk;
}

function riskTone(risk) {
  switch (risk) {
    case 'SEVERE':
      return 'danger';
    case 'HIGH':
      return 'heat';
    case 'MODERATE':
      return 'water';
    case 'WATCH':
      return 'rain';
    case 'NORMAL':
      return 'rain';
    default:
      return 'rain';
  }
}

function numberValue(...values) {
  for (const value of values) {
    if (
      value !== null &&
      value !== undefined &&
      value !== '' &&
      Number.isFinite(Number(value))
    ) {
      return Number(value);
    }
  }

  return 0;
}

function extractLatest(data) {
  if (Array.isArray(data)) {
    return data[data.length - 1] || {};
  }

  if (Array.isArray(data?.data)) {
    return data.data[data.data.length - 1] || {};
  }

  if (Array.isArray(data?.records)) {
    return data.records[data.records.length - 1] || {};
  }

  if (Array.isArray(data?.forecast)) {
    return data.forecast[data.forecast.length - 1] || {};
  }

  return data || {};
}

function buildDashboardProfile(droughtData, forecastData) {
  const drought = extractLatest(droughtData);
  const forecast = extractLatest(forecastData);

  const forecastRainfall = numberValue(
    forecast?.rainfall,
    forecast?.precipitation,
    forecast?.precipitation_sum,
    forecast?.forecast_rainfall,
    drought?.rainfall,
    drought?.precipitation
  );

  const normalRainfall = numberValue(
    forecast?.normal_rainfall,
    forecast?.rainfall_normal,
    drought?.normal_rainfall,
    drought?.rainfall_normal
  );

  const anomalyPct = numberValue(
    drought?.rainfall_anomaly_pct,
    drought?.rainfall_anomaly_percent,
    forecast?.rainfall_anomaly_pct,
    forecast?.anomaly_pct
  );

  const droughtIndex = numberValue(
    drought?.spi_3,
    drought?.drought_index,
    drought?.spi,
    drought?.dri
  );

  const temperature = numberValue(
    forecast?.temperature,
    forecast?.temperature_c,
    forecast?.temp_mean,
    drought?.temperature,
    drought?.temperature_c
  );

  const risk = normalizeRisk(
    drought?.drought_risk ||
      drought?.risk ||
      drought?.risk_level ||
      forecast?.drought_risk ||
      forecast?.risk
  );

  return {
    forecastRainfall,
    rainfallNormal: normalRainfall,
    anomalyPct,
    droughtIndex,
    temperature,
    risk,
    dataStatus:
      drought?.data_status ||
      forecast?.data_status ||
      'live_weather',
    source:
      drought?.source ||
      forecast?.source ||
      'Open-Meteo weather data',
  };
}

export default function Dashboard() {
  const [regions, setRegions] = useState([]);
  const [selectedRegion, setSelectedRegion] = useState('');

  const [droughtData, setDroughtData] = useState(null);
  const [forecastData, setForecastData] = useState(null);

  const [loadingRegions, setLoadingRegions] = useState(true);
  const [loadingClimate, setLoadingClimate] = useState(false);

  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(new Date());

  useEffect(() => {
    async function loadRegions() {
      try {
        setLoadingRegions(true);
        setError('');

        const data = await getRegions();

        setRegions(data || []);

        if (data?.length) {
          setSelectedRegion(String(data[0].region_id));
        }
      } catch (err) {
        console.error('Unable to load regions:', err);
        setError(err.message || 'Unable to load regions.');
      } finally {
        setLoadingRegions(false);
      }
    }

    loadRegions();
  }, []);

  useEffect(() => {
    if (!selectedRegion) return;

    async function loadClimateData() {
      try {
        setLoadingClimate(true);
        setError('');

        const [drought, forecast] = await Promise.all([
          getDroughtData(selectedRegion),
          getForecastData(selectedRegion),
        ]);

        setDroughtData(drought);
        setForecastData(forecast);
        setLastUpdated(new Date());
      } catch (err) {
        console.error('Unable to load climate data:', err);
        setError(
          err.message || 'Unable to load regional climate data.'
        );
      } finally {
        setLoadingClimate(false);
      }
    }

    loadClimateData();
  }, [selectedRegion]);

  const selectedRegionData = useMemo(
    () =>
      regions.find(
        (region) =>
          String(region.region_id) === String(selectedRegion)
      ) || null,
    [regions, selectedRegion]
  );

  const profile = useMemo(
    () => buildDashboardProfile(droughtData, forecastData),
    [droughtData, forecastData]
  );

  const selectedRegionName =
    selectedRegionData?.region_name || 'Loading region';

  const regionType =
    selectedRegionData?.region_type ||
    'Regional climate zone';

  const formattedUpdated = lastUpdated.toLocaleTimeString(
    'en-IN',
    {
      hour: '2-digit',
      minute: '2-digit',
    }
  );

  const climateStatus = profile.risk;

  return (
    <div className="climate-dashboard">
      <ClimateAtmosphere />

      <div className="dashboard-content">

        {/* HEADER */}
        <section className="climate-header">
          <div>
            <div className="eyebrow">
              <Activity size={13} />
              CLIMATE RISK INTELLIGENCE
            </div>

            <h1>
              India
              <span>
                Climate Risk Monitor
              </span>
            </h1>

            <p>
              Regional rainfall, drought and
              agricultural water-risk assessment
            </p>
          </div>

          <div className="climate-status">
            <span className="status-pulse" />

            <div>
              <strong>
                {loadingClimate
                  ? 'UPDATING'
                  : 'BACKEND ONLINE'}
              </strong>

              <small>
                Live climate intelligence service
              </small>
            </div>
          </div>
        </section>

        {/* REGION CONTROL */}
        <section className="region-strip">
          <div className="region-location">
            <MapPin size={17} />

            <div>
              <span>
                SELECTED AGRO-CLIMATIC REGION
              </span>

              <strong>
                {selectedRegionName}
              </strong>

              <small
                style={{
                  display: 'block',
                  marginTop: '3px',
                  color: '#64748b',
                }}
              >
                {regionType}
              </small>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <select
              value={selectedRegion}
              disabled={
                loadingRegions || loadingClimate
              }
              onChange={(event) => {
                setSelectedRegion(event.target.value);
                setLastUpdated(new Date());
              }}
              style={{
                minWidth: '250px',
                padding: '9px 12px',
                background:
                  'rgba(15, 23, 42, 0.88)',
                color: '#e2e8f0',
                border:
                  '1px solid rgba(56, 189, 248, 0.25)',
                borderRadius: '9px',
                outline: 'none',
              }}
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

            <div className="live-indicator">
              <span />
              {loadingClimate
                ? 'Updating…'
                : `Live · ${formattedUpdated}`}
            </div>
          </div>
        </section>

        {/* ERROR */}
        {error && (
          <section
            className="region-strip"
            style={{
              marginTop: '12px',
              color: '#fca5a5',
            }}
          >
            <AlertTriangle size={17} />
            <span>{error}</span>
          </section>
        )}

        {/* MAIN CLIMATE STATE */}
        <section className="climate-state">
          <div className="state-copy">
            <div className="eyebrow">
              CURRENT CLIMATE STATE
            </div>

            <h2>
              <span
                className={
                  profile.risk === 'SEVERE'
                    ? 'danger-word'
                    : ''
                }
              >
                {profile.risk}
              </span>
              <br />
              DROUGHT RISK
            </h2>

            <p>
              Regional rainfall and drought
              indicators are being evaluated from
              the current climate intelligence feed.
            </p>

            <Link
              to="/drought"
              className="risk-action"
            >
              Open Drought Intelligence
              <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="storm-visual">
            <div className="storm-cloud">
              <CloudLightning
                size={90}
                strokeWidth={1.1}
              />
            </div>

            <div className="storm-ring ring-one" />
            <div className="storm-ring ring-two" />

            <div className="risk-number">
              <span>DRI</span>

              <strong>
                {profile.droughtIndex.toFixed(2)}
              </strong>
            </div>
          </div>
        </section>

        {/* METRICS */}
        <section className="climate-grid">
          <StatCard
            icon={CloudRain}
            label="Forecast Rainfall"
            value={`${profile.forecastRainfall.toFixed(1)} mm`}
            detail={
              profile.rainfallNormal
                ? `Regional baseline: ${profile.rainfallNormal.toFixed(
                    1
                  )} mm`
                : 'Live rainfall signal'
            }
            tone="rain"
          />

          <StatCard
            icon={Droplets}
            label="Rainfall Anomaly"
            value={`${profile.anomalyPct.toFixed(1)}%`}
            detail={
              profile.rainfallNormal
                ? `${(
                    profile.forecastRainfall -
                    profile.rainfallNormal
                  ).toFixed(1)} mm from normal`
                : 'Relative rainfall signal'
            }
            tone={
              profile.anomalyPct < -20
                ? 'danger'
                : 'water'
            }
          />

          <StatCard
            icon={AlertTriangle}
            label="Drought Index"
            value={profile.droughtIndex.toFixed(2)}
            detail={`${profile.risk} drought signal`}
            tone={riskTone(profile.risk)}
          />

          <StatCard
            icon={Thermometer}
            label="Climate Pressure"
            value={
              profile.temperature >= 33
                ? 'HIGH'
                : profile.temperature >= 30
                  ? 'ELEVATED'
                  : 'MODERATE'
            }
            detail={
              profile.temperature
                ? `${profile.temperature.toFixed(
                    1
                  )}°C regional temperature`
                : 'Live temperature signal'
            }
            tone="heat"
          />
        </section>

        {/* SIGNAL STRIP */}
        <section
          className="region-strip"
          style={{
            marginTop: '18px',
            marginBottom: '6px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <Gauge size={17} />

            <div>
              <span>
                REGIONAL RISK SIGNAL
              </span>

              <strong>
                Live rainfall and drought indicators
              </strong>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              gap: '18px',
              flexWrap: 'wrap',
            }}
          >
            <span>
              Rainfall{' '}
              <strong>
                {profile.forecastRainfall.toFixed(1)} mm
              </strong>
            </span>

            <span>
              DRI{' '}
              <strong>
                {profile.droughtIndex.toFixed(2)}
              </strong>
            </span>

            <span>
              Temperature{' '}
              <strong>
                {profile.temperature.toFixed(1)}°C
              </strong>
            </span>
          </div>
        </section>

        {/* VISUAL INTELLIGENCE */}
        <section className="intelligence-grid">
          <div className="intelligence-card rainfall-card">
            <div className="intelligence-header">
              <div>
                <span className="eyebrow">
                  RAINFALL SIGNAL
                </span>

                <h3>
                  Atmospheric Pattern
                </h3>
              </div>

              <CloudRain size={22} />
            </div>

            <div className="rain-wave">
              <div className="wave wave-one" />
              <div className="wave wave-two" />
              <div className="wave wave-three" />
            </div>

            <div className="signal-footer">
              <span>
                Forecast rainfall
              </span>

              <strong>
                {profile.forecastRainfall.toFixed(1)} mm
              </strong>
            </div>
          </div>

          <div className="intelligence-card drought-card">
            <div className="intelligence-header">
              <div>
                <span className="eyebrow">
                  DROUGHT SIGNAL
                </span>

                <h3>
                  Risk Intensity
                </h3>
              </div>

              <CloudLightning size={22} />
            </div>

            <div className="risk-meter">
              <div className="risk-meter-fill" />

              <div
                className="risk-marker"
                style={{
                  left: `${Math.min(
                    96,
                    Math.max(
                      10,
                      ((profile.droughtIndex + 2.8) /
                        5.6) *
                        100
                    )
                  )}%`,
                }}
              />
            </div>

            <div className="risk-scale">
              <span>NORMAL</span>
              <span>WATCH</span>
              <strong>
                {profile.risk}
              </strong>
            </div>
          </div>
        </section>

        {/* MODULES */}
        <section className="module-section">
          <div className="eyebrow">
            INTELLIGENCE MODULES
          </div>

          <div className="module-grid">
            <Link
              to="/forecast"
              className="module-card"
            >
              <CloudRain size={22} />

              <div>
                <strong>
                  Forecast Analytics
                </strong>

                <span>
                  Rainfall & temperature signals
                </span>
              </div>

              <ArrowUpRight size={16} />
            </Link>

            <Link
              to="/drought"
              className="module-card"
            >
              <AlertTriangle size={22} />

              <div>
                <strong>
                  Drought Intelligence
                </strong>

                <span>
                  Risk evolution & severity
                </span>
              </div>

              <ArrowUpRight size={16} />
            </Link>

            <Link
              to="/water-requirement"
              className="module-card"
            >
              <Droplets size={22} />

              <div>
                <strong>
                  Water Requirement
                </strong>

                <span>
                  Agricultural demand assessment
                </span>
              </div>

              <ArrowUpRight size={16} />
            </Link>

            <Link
              to="/enso"
              className="module-card"
            >
              <Waves size={22} />

              <div>
                <strong>
                  El Niño Insights
                </strong>

                <span>
                  Climate-driver intelligence
                </span>
              </div>

              <ArrowUpRight size={16} />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
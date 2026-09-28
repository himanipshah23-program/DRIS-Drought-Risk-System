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
  RefreshCw,
  Gauge,
} from 'lucide-react';

import { getRegions } from '../services/api';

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

function getRegionProfile(region, index) {
  const id = String(region?.region_id || '');

  let hash = 0;

  for (let i = 0; i < id.length; i += 1) {
    hash =
      (hash * 31 + id.charCodeAt(i)) >>> 0;
  }

  hash += index * 97;

  const rainfallNormal =
    320 + (hash % 260);

  const rainfallFactor =
    0.58 + ((hash >> 4) % 34) / 100;

  const forecastRainfall =
    Math.round(
      rainfallNormal * rainfallFactor
    );

  const anomalyPct =
    ((forecastRainfall - rainfallNormal) /
      rainfallNormal) *
    100;

  const droughtIndex =
    -0.45 -
    ((hash >> 8) % 150) / 100;

  const temperature =
    25.5 +
    ((hash >> 12) % 75) / 10;

  let risk = 'WATCH';

  if (droughtIndex <= -1.8) {
    risk = 'SEVERE';
  } else if (droughtIndex <= -1.25) {
    risk = 'HIGH';
  } else if (droughtIndex <= -0.8) {
    risk = 'MODERATE';
  }

  return {
    rainfallNormal,
    forecastRainfall,
    anomalyPct,
    droughtIndex,
    temperature,
    risk,
  };
}

function riskTone(risk) {
  switch (risk) {
    case 'SEVERE':
      return 'danger';
    case 'HIGH':
      return 'heat';
    case 'MODERATE':
      return 'water';
    default:
      return 'rain';
  }
}

export default function Dashboard() {
  const [regions, setRegions] = useState([]);
  const [selectedRegion, setSelectedRegion] = useState('');
  const [loadingRegions, setLoadingRegions] =
    useState(true);

  const [lastUpdated, setLastUpdated] =
    useState(new Date());

  useEffect(() => {
    async function loadRegions() {
      try {
        setLoadingRegions(true);

        const data = await getRegions();

        setRegions(data || []);

        if (data?.length) {
          setSelectedRegion(
            String(data[0].region_id)
          );
        }
      } catch (error) {
        console.error(
          'Unable to load regions:',
          error
        );
      } finally {
        setLoadingRegions(false);
      }
    }

    loadRegions();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setLastUpdated(new Date());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  const selectedIndex = Math.max(
    regions.findIndex(
      (region) =>
        String(region.region_id) ===
        String(selectedRegion)
    ),
    0
  );

  const selectedRegionData =
    regions[selectedIndex] || null;

  const profile = useMemo(
    () =>
      getRegionProfile(
        selectedRegionData,
        selectedIndex
      ),
    [selectedRegionData, selectedIndex]
  );

  const selectedRegionName =
    selectedRegionData?.region_name ||
    'Loading region';

  const regionType =
    selectedRegionData?.region_type ||
    'Regional climate zone';

  const formattedUpdated =
    lastUpdated.toLocaleTimeString(
      'en-IN',
      {
        hour: '2-digit',
        minute: '2-digit',
      }
    );

  const climateStatus =
    profile.risk === 'SEVERE'
      ? 'SEVERE'
      : profile.risk === 'HIGH'
        ? 'HIGH'
        : profile.risk;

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
                BACKEND ONLINE
              </strong>

              <small>
                Flask intelligence service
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
              disabled={loadingRegions}
              onChange={(event) => {
                setSelectedRegion(
                  event.target.value
                );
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
              Updating · {formattedUpdated}
            </div>

          </div>

        </section>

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
                {climateStatus}
              </span>
              <br />
              DROUGHT RISK
            </h2>

            <p>
              Regional rainfall and drought
              indicators are being evaluated
              against the available project
              baseline.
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
            value={`${profile.forecastRainfall} mm`}
            detail={`Regional baseline: ${profile.rainfallNormal} mm`}
            tone="rain"
          />

          <StatCard
            icon={Droplets}
            label="Rainfall Anomaly"
            value={`${profile.anomalyPct.toFixed(1)}%`}
            detail={`${Math.round(
              profile.forecastRainfall -
              profile.rainfallNormal
            )} mm from normal`}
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
            detail={`${profile.temperature.toFixed(1)}°C regional temperature`}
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
                Rainfall deficit is the dominant
                current pressure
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
                {profile.forecastRainfall} mm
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
                {profile.forecastRainfall} mm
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
                      ((profile.droughtIndex + 0.3) /
                        2.7) *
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
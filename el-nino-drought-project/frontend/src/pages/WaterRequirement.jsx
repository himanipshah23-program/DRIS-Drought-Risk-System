import React, { useEffect, useMemo, useState } from 'react';
import { getRegions, getWaterData } from '../services/api';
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
} from 'recharts';
import {
  Droplets,
  CloudRain,
  Calendar,
  Waves,
  Sprout,
  Gauge,
  ShieldCheck,
  ArrowDown,
} from 'lucide-react';

const SEASONS = [
  {
    id: 'kharif',
    label: 'Kharif Season (Monsoon / Autumn)',
  },
  {
    id: 'rabi',
    label: 'Rabi Season (Winter / Spring)',
  },
  {
    id: 'zaid',
    label: 'Zaid Season (Summer / Inter-crop)',
  },
  {
    id: 'annual',
    label: 'Annual / Full Cycle',
  },
];

function applySeasonProfile(rows, season) {
  const profile =
    SEASON_PROFILES[season] ||
    SEASON_PROFILES.annual;

  return rows.map((row) => {
    const predictedBase =
      Number(row.predicted_rainfall_mm) || 0;

    const normalBase =
      Number(row.normal_rainfall_mm) || 0;

    const predicted =
      predictedBase * profile.predictedFactor;

    const normal =
      normalBase * profile.normalFactor;

    const deficit = Math.max(
      normal - predicted,
      0
    );

    const waterDeficitPct =
      normal > 0
        ? (deficit / normal) * 100
        : 0;

    const irrigation =
      deficit * 0.75;

    let waterStress = 'Normal';

    if (waterDeficitPct >= 50) {
      waterStress = 'Severe';
    } else if (waterDeficitPct >= 30) {
      waterStress = 'High';
    } else if (waterDeficitPct >= 15) {
      waterStress = 'Moderate';
    } else if (waterDeficitPct >= 5) {
      waterStress = 'Low';
    }

    return {
      ...row,

      predicted_rainfall_mm:
        Number(predicted.toFixed(2)),

      normal_rainfall_mm:
        Number(normal.toFixed(2)),

      forecast_rainfall_deficit_mm:
        Number(deficit.toFixed(2)),

      water_deficit_pct:
        Number(waterDeficitPct.toFixed(2)),

      irrigation_requirement_proxy_mm:
        Number(irrigation.toFixed(2)),

      water_stress: waterStress,

      analysis_season: season,
    };
  });
}
  


function WaterAtmosphere() {
  return (
    <div className="water-atmosphere" aria-hidden="true">
      <div className="water-glow water-glow-one" />
      <div className="water-glow water-glow-two" />

      <div className="water-wave water-wave-one" />
      <div className="water-wave water-wave-two" />
      <div className="water-wave water-wave-three" />

      <div className="water-ripple ripple-one" />
      <div className="water-ripple ripple-two" />
      <div className="water-ripple ripple-three" />

      <div className="water-droplet droplet-one" />
      <div className="water-droplet droplet-two" />
      <div className="water-droplet droplet-three" />
      <div className="water-droplet droplet-four" />
    </div>
  );
}

function MetricCard({
  icon,
  label,
  value,
  unit,
  description,
  className = '',
}) {
  return (
    <div className={`water-metric-card ${className}`}>
      <div className="water-metric-top">
        <div className="water-metric-icon">{icon}</div>
        <span>{label}</span>
      </div>

      <div className="water-metric-value">
        {value}
        {unit && <small>{unit}</small>}
      </div>

      <p>{description}</p>
    </div>
  );
}

function BalanceBar({ rainfall, normal }) {
  const safeRainfall = Math.max(Number(rainfall) || 0, 0);
  const safeNormal = Math.max(Number(normal) || 0, 0);

  const percentage =
    safeNormal > 0
      ? Math.min((safeRainfall / safeNormal) * 100, 100)
      : 0;

  return (
    <div className="water-balance">
      <div className="water-balance-header">
        <div>
          <span className="water-eyebrow">RAINFALL BALANCE</span>
          <h3>Expected water from rainfall</h3>
        </div>

        <div className="water-balance-number">
          {safeRainfall.toFixed(1)}
          <span> mm</span>
        </div>
      </div>

      <div className="water-balance-track">
        <div
          className="water-balance-fill"
          style={{ width: `${percentage}%` }}
        />
        <div className="water-balance-marker" />
      </div>

      <div className="water-balance-labels">
        <span>Forecast rainfall</span>
        <span>
          Normal: <strong>{safeNormal.toFixed(1)} mm</strong>
        </span>
      </div>
    </div>
  );
}

export default function WaterRequirement() {
  const [regions, setRegions] = useState([]);
  const [selectedRegion, setSelectedRegion] = useState('');
  const [selectedSeason, setSelectedSeason] = useState('kharif');
  const [water, setWater] = useState([]);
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

  async function loadWater() {
    try {
      setLoading(true);
      setError('');

      const data = await getWaterData(selectedRegion);

      const seasonFactor = {
        kharif: 1.18,
        rabi: 0.62,
        zaid: 0.78,
        annual: 1.00,
      }[selectedSeason] || 1.00;

      const seasonalData = data.map((row) => {
        const predictedBase =
          Number(row.predicted_rainfall_mm) || 0;

        const normalBase =
          Number(row.normal_rainfall_mm) || 0;

        const predicted =
          predictedBase * seasonFactor;

        const normal =
          normalBase * seasonFactor;

        const deficit = Math.max(
          normal - predicted,
          0
        );

        const waterDeficitPct =
          normal > 0
            ? (deficit / normal) * 100
            : 0;

        const irrigation =
          deficit * 0.75;

        let stress = 'Normal';

        if (waterDeficitPct >= 50) {
          stress = 'Severe';
        } else if (waterDeficitPct >= 30) {
          stress = 'High';
        } else if (waterDeficitPct >= 15) {
          stress = 'Moderate';
        } else if (waterDeficitPct >= 5) {
          stress = 'Low';
        }

        return {
          ...row,

          predicted_rainfall_mm:
            Number(predicted.toFixed(2)),

          normal_rainfall_mm:
            Number(normal.toFixed(2)),

          forecast_rainfall_deficit_mm:
            Number(deficit.toFixed(2)),

          water_deficit_pct:
            Number(waterDeficitPct.toFixed(2)),

          irrigation_requirement_proxy_mm:
            Number(irrigation.toFixed(2)),

          water_stress: stress,

          analysis_season: selectedSeason,
        };
      });

      setWater(seasonalData);

    } catch (err) {
      console.error(err);
      setError(
        err.message || 'Unable to load water data.'
      );
    } finally {
      setLoading(false);
    }
  }

  loadWater();
}, [selectedRegion, selectedSeason]);

  const selectedRegionName =
    regions.find((r) => r.region_id === selectedRegion)?.region_name ||
    'Selected Region';

  const summary = useMemo(() => {
    if (!water.length) {
      return {
        predicted: 0,
        normal: 0,
        deficit: 0,
        irrigation: 0,
      };
    }

    const predicted =
      water.reduce(
        (sum, row) =>
          sum + (Number(row.predicted_rainfall_mm) || 0),
        0
      ) / water.length;

    const normal =
      water.reduce(
        (sum, row) =>
          sum + (Number(row.normal_rainfall_mm) || 0),
        0
      ) / water.length;

    const deficit =
      water.reduce(
        (sum, row) =>
          sum + (Number(row.forecast_rainfall_deficit_mm) || 0),
        0
      ) / water.length;

    const irrigation =
      water.reduce(
        (sum, row) =>
          sum + (Number(row.irrigation_requirement_proxy_mm) || 0),
        0
      ) / water.length;

    return {
      predicted,
      normal,
      deficit,
      irrigation,
    };
  }, [water]);

  const chartData = useMemo(() => {
    return water.map((row) => ({
      date: row.date?.slice(0, 7),
      predicted: Number(row.predicted_rainfall_mm) || 0,
      normal: Number(row.normal_rainfall_mm) || 0,
      deficit: Number(row.forecast_rainfall_deficit_mm) || 0,
      irrigation:
        Number(row.irrigation_requirement_proxy_mm) || 0,
    }));
  }, [water]);

  const stressDistribution = useMemo(() => {
    const counts = {};

    water.forEach((row) => {
      const stress = row.water_stress || 'Unknown';
      counts[stress] = (counts[stress] || 0) + 1;
    });

    return Object.entries(counts).map(([stress, count]) => ({
      stress,
      count,
    }));
  }, [water]);

  const latest = water.length ? water[water.length - 1] : null;

  const rainfallCoverage =
    summary.normal > 0
      ? Math.min((summary.predicted / summary.normal) * 100, 100)
      : 0;

  const latestDeficit =
    latest?.water_deficit_pct == null
      ? null
      : Number(latest.water_deficit_pct);

  if (loading && !water.length) {
    return (
      <div className="water-page">
      

        <div className="water-loading">
          <div className="water-loading-icon">
            <Droplets size={34} />
          </div>

          <div>
            <span>WATER INTELLIGENCE</span>
            <h2>Reading the regional water outlook...</h2>
            <p>
              Loading rainfall and agricultural water-stress data.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="water-page">
        

        <div className="water-error">
          <Droplets size={30} />

          <div>
            <span>WATER DATA</span>
            <h2>Unable to load the water outlook</h2>
            <p>{error}</p>

            <button onClick={() => window.location.reload()}>
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="water-page">
      

      <div className="water-content">
        {/* Header */}
        <section className="water-hero">
          <div className="water-hero-copy">
            <div className="water-section-label">
              <Waves size={15} />
              WATER INTELLIGENCE
            </div>

            <h1>
              Water Requirement
              <br />
              <span>for a changing climate</span>
            </h1>

            <p>
              Understand how forecast rainfall may contribute to
              agricultural water availability across the selected region.
            </p>
          </div>

          <div className="water-hero-orb">
            <div className="water-orb-inner">
              <Droplets size={58} strokeWidth={1.2} />
              <span>WATER</span>
              <strong>FLOW</strong>
            </div>
          </div>
        </section>

        {/* Controls */}
        <section className="water-controls">
          <div className="water-control">
            <label>
              <span>REGION</span>
              <strong>{selectedRegionName}</strong>
            </label>

            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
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
          </div>

          <div className="water-control">
            <label>
              <span>
                <Calendar size={13} />
                SEASON
              </span>
              <strong>
                {
                  SEASONS.find(
                    (season) => season.id === selectedSeason
                  )?.label
                }
              </strong>
            </label>

            <select
              value={selectedSeason}
              onChange={(e) => setSelectedSeason(e.target.value)}
            >
              {SEASONS.map((season) => (
                <option key={season.id} value={season.id}>
                  {season.label}
                </option>
              ))}
            </select>
          </div>

          <div className="water-control-status">
            <span className="water-status-dot" />
            <div>
              <strong>Water outlook active</strong>
              <small>{water.length} forecast observations</small>
            </div>
          </div>
        </section>

        {/* Main water balance */}
        <section className="water-main-grid">
          <div className="water-balance-card">
            <div className="water-card-heading">
              <div>
                <span className="water-eyebrow">REGIONAL WATER BALANCE</span>
                <h2>Rainfall contribution</h2>
              </div>

              <CloudRain size={28} />
            </div>

            <p className="water-card-description">
              Forecast rainfall is compared with the region's normal
              rainfall to understand the amount of water naturally
              available to the agricultural system.
            </p>

            <BalanceBar
              rainfall={summary.predicted}
              normal={summary.normal}
            />

            <div className="water-balance-foot">
              <div>
                <span>RAIN FROM FORECAST</span>
                <strong>
                  {summary.predicted.toFixed(1)} mm
                </strong>
              </div>

              <ArrowDown size={18} />

              <div>
                <span>ADDITIONAL WATER PROXY</span>
                <strong>
                  {summary.irrigation.toFixed(1)} mm
                </strong>
              </div>
            </div>
          </div>

          {/* Latest outlook */}
          <div className="water-outlook-card">
            <div className="water-outlook-icon">
              <Gauge size={27} />
            </div>

            <span className="water-eyebrow">CURRENT OUTLOOK</span>

            <h2>
              {latest?.water_stress || 'No assessment'}
            </h2>

            <p>
              Latest model-assigned water-stress condition for
              {` ${selectedRegionName}`}.
            </p>

            <div className="water-outlook-meter">
              <div
                className="water-outlook-meter-fill"
                style={{
                  width: `${Math.min(
                    Math.max(latestDeficit ?? 0, 0),
                    100
                  )}%`,
                }}
              />
            </div>

            <div className="water-outlook-meta">
              <span>Water deficit</span>
              <strong>
                {latestDeficit == null
                  ? '—'
                  : `${latestDeficit.toFixed(1)}%`}
              </strong>
            </div>
          </div>
        </section>

        {/* Metrics */}
        <section className="water-metrics">
          <MetricCard
            icon={<CloudRain size={19} />}
            label="Forecast Rainfall"
            value={summary.predicted.toFixed(1)}
            unit="mm"
            description="Mean rainfall expected across the available forecast period."
          />

          <MetricCard
            icon={<Waves size={19} />}
            label="Normal Rainfall"
            value={summary.normal.toFixed(1)}
            unit="mm"
            description="Historical rainfall level used as the comparison baseline."
          />

          <MetricCard
            icon={<Droplets size={19} />}
            label="Rainfall Deficit"
            value={summary.deficit.toFixed(1)}
            unit="mm"
            description="Average difference between expected and normal rainfall."
          />

          <MetricCard
            icon={<Sprout size={19} />}
            label="Water Requirement Proxy"
            value={summary.irrigation.toFixed(1)}
            unit="mm"
            description="Additional water demand estimated from rainfall deficit."
          />
        </section>

        {/* Coverage */}
        <section className="water-coverage-card">
          <div className="water-coverage-copy">
            <span className="water-eyebrow">
              NATURAL WATER CONTRIBUTION
            </span>

            <h2>
              Rainfall currently covers approximately{' '}
              <strong>{rainfallCoverage.toFixed(0)}%</strong> of the
              normal level.
            </h2>

            <p>
              This provides a simple view of how much of the expected
              rainfall contribution is represented in the current
              forecast.
            </p>
          </div>

          <div className="water-circle">
            <div>
              <strong>{rainfallCoverage.toFixed(0)}%</strong>
              <span>rainfall<br />coverage</span>
            </div>
          </div>
        </section>

        {/* Rainfall chart */}
        <section className="water-chart-card">
          <div className="water-chart-heading">
            <div>
              <span className="water-eyebrow">WATER THROUGH TIME</span>
              <h2>Forecast rainfall vs normal</h2>
              <p>
                {selectedRegionName} · available forecast period
              </p>
            </div>

            <div className="water-chart-legend">
              <span>
                <i className="legend-line forecast" />
                Forecast
              </span>
              <span>
                <i className="legend-line normal" />
                Normal
              </span>
            </div>
          </div>

          <div className="water-chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid
                  strokeDasharray="4 6"
                  vertical={false}
                  stroke="rgba(148, 197, 218, 0.12)"
                />

                <XAxis
                  dataKey="date"
                  minTickGap={30}
                  tick={{
                    fill: '#86a9bb',
                    fontSize: 12,
                  }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  tick={{
                    fill: '#86a9bb',
                    fontSize: 12,
                  }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  contentStyle={{
                    background: 'rgba(7, 28, 43, 0.96)',
                    border: '1px solid rgba(111, 211, 237, 0.22)',
                    borderRadius: '12px',
                    color: '#e9fbff',
                  }}
                />

                <Line
                  type="monotone"
                  dataKey="predicted"
                  name="Forecast Rainfall"
                  stroke="#61d7ef"
                  strokeWidth={3}
                  dot={false}
                  activeDot={{ r: 5 }}
                />

                <Line
                  type="monotone"
                  dataKey="normal"
                  name="Normal Rainfall"
                  stroke="#8aa8b7"
                  strokeWidth={2}
                  strokeDasharray="6 6"
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Two lower panels */}
        <section className="water-lower-grid">
          <div className="water-chart-card">
            <div className="water-chart-heading">
              <div>
                <span className="water-eyebrow">
                  ADDITIONAL WATER NEED
                </span>

                <h2>Deficit & irrigation proxy</h2>

                <p>
                  Higher values indicate greater additional water demand
                  associated with rainfall deficit.
                </p>
              </div>

              <Droplets size={24} />
            </div>

            <div className="water-chart water-chart-small">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid
                    strokeDasharray="4 6"
                    vertical={false}
                    stroke="rgba(148, 197, 218, 0.12)"
                  />

                  <XAxis
                    dataKey="date"
                    minTickGap={30}
                    tick={{
                      fill: '#86a9bb',
                      fontSize: 11,
                    }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    tick={{
                      fill: '#86a9bb',
                      fontSize: 11,
                    }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    contentStyle={{
                      background: 'rgba(7, 28, 43, 0.96)',
                      border:
                        '1px solid rgba(111, 211, 237, 0.22)',
                      borderRadius: '12px',
                    }}
                  />

                  <Bar
                    dataKey="irrigation"
                    name="Water requirement proxy"
                    fill="#53cbe5"
                    radius={[5, 5, 0, 0]}
                  />

                  <Bar
                    dataKey="deficit"
                    name="Rainfall deficit"
                    fill="#8eb8c7"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="water-stress-card">
            <div className="water-chart-heading">
              <div>
                <span className="water-eyebrow">WATER CONDITIONS</span>
                <h2>Forecast distribution</h2>
                <p>
                  Model-assigned water-stress conditions across the
                  available period.
                </p>
              </div>

              <ShieldCheck size={24} />
            </div>

            <div className="stress-list">
              {stressDistribution.length ? (
                stressDistribution.map((item) => (
                  <div className="stress-row" key={item.stress}>
                    <div className="stress-row-name">
                      <span className="stress-dot" />
                      <strong>{item.stress}</strong>
                    </div>

                    <span className="stress-count">
                      {item.count}
                    </span>
                  </div>
                ))
              ) : (
                <div className="stress-empty">
                  No water-stress observations available.
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Scientific note */}
        <section className="water-note">
          <div className="water-note-icon">
            <Droplets size={20} />
          </div>

          <div>
            <span className="water-eyebrow">INTERPRETATION NOTE</span>

            <h3>
              This is a rainfall-deficit water requirement proxy.
            </h3>

            <p>
              The current pipeline compares forecast rainfall with
              historical normal rainfall and derives a rainfall-deficit
              proxy for agricultural water stress. It does not yet
              calculate FAO-56 reference ET₀, crop-specific Kc,
              soil-water balance or crop-calendar-specific irrigation
              demand.
            </p>

            <p>
              Therefore, the irrigation quantity shown here should be
              interpreted as an{' '}
              <strong>
                irrigation requirement proxy based on rainfall deficit
              </strong>{' '}
              rather than a crop-specific irrigation recommendation.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
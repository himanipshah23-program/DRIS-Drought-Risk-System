import React, { useEffect, useMemo, useState } from 'react';
import { getClimate, getRegions, getWaterData } from '../services/api';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  Flame,
  Snowflake,
  CloudRain,
  Droplets,
  ShieldAlert,
  Thermometer,
  Waves,
} from 'lucide-react';

export default function EnsoInsights() {
  const [regions, setRegions] = useState([]);
  const [selectedRegion, setSelectedRegion] = useState('');
  const [climate, setClimate] = useState([]);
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

    async function loadData() {
      try {
        setLoading(true);
        setError('');

        const [climateData, waterData] = await Promise.all([
          getClimate(selectedRegion),
          getWaterData(selectedRegion),
        ]);

        setClimate(climateData);
        setWater(waterData);
      } catch (err) {
        console.error(err);
        setError(err.message || 'Unable to load ENSO data.');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [selectedRegion]);

  const selectedRegionName =
    regions.find((r) => r.region_id === selectedRegion)?.region_name ||
    'Selected Region';

  const latest = climate.length ? climate[climate.length - 1] : null;

  /*
   * Real ONI history from the NOAA-derived climate dataset.
   */
  const oniData = useMemo(() => {
    return climate.map((row) => ({
      date: row.date?.slice(0, 7),
      oni: Number(row.oni_value),
      phase: row.oni_phase,
    }));
  }, [climate]);

  /*
   * Recent 60 observations for rainfall / ENSO relationship.
   */
  const impactData = useMemo(() => {
    return climate.slice(-60).map((row) => ({
      date: row.date?.slice(0, 7),
      oni: Number(row.oni_value),
      rainfall: Number(row.rainfall_mm),
      anomaly: Number(row.rainfall_anomaly_pct),
      temperature: Number(row.temperature_c),
      drought: row.drought_risk,
    }));
  }, [climate]);

  const waterImpactData = useMemo(() => {
    return water.slice(-60).map((row) => ({
      date: row.date?.slice(0, 7),
      deficit: Number(row.forecast_rainfall_deficit_mm) || 0,
      irrigation:
        Number(row.irrigation_requirement_proxy_mm) || 0,
      stress: row.water_stress,
    }));
  }, [water]);

  const phaseCounts = useMemo(() => {
    const counts = {};

    climate.forEach((row) => {
      const phase = row.oni_phase || 'Unknown';
      counts[phase] = (counts[phase] || 0) + 1;
    });

    return Object.entries(counts).map(([phase, count]) => ({
      phase,
      count,
    }));
  }, [climate]);

  const currentPhase = latest?.oni_phase || 'Unknown';
  const currentONI =
    latest?.oni_value === null || latest?.oni_value === undefined
      ? null
      : Number(latest.oni_value);

  const isElNino = currentPhase === 'El Niño';
  const isLaNina = currentPhase === 'La Niña';

  if (loading && !climate.length) {
    return (
      <div className="page-container">
        <div className="page-header">
          <h2 className="page-title">
            El Niño-Southern Oscillation (ENSO) Dynamics
          </h2>
          <p className="page-subtitle">
            Loading NOAA-derived ONI and climate data...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="card">
          <h2>ENSO Data Error</h2>
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">

      {/* Header */}
      <div className="page-header">
        <div>
          <div
            style={{
              color: '#6366f1',
              fontSize: '0.75rem',
              fontWeight: 800,
              letterSpacing: '0.1em',
              marginBottom: '8px',
            }}
          >
            OCEAN-ATMOSPHERIC TELECONNECTIONS
          </div>

          <h2 className="page-title">
            El Niño-Southern Oscillation (ENSO) Dynamics
          </h2>

          <p className="page-subtitle">
            NOAA-derived Oceanic Niño Index (ONI) linked with regional
            rainfall, drought and water-stress observations.
          </p>
        </div>
      </div>

      {/* Region selector */}
      <div
        className="card"
        style={{
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '15px',
          flexWrap: 'wrap',
        }}
      >
        <strong>Agro-Climatic Region</strong>

        <select
          value={selectedRegion}
          onChange={(e) => setSelectedRegion(e.target.value)}
          style={{
            padding: '10px',
            minWidth: '320px',
            background: '#111827',
            color: '#fff',
            border: '1px solid #334155',
            borderRadius: '8px',
          }}
        >
          {regions.map((region) => (
            <option key={region.region_id} value={region.region_id}>
              {region.region_name}
            </option>
          ))}
        </select>
      </div>

      {/* Current ENSO status */}
      <div
        className="card"
        style={{
          marginBottom: '20px',
          borderLeft: `4px solid ${
            isElNino
              ? '#f97316'
              : isLaNina
              ? '#38bdf8'
              : '#94a3b8'
          }`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          {isElNino ? (
            <Flame size={28} />
          ) : isLaNina ? (
            <Snowflake size={28} />
          ) : (
            <Waves size={28} />
          )}

          <div>
            <h3 style={{ margin: 0 }}>
              Current ENSO Phase: {currentPhase}
            </h3>

            <p
              style={{
                color: '#94a3b8',
                marginTop: '5px',
              }}
            >
              Latest available ONI value:{' '}
              <strong>
                {currentONI === null
                  ? 'N/A'
                  : `${currentONI.toFixed(2)}°C`}
              </strong>
            </p>
          </div>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid-cards-6 mb-4">

        <div className="kpi-metric-box">
          <div className="kpi-top-label">
            <span>Latest ONI</span>
            <Waves size={16} />
          </div>

          <div className="kpi-big-number">
            {currentONI === null
              ? '—'
              : currentONI.toFixed(2)}
          </div>

          <div className="kpi-trend-pill">
            Oceanic Niño Index
          </div>
        </div>

        <div className="kpi-metric-box">
          <div className="kpi-top-label">
            <span>ENSO Phase</span>
            {isElNino ? (
              <Flame size={16} />
            ) : (
              <Snowflake size={16} />
            )}
          </div>

          <div
            className="kpi-big-number"
            style={{ fontSize: '1.3rem' }}
          >
            {currentPhase}
          </div>

          <div className="kpi-trend-pill">
            Latest observation
          </div>
        </div>

        <div className="kpi-metric-box">
          <div className="kpi-top-label">
            <span>Rainfall</span>
            <CloudRain size={16} />
          </div>

          <div className="kpi-big-number">
            {latest?.rainfall_mm == null
              ? '—'
              : `${Number(latest.rainfall_mm).toFixed(1)} mm`}
          </div>

          <div className="kpi-trend-pill">
            Latest monthly observation
          </div>
        </div>

        <div className="kpi-metric-box">
          <div className="kpi-top-label">
            <span>Rainfall Anomaly</span>
            <CloudRain size={16} />
          </div>

          <div className="kpi-big-number">
            {latest?.rainfall_anomaly_pct == null
              ? '—'
              : `${Number(
                  latest.rainfall_anomaly_pct
                ).toFixed(1)}%`}
          </div>

          <div className="kpi-trend-pill">
            Relative to historical normal
          </div>
        </div>

        <div className="kpi-metric-box">
          <div className="kpi-top-label">
            <span>Drought Risk</span>
            <ShieldAlert size={16} />
          </div>

          <div
            className="kpi-big-number"
            style={{ fontSize: '1.2rem' }}
          >
            {latest?.drought_risk || 'N/A'}
          </div>

          <div className="kpi-trend-pill">
            Latest classification
          </div>
        </div>

        <div className="kpi-metric-box">
          <div className="kpi-top-label">
            <span>Temperature</span>
            <Thermometer size={16} />
          </div>

          <div className="kpi-big-number">
            {latest?.temperature_c == null
              ? '—'
              : `${Number(latest.temperature_c).toFixed(1)}°C`}
          </div>

          <div className="kpi-trend-pill">
            Latest observation
          </div>
        </div>
      </div>

      {/* Physical cascade */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <h3>ENSO → Climate → Drought → Water Cascade</h3>

        <p
          style={{
            color: '#94a3b8',
            marginBottom: '20px',
          }}
        >
          The project's analytical workflow connects the NOAA ONI
          signal with regional climate observations and downstream
          drought/water indicators.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns:
              'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '12px',
          }}
        >
          <div className="kpi-metric-box">
            <div className="kpi-top-label">
              1. ENSO Signal
            </div>

            <div
              style={{
                fontWeight: 700,
                fontSize: '1.1rem',
              }}
            >
              {currentPhase}
            </div>

            <div
              style={{
                color: '#94a3b8',
                fontSize: '0.8rem',
              }}
            >
              ONI: {currentONI?.toFixed(2) ?? '—'}
            </div>
          </div>

          <div className="kpi-metric-box">
            <div className="kpi-top-label">
              2. Rainfall Response
            </div>

            <div
              style={{
                fontWeight: 700,
                fontSize: '1.1rem',
              }}
            >
              {latest?.rainfall_anomaly_pct == null
                ? '—'
                : `${Number(
                    latest.rainfall_anomaly_pct
                  ).toFixed(1)}%`}
            </div>

            <div
              style={{
                color: '#94a3b8',
                fontSize: '0.8rem',
              }}
            >
              Rainfall anomaly
            </div>
          </div>

          <div className="kpi-metric-box">
            <div className="kpi-top-label">
              3. Drought Response
            </div>

            <div
              style={{
                fontWeight: 700,
                fontSize: '1.1rem',
              }}
            >
              {latest?.drought_risk || '—'}
            </div>

            <div
              style={{
                color: '#94a3b8',
                fontSize: '0.8rem',
              }}
            >
              SPI-3 based classification
            </div>
          </div>

          <div className="kpi-metric-box">
            <div className="kpi-top-label">
              4. Water Response
            </div>

            <div
              style={{
                fontWeight: 700,
                fontSize: '1.1rem',
              }}
            >
              {water.length
                ? water[water.length - 1]?.water_stress
                : '—'}
            </div>

            <div
              style={{
                color: '#94a3b8',
                fontSize: '0.8rem',
              }}
            >
              Forecast water stress
            </div>
          </div>
        </div>
      </div>

      {/* ONI history */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <h2>NOAA ONI Historical Timeline</h2>

        <p
          style={{
            color: '#94a3b8',
            marginBottom: '20px',
          }}
        >
          Oceanic Niño Index values used to classify El Niño,
          La Niña and Neutral conditions.
        </p>

        <div style={{ width: '100%', height: '400px' }}>
          <ResponsiveContainer>
            <LineChart data={oniData}>
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis
                dataKey="date"
                minTickGap={40}
              />

              <YAxis />

              <Tooltip />

              <Legend />

              <Line
                type="monotone"
                dataKey="oni"
                name="ONI (°C)"
                stroke="#6366f1"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ONI phase distribution */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <h2>ENSO Phase Distribution</h2>

        <p
          style={{
            color: '#94a3b8',
            marginBottom: '20px',
          }}
        >
          Historical number of observations assigned to each ENSO
          phase.
        </p>

        <div style={{ width: '100%', height: '350px' }}>
          <ResponsiveContainer>
            <BarChart data={phaseCounts}>
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis dataKey="phase" />

              <YAxis allowDecimals={false} />

              <Tooltip />

              <Bar
                dataKey="count"
                name="Observations"
                fill="#6366f1"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ENSO and rainfall */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <h2>ENSO & Regional Rainfall Relationship</h2>

        <p
          style={{
            color: '#94a3b8',
            marginBottom: '20px',
          }}
        >
          Recent climate observations showing ONI alongside regional
          rainfall and rainfall anomaly.
        </p>

        <div style={{ width: '100%', height: '400px' }}>
          <ResponsiveContainer>
            <LineChart data={impactData}>
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis
                dataKey="date"
                minTickGap={30}
              />

              <YAxis />

              <Tooltip />

              <Legend />

              <Line
                type="monotone"
                dataKey="oni"
                name="ONI"
                stroke="#a78bfa"
                yAxisId="left"
                dot={false}
              />

              <Line
                type="monotone"
                dataKey="rainfall"
                name="Rainfall (mm)"
                stroke="#38bdf8"
                yAxisId="right"
                dot={false}
              />

              <YAxis
                yAxisId="right"
                orientation="right"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Water impact */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <h2>Downstream Water Impact</h2>

        <p
          style={{
            color: '#94a3b8',
            marginBottom: '20px',
          }}
        >
          Forecast rainfall deficit and irrigation requirement proxy
          associated with the selected region.
        </p>

        <div style={{ width: '100%', height: '380px' }}>
          <ResponsiveContainer>
            <BarChart data={waterImpactData}>
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis
                dataKey="date"
                minTickGap={30}
              />

              <YAxis />

              <Tooltip />

              <Legend />

              <Bar
                dataKey="deficit"
                name="Rainfall Deficit (mm)"
                fill="#fb7185"
              />

              <Bar
                dataKey="irrigation"
                name="Irrigation Requirement Proxy (mm)"
                fill="#34d399"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <p
          style={{
            color: '#94a3b8',
            marginTop: '15px',
          }}
        >
          The irrigation quantity is a rainfall-deficit proxy, not a
          crop-specific irrigation prescription.
        </p>
      </div>

      {/* Methodology */}
      <div className="card">
        <h2>ENSO Methodology</h2>

        <p>
          ONI observations are sourced from the NOAA Climate
          Prediction Center and integrated with the project's
          regional climate dataset.
        </p>

        <p style={{ marginTop: '10px' }}>
          ENSO phase classification used in the project is:
        </p>

        <ul style={{ color: '#cbd5e1', lineHeight: 1.8 }}>
          <li>
            <strong>El Niño:</strong> ONI ≥ +0.5°C
          </li>
          <li>
            <strong>La Niña:</strong> ONI ≤ −0.5°C
          </li>
          <li>
            <strong>Neutral:</strong> between those thresholds
          </li>
        </ul>

        <p
          style={{
            color: '#94a3b8',
            marginTop: '12px',
          }}
        >
          The dashboard shows observed relationships between ENSO,
          rainfall, drought and water-stress variables. It does not
          claim that ENSO alone causes every regional drought event.
        </p>
      </div>
    </div>
  );
}
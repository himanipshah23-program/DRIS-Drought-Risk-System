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
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  Droplets,
  CloudRain,
  AlertTriangle,
  ShieldCheck,
  Calendar,
} from 'lucide-react';

const SEASONS = [
  { id: 'kharif', label: 'Kharif Season (Monsoon / Autumn)' },
  { id: 'rabi', label: 'Rabi Season (Winter / Spring)' },
  { id: 'zaid', label: 'Zaid Season (Summer / Inter-crop)' },
  { id: 'annual', label: 'Annual / Full Cycle' },
];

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
        setWater(data);
      } catch (err) {
        console.error(err);
        setError(err.message || 'Unable to load water data.');
      } finally {
        setLoading(false);
      }
    }

    loadWater();
  }, [selectedRegion]);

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
        (sum, row) => sum + (Number(row.predicted_rainfall_mm) || 0),
        0
      ) / water.length;

    const normal =
      water.reduce(
        (sum, row) => sum + (Number(row.normal_rainfall_mm) || 0),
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

  if (loading && !water.length) {
    return (
      <div className="page-container">
        <div className="page-header">
          <h2 className="page-title">
            Agricultural Water Stress Assessment
          </h2>
          <p className="page-subtitle">
            Loading real rainfall-deficit and water-stress data...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="card">
          <h2>Water Data Error</h2>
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
              color: '#10b981',
              fontSize: '0.75rem',
              fontWeight: 800,
              letterSpacing: '0.1em',
              marginBottom: '8px',
            }}
          >
            AGRICULTURAL WATER REQUIREMENT
          </div>

          <h2 className="page-title">
            Rainfall Deficit & Water Stress Assessment
          </h2>

          <p className="page-subtitle">
            Forecast rainfall deficit, irrigation proxy and agricultural
            water-stress assessment derived from the project climate model.
          </p>
        </div>
      </div>

      {/* Controls */}
      <div
        className="card"
        style={{
          marginBottom: '20px',
          display: 'flex',
          gap: '20px',
          alignItems: 'center',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <label
            style={{
              display: 'block',
              marginBottom: '7px',
              color: '#94a3b8',
            }}
          >
            Agro-Climatic Region
          </label>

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

        <div>
          <label
            style={{
              display: 'block',
              marginBottom: '7px',
              color: '#94a3b8',
            }}
          >
            <Calendar size={14} style={{ marginRight: '5px' }} />
            Analysis Period
          </label>

          <select
            value={selectedSeason}
            onChange={(e) => setSelectedSeason(e.target.value)}
            style={{
              padding: '10px',
              minWidth: '280px',
              background: '#111827',
              color: '#fff',
              border: '1px solid #334155',
              borderRadius: '8px',
            }}
          >
            {SEASONS.map((season) => (
              <option key={season.id} value={season.id}>
                {season.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Scientific disclaimer */}
      <div
        className="card"
        style={{
          marginBottom: '20px',
          borderLeft: '4px solid #10b981',
        }}
      >
        <h3>Water Requirement Proxy</h3>

        <p>
          This module uses the project's forecast rainfall deficit as a
          proxy for agricultural water stress.
        </p>

        <p style={{ color: '#94a3b8', marginTop: '10px' }}>
          It is <strong>not</strong> a crop-specific irrigation
          prescription because crop type, crop coefficient (Kc), ET₀,
          soil properties and crop calendar have not been modelled in
          the current pipeline.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid-cards-6 mb-4">

        <div className="kpi-metric-box">
          <div className="kpi-top-label">
            <span>Predicted Rainfall</span>
            <CloudRain size={16} className="text-accent" />
          </div>

          <div className="kpi-big-number">
            {summary.predicted.toFixed(1)}
            <span style={{ fontSize: '0.8rem' }}> mm</span>
          </div>

          <div className="kpi-trend-pill trend-info">
            Mean forecast
          </div>
        </div>

        <div className="kpi-metric-box">
          <div className="kpi-top-label">
            <span>Normal Rainfall</span>
            <CloudRain size={16} className="text-muted" />
          </div>

          <div className="kpi-big-number">
            {summary.normal.toFixed(1)}
            <span style={{ fontSize: '0.8rem' }}> mm</span>
          </div>

          <div className="kpi-trend-pill trend-info">
            Historical normal
          </div>
        </div>

        <div className="kpi-metric-box">
          <div className="kpi-top-label">
            <span>Rainfall Deficit</span>
            <AlertTriangle size={16} className="text-danger" />
          </div>

          <div className="kpi-big-number text-danger">
            {summary.deficit.toFixed(1)}
            <span style={{ fontSize: '0.8rem' }}> mm</span>
          </div>

          <div className="kpi-trend-pill trend-danger">
            Forecast minus normal
          </div>
        </div>

        <div className="kpi-metric-box">
          <div className="kpi-top-label">
            <span>Water Deficit</span>
            <Droplets size={16} className="text-warning" />
          </div>

          <div className="kpi-big-number">
            {latest?.water_deficit_pct == null
              ? '—'
              : `${Number(latest.water_deficit_pct).toFixed(1)}%`}
          </div>

          <div className="kpi-trend-pill trend-warning">
            Latest forecast period
          </div>
        </div>

        <div className="kpi-metric-box">
          <div className="kpi-top-label">
            <span>Irrigation Proxy</span>
            <Droplets size={16} className="text-accent" />
          </div>

          <div className="kpi-big-number">
            {summary.irrigation.toFixed(1)}
            <span style={{ fontSize: '0.8rem' }}> mm</span>
          </div>

          <div className="kpi-trend-pill trend-info">
            Rainfall-deficit proxy
          </div>
        </div>

        <div className="kpi-metric-box">
          <div className="kpi-top-label">
            <span>Latest Water Stress</span>
            <ShieldCheck size={16} className="text-success" />
          </div>

          <div
            className="kpi-big-number"
            style={{ fontSize: '1.2rem' }}
          >
            {latest?.water_stress || 'N/A'}
          </div>

          <div className="kpi-trend-pill trend-warning">
            Latest model assessment
          </div>
        </div>
      </div>

      {/* Main chart */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <h2>Forecast Rainfall vs Normal</h2>

        <p style={{ color: '#94a3b8', marginBottom: '20px' }}>
          {selectedRegionName} — forecast-period rainfall compared with
          historical normal rainfall.
        </p>

        <div style={{ width: '100%', height: '400px' }}>
          <ResponsiveContainer>
            <LineChart data={chartData}>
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
                dataKey="predicted"
                name="Predicted Rainfall"
                stroke="#38bdf8"
                strokeWidth={2}
                dot={false}
              />

              <Line
                type="monotone"
                dataKey="normal"
                name="Normal Rainfall"
                stroke="#f59e0b"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Deficit / irrigation chart */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <h2>Rainfall Deficit & Irrigation Proxy</h2>

        <p style={{ color: '#94a3b8', marginBottom: '20px' }}>
          Positive irrigation-proxy values indicate additional water
          demand associated with the rainfall deficit.
        </p>

        <div style={{ width: '100%', height: '400px' }}>
          <ResponsiveContainer>
            <BarChart data={chartData}>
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
                fill="#38bdf8"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Water stress distribution */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <h2>Water Stress Distribution</h2>

        <p style={{ color: '#94a3b8', marginBottom: '20px' }}>
          Distribution of model-assigned water-stress categories during
          the available forecast period.
        </p>

        <div style={{ width: '100%', height: '350px' }}>
          <ResponsiveContainer>
            <BarChart data={stressDistribution}>
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis dataKey="stress" />

              <YAxis allowDecimals={false} />

              <Tooltip />

              <Bar
                dataKey="count"
                name="Forecast observations"
                fill="#10b981"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Methodology */}
      <div className="card">
        <h2>Methodology & Limitations</h2>

        <p>
          The water-stress pipeline compares ENSO-enhanced predicted
          rainfall with historical normal rainfall and derives a
          rainfall-deficit proxy. The resulting values are classified
          into water-stress categories.
        </p>

        <p style={{ marginTop: '12px' }}>
          <strong>Current limitation:</strong> the project does not yet
          calculate FAO-56 reference ET₀, crop-specific Kc, soil-water
          balance or crop-calendar-specific irrigation demand.
        </p>

        <p
          style={{
            color: '#94a3b8',
            marginTop: '12px',
          }}
        >
          Therefore, the irrigation quantity displayed here should be
          described in your PBL report as an{' '}
          <strong>irrigation requirement proxy based on rainfall
          deficit</strong>, rather than a crop-specific irrigation
          recommendation.
        </p>
      </div>
    </div>
  );
}
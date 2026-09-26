import React, { useEffect, useMemo, useState } from 'react';
import { getClimate, getForecast, getRegions } from '../services/api';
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

        setClimate(climateData);
        setForecast(forecastData);
      } catch (err) {
        console.error(err);
        setError(err.message || 'Unable to load drought data.');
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

  const chartData = useMemo(() => {
    return climate
      .filter((row) => row.spi_3 !== null && row.spi_3 !== undefined)
      .slice(-60)
      .map((row) => ({
        date: row.date?.slice(0, 7),
        spi: Number(row.spi_3),
        anomaly: Number(row.rainfall_anomaly_pct),
        rainfall: Number(row.rainfall_mm),
        temperature: Number(row.temperature_c),
      }));
  }, [climate]);

  const droughtCounts = useMemo(() => {
    const counts = {};

    climate.forEach((row) => {
      const risk = row.drought_risk || 'Unknown';
      counts[risk] = (counts[risk] || 0) + 1;
    });

    return Object.entries(counts).map(([risk, count]) => ({
      risk,
      count,
    }));
  }, [climate]);

  const forecastSummary = useMemo(() => {
    if (!forecast.length) return null;

    const predicted = forecast.reduce(
      (sum, row) => sum + (Number(row.predicted_rainfall_mm) || 0),
      0
    );

    const normal = forecast.reduce(
      (sum, row) => sum + (Number(row.normal_rainfall_mm) || 0),
      0
    );

    return {
      predicted,
      normal,
      difference: predicted - normal,
    };
  }, [forecast]);

  if (loading && !climate.length) {
    return (
      <div className="page-container">
        <div className="page-header">
          <h2 className="page-title">
            Standardized Drought Surveillance
          </h2>
          <p className="page-subtitle">
            Loading real drought-risk and SPI data...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="card">
          <h2>Drought Data Error</h2>
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  const spi = latest?.spi_3;
  const anomaly = latest?.rainfall_anomaly_pct;
  const temperature = latest?.temperature_c;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <div
            style={{
              color: '#f59e0b',
              fontSize: '0.75rem',
              fontWeight: 800,
              letterSpacing: '0.1em',
              marginBottom: '8px',
            }}
          >
            DROUGHT RISK & VULNERABILITY INTELLIGENCE
          </div>

          <h2 className="page-title">
            Standardized Drought Surveillance
          </h2>

          <p className="page-subtitle">
            SPI-3, rainfall anomaly and drought-risk assessment derived from
            the project's historical climate dataset.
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

      {/* Data status */}
      <div
        className="card"
        style={{
          marginBottom: '20px',
          borderLeft: '4px solid #f59e0b',
        }}
      >
        <h3>Real Drought Assessment</h3>
        <p>
          The values below are calculated from the project's rainfall
          anomaly, SPI-3 and drought-risk pipeline for{' '}
          <strong>{selectedRegionName}</strong>.
        </p>

        <p style={{ color: '#94a3b8', marginTop: '8px' }}>
          Historical period: 1981–2025. SPI-3 is based on three-month
          accumulated rainfall.
        </p>
      </div>

      {/* KPI cards */}
      <div className="grid-cards-6 mb-4">
        <div className="kpi-metric-box">
          <div className="kpi-top-label">
            Latest Drought Risk
          </div>

          <div
            className="kpi-big-number"
            style={{
              color:
                latest?.drought_risk === 'Extreme Risk'
                  ? '#ef4444'
                  : latest?.drought_risk === 'High Risk'
                  ? '#fb7185'
                  : latest?.drought_risk === 'Moderate Risk'
                  ? '#f59e0b'
                  : '#4ade80',
            }}
          >
            {latest?.drought_risk || 'N/A'}
          </div>

          <div className="kpi-trend-pill">
            {latest?.date || '—'}
          </div>
        </div>

        <div className="kpi-metric-box">
          <div className="kpi-top-label">
            SPI-3
          </div>

          <div className="kpi-big-number">
            {spi === null || spi === undefined
              ? '—'
              : Number(spi).toFixed(2)}
          </div>

          <div className="kpi-trend-pill">
            3-month precipitation index
          </div>
        </div>

        <div className="kpi-metric-box">
          <div className="kpi-top-label">
            Rainfall Anomaly
          </div>

          <div className="kpi-big-number">
            {anomaly === null || anomaly === undefined
              ? '—'
              : `${Number(anomaly).toFixed(1)}%`}
          </div>

          <div className="kpi-trend-pill">
            Latest monthly anomaly
          </div>
        </div>

        <div className="kpi-metric-box">
          <div className="kpi-top-label">
            Temperature
          </div>

          <div className="kpi-big-number">
            {temperature === null || temperature === undefined
              ? '—'
              : `${Number(temperature).toFixed(1)}°C`}
          </div>

          <div className="kpi-trend-pill">
            Latest observation
          </div>
        </div>

        <div className="kpi-metric-box">
          <div className="kpi-top-label">
            Forecast Records
          </div>

          <div className="kpi-big-number">
            {forecast.length}
          </div>

          <div className="kpi-trend-pill">
            2019–2025 test period
          </div>
        </div>

        <div className="kpi-metric-box">
          <div className="kpi-top-label">
            Climate Records
          </div>

          <div className="kpi-big-number">
            {climate.length}
          </div>

          <div className="kpi-trend-pill">
            Historical observations
          </div>
        </div>
      </div>

      {/* SPI chart */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <h2>SPI-3 Drought Timeline</h2>

        <p style={{ color: '#94a3b8', marginBottom: '20px' }}>
          Recent 60 valid SPI-3 observations for {selectedRegionName}.
        </p>

        <div style={{ width: '100%', height: '380px' }}>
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
                dataKey="spi"
                name="SPI-3"
                stroke="#f59e0b"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Rainfall anomaly */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <h2>Rainfall Anomaly</h2>

        <p style={{ color: '#94a3b8', marginBottom: '20px' }}>
          Monthly rainfall deviation from the regional historical normal.
        </p>

        <div style={{ width: '100%', height: '380px' }}>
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
                dataKey="anomaly"
                name="Rainfall Anomaly (%)"
                fill="#38bdf8"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Drought risk distribution */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <h2>Drought Risk Distribution</h2>

        <p style={{ color: '#94a3b8', marginBottom: '20px' }}>
          Number of historical observations assigned to each drought-risk
          category.
        </p>

        <div style={{ width: '100%', height: '350px' }}>
          <ResponsiveContainer>
            <BarChart data={droughtCounts}>
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis dataKey="risk" />

              <YAxis allowDecimals={false} />

              <Tooltip />

              <Bar
                dataKey="count"
                name="Observations"
                fill="#f59e0b"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Forecast connection */}
      {forecastSummary && (
        <div className="card" style={{ marginBottom: '20px' }}>
          <h2>Forecast Rainfall Context</h2>

          <p style={{ color: '#94a3b8' }}>
            ENSO-enhanced rainfall predictions available for this region.
          </p>

          <div className="grid-cards-3" style={{ marginTop: '20px' }}>
            <div className="kpi-metric-box">
              <div className="kpi-top-label">
                Predicted Rainfall
              </div>

              <div className="kpi-big-number">
                {forecastSummary.predicted.toFixed(0)} mm
              </div>
            </div>

            <div className="kpi-metric-box">
              <div className="kpi-top-label">
                Normal Rainfall
              </div>

              <div className="kpi-big-number">
                {forecastSummary.normal.toFixed(0)} mm
              </div>
            </div>

            <div className="kpi-metric-box">
              <div className="kpi-top-label">
                Forecast Difference
              </div>

              <div className="kpi-big-number">
                {forecastSummary.difference >= 0 ? '+' : ''}
                {forecastSummary.difference.toFixed(0)} mm
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Methodology note */}
      <div className="card">
        <h2>Methodology</h2>

        <p>
          Drought risk is assessed primarily using SPI-3, supported by
          rainfall anomaly information. The SPI-3 calculation uses
          three-month accumulated precipitation and a gamma-distribution
          approach followed by transformation to the standard normal scale.
        </p>

        <p style={{ color: '#94a3b8', marginTop: '12px' }}>
          The displayed drought categories are project-defined thresholds
          and should be interpreted as an analytical risk classification,
          not an official government drought declaration.
        </p>
      </div>
    </div>
  );
}
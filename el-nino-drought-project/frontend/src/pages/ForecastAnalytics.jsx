import React, { useEffect, useMemo, useState } from 'react';
import { getForecast, getRegions } from '../services/api';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

export default function ForecastAnalytics() {
  const [regions, setRegions] = useState([]);
  const [selectedRegion, setSelectedRegion] = useState('');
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
        setError(err.message);
      }
    }

    loadRegions();
  }, []);

  useEffect(() => {
    if (!selectedRegion) return;

    async function loadForecast() {
      try {
        setLoading(true);
        setError('');

        const data = await getForecast(selectedRegion);
        setForecast(data);
      } catch (err) {
        console.error(err);
        setError(err.message || 'Unable to load forecast data.');
      } finally {
        setLoading(false);
      }
    }

    loadForecast();
  }, [selectedRegion]);

  const selectedRegionName =
    regions.find((r) => r.region_id === selectedRegion)?.region_name ||
    'Selected Region';

  const chartData = useMemo(() => {
    return forecast.map((row) => ({
      date: row.date?.slice(0, 7),
      actual: Number(row.rainfall_mm),
      predicted: Number(row.predicted_rainfall_mm),
      normal: Number(row.normal_rainfall_mm),
    }));
  }, [forecast]);

  const metrics = useMemo(() => {
    if (!forecast.length) {
      return {
        actual: 0,
        predicted: 0,
        normal: 0,
        mae: 0,
        wape: 0,
      };
    }

    let absoluteError = 0;
    let absoluteActual = 0;
    let actualTotal = 0;
    let predictedTotal = 0;
    let normalTotal = 0;

    forecast.forEach((row) => {
      const actual = Number(row.rainfall_mm) || 0;
      const predicted = Number(row.predicted_rainfall_mm) || 0;
      const normal = Number(row.normal_rainfall_mm) || 0;

      absoluteError += Math.abs(actual - predicted);
      absoluteActual += Math.abs(actual);
      actualTotal += actual;
      predictedTotal += predicted;
      normalTotal += normal;
    });

    return {
      actual: actualTotal,
      predicted: predictedTotal,
      normal: normalTotal,
      mae: absoluteError / forecast.length,
      wape: absoluteActual
        ? (absoluteError / absoluteActual) * 100
        : 0,
    };
  }, [forecast]);

  const recentRows = [...forecast].slice(-12).reverse();

  if (loading && !forecast.length) {
    return (
      <div className="page-container">
        <div className="page-header">
          <h2 className="page-title">Meteorological Projection Engine</h2>
          <p className="page-subtitle">Loading trained-model forecast data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="card">
          <h2>Forecast Error</h2>
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <div
            style={{
              color: '#38bdf8',
              fontSize: '0.75rem',
              fontWeight: 800,
              letterSpacing: '0.1em',
              marginBottom: '8px',
            }}
          >
            TIME-SERIES FORECAST ANALYTICS
          </div>

          <h2 className="page-title">
            Meteorological Projection Engine
          </h2>

          <p className="page-subtitle">
            ENSO-enhanced rainfall forecasting using historical climate
            observations and time-series features.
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

      {/* Data information */}
      <div
        className="card"
        style={{
          marginBottom: '20px',
          borderLeft: '4px solid #38bdf8',
        }}
      >
        <h3>Real Model Forecast Data</h3>
        <p>
          This page now uses the rainfall predictions generated by the
          project's ENSO-enhanced Random Forest model. The available
          evaluation period is <strong>2019–2025</strong>.
        </p>
        <p style={{ color: '#94a3b8', marginTop: '8px' }}>
          This is a test-period forecast dataset, not a fabricated
          2026–2027 future forecast.
        </p>
      </div>

      {/* KPI cards */}
      <div className="grid-cards-4 mb-4">
        <div className="kpi-metric-box">
          <div className="kpi-top-label">
            Actual Rainfall
          </div>
          <div className="kpi-big-number">
            {metrics.actual.toFixed(0)}
            <span style={{ fontSize: '0.8rem' }}> mm</span>
          </div>
          <div className="kpi-trend-pill">
            Test-period cumulative
          </div>
        </div>

        <div className="kpi-metric-box">
          <div className="kpi-top-label">
            Predicted Rainfall
          </div>
          <div className="kpi-big-number">
            {metrics.predicted.toFixed(0)}
            <span style={{ fontSize: '0.8rem' }}> mm</span>
          </div>
          <div className="kpi-trend-pill">
            ENSO-enhanced model
          </div>
        </div>

        <div className="kpi-metric-box">
          <div className="kpi-top-label">
            MAE
          </div>
          <div className="kpi-big-number">
            {metrics.mae.toFixed(1)}
            <span style={{ fontSize: '0.8rem' }}> mm</span>
          </div>
          <div className="kpi-trend-pill">
            Region-specific test data
          </div>
        </div>

        <div className="kpi-metric-box">
          <div className="kpi-top-label">
            WAPE
          </div>
          <div className="kpi-big-number">
            {metrics.wape.toFixed(1)}
            <span style={{ fontSize: '0.8rem' }}>%</span>
          </div>
          <div className="kpi-trend-pill">
            Forecast error metric
          </div>
        </div>
      </div>

      {/* Main chart */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <h2>Observed vs Predicted Rainfall</h2>

        <p style={{ color: '#94a3b8', marginBottom: '20px' }}>
          {selectedRegionName} — monthly rainfall during the 2019–2025
          test period.
        </p>

        <div style={{ width: '100%', height: '420px' }}>
          <ResponsiveContainer>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis
                dataKey="date"
                minTickGap={30}
              />

              <YAxis
                label={{
                  value: 'Rainfall (mm)',
                  angle: -90,
                  position: 'insideLeft',
                }}
              />

              <Tooltip />

              <Legend />

              <Line
                type="monotone"
                dataKey="actual"
                name="Observed Rainfall"
                stroke="#38bdf8"
                strokeWidth={2}
                dot={false}
              />

              <Line
                type="monotone"
                dataKey="predicted"
                name="Predicted Rainfall"
                stroke="#f59e0b"
                strokeWidth={2}
                dot={false}
              />

              <Line
                type="monotone"
                dataKey="normal"
                name="Normal Rainfall"
                stroke="#94a3b8"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Model comparison */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <h2>Forecast Model Evaluation</h2>

        <p style={{ color: '#94a3b8' }}>
          Chronological test-period comparison between the baseline rainfall
          model and the ENSO-enhanced model.
        </p>

        <div style={{ overflowX: 'auto', marginTop: '20px' }}>
          <table>
            <thead>
              <tr>
                <th>Model</th>
                <th>MAE (mm)</th>
                <th>RMSE (mm)</th>
                <th>WAPE</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td>Baseline Climate Model</td>
                <td>40.924</td>
                <td>71.646</td>
                <td>49.40%</td>
              </tr>

              <tr>
                <td>
                  <strong>ENSO-Enhanced Model</strong>
                </td>
                <td>40.697</td>
                <td>71.165</td>
                <td>49.12%</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p
          style={{
            color: '#94a3b8',
            marginTop: '15px',
            fontSize: '0.9rem',
          }}
        >
          Evaluation period: 2019–2025. The ENSO-enhanced model showed a
          modest improvement over the baseline on this selected test period.
        </p>
      </div>

      {/* Recent records */}
      <div className="card">
        <h2>Latest Forecast Records</h2>

        <div style={{ overflowX: 'auto', marginTop: '15px' }}>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Region</th>
                <th>Observed (mm)</th>
                <th>Predicted (mm)</th>
                <th>Normal (mm)</th>
                <th>ONI</th>
                <th>ENSO Phase</th>
              </tr>
            </thead>

            <tbody>
              {recentRows.map((row, index) => (
                <tr key={`${row.date}-${index}`}>
                  <td>{row.date}</td>
                  <td>{row.region_name}</td>
                  <td>{Number(row.rainfall_mm).toFixed(1)}</td>
                  <td>{Number(row.predicted_rainfall_mm).toFixed(1)}</td>
                  <td>{Number(row.normal_rainfall_mm).toFixed(1)}</td>
                  <td>{Number(row.oni_value).toFixed(2)}</td>
                  <td>{row.oni_phase}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
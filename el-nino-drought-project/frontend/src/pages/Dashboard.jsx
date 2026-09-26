import React, { useEffect, useState } from 'react';
import {
  getSummary,
  getRegions,
  getClimate,
  getForecast,
  getWaterData,
} from '../services/api';

function getRiskClass(value = '') {
  const text = String(value).toLowerCase();

  if (text.includes('high') || text.includes('severe')) {
    return 'badge-severe';
  }

  if (text.includes('moderate')) {
    return 'badge-moderate';
  }

  if (text.includes('low') || text.includes('normal')) {
    return 'badge-normal';
  }

  return 'badge-neutral';
}

function formatNumber(value, decimals = 1) {
  if (value === null || value === undefined || value === '') {
    return '—';
  }

  const number = Number(value);

  if (Number.isNaN(number)) {
    return '—';
  }

  return number.toFixed(decimals);
}

function StatusBadge({ children, className = '' }) {
  return (
    <span className={`metric-status ${className}`}>
      {children}
    </span>
  );
}

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [regions, setRegions] = useState([]);
  const [climate, setClimate] = useState([]);
  const [forecast, setForecast] = useState([]);
  const [water, setWater] = useState([]);
  const [region, setRegion] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadData(selectedRegion = '') {
    try {
      setLoading(true);
      setError('');

      const [
        summaryData,
        regionData,
        climateData,
        forecastData,
        waterData,
      ] = await Promise.all([
        getSummary(),
        getRegions(),
        getClimate(selectedRegion),
        getForecast(selectedRegion),
        getWaterData(selectedRegion),
      ]);

      setSummary(summaryData);
      setRegions(regionData);
      setClimate(climateData);
      setForecast(forecastData);
      setWater(waterData);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Unable to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData(region);
  }, [region]);

  if (loading) {
    return (
      <div className="page-container">
        <div className="feedback-container">
          <div className="feedback-spinner">⟳</div>
          <div className="feedback-title">
            Loading drought intelligence...
          </div>
          <div className="feedback-message">
            Fetching climate, ENSO, forecast and water-stress data.
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="feedback-container">
          <div className="feedback-title">Dashboard unavailable</div>
          <div className="feedback-message">{error}</div>

          <button
            className="btn-feedback-retry"
            onClick={() => loadData(region)}
          >
            ↻ Retry
          </button>
        </div>
      </div>
    );
  }

  const latestEnso =
    summary?.enso_phases &&
    Object.entries(summary.enso_phases).sort((a, b) => b[1] - a[1])[0];

  const latestDrought =
    summary?.drought_risk &&
    Object.entries(summary.drought_risk).sort((a, b) => b[1] - a[1])[0];

  const latestWaterStress =
    summary?.water_stress &&
    Object.entries(summary.water_stress).sort((a, b) => b[1] - a[1])[0];

  return (
    <div className="page-container">

      {/* PAGE HEADER */}
      <div className="page-header">
        <div className="page-title">
          Drought Risk Intelligence
        </div>

        <div className="page-subtitle">
          Monitor climate conditions, ENSO phases, rainfall forecasts and
          agricultural water stress.
        </div>
      </div>

      {/* HERO */}
      <section className="dashboard-hero-card">
        <div className="hero-meta-row">
          <span className="hero-classification-badge">
            ● LIVE ANALYSIS
          </span>

          <span className="hero-region-badge">
            Study area:{' '}
            <strong>
              {region
                ? regions.find((r) => r.region_id === region)?.region_name ||
                  region
                : 'All Regions'}
            </strong>
          </span>
        </div>

        <div className="hero-insight-text">
          The current dashboard contains{' '}
          <strong>
            {summary?.total_observations?.toLocaleString() || '—'}
          </strong>{' '}
          climate observations across{' '}
          <strong>{summary?.regions || '—'}</strong> monitored regions.
          The latest available observation is{' '}
          <strong>{summary?.latest_date || '—'}</strong>.
        </div>

        <div className="hero-footer-bar">
          <span>
            Historical climate + forecast intelligence
          </span>

          <span>
            ENSO: {latestEnso?.[0] || '—'}
          </span>
        </div>
      </section>

      {/* FILTER */}
      <div className="filter-bar">
        <div className="filter-group">
          <label>Study Region</label>

          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
          >
            <option value="">All Regions</option>

            {regions.map((item) => (
              <option
                key={item.region_id}
                value={item.region_id}
              >
                {item.region_name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* KPI CARDS */}
      {summary && (
        <div className="grid-cards-6">

          <div className="kpi-metric-box">
            <div className="kpi-top-label">
              Regions
            </div>

            <div className="kpi-big-number">
              {summary.regions}
            </div>

            <div className="kpi-trend-pill trend-info">
              ● Monitored
            </div>
          </div>

          <div className="kpi-metric-box">
            <div className="kpi-top-label">
              Observations
            </div>

            <div className="kpi-big-number">
              {summary.total_observations?.toLocaleString()}
            </div>

            <div className="kpi-trend-pill trend-info">
              ● Historical records
            </div>
          </div>

          <div className="kpi-metric-box">
            <div className="kpi-top-label">
              Mean Rainfall
            </div>

            <div className="kpi-big-number">
              {formatNumber(summary.mean_rainfall_mm)} mm
            </div>

            <div className="kpi-trend-pill trend-info">
              ● Average
            </div>
          </div>

          <div className="kpi-metric-box">
            <div className="kpi-top-label">
              Mean Temperature
            </div>

            <div className="kpi-big-number">
              {formatNumber(summary.mean_temperature_c)}°C
            </div>

            <div className="kpi-trend-pill trend-warning">
              ● Average
            </div>
          </div>

          <div className="kpi-metric-box">
            <div className="kpi-top-label">
              ENSO Phase
            </div>

            <div className="kpi-big-number">
              {latestEnso?.[0] || '—'}
            </div>

            <div className="kpi-trend-pill trend-info">
              ● Latest classification
            </div>
          </div>

          <div className="kpi-metric-box">
            <div className="kpi-top-label">
              Drought Risk
            </div>

            <div className="kpi-big-number">
              {latestDrought?.[0] || '—'}
            </div>

            <div className="kpi-trend-pill trend-warning">
              ● Current distribution
            </div>
          </div>

        </div>
      )}

      {/* CURRENT STATUS */}
      <div className="section-title-bar">
        <h3>Current Climate Status</h3>
      </div>

      <div className="grid-cards-3">

        <div className="dashboard-card">
          <div className="card-header">
            <div>
              <div className="card-title">ENSO Conditions</div>
              <div className="card-subtitle">
                Latest ENSO phase distribution
              </div>
            </div>

            <span className="card-badge">
              {summary?.latest_date || '—'}
            </span>
          </div>

          <div className="card-body">
            {summary?.enso_phases &&
              Object.entries(summary.enso_phases).map(
                ([phase, count]) => (
                  <div
                    key={phase}
                    className="agro-metric-row"
                    style={{ marginBottom: '0.65rem' }}
                  >
                    <span>{phase}</span>

                    <StatusBadge
                      className={
                        phase.toLowerCase().includes('el niño')
                          ? 'badge-elnino'
                          : phase.toLowerCase().includes('la niña')
                          ? 'badge-lanina'
                          : 'badge-neutral'
                      }
                    >
                      {count} records
                    </StatusBadge>
                  </div>
                )
              )}
          </div>
        </div>

        <div className="dashboard-card">
          <div className="card-header">
            <div>
              <div className="card-title">Drought Risk</div>
              <div className="card-subtitle">
                Distribution across monitored regions
              </div>
            </div>
          </div>

          <div className="card-body">
            {summary?.drought_risk &&
              Object.entries(summary.drought_risk).map(
                ([risk, count]) => (
                  <div
                    key={risk}
                    className="agro-metric-row"
                    style={{ marginBottom: '0.65rem' }}
                  >
                    <span>{risk}</span>

                    <StatusBadge className={getRiskClass(risk)}>
                      {count} regions
                    </StatusBadge>
                  </div>
                )
              )}
          </div>
        </div>

        <div className="dashboard-card">
          <div className="card-header">
            <div>
              <div className="card-title">Water Stress</div>
              <div className="card-subtitle">
                Agricultural rainfall-deficit indicator
              </div>
            </div>
          </div>

          <div className="card-body">
            {summary?.water_stress &&
              Object.entries(summary.water_stress).map(
                ([stress, count]) => (
                  <div
                    key={stress}
                    className="agro-metric-row"
                    style={{ marginBottom: '0.65rem' }}
                  >
                    <span>{stress}</span>

                    <StatusBadge className={getRiskClass(stress)}>
                      {count} regions
                    </StatusBadge>
                  </div>
                )
              )}
          </div>
        </div>

      </div>

      {/* CLIMATE DATA */}
      <div className="section-title-bar">
        <div>
          <h3>Recent Climate Observations</h3>
          <div className="text-sm text-muted">
            Latest available climate records
          </div>
        </div>

        <span className="card-badge">
          {climate.length} records
        </span>
      </div>

      <div className="dashboard-card">
        <div className="card-body" style={{ padding: 0 }}>
          <div style={{ overflowX: 'auto' }}>
            <table className="milestones-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Region</th>
                  <th>Rainfall</th>
                  <th>Temperature</th>
                  <th>ONI</th>
                  <th>ENSO</th>
                  <th>Anomaly</th>
                  <th>SPI-3</th>
                  <th>Drought Risk</th>
                </tr>
              </thead>

              <tbody>
                {climate.slice(-20).reverse().map((row, index) => (
                  <tr
                    key={`${row.region_id}-${row.date}-${index}`}
                  >
                    <td>{row.date}</td>

                    <td>
                      <strong>{row.region_name}</strong>
                    </td>

                    <td>
                      {formatNumber(row.rainfall_mm)} mm
                    </td>

                    <td>
                      {formatNumber(row.temperature_c)} °C
                    </td>

                    <td>
                      {formatNumber(row.oni_value, 2)}
                    </td>

                    <td>
                      <span
                        className={
                          String(row.oni_phase)
                            .toLowerCase()
                            .includes('el niño')
                            ? 'badge-elnino'
                            : String(row.oni_phase)
                                .toLowerCase()
                                .includes('la niña')
                            ? 'badge-lanina'
                            : 'badge-neutral'
                        }
                        style={{
                          padding: '0.2rem 0.5rem',
                          borderRadius: '4px',
                          fontSize: '0.72rem',
                          fontWeight: 600,
                        }}
                      >
                        {row.oni_phase || 'Neutral'}
                      </span>
                    </td>

                    <td>
                      {formatNumber(
                        row.rainfall_anomaly_pct
                      )}%
                    </td>

                    <td>
                      {formatNumber(row.spi_3, 2)}
                    </td>

                    <td>
                      <span
                        className={`tooltip-category-badge ${getRiskClass(
                          row.drought_risk
                        )}`}
                      >
                        {row.drought_risk || '—'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* FORECAST */}
      <div className="section-title-bar">
        <div>
          <h3>Rainfall Forecast</h3>
          <div className="text-sm text-muted">
            Historical vs predicted rainfall
          </div>
        </div>

        <span className="card-badge">
          {forecast.length} records
        </span>
      </div>

      <div className="dashboard-card">
        <div className="card-body" style={{ padding: 0 }}>
          {forecast.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table className="milestones-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Region</th>
                    <th>Actual Rainfall</th>
                    <th>Predicted Rainfall</th>
                    <th>Normal Rainfall</th>
                  </tr>
                </thead>

                <tbody>
                  {forecast.slice(-10).reverse().map(
                    (row, index) => (
                      <tr
                        key={`${row.region_id}-${row.date}-${index}`}
                      >
                        <td>{row.date}</td>

                        <td>
                          <strong>{row.region_name}</strong>
                        </td>

                        <td>
                          {formatNumber(
                            row.rainfall_mm
                          )}{' '}
                          mm
                        </td>

                        <td className="text-accent">
                          {formatNumber(
                            row.predicted_rainfall_mm
                          )}{' '}
                          mm
                        </td>

                        <td>
                          {formatNumber(
                            row.normal_rainfall_mm
                          )}{' '}
                          mm
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="feedback-container">
              No forecast records available.
            </div>
          )}
        </div>
      </div>

      {/* WATER STRESS */}
      <div className="section-title-bar">
        <div>
          <h3>Agricultural Water Stress</h3>
          <div className="text-sm text-muted">
            Rainfall-deficit based water stress indicator
          </div>
        </div>

        <span className="card-badge">
          {water.length} records
        </span>
      </div>

      <div className="dashboard-card">
        <div className="card-body">

          <div className="status-banner status-banner-info">
            <span className="status-banner-icon">ⓘ</span>

            <span>
              Irrigation requirement shown here is a
              rainfall-deficit proxy, not a crop-specific
              irrigation recommendation.
            </span>
          </div>

          {water.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table className="milestones-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Region</th>
                    <th>Predicted Rainfall</th>
                    <th>Deficit</th>
                    <th>Water Stress</th>
                  </tr>
                </thead>

                <tbody>
                  {water.slice(-10).reverse().map(
                    (row, index) => (
                      <tr
                        key={`${row.region_id}-${row.date}-${index}`}
                      >
                        <td>{row.date}</td>

                        <td>
                          <strong>{row.region_name}</strong>
                        </td>

                        <td>
                          {formatNumber(
                            row.predicted_rainfall_mm
                          )}{' '}
                          mm
                        </td>

                        <td
                          className={
                            Number(
                              row.forecast_rainfall_deficit_mm
                            ) > 0
                              ? 'text-warning'
                              : 'text-success'
                          }
                        >
                          {formatNumber(
                            row.forecast_rainfall_deficit_mm
                          )}{' '}
                          mm
                        </td>

                        <td>
                          <span
                            className={`tooltip-category-badge ${getRiskClass(
                              row.water_stress
                            )}`}
                          >
                            {row.water_stress || '—'}
                          </span>
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="feedback-container">
              No water-stress records available.
            </div>
          )}

        </div>
      </div>

      {/* FOOTNOTE */}
      <div
        className="text-sm text-muted"
        style={{
          marginTop: '1.5rem',
          paddingBottom: '1rem',
        }}
      >
        DRIS provides analytical indicators for drought,
        climate and water-stress assessment. Results should
        not be interpreted as crop-specific agricultural or
        irrigation advice.
      </div>

    </div>
  );
}
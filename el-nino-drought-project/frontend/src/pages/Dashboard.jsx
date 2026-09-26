import React, { useEffect, useState } from 'react';
import { getSummary, getRegions, getClimate, getForecast, getWaterData } from '../services/api';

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

      const [summaryData, regionData, climateData, forecastData, waterData] =
        await Promise.all([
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
      <div style={{ padding: '40px' }}>
        <h2>Loading dashboard...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '40px' }}>
        <h2>Dashboard Error</h2>
        <p>{error}</p>
        <button onClick={() => loadData(region)}>Retry</button>
      </div>
    );
  }

  return (
    <div style={{ padding: '30px' }}>
      <h1>DRIS — Drought Risk Intelligence System</h1>

      <p>
        Historical climate analysis, ENSO conditions, rainfall forecasting,
        drought risk and agricultural water-stress assessment.
      </p>

      <div style={{ margin: '25px 0' }}>
        <label>
          <strong>Study Region: </strong>
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            style={{ padding: '8px', marginLeft: '10px' }}
          >
            <option value="">All Regions</option>

            {regions.map((item) => (
              <option key={item.region_id} value={item.region_id}>
                {item.region_name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {summary && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '15px',
            marginBottom: '30px',
          }}
        >
          <div className="card">
            <h3>Regions</h3>
            <h2>{summary.regions}</h2>
          </div>

          <div className="card">
            <h3>Observations</h3>
            <h2>{summary.total_observations}</h2>
          </div>

          <div className="card">
            <h3>Mean Rainfall</h3>
            <h2>{summary.mean_rainfall_mm} mm</h2>
          </div>

          <div className="card">
            <h3>Mean Temperature</h3>
            <h2>{summary.mean_temperature_c} °C</h2>
          </div>
        </div>
      )}

      <section className="card" style={{ marginBottom: '25px' }}>
        <h2>Latest ENSO & Drought Status</h2>

        <p>
          <strong>Latest Date:</strong> {summary?.latest_date}
        </p>

        <p>
          <strong>ENSO Phase:</strong>{' '}
          {JSON.stringify(summary?.enso_phases)}
        </p>

        <p>
          <strong>Drought Risk:</strong>{' '}
          {JSON.stringify(summary?.drought_risk)}
        </p>

        <p>
          <strong>Water Stress:</strong>{' '}
          {JSON.stringify(summary?.water_stress)}
        </p>
      </section>

      <section className="card" style={{ marginBottom: '25px' }}>
        <h2>Recent Climate Data</h2>

        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Region</th>
                <th>Rainfall (mm)</th>
                <th>Temperature (°C)</th>
                <th>ONI</th>
                <th>ENSO</th>
                <th>Anomaly (%)</th>
                <th>SPI-3</th>
                <th>Drought Risk</th>
              </tr>
            </thead>

            <tbody>
              {climate.slice(-20).map((row, index) => (
                <tr key={`${row.region_id}-${row.date}-${index}`}>
                  <td>{row.date}</td>
                  <td>{row.region_name}</td>
                  <td>{Number(row.rainfall_mm).toFixed(1)}</td>
                  <td>{Number(row.temperature_c).toFixed(1)}</td>
                  <td>{Number(row.oni_value).toFixed(2)}</td>
                  <td>{row.oni_phase}</td>
                  <td>{Number(row.rainfall_anomaly_pct).toFixed(1)}</td>
                  <td>
                    {row.spi_3 === null || row.spi_3 === undefined
                      ? '—'
                      : Number(row.spi_3).toFixed(2)}
                  </td>
                  <td>{row.drought_risk}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card" style={{ marginBottom: '25px' }}>
        <h2>Rainfall Forecast</h2>

        <p>
          Forecast records available: <strong>{forecast.length}</strong>
        </p>

        {forecast.length > 0 && (
          <div style={{ overflowX: 'auto' }}>
            <table>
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
                {forecast.slice(-10).map((row, index) => (
                  <tr key={`${row.region_id}-${row.date}-${index}`}>
                    <td>{row.date}</td>
                    <td>{row.region_name}</td>
                    <td>{Number(row.rainfall_mm).toFixed(1)} mm</td>
                    <td>{Number(row.predicted_rainfall_mm).toFixed(1)} mm</td>
                    <td>{Number(row.normal_rainfall_mm).toFixed(1)} mm</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card">
        <h2>Agricultural Water Stress</h2>

        <p>
          Water records available: <strong>{water.length}</strong>
        </p>

        <p style={{ marginTop: '10px' }}>
          <strong>Important:</strong> irrigation requirement shown in this
          project is a rainfall-deficit proxy, not a crop-specific irrigation
          recommendation.
        </p>

        {water.length > 0 && (
          <div style={{ overflowX: 'auto' }}>
            <table>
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
                {water.slice(-10).map((row, index) => (
                  <tr key={`${row.region_id}-${row.date}-${index}`}>
                    <td>{row.date}</td>
                    <td>{row.region_name}</td>
                    <td>
                      {Number(row.predicted_rainfall_mm).toFixed(1)} mm
                    </td>
                    <td>
                      {Number(row.forecast_rainfall_deficit_mm).toFixed(1)} mm
                    </td>
                    <td>{row.water_stress}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
import React, { useState } from 'react';
import StatusBanner from '../components/StatusBanner';
import Card from '../components/Card';
import RegionSelector from '../components/RegionSelector';
import PeriodSelector from '../components/PeriodSelector';
import RainfallForecastChart from '../charts/RainfallForecastChart';
import TemperatureTrendChart from '../charts/TemperatureTrendChart';
import RainfallAnomalyChart from '../charts/RainfallAnomalyChart';
import JsonViewer from '../components/JsonViewer';
import { apiService } from '../services/api';
import {
  MOCK_REGIONS,
  getMonthlyRainfallSeries,
  getMonthlyTemperatureSeries,
  getRainfallAnomalySeries,
  MOCK_DATA_DISCLAIMER
} from '../data/mockData';
import { CloudRain, Thermometer, Cpu, Clock, AlertTriangle, Layers } from 'lucide-react';

export default function ForecastAnalytics() {
  const [selectedRegionId, setSelectedRegionId] = useState('maharashtra');
  const [selectedHorizon, setSelectedHorizon] = useState('6m');

  const region = MOCK_REGIONS.find((r) => r.id === selectedRegionId) || MOCK_REGIONS[0];
  const rainfallData = getMonthlyRainfallSeries(selectedRegionId);
  const temperatureData = getMonthlyTemperatureSeries(selectedRegionId);
  const anomalyData = getRainfallAnomalySeries(selectedRegionId);

  return (
    <div className="page-container">
      {/* Header and Controls */}
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <span style={{ fontSize: '0.72rem', letterSpacing: '0.1em', fontWeight: 800, color: '#38bdf8' }}>
              TIME-SERIES FORECAST ANALYTICS
            </span>
            <span className="mock-data-tag">PHASE 3 REUSABLE CHARTS</span>
          </div>
          <h2 className="page-title" style={{ margin: 0 }}>Meteorological Projection Engine</h2>
          <p className="page-subtitle">
            Walk-forward multi-step climate forecasting influenced by Pacific ENSO teleconnection dynamics
          </p>
        </div>

        {/* Global Region & Horizon Filter Bar */}
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <RegionSelector
            selectedRegionId={selectedRegionId}
            onSelectRegion={setSelectedRegionId}
          />
          <PeriodSelector
            selectedPeriodId={selectedHorizon}
            onSelectPeriod={setSelectedHorizon}
          />
        </div>
      </div>

      <StatusBanner
        message="Charts are rendering centralized mock data for architectural verification. Empirical time-series models (ARIMA / SARIMAX and LSTM / Deep Learning pipelines) will be trained in Phase 6."
      />

      {/* Forecast Analytical Summary Bar */}
      <div className="grid-cards-4 mb-4">
        <div className="kpi-metric-box">
          <div className="kpi-top-label">
            <span>Forecast Cumulative</span>
            <CloudRain size={16} className="text-accent" />
          </div>
          <div className="kpi-big-number">{region.forecastRainfall} <span style={{ fontSize: '0.85rem' }}>mm</span></div>
          <div className="kpi-trend-pill trend-warning">
            Normal: {region.baselineRainfall} mm
          </div>
        </div>

        <div className="kpi-metric-box">
          <div className="kpi-top-label">
            <span>Precipitation Deviation</span>
            <AlertTriangle size={16} className="text-danger" />
          </div>
          <div className="kpi-big-number text-danger">{region.rainfallAnomaly}%</div>
          <div className="kpi-trend-pill trend-danger">
            {region.rainfallAnomalyMm} mm Projected Gap
          </div>
        </div>

        <div className="kpi-metric-box">
          <div className="kpi-top-label">
            <span>Thermal Shift</span>
            <Thermometer size={16} className="text-danger" />
          </div>
          <div className="kpi-big-number text-danger">+{region.temperatureAnomaly}°C</div>
          <div className="kpi-trend-pill trend-warning">
            Projected Mean: {region.meanTemperature}°C
          </div>
        </div>

        <div className="kpi-metric-box">
          <div className="kpi-top-label">
            <span>Teleconnection Signal</span>
            <Layers size={16} className="text-accent" />
          </div>
          <div className="kpi-big-number" style={{ fontSize: '1.2rem', color: '#f59e0b' }}>Moderate El Niño</div>
          <div className="kpi-trend-pill trend-info">
            ONI Index: +1.4°C Anomaly
          </div>
        </div>
      </div>

      {/* Primary Forecast Chart: Historical vs Forecast Rainfall */}
      <div className="mb-4">
        <RainfallForecastChart
          data={rainfallData}
          title={`Precipitation Projection Trajectory: ${region.name}`}
          subtitle="Observed 12-month historical series vs multi-step forecast lead horizon with 30-year normal baseline (mm)"
          height={340}
        />
      </div>

      {/* Secondary Chart Row: Temperature Trend & Rainfall Anomaly Profile */}
      <div className="grid-cards-2 mb-4">
        <TemperatureTrendChart
          data={temperatureData}
          title={`Thermal Trend & Seasonality: ${region.geoName}`}
          subtitle="Monthly temperature projections comparing baseline normal vs projected warming (°C)"
          height={300}
        />
        <RainfallAnomalyChart
          data={anomalyData}
          title={`Monthly Precipitation Anomaly Profile: ${region.geoName}`}
          subtitle="Deviations from monthly historical normal baselines showing dry spell concentration"
          height={300}
        />
      </div>

      {/* Model Benchmarking & Validation Section (Strictly Placeholder Metrics) */}
      <div className="mb-4">
        <Card
          title="Forecasting Pipeline Performance & Benchmark Validation"
          subtitle="Model evaluation metrics will populate upon completion of cross-validation (Phase 6)"
          badge="AWAITING MODEL TRAINING"
        >
          <div className="grid-cards-4 mt-2">
            <div className="kpi-metric-box" style={{ background: 'rgba(0,0,0,0.25)' }}>
              <div className="kpi-top-label">
                <span>Model Architecture</span>
                <Cpu size={14} className="text-muted" />
              </div>
              <div style={{ fontSize: '1.05rem', fontWeight: 600, color: '#f8fafc' }}>ARIMA vs LSTM</div>
              <div className="badge-pending" style={{ marginTop: '0.4rem', alignSelf: 'flex-start' }}>Architecture Defined</div>
            </div>

            <div className="kpi-metric-box" style={{ background: 'rgba(0,0,0,0.25)' }}>
              <div className="kpi-top-label">
                <span>RMSE (Precipitation)</span>
                <Clock size={14} className="text-warning" />
              </div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#94a3b8' }}>-- mm</div>
              <div className="badge-pending" style={{ marginTop: '0.4rem', alignSelf: 'flex-start' }}>Model Training Pending</div>
            </div>

            <div className="kpi-metric-box" style={{ background: 'rgba(0,0,0,0.25)' }}>
              <div className="kpi-top-label">
                <span>MAE (Mean Absolute Error)</span>
                <Clock size={14} className="text-warning" />
              </div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#94a3b8' }}>-- mm</div>
              <div className="badge-pending" style={{ marginTop: '0.4rem', alignSelf: 'flex-start' }}>Model Training Pending</div>
            </div>

            <div className="kpi-metric-box" style={{ background: 'rgba(0,0,0,0.25)' }}>
              <div className="kpi-top-label">
                <span>R² Variance Score</span>
                <Clock size={14} className="text-warning" />
              </div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#94a3b8' }}>--</div>
              <div className="badge-pending" style={{ marginTop: '0.4rem', alignSelf: 'flex-start' }}>Model Training Pending</div>
            </div>
          </div>
          <p className="detail-disclaimer mt-2">
            * In compliance with academic integrity guidelines, zero fabricated test scores or synthetic accuracy percentages are reported. Formal validation metrics will be computed on independent test splits following model training.
          </p>
        </Card>
      </div>

      {/* Live Backend Route Query */}
      <div>
        <Card title="API Endpoint Inspection" subtitle="Query live Flask /api/forecast endpoint">
          <JsonViewer
            title={`Forecast Query (${region.id}, ${selectedHorizon})`}
            endpoint={`/api/forecast?region_id=${region.id}&horizon=${selectedHorizon}`}
            fetchFn={() => apiService.getForecast(region.id, selectedHorizon)}
          />
        </Card>
      </div>
    </div>
  );
}
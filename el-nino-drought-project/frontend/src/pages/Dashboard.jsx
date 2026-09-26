import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Layers,
  Database,
  Cpu,
  ArrowRight,
  Droplets,
  AlertTriangle,
  LineChart,
  Waves,
  Server,
  CloudRain,
  Thermometer,
  ShieldAlert,
  Info,
  Calendar,
  Sparkles
} from 'lucide-react';
import StatusBanner from '../components/StatusBanner';
import Card from '../components/Card';
import RegionSelector from '../components/RegionSelector';
import PeriodSelector from '../components/PeriodSelector';
import RainfallForecastChart from '../charts/RainfallForecastChart';
import TemperatureTrendChart from '../charts/TemperatureTrendChart';
import RainfallAnomalyChart from '../charts/RainfallAnomalyChart';
import DroughtTimelineChart from '../charts/DroughtTimelineChart';
import IndiaMap from '../map/IndiaMap';
import JsonViewer from '../components/JsonViewer';
import { apiService } from '../services/api';
import {
  MOCK_REGIONS,
  MOCK_ENSO_DATA,
  MOCK_CROPS,
  MOCK_DATA_DISCLAIMER,
  getMonthlyRainfallSeries,
  getMonthlyTemperatureSeries,
  getRainfallAnomalySeries,
  getDroughtTimelineSeries,
  generateDynamicInsight
} from '../data/mockData';

export default function Dashboard() {
  const [selectedRegionId, setSelectedRegionId] = useState('maharashtra');
  const [selectedPeriodId, setSelectedPeriodId] = useState('6m');
  const [healthData, setHealthData] = useState(null);

  const region = MOCK_REGIONS.find((r) => r.id === selectedRegionId) || MOCK_REGIONS[0];
  const primaryCrop = MOCK_CROPS.find((c) => c.name.toLowerCase().includes(region.primaryCrop.toLowerCase())) || MOCK_CROPS[2];

  // Dynamic Time-Series Data based on selected region
  const rainfallData = getMonthlyRainfallSeries(selectedRegionId);
  const temperatureData = getMonthlyTemperatureSeries(selectedRegionId);
  const anomalyData = getRainfallAnomalySeries(selectedRegionId);
  const droughtData = getDroughtTimelineSeries(selectedRegionId);

  // Dynamic Insight narrative
  const dynamicInsight = generateDynamicInsight(region, primaryCrop);

  useEffect(() => {
    apiService.getHealth()
      .then(setHealthData)
      .catch((err) => console.log('Backend polling status:', err.message));
  }, []);

  return (
    <div className="page-container">
      {/* Top Header Row with Selectors */}
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <span style={{ fontSize: '0.72rem', letterSpacing: '0.1em', fontWeight: 800, color: '#38bdf8' }}>
              EL NIÑO // CLIMATE INTELLIGENCE
            </span>
            <span className="mock-data-tag">PHASE 3 MOCK INTERFACE</span>
          </div>
          <h2 className="page-title" style={{ margin: 0 }}>Executive Climate & Water Decision Console</h2>
          <p className="page-subtitle">
            Agro-meteorological risk surveillance, time-series forecasting & irrigation balance
          </p>
        </div>

        {/* Global Filter Bar */}
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <RegionSelector
            selectedRegionId={selectedRegionId}
            onSelectRegion={setSelectedRegionId}
          />
          <PeriodSelector
            selectedPeriodId={selectedPeriodId}
            onSelectPeriod={setSelectedPeriodId}
          />
        </div>
      </div>

      {/* HERO STATUS / CLIMATE STATE BANNER */}
      <div className="dashboard-hero-card">
        <div className="hero-meta-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <span className="hero-classification-badge">
              <Waves size={14} /> ENSO State: {MOCK_ENSO_DATA.status} ({MOCK_ENSO_DATA.intensity})
            </span>
            <span className="hero-region-badge">
              Active Focus: <strong style={{ color: '#f8fafc', marginLeft: 4 }}>{region.name}</strong>
            </span>
          </div>
          <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
            ONI Anomaly: <strong style={{ color: '#fb7185' }}>+{MOCK_ENSO_DATA.oniAnomaly}°C</strong> • Niño 3.4
          </span>
        </div>

        <div className="hero-insight-text">
          <Sparkles size={18} style={{ color: '#38bdf8', display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} />
          <span>{dynamicInsight}</span>
        </div>

        <div className="hero-footer-bar">
          <span>{MOCK_DATA_DISCLAIMER}</span>
          <span style={{ color: '#38bdf8' }}>Target Crop: <strong>{primaryCrop.name}</strong> ({primaryCrop.season})</span>
        </div>
      </div>

      {/* 6 EXECUTIVE KPI CARDS */}
      <div className="grid-cards-6">
        {/* 1. Forecast Rainfall */}
        <div className="kpi-metric-box">
          <div className="kpi-top-label">
            <span>Forecast Rainfall</span>
            <CloudRain size={16} className="text-accent" />
          </div>
          <div className="kpi-big-number">{region.forecastRainfall} <span style={{ fontSize: '0.85rem' }}>mm</span></div>
          <div className="kpi-trend-pill trend-warning">
            Baseline: {region.baselineRainfall} mm
          </div>
        </div>

        {/* 2. Rainfall Anomaly */}
        <div className="kpi-metric-box">
          <div className="kpi-top-label">
            <span>Rainfall Anomaly</span>
            <AlertTriangle size={16} className="text-danger" />
          </div>
          <div className="kpi-big-number text-danger">{region.rainfallAnomaly}%</div>
          <div className="kpi-trend-pill trend-danger">
            {region.rainfallAnomalyMm} mm Cumulative Deficit
          </div>
        </div>

        {/* 3. Drought Risk Category */}
        <div className="kpi-metric-box">
          <div className="kpi-top-label">
            <span>Drought Risk</span>
            <ShieldAlert size={16} className={region.droughtCategory === 'Severe' ? 'text-danger' : 'text-warning'} />
          </div>
          <div className="kpi-big-number" style={{ color: region.droughtCategory === 'Severe' ? '#fb7185' : '#fbbf24' }}>
            {region.droughtCategory}
          </div>
          <div className="kpi-trend-pill trend-info">
            Vulnerability: High
          </div>
        </div>

        {/* 4. SPI Index */}
        <div className="kpi-metric-box">
          <div className="kpi-top-label">
            <span>Drought SPI</span>
            <LineChart size={16} className="text-warning" />
          </div>
          <div className="kpi-big-number font-mono">{region.spi.toFixed(2)}</div>
          <div className="kpi-trend-pill trend-warning">
            Standardized Precipitation Index
          </div>
        </div>

        {/* 5. Agricultural Water Requirement */}
        <div className="kpi-metric-box">
          <div className="kpi-top-label">
            <span>Water Demand (CWR)</span>
            <Droplets size={16} className="text-accent" />
          </div>
          <div className="kpi-big-number">{region.cropWaterRequirement} <span style={{ fontSize: '0.85rem' }}>mm</span></div>
          <div className="kpi-trend-pill trend-success">
            {primaryCrop.name} Seasonal Demand
          </div>
        </div>

        {/* 6. Irrigation Deficit */}
        <div className="kpi-metric-box">
          <div className="kpi-top-label">
            <span>Irrigation Deficit</span>
            <Droplets size={16} className="text-danger" />
          </div>
          <div className="kpi-big-number text-danger">{region.irrigationDeficit} <span style={{ fontSize: '0.85rem' }}>mm</span></div>
          <div className="kpi-trend-pill trend-danger">
            Unmitigated Water Gap
          </div>
        </div>
      </div>

      {/* SECTION: SPATIAL MAP & REGIONAL INTELLIGENCE */}
      <div className="mb-4">
        <IndiaMap
          selectedRegionId={selectedRegionId}
          onSelectRegion={setSelectedRegionId}
          selectedCropId={primaryCrop.id}
        />
      </div>

      {/* SECTION: INTERACTIVE TIME-SERIES CHARTS */}
      <div className="section-title-bar">
        <h3>Predictive Time-Series Analytics & Anomaly Trajectories</h3>
        <span className="badge-tag">Dynamic Region: {region.name}</span>
      </div>

      {/* Chart Row 1: Historical vs Forecast Rainfall & Temperature Trend */}
      <div className="grid-cards-2 mb-4">
        <RainfallForecastChart
          data={rainfallData}
          title={`Precipitation Trajectory (${region.geoName})`}
          subtitle="Monthly historical rainfall vs 6-month model forecast trajectory (mm)"
        />
        <TemperatureTrendChart
          data={temperatureData}
          title={`Thermal Trend (${region.geoName})`}
          subtitle="Mean monthly temperatures with climatological reference (°C)"
        />
      </div>

      {/* Chart Row 2: Rainfall Anomaly & Drought Timeline */}
      <div className="grid-cards-2 mb-4">
        <RainfallAnomalyChart
          data={anomalyData}
          title={`Precipitation Anomaly Profile (${region.geoName})`}
          subtitle="Monthly precipitation deviations against long-term normal baseline (mm)"
        />
        <DroughtTimelineChart
          data={droughtData}
          title={`SPI Drought Evolution Timeline (${region.geoName})`}
          subtitle="Multiscalar Standardized Precipitation Index progression and risk categorisation"
        />
      </div>

      {/* System Status Architecture Cards */}
      <div className="section-title-bar mt-4">
        <h3>System Infrastructure & Pipeline Verification</h3>
      </div>

      <div className="grid-cards-4 mb-4">
        <Card className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Frontend Subsystem</span>
            <Layers className="text-accent" size={20} />
          </div>
          <div className="metric-value">React 19 + Vite</div>
          <div className="metric-status status-badge-ready">Phase 3 Interactive UI</div>
        </Card>

        <Card className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Backend Subsystem</span>
            <Server className="text-accent" size={20} />
          </div>
          <div className="metric-value">Flask API (:5001)</div>
          <div className="metric-status status-badge-ready">
            {healthData ? 'Connected (:5001)' : 'Awaiting Server (:5001)'}
          </div>
        </Card>

        <Card className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Data Ingestion</span>
            <Database className="text-warning" size={20} />
          </div>
          <div className="metric-value">data/raw & processed</div>
          <div className="metric-status status-badge-pending">Phase 4 Scheduled</div>
        </Card>

        <Card className="metric-card">
          <div className="metric-header">
            <span className="metric-label">ML Models</span>
            <Cpu className="text-warning" size={20} />
          </div>
          <div className="metric-value">ARIMA / LSTM</div>
          <div className="metric-status status-badge-pending">Phase 6 Scheduled</div>
        </Card>
      </div>

      {/* Live Backend Communication Verification */}
      <div className="grid-cards-2">
        <Card title="Backend Health Heartbeat" subtitle="Checks connection to Flask /api/health">
          <JsonViewer
            title="System Health"
            endpoint="/api/health"
            fetchFn={apiService.getHealth}
          />
        </Card>

        <Card title="Agro-Climatic Regions API" subtitle="Queries Flask /api/regions endpoint">
          <JsonViewer
            title="Monitored Regions"
            endpoint="/api/regions"
            fetchFn={apiService.getRegions}
          />
        </Card>
      </div>
    </div>
  );
}
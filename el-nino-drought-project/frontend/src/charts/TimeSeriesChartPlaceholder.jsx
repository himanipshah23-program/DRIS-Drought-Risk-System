import React from 'react';
import { LineChart, Clock } from 'lucide-react';

export default function TimeSeriesChartPlaceholder({ title, variable = "Precipitation (mm)", horizon = "12 Months" }) {
  return (
    <div className="chart-placeholder-container">
      <div className="chart-placeholder-header">
        <div className="chart-title-group">
          <LineChart size={18} className="text-accent" />
          <span className="chart-title">{title || 'Time-Series Forecast Trajectory'}</span>
        </div>
        <div className="chart-badge-group">
          <span className="badge-tag"><Clock size={12} /> Horizon: {horizon}</span>
          <span className="badge-tag">Target: {variable}</span>
        </div>
      </div>

      <div className="chart-wireframe">
        <div className="chart-y-axis">
          <span>+2.0σ</span>
          <span>+1.0σ</span>
          <span>0.0 (Norm)</span>
          <span>-1.0σ</span>
          <span>-2.0σ</span>
        </div>
        <div className="chart-canvas-area">
          <div className="chart-grid-line"></div>
          <div className="chart-grid-line"></div>
          <div className="chart-grid-line zero-baseline"></div>
          <div className="chart-grid-line"></div>
          <div className="chart-grid-line"></div>
          
          <div className="chart-overlay-message">
            <LineChart size={32} className="chart-overlay-icon" />
            <p className="chart-overlay-title">Time-Series Forecast Visualizer</p>
            <p className="chart-overlay-subtitle">
              Awaiting model training output from ARIMA / LSTM pipelines.
            </p>
            <span className="chart-pending-pill">Awaiting Model Integration</span>
          </div>
        </div>
      </div>

      <div className="chart-x-axis">
        <span>t-12m</span>
        <span>t-9m</span>
        <span>t-6m</span>
        <span>t-3m</span>
        <span>t₀ (Present)</span>
        <span>t+3m</span>
        <span>t+6m</span>
        <span>t+9m</span>
        <span>t+12m</span>
      </div>

      <div className="chart-legend">
        <span className="legend-item"><span className="legend-dot historical"></span> Historical Climate Series (Pending)</span>
        <span className="legend-item"><span className="legend-dot forecast"></span> ML Forecast Trajectory (Pending)</span>
        <span className="legend-item"><span className="legend-dot confidence"></span> 95% Confidence Interval (Pending)</span>
      </div>
    </div>
  );
}

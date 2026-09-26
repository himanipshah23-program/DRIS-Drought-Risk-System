import React from 'react';
import { BarChart3, AlertOctagon } from 'lucide-react';

export default function AnomalyBarChartPlaceholder({ title = "ENSO SST Anomaly Index (Niño 3.4)" }) {
  return (
    <div className="chart-placeholder-container">
      <div className="chart-placeholder-header">
        <div className="chart-title-group">
          <BarChart3 size={18} className="text-warning" />
          <span className="chart-title">{title}</span>
        </div>
        <span className="badge-tag">Oceanic Niño Index (ONI)</span>
      </div>

      <div className="anomaly-threshold-guide">
        <span className="threshold-label el-nino">El Niño Threshold (+0.5°C)</span>
        <span className="threshold-label neutral">Neutral (-0.5°C to +0.5°C)</span>
        <span className="threshold-label la-nina">La Niña Threshold (-0.5°C)</span>
      </div>

      <div className="chart-wireframe-bars">
        <div className="bars-canvas">
          <div className="zero-axis-line"></div>
          <div className="anomaly-wireframe-bars">
            {/* Visual placeholder bars representing future real-time series */}
            <div className="mock-bar bar-warm" style={{ height: '40%' }}></div>
            <div className="mock-bar bar-warm" style={{ height: '65%' }}></div>
            <div className="mock-bar bar-warm" style={{ height: '50%' }}></div>
            <div className="mock-bar bar-neutral" style={{ height: '15%' }}></div>
            <div className="mock-bar bar-cool" style={{ height: '35%', marginTop: 'auto' }}></div>
            <div className="mock-bar bar-cool" style={{ height: '55%', marginTop: 'auto' }}></div>
            <div className="mock-bar bar-cool" style={{ height: '30%', marginTop: 'auto' }}></div>
            <div className="mock-bar bar-neutral" style={{ height: '10%' }}></div>
            <div className="mock-bar bar-warm" style={{ height: '45%' }}></div>
            <div className="mock-bar bar-warm" style={{ height: '70%' }}></div>
            <div className="mock-bar bar-warm" style={{ height: '80%' }}></div>
            <div className="mock-bar bar-warm" style={{ height: '60%' }}></div>
          </div>
          <div className="bars-center-note">
            <AlertOctagon size={24} className="text-warning" />
            <p>Awaiting Live NOAA ONI Ingestion</p>
            <span>Real anomaly values will replace illustrative wireframe</span>
          </div>
        </div>
      </div>

      <div className="chart-legend">
        <span className="legend-item"><span className="legend-dot el-nino-dot"></span> Warm Episode (El Niño)</span>
        <span className="legend-item"><span className="legend-dot neutral-dot"></span> ENSO Neutral</span>
        <span className="legend-item"><span className="legend-dot la-nina-dot"></span> Cool Episode (La Niña)</span>
      </div>
    </div>
  );
}

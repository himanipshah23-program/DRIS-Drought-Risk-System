import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine
} from 'recharts';

function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    const entry = payload[0].payload;
    const spiVal = entry.spi;
    const cat = entry.category;
    const anomaly = entry.anomaly;

    let badgeClass = 'badge-normal';
    if (cat === 'Mild') badgeClass = 'badge-mild';
    if (cat === 'Moderate') badgeClass = 'badge-moderate';
    if (cat === 'Severe') badgeClass = 'badge-severe';

    return (
      <div className="recharts-custom-tooltip">
        <div className="tooltip-header">{label}</div>
        <div className="tooltip-sub">[DEVELOPMENT / MOCK DATA]</div>
        <div className="tooltip-item">
          <span className="tooltip-label">Standardized Precipitation Index (SPI):</span>
          <span className="tooltip-value font-mono">{spiVal.toFixed(2)}</span>
        </div>
        <div className="tooltip-item">
          <span className="tooltip-label">Drought Classification:</span>
          <span className={`tooltip-category-badge ${badgeClass}`}>{cat} Drought</span>
        </div>
        <div className="tooltip-item">
          <span className="tooltip-label">Rainfall Anomaly:</span>
          <span className="tooltip-value">{anomaly > 0 ? `+${anomaly}` : anomaly}%</span>
        </div>
      </div>
    );
  }
  return null;
}

export default function DroughtTimelineChart({
  data,
  height = 300,
  title = "Drought Index Progression (SPI-3 Multiscalar Timeline)",
  subtitle = "Evolution of Standardized Precipitation Index across meteorological seasons"
}) {
  if (!data || data.length === 0) {
    return <div className="chart-empty-placeholder">No drought timeline series available.</div>;
  }

  return (
    <div className="chart-card-wrapper">
      <div className="chart-header-row">
        <div>
          <h4 className="chart-title">{title}</h4>
          <p className="chart-subtitle">{subtitle}</p>
        </div>
        <span className="mock-data-tag">DEVELOPMENT / MOCK DATA</span>
      </div>

      <div style={{ width: '100%', height }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 20, right: 30, left: 10, bottom: 25 }}>
            <defs>
              <linearGradient id="spiGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.6} />
                <stop offset="45%" stopColor="#f59e0b" stopOpacity={0.5} />
                <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.8} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#2e384d" vertical={false} />
            <XAxis
              dataKey="date"
              stroke="#94a3b8"
              fontSize={12}
              tickLine={false}
              dy={10}
            />
            <YAxis
              stroke="#94a3b8"
              fontSize={12}
              tickLine={false}
              domain={[-2.5, 1.0]}
              ticks={[-2.0, -1.5, -1.0, 0, 0.5]}
              width={55}
            />
            <Tooltip content={<CustomTooltip />} />

            {/* Threshold References */}
            <ReferenceLine y={0} stroke="#10b981" strokeDasharray="3 3" label={{ value: 'Normal (0)', fill: '#10b981', fontSize: 10, position: 'right' }} />
            <ReferenceLine y={-1.0} stroke="#eab308" strokeDasharray="3 3" label={{ value: 'Mild (-1.0)', fill: '#eab308', fontSize: 10, position: 'right' }} />
            <ReferenceLine y={-1.5} stroke="#f59e0b" strokeDasharray="3 3" label={{ value: 'Moderate (-1.5)', fill: '#f59e0b', fontSize: 10, position: 'right' }} />
            <ReferenceLine y={-2.0} stroke="#f43f5e" strokeDasharray="3 3" label={{ value: 'Severe (-2.0)', fill: '#f43f5e', fontSize: 10, position: 'right' }} />

            <Area
              type="monotone"
              dataKey="spi"
              name="SPI Value"
              stroke="#fb7185"
              strokeWidth={2.5}
              fill="url(#spiGrad)"
              dot={{ r: 3, fill: '#fb7185' }}
              activeDot={{ r: 6 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-footer-note">
        <span className="dot dot-normal" /> Normal (SPI &gt; -1.0)
        <span className="dot dot-mild" /> Mild (-1.0 to -1.49)
        <span className="dot dot-moderate" /> Moderate (-1.5 to -1.99)
        <span className="dot dot-severe" /> Severe (SPI &le; -2.0)
      </div>
    </div>
  );
}

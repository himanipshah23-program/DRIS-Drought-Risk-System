import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Cell
} from 'recharts';

function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    const item = payload[0];
    const val = item.value;
    const isDeficit = val < 0;
    const pct = item.payload.percentage;

    return (
      <div className="recharts-custom-tooltip">
        <div className="tooltip-header">{label}</div>
        <div className="tooltip-sub">[DEVELOPMENT / MOCK DATA]</div>
        <div className="tooltip-item">
          <span className="tooltip-label">Rainfall Anomaly:</span>
          <span className={`tooltip-value ${isDeficit ? 'text-danger' : 'text-success'}`}>
            {val > 0 ? `+${val}` : val} mm ({pct > 0 ? `+${pct}` : pct}%)
          </span>
        </div>
        <div className="tooltip-item">
          <span className="tooltip-label">Classification:</span>
          <span className="tooltip-value">{isDeficit ? 'Deficit / Below Normal' : 'Surplus / Above Normal'}</span>
        </div>
      </div>
    );
  }
  return null;
}

export default function RainfallAnomalyChart({
  data,
  height = 280,
  title = "Precipitation Anomaly & Moisture Deficit",
  subtitle = "Deviations from 30-year climatological baseline (mm)"
}) {
  if (!data || data.length === 0) {
    return <div className="chart-empty-placeholder">No anomaly series available.</div>;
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
          <BarChart data={data} margin={{ top: 20, right: 30, left: 10, bottom: 25 }}>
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
              unit=" mm"
              width={65}
            />
            <Tooltip content={<CustomTooltip />} />

            {/* Zero Baseline Reference */}
            <ReferenceLine
              y={0}
              stroke="#94a3b8"
              strokeWidth={1.5}
              label={{
                value: 'Baseline (0 mm)',
                fill: '#94a3b8',
                fontSize: 11,
                position: 'right'
              }}
            />

            <Bar dataKey="anomaly" radius={[4, 4, 4, 4]} maxBarSize={32}>
              {data.map((entry, index) => {
                const color = entry.anomaly < -20 ? '#f43f5e' : entry.anomaly < 0 ? '#f59e0b' : '#10b981';
                return <Cell key={`cell-${index}`} fill={color} />;
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-footer-note">
        <span className="dot dot-surplus" /> Surplus (&gt; 0 mm)
        <span className="dot dot-mild-deficit" /> Mild Deficit (-20 to 0 mm)
        <span className="dot dot-severe-deficit" /> Acute Deficit (&lt; -20 mm)
      </div>
    </div>
  );
}

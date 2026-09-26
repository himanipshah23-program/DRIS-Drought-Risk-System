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
    const entry = payload[0].payload;
    const val = entry.oni;
    const state = entry.state;

    let badgeClass = 'badge-neutral';
    if (state === 'El Niño') badgeClass = 'badge-elnino';
    if (state === 'La Niña') badgeClass = 'badge-lanina';

    return (
      <div className="recharts-custom-tooltip">
        <div className="tooltip-header">{label}</div>
        <div className="tooltip-sub">[DEVELOPMENT / MOCK DATA]</div>
        <div className="tooltip-item">
          <span className="tooltip-label">Oceanic Niño Index (ONI):</span>
          <span className="tooltip-value font-mono">
            {val > 0 ? `+${val.toFixed(1)}` : val.toFixed(1)} °C
          </span>
        </div>
        <div className="tooltip-item">
          <span className="tooltip-label">ENSO Phase:</span>
          <span className={`tooltip-category-badge ${badgeClass}`}>{state}</span>
        </div>
        <div className="tooltip-item">
          <span className="tooltip-label">Teleconnection Impact:</span>
          <span className="tooltip-value">
            {val >= 0.5 ? 'Suppressed Monsoon Convection' : val <= -0.5 ? 'Enhanced Monsoon Convection' : 'Near-Average Teleconnections'}
          </span>
        </div>
      </div>
    );
  }
  return null;
}

export default function ENSOHistoryChart({
  data,
  height = 300,
  title = "Oceanic Niño Index (ONI) Multi-Month Trajectory",
  subtitle = "3-month running mean SST anomalies in the equatorial Niño 3.4 region (°C)"
}) {
  if (!data || data.length === 0) {
    return <div className="chart-empty-placeholder">No ENSO index series available.</div>;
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
              domain={[-1.5, 2.5]}
              unit=" °C"
              width={55}
            />
            <Tooltip content={<CustomTooltip />} />

            {/* Threshold References */}
            <ReferenceLine
              y={0.5}
              stroke="#f87171"
              strokeDasharray="4 4"
              label={{ value: 'El Niño Threshold (+0.5°C)', fill: '#f87171', fontSize: 10, position: 'right' }}
            />
            <ReferenceLine
              y={0}
              stroke="#64748b"
              strokeWidth={1}
            />
            <ReferenceLine
              y={-0.5}
              stroke="#38bdf8"
              strokeDasharray="4 4"
              label={{ value: 'La Niña Threshold (-0.5°C)', fill: '#38bdf8', fontSize: 10, position: 'right' }}
            />

            <Bar dataKey="oni" radius={[3, 3, 3, 3]} maxBarSize={28}>
              {data.map((entry, index) => {
                let fill = '#94a3b8'; // Neutral
                if (entry.oni >= 0.5) fill = entry.oni >= 1.5 ? '#ef4444' : '#f97316'; // Warm / El Niño
                if (entry.oni <= -0.5) fill = '#0ea5e9'; // Cool / La Niña
                return <Cell key={`cell-${index}`} fill={fill} />;
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-footer-note">
        <span className="dot dot-elnino" /> Warm Phase / El Niño (&ge; +0.5°C)
        <span className="dot dot-neutral" /> Neutral (-0.5°C to +0.5°C)
        <span className="dot dot-lanina" /> Cool Phase / La Niña (&le; -0.5°C)
      </div>
    </div>
  );
}

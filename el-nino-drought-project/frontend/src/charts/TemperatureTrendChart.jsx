import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine
} from 'recharts';

function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="recharts-custom-tooltip">
        <div className="tooltip-header">{label}</div>
        <div className="tooltip-sub">[DEVELOPMENT / MOCK DATA]</div>
        {payload.map((item, idx) => {
          if (item.value === null || item.value === undefined) return null;
          return (
            <div key={idx} className="tooltip-item">
              <span className="tooltip-dot" style={{ backgroundColor: item.color }} />
              <span className="tooltip-label">{item.name}:</span>
              <span className="tooltip-value">{item.value} °C</span>
            </div>
          );
        })}
      </div>
    );
  }
  return null;
}

export default function TemperatureTrendChart({
  data,
  height = 300,
  title = "Thermal Dynamics: Mean Temperature & Anomalies",
  subtitle = "Monthly temperature trajectories with climatological reference (°C)"
}) {
  if (!data || data.length === 0) {
    return <div className="chart-empty-placeholder">No temperature series available.</div>;
  }

  const transitionPoint = data.find((d) => d.isTransition)?.date || "Sep 26";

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
          <LineChart data={data} margin={{ top: 20, right: 30, left: 10, bottom: 25 }}>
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
              unit=" °C"
              domain={['dataMin - 2', 'dataMax + 2']}
              width={55}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              verticalAlign="top"
              align="right"
              wrapperStyle={{ paddingBottom: 12, fontSize: '0.8rem' }}
            />

            <ReferenceLine
              x={transitionPoint}
              stroke="#f59e0b"
              strokeDasharray="4 4"
              label={{
                value: 'Forecast Lead Horizon →',
                fill: '#fbbf24',
                fontSize: 11,
                position: 'top'
              }}
            />

            {/* Baseline Climatological Normal */}
            <Line
              type="monotone"
              dataKey="baseline"
              name="Climatological Normal"
              stroke="#64748b"
              strokeWidth={1.8}
              strokeDasharray="4 4"
              dot={false}
            />

            {/* Historical Observed */}
            <Line
              type="monotone"
              dataKey="historical"
              name="Historical Temp (Observed Mock)"
              stroke="#f59e0b"
              strokeWidth={2.5}
              dot={{ r: 3, fill: '#f59e0b' }}
              activeDot={{ r: 5 }}
            />

            {/* Forecast Projected */}
            <Line
              type="monotone"
              dataKey="forecast"
              name="Forecast Temp (Projected Mock)"
              stroke="#f43f5e"
              strokeWidth={2.5}
              strokeDasharray="3 3"
              dot={{ r: 4, fill: '#f43f5e' }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-footer-note">
        <span className="dot temp-hist-dot" /> Historical Mean
        <span className="dot temp-fore-dot" /> Forecast Mean
        <span className="dot baseline-dot" /> Climatological Reference
      </div>
    </div>
  );
}

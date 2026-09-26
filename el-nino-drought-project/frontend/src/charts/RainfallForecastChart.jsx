import React from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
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
              <span className="tooltip-value">{item.value} mm</span>
            </div>
          );
        })}
      </div>
    );
  }
  return null;
}

export default function RainfallForecastChart({
  data,
  height = 320,
  title = "Precipitation Trajectory: Historical vs Modeled Forecast",
  subtitle = "Monthly cumulative rainfall comparison with long-term baseline",
  unit = "mm"
}) {
  if (!data || data.length === 0) {
    return <div className="chart-empty-placeholder">No precipitation series available.</div>;
  }

  // Find transition point for reference line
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
          <ComposedChart data={data} margin={{ top: 20, right: 30, left: 10, bottom: 25 }}>
            <defs>
              <linearGradient id="historicalGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.3} />
              </linearGradient>
              <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.9} />
                <stop offset="95%" stopColor="#0284c7" stopOpacity={0.4} />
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
              unit={` ${unit}`}
              width={65}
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

            {/* Baseline Long-Term Normal */}
            <Line
              type="monotone"
              dataKey="baseline"
              name="Historical Normal Baseline"
              stroke="#94a3b8"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
            />

            {/* Historical Rainfall */}
            <Bar
              dataKey="historical"
              name="Historical Rainfall (Observed Mock)"
              fill="url(#historicalGrad)"
              radius={[4, 4, 0, 0]}
              maxBarSize={38}
            />

            {/* Forecast Rainfall */}
            <Bar
              dataKey="forecast"
              name="Forecast Rainfall (Modeled Mock)"
              fill="url(#forecastGrad)"
              stroke="#38bdf8"
              strokeWidth={1.5}
              strokeDasharray="2 2"
              radius={[4, 4, 0, 0]}
              maxBarSize={38}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-footer-note">
        <span className="dot historical-dot" /> Historical (Oct 25 – Sep 26)
        <span className="dot forecast-dot" /> Forecast Lead Period (Oct 26 – Mar 27)
        <span className="dot baseline-dot" /> 30-Year Normal
      </div>
    </div>
  );
}

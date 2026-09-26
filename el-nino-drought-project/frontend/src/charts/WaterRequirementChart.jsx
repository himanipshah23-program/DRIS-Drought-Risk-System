import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';

function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    const entry = payload[0].payload;
    return (
      <div className="recharts-custom-tooltip">
        <div className="tooltip-header">{label} ({entry.duration || ''})</div>
        <div className="tooltip-sub">[DEVELOPMENT / MOCK DATA]</div>
        {payload.map((item, idx) => (
          <div key={idx} className="tooltip-item">
            <span className="tooltip-dot" style={{ backgroundColor: item.color }} />
            <span className="tooltip-label">{item.name}:</span>
            <span className="tooltip-value font-mono">{item.value} mm</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
}

export default function WaterRequirementChart({
  data,
  cropName = "Cotton",
  height = 320,
  title = "Agro-Hydrological Balance: CWR vs Effective Rain vs Irrigation Need",
  subtitle = "Crop water requirement partitioning across phenological development stages (mm)"
}) {
  if (!data || data.length === 0) {
    return <div className="chart-empty-placeholder">No water requirement data available.</div>;
  }

  return (
    <div className="chart-card-wrapper">
      <div className="chart-header-row">
        <div>
          <h4 className="chart-title">{title} — {cropName}</h4>
          <p className="chart-subtitle">{subtitle}</p>
        </div>
        <span className="mock-data-tag">DEVELOPMENT / MOCK DATA</span>
      </div>

      <div style={{ width: '100%', height }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 20, right: 30, left: 10, bottom: 25 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2e384d" vertical={false} />
            <XAxis
              dataKey="stage"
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
            <Legend
              verticalAlign="top"
              align="right"
              wrapperStyle={{ paddingBottom: 12, fontSize: '0.8rem' }}
            />

            {/* Total Crop Water Requirement (ETc) */}
            <Bar
              dataKey="cwr"
              name="Crop Water Requirement (ETc)"
              fill="#38bdf8"
              radius={[4, 4, 0, 0]}
              maxBarSize={28}
            />

            {/* Effective Rainfall (Peff) */}
            <Bar
              dataKey="effectiveRainfall"
              name="Effective Rainfall (Peff)"
              fill="#10b981"
              radius={[4, 4, 0, 0]}
              maxBarSize={28}
            />

            {/* Net Irrigation Requirement (NIR) */}
            <Bar
              dataKey="irrigationRequirement"
              name="Net Irrigation Need (NIR)"
              fill="#f59e0b"
              radius={[4, 4, 0, 0]}
              maxBarSize={28}
            />

            {/* Modeled Deficit */}
            <Bar
              dataKey="deficit"
              name="Modeled Water Deficit"
              fill="#f43f5e"
              radius={[4, 4, 0, 0]}
              maxBarSize={28}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-footer-note">
        <span>FAO-56 Penman-Monteith Framework: <code>NIR = ETc - Peff</code></span>
        <span>• Unmitigated deficit occurs when available irrigation &lt; NIR</span>
      </div>
    </div>
  );
}

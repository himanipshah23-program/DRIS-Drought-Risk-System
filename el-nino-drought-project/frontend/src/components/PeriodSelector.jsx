import React from 'react';
import { Calendar } from 'lucide-react';

const DEFAULT_PERIODS = [
  { id: '6m', label: '6-Month Lead Horizon (Oct 2026 – Mar 2027)' },
  { id: '12m', label: '12-Month Extended Horizon (Oct 2026 – Sep 2027)' },
  { id: 'historical_baseline', label: 'Historical 12-Month Cycle (Oct 2025 – Sep 2026)' },
  { id: 'climatic_30yr', label: 'Climatological Normal Baseline (1991–2020)' }
];

export default function PeriodSelector({
  selectedPeriodId = '6m',
  onSelectPeriod,
  options = DEFAULT_PERIODS,
  className = ''
}) {
  return (
    <div className={`period-selector-wrapper ${className}`}>
      <label className="selector-label">
        <Calendar size={14} className="text-accent" />
        <span>Analysis Window</span>
      </label>
      <div className="selector-select-container">
        <select
          value={selectedPeriodId}
          onChange={(e) => onSelectPeriod && onSelectPeriod(e.target.value)}
          className="selector-select"
        >
          {options.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

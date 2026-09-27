import React from 'react';
import { Calendar } from 'lucide-react';

const FORECAST_PERIODS = [
  {
    id: '6m',
    label: '6-Month Forecast',
  },
  {
    id: 'historical_baseline',
    label: 'Historical 12-Month Cycle',
  },
  {
    id: 'climatic_30yr',
    label: 'Climatological Baseline',
  },
];

export default function PeriodSelector({
  selectedPeriodId = '6m',
  onSelectPeriod,
  options = FORECAST_PERIODS,
  className = '',
}) {
  return (
    <div className={`period-selector-wrapper ${className}`}>
      <label className="selector-label">
        <Calendar size={15} />
        <span>Analysis Window</span>
      </label>

      <div className="selector-select-container">
        <select
          value={selectedPeriodId}
          onChange={(event) =>
            onSelectPeriod?.(event.target.value)
          }
          className="selector-select"
        >
          {options.map((option) => (
            <option
              key={option.id}
              value={option.id}
            >
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
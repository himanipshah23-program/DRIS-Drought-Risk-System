import React from 'react';
import { MapPin } from 'lucide-react';
import { MOCK_REGIONS } from '../data/mockData';

export default function RegionSelector({
  selectedRegionId,
  onSelectRegion,
  regions = MOCK_REGIONS,
  className = ''
}) {
  return (
    <div className={`region-selector-wrapper ${className}`}>
      <label className="selector-label">
        <MapPin size={14} className="text-accent" />
        <span>Agro-Climatic Region</span>
      </label>
      <div className="selector-select-container">
        <select
          value={selectedRegionId}
          onChange={(e) => onSelectRegion(e.target.value)}
          className="selector-select"
        >
          {regions.map((region) => (
            <option key={region.id} value={region.id}>
              {region.name} ({region.droughtCategory} Risk)
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

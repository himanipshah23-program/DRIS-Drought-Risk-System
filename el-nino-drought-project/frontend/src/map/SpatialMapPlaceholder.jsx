import React from 'react';
import { MapPin, Globe, Compass } from 'lucide-react';

export default function SpatialMapPlaceholder({ title = "Regional Agro-Climatic Spatial Map", regions = [] }) {
  return (
    <div className="spatial-map-container">
      <div className="spatial-map-header">
        <div className="map-title-group">
          <Globe size={18} className="text-accent" />
          <span className="map-title">{title}</span>
        </div>
        <span className="badge-tag">GIS / Leaflet Layer Placeholder</span>
      </div>

      <div className="spatial-map-canvas">
        <div className="map-grid-overlay"></div>
        <div className="compass-icon">
          <Compass size={28} />
        </div>

        {/* Spatial Zone Wireframe Markers */}
        <div className="spatial-zone-marker zone-1">
          <MapPin size={22} className="pin-icon" />
          <span className="zone-label">Zone 1: Semi-Arid Basin</span>
        </div>
        <div className="spatial-zone-marker zone-2">
          <MapPin size={22} className="pin-icon" />
          <span className="zone-label">Zone 2: Grain Belt</span>
        </div>
        <div className="spatial-zone-marker zone-3">
          <MapPin size={22} className="pin-icon" />
          <span className="zone-label">Zone 3: River Delta</span>
        </div>

        <div className="map-center-overlay">
          <Globe size={36} className="text-accent mb-2" />
          <h4>Spatial Drought & Soil Moisture Mapping</h4>
          <p>
            Interactive GIS layer will render geoJSON shapefiles, weather stations, and SPI/SPEI heatmaps upon data integration.
          </p>
          <span className="map-pending-badge">Awaiting Shapefiles & Geo-coordinates</span>
        </div>
      </div>

      <div className="map-footer-info">
        <span>Coordinate System: WGS84 (EPSG:4326)</span>
        <span>Resolution: Target 0.25° x 0.25° Gridded Ingestion</span>
      </div>
    </div>
  );
}

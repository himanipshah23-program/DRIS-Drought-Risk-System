import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import indiaGeoJson from '../data/indiaStates.json';
import { MOCK_REGIONS, MOCK_CROPS, MOCK_DATA_DISCLAIMER } from '../data/mockData';
import { MapPin, Droplets, AlertTriangle, CloudRain, Thermometer, ShieldAlert, ArrowRight } from 'lucide-react';

// Color scale for drought categories
function getDroughtColor(category) {
  switch (category) {
    case 'Severe':
      return '#f43f5e'; // Rose / Red
    case 'Moderate':
      return '#f59e0b'; // Amber / Orange
    case 'Mild':
      return '#eab308'; // Yellow
    case 'Normal':
      return '#10b981'; // Emerald / Green
    default:
      return '#475569'; // Slate for unmonitored baseline
  }
}

export default function IndiaMap({
  selectedRegionId = 'maharashtra',
  onSelectRegion,
  height = 540,
  title = "India Agro-Climatic Spatial Drought Risk Map",
  selectedCropId = 'cotton'
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const geoJsonLayerRef = useRef(null);

  const [activeRegion, setActiveRegion] = useState(() => {
    return MOCK_REGIONS.find((r) => r.id === selectedRegionId) || MOCK_REGIONS[0];
  });

  const selectedCrop = MOCK_CROPS.find((c) => c.id === selectedCropId) || MOCK_CROPS[2];

  // Sync activeRegion when selectedRegionId prop changes
  useEffect(() => {
    const found = MOCK_REGIONS.find((r) => r.id === selectedRegionId);
    if (found) {
      setActiveRegion(found);
    }
  }, [selectedRegionId]);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Destroy prior map instance if existing (handles StrictMode double invocation & HMR)
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    // Center on India [22.5, 79.5]
    const map = L.map(mapContainerRef.current, {
      center: [22.0, 79.2],
      zoom: 4.4,
      minZoom: 4,
      maxZoom: 7,
      zoomControl: true,
      attributionControl: false,
      scrollWheelZoom: false
    });

    mapInstanceRef.current = map;

    // CartoDB Dark Matter tile layer for premium scientific dark aesthetic
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      subdomains: 'abcd'
    }).addTo(map);

    // Style function for India GeoJSON features
    const styleFeature = (feature) => {
      const stateName = feature.properties?.st_nm || '';
      // Find matching mock region
      const match = MOCK_REGIONS.find((r) =>
        r.geoName.toLowerCase() === stateName.toLowerCase() ||
        r.name.toLowerCase().includes(stateName.toLowerCase())
      );

      const isSelected = match && match.id === selectedRegionId;
      const droughtCat = match ? match.droughtCategory : 'Normal';
      const fillColor = match ? getDroughtColor(droughtCat) : '#334155';

      return {
        fillColor: fillColor,
        weight: isSelected ? 2.5 : 1,
        opacity: 1,
        color: isSelected ? '#38bdf8' : '#1e293b',
        dashArray: isSelected ? '' : '1',
        fillOpacity: isSelected ? 0.85 : match ? 0.6 : 0.25
      };
    };

    // Interaction handlers
    const onEachFeature = (feature, layer) => {
      const stateName = feature.properties?.st_nm || '';
      const match = MOCK_REGIONS.find((r) =>
        r.geoName.toLowerCase() === stateName.toLowerCase() ||
        r.name.toLowerCase().includes(stateName.toLowerCase())
      );

      const tooltipText = match
        ? `<strong>${match.name}</strong><br/>Drought Risk: <span style="color:${getDroughtColor(match.droughtCategory)}">${match.droughtCategory}</span><br/>SPI: ${match.spi.toFixed(2)}<br/>Rainfall Anomaly: ${match.rainfallAnomaly}%`
        : `<strong>${stateName}</strong><br/>Baseline Normal Monitor`;

      layer.bindTooltip(tooltipText, {
        sticky: true,
        className: 'leaflet-custom-tooltip'
      });

      layer.on({
        mouseover: (e) => {
          const l = e.target;
          l.setStyle({
            weight: 2.5,
            color: '#38bdf8',
            fillOpacity: 0.85
          });
          if (!L.Browser.ie && !L.Browser.opera && !L.Browser.edge) {
            l.bringToFront();
          }
        },
        mouseout: (e) => {
          if (geoJsonLayerRef.current) {
            geoJsonLayerRef.current.resetStyle(e.target);
          }
        },
        click: () => {
          if (match) {
            setActiveRegion(match);
            if (onSelectRegion) {
              onSelectRegion(match.id);
            }
          }
        }
      });
    };

    // Render GeoJSON Layer
    const geoJsonLayer = L.geoJSON(indiaGeoJson, {
      style: styleFeature,
      onEachFeature: onEachFeature
    }).addTo(map);

    geoJsonLayerRef.current = geoJsonLayer;

    // Cleanup on unmount
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [selectedRegionId]);

  return (
    <div className="india-map-component-wrapper">
      <div className="map-header-bar">
        <div>
          <h3 className="map-component-title">{title}</h3>
          <p className="map-component-subtitle">
            Interactive state boundaries displaying Standardized Precipitation Index (SPI) drought severity zones
          </p>
        </div>
        <span className="mock-data-tag">DEVELOPMENT / MOCK DATA</span>
      </div>

      <div className="india-map-layout">
        {/* Leaflet Map Canvas */}
        <div className="map-canvas-container" style={{ height }}>
          <div ref={mapContainerRef} className="leaflet-map-element" />

          {/* Map Legend */}
          <div className="map-drought-legend">
            <span className="legend-title">Drought Severity (SPI)</span>
            <div className="legend-row">
              <span className="legend-swatch" style={{ background: '#f43f5e' }}></span>
              <span>Severe (SPI &le; -1.5)</span>
            </div>
            <div className="legend-row">
              <span className="legend-swatch" style={{ background: '#f59e0b' }}></span>
              <span>Moderate (-1.5 to -1.0)</span>
            </div>
            <div className="legend-row">
              <span className="legend-swatch" style={{ background: '#eab308' }}></span>
              <span>Mild (-1.0 to 0)</span>
            </div>
            <div className="legend-row">
              <span className="legend-swatch" style={{ background: '#10b981' }}></span>
              <span>Normal (&gt; 0)</span>
            </div>
            <div className="legend-caption">Click state polygon to inspect</div>
          </div>
        </div>

        {/* Selected Region Detailed Inspection Panel */}
        <div className="map-detail-panel">
          <div className="detail-panel-header">
            <div className="panel-badge-group">
              <span className="region-zone-tag">{activeRegion.zone}</span>
              <span
                className="region-risk-pill"
                style={{
                  backgroundColor: `${getDroughtColor(activeRegion.droughtCategory)}20`,
                  color: getDroughtColor(activeRegion.droughtCategory),
                  borderColor: `${getDroughtColor(activeRegion.droughtCategory)}50`
                }}
              >
                <AlertTriangle size={13} /> {activeRegion.droughtCategory} Drought
              </span>
            </div>
            <h4 className="detail-region-name">{activeRegion.name}</h4>
          </div>

          {/* KPI Mini Grid */}
          <div className="detail-kpi-grid">
            <div className="detail-kpi-card">
              <div className="kpi-icon-label">
                <CloudRain size={14} className="text-accent" />
                <span>Forecast Rain</span>
              </div>
              <div className="kpi-main-val">{activeRegion.forecastRainfall} mm</div>
              <div className="kpi-sub-val text-muted">Baseline: {activeRegion.baselineRainfall} mm</div>
            </div>

            <div className="detail-kpi-card">
              <div className="kpi-icon-label">
                <AlertTriangle size={14} className="text-warning" />
                <span>Rainfall Anomaly</span>
              </div>
              <div className="kpi-main-val text-danger">{activeRegion.rainfallAnomaly}%</div>
              <div className="kpi-sub-val text-muted">{activeRegion.rainfallAnomalyMm} mm Deficit</div>
            </div>

            <div className="detail-kpi-card">
              <div className="kpi-icon-label">
                <ShieldAlert size={14} className="text-warning" />
                <span>Drought Index (SPI)</span>
              </div>
              <div className="kpi-main-val font-mono">{activeRegion.spi.toFixed(2)}</div>
              <div className="kpi-sub-val text-muted">Standardized Multiscalar</div>
            </div>

            <div className="detail-kpi-card">
              <div className="kpi-icon-label">
                <Thermometer size={14} className="text-danger" />
                <span>Thermal Anomaly</span>
              </div>
              <div className="kpi-main-val text-danger">+{activeRegion.temperatureAnomaly}°C</div>
              <div className="kpi-sub-val text-muted">Mean: {activeRegion.meanTemperature}°C</div>
            </div>
          </div>

          {/* Agricultural Water Requirement Summary */}
          <div className="detail-agro-section">
            <div className="agro-header">
              <Droplets size={16} className="text-accent" />
              <span>Modeled Water Demand ({selectedCrop.name})</span>
            </div>
            <div className="agro-bars">
              <div className="agro-metric-row">
                <span>Crop Water Requirement (CWR)</span>
                <span className="font-mono">{activeRegion.cropWaterRequirement} mm</span>
              </div>
              <div className="agro-metric-row">
                <span>Effective Rainfall (Peff)</span>
                <span className="font-mono text-success">{activeRegion.effectiveRainfall} mm</span>
              </div>
              <div className="agro-metric-row">
                <span>Net Irrigation Requirement</span>
                <span className="font-mono text-warning">{activeRegion.irrigationRequirement} mm</span>
              </div>
              <div className="agro-metric-row deficit-row">
                <span>Unmitigated Irrigation Deficit</span>
                <span className="font-mono text-danger font-bold">{activeRegion.irrigationDeficit} mm</span>
              </div>
            </div>
          </div>

          <div className="detail-panel-footer">
            <p className="detail-disclaimer">
              {MOCK_DATA_DISCLAIMER}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

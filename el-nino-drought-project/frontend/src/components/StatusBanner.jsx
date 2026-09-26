import React from 'react';
import { Info, AlertCircle } from 'lucide-react';

export default function StatusBanner({ message, type = 'info' }) {
  const isAlert = type === 'alert' || type === 'warning';
  
  return (
    <div className={`status-banner ${isAlert ? 'status-banner-alert' : 'status-banner-info'}`}>
      <div className="status-banner-icon">
        {isAlert ? <AlertCircle size={20} /> : <Info size={20} />}
      </div>
      <div className="status-banner-content">
        <strong>Phase 1 Scaffolding: </strong>
        <span>
          {message || 'ML models and empirical dataset integrations are intentionally pending. No fabricated scientific predictions are displayed.'}
        </span>
      </div>
    </div>
  );
}

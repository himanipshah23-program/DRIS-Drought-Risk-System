import React, { useEffect, useState } from 'react';
import {
  CloudRain,
  CheckCircle,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { apiService } from '../services/api';
import { PROJECT_INFO } from '../data/constants';

export default function Navbar() {
  const [backendStatus, setBackendStatus] = useState('checking');

  const checkHealth = async () => {
    setBackendStatus('checking');

    try {
      const res = await apiService.getHealth();

     if (res && (res.status === 'ok' || res.status === 'healthy')) {
        setBackendStatus('online');
      } else {
        setBackendStatus('offline');
      }
    } catch (error) {
      setBackendStatus('offline');
    }
  };

  useEffect(() => {
    checkHealth();

    const interval = setInterval(checkHealth, 15000);

    return () => clearInterval(interval);
  }, []);

  return (
    <header className="navbar">
      <div className="navbar-brand">
        <div className="navbar-logo-icon">
          <CloudRain size={24} color="#38bdf8" />
        </div>

        <div className="navbar-title-group">
          <h1 className="navbar-title">
            DRIS
          </h1>

          <span className="navbar-subtitle">
            Drought Risk Intelligence System
          </span>
        </div>
      </div>

      <div className="navbar-meta">
        <div
          className="backend-status-indicator"
          onClick={checkHealth}
          title="Click to refresh backend health"
        >
          {backendStatus === 'checking' && (
            <span className="status-pill status-checking">
              <RefreshCw size={12} className="spin" />
              Checking Backend
            </span>
          )}

          {backendStatus === 'online' && (
            <span className="status-pill status-online">
              <CheckCircle size={12} />
              Backend Online (Flask)
            </span>
          )}

          {backendStatus === 'offline' && (
            <span className="status-pill status-offline">
              <AlertCircle size={12} />
              Backend Offline (5000)
            </span>
          )}
        </div>

        <div className="phase-pill">
          {PROJECT_INFO.phase}
        </div>
      </div>
    </header>
  );
}
import React, { useEffect, useState } from 'react';
import {
  CloudRain,
  Activity,
  RefreshCw,
  Radio,
} from 'lucide-react';

const REFRESH_INTERVAL = 60 * 1000;

export default function Navbar() {
  const [autoRefresh, setAutoRefresh] = useState(() => {
    try {
      return localStorage.getItem('dris-auto-refresh') !== 'off';
    } catch {
      return true;
    }
  });

  const [clock, setClock] = useState(new Date());
  const [lastRefresh, setLastRefresh] = useState(new Date());

  // Live clock
  useEffect(() => {
    const timer = setInterval(() => {
      setClock(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Auto refresh
  useEffect(() => {
    try {
      localStorage.setItem(
        'dris-auto-refresh',
        autoRefresh ? 'on' : 'off'
      );
    } catch {
      // Ignore localStorage failures.
    }

    if (!autoRefresh) {
      return undefined;
    }

    const refreshTimer = setInterval(() => {
      window.location.reload();
    }, REFRESH_INTERVAL);

    return () => clearInterval(refreshTimer);
  }, [autoRefresh]);

  const formattedTime = clock.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const formattedRefresh = lastRefresh.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const formattedDate = clock.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const manualRefresh = () => {
    setLastRefresh(new Date());
    window.location.reload();
  };

  return (
    <header className="top-navbar">

      <div className="top-brand">
        <div className="top-logo">
          <CloudRain size={27} strokeWidth={1.7} />
        </div>

        <div className="top-brand-text">
          <strong>DRIS</strong>
          <span>Drought Risk Intelligence System</span>
        </div>
      </div>

      <div className="top-system">

        {/* Live system state */}
        <div className="system-status">
          <span className="system-dot" />

          <div>
            <strong>Backend Online</strong>
            <small>Flask API</small>
          </div>
        </div>

        <div className="system-divider" />

        {/* Feed status */}
        <div className="dris-feed-status">
          <Radio size={15} />

          <div>
            <strong>Climate Feed</strong>
            <small>
              Live Weather + NOAA ENSO
            </small>
          </div>
        </div>

        <div className="system-divider" />
        <div className="dris-live-badge">
  <span className="dris-live-dot" />
  <span>LIVE DATA</span>
</div>

        {/* Refresh status */}
        <div className="dris-refresh-panel">

          <div className="dris-refresh-meta">
            <small>Last refresh</small>
            <strong>{formattedRefresh}</strong>
          </div>

          <button
            type="button"
            className="dris-refresh-button"
            onClick={manualRefresh}
            title="Refresh climate data"
            aria-label="Refresh climate data"
          >
            <RefreshCw size={14} />
          </button>

          <button
            type="button"
            className={`dris-auto-refresh ${
              autoRefresh ? 'is-on' : 'is-off'
            }`}
            onClick={() => setAutoRefresh((value) => !value)}
          >
            <span className="dris-auto-dot" />
            AUTO {autoRefresh ? 'ON' : 'OFF'}
          </button>

        </div>

        <div className="system-divider" />

        {/* System clock */}
        <div className="system-name">
          <Activity size={15} />

          <div>
            <span>Climate Risk & Forecasting</span>
            <small>
              {formattedDate} • {formattedTime}
            </small>
          </div>
        </div>

      </div>
    </header>
  );
}
import React from 'react';
import { CloudRain, Activity, Server } from 'lucide-react';

export default function Navbar() {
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
        <div className="system-status">
          <span className="system-dot" />

          <div>
            <strong>Backend Online</strong>
            <small>Flask API</small>
          </div>
        </div>

        <div className="system-divider" />

        <div className="system-name">
          <Activity size={15} />
          <span>Climate Risk & Forecasting</span>
        </div>
      </div>
    </header>
  );
}
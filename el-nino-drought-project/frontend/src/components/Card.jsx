import React from 'react';

export default function Card({ title, subtitle, badge, children, className = '', headerAction }) {
  return (
    <div className={`dashboard-card ${className}`}>
      {(title || subtitle || badge || headerAction) && (
        <div className="card-header">
          <div>
            {title && <h3 className="card-title">{title}</h3>}
            {subtitle && <p className="card-subtitle">{subtitle}</p>}
          </div>
          <div className="card-header-actions">
            {badge && <span className="card-badge">{badge}</span>}
            {headerAction}
          </div>
        </div>
      )}
      <div className="card-body">
        {children}
      </div>
    </div>
  );
}

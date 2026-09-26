import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  LineChart,
  AlertTriangle,
  Droplets,
  Waves,
  BookOpen,
  Layers,
  Database,
  Cpu
} from 'lucide-react';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/forecast', label: 'Forecast Analytics', icon: LineChart },
  { path: '/drought', label: 'Drought Intelligence', icon: AlertTriangle },
  { path: '/water-requirement', label: 'Water Requirement', icon: Droplets },
  { path: '/enso', label: 'El Niño Insights', icon: Waves },
  { path: '/about', label: 'About / Methodology', icon: BookOpen },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-section-title">SYSTEM MODULES</div>
      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
              }
            >
              <Icon size={18} className="sidebar-icon" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-section-title">INTEGRATION STATUS</div>
        <div className="status-item">
          <Database size={14} className="text-warning" />
          <span>Datasets:</span>
          <span className="badge-pending">Pending</span>
        </div>
        <div className="status-item">
          <Cpu size={14} className="text-warning" />
          <span>ML Models:</span>
          <span className="badge-pending">Pending</span>
        </div>
        <div className="status-item">
          <Layers size={14} className="text-success" />
          <span>Architecture:</span>
          <span className="badge-ready">Ready</span>
        </div>
      </div>
    </aside>
  );
}

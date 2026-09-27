import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  LineChart,
  AlertTriangle,
  Droplets,
  Waves,
  BookOpen,
} from 'lucide-react';

const navItems = [
  {
    path: '/',
    label: 'Dashboard',
    icon: LayoutDashboard,
  },
  {
    path: '/forecast',
    label: 'Forecast Analytics',
    icon: LineChart,
  },
  {
    path: '/drought',
    label: 'Drought Intelligence',
    icon: AlertTriangle,
  },
  {
    path: '/water-requirement',
    label: 'Water Requirement',
    icon: Droplets,
  },
  {
    path: '/enso',
    label: 'El Niño Insights',
    icon: Waves,
  },
  {
    path: '/about',
    label: 'Methodology',
    icon: BookOpen,
  },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-section-title">
        EXPLORE
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `sidebar-link ${
                  isActive ? 'sidebar-link-active' : ''
                }`
              }
            >
              <Icon
                size={18}
                className="sidebar-icon"
              />

              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
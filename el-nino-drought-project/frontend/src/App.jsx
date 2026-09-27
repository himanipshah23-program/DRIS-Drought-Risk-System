import React from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom';

import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';

import Dashboard from './pages/Dashboard';
import ForecastAnalytics from './pages/ForecastAnalytics';
import DroughtIntelligence from './pages/DroughtIntelligence';
import WaterRequirement from './pages/WaterRequirement';
import EnsoInsights from './pages/EnsoInsights';
import AboutMethodology from './pages/AboutMethodology';

import './App.css';

function PageAtmosphere({ pageClass }) {
  if (pageClass === 'page-drought') {
    return (
      <div className="global-atmosphere drought-atmosphere" aria-hidden="true">
        <div className="drought-heat haze-one" />
        <div className="drought-heat haze-two" />

        <div className="drought-sun-glow" />

        <div className="drought-lightning lightning-one" />
        <div className="drought-lightning lightning-two" />

        <div className="dry-particle dry-particle-one" />
        <div className="dry-particle dry-particle-two" />
        <div className="dry-particle dry-particle-three" />
        <div className="dry-particle dry-particle-four" />

        <div className="drought-ground-haze" />
      </div>
    );
  }

  if (pageClass === 'page-water') {
    return (
      <div className="global-atmosphere water-atmosphere-global" aria-hidden="true">
        <div className="global-water-glow water-glow-a" />
        <div className="global-water-glow water-glow-b" />

        <div className="global-water-wave wave-a" />
        <div className="global-water-wave wave-b" />
        <div className="global-water-wave wave-c" />

        <div className="global-water-ripple ripple-a" />
        <div className="global-water-ripple ripple-b" />
        <div className="global-water-ripple ripple-c" />

        <div className="global-water-drop drop-a" />
        <div className="global-water-drop drop-b" />
        <div className="global-water-drop drop-c" />
        <div className="global-water-drop drop-d" />
        <div className="global-water-drop drop-e" />
      </div>
    );
  }

  return null;
}

function MainContent() {
  const location = useLocation();

  let pageClass = 'page-dashboard';

  if (location.pathname === '/forecast') {
    pageClass = 'page-forecast';
  } else if (location.pathname === '/drought') {
    pageClass = 'page-drought';
  } else if (
    location.pathname === '/water-requirement' ||
    location.pathname === '/agriculture'
  ) {
    pageClass = 'page-water';
  } else if (location.pathname === '/enso') {
    pageClass = 'page-enso';
  } else if (location.pathname === '/about') {
    pageClass = 'page-about';
  }

  return (
    <main className={`main-content ${pageClass}`}>
      <PageAtmosphere pageClass={pageClass} />

      <div className="route-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/forecast" element={<ForecastAnalytics />} />
          <Route path="/drought" element={<DroughtIntelligence />} />
          <Route
            path="/water-requirement"
            element={<WaterRequirement />}
          />
          <Route
            path="/agriculture"
            element={<WaterRequirement />}
          />
          <Route path="/enso" element={<EnsoInsights />} />
          <Route path="/about" element={<AboutMethodology />} />
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </div>
    </main>
  );
}

export default function App() {
  return (
    <Router>
      <div className="app-layout">
        <Navbar />

        <div className="app-body">
          <Sidebar />
          <MainContent />
        </div>

        <Footer />
      </div>
    </Router>
  );
}
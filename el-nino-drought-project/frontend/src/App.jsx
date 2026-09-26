import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';

// Pages
import Dashboard from './pages/Dashboard';
import ForecastAnalytics from './pages/ForecastAnalytics';
import DroughtIntelligence from './pages/DroughtIntelligence';
import WaterRequirement from './pages/WaterRequirement';
import EnsoInsights from './pages/EnsoInsights';
import AboutMethodology from './pages/AboutMethodology';

import './App.css';

export default function App() {
  return (
    <Router>
      <div className="app-layout">
        <Navbar />
        <div className="app-body">
          <Sidebar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/forecast" element={<ForecastAnalytics />} />
              <Route path="/drought" element={<DroughtIntelligence />} />
              <Route path="/water-requirement" element={<WaterRequirement />} />
              <Route path="/agriculture" element={<WaterRequirement />} />
              <Route path="/enso" element={<EnsoInsights />} />
              <Route path="/about" element={<AboutMethodology />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
        <Footer />
      </div>
    </Router>
  );
}

import React from 'react';
import { Link } from 'react-router-dom';
import {
  CloudRain,
  Droplets,
  Thermometer,
  AlertTriangle,
  Waves,
  ArrowUpRight,
  MapPin,
  Activity,
  CloudLightning,
} from 'lucide-react';

const rainDrops = Array.from({ length: 55 }, (_, i) => ({
  id: i,
  left: `${(i * 37) % 100}%`,
  delay: `${(i % 12) * 0.17}s`,
  duration: `${0.7 + (i % 5) * 0.18}s`,
}));

const mist = Array.from({ length: 8 }, (_, i) => ({
  id: i,
  left: `${i * 15 - 5}%`,
  delay: `${i * 0.8}s`,
}));

function ClimateAtmosphere() {
  return (
    <div className="climate-atmosphere" aria-hidden="true">
      <div className="atmosphere-glow glow-one" />
      <div className="atmosphere-glow glow-two" />

      <div className="rain-layer">
        {rainDrops.map((drop) => (
          <span
            key={drop.id}
            className="rain-drop"
            style={{
              left: drop.left,
              animationDelay: drop.delay,
              animationDuration: drop.duration,
            }}
          />
        ))}
      </div>

      <div className="mist-layer">
        {mist.map((item) => (
          <span
            key={item.id}
            className="mist-cloud"
            style={{
              left: item.left,
              animationDelay: item.delay,
            }}
          />
        ))}
      </div>

      <div className="lightning-flash" />
    </div>
  );
}

function StatCard({ icon: Icon, label, value, detail, tone }) {
  return (
    <div className={`climate-stat climate-stat-${tone}`}>
      <div className="stat-icon">
        <Icon size={19} />
      </div>

      <div className="stat-copy">
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        <div className="stat-detail">{detail}</div>
      </div>

      <div className="stat-scan" />
    </div>
  );
}

export default function Dashboard() {
  return (
    <div className="climate-dashboard">
      <ClimateAtmosphere />

      <div className="dashboard-content">
        {/* HEADER */}
        <section className="climate-header">
          <div>
            <div className="eyebrow">
              <Activity size={13} />
              LIVE CLIMATE INTELLIGENCE
            </div>

            <h1>
              Maharashtra
              <span>Climate Risk Monitor</span>
            </h1>

            <p>
              Marathwada / Vidarbha · Agricultural water risk assessment
            </p>
          </div>

          <div className="climate-status">
            <span className="status-pulse" />
            <div>
              <strong>BACKEND ONLINE</strong>
              <small>Flask intelligence service</small>
            </div>
          </div>
        </section>

        {/* REGION */}
        <section className="region-strip">
          <div className="region-location">
            <MapPin size={17} />
            <div>
              <span>AGRO-CLIMATIC REGION</span>
              <strong>Maharashtra · Marathwada / Vidarbha</strong>
            </div>
          </div>

          <div className="live-indicator">
            <span />
            Climate state updating
          </div>
        </section>

        {/* MAIN CLIMATE STATE */}
        <section className="climate-state">
          <div className="state-copy">
            <div className="eyebrow">CURRENT CLIMATE STATE</div>

            <h2>
              <span className="danger-word">SEVERE</span>
              <br />
              DROUGHT RISK
            </h2>

            <p>
              Rainfall deficit and drought indicators are being monitored
              against the regional baseline.
            </p>

            <Link to="/drought" className="risk-action">
              Open Drought Intelligence
              <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="storm-visual">
            <div className="storm-cloud">
              <CloudLightning size={90} strokeWidth={1.1} />
            </div>

            <div className="storm-ring ring-one" />
            <div className="storm-ring ring-two" />

            <div className="risk-number">
              <span>DRI</span>
              <strong>-1.78</strong>
            </div>
          </div>
        </section>

        {/* METRICS */}
        <section className="climate-grid">
          <StatCard
            icon={CloudRain}
            label="Forecast Rainfall"
            value="342 mm"
            detail="Regional baseline: 520 mm"
            tone="rain"
          />

          <StatCard
            icon={Droplets}
            label="Rainfall Anomaly"
            value="-34.2%"
            detail="-178 mm from normal"
            tone="water"
          />

          <StatCard
            icon={AlertTriangle}
            label="Drought Index"
            value="-1.78"
            detail="Severe drought signal"
            tone="danger"
          />

          <StatCard
            icon={Thermometer}
            label="Climate Pressure"
            value="HIGH"
            detail="Agricultural water stress"
            tone="heat"
          />
        </section>

        {/* VISUAL INTELLIGENCE */}
        <section className="intelligence-grid">
          <div className="intelligence-card rainfall-card">
            <div className="intelligence-header">
              <div>
                <span className="eyebrow">RAINFALL SIGNAL</span>
                <h3>Atmospheric Pattern</h3>
              </div>

              <CloudRain size={22} />
            </div>

            <div className="rain-wave">
              <div className="wave wave-one" />
              <div className="wave wave-two" />
              <div className="wave wave-three" />
            </div>

            <div className="signal-footer">
              <span>Forecast rainfall</span>
              <strong>342 mm</strong>
            </div>
          </div>

          <div className="intelligence-card drought-card">
            <div className="intelligence-header">
              <div>
                <span className="eyebrow">DROUGHT SIGNAL</span>
                <h3>Risk Intensity</h3>
              </div>

              <CloudLightning size={22} />
            </div>

            <div className="risk-meter">
              <div className="risk-meter-fill" />
              <div className="risk-marker" />
            </div>

            <div className="risk-scale">
              <span>NORMAL</span>
              <span>WATCH</span>
              <strong>SEVERE</strong>
            </div>
          </div>
        </section>

        {/* MODULES */}
        <section className="module-section">
          <div className="eyebrow">INTELLIGENCE MODULES</div>

          <div className="module-grid">
            <Link to="/forecast" className="module-card">
              <CloudRain size={22} />
              <div>
                <strong>Forecast Analytics</strong>
                <span>Rainfall & temperature signals</span>
              </div>
              <ArrowUpRight size={16} />
            </Link>

            <Link to="/drought" className="module-card">
              <AlertTriangle size={22} />
              <div>
                <strong>Drought Intelligence</strong>
                <span>Risk evolution & severity</span>
              </div>
              <ArrowUpRight size={16} />
            </Link>

            <Link to="/water-requirement" className="module-card">
              <Droplets size={22} />
              <div>
                <strong>Water Requirement</strong>
                <span>Agricultural demand assessment</span>
              </div>
              <ArrowUpRight size={16} />
            </Link>

            <Link to="/enso" className="module-card">
              <Waves size={22} />
              <div>
                <strong>El Niño Insights</strong>
                <span>Climate-driver intelligence</span>
              </div>
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
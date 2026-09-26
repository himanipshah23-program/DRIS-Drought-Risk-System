import React from 'react';
import Card from '../components/Card';
import {
  CheckCircle2,
  Database,
  CloudRain,
  Activity,
  Brain,
  Droplets,
  BarChart3,
  Map,
} from 'lucide-react';

export default function AboutMethodology() {
  return (
    <div className="page-container">

      {/* Header */}
      <div className="page-header">
        <div>
          <div
            style={{
              color: '#38bdf8',
              fontSize: '0.72rem',
              letterSpacing: '0.1em',
              fontWeight: 800,
              marginBottom: '0.3rem',
            }}
          >
            PROJECT DOCUMENTATION & METHODOLOGY
          </div>

          <h2 className="page-title">
            About Project & Scientific Methodology
          </h2>

          <p className="page-subtitle">
            El Niño-Based Drought Risk and Agricultural Water Requirement
            Prediction using Time-Series Forecasting
          </p>
        </div>
      </div>

      {/* Project objective */}
      <Card
        title="Project Objective"
        subtitle="Problem statement and analytical objective"
      >
        <p className="text-secondary">
          This project investigates the relationship between ENSO conditions,
          regional rainfall variability and drought-related water stress across
          selected agro-climatic regions of India.
        </p>

        <p className="text-secondary mt-2">
          The system combines historical climate observations, the Oceanic Niño
          Index (ONI), rainfall anomaly analysis, Standardized Precipitation
          Index (SPI-3), drought-risk classification and rainfall forecasting
          into an interactive decision-support dashboard.
        </p>

        <p className="text-secondary mt-2">
          The final workflow is:
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns:
              'repeat(auto-fit, minmax(170px, 1fr))',
            gap: '10px',
            marginTop: '15px',
          }}
        >
          {[
            ['ENSO', 'NOAA ONI'],
            ['Climate', 'NASA POWER'],
            ['Anomaly', 'Rainfall deviation'],
            ['Drought', 'SPI-3 + risk'],
            ['Forecast', 'Random Forest'],
            ['Water', 'Deficit proxy'],
          ].map(([title, subtitle]) => (
            <div className="kpi-metric-box" key={title}>
              <div
                style={{
                  fontWeight: 700,
                  color: '#f8fafc',
                }}
              >
                {title}
              </div>

              <div
                style={{
                  color: '#94a3b8',
                  fontSize: '0.8rem',
                  marginTop: '4px',
                }}
              >
                {subtitle}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Data sources */}
      <div className="grid-cards-2 mt-4">

        <Card
          title="1. Data Sources"
          subtitle="Historical climate and ENSO observations"
        >
          <ul className="project-bullet-list">
            <li>
              <strong>NOAA Climate Prediction Center:</strong> Oceanic Niño
              Index (ONI) observations.
            </li>

            <li>
              <strong>NASA POWER:</strong> monthly rainfall and temperature
              observations for representative agro-climatic locations.
            </li>

            <li>
              <strong>Study period:</strong> 1981–2025.
            </li>

            <li>
              <strong>Study regions:</strong> six representative
              agro-climatic regions covering Andhra Pradesh, Gujarat,
              Karnataka, Madhya Pradesh, Maharashtra and Rajasthan.
            </li>
          </ul>
        </Card>

        <Card
          title="2. ENSO Classification"
          subtitle="Oceanic Niño Index"
        >
          <div className="formula-box">
            <code>
              ONI ≥ +0.5°C → El Niño
            </code>
            <br />
            <code>
              ONI ≤ −0.5°C → La Niña
            </code>
            <br />
            <code>
              −0.5°C &lt; ONI &lt; +0.5°C → Neutral
            </code>
          </div>

          <p className="text-secondary text-sm mt-2">
            ONI is incorporated into the climate dataset and is also used as
            an additional feature in the ENSO-enhanced rainfall forecasting
            model.
          </p>
        </Card>
      </div>

      {/* Drought methodology */}
      <div className="grid-cards-2 mt-4">

        <Card
          title="3. Rainfall Anomaly"
          subtitle="Deviation from historical rainfall conditions"
        >
          <div className="formula-box">
            <code>
              Anomaly = Observed Rainfall − Normal Rainfall
            </code>
            <br />
            <code>
              Anomaly % = (Anomaly / Normal) × 100
            </code>
          </div>

          <p className="text-secondary text-sm mt-2">
            Monthly rainfall anomalies are used to identify periods of
            below-normal and above-normal precipitation.
          </p>
        </Card>

        <Card
          title="4. SPI-3 Drought Index"
          subtitle="Three-month Standardized Precipitation Index"
        >
          <div className="formula-box">
            <code>
              SPI-3 → standardized 3-month accumulated rainfall
            </code>
          </div>

          <p className="text-secondary text-sm mt-2">
            A gamma-distribution-based SPI calculation is applied to
            three-month accumulated rainfall. The resulting SPI value is
            used as the primary drought indicator.
          </p>

          <ul className="project-bullet-list mt-2">
            <li>SPI ≤ −2 → Extreme Drought</li>
            <li>−2 &lt; SPI ≤ −1.5 → Severe Drought</li>
            <li>−1.5 &lt; SPI ≤ −1 → Moderate Drought</li>
            <li>SPI &gt; −1 → Near Normal / Wetter conditions</li>
          </ul>
        </Card>
      </div>

      {/* Drought risk */}
      <div className="mt-4">
        <Card
          title="5. Drought Risk Classification"
          subtitle="Combined SPI and rainfall-anomaly assessment"
        >
          <p className="text-secondary">
            Drought risk is primarily determined from SPI-3. Rainfall anomaly
            is additionally considered when SPI is near normal but rainfall
            deficit is substantial.
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns:
                'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '12px',
              marginTop: '18px',
            }}
          >
            {[
              ['Extreme Risk', 'SPI ≤ −2'],
              ['High Risk', '−2 < SPI ≤ −1.5'],
              ['Moderate Risk', '−1.5 < SPI ≤ −1'],
              ['Watch', 'Rainfall deficit ≤ −25%'],
              ['Low Risk', 'No significant drought signal'],
            ].map(([name, condition]) => (
              <div className="kpi-metric-box" key={name}>
                <div
                  style={{
                    fontWeight: 700,
                    color: '#f8fafc',
                  }}
                >
                  {name}
                </div>

                <div
                  style={{
                    color: '#94a3b8',
                    fontSize: '0.8rem',
                    marginTop: '5px',
                  }}
                >
                  {condition}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Forecasting */}
      <div className="mt-4">
        <Card
          title="6. Rainfall Forecasting Model"
          subtitle="Random Forest time-series feature model"
        >
          <p className="text-secondary">
            Rainfall forecasting uses a Random Forest regression model with
            chronological train/test separation.
          </p>

          <p className="text-secondary mt-2">
            The model uses:
          </p>

          <ul className="project-bullet-list">
            <li>Rainfall lag 1</li>
            <li>Rainfall lag 2</li>
            <li>Rainfall lag 3</li>
            <li>Temperature lag</li>
            <li>Shifted rainfall rolling statistics</li>
            <li>Monthly seasonal sine/cosine features</li>
            <li>ONI value in the ENSO-enhanced model</li>
          </ul>

          <p className="text-secondary mt-2">
            Two models were evaluated:
          </p>

          <ul className="project-bullet-list">
            <li>
              <strong>Baseline model:</strong> climate and seasonal features
              without ONI.
            </li>

            <li>
              <strong>ENSO-enhanced model:</strong> the same features with
              ONI added.
            </li>
          </ul>
        </Card>
      </div>

      {/* Actual metrics */}
      <div className="mt-4">
        <Card
          title="7. Forecast Model Validation"
          subtitle="Chronological test period: 2019–2025"
        >
          <div className="grid-cards-4">

            <div className="kpi-metric-box">
              <div className="kpi-top-label">
                Baseline MAE
                <BarChart3 size={15} />
              </div>

              <div className="kpi-big-number">
                40.924 mm
              </div>
            </div>

            <div className="kpi-metric-box">
              <div className="kpi-top-label">
                ENSO Model MAE
                <Activity size={15} />
              </div>

              <div className="kpi-big-number">
                40.697 mm
              </div>
            </div>

            <div className="kpi-metric-box">
              <div className="kpi-top-label">
                Baseline RMSE
                <BarChart3 size={15} />
              </div>

              <div className="kpi-big-number">
                71.646 mm
              </div>
            </div>

            <div className="kpi-metric-box">
              <div className="kpi-top-label">
                ENSO Model RMSE
                <Activity size={15} />
              </div>

              <div className="kpi-big-number">
                71.165 mm
              </div>
            </div>
          </div>

          <div
            className="grid-cards-2"
            style={{ marginTop: '15px' }}
          >
            <div className="kpi-metric-box">
              <div className="kpi-top-label">
                Baseline WAPE
              </div>

              <div className="kpi-big-number">
                49.40%
              </div>
            </div>

            <div className="kpi-metric-box">
              <div className="kpi-top-label">
                ENSO Model WAPE
              </div>

              <div className="kpi-big-number">
                49.12%
              </div>
            </div>
          </div>

          <p className="text-secondary text-sm mt-2">
            The ENSO-enhanced model showed a modest improvement over the
            baseline on the selected chronological test period. These are
            validation results from the project's actual forecasting
            pipeline; they should not be interpreted as a guarantee of
            future forecasting performance.
          </p>
        </Card>
      </div>

      {/* Water requirement */}
      <div className="mt-4">
        <Card
          title="8. Agricultural Water Requirement Proxy"
          subtitle="Forecast rainfall deficit and water-stress estimation"
        >
          <p className="text-secondary">
            The current implementation estimates a rainfall-deficit-based
            irrigation proxy from predicted rainfall relative to the
            corresponding normal rainfall.
          </p>

          <div className="formula-box mt-2">
            <code>
              Rainfall Deficit = Normal Rainfall − Predicted Rainfall
            </code>
          </div>

          <p className="text-secondary text-sm mt-2">
            The current project does <strong>not</strong> implement a
            crop-specific FAO-56 Penman-Monteith irrigation model. Therefore,
            the dashboard labels this quantity as an{' '}
            <strong>irrigation requirement proxy</strong> rather than a
            crop-specific irrigation prescription.
          </p>
        </Card>
      </div>

      {/* System architecture */}
      <div className="mt-4">
        <Card
          title="9. End-to-End System Architecture"
          subtitle="Implemented analytical pipeline"
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns:
                'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '12px',
            }}
          >
            {[
              ['NOAA ONI', 'ENSO signal', DatabaseIcon],
              ['NASA POWER', 'Climate data', CloudRain],
              ['Feature Engineering', 'Lag + seasonal features', Activity],
              ['Forecasting', 'Random Forest', Brain],
              ['Drought Engine', 'Anomaly + SPI-3', BarChart3],
              ['Water Module', 'Deficit proxy', Droplets],
              ['Dashboard', 'React + Flask', Map],
            ].map(([title, subtitle, Icon]) => (
              <div className="kpi-metric-box" key={title}>
                <Icon size={20} style={{ marginBottom: '8px' }} />

                <div
                  style={{
                    fontWeight: 700,
                  }}
                >
                  {title}
                </div>

                <div
                  style={{
                    color: '#94a3b8',
                    fontSize: '0.8rem',
                    marginTop: '4px',
                  }}
                >
                  {subtitle}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Project status */}
      <div className="mt-4">
        <Card
          title="10. Implementation Status"
          subtitle="Current project state"
        >
          <div className="milestones-table-wrapper">
            <table className="milestones-table">
              <thead>
                <tr>
                  <th>Component</th>
                  <th>Implementation</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {[
                  ['Project architecture', 'React + Flask + ML pipeline', true],
                  ['NOAA ONI ingestion', '1981–2025', true],
                  ['NASA POWER climate data', '6 study regions', true],
                  ['ENSO-climate analysis', 'Regional and monthly analysis', true],
                  ['Rainfall anomaly', 'Monthly anomaly calculation', true],
                  ['SPI-3', 'Gamma-based calculation', true],
                  ['Drought risk', 'SPI + rainfall anomaly', true],
                  ['Rainfall forecasting', 'Baseline + ENSO Random Forest', true],
                  ['Model validation', '2019–2025 chronological test', true],
                  ['Water stress', 'Forecast rainfall deficit proxy', true],
                  ['Interactive dashboard', 'React + Flask API', true],
                ].map(([component, implementation]) => (
                  <tr key={component}>
                    <td>
                      <strong>{component}</strong>
                    </td>

                    <td>{implementation}</td>

                    <td>
                      <span className="badge-ready">
                        <CheckCircle2 size={12} />
                        Completed
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Scientific limitations */}
      <div className="mt-4">
        <Card
          title="Scientific Limitations"
          subtitle="Important interpretation notes"
        >
          <ul className="project-bullet-list">
            <li>
              Climate observations represent selected representative
              locations rather than complete state-wide spatial averages.
            </li>

            <li>
              The forecasting test period is 2019–2025 and should not be
              interpreted as universal future accuracy.
            </li>

            <li>
              SPI-3 is implemented; SPEI and other drought indices are not
              currently part of the implemented pipeline.
            </li>

            <li>
              The water requirement module currently provides a rainfall
              deficit proxy rather than crop-specific irrigation scheduling.
            </li>

            <li>
              ENSO is one climate driver among several and should not be
              interpreted as the sole explanation for regional rainfall or
              drought conditions.
            </li>
          </ul>
        </Card>
      </div>

    </div>
  );
}

function DatabaseIcon(props) {
  return <Database {...props} />;
}

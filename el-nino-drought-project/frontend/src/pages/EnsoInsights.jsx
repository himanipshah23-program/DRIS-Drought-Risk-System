import React, { useEffect, useMemo, useState } from 'react';
import {
  getClimate,
  getRegions,
  getWaterData,
} from '../services/api';

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';

import {
  Waves,
  Flame,
  Snowflake,
  CloudRain,
  Droplets,
  Thermometer,
  ShieldAlert,
  ArrowDownRight,
  ArrowUpRight,
  MapPin,
  ChevronDown,
  Activity,
  Globe2,
} from 'lucide-react';


function getPhaseStyle(phase) {
  if (phase === 'El Niño') {
    return {
      color: '#fb7185',
      soft: 'rgba(251,113,133,.12)',
      glow: 'rgba(251,113,133,.25)',
      icon: Flame,
      label: 'EL NIÑO',
    };
  }

  if (phase === 'La Niña') {
    return {
      color: '#38bdf8',
      soft: 'rgba(56,189,248,.12)',
      glow: 'rgba(56,189,248,.25)',
      icon: Snowflake,
      label: 'LA NIÑA',
    };
  }

  return {
    color: '#a78bfa',
    soft: 'rgba(167,139,250,.12)',
    glow: 'rgba(167,139,250,.22)',
    icon: Waves,
    label: 'NEUTRAL',
  };
}


function formatValue(value, digits = 1) {
  if (
    value === null ||
    value === undefined ||
    Number.isNaN(Number(value))
  ) {
    return '—';
  }

  return Number(value).toFixed(digits);
}


function getONIDescription(oni) {
  if (
    oni === null ||
    oni === undefined ||
    Number.isNaN(Number(oni))
  ) {
    return 'No ONI value available';
  }

  const value = Number(oni);

  if (value >= 1.5) return 'Strong warm-phase signal';
  if (value >= 0.5) return 'Warm-phase signal';
  if (value <= -1.5) return 'Strong cool-phase signal';
  if (value <= -0.5) return 'Cool-phase signal';

  return 'Near-neutral Pacific conditions';
}


function OceanAtmosphere() {
  const waves = Array.from({ length: 7 });
  const particles = Array.from({ length: 22 });

  return (
    <div className="enso-atmosphere" aria-hidden="true">

      <div className="enso-glow glow-left" />
      <div className="enso-glow glow-right" />

      <div className="enso-sunlight" />

      <div className="enso-wave-field">
        {waves.map((_, index) => (
          <div
            key={index}
            className="enso-wave"
            style={{
              top: `${28 + index * 10}%`,
              animationDelay: `${index * -1.7}s`,
              animationDuration: `${12 + index * 1.5}s`,
            }}
          />
        ))}
      </div>

      {particles.map((_, index) => (
        <span
          key={index}
          className="enso-particle"
          style={{
            left: `${(index * 43) % 100}%`,
            top: `${(index * 29) % 100}%`,
            animationDelay: `${(index % 8) * -1.2}s`,
            animationDuration: `${7 + (index % 5)}s`,
          }}
        />
      ))}

      <div className="enso-horizon" />
    </div>
  );
}


export default function EnsoInsights() {

  const [regions, setRegions] = useState([]);
  const [selectedRegion, setSelectedRegion] = useState('');

  const [climate, setClimate] = useState([]);
  const [water, setWater] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');


  useEffect(() => {

    async function loadRegions() {
      try {
        const data = await getRegions();

        setRegions(data);

        if (data.length > 0) {
          setSelectedRegion(data[0].region_id);
        }

      } catch (err) {
        setError(
          err.message || 'Unable to load regions.'
        );
      }
    }

    loadRegions();

  }, []);


  useEffect(() => {

    if (!selectedRegion) return;

    async function loadData() {

      try {

        setLoading(true);
        setError('');

        const [
          climateData,
          waterData,
        ] = await Promise.all([
          getClimate(selectedRegion),
          getWaterData(selectedRegion),
        ]);

        setClimate(
          Array.isArray(climateData)
            ? climateData
            : []
        );

        setWater(
          Array.isArray(waterData)
            ? waterData
            : []
        );

      } catch (err) {

        console.error(err);

        setError(
          err.message ||
          'Unable to load ENSO intelligence.'
        );

      } finally {
        setLoading(false);
      }
    }

    loadData();

  }, [selectedRegion]);


  const selectedRegionName =
    regions.find(
      (region) =>
        region.region_id === selectedRegion
    )?.region_name ||
    'Selected Region';


  const latest =
    climate.length
      ? climate[climate.length - 1]
      : null;


  const currentONI =
    latest?.oni_value === null ||
    latest?.oni_value === undefined
      ? null
      : Number(latest.oni_value);


  const currentPhase =
    latest?.oni_phase || 'Neutral';


  const phaseStyle =
    getPhaseStyle(currentPhase);


  const PhaseIcon =
    phaseStyle.icon;


  const oniHistory = useMemo(() => {

    return climate
      .filter(
        (row) =>
          row.oni_value !== null &&
          row.oni_value !== undefined
      )
      .map((row) => ({
        date: row.date?.slice(0, 7),
        oni: Number(row.oni_value),
      }));

  }, [climate]);


  const recentClimate = useMemo(() => {

    return climate
      .slice(-48)
      .map((row) => ({
        date: row.date?.slice(0, 7),

        rainfall:
          row.rainfall_mm === null ||
          row.rainfall_mm === undefined
            ? null
            : Number(row.rainfall_mm),

        anomaly:
          row.rainfall_anomaly_pct === null ||
          row.rainfall_anomaly_pct === undefined
            ? null
            : Number(
                row.rainfall_anomaly_pct
              ),

        oni:
          row.oni_value === null ||
          row.oni_value === undefined
            ? null
            : Number(row.oni_value),

        temperature:
          row.temperature_c === null ||
          row.temperature_c === undefined
            ? null
            : Number(row.temperature_c),
      }));

  }, [climate]);


  const waterData = useMemo(() => {

    return water
      .slice(-36)
      .map((row) => ({
        date: row.date?.slice(0, 7),

        deficit:
          Number(
            row.forecast_rainfall_deficit_mm
          ) || 0,

        irrigation:
          Number(
            row.irrigation_requirement_proxy_mm
          ) || 0,
      }));

  }, [water]);


  const rainfallAnomaly =
    latest?.rainfall_anomaly_pct === null ||
    latest?.rainfall_anomaly_pct === undefined
      ? null
      : Number(
          latest.rainfall_anomaly_pct
        );


  const temperature =
    latest?.temperature_c === null ||
    latest?.temperature_c === undefined
      ? null
      : Number(latest.temperature_c);


  const recentONITrend = useMemo(() => {

    const values = climate
      .slice(-6)
      .map((row) => Number(row.oni_value))
      .filter(
        (value) => !Number.isNaN(value)
      );

    if (values.length < 2) {
      return null;
    }

    return (
      values[values.length - 1] -
      values[0]
    );

  }, [climate]);


  const phaseHistory = useMemo(() => {

    const counts = {};

    climate.forEach((row) => {

      const phase =
        row.oni_phase || 'Neutral';

      counts[phase] =
        (counts[phase] || 0) + 1;

    });

    return Object.entries(counts).map(
      ([phase, count]) => ({
        phase,
        count,
      })
    );

  }, [climate]);


  if (loading && !climate.length) {

    return (
      <div className="enso-page">

        <OceanAtmosphere />

        <div className="enso-loading">

          <div className="enso-loading-orbit">
            <Waves size={30} />
          </div>

          <h2>
            Reading Pacific climate signals
          </h2>

          <p>
            Preparing ENSO and regional teleconnection data…
          </p>

        </div>

        <EnsoStyles />

      </div>
    );
  }


  if (error) {

    return (
      <div className="enso-page">

        <OceanAtmosphere />

        <div className="enso-error">

          <Activity size={32} />

          <h2>
            Unable to load ENSO intelligence
          </h2>

          <p>{error}</p>

          <button
            onClick={() =>
              window.location.reload()
            }
          >
            Retry
          </button>

        </div>

        <EnsoStyles />

      </div>
    );
  }


  return (
    <div className="enso-page">

      <OceanAtmosphere />

      <div className="enso-content">


        {/* HEADER */}

        <header className="enso-header">

          <div>

            <div className="enso-eyebrow">

              <span className="enso-live-dot" />

              OCEAN–ATMOSPHERE INTELLIGENCE

            </div>

            <h1>

              El Niño
              <br />

              <span>Climate Signal</span>

            </h1>

            <p>
              Track the Pacific Ocean's ENSO state
              and understand how the signal connects
              with rainfall, temperature, drought and
              water conditions in {selectedRegionName}.
            </p>

          </div>


          <div className="enso-region-control">

            <div className="enso-control-label">

              <MapPin size={14} />

              Regional impact

            </div>

            <div className="enso-select-wrap">

              <select
                value={selectedRegion}
                onChange={(event) =>
                  setSelectedRegion(
                    event.target.value
                  )
                }
              >

                {regions.map((region) => (
                  <option
                    key={region.region_id}
                    value={region.region_id}
                  >
                    {region.region_name}
                  </option>
                ))}

              </select>

              <ChevronDown size={17} />

            </div>

          </div>

        </header>


        {/* MAIN ENSO HERO */}

        <section
          className="enso-hero"
          style={{
            '--phase-color':
              phaseStyle.color,
            '--phase-soft':
              phaseStyle.soft,
            '--phase-glow':
              phaseStyle.glow,
          }}
        >

          <div className="enso-hero-left">

            <div className="enso-earth">

              <div className="earth-glow" />

              <div className="earth-core">

                <div className="pacific-shimmer" />

                <Waves size={44} />

                <span>PACIFIC</span>

                <strong>
                  ENSO
                </strong>

              </div>

              <div className="earth-orbit orbit-a" />
              <div className="earth-orbit orbit-b" />

            </div>


            <div className="enso-hero-copy">

              <div className="enso-phase-label">

                CURRENT ENSO STATE

              </div>

              <div className="enso-phase-row">

                <PhaseIcon size={28} />

                <h2>
                  {currentPhase}
                </h2>

              </div>

              <p>
                {getONIDescription(
                  currentONI
                )}
                . The latest ONI signal is
                being evaluated alongside
                regional climate observations.
              </p>

              <div className="enso-date">

                <span>
                  Latest observation
                </span>

                <strong>
                  {latest?.date || '—'}
                </strong>

              </div>

            </div>

          </div>


          <div className="enso-hero-right">

            <div className="oni-label">
              OCEANIC NIÑO INDEX
            </div>

            <div className="oni-number">
              {currentONI === null
                ? '—'
                : formatValue(
                    currentONI,
                    2
                  )}
              <small>°C</small>
            </div>

            <div className="oni-description">
              {getONIDescription(
                currentONI
              )}
            </div>


            <div className="oni-scale">

              <div className="oni-scale-line">

                <span
                  className="oni-marker"
                  style={{
                    left: `${
                      currentONI === null
                        ? 50
                        : Math.max(
                            3,
                            Math.min(
                              97,
                              ((currentONI + 2) /
                                4) *
                                100
                            )
                          )
                    }%`,
                  }}
                />

              </div>

              <div className="oni-scale-labels">

                <span>
                  −2
                </span>

                <span>
                  −0.5
                </span>

                <span>
                  0
                </span>

                <span>
                  +0.5
                </span>

                <span>
                  +2
                </span>

              </div>

            </div>

          </div>

        </section>


        {/* SIGNAL CARDS */}

        <section className="enso-metrics">

          <div className="enso-metric">

            <div className="enso-metric-icon warm">
              <Waves size={19} />
            </div>

            <div>

              <span>
                ONI signal
              </span>

              <strong>
                {currentONI === null
                  ? '—'
                  : `${formatValue(
                      currentONI,
                      2
                    )}°C`}
              </strong>

              <small>
                {recentONITrend === null
                  ? 'Latest observation'
                  : recentONITrend > 0
                  ? 'Signal strengthening'
                  : 'Signal weakening'}
              </small>

            </div>

          </div>


          <div className="enso-metric">

            <div className="enso-metric-icon rain">
              <CloudRain size={19} />
            </div>

            <div>

              <span>
                Rainfall response
              </span>

              <strong>
                {rainfallAnomaly === null
                  ? '—'
                  : `${formatValue(
                      rainfallAnomaly,
                      1
                    )}%`}
              </strong>

              <small>
                Regional anomaly
              </small>

            </div>

          </div>


          <div className="enso-metric">

            <div className="enso-metric-icon temp">
              <Thermometer size={19} />
            </div>

            <div>

              <span>
                Temperature
              </span>

              <strong>
                {temperature === null
                  ? '—'
                  : `${formatValue(
                      temperature,
                      1
                    )}°C`}
              </strong>

              <small>
                Latest observation
              </small>

            </div>

          </div>


          <div className="enso-metric">

            <div className="enso-metric-icon drought">
              <ShieldAlert size={19} />
            </div>

            <div>

              <span>
                Drought state
              </span>

              <strong className="metric-text">
                {latest?.drought_risk ||
                  '—'}
              </strong>

              <small>
                Regional classification
              </small>

            </div>

          </div>

        </section>


        {/* TELECONNECTION CASCADE */}

        <section className="teleconnection-section">

          <div className="section-heading">

            <div>

              <span>
                CLIMATE TELECONNECTION
              </span>

              <h3>
                From Pacific signal to regional risk
              </h3>

            </div>

            <Globe2 size={22} />

          </div>


          <div className="cascade">

            <div className="cascade-node">

              <div className="cascade-circle ocean">
                <Waves size={23} />
              </div>

              <span>
                PACIFIC
              </span>

              <strong>
                {currentPhase}
              </strong>

              <small>
                ONI signal
              </small>

            </div>


            <div className="cascade-arrow">
              <div />
              <ArrowDownRight size={18} />
            </div>


            <div className="cascade-node">

              <div className="cascade-circle atmosphere">
                <Activity size={23} />
              </div>

              <span>
                ATMOSPHERE
              </span>

              <strong>
                Teleconnection
              </strong>

              <small>
                Regional response
              </small>

            </div>


            <div className="cascade-arrow">
              <div />
              <ArrowDownRight size={18} />
            </div>


            <div className="cascade-node">

              <div className="cascade-circle rainfall">
                <CloudRain size={23} />
              </div>

              <span>
                RAINFALL
              </span>

              <strong>
                {rainfallAnomaly === null
                  ? '—'
                  : `${formatValue(
                      rainfallAnomaly,
                      0
                    )}%`}
              </strong>

              <small>
                Anomaly
              </small>

            </div>


            <div className="cascade-arrow">
              <div />
              <ArrowDownRight size={18} />
            </div>


            <div className="cascade-node">

              <div className="cascade-circle risk">
                <ShieldAlert size={23} />
              </div>

              <span>
                REGIONAL RISK
              </span>

              <strong>
                {latest?.drought_risk ||
                  '—'}
              </strong>

              <small>
                Drought signal
              </small>

            </div>

          </div>

        </section>


        {/* ONI HISTORY */}

        <section className="enso-panel">

          <div className="panel-heading">

            <div>

              <span>
                PACIFIC CLIMATE HISTORY
              </span>

              <h3>
                ENSO signal over time
              </h3>

              <p>
                Historical ONI movement and
                transition between warm, neutral
                and cool conditions.
              </p>

            </div>

            <div className="phase-pill">
              <span
                style={{
                  background:
                    phaseStyle.color,
                }}
              />

              {phaseStyle.label}
            </div>

          </div>


          <div className="enso-chart large">

            <ResponsiveContainer
              width="100%"
              height="100%"
            >

              <LineChart data={oniHistory}>

                <CartesianGrid
                  stroke="rgba(148,163,184,.09)"
                  vertical={false}
                />

                <XAxis
                  dataKey="date"
                  tick={{
                    fill: '#64748b',
                    fontSize: 11,
                  }}
                  axisLine={false}
                  tickLine={false}
                  minTickGap={40}
                />

                <YAxis
                  domain={[-2.5, 2.5]}
                  tick={{
                    fill: '#64748b',
                    fontSize: 11,
                  }}
                  axisLine={false}
                  tickLine={false}
                  width={32}
                />

                <ReferenceLine
                  y={0}
                  stroke="rgba(148,163,184,.30)"
                />

                <ReferenceLine
                  y={0.5}
                  stroke="rgba(251,113,133,.22)"
                  strokeDasharray="5 5"
                />

                <ReferenceLine
                  y={-0.5}
                  stroke="rgba(56,189,248,.22)"
                  strokeDasharray="5 5"
                />

                <Tooltip
                  contentStyle={{
                    background: '#0b1220',
                    border:
                      '1px solid rgba(148,163,184,.16)',
                    borderRadius: 12,
                    color: '#fff',
                  }}
                  formatter={(value) => [
                    `${Number(value).toFixed(2)}°C`,
                    'ONI',
                  ]}
                />

                <Line
                  type="monotone"
                  dataKey="oni"
                  stroke="#a78bfa"
                  strokeWidth={3}
                  dot={false}
                  activeDot={{
                    r: 5,
                    strokeWidth: 0,
                  }}
                />

              </LineChart>

            </ResponsiveContainer>

          </div>


          <div className="chart-legend">

            <span>
              <i className="warm-line" />
              El Niño threshold
            </span>

            <span>
              <i className="neutral-line" />
              Neutral
            </span>

            <span>
              <i className="cool-line" />
              La Niña threshold
            </span>

          </div>

        </section>


        {/* REGIONAL RESPONSE */}

        <section className="enso-two-column">

          <div className="enso-panel">

            <div className="panel-heading">

              <div>

                <span>
                  REGIONAL RESPONSE
                </span>

                <h3>
                  ENSO & rainfall
                </h3>

                <p>
                  Recent rainfall behavior alongside
                  the Pacific signal.
                </p>

              </div>

              <CloudRain size={21} />

            </div>


            <div className="enso-chart">

              <ResponsiveContainer
                width="100%"
                height="100%"
              >

                <LineChart
                  data={recentClimate}
                >

                  <CartesianGrid
                    stroke="rgba(148,163,184,.08)"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="date"
                    tick={{
                      fill: '#64748b',
                      fontSize: 10,
                    }}
                    axisLine={false}
                    tickLine={false}
                    minTickGap={35}
                  />

                  <YAxis
                    yAxisId="left"
                    tick={{
                      fill: '#64748b',
                      fontSize: 10,
                    }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tick={{
                      fill: '#64748b',
                      fontSize: 10,
                    }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    contentStyle={{
                      background: '#0b1220',
                      border:
                        '1px solid rgba(148,163,184,.16)',
                      borderRadius: 12,
                      color: '#fff',
                    }}
                  />

                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="oni"
                    stroke="#a78bfa"
                    strokeWidth={2.5}
                    dot={false}
                    name="ONI"
                  />

                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="rainfall"
                    stroke="#38bdf8"
                    strokeWidth={2.5}
                    dot={false}
                    name="Rainfall"
                  />

                </LineChart>

              </ResponsiveContainer>

            </div>

          </div>


          <div className="enso-panel">

            <div className="panel-heading">

              <div>

                <span>
                  PHASE HISTORY
                </span>

                <h3>
                  ENSO state distribution
                </h3>

                <p>
                  Distribution of observations across
                  historical ENSO phases.
                </p>

              </div>

              <Activity size={21} />

            </div>


            <div className="enso-chart">

              <ResponsiveContainer
                width="100%"
                height="100%"
              >

                <BarChart
                  data={phaseHistory}
                >

                  <CartesianGrid
                    stroke="rgba(148,163,184,.08)"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="phase"
                    tick={{
                      fill: '#64748b',
                      fontSize: 10,
                    }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    allowDecimals={false}
                    tick={{
                      fill: '#64748b',
                      fontSize: 10,
                    }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    contentStyle={{
                      background: '#0b1220',
                      border:
                        '1px solid rgba(148,163,184,.16)',
                      borderRadius: 12,
                      color: '#fff',
                    }}
                  />

                  <Bar
                    dataKey="count"
                    fill="#818cf8"
                    radius={[
                      7,
                      7,
                      0,
                      0,
                    ]}
                    maxBarSize={42}
                  />

                </BarChart>

              </ResponsiveContainer>

            </div>

          </div>

        </section>


        {/* WATER CONNECTION */}

        {waterData.length > 0 && (

          <section className="enso-panel water-panel">

            <div className="panel-heading">

              <div>

                <span>
                  DOWNSTREAM WATER SIGNAL
                </span>

                <h3>
                  Rainfall deficit & water pressure
                </h3>

                <p>
                  Regional water-response indicators
                  associated with the climate signal.
                </p>

              </div>

              <Droplets size={22} />

            </div>


            <div className="enso-chart water-chart">

              <ResponsiveContainer
                width="100%"
                height="100%"
              >

                <BarChart
                  data={waterData}
                >

                  <CartesianGrid
                    stroke="rgba(148,163,184,.08)"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="date"
                    tick={{
                      fill: '#64748b',
                      fontSize: 10,
                    }}
                    axisLine={false}
                    tickLine={false}
                    minTickGap={35}
                  />

                  <YAxis
                    tick={{
                      fill: '#64748b',
                      fontSize: 10,
                    }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    contentStyle={{
                      background: '#0b1220',
                      border:
                        '1px solid rgba(148,163,184,.16)',
                      borderRadius: 12,
                      color: '#fff',
                    }}
                  />

                  <Bar
                    dataKey="deficit"
                    name="Rainfall deficit"
                    fill="#fb7185"
                    radius={[
                      4,
                      4,
                      0,
                      0,
                    ]}
                    maxBarSize={20}
                  />

                  <Bar
                    dataKey="irrigation"
                    name="Irrigation proxy"
                    fill="#38bdf8"
                    radius={[
                      4,
                      4,
                      0,
                      0,
                    ]}
                    maxBarSize={20}
                  />

                </BarChart>

              </ResponsiveContainer>

            </div>

          </section>

        )}


        {/* INTERPRETATION */}

        <section className="enso-interpretation">

          <div className="interpretation-icon">
            <Globe2 size={24} />
          </div>

          <div>

            <span>
              CLIMATE INTERPRETATION
            </span>

            <h3>
              What the ENSO signal means here
            </h3>

            <p>

              The ENSO signal provides large-scale
              Pacific climate context. This dashboard
              compares that signal with observed regional
              rainfall, temperature and drought indicators
              rather than treating ENSO as the sole cause
              of regional conditions.

            </p>

          </div>

        </section>


        {/* METHODOLOGY */}

        <section className="enso-methodology">

          <div>

            <span>
              METHODOLOGY
            </span>

            <h3>
              Understanding the ENSO indicator
            </h3>

          </div>

          <p>

            The Oceanic Niño Index (ONI) is used as the
            primary ENSO indicator in this project. Positive
            values represent warmer-than-average central
            and eastern tropical Pacific conditions, while
            negative values represent cooler-than-average
            conditions.

          </p>

          <div className="methodology-warning">

            <Activity size={15} />

            <span>
              Regional rainfall and drought responses can
              vary because ENSO interacts with seasonal,
              atmospheric and local climate processes.
            </span>

          </div>

        </section>

      </div>

      <EnsoStyles />

    </div>
  );
}


function EnsoStyles() {

  return (

    <style>{`

      .enso-page {
        position: relative;
        min-height: calc(100vh - 80px);
        overflow: hidden;
        background:
          radial-gradient(
            circle at 78% 12%,
            rgba(56,189,248,.12),
            transparent 28%
          ),
          radial-gradient(
            circle at 15% 55%,
            rgba(99,102,241,.08),
            transparent 32%
          ),
          linear-gradient(
            145deg,
            #07111f 0%,
            #091525 48%,
            #080d17 100%
          );
        color: #e5e7eb;
      }


      .enso-content {
        position: relative;
        z-index: 3;
        max-width: 1500px;
        margin: 0 auto;
        padding: 42px 42px 70px;
      }


      .enso-atmosphere {
        position: absolute;
        inset: 0;
        z-index: 1;
        overflow: hidden;
        pointer-events: none;
      }


      .enso-glow {
        position: absolute;
        width: 520px;
        height: 520px;
        border-radius: 50%;
        filter: blur(25px);
      }


      .glow-left {
        left: -230px;
        top: 25%;
        background:
          radial-gradient(
            circle,
            rgba(56,189,248,.10),
            transparent 68%
          );
        animation: oceanGlow 9s ease-in-out infinite;
      }


      .glow-right {
        right: -230px;
        top: 5%;
        background:
          radial-gradient(
            circle,
            rgba(129,140,248,.10),
            transparent 68%
          );
        animation: oceanGlow 12s ease-in-out infinite reverse;
      }


      .enso-sunlight {
        position: absolute;
        right: 8%;
        top: -180px;
        width: 460px;
        height: 460px;
        border-radius: 50%;
        background:
          radial-gradient(
            circle,
            rgba(125,211,252,.10),
            transparent 68%
          );
        filter: blur(20px);
        animation: sunlightPulse 7s ease-in-out infinite;
      }


      .enso-wave-field {
        position: absolute;
        inset: 0;
        opacity: .30;
      }


      .enso-wave {
        position: absolute;
        left: -15%;
        width: 130%;
        height: 90px;
        border-top: 1px solid rgba(56,189,248,.08);
        border-radius: 50%;
        transform: rotate(-3deg);
        animation-name: waveDrift;
        animation-timing-function: ease-in-out;
        animation-iteration-count: infinite;
      }


      .enso-particle {
        position: absolute;
        width: 2px;
        height: 2px;
        border-radius: 50%;
        background: rgba(125,211,252,.32);
        animation: oceanParticle linear infinite;
      }


      .enso-horizon {
        position: absolute;
        left: 0;
        right: 0;
        top: 42%;
        height: 1px;
        background:
          linear-gradient(
            90deg,
            transparent,
            rgba(56,189,248,.10),
            transparent
          );
      }


      .enso-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 30px;
        margin-bottom: 30px;
      }


      .enso-eyebrow {
        display: flex;
        align-items: center;
        gap: 9px;
        margin-bottom: 12px;
        color: #67e8f9;
        font-size: 11px;
        font-weight: 800;
        letter-spacing: .15em;
      }


      .enso-live-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #38bdf8;
        box-shadow:
          0 0 14px rgba(56,189,248,.8);
        animation: ensoLive 1.8s ease-in-out infinite;
      }


      .enso-header h1 {
        margin: 0;
        color: #f8fafc;
        font-size: clamp(38px, 4vw, 60px);
        line-height: .96;
        letter-spacing: -.045em;
        font-weight: 800;
      }


      .enso-header h1 span {
        color: #67e8f9;
      }


      .enso-header p {
        max-width: 700px;
        margin: 18px 0 0;
        color: #8da1b7;
        font-size: 16px;
        line-height: 1.65;
      }


      .enso-region-control {
        min-width: 270px;
        padding-top: 8px;
      }


      .enso-control-label {
        display: flex;
        align-items: center;
        gap: 7px;
        margin-bottom: 9px;
        color: #718096;
        font-size: 11px;
        font-weight: 800;
        letter-spacing: .1em;
        text-transform: uppercase;
      }


      .enso-select-wrap {
        position: relative;
      }


      .enso-select-wrap select {
        appearance: none;
        width: 100%;
        min-width: 270px;
        padding: 13px 42px 13px 15px;
        border: 1px solid rgba(56,189,248,.16);
        border-radius: 12px;
        outline: none;
        background: rgba(8,20,35,.82);
        color: #f8fafc;
        font-size: 14px;
        cursor: pointer;
      }


      .enso-select-wrap svg {
        position: absolute;
        top: 50%;
        right: 14px;
        transform: translateY(-50%);
        pointer-events: none;
        color: #67e8f9;
      }


      .enso-hero {
        display: grid;
        grid-template-columns: minmax(0, 1.55fr) minmax(280px, .7fr);
        min-height: 340px;
        overflow: hidden;
        border: 1px solid color-mix(
          in srgb,
          var(--phase-color) 18%,
          transparent
        );
        border-radius: 25px;
        background:
          linear-gradient(
            120deg,
            var(--phase-soft),
            rgba(7,17,31,.78) 46%,
            rgba(4,10,18,.92)
          );
        box-shadow:
          0 35px 100px rgba(0,0,0,.25),
          inset 0 1px rgba(255,255,255,.035);
      }


      .enso-hero-left {
        display: flex;
        align-items: center;
        gap: 45px;
        padding: 48px;
      }


      .enso-earth {
        position: relative;
        width: 185px;
        height: 185px;
        flex: 0 0 185px;
      }


      .earth-glow {
        position: absolute;
        inset: -25px;
        border-radius: 50%;
        background:
          radial-gradient(
            circle,
            var(--phase-glow),
            transparent 67%
          );
        filter: blur(10px);
        animation: earthGlow 4s ease-in-out infinite;
      }


      .earth-core {
        position: absolute;
        inset: 25px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-direction: column;
        gap: 3px;
        border-radius: 50%;
        color: #67e8f9;
        background:
          radial-gradient(
            circle at 35% 30%,
            rgba(56,189,248,.20),
            rgba(5,18,32,.96) 68%
          );
        border: 1px solid rgba(56,189,248,.30);
        box-shadow:
          inset -14px -8px 30px rgba(0,0,0,.45),
          0 0 45px var(--phase-glow);
        overflow: hidden;
        animation: earthFloat 5s ease-in-out infinite;
      }


      .earth-core span {
        font-size: 9px;
        color: #64748b;
        font-weight: 800;
        letter-spacing: .2em;
      }


      .earth-core strong {
        color: #e0f2fe;
        font-size: 16px;
        letter-spacing: .12em;
      }


      .pacific-shimmer {
        position: absolute;
        width: 80px;
        height: 130px;
        left: 10px;
        top: 5px;
        border-radius: 50%;
        background:
          linear-gradient(
            120deg,
            transparent,
            rgba(56,189,248,.15),
            transparent
          );
        transform: rotate(22deg);
        animation: shimmerMove 4s ease-in-out infinite;
      }


      .earth-orbit {
        position: absolute;
        inset: 0;
        border-radius: 50%;
        border: 1px solid rgba(103,232,249,.14);
      }


      .orbit-a {
        transform: rotate(25deg) scaleX(1.3);
        animation: orbitRotate 11s linear infinite;
      }


      .orbit-b {
        transform: rotate(-35deg) scaleY(.7);
        border-style: dashed;
        animation: orbitRotate 15s linear infinite reverse;
      }


      .enso-hero-copy {
        max-width: 620px;
      }


      .enso-phase-label,
      .oni-label {
        color: #718096;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: .15em;
      }


      .enso-phase-row {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-top: 10px;
        color: var(--phase-color);
      }


      .enso-phase-row h2 {
        margin: 0;
        color: #f8fafc;
        font-size: clamp(30px, 3vw, 46px);
        letter-spacing: -.04em;
      }


      .enso-hero-copy p {
        margin: 12px 0 0;
        color: #8da1b7;
        line-height: 1.65;
        font-size: 14px;
      }


      .enso-date {
        display: flex;
        gap: 12px;
        margin-top: 23px;
        padding-top: 17px;
        border-top: 1px solid rgba(148,163,184,.10);
        color: #64748b;
        font-size: 11px;
      }


      .enso-date strong {
        color: #cbd5e1;
      }


      .enso-hero-right {
        display: flex;
        justify-content: center;
        flex-direction: column;
        padding: 42px;
        border-left: 1px solid rgba(148,163,184,.08);
        background: rgba(0,0,0,.12);
      }


      .oni-number {
        margin-top: 8px;
        color: var(--phase-color);
        font-size: 68px;
        font-weight: 800;
        line-height: .95;
        letter-spacing: -.06em;
        text-shadow:
          0 0 30px var(--phase-glow);
      }


      .oni-number small {
        margin-left: 4px;
        color: #64748b;
        font-size: 15px;
        letter-spacing: 0;
      }


      .oni-description {
        margin-top: 9px;
        color: #cbd5e1;
        font-size: 13px;
      }


      .oni-scale {
        margin-top: 30px;
      }


      .oni-scale-line {
        position: relative;
        height: 7px;
        border-radius: 999px;
        background:
          linear-gradient(
            90deg,
            #38bdf8 0%,
            #64748b 40%,
            #818cf8 50%,
            #fb7185 65%,
            #ef4444 100%
          );
      }


      .oni-marker {
        position: absolute;
        top: 50%;
        width: 16px;
        height: 16px;
        transform: translate(-50%, -50%);
        border: 3px solid #f8fafc;
        border-radius: 50%;
        background: var(--phase-color);
        box-shadow:
          0 0 17px var(--phase-glow);
      }


      .oni-scale-labels {
        display: flex;
        justify-content: space-between;
        margin-top: 9px;
        color: #52657b;
        font-size: 9px;
      }


      .enso-metrics {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 14px;
        margin: 18px 0;
      }


      .enso-metric {
        display: flex;
        align-items: center;
        gap: 13px;
        min-height: 92px;
        padding: 20px;
        border: 1px solid rgba(148,163,184,.09);
        border-radius: 16px;
        background: rgba(8,20,35,.70);
        box-shadow:
          inset 0 1px rgba(255,255,255,.025);
        transition:
          transform .2s ease,
          border-color .2s ease;
      }


      .enso-metric:hover {
        transform: translateY(-2px);
        border-color: rgba(56,189,248,.18);
      }


      .enso-metric span {
        display: block;
        color: #64748b;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: .08em;
        text-transform: uppercase;
      }


      .enso-metric strong {
        display: block;
        margin-top: 5px;
        color: #f8fafc;
        font-size: 23px;
        line-height: 1;
      }


      .enso-metric .metric-text {
        font-size: 16px;
      }


      .enso-metric small {
        display: block;
        margin-top: 6px;
        color: #718096;
        font-size: 10px;
      }


      .enso-metric-icon {
        display: grid;
        place-items: center;
        width: 43px;
        height: 43px;
        flex: 0 0 43px;
        border-radius: 12px;
      }


      .enso-metric-icon.warm {
        color: #fb7185;
        background: rgba(251,113,133,.10);
      }


      .enso-metric-icon.rain {
        color: #38bdf8;
        background: rgba(56,189,248,.10);
      }


      .enso-metric-icon.temp {
        color: #fbbf24;
        background: rgba(251,191,36,.10);
      }


      .enso-metric-icon.drought {
        color: #a78bfa;
        background: rgba(167,139,250,.10);
      }


      .teleconnection-section {
        margin-top: 18px;
        padding: 25px;
        border: 1px solid rgba(148,163,184,.09);
        border-radius: 20px;
        background: rgba(8,20,35,.65);
      }


      .section-heading {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        color: #67e8f9;
      }


      .section-heading > div > span {
        font-size: 10px;
        font-weight: 800;
        letter-spacing: .14em;
      }


      .section-heading h3 {
        margin: 6px 0 0;
        color: #f8fafc;
        font-size: 21px;
      }


      .cascade {
        display: grid;
        grid-template-columns:
          1fr
          70px
          1fr
          70px
          1fr
          70px
          1fr;
        align-items: center;
        margin-top: 28px;
      }


      .cascade-node {
        text-align: center;
        padding: 8px;
      }


      .cascade-circle {
        display: grid;
        place-items: center;
        width: 58px;
        height: 58px;
        margin: 0 auto 10px;
        border-radius: 50%;
      }


      .cascade-circle.ocean {
        color: #67e8f9;
        background: rgba(56,189,248,.10);
        border: 1px solid rgba(56,189,248,.20);
      }


      .cascade-circle.atmosphere {
        color: #a78bfa;
        background: rgba(167,139,250,.10);
        border: 1px solid rgba(167,139,250,.20);
      }


      .cascade-circle.rainfall {
        color: #38bdf8;
        background: rgba(56,189,248,.10);
        border: 1px solid rgba(56,189,248,.20);
      }


      .cascade-circle.risk {
        color: #fb7185;
        background: rgba(251,113,133,.10);
        border: 1px solid rgba(251,113,133,.20);
      }


      .cascade-node > span {
        display: block;
        color: #64748b;
        font-size: 9px;
        font-weight: 800;
        letter-spacing: .12em;
      }


      .cascade-node > strong {
        display: block;
        margin-top: 5px;
        color: #e2e8f0;
        font-size: 14px;
      }


      .cascade-node > small {
        display: block;
        margin-top: 4px;
        color: #52657b;
        font-size: 10px;
      }


      .cascade-arrow {
        display: flex;
        align-items: center;
        color: #52657b;
      }


      .cascade-arrow div {
        height: 1px;
        flex: 1;
        background:
          linear-gradient(
            90deg,
            rgba(56,189,248,.05),
            rgba(56,189,248,.25)
          );
      }


      .enso-panel {
        margin-top: 18px;
        padding: 25px;
        border: 1px solid rgba(148,163,184,.09);
        border-radius: 20px;
        background: rgba(8,20,35,.70);
        box-shadow:
          inset 0 1px rgba(255,255,255,.025);
      }


      .panel-heading {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 20px;
      }


      .panel-heading > div > span {
        color: #67e8f9;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: .14em;
      }


      .panel-heading h3 {
        margin: 6px 0 5px;
        color: #f8fafc;
        font-size: 21px;
      }


      .panel-heading p {
        margin: 0;
        color: #718096;
        font-size: 12px;
        line-height: 1.5;
      }


      .phase-pill {
        display: flex;
        align-items: center;
        gap: 7px;
        padding: 8px 11px;
        border: 1px solid rgba(148,163,184,.10);
        border-radius: 999px;
        color: #cbd5e1;
        background: rgba(2,6,23,.35);
        font-size: 9px;
        font-weight: 800;
        letter-spacing: .1em;
      }


      .phase-pill span {
        width: 6px;
        height: 6px;
        border-radius: 50%;
      }


      .enso-chart {
        width: 100%;
        height: 320px;
        margin-top: 22px;
      }


      .enso-chart.large {
        height: 380px;
      }


      .chart-legend {
        display: flex;
        gap: 22px;
        flex-wrap: wrap;
        color: #64748b;
        font-size: 10px;
      }


      .chart-legend span {
        display: flex;
        align-items: center;
        gap: 7px;
      }


      .warm-line,
      .neutral-line,
      .cool-line {
        width: 18px;
        height: 2px;
      }


      .warm-line {
        background: #fb7185;
      }


      .neutral-line {
        background: #818cf8;
      }


      .cool-line {
        background: #38bdf8;
      }


      .enso-two-column {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 18px;
      }


      .water-panel {
        margin-top: 18px;
      }


      .water-chart {
        height: 330px;
      }


      .enso-interpretation {
        display: flex;
        align-items: flex-start;
        gap: 18px;
        margin-top: 18px;
        padding: 25px;
        border: 1px solid rgba(56,189,248,.13);
        border-radius: 18px;
        background:
          linear-gradient(
            110deg,
            rgba(56,189,248,.07),
            rgba(8,20,35,.72)
          );
      }


      .interpretation-icon {
        display: grid;
        place-items: center;
        width: 50px;
        height: 50px;
        flex: 0 0 50px;
        border-radius: 14px;
        color: #67e8f9;
        background: rgba(56,189,248,.09);
      }


      .enso-interpretation > div:last-child > span,
      .enso-methodology > div > span {
        color: #67e8f9;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: .14em;
      }


      .enso-interpretation h3,
      .enso-methodology h3 {
        margin: 6px 0;
        color: #f8fafc;
        font-size: 18px;
      }


      .enso-interpretation p,
      .enso-methodology > p {
        margin: 0;
        color: #718096;
        font-size: 12px;
        line-height: 1.7;
      }


      .enso-methodology {
        display: grid;
        grid-template-columns: .65fr 1.35fr;
        gap: 25px;
        margin-top: 18px;
        padding: 25px;
        border-top: 1px solid rgba(148,163,184,.09);
      }


      .methodology-warning {
        grid-column: 2;
        display: flex;
        align-items: flex-start;
        gap: 9px;
        padding: 12px 14px;
        border-radius: 10px;
        background: rgba(148,163,184,.04);
        color: #718096;
        font-size: 10px;
        line-height: 1.5;
      }


      .methodology-warning svg {
        flex: 0 0 auto;
        color: #67e8f9;
      }


      .enso-loading,
      .enso-error {
        position: relative;
        z-index: 4;
        min-height: 65vh;
        display: flex;
        justify-content: center;
        align-items: center;
        flex-direction: column;
        text-align: center;
        padding: 30px;
      }


      .enso-loading-orbit {
        display: grid;
        place-items: center;
        width: 75px;
        height: 75px;
        margin-bottom: 20px;
        border: 1px solid rgba(56,189,248,.20);
        border-radius: 50%;
        color: #67e8f9;
        box-shadow:
          0 0 35px rgba(56,189,248,.12);
        animation: earthFloat 2.5s ease-in-out infinite;
      }


      .enso-loading h2,
      .enso-error h2 {
        margin: 0;
        color: #f8fafc;
        font-size: 25px;
      }


      .enso-loading p,
      .enso-error p {
        margin-top: 9px;
        color: #718096;
      }


      .enso-error svg {
        margin-bottom: 14px;
        color: #fb7185;
      }


      .enso-error button {
        margin-top: 12px;
        padding: 10px 18px;
        border: 0;
        border-radius: 10px;
        background: #38bdf8;
        color: #06111f;
        font-weight: 800;
        cursor: pointer;
      }


      @keyframes waveDrift {
        0%, 100% {
          transform:
            translateX(-2%)
            rotate(-3deg);
        }

        50% {
          transform:
            translateX(4%)
            rotate(-1deg);
        }
      }


      @keyframes oceanParticle {
        0% {
          transform:
            translateY(25px)
            translateX(0);
          opacity: 0;
        }

        20% {
          opacity: .5;
        }

        80% {
          opacity: .18;
        }

        100% {
          transform:
            translateY(-100px)
            translateX(20px);
          opacity: 0;
        }
      }


      @keyframes oceanGlow {
        0%, 100% {
          transform: scale(.95);
          opacity: .55;
        }

        50% {
          transform: scale(1.08);
          opacity: 1;
        }
      }


      @keyframes sunlightPulse {
        0%, 100% {
          transform: scale(.95);
          opacity: .55;
        }

        50% {
          transform: scale(1.08);
          opacity: 1;
        }
      }


      @keyframes ensoLive {
        0%, 100% {
          transform: scale(.8);
          opacity: .45;
        }

        50% {
          transform: scale(1.15);
          opacity: 1;
        }
      }


      @keyframes earthGlow {
        0%, 100% {
          transform: scale(.96);
          opacity: .65;
        }

        50% {
          transform: scale(1.05);
          opacity: 1;
        }
      }


      @keyframes earthFloat {
        0%, 100% {
          transform: translateY(0);
        }

        50% {
          transform: translateY(-6px);
        }
      }


      @keyframes orbitRotate {
        from {
          transform:
            rotate(0deg)
            scaleX(1.3);
        }

        to {
          transform:
            rotate(360deg)
            scaleX(1.3);
        }
      }


      @keyframes shimmerMove {
        0%, 100% {
          transform:
            translateX(-10px)
            rotate(22deg);
          opacity: .2;
        }

        50% {
          transform:
            translateX(45px)
            rotate(22deg);
          opacity: .7;
        }
      }


      @media (max-width: 1100px) {

        .enso-hero {
          grid-template-columns: 1fr;
        }

        .enso-hero-right {
          border-left: 0;
          border-top: 1px solid rgba(148,163,184,.08);
        }

        .enso-metrics {
          grid-template-columns:
            repeat(2, 1fr);
        }

        .cascade {
          grid-template-columns:
            1fr 45px 1fr;
          row-gap: 25px;
        }

        .cascade-arrow:nth-of-type(2) {
          display: none;
        }

      }


      @media (max-width: 800px) {

        .enso-content {
          padding:
            28px
            18px
            50px;
        }

        .enso-header {
          flex-direction: column;
        }

        .enso-region-control {
          width: 100%;
        }

        .enso-select-wrap select {
          width: 100%;
        }

        .enso-hero-left {
          flex-direction: column;
          align-items: flex-start;
          padding: 32px 25px;
        }

        .enso-earth {
          width: 150px;
          height: 150px;
        }

        .earth-core {
          inset: 20px;
        }

        .enso-hero-right {
          padding: 30px 25px;
        }

        .enso-metrics {
          grid-template-columns: 1fr;
        }

        .enso-two-column {
          grid-template-columns: 1fr;
        }

        .enso-panel {
          padding: 20px 14px;
        }

        .enso-chart.large {
          height: 310px;
        }

        .cascade {
          display: flex;
          flex-direction: column;
        }

        .cascade-arrow {
          width: 80px;
          transform: rotate(90deg);
        }

        .enso-methodology {
          grid-template-columns: 1fr;
        }

        .methodology-warning {
          grid-column: 1;
        }

      }

    `}</style>
  );
}
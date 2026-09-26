/**
 * ============================================================================
 * CENTRALIZED MOCK DATA LAYER
 * ============================================================================
 * DISCLAIMER & NOTICE:
 * [DEVELOPMENT / MOCK DATA]
 * All values in this file are synthetic mock values created strictly for UI
 * prototyping, architectural validation, and visualization scaffolding during Phase 3.
 *
 * DO NOT represent these numbers as empirical scientific observations, NOAA
 * measurements, IMD observational data, or real agronomic prescriptions.
 * ============================================================================
 */

export const MOCK_DATA_DISCLAIMER = "DEVELOPMENT / MOCK DATA — Strictly for architectural prototyping and UI verification. Not empirical measurements.";

export const MOCK_ENSO_DATA = {
  status: "El Niño",
  phase: "Warm Episode (Moderate to Strong)",
  intensity: "Moderate (+1.4°C)",
  oniAnomaly: 1.4,
  soiIndex: -12.4,
  sstAnomaly: "+1.4°C in Niño 3.4 (5°N–5°S, 120°–170°W)",
  confidence: "82% model consensus probability of active El Niño condition persisting through Q1 2027",
  impactSummary: "Historical teleconnection patterns indicate suppressed convective rainfall across western and peninsular agricultural zones with above-average evaporative deficit.",
  history: [
    { date: "Jan 25", oni: 0.1, state: "Neutral", baseline: 0.0 },
    { date: "Feb 25", oni: 0.2, state: "Neutral", baseline: 0.0 },
    { date: "Mar 25", oni: 0.4, state: "Neutral", baseline: 0.0 },
    { date: "Apr 25", oni: 0.6, state: "El Niño", baseline: 0.0 },
    { date: "May 25", oni: 0.8, state: "El Niño", baseline: 0.0 },
    { date: "Jun 25", oni: 1.0, state: "El Niño", baseline: 0.0 },
    { date: "Jul 25", oni: 1.2, state: "El Niño", baseline: 0.0 },
    { date: "Aug 25", oni: 1.3, state: "El Niño", baseline: 0.0 },
    { date: "Sep 25", oni: 1.4, state: "El Niño", baseline: 0.0 },
    { date: "Oct 25", oni: 1.5, state: "El Niño", baseline: 0.0 },
    { date: "Nov 25", oni: 1.6, state: "El Niño", baseline: 0.0 },
    { date: "Dec 25", oni: 1.5, state: "El Niño", baseline: 0.0 },
    { date: "Jan 26", oni: 1.4, state: "El Niño", baseline: 0.0 },
    { date: "Feb 26", oni: 1.3, state: "El Niño", baseline: 0.0 },
    { date: "Mar 26", oni: 1.2, state: "El Niño", baseline: 0.0 },
    { date: "Apr 26", oni: 1.1, state: "El Niño", baseline: 0.0 },
    { date: "May 26", oni: 1.2, state: "El Niño", baseline: 0.0 },
    { date: "Jun 26", oni: 1.3, state: "El Niño", baseline: 0.0 },
    { date: "Jul 26", oni: 1.4, state: "El Niño", baseline: 0.0 },
    { date: "Aug 26", oni: 1.5, state: "El Niño", baseline: 0.0 },
    { date: "Sep 26", oni: 1.4, state: "El Niño", baseline: 0.0 },
    { date: "Oct 26 (F)", oni: 1.3, state: "El Niño", baseline: 0.0 },
    { date: "Nov 26 (F)", oni: 1.1, state: "El Niño", baseline: 0.0 },
    { date: "Dec 26 (F)", oni: 0.9, state: "El Niño", baseline: 0.0 },
    { date: "Jan 27 (F)", oni: 0.7, state: "El Niño", baseline: 0.0 },
    { date: "Feb 27 (F)", oni: 0.4, state: "Neutral", baseline: 0.0 }
  ]
};

export const MOCK_REGIONS = [
  {
    id: "maharashtra",
    geoName: "Maharashtra",
    name: "Maharashtra (Marathwada / Vidarbha)",
    zone: "Semi-Arid Central Plateau",
    coordinates: [19.7515, 75.7139],
    droughtCategory: "Severe",
    spi: -1.78,
    forecastRainfall: 342,
    baselineRainfall: 520,
    rainfallAnomaly: -34.2,
    rainfallAnomalyMm: -178,
    temperatureAnomaly: +1.8,
    meanTemperature: 31.4,
    cropWaterRequirement: 580,
    effectiveRainfall: 195,
    irrigationRequirement: 385,
    irrigationDeficit: 165,
    primaryCrop: "Cotton"
  },
  {
    id: "karnataka",
    geoName: "Karnataka",
    name: "Karnataka (North Dry Zone)",
    zone: "Deccan Semi-Arid Basin",
    coordinates: [15.3173, 75.7139],
    droughtCategory: "Severe",
    spi: -1.64,
    forecastRainfall: 310,
    baselineRainfall: 465,
    rainfallAnomaly: -33.3,
    rainfallAnomalyMm: -155,
    temperatureAnomaly: +1.6,
    meanTemperature: 30.8,
    cropWaterRequirement: 540,
    effectiveRainfall: 180,
    irrigationRequirement: 360,
    irrigationDeficit: 140,
    primaryCrop: "Maize"
  },
  {
    id: "rajasthan",
    geoName: "Rajasthan",
    name: "Rajasthan (Western Arid Zone)",
    zone: "Thar Arid / Semi-Arid",
    coordinates: [27.0238, 74.2179],
    droughtCategory: "Severe",
    spi: -1.85,
    forecastRainfall: 190,
    baselineRainfall: 310,
    rainfallAnomaly: -38.7,
    rainfallAnomalyMm: -120,
    temperatureAnomaly: +2.1,
    meanTemperature: 33.5,
    cropWaterRequirement: 510,
    effectiveRainfall: 110,
    irrigationRequirement: 400,
    irrigationDeficit: 190,
    primaryCrop: "Wheat"
  },
  {
    id: "andhra_pradesh",
    geoName: "Andhra Pradesh",
    name: "Andhra Pradesh (Rayalaseema)",
    zone: "Southern Rainfed Rain-Shadow",
    coordinates: [15.9129, 79.7400],
    droughtCategory: "Moderate",
    spi: -1.38,
    forecastRainfall: 410,
    baselineRainfall: 560,
    rainfallAnomaly: -26.8,
    rainfallAnomalyMm: -150,
    temperatureAnomaly: +1.4,
    meanTemperature: 31.0,
    cropWaterRequirement: 620,
    effectiveRainfall: 240,
    irrigationRequirement: 380,
    irrigationDeficit: 125,
    primaryCrop: "Rice"
  },
  {
    id: "gujarat",
    geoName: "Gujarat",
    name: "Gujarat (Saurashtra & Kutch)",
    zone: "Western Dry Agro-Ecological",
    coordinates: [22.2587, 71.1924],
    droughtCategory: "Moderate",
    spi: -1.42,
    forecastRainfall: 360,
    baselineRainfall: 490,
    rainfallAnomaly: -26.5,
    rainfallAnomalyMm: -130,
    temperatureAnomaly: +1.5,
    meanTemperature: 32.1,
    cropWaterRequirement: 570,
    effectiveRainfall: 210,
    irrigationRequirement: 360,
    irrigationDeficit: 130,
    primaryCrop: "Cotton"
  },
  {
    id: "madhya_pradesh",
    geoName: "Madhya Pradesh",
    name: "Madhya Pradesh (Malwa & Bundelkhand)",
    zone: "Central Rainfed Plateau",
    coordinates: [22.9734, 78.6569],
    droughtCategory: "Moderate",
    spi: -1.25,
    forecastRainfall: 540,
    baselineRainfall: 710,
    rainfallAnomaly: -23.9,
    rainfallAnomalyMm: -170,
    temperatureAnomaly: +1.3,
    meanTemperature: 29.8,
    cropWaterRequirement: 530,
    effectiveRainfall: 310,
    irrigationRequirement: 220,
    irrigationDeficit: 85,
    primaryCrop: "Wheat"
  },
  {
    id: "punjab",
    geoName: "Punjab",
    name: "Punjab (Indo-Gangetic Irrigated Belt)",
    zone: "Trans-Gangetic Alluvial",
    coordinates: [31.1471, 75.3412],
    droughtCategory: "Mild",
    spi: -0.72,
    forecastRainfall: 420,
    baselineRainfall: 490,
    rainfallAnomaly: -14.3,
    rainfallAnomalyMm: -70,
    temperatureAnomaly: +0.9,
    meanTemperature: 28.5,
    cropWaterRequirement: 590,
    effectiveRainfall: 260,
    irrigationRequirement: 330,
    irrigationDeficit: 45,
    primaryCrop: "Wheat"
  },
  {
    id: "haryana",
    geoName: "Haryana",
    name: "Haryana (Eastern Plain Zone)",
    zone: "Semi-Arid Alluvial Plain",
    coordinates: [29.0588, 76.0856],
    droughtCategory: "Mild",
    spi: -0.84,
    forecastRainfall: 380,
    baselineRainfall: 450,
    rainfallAnomaly: -15.6,
    rainfallAnomalyMm: -70,
    temperatureAnomaly: +1.0,
    meanTemperature: 28.9,
    cropWaterRequirement: 560,
    effectiveRainfall: 230,
    irrigationRequirement: 330,
    irrigationDeficit: 55,
    primaryCrop: "Wheat"
  },
  {
    id: "tamil_nadu",
    geoName: "Tamil Nadu",
    name: "Tamil Nadu (Cauvery Basin)",
    zone: "Southern Coromandel Coastal",
    coordinates: [11.1271, 78.6569],
    droughtCategory: "Mild",
    spi: -0.68,
    forecastRainfall: 590,
    baselineRainfall: 680,
    rainfallAnomaly: -13.2,
    rainfallAnomalyMm: -90,
    temperatureAnomaly: +0.8,
    meanTemperature: 30.2,
    cropWaterRequirement: 650,
    effectiveRainfall: 360,
    irrigationRequirement: 290,
    irrigationDeficit: 60,
    primaryCrop: "Rice"
  },
  {
    id: "uttar_pradesh",
    geoName: "Uttar Pradesh",
    name: "Uttar Pradesh (Central & Eastern Plains)",
    zone: "Upper & Middle Gangetic Plains",
    coordinates: [26.8467, 80.9462],
    droughtCategory: "Mild",
    spi: -0.79,
    forecastRainfall: 610,
    baselineRainfall: 730,
    rainfallAnomaly: -16.4,
    rainfallAnomalyMm: -120,
    temperatureAnomaly: +1.1,
    meanTemperature: 29.1,
    cropWaterRequirement: 580,
    effectiveRainfall: 340,
    irrigationRequirement: 240,
    irrigationDeficit: 65,
    primaryCrop: "Rice"
  },
  {
    id: "bihar",
    geoName: "Bihar",
    name: "Bihar (North/South Gangetic Basin)",
    zone: "Middle Gangetic Plains",
    coordinates: [25.0961, 85.3131],
    droughtCategory: "Normal",
    spi: +0.15,
    forecastRainfall: 880,
    baselineRainfall: 910,
    rainfallAnomaly: -3.3,
    rainfallAnomalyMm: -30,
    temperatureAnomaly: +0.4,
    meanTemperature: 28.0,
    cropWaterRequirement: 610,
    effectiveRainfall: 490,
    irrigationRequirement: 120,
    irrigationDeficit: 20,
    primaryCrop: "Rice"
  },
  {
    id: "west_bengal",
    geoName: "West Bengal",
    name: "West Bengal (Deltaic Zone)",
    zone: "Lower Gangetic Plains",
    coordinates: [22.9868, 87.8550],
    droughtCategory: "Normal",
    spi: +0.28,
    forecastRainfall: 1120,
    baselineRainfall: 1150,
    rainfallAnomaly: -2.6,
    rainfallAnomalyMm: -30,
    temperatureAnomaly: +0.3,
    meanTemperature: 28.2,
    cropWaterRequirement: 640,
    effectiveRainfall: 560,
    irrigationRequirement: 80,
    irrigationDeficit: 10,
    primaryCrop: "Rice"
  }
];

export const MOCK_CROPS = [
  {
    id: "rice",
    name: "Rice (Paddy)",
    season: "Kharif (Monsoon)",
    cwrBase: 650,
    kcBase: 1.15,
    description: "High water footprint cereal crop; heavily vulnerable to monsoon deficits during panicle initiation."
  },
  {
    id: "wheat",
    name: "Wheat",
    season: "Rabi (Winter)",
    cwrBase: 480,
    kcBase: 0.95,
    description: "Temperate winter cereal; sensitive to thermal stress during grain-filling and crown root initiation."
  },
  {
    id: "cotton",
    name: "Cotton",
    season: "Kharif (Monsoon/Autumn)",
    cwrBase: 560,
    kcBase: 1.05,
    description: "Deep-rooted cash crop; critical water stress occurs at square formation and boll development."
  },
  {
    id: "maize",
    name: "Maize (Corn)",
    season: "Kharif / Rabi",
    cwrBase: 490,
    kcBase: 1.00,
    description: "Moderately drought-tolerant C4 cereal; highly sensitive at silking and tasseling phases."
  },
  {
    id: "sugarcane",
    name: "Sugarcane",
    season: "Annual (12-14 Months)",
    cwrBase: 1450,
    kcBase: 1.25,
    description: "Perennial high-water demand commercial crop; prolonged dry spells curtail stalk elongation."
  },
  {
    id: "pulses",
    name: "Chickpea / Pulses",
    season: "Rabi (Post-Monsoon)",
    cwrBase: 340,
    kcBase: 0.80,
    description: "Leguminous nitrogen-fixing crop; low water footprint with high resilience to soil moisture depletion."
  }
];

/**
 * Monthly rainfall time-series generator (Historical 12m + Forecast 6m)
 */
export function getMonthlyRainfallSeries(regionId = "maharashtra") {
  const region = MOCK_REGIONS.find((r) => r.id === regionId) || MOCK_REGIONS[0];
  const factor = region.forecastRainfall / 342; // baseline scale relative to Maharashtra

  return [
    { date: "Oct 25", historical: Math.round(78 * factor), forecast: null, baseline: Math.round(82 * factor) },
    { date: "Nov 25", historical: Math.round(35 * factor), forecast: null, baseline: Math.round(38 * factor) },
    { date: "Dec 25", historical: Math.round(12 * factor), forecast: null, baseline: Math.round(14 * factor) },
    { date: "Jan 26", historical: Math.round(8 * factor), forecast: null, baseline: Math.round(10 * factor) },
    { date: "Feb 26", historical: Math.round(10 * factor), forecast: null, baseline: Math.round(12 * factor) },
    { date: "Mar 26", historical: Math.round(18 * factor), forecast: null, baseline: Math.round(20 * factor) },
    { date: "Apr 26", historical: Math.round(25 * factor), forecast: null, baseline: Math.round(26 * factor) },
    { date: "May 26", historical: Math.round(42 * factor), forecast: null, baseline: Math.round(48 * factor) },
    { date: "Jun 26", historical: Math.round(135 * factor), forecast: null, baseline: Math.round(160 * factor) },
    { date: "Jul 26", historical: Math.round(180 * factor), forecast: null, baseline: Math.round(230 * factor) },
    { date: "Aug 26", historical: Math.round(140 * factor), forecast: null, baseline: Math.round(195 * factor) },
    { date: "Sep 26", historical: Math.round(105 * factor), forecast: Math.round(105 * factor), baseline: Math.round(145 * factor), isTransition: true },
    { date: "Oct 26 (F)", historical: null, forecast: Math.round(48 * factor), baseline: Math.round(82 * factor) },
    { date: "Nov 26 (F)", historical: null, forecast: Math.round(22 * factor), baseline: Math.round(38 * factor) },
    { date: "Dec 26 (F)", historical: null, forecast: Math.round(6 * factor), baseline: Math.round(14 * factor) },
    { date: "Jan 27 (F)", historical: null, forecast: Math.round(4 * factor), baseline: Math.round(10 * factor) },
    { date: "Feb 27 (F)", historical: null, forecast: Math.round(7 * factor), baseline: Math.round(12 * factor) },
    { date: "Mar 27 (F)", historical: null, forecast: Math.round(12 * factor), baseline: Math.round(20 * factor) }
  ];
}

/**
 * Monthly temperature trend generator (°C)
 */
export function getMonthlyTemperatureSeries(regionId = "maharashtra") {
  const region = MOCK_REGIONS.find((r) => r.id === regionId) || MOCK_REGIONS[0];
  const offset = region.temperatureAnomaly || 1.5;

  return [
    { date: "Oct 25", historical: 27.2, forecast: null, baseline: 26.5 },
    { date: "Nov 25", historical: 23.8, forecast: null, baseline: 23.0 },
    { date: "Dec 25", historical: 21.0, forecast: null, baseline: 20.2 },
    { date: "Jan 26", historical: 20.8, forecast: null, baseline: 20.0 },
    { date: "Feb 26", historical: 24.1, forecast: null, baseline: 23.2 },
    { date: "Mar 26", historical: 29.5, forecast: null, baseline: 28.4 },
    { date: "Apr 26", historical: 33.8, forecast: null, baseline: 32.5 },
    { date: "May 26", historical: 36.4, forecast: null, baseline: 35.0 },
    { date: "Jun 26", historical: 32.1, forecast: null, baseline: 31.0 },
    { date: "Jul 26", historical: 28.9, forecast: null, baseline: 28.0 },
    { date: "Aug 26", historical: 28.1, forecast: null, baseline: 27.2 },
    { date: "Sep 26", historical: 28.6, forecast: 28.6, baseline: 27.8, isTransition: true },
    { date: "Oct 26 (F)", historical: null, forecast: +(26.5 + offset).toFixed(1), baseline: 26.5 },
    { date: "Nov 26 (F)", historical: null, forecast: +(23.0 + offset).toFixed(1), baseline: 23.0 },
    { date: "Dec 26 (F)", historical: null, forecast: +(20.2 + offset).toFixed(1), baseline: 20.2 },
    { date: "Jan 27 (F)", historical: null, forecast: +(20.0 + offset).toFixed(1), baseline: 20.0 },
    { date: "Feb 27 (F)", historical: null, forecast: +(23.2 + offset).toFixed(1), baseline: 23.2 },
    { date: "Mar 27 (F)", historical: null, forecast: +(28.4 + offset).toFixed(1), baseline: 28.4 }
  ];
}

/**
 * Monthly rainfall anomaly series (% and mm)
 */
export function getRainfallAnomalySeries(regionId = "maharashtra") {
  const region = MOCK_REGIONS.find((r) => r.id === regionId) || MOCK_REGIONS[0];
  const severity = region.rainfallAnomaly / -34.2;

  return [
    { date: "Jan 26", anomaly: Math.round(-2 * severity), percentage: -18, status: "Deficit" },
    { date: "Feb 26", anomaly: Math.round(-3 * severity), percentage: -25, status: "Deficit" },
    { date: "Mar 26", anomaly: Math.round(-4 * severity), percentage: -20, status: "Deficit" },
    { date: "Apr 26", anomaly: Math.round(+2 * severity), percentage: +8, status: "Surplus" },
    { date: "May 26", anomaly: Math.round(-8 * severity), percentage: -16, status: "Deficit" },
    { date: "Jun 26", anomaly: Math.round(-28 * severity), percentage: -18, status: "Deficit" },
    { date: "Jul 26", anomaly: Math.round(-55 * severity), percentage: -24, status: "Deficit" },
    { date: "Aug 26", anomaly: Math.round(-62 * severity), percentage: -32, status: "Deficit" },
    { date: "Sep 26", anomaly: Math.round(-42 * severity), percentage: -29, status: "Deficit" },
    { date: "Oct 26 (F)", anomaly: Math.round(-34 * severity), percentage: -41, status: "Deficit" },
    { date: "Nov 26 (F)", anomaly: Math.round(-16 * severity), percentage: -42, status: "Deficit" },
    { date: "Dec 26 (F)", anomaly: Math.round(-8 * severity), percentage: -57, status: "Deficit" }
  ];
}

/**
 * Standardized Precipitation Index (SPI) Drought Timeline
 */
export function getDroughtTimelineSeries(regionId = "maharashtra") {
  const region = MOCK_REGIONS.find((r) => r.id === regionId) || MOCK_REGIONS[0];
  const currentSpi = region.spi || -1.78;

  return [
    { date: "Apr 25", spi: 0.35, category: "Normal", anomaly: +4.2 },
    { date: "May 25", spi: 0.12, category: "Normal", anomaly: -2.0 },
    { date: "Jun 25", spi: -0.28, category: "Normal", anomaly: -8.5 },
    { date: "Jul 25", spi: -0.65, category: "Mild", anomaly: -14.2 },
    { date: "Aug 25", spi: -0.88, category: "Mild", anomaly: -18.0 },
    { date: "Sep 25", spi: -1.15, category: "Moderate", anomaly: -24.5 },
    { date: "Oct 25", spi: -1.22, category: "Moderate", anomaly: -26.0 },
    { date: "Nov 25", spi: -1.30, category: "Moderate", anomaly: -28.2 },
    { date: "Dec 25", spi: -1.25, category: "Moderate", anomaly: -27.0 },
    { date: "Jan 26", spi: -1.18, category: "Moderate", anomaly: -25.4 },
    { date: "Feb 26", spi: -1.35, category: "Moderate", anomaly: -29.0 },
    { date: "Mar 26", spi: -1.45, category: "Moderate", anomaly: -31.2 },
    { date: "Apr 26", spi: -1.40, category: "Moderate", anomaly: -30.0 },
    { date: "May 26", spi: -1.52, category: "Severe", anomaly: -32.8 },
    { date: "Jun 26", spi: -1.60, category: "Severe", anomaly: -34.0 },
    { date: "Jul 26", spi: -1.72, category: "Severe", anomaly: -36.5 },
    { date: "Aug 26", spi: -1.80, category: "Severe", anomaly: -38.2 },
    { date: "Sep 26", spi: currentSpi, category: region.droughtCategory, anomaly: region.rainfallAnomaly }
  ];
}

/**
 * Agricultural Crop Water Requirement by Growth Stage
 */
export function getCropWaterStages(regionId = "maharashtra", cropId = "cotton") {
  const region = MOCK_REGIONS.find((r) => r.id === regionId) || MOCK_REGIONS[0];
  const crop = MOCK_CROPS.find((c) => c.id === cropId) || MOCK_CROPS[2];

  const scale = (crop.cwrBase / 560) * (region.cropWaterRequirement / 580);
  const peffScale = region.effectiveRainfall / 195;

  return [
    {
      stage: "1. Initial",
      duration: "15-20 Days",
      cwr: Math.round(75 * scale),
      effectiveRainfall: Math.round(55 * peffScale),
      irrigationRequirement: Math.round(20 * scale),
      deficit: Math.round(8 * scale)
    },
    {
      stage: "2. Vegetative",
      duration: "30-40 Days",
      cwr: Math.round(155 * scale),
      effectiveRainfall: Math.round(65 * peffScale),
      irrigationRequirement: Math.round(90 * scale),
      deficit: Math.round(35 * scale)
    },
    {
      stage: "3. Flowering / Peak",
      duration: "40-50 Days",
      cwr: Math.round(245 * scale),
      effectiveRainfall: Math.round(50 * peffScale),
      irrigationRequirement: Math.round(195 * scale),
      deficit: Math.round(85 * scale)
    },
    {
      stage: "4. Maturity / Late",
      duration: "25-30 Days",
      cwr: Math.round(105 * scale),
      effectiveRainfall: Math.round(25 * peffScale),
      irrigationRequirement: Math.round(80 * scale),
      deficit: Math.round(37 * scale)
    }
  ];
}

/**
 * Dynamic Narrative Generation based on Current Mock State
 * Complies with Requirement 13:
 * "Construct dynamic mock insight from current data:
 * IF forecast rainfall < baseline -> communicate below-baseline rainfall
 * IF anomaly < 0 -> communicate rainfall deficit
 * IF irrigation requirement increases -> communicate increased modeled requirement"
 */
export function generateDynamicInsight(region, crop = null) {
  if (!region) return "";

  const cropName = crop ? crop.name : region.primaryCrop;
  const deficitPct = Math.abs(region.rainfallAnomaly).toFixed(1);
  const isDeficit = region.rainfallAnomaly < 0;

  let text = `In ${region.name}, under active ${MOCK_ENSO_DATA.status} conditions (${MOCK_ENSO_DATA.intensity}), `;

  if (region.forecastRainfall < region.baselineRainfall) {
    text += `forecast precipitation of ${region.forecastRainfall} mm is tracking ${deficitPct}% below the long-term regional baseline (${region.baselineRainfall} mm). `;
  } else {
    text += `forecast precipitation of ${region.forecastRainfall} mm is aligning closely with the long-term regional baseline. `;
  }

  if (isDeficit) {
    text += `This rainfall deficit manifests as a ${region.droughtCategory.toLowerCase()} drought condition (SPI: ${region.spi.toFixed(2)}). `;
  } else {
    text += `Agro-climatic moisture conditions remain within normal ranges (SPI: ${region.spi.toFixed(2)}). `;
  }

  if (region.irrigationDeficit > 50) {
    text += `For ${cropName}, the modeled seasonal crop water demand is ${region.cropWaterRequirement} mm, requiring ${region.irrigationRequirement} mm in supplemental irrigation, leaving an unmitigated deficit of ${region.irrigationDeficit} mm without canal augmentation.`;
  } else {
    text += `For ${cropName}, effective precipitation covers approximately ${Math.round((region.effectiveRainfall / region.cropWaterRequirement) * 100)}% of seasonal demand, keeping projected irrigation deficits low (${region.irrigationDeficit} mm).`;
  }

  return text;
}

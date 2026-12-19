/* Albedo physics refactor: additive deltas + shortwave AOD
   - Keeps IR opticalDepth() for greenhouse
   - Adds opticalDepthSW() for visible (albedo) contributions
   - Rewrites calculateActualAlbedoPhysics() to use the new scheme
   - Removes cloudAndHazeProps() and replaces with cloudPropsOnly()
*/

const PHYSICS_PARAMETERS = terraformingParameters;
const PHYSICS_CLIMATE_PARAMETERS = PHYSICS_PARAMETERS.climate;
const PHYSICS_ALBEDO_PARAMETERS = PHYSICS_CLIMATE_PARAMETERS.albedo;
const PHYSICS_GREENHOUSE_PARAMETERS = PHYSICS_CLIMATE_PARAMETERS.greenhouse;
const PHYSICS_HYDROGEN_COMPRESSION_PARAMETERS = PHYSICS_PARAMETERS.geometry.liquidHydrogenCompression;
const R_AIR = PHYSICS_PARAMETERS.physical.dryAirSpecificGasConstant;
const KG_PER_TON = PHYSICS_PARAMETERS.physical.kgPerTon;
const WATER_DENSITY = PHYSICS_CLIMATE_PARAMETERS.ocean.waterDensityKgM3;
const WATER_VOLUMETRIC_HEAT_CAPACITY = PHYSICS_CLIMATE_PARAMETERS.ocean.waterVolumetricHeatCapacityJPerM3K;
const EMPTY_LIQUID_CONFIGS = [];
const DEFAULT_OCEAN_MIX_DEPTH = PHYSICS_CLIMATE_PARAMETERS.ocean.defaultMixDepthMeters;
const PHYSICS_LIQUID_HYDROGEN_BASE_DENSITY = PHYSICS_HYDROGEN_COMPRESSION_PARAMETERS.baseDensityKgM3;
const PHYSICS_LIQUID_HYDROGEN_MAX_EFFECTIVE_DENSITY = PHYSICS_HYDROGEN_COMPRESSION_PARAMETERS.maximumDensityKgM3;
const PHYSICS_LIQUID_HYDROGEN_COMPRESSION_REFERENCE_MASS_KG = PHYSICS_HYDROGEN_COMPRESSION_PARAMETERS.referenceMassKg;
const PHYSICS_LIQUID_HYDROGEN_COMPRESSION_START_LOG10_KG = PHYSICS_HYDROGEN_COMPRESSION_PARAMETERS.startLog10MassKg;
const PHYSICS_LIQUID_HYDROGEN_COMPRESSION_EXPONENT = PHYSICS_HYDROGEN_COMPRESSION_PARAMETERS.exponent;
const GREENHOUSE_TEMPERATURE_MODEL_DEFAULTS = {
  attenuationStartK: PHYSICS_CLIMATE_PARAMETERS.greenhouseTemperatureModel.attenuationStartK,
  attenuationScaleK: PHYSICS_CLIMATE_PARAMETERS.greenhouseTemperatureModel.attenuationScaleK,
  attenuationExponent: PHYSICS_CLIMATE_PARAMETERS.greenhouseTemperatureModel.attenuationExponent,
  minTauFraction: PHYSICS_CLIMATE_PARAMETERS.greenhouseTemperatureModel.minTauFraction,
  coldTauCap: PHYSICS_CLIMATE_PARAMETERS.greenhouseTemperatureModel.coldTauCap,
  hotTauCap: PHYSICS_CLIMATE_PARAMETERS.greenhouseTemperatureModel.hotTauCap,
  tauCapTransitionK: PHYSICS_CLIMATE_PARAMETERS.greenhouseTemperatureModel.tauCapTransitionK,
  tauCapExponent: PHYSICS_CLIMATE_PARAMETERS.greenhouseTemperatureModel.tauCapExponent
};

// ===== Tunables (safe defaults) ======================================
// Cap Bond albedo at a realistic maximum (prevents A -> 1)
const MAX_BOND_ALBEDO = PHYSICS_ALBEDO_PARAMETERS.maximumBondAlbedo;
// Above this threshold, additional brightening has diminishing returns
const ALBEDO_SOFTCAP_THRESHOLD = PHYSICS_ALBEDO_PARAMETERS.softcapThreshold;
// Higher K => stronger diminishing returns near the cap
const ALBEDO_SOFTCAP_K = PHYSICS_ALBEDO_PARAMETERS.softcapStrength;
const A_HAZE_CH4_MAX = PHYSICS_ALBEDO_PARAMETERS.methaneHazeMaximum;
const K_CH4_ALB = PHYSICS_ALBEDO_PARAMETERS.methaneHazeSaturation;

const A_CALCITE_HEADROOM_MAX = PHYSICS_ALBEDO_PARAMETERS.calciteHeadroomMaximum;
const K_CALCITE_ALB = PHYSICS_ALBEDO_PARAMETERS.calciteSaturation;
const CO2_HIGH_COLUMN_FACTOR = PHYSICS_ALBEDO_PARAMETERS.carbonDioxideHighColumnFactor;
const OPTICS = {
  calcite: {
    omega0: PHYSICS_ALBEDO_PARAMETERS.calciteOptics.singleScatteringAlbedo,
    g: PHYSICS_ALBEDO_PARAMETERS.calciteOptics.asymmetry
  }
};

// ---------- Shortwave (visible) optical depth ----------
const K_CH4_SW = PHYSICS_ALBEDO_PARAMETERS.methaneShortwaveRate;
const MU_CH4_SAT = PHYSICS_ALBEDO_PARAMETERS.methaneSaturationColumnKgM2;
const EPS_EXT_CALCITE = PHYSICS_ALBEDO_PARAMETERS.calciteMassExtinctionM2Kg;

// Haze coverage saturator (diagnostic only)
const K_HAZE_COVERAGE = PHYSICS_ALBEDO_PARAMETERS.hazeCoverageRate;

// Effective τ to reflect scattering usefulness (optional but helpful)
function tauEff(tau, {omega0, g}) {
  return Math.max(0, (1 - omega0 * g)) * Math.max(0, tau);
}

function hazeCoverageFromTau(tau) {
  return 1 - Math.exp(-K_HAZE_COVERAGE * Math.max(0, tau));
}

function computeCloudSpeciesLayer(spec, pBar, mix) {
  if (!spec || !(mix > 0)) {
    return {
      cf: 0,
      aGas: 0,
      coverageRatio: 0,
      layerReflectivity: 0
    };
  }

  const availability = Math.min(1, mix / spec.refMix);
  const pressureFactor = 1 - Math.exp(-pBar / spec.pScale);
  const fractionExponent = spec.fractionExponent || 1;
  const cf = spec.cfMax * pressureFactor * Math.pow(availability, fractionExponent);
  const aGas = spec.aBase + spec.aVar * Math.tanh(pBar / (2 * spec.pScale));
  const coverageRatio = Math.max(0, Math.min(1, pressureFactor * availability));
  const exponent = spec.coverageExponent || 1;
  const layerReflectivity = Math.max(0, Math.min(1, spec.layerMax * Math.pow(coverageRatio, exponent)));

  return {
    cf,
    aGas,
    coverageRatio,
    layerReflectivity
  };
}

function calculateAtmosphericPressure(mass, gravity, radius, surfaceAreaOverride) {
  // Depleted dynamic worlds can have zero mass, radius, and surface gravity.
  if (mass <= 0 || gravity === 0) return 0;
  if (gravity < 0) throw new Error("Gravity must be a non-negative number.");
  const surfaceArea = Number.isFinite(surfaceAreaOverride) && surfaceAreaOverride > 0
    ? surfaceAreaOverride
    : 4 * Math.PI * Math.pow(radius*1e3, 2);
  if (surfaceArea <= 0) throw new Error("Surface area must be a positive number.");
  const pressure = (1e3*mass * gravity) / surfaceArea;
  return pressure; // Pa
}

// Calculate atmospheric emissivity directly from *IR* optical depth
function calculateGreenhouseTauAttenuation(equilibriumTemperature, greenhouseModel = {}) {
  const attenuationStartK = Number.isFinite(greenhouseModel.attenuationStartK)
    ? greenhouseModel.attenuationStartK
    : GREENHOUSE_TEMPERATURE_MODEL_DEFAULTS.attenuationStartK;
  const attenuationScaleK = Number.isFinite(greenhouseModel.attenuationScaleK)
    ? greenhouseModel.attenuationScaleK
    : GREENHOUSE_TEMPERATURE_MODEL_DEFAULTS.attenuationScaleK;
  const attenuationExponent = Number.isFinite(greenhouseModel.attenuationExponent)
    ? greenhouseModel.attenuationExponent
    : GREENHOUSE_TEMPERATURE_MODEL_DEFAULTS.attenuationExponent;
  const minTauFraction = Number.isFinite(greenhouseModel.minTauFraction)
    ? greenhouseModel.minTauFraction
    : GREENHOUSE_TEMPERATURE_MODEL_DEFAULTS.minTauFraction;

  if (!Number.isFinite(equilibriumTemperature) || equilibriumTemperature <= attenuationStartK) {
    return 1;
  }

  const normalizedTemperature =
    Math.max(0, equilibriumTemperature - attenuationStartK) /
    Math.max(attenuationScaleK, 1);
  const rolloff = 1 / (1 + Math.pow(normalizedTemperature, attenuationExponent));

  return minTauFraction + ((1 - minTauFraction) * rolloff);
}

function calculateGreenhouseTauCap(equilibriumTemperature, greenhouseModel = {}) {
  const coldTauCap = Number.isFinite(greenhouseModel.coldTauCap)
    ? greenhouseModel.coldTauCap
    : GREENHOUSE_TEMPERATURE_MODEL_DEFAULTS.coldTauCap;
  const hotTauCap = Number.isFinite(greenhouseModel.hotTauCap)
    ? greenhouseModel.hotTauCap
    : GREENHOUSE_TEMPERATURE_MODEL_DEFAULTS.hotTauCap;
  const tauCapTransitionK = Number.isFinite(greenhouseModel.tauCapTransitionK)
    ? greenhouseModel.tauCapTransitionK
    : GREENHOUSE_TEMPERATURE_MODEL_DEFAULTS.tauCapTransitionK;
  const tauCapExponent = Number.isFinite(greenhouseModel.tauCapExponent)
    ? greenhouseModel.tauCapExponent
    : GREENHOUSE_TEMPERATURE_MODEL_DEFAULTS.tauCapExponent;
  const coldCap = Math.max(hotTauCap, coldTauCap);
  const hotCap = Math.max(0, Math.min(hotTauCap, coldCap));

  if (!Number.isFinite(equilibriumTemperature) || equilibriumTemperature <= 0) {
    return coldCap;
  }

  const normalizedTemperature = equilibriumTemperature / Math.max(tauCapTransitionK, 1);
  const rolloff = 1 / (1 + Math.pow(Math.max(0, normalizedTemperature), tauCapExponent));

  return hotCap + ((coldCap - hotCap) * rolloff);
}

function calculateEffectiveGreenhouseOpticalDepth(
  composition,
  surfacePressureBar,
  gSurface,
  equilibriumTemperature,
  greenhouseModel = {},
  rawGreenhouse = null
) {
  const { total: rawTau, contributions: rawContributions } =
    rawGreenhouse || opticalDepth(composition, surfacePressureBar, gSurface);
  const attenuation =
    calculateGreenhouseTauAttenuation(equilibriumTemperature, greenhouseModel);
  const attenuatedTau = rawTau * attenuation;
  const tauCap = calculateGreenhouseTauCap(equilibriumTemperature, greenhouseModel);
  const tau = tauCap > 0
    ? tauCap * (1 - Math.exp(-attenuatedTau / tauCap))
    : 0;
  const contributions = {};
  const capRatio = attenuatedTau > 0 ? (tau / attenuatedTau) : 0;
  const totalRatio = attenuation * capRatio;

  for (const key in rawContributions) {
    contributions[key] = rawContributions[key] * totalRatio;
  }

  return {
    tau,
    rawTau,
    attenuatedTau,
    tauCap,
    capRatio,
    contributions,
    rawContributions,
    attenuation
  };
}

function calculateEmissivity(
  composition,
  surfacePressureBar,
  gSurface,
  equilibriumTemperature,
  greenhouseModel = {},
  rawGreenhouse = null
) {
  const {
    tau,
    rawTau,
    contributions,
    rawContributions,
    attenuation
  } = calculateEffectiveGreenhouseOpticalDepth(
    composition,
    surfacePressureBar,
    gSurface,
    equilibriumTemperature,
    greenhouseModel,
    rawGreenhouse
  );
  return { emissivity: 1 - Math.exp(-tau), tau, rawTau, contributions, rawContributions, attenuation };
}

// Air density (kg/m³)
function airDensity(atmPressure, T) {
  return atmPressure / (R_AIR * T);
}

function calculateDayNightTemperatureVariation(temperature, columnMass){
  const variationParameters = PHYSICS_CLIMATE_PARAMETERS.dayNightVariation;
  if(columnMass < variationParameters.minimumColumnMassKgM2){
    return temperature / variationParameters.baseDivisor;
  } else {
    return temperature / (
      variationParameters.baseDivisor
      + variationParameters.columnMassCoefficient
      * Math.pow(Math.log10(columnMass), variationParameters.columnMassExponent)
    );
  }
}

// ───────────────────────────────────────────────────────────
// Improved weather model derived from planet_temp_model.py
// ───────────────────────────────────────────────────────────
const SIGMA = PHYSICS_PARAMETERS.physical.stefanBoltzmannConstant;

// ─── Existing IR greenhouse parameters ─────────────────────────────
const COLUMN_MASS_REF = PHYSICS_GREENHOUSE_PARAMETERS.referenceColumnMassKgM2;
const BETA = PHYSICS_GREENHOUSE_PARAMETERS.pressureExponent;
const GAS_PRESSURE_EXPONENT = PHYSICS_GREENHOUSE_PARAMETERS.pressureExponentByGas;

// Keep original strengths EXCEPT water (we tune only H2O)
const GAMMA = PHYSICS_GREENHOUSE_PARAMETERS.strength;

// Saturation only for CH4 (and H2SO4 if you like)
const MU_SAT = PHYSICS_GREENHOUSE_PARAMETERS.saturationColumnKgM2;
const SAT_EXP = PHYSICS_GREENHOUSE_PARAMETERS.saturationExponent;

/*  Cloud spec kept for cloud appearance only (no haze here)
    refMix  – mixing ratio (mass fraction) that saturates availability (=1)
    cfMax   – maximum cloud-fraction achievable
    pScale  – pressure scale (bar) for cloud build-up
    aBase   – core albedo of an optically thick deck
    aVar    – extra brightening with pressure
    fractionExponent – lets thin clouds spread in coverage before they become a bright global deck
    layerMax – max effective planetary reflectivity from this cloud species
    coverageExponent – curve for approaching layerMax as coverage saturates */
const CLOUD_SPEC = PHYSICS_CLIMATE_PARAMETERS.cloudSpecies;

const DEFAULT_SURFACE_ALBEDO = PHYSICS_CLIMATE_PARAMETERS.surfaceAlbedo;

function getEffectiveLiquidDensity(config, liquidTon) {
  if (config?.key === 'liquidHydrogen') {
    const massKg = Math.max(0, Number(liquidTon) || 0) * 1000;
    if (!(massKg > 0)) {
      return PHYSICS_LIQUID_HYDROGEN_BASE_DENSITY;
    }

    const denominator = Math.log10(PHYSICS_LIQUID_HYDROGEN_COMPRESSION_REFERENCE_MASS_KG) - PHYSICS_LIQUID_HYDROGEN_COMPRESSION_START_LOG10_KG;
    if (!(denominator > 0)) {
      return PHYSICS_LIQUID_HYDROGEN_MAX_EFFECTIVE_DENSITY;
    }

    const progress = Math.max(
      0,
      Math.min(
        1,
        (Math.log10(massKg) - PHYSICS_LIQUID_HYDROGEN_COMPRESSION_START_LOG10_KG) / denominator
      )
    );

    return PHYSICS_LIQUID_HYDROGEN_BASE_DENSITY + (
      PHYSICS_LIQUID_HYDROGEN_MAX_EFFECTIVE_DENSITY - PHYSICS_LIQUID_HYDROGEN_BASE_DENSITY
    ) * Math.pow(progress, PHYSICS_LIQUID_HYDROGEN_COMPRESSION_EXPONENT);
  }

  return config?.density || WATER_DENSITY;
}

// ===== IR optical depth for greenhouse (unchanged) ==================
function opticalDepth(comp, pBar, gSurface) {
  const pPa   = pBar * 1e5;
  const mcolT = gSurface === 0 ? 0 : pPa / gSurface;  // total column mass (kg/m²)
  let total = 0;
  const contributions = {};

  for (const key in comp) {
    const x = comp[key] ?? comp[key.toLowerCase()] ?? 0; // tolerate key case
    if (x <= 0) continue;

    const k = key.toLowerCase();
    const G = GAMMA[k] ?? 0;
    if (!G) continue;

    const mu_i = x * mcolT;                      // column mass of gas i
    const R    = mu_i / COLUMN_MASS_REF;         // dimensionless
    const pressureExponent = GAS_PRESSURE_EXPONENT[k] ?? BETA;
    let tau_i;

    if (k === 'ch4') {
      const saturationThreshold = 0.00021;
      if (R <= saturationThreshold) {
        tau_i = G * Math.pow(R, pressureExponent);
      } else {
        tau_i = G * (Math.pow(saturationThreshold, pressureExponent) + 0.21*Math.pow(R - saturationThreshold,0.9));
      }
    } else if (k === 'co2') {
      const saturationThreshold = 0.0003;
      if(R <= saturationThreshold){
        tau_i = G * Math.pow(R, pressureExponent);
      }
      else{
        tau_i = G * (Math.pow(saturationThreshold, pressureExponent) + CO2_HIGH_COLUMN_FACTOR * Math.pow(R - saturationThreshold,0.9));
      }
    }
    else  {
      // Default behavior for other gases
      tau_i = G * Math.pow(R, pressureExponent);
    }

    total += tau_i;
    contributions[k] = tau_i;
  }
  return { total, contributions };
}

// ===== NEW: shortwave (visible) optical depth for albedo ============
function opticalDepthSW(composition, pBar, gSurface, aerosols = {}) {
  const pPa   = pBar * 1e5;
  const mcolT = gSurface === 0 ? 0 : pPa / gSurface;             // kg/m² total air column

  // --- CH4 photochemical haze from methane column mass (not IR τ) ---
  const x_ch4   = composition.ch4 || 0;     // mass fraction
  const mu_ch4  = x_ch4 * mcolT;            // kg/m² methane column
  const tau_ch4 = 1 - Math.exp(-K_CH4_SW * (mu_ch4 / MU_CH4_SAT));

  // --- Calcite aerosol AOD from its column mass (kg/m²) ---
  const M_calcite   = aerosols.calcite || 0; // pass your evolving column here
  const tau_calcite = EPS_EXT_CALCITE * M_calcite;

  const contributions = { ch4_haze: tau_ch4, calcite: tau_calcite };
  return { total: tau_ch4 + tau_calcite, contributions };
}

// ===== Clouds only (no haze) ========================================
function cloudPropsOnly(pBar, comp = {}) {
  let cfRemaining = 1;
  let aCloudWeighted = 0;
  let cfWeight = 0;
  for (const gas in CLOUD_SPEC) {
    const spec = CLOUD_SPEC[gas];
    const mix  = comp[gas] || 0; // mass fraction
    if (mix <= 0) continue;

    const layer = computeCloudSpeciesLayer(spec, pBar, mix);
    aCloudWeighted += layer.cf * layer.aGas;
    cfWeight += layer.cf;
    cfRemaining *= (1 - Math.max(0, Math.min(1, layer.cf)));
  }
  const cfCloud = Math.min(0.99, 1 - cfRemaining);
  const aCloud  = cfWeight > 0 ? aCloudWeighted / cfWeight : 0;
  return { cfCloud, aCloud };
}

// Calculate raw albedo contributions from clouds, haze, and calcite (no surface headroom caps)
function calculateCloudAlbedoContributions({
  pressureBar = 0,
  composition = {},
  gSurface = 9.81,
  aerosolsSW = {}
} = {}) {
  const pBar = Math.max(0, pressureBar);
  const comp = composition || {};
  const aerosols = aerosolsSW || {};

  // Haze (photochemical methane)
  const mcolT = pBar * 1e5 / Math.max(gSurface, 1e-9);
  const x_ch4 = comp.ch4 || 0;
  const mu_ch4 = x_ch4 * mcolT;
  const tau_ch4 = 1 - Math.exp(-K_CH4_SW * (mu_ch4 / MU_CH4_SAT));
  const hazeFactor = 1 - Math.exp(-K_CH4_ALB * Math.max(0, tau_ch4));
  const hazeRaw = Math.max(0, Math.min(1, A_HAZE_CH4_MAX * hazeFactor));

  // Calcite aerosol
  const M_calcite = aerosols.calcite || 0;
  const tau_calcite = EPS_EXT_CALCITE * M_calcite;
  const tau_calcite_eff = tauEff(tau_calcite, OPTICS.calcite);
  const calciteFactor = 1 - Math.exp(-K_CALCITE_ALB * tau_calcite_eff);
  const calciteRaw = Math.max(0, Math.min(1, A_CALCITE_HEADROOM_MAX * calciteFactor));

  // Clouds by gas
  const cloudByGas = {};
  let cfRemaining = 1;
  let aCloudWeighted = 0;
  let cfWeight = 0;
  let cloudRemaining = 1;
  for (const gas in CLOUD_SPEC) {
    const spec = CLOUD_SPEC[gas];
    const mix = comp[gas] || 0;
    if (mix <= 0) continue;

    const layer = computeCloudSpeciesLayer(spec, pBar, mix);
    if (layer.layerReflectivity > 0) {
      cloudByGas[gas] = layer.layerReflectivity;
    }
    cfRemaining *= (1 - Math.max(0, Math.min(1, layer.cf)));
    cloudRemaining *= (1 - Math.max(0, Math.min(1, layer.layerReflectivity)));
    aCloudWeighted += layer.cf * layer.aGas;
    cfWeight += layer.cf;
  }
  const cloudTotal = Math.max(0, Math.min(1, 1 - cloudRemaining));
  const cfCloud = Math.min(0.99, 1 - cfRemaining);
  const aCloud = cfWeight > 0 ? aCloudWeighted / cfWeight : 0;
  const layerReflectivity = 1 - (1 - hazeRaw) * (1 - calciteRaw) * (1 - cloudTotal);

  return {
    cloudTotal,
    cloudByGas,
    hazeRaw,
    calciteRaw,
    cfCloud,
    aCloud,
    layerReflectivity,
    totalRaw: cloudTotal + hazeRaw + calciteRaw,
    tau_ch4_sw: tau_ch4,
    tau_calcite_sw: tau_calcite
  };
}

function liquidHeatCapacity(surfaceFractions, options) {
  const liquidConfigs = options?.liquidConfigs || EMPTY_LIQUID_CONFIGS;
  if (liquidConfigs.length === 0) {
    return oceanHeatCapacity(surfaceFractions, options);
  }

  const zoneArea = Math.max(0, options?.zoneArea ?? 0);
  const liquidCoverageByKey = options?.liquidCoverageByKey || {};
  const liquidMassByKey = options?.liquidMassByKey || {};

  let totalCoverage = 0;
  for (const config of liquidConfigs) {
    totalCoverage += liquidCoverageByKey[config.coverageKey] || 0;
  }
  const scale = totalCoverage > 1 ? (1 / totalCoverage) : 1;

  let totalCoverageScaled = 0;
  let weightedCapacity = 0;
  for (const config of liquidConfigs) {
    const coverage = (liquidCoverageByKey[config.coverageKey] || 0) * scale;
    if (!(coverage > 0)) {
      continue;
    }
    totalCoverageScaled += coverage;

    const liquidTon = liquidMassByKey[config.key] || 0;
    const density = getEffectiveLiquidDensity(config, liquidTon);
    const specificHeat = config.specificHeat || (WATER_VOLUMETRIC_HEAT_CAPACITY / WATER_DENSITY);
    const volumetricHeatCapacity = density * specificHeat;
    const fallbackDepth = config.fallbackDepth ?? DEFAULT_OCEAN_MIX_DEPTH;

    let capacityPerArea = volumetricHeatCapacity * fallbackDepth;
    if (zoneArea > 0 && liquidTon > 0) {
      const liquidArea = zoneArea * coverage;
      if (liquidArea > 0) {
        const volume_m3 = (liquidTon * KG_PER_TON) / density;
        const depth = volume_m3 / liquidArea;
        if (depth > 0) {
          capacityPerArea = volumetricHeatCapacity * depth;
        }
      }
    }
    weightedCapacity += capacityPerArea * coverage;
  }

  if (totalCoverageScaled > 0) {
    return weightedCapacity / totalCoverageScaled;
  }
  return 0;
}

function getLiquidCoverageTotal(options, surfaceFractions) {
  const liquidConfigs = options?.liquidConfigs || EMPTY_LIQUID_CONFIGS;
  if (liquidConfigs.length > 0) {
    const liquidCoverageByKey = options?.liquidCoverageByKey || {};
    let totalCoverage = 0;
    for (const config of liquidConfigs) {
      totalCoverage += liquidCoverageByKey[config.coverageKey] || 0;
    }
    if (totalCoverage > 1) {
      return 1;
    }
    if (totalCoverage < 0) {
      return 0;
    }
    return totalCoverage;
  }
  const oceanCoverage = surfaceFractions?.ocean || 0;
  if (oceanCoverage > 1) {
    return 1;
  }
  if (oceanCoverage < 0) {
    return 0;
  }
  return oceanCoverage;
}

function oceanHeatCapacity(surfaceFractions, options) {
  const coverage = Math.max(0, Math.min(1, surfaceFractions?.ocean || 0));
  if (!(coverage > 0)) return 0;

  const zoneArea = Math.max(0, options?.zoneArea ?? 0);
  const liquidWaterTon = Math.max(0, options?.zoneLiquidWater ?? options?.liquidWater ?? 0);
  const fallbackDepth = options?.fallbackOceanDepth ?? DEFAULT_OCEAN_MIX_DEPTH;

  if (zoneArea > 0 && liquidWaterTon > 0) {
    const oceanArea = zoneArea * coverage;
    if (oceanArea > 0) {
      const volume_m3 = (liquidWaterTon * KG_PER_TON) / WATER_DENSITY;
      const depth = volume_m3 / oceanArea;
      if (depth > 0) {
        return WATER_VOLUMETRIC_HEAT_CAPACITY * depth;
      }
      return 0;
    }
  }

  if (liquidWaterTon <= 0) return 0;
  return WATER_VOLUMETRIC_HEAT_CAPACITY * fallbackDepth;
}

function autoSlabHeatCapacity(
  rotationPeriodH,
  surfacePressureBar,
  surfaceFractions,
  g = 9.81,
  kappaSoil = 7e-7,
  rhoCSoil = 1.4e6,
  options = {}
) {
  const f = surfaceFractions || {};
  const fIce = f.ice || 0.0;
  const liquidCoverage = getLiquidCoverageTotal(options, f);
  const fOther = Math.max(0, 1.0 - liquidCoverage - fIce);

  const hSoil = Math.sqrt(kappaSoil * rotationPeriodH * 3600 / Math.PI);
  const CSoil = rhoCSoil * hSoil;
  const COcean = liquidHeatCapacity(f, options);
  const CIce = 1.9e6 * 0.05;

  const cpOverride = options?.airSpecificHeat;
  const cpAir = Number.isFinite(cpOverride) ? cpOverride : 850.0;
  const columnMass = g === 0 ? 0 : (surfacePressureBar * 1e5) / g;

  let fallbackAtmosphere = cpAir * columnMass;
  const lapse = options?.lapseFactor;
  if (Number.isFinite(lapse)) {
    const denominator = 1 + lapse;
    fallbackAtmosphere = denominator === 0 ? 0 : fallbackAtmosphere / denominator;
  }

  const atmCapacity = options?.atmosphereCapacity;
  const CAtm = Number.isFinite(atmCapacity) ? atmCapacity : fallbackAtmosphere;

  return fOther * CSoil + liquidCoverage * COcean + fIce * CIce + CAtm;
}

function effectiveTemp(albedo, flux, options = {}) {
  const adjustment = (options.flatSurface ?? (isRingWorld() || isAldersonDiskWorld())) ? 1 : 4;
  const addedFlux = options.addedFlux || 0;
  const absorbedFlux = Math.max(0, ((1 - albedo) * flux / adjustment) + addedFlux);
  return Math.pow(absorbedFlux / SIGMA, 0.25);
}

function cloudFraction(pBar) {
  const cf = 1.0 - Math.exp(-pBar / 3.0);
  return Math.min(cf, 0.99);
}

// ===== Additive albedo builder ======================================
function albedoAdditive({
  surfaceAlbedo, pressureBar, composition = {}, gSurface = 9.81,
  aerosolsSW = {}, // e.g., { calcite: columnMass_kg_per_m2 }
  contribs: contribsOverride = null
}) {
  const A_surf = surfaceAlbedo;
  const contribs = contribsOverride || calculateCloudAlbedoContributions({
    pressureBar,
    composition,
    gSurface,
    aerosolsSW
  });

  let A_working = A_surf;

  // Sequential layering: each contribution brightens the remaining fraction
  const cloudLayer = Math.max(0, Math.min(1, contribs.cloudTotal));
  const dA_cloud = (1 - A_working) * cloudLayer;
  A_working += dA_cloud;

  const hazeLayer = Math.max(0, Math.min(1, contribs.hazeRaw));
  const dA_ch4 = (1 - A_working) * hazeLayer;
  A_working += dA_ch4;

  const calciteLayer = Math.max(0, Math.min(1, contribs.calciteRaw));
  const dA_calcite = (1 - A_working) * calciteLayer;
  A_working += dA_calcite;

  // Apply soft cap above threshold to create an asymptotic approach to MAX_BOND_ALBEDO
  let A_final = A_working;
  if (A_final > ALBEDO_SOFTCAP_THRESHOLD) {
    const span = Math.max(1e-9, (MAX_BOND_ALBEDO - ALBEDO_SOFTCAP_THRESHOLD));
    const over = (A_final - ALBEDO_SOFTCAP_THRESHOLD) / span;
    // Asymptotic mapping toward the cap with diminishing returns
    const scaled = 1 - Math.exp(-ALBEDO_SOFTCAP_K * Math.max(0, over));
    A_final = ALBEDO_SOFTCAP_THRESHOLD + span * Math.min(1, scaled);
  }
  // Final hard clamp to safe bounds
  A_final = Math.max(0, Math.min(MAX_BOND_ALBEDO, A_final));
  return {
    albedo: A_final,
    components: { A_surf, dA_ch4, dA_calcite, dA_cloud },
    diagnostics: {
      tau_ch4_sw: contribs.tau_ch4_sw,
      tau_calcite_sw: contribs.tau_calcite_sw,
      layerReflectivity: contribs.layerReflectivity
    }
  };
}

// ===== Updated: Calculate actual (Bond) albedo =======================
// Signature unchanged to preserve game-wide calls
function calculateActualAlbedoPhysics(surfaceAlbedo, pressureBar, composition = {}, gSurface, aerosolsSW = {}) {
  const contribs = calculateCloudAlbedoContributions({
    pressureBar,
    composition,
    gSurface,
    aerosolsSW
  });

  // Build albedo via layered scheme (optionally with aerosols like calcite)
  const { albedo: A, diagnostics, components } = albedoAdditive({
    surfaceAlbedo,
    pressureBar,
    composition,
    gSurface,
    aerosolsSW,
    contribs
  });

  // Back-compat diagnostics
  const cfCloud = Number.isFinite(contribs.cfCloud) ? contribs.cfCloud : (cloudPropsOnly(pressureBar, composition).cfCloud || 0);
  const cfHaze = hazeCoverageFromTau(diagnostics.tau_ch4_sw || contribs.tau_ch4_sw || 0);

  const layerReflectivity = Math.max(0, Math.min(1, contribs.layerReflectivity || diagnostics.layerReflectivity || 0));

  return {
    albedo: A,
    cfCloud,
    cfHaze,
    cloudByGas: contribs.cloudByGas,
    layerReflectivity,
    components,
    diagnostics,
    maxCap: MAX_BOND_ALBEDO,
    softCapThreshold: ALBEDO_SOFTCAP_THRESHOLD
  };
}


function surfaceAlbedoMix(rockAlb, fractions, customAlb, breakdown = null) {
  if (!fractions) return rockAlb;
  const albs = { ...DEFAULT_SURFACE_ALBEDO };
  if (customAlb) Object.assign(albs, customAlb);
  const rockFrac = Math.max(1.0 - Object.values(fractions).reduce((a, b) => a + b, 0),0);
  let a = rockFrac * rockAlb;
  if (breakdown) breakdown.ground = { fraction: rockFrac, albedo: rockAlb, contribution: a };
  for (const k in fractions) {
    const albedo = albs[k] === null ? rockAlb : albs[k];
    const contribution = fractions[k] * albedo;
    a += contribution;
    if (breakdown) breakdown[k] = { fraction: fractions[k], albedo, contribution };
  }
  return a;
}

function diurnalAmplitude(albedo, flux, T, heatCap, rotH) {
  if (!(T > 0)) return 0;
  const omega = 2.0 * Math.PI / (Math.abs(rotH) * 3600.0);
  const num = (1 - albedo) * flux / 2.0;
  const den = Math.sqrt(heatCap * omega * 4.0 * SIGMA * Math.pow(T, 3));
  // The linear response is invalid once it would put the night side below
  // absolute zero. Bounding it there also keeps the zero-flux limit continuous.
  return Math.min(num / den, 2 * T);
}

// ───────────────────────────────────────────────────────────
//  Main surface-temperature routine (signature unchanged)
// ───────────────────────────────────────────────────────────
function dayNightTemperaturesModel({
  groundAlbedo,
  flux,
  addedSurfaceFlux = 0,
  rotationPeriodH,
  surfacePressureBar,
  composition = {},
  slabHeatCapacity = null,
  surfaceFractions = null,
  surfaceAlbedos = null,
  flatSurface,
  gSurface = 9.81,
  aerosolsSW = {},
  autoSlabOptions = null,
  greenhouseModel = {},
  resolvedAlbedo = null,
  rawGreenhouse = null
}) {
  if (slabHeatCapacity == null) {
    slabHeatCapacity = autoSlabHeatCapacity(
      rotationPeriodH,
      surfacePressureBar,
      surfaceFractions,
      gSurface,
      undefined,
      undefined,
      autoSlabOptions
    );
  }

  let A = resolvedAlbedo;
  if (A == null) {
    const aSurf = surfaceAlbedoMix(groundAlbedo, surfaceFractions, surfaceAlbedos);
    A = albedoAdditive({
      surfaceAlbedo: aSurf,
      pressureBar: surfacePressureBar,
      composition,
      gSurface,
      aerosolsSW
    }).albedo;
  }

  const T_eff  = effectiveTemp(A, flux, { addedFlux: addedSurfaceFlux, flatSurface });
  const greenhouse = calculateEffectiveGreenhouseOpticalDepth(
    composition,
    surfacePressureBar,
    gSurface,
    T_eff,
    greenhouseModel,
    rawGreenhouse
  );
  const tauGHG = greenhouse.tau;
  const greenhouseFactor = 1 + (0.75 * tauGHG);
  const T_surf = T_eff * Math.pow(greenhouseFactor, 0.25);
  const dT     = diurnalAmplitude(A, flux, T_surf, slabHeatCapacity, rotationPeriodH);

  return {
    day   : T_surf + 0.5 * dT,
    night : T_surf - 0.5 * dT,
    mean  : T_surf,
    albedo: A,
    equilibriumTemperature: T_eff,
    greenhouseFactor,
    greenhouseOpticalDepth: tauGHG
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    calculateAtmosphericPressure,
    calculateEmissivity,
    airDensity,
    calculateDayNightTemperatureVariation,
    calculateGreenhouseTauAttenuation,
    calculateGreenhouseTauCap,
    calculateEffectiveGreenhouseOpticalDepth,
    autoSlabHeatCapacity,
    effectiveTemp,
    opticalDepth,        // IR only
    opticalDepthSW,      // shortwave (new)
    cloudFraction,
    surfaceAlbedoMix,
    diurnalAmplitude,
    dayNightTemperaturesModel,
    calculateActualAlbedoPhysics, // updated
    calculateCloudAlbedoContributions,
    DEFAULT_SURFACE_ALBEDO,
    albedoAdditive,      // exported for testing & future tuning
    cloudPropsOnly       // exported to avoid breaking callers that need cloud stats
  };
}

let DEFAULT_LIFE_DESIGN_REQUIREMENTS;
try {
  DEFAULT_LIFE_DESIGN_REQUIREMENTS = terraformingRequirements.human.lifeDesign;
} catch (error) {
  DEFAULT_LIFE_DESIGN_REQUIREMENTS = require('./terraforming/terraforming-requirements.js').terraformingRequirements.human.lifeDesign;
}
const LIFE_RADIATION_MITIGATION_PER_POINT_MSV_PER_DAY = 0.01;
let lifeRadiationPenaltyFromDose = null;
try {
  ({ radiationPenalty: lifeRadiationPenaltyFromDose } = require('./terraforming/radiation-utils.js'));
} catch (error) {
  try {
    lifeRadiationPenaltyFromDose = radiationPenalty;
  } catch (innerError) {
    lifeRadiationPenaltyFromDose = null;
  }
}
if (!lifeRadiationPenaltyFromDose) {
  lifeRadiationPenaltyFromDose = function fallbackRadiationPenalty(dose_mSvDay) {
    const D0 = 1.07;
    const a = 1.12;
    const D = Math.max(dose_mSvDay, 1e-12);
    return 1 / (1 + Math.pow(D0 / D, a));
  };
}
const BIOSHIPS_FRACTION_PER_POINT_PER_SECOND = 0.0001;
const BIOSHIP_BIOMASS_PER_SPACESHIP = 10000;
const NATURAL_BIOMASS_DECAY_FRACTION_PER_SECOND = 0.005 / 365;

function getLifeText(path, fallback, vars) {
  try {
    return t(path, vars, fallback);
  } catch (error) {
    return fallback;
  }
}

function getTerraformingSafe() {
  try {
    return terraforming;
  } catch (error) {
    return null;
  }
}

function getDefaultTerraformingRequirementIdSafe() {
  try {
    return DEFAULT_TERRAFORMING_REQUIREMENT_ID;
  } catch (error) {
    return 'human';
  }
}

function getTerraformingRequirementSafe(id) {
  try {
    return getTerraformingRequirement(id);
  } catch (error) {
    return null;
  }
}

function getActiveLifeDesignRequirements() {
  const activeTerraforming = getTerraformingSafe();
  if (activeTerraforming?.requirements?.lifeDesign) {
    return activeTerraforming.requirements.lifeDesign;
  }
  const fallback = getTerraformingRequirementSafe(getDefaultTerraformingRequirementIdSafe());
  if (fallback?.lifeDesign) {
    return fallback.lifeDesign;
  }
  return DEFAULT_LIFE_DESIGN_REQUIREMENTS;
}

function getActiveLifeMetabolismProcess() {
  const requirements = getActiveLifeDesignRequirements();
  const metabolism = requirements.metabolism ?? DEFAULT_LIFE_DESIGN_REQUIREMENTS.metabolism;
  const primaryProcessId = metabolism.primaryProcessId ?? DEFAULT_LIFE_DESIGN_REQUIREMENTS.metabolism.primaryProcessId;
  return metabolism.processes[primaryProcessId] ?? DEFAULT_LIFE_DESIGN_REQUIREMENTS.metabolism.processes.photosynthesis;
}

const METABOLISM_EQUATION_SPECIES = {
  carbonDioxide: { key: 'co2', label: 'CO₂ (g)' },
  oxygen: { key: 'o2', label: 'O₂ (g)' },
  hydrogen: { key: 'h2', label: 'H₂ (g)' },
  atmosphericAmmonia: { key: 'nh3', label: 'NH₃ (g)' },
  inertGas: { key: 'n2', label: 'N₂ (g)' },
  atmosphericMethane: { key: 'ch4', label: 'CH₄ (g)' },
  atmosphericWater: { key: 'h2o_atm', label: 'H₂O (g)' },
  vanadiumAerosol: { key: 'v_aerosol', label: 'V aerosol' },
  liquidWater: { key: 'h2o_liq', label: 'H₂O (l)' },
  liquidCO2: { key: 'co2_liq', label: 'CO₂ (l)' },
  radioactiveWaste: { key: 'radioactive_waste', label: getLifeText('ui.life.metabolismEquation.radioactiveWaste', 'Radioactive Waste') },
  rocks: { key: 'rocks', label: getLifeText('ui.life.metabolismEquation.rocks', 'Rocks') },
  biomass: { key: 'biomass', label: getLifeText('ui.life.metabolismEquation.biomass', 'Biomass') },
  metal: { key: 'metal', label: getLifeText('ui.life.metabolismEquation.metal', 'Metal') },
  silicon: { key: 'silica', label: getLifeText('ui.life.metabolismEquation.silica', 'Silica') },
  energy: { key: 'energy', label: getLifeText('ui.life.metabolismEquation.energy', 'Energy') },
};

function formatMetabolismCoefficient(value) {
  const absValue = Math.abs(value);
  const rounded = absValue > 0 && absValue < 0.01
    ? absValue.toFixed(4)
    : absValue.toFixed(2);
  return rounded.endsWith('.00') ? rounded.slice(0, -3) : rounded;
}

function formatMetabolismTerm(value, label, options) {
  if (!options.includeCoefficients) return label;
  const coefficient = formatMetabolismCoefficient(value);
  if (coefficient === '1') return label;
  return `${coefficient} ${label}`;
}

function summarizeMetabolismGrowthMap(process) {
  const growth = process?.growth ?? null;
  const surface = growth?.perBiomass?.surface ?? {};
  const globalSurface = growth?.perBiomass?.globalSurface ?? {};
  const atmospheric = growth?.perBiomass?.atmospheric ?? {};
  const colony = growth?.perBiomass?.colony ?? {};
  const normalized = {};

  [surface, globalSurface, atmospheric, colony].forEach((resourceMap) => {
    Object.entries(resourceMap).forEach(([resourceKey, value]) => {
      const mapping = METABOLISM_EQUATION_SPECIES[resourceKey];
      const key = mapping?.key ?? resourceKey;
      normalized[key] = (normalized[key] ?? 0) + value;
    });
  });

  return normalized;
}

function formatMetabolismGrowthEquation(process, options = {}) {
  const mergedOptions = {
    includeCoefficients: false,
    includeBiomass: true,
    includeLight: true,
    ...options,
  };

  const normalized = summarizeMetabolismGrowthMap(process);
  if (!mergedOptions.includeBiomass) delete normalized.biomass;

  const left = [];
  const right = [];

  const order = ['co2', 'co2_liq', 'h2', 'nh3', 'h2o_liq', 'h2o_atm', 'ch4', 'n2', 'o2', 'radioactive_waste', 'rocks', 'metal', 'silica', 'energy', 'v_aerosol', 'biomass'];
  const entries = order
    .filter(key => normalized[key])
    .map(key => [key, normalized[key]]);

  entries.forEach(([key, value]) => {
    const label =
      Object.values(METABOLISM_EQUATION_SPECIES).find(species => species.key === key)?.label ?? key;
    const term = formatMetabolismTerm(value, label, mergedOptions);
    if (value < 0) left.push(term);
    if (value > 0) right.push(term);
  });

  const usesLuminosity = !!process?.growth?.usesLuminosity;
  if (mergedOptions.includeLight && usesLuminosity) left.push(getLifeText('ui.life.metabolismEquation.light', 'Light'));

  const leftSide = left.length ? left.join(' + ') : '—';
  const rightSide = right.length ? right.join(' + ') : '—';
  return `${leftSide} → ${rightSide}`;
}

function calculateGrowthTemperatureTolerance(points) {
  const requirements = getActiveLifeDesignRequirements();
  return requirements.growthTemperatureToleranceBaseC + points * requirements.growthTemperatureTolerancePerPointC;
}

function getInnateRadiationTolerancePoints() {
  const requirements = getActiveLifeDesignRequirements();
  return Math.max(0, requirements.innateRadiationTolerancePoints || 0);
}

const lifeDesignerConfig = {
  maxPoints : 0,
  attributeMaxBonuses: {},
  quantumBiology: false
}

function getAttributeMaxUpgrades(attributeName) {
  const requirements = getActiveLifeDesignRequirements();
  const baseMax = requirements.attributeMaxUpgrades?.[attributeName]
    ?? DEFAULT_LIFE_DESIGN_REQUIREMENTS.attributeMaxUpgrades[attributeName];
  if (baseMax <= 0) {
    return 0;
  }
  const bonus = lifeDesignerConfig.attributeMaxBonuses[attributeName] || 0;
  return baseMax + bonus;
}

function isQuantumBiologyUnlocked() {
  return lifeDesignerConfig.quantumBiology;
}

function calculateQuantumLifeAttributeValue(value, maxUpgrades) {
  const raw = Number(value) || 0;
  const max = Number(maxUpgrades) || 0;
  if (max <= 0) {
    return raw;
  }
  const sign = raw < 0 ? -1 : 1;
  const magnitude = Math.abs(raw);
  if (magnitude <= max) {
    return raw;
  }
  if (!isQuantumBiologyUnlocked()) {
    return sign * max;
  }
  return sign * max * (2 - max / magnitude);
}

function calculateRawLifeAttributeValueForEffectiveValue(effectiveValue, maxUpgrades) {
  const effective = Math.max(0, Number(effectiveValue) || 0);
  const max = Number(maxUpgrades) || 0;
  if (max <= 0 || effective <= max) {
    return effective;
  }
  if (effective >= max * 2) {
    return Infinity;
  }
  return (max * max) / (2 * max - effective);
}

if (typeof module !== 'undefined' && module.exports) {
  ({ getEcumenopolisLandFraction, getLifeLandMultiplier } = require('./advanced-research/ecumenopolis.js'));
}

class LifeAttribute {
  constructor(name, value, displayName, description, maxUpgrades) {
    this.name = name;
    this.displayName = displayName;
    this.value = value;
    this.description = description;
    this.maxUpgrades = maxUpgrades;
  }

  getEffectiveValue() {
    return calculateQuantumLifeAttributeValue(this.value, this.maxUpgrades);
  }

  getMaximumSpendValue() {
    if (this.name !== 'minTemperatureTolerance') {
      return isQuantumBiologyUnlocked() ? Infinity : this.maxUpgrades;
    }
    const requirements = getActiveLifeDesignRequirements();
    const survivalTemperatureRangeK = requirements.survivalTemperatureRangeK
      ?? DEFAULT_LIFE_DESIGN_REQUIREMENTS.survivalTemperatureRangeK;
    const zeroKelvinLimit = calculateRawLifeAttributeValueForEffectiveValue(
      survivalTemperatureRangeK.min,
      this.maxUpgrades
    );
    return isQuantumBiologyUnlocked()
      ? zeroKelvinLimit
      : Math.min(this.maxUpgrades, zeroKelvinLimit);
  }

  getNumericResult() {
    const requirements = getActiveLifeDesignRequirements();
    const survivalTemperatureRangeK = requirements.survivalTemperatureRangeK
      ?? DEFAULT_LIFE_DESIGN_REQUIREMENTS.survivalTemperatureRangeK;
    const effectiveValue = this.getEffectiveValue();
    switch (this.name) {
      case 'minTemperatureTolerance':
        return survivalTemperatureRangeK.min - effectiveValue;
      case 'maxTemperatureTolerance':
        return survivalTemperatureRangeK.max + effectiveValue;
      case 'optimalGrowthTemperature':
        return requirements.optimalGrowthTemperatureBaseK + effectiveValue;
      case 'growthTemperatureTolerance':
        return calculateGrowthTemperatureTolerance(effectiveValue);
      case 'photosynthesisEfficiency':
        return requirements.photosynthesisRatePerPoint * effectiveValue;
      case 'radiationTolerance': {
        const points = getInnateRadiationTolerancePoints() + effectiveValue;
        return points * points * LIFE_RADIATION_MITIGATION_PER_POINT_MSV_PER_DAY;
      }
      case 'invasiveness':
        return effectiveValue;
      case 'spaceEfficiency':
        return requirements.baseMaxBiomassDensityTPerM2 * (1 + effectiveValue);
      case 'geologicalBurial':
        return effectiveValue * 0.0001;
      case 'bioworkforce':
        return effectiveValue * (requirements.bioworkersPerBiomassPerPoint
          ?? DEFAULT_LIFE_DESIGN_REQUIREMENTS.bioworkersPerBiomassPerPoint
          ?? 0.00001);
      case 'bioships':
        return effectiveValue * BIOSHIPS_FRACTION_PER_POINT_PER_SECOND * 100;
      default:
        return null;
    }
  }

  getConvertedValue() {
    const result = this.getNumericResult();
    switch (this.name) {
      case 'minTemperatureTolerance':
      case 'maxTemperatureTolerance':
      case 'optimalGrowthTemperature':
        return result.toFixed(2) + 'K';
      case 'growthTemperatureTolerance':
        return result.toFixed(2);
      case 'photosynthesisEfficiency':
        return result.toFixed(5);
      case 'radiationTolerance':
        return formatNumber(result, false, 2) + ' mSv/day mitigated';
      case 'spaceEfficiency':
        return formatNumber(result, false, 1) + ' tons/m²';
      case 'geologicalBurial':
        return result.toFixed(4);
      case 'bioworkforce':
        return getLifeText(
          'ui.life.attributes.bioworkforce.convertedValue',
          '{value} workers per ton biomass',
          { value: result.toFixed(5) }
        );
      case 'bioships':
        return getLifeText(
          'ui.lifeDesigner.attributes.bioships.convertedValue',
          '{percent}% biomass/s to spaceships',
          { percent: formatNumber(result, false, 2) }
        );
      default:
        return result;
    }
  }
}

class LifeDesign {
  constructor(
    minTemperatureTolerance,
    maxTemperatureTolerance,
    photosynthesisEfficiency,
    radiationTolerance,
    invasiveness,
    spaceEfficiency, // Added new attribute
    geologicalBurial, // Added Geological Burial
    growthTemperatureTolerance = 0,
    bioworkforce = 0,
    bioships = 0
  ) {
    this.minTemperatureTolerance = new LifeAttribute('minTemperatureTolerance', minTemperatureTolerance, getLifeText('ui.life.attributes.minTemperatureTolerance.name', 'Minimum Temperature Tolerance'), getLifeText('ui.life.attributes.minTemperatureTolerance.description', 'Lowest survivable temperature (day or night).'), getAttributeMaxUpgrades('minTemperatureTolerance'));
    this.maxTemperatureTolerance = new LifeAttribute('maxTemperatureTolerance', maxTemperatureTolerance, getLifeText('ui.life.attributes.maxTemperatureTolerance.name', 'Maximum Temperature Tolerance'), getLifeText('ui.life.attributes.maxTemperatureTolerance.description', 'Highest survivable temperature (day or night).'), getAttributeMaxUpgrades('maxTemperatureTolerance'));
    this.optimalGrowthTemperature = new LifeAttribute(
      'optimalGrowthTemperature',
      0,
      getLifeText('ui.life.attributes.optimalGrowthTemperature.name', 'Optimal Growth Temperature'),
      getLifeText('ui.life.attributes.optimalGrowthTemperature.description', 'Daytime temperature for peak growth. Costs 1 point per degree from the base temperature.'),
      getAttributeMaxUpgrades('optimalGrowthTemperature')
    );
    this.growthTemperatureTolerance = new LifeAttribute('growthTemperatureTolerance', growthTemperatureTolerance, getLifeText('ui.life.attributes.growthTemperatureTolerance.name', 'Growth Temperature Tolerance'), getLifeText('ui.life.attributes.growthTemperatureTolerance.description', 'Controls how quickly growth falls off from the optimal temperature.'), getAttributeMaxUpgrades('growthTemperatureTolerance'));
    this.photosynthesisEfficiency = new LifeAttribute('photosynthesisEfficiency', photosynthesisEfficiency, getLifeText('ui.life.attributes.photosynthesisEfficiency.name', 'Photosynthesis Efficiency'), getLifeText('ui.life.attributes.photosynthesisEfficiency.description', 'Efficiency of converting light to energy; affects growth rate.'), getAttributeMaxUpgrades('photosynthesisEfficiency'));
    this.radiationTolerance = new LifeAttribute('radiationTolerance', radiationTolerance, getLifeText('ui.life.attributes.radiationTolerance.name', 'Radiation Tolerance'), getLifeText('ui.life.attributes.radiationTolerance.description', 'Mitigates radiation quadratically: points² × 0.01 mSv/day.'), getAttributeMaxUpgrades('radiationTolerance'));
    this.invasiveness = new LifeAttribute('invasiveness', invasiveness, getLifeText('ui.life.attributes.invasiveness.name', 'Invasiveness'), getLifeText('ui.life.attributes.invasiveness.description', 'Speed of spreading/replacing existing life; reduces deployment time.'), getAttributeMaxUpgrades('invasiveness'));
    this.spaceEfficiency = new LifeAttribute('spaceEfficiency', spaceEfficiency, getLifeText('ui.life.attributes.spaceEfficiency.name', 'Space Efficiency'), getLifeText('ui.life.attributes.spaceEfficiency.description', 'Increases maximum biomass density per unit area.'), getAttributeMaxUpgrades('spaceEfficiency'));
    this.geologicalBurial = new LifeAttribute('geologicalBurial', geologicalBurial, getLifeText('ui.life.attributes.geologicalBurial.name', 'Geological Burial'), getLifeText('ui.life.attributes.geologicalBurial.description', 'Removes existing biomass into inert storage.'), getAttributeMaxUpgrades('geologicalBurial'));
    this.bioworkforce = new LifeAttribute('bioworkforce', bioworkforce, getLifeText('ui.life.attributes.bioworkforce.name', 'Bioworkforce'), getLifeText('ui.life.attributes.bioworkforce.description', 'Allocates a fraction of global biomass to work for you.'), getAttributeMaxUpgrades('bioworkforce'));
    this.bioships = new LifeAttribute(
      'bioships',
      bioships,
      getLifeText('ui.lifeDesigner.attributes.bioships.name', 'Bioships'),
      getLifeText('ui.lifeDesigner.attributes.bioships.description', 'Converts a fraction of global biomass into living spaceships.'),
      getAttributeMaxUpgrades('bioships')
    );
    this.normalizeAttributeValues();
  }

  normalizeAttributeValues() {
    for (const key in this) {
      const attribute = this[key];
      if (!(attribute instanceof LifeAttribute)) {
        continue;
      }
      const rawValue = Number(attribute.value) || 0;
      if (attribute.maxUpgrades <= 0) {
        attribute.value = 0;
      } else if (attribute.name === 'optimalGrowthTemperature') {
        attribute.value = Math.sign(rawValue) * Math.floor(Math.abs(rawValue));
      } else {
        attribute.value = Math.max(0, Math.floor(rawValue));
      }
    }
  }

  getDesignCost() {
    return Object.values(this).reduce((sum, attribute) => {
      if (attribute instanceof LifeAttribute) {
        if (attribute.name === 'optimalGrowthTemperature') {
          return sum + Math.abs(attribute.value);
        }
        return sum + attribute.value;
      }
      return sum;
    }, 0);
  }

  // getMoistureType() method removed.

  getBaseGrowthRate() {
    return this.photosynthesisEfficiency.getConvertedValue();
  }

  getGrowthTemperatureToleranceWidth() {
    return calculateGrowthTemperatureTolerance(this.growthTemperatureTolerance.getEffectiveValue());
  }

  getRadiationMitigationDose() {
    const points = getInnateRadiationTolerancePoints()
      + Math.max(0, this.radiationTolerance.getEffectiveValue() || 0);
    return points * points * LIFE_RADIATION_MITIGATION_PER_POINT_MSV_PER_DAY;
  }

  getEffectiveRadiationDose() {
    if (terraforming.getMagnetosphereStatus()) {
      return 0;
    }
    const surfaceDose = Number.isFinite(terraforming.surfaceRadiation) ? terraforming.surfaceRadiation : 0;
    const mitigationDose = this.getRadiationMitigationDose();
    return Math.max(0, surfaceDose - mitigationDose);
  }

  getMaxBiomassDensity() {
    if (terraforming.biomassDisabled) return 0;
    const requirements = getActiveLifeDesignRequirements();
    const baseDensity = requirements.baseMaxBiomassDensityTPerM2 || 0;
    if (requirements.attributeMaxUpgrades.spaceEfficiency <= 0) {
      return baseDensity;
    }
    return baseDensity * (1 + this.spaceEfficiency.getEffectiveValue());
  }

  getRadiationGrowthPenalty() {
    if (terraforming.getMagnetosphereStatus()) {
      return 0;
    }
    const effectiveDose = this.getEffectiveRadiationDose();
    if (effectiveDose <= 0) {
      return 0;
    }
    // Convert 0..1 inhibition into 0..2 so severe radiation can push net growth negative.
    return lifeRadiationPenaltyFromDose(effectiveDose) * 2;
  }

  // Method to copy attributes from another LifeDesign
  copyFrom(otherDesign) {
    for (const key in otherDesign) {
      if (otherDesign[key] instanceof LifeAttribute) {
        this[key] = new LifeAttribute(
          otherDesign[key].name,
          otherDesign[key].value,
          otherDesign[key].displayName,
          otherDesign[key].description,
          otherDesign[key].maxUpgrades
        );
      }
    }
    this.normalizeAttributeValues();
  }

  save() {
    const data = {
      minTemperatureTolerance: this.minTemperatureTolerance.value,
      maxTemperatureTolerance: this.maxTemperatureTolerance.value,
      optimalGrowthTemperature: this.optimalGrowthTemperature.value,
      growthTemperatureTolerance: this.growthTemperatureTolerance.value,
      photosynthesisEfficiency: this.photosynthesisEfficiency.value,
      radiationTolerance: this.radiationTolerance.value,
      invasiveness: this.invasiveness.value,
      spaceEfficiency: this.spaceEfficiency.value, // Added for saving
      geologicalBurial: this.geologicalBurial.value, // Added Geological Burial
      bioworkforce: this.bioworkforce.value,
      bioships: this.bioships.value
    };
    return data;
  }

  static load(data) {
    const design = new LifeDesign(
      data.minTemperatureTolerance,
      data.maxTemperatureTolerance,
      data.photosynthesisEfficiency,
      data.radiationTolerance,
      data.invasiveness,
      data.spaceEfficiency ?? 0, // Added for loading, default to 0 if missing in save
      data.geologicalBurial ?? 0, // Added Geological Burial, default 0
      data.growthTemperatureTolerance ?? 0,
      data.bioworkforce ?? 0,
      data.bioships ?? 0
    );

    design.optimalGrowthTemperature.value = data.optimalGrowthTemperature ?? 0;
    design.normalizeAttributeValues();
    return design;
  }

  // Checks survival temperature for a specific zone and returns details
  temperatureSurvivalCheckZone(zoneName) {
      const ranges = this.getTemperatureRanges().survival;
      const zoneData = terraforming.temperature.zones[zoneName];
      let reason = null;

      const unit = typeof getTemperatureUnit === 'function' ? getTemperatureUnit() : 'K';
      const fmt = v => formatNumber(
        typeof toDisplayTemperature === 'function' ? toDisplayTemperature(v) : v,
        false,
        1
      );

      if (zoneData.day < ranges.min - 0.5) reason = getLifeText('ui.life.checks.dayTooCold', 'Day too cold ({value}{unit} < {limit}{unit})', { value: fmt(zoneData.day), limit: fmt(ranges.min - 0.5), unit });
      else if (zoneData.day > ranges.max + 0.5) reason = getLifeText('ui.life.checks.dayTooHot', 'Day too hot ({value}{unit} > {limit}{unit})', { value: fmt(zoneData.day), limit: fmt(ranges.max + 0.5), unit });
      else if (zoneData.night < ranges.min - 0.5) reason = getLifeText('ui.life.checks.nightTooCold', 'Night too cold ({value}{unit} < {limit}{unit})', { value: fmt(zoneData.night), limit: fmt(ranges.min - 0.5), unit });
      else if (zoneData.night > ranges.max + 0.5) reason = getLifeText('ui.life.checks.nightTooHot', 'Night too hot ({value}{unit} > {limit}{unit})', { value: fmt(zoneData.night), limit: fmt(ranges.max + 0.5), unit });

      if (reason) {
          return { pass: false, reason };
      }

      const dayPen = this.temperaturePenalty(zoneData.day, ranges);
      const nightPen = this.temperaturePenalty(zoneData.night, ranges);
      const penalty = Math.max(dayPen, nightPen);
      if (penalty > 0) {
          const growthPercent = Math.round((1 - penalty) * 100);
          return { pass: true, warning: true, reason: getLifeText('ui.life.checks.growthScaled', 'Growth scaled to {percent}%', { percent: growthPercent }) };
      }
      return { pass: true, warning: false, reason: null };
  }
 
  // Checks only daytime survival temperature for a specific zone
  daytimeTemperatureSurvivalCheckZone(zoneName) {
      const ranges = this.getTemperatureRanges().survival;
      const temp = terraforming.temperature.zones[zoneName].day;
      const unit = typeof getTemperatureUnit === 'function' ? getTemperatureUnit() : 'K';
      const fmt = v => formatNumber(
        typeof toDisplayTemperature === 'function' ? toDisplayTemperature(v) : v,
        false,
        1
      );

      const penalty = this.temperaturePenalty(temp, ranges);
      if (penalty === 1) {
          const limit = temp < ranges.min ? ranges.min - 0.5 : ranges.max + 0.5;
          const comparison = temp < ranges.min ? '<' : '>';
          const key = temp < ranges.min ? 'dayTooCold' : 'dayTooHot';
          const fallback = temp < ranges.min ? 'Day too cold ({value}{unit} < {limit}{unit})' : 'Day too hot ({value}{unit} > {limit}{unit})';
          return { pass: false, reason: getLifeText(`ui.life.checks.${key}`, fallback, { value: fmt(temp), limit: fmt(limit), unit, comparison }) };
      }
      if (penalty > 0) {
          return { pass: true, warning: true, reason: getLifeText('ui.life.checks.growthScaled', 'Growth scaled to {percent}%', { percent: Math.round((1 - penalty) * 100) }) };
      }
      return { pass: true, warning: false, reason: null };
  }
 
  // Checks only nighttime survival temperature for a specific zone
  nighttimeTemperatureSurvivalCheckZone(zoneName) {
      const ranges = this.getTemperatureRanges().survival;
      const temp = terraforming.temperature.zones[zoneName].night;
      const unit = typeof getTemperatureUnit === 'function' ? getTemperatureUnit() : 'K';
      const fmt = v => formatNumber(
        typeof toDisplayTemperature === 'function' ? toDisplayTemperature(v) : v,
        false,
        1
      );

      const penalty = this.temperaturePenalty(temp, ranges);
      if (penalty === 1) {
          const limit = temp < ranges.min ? ranges.min - 0.5 : ranges.max + 0.5;
          const comparison = temp < ranges.min ? '<' : '>';
          const key = temp < ranges.min ? 'nightTooCold' : 'nightTooHot';
          const fallback = temp < ranges.min ? 'Night too cold ({value}{unit} < {limit}{unit})' : 'Night too hot ({value}{unit} > {limit}{unit})';
          return { pass: false, reason: getLifeText(`ui.life.checks.${key}`, fallback, { value: fmt(temp), limit: fmt(limit), unit, comparison }) };
      }
      if (penalty > 0) {
          return { pass: true, warning: true, reason: getLifeText('ui.life.checks.growthScaled', 'Growth scaled to {percent}%', { percent: Math.round((1 - penalty) * 100) }) };
      }
      return { pass: true, warning: false, reason: null };
  }
 
   // Returns an object indicating survival status for all zones
  temperatureSurvivalCheck() {
      const results = {};
      let globalPass = false;
      let anySafe = false;
      let anyWarning = false;
      const zones = getZones();
      for (const zoneName of zones) {
          const res = this.temperatureSurvivalCheckZone(zoneName);
          results[zoneName] = res;
          if (res.pass) {
              globalPass = true;
              if (res.warning) anyWarning = true; else anySafe = true;
          }
      }
      const globalWarning = !anySafe && anyWarning;
      results.global = {
          pass: globalPass,
          warning: globalWarning,
          reason: globalPass
            ? (globalWarning ? getLifeText('ui.life.checks.growthReducedAllZones', 'Growth reduced in all zones') : null)
            : getLifeText('ui.life.checks.failsAllZones', 'Fails in all zones')
      };
      return results;
  }

  // Computes temperature penalty for interpolation around survival limits
  temperaturePenalty(temp, ranges) {
      if (temp < ranges.min - 0.5 || temp > ranges.max + 0.5) return 1;
      if (temp < ranges.min + 0.5) return 1 - (temp - (ranges.min - 0.5));
      if (temp > ranges.max - 0.5) return 1 - ((ranges.max + 0.5) - temp);
      return 0;
  }

  // Returns a penalty fraction [0,1] based on how close zone temps are to survival range
  temperatureSurvivalPenalty(zoneName) {
      const ranges = this.getTemperatureRanges().survival;
      const zoneData = terraforming.temperature.zones[zoneName];
      const dayPen = this.temperaturePenalty(zoneData.day, ranges);
      const nightPen = this.temperaturePenalty(zoneData.night, ranges);
      return Math.max(dayPen, nightPen);
  }

  getTemperatureSurvivalExcessK(zoneName) {
      const ranges = this.getTemperatureRanges().survival;
      const zoneData = terraforming.temperature.zones[zoneName];
      const lowerLimit = ranges.min - 0.5;
      const upperLimit = ranges.max + 0.5;
      const dayExcess = zoneData.day < lowerLimit
        ? lowerLimit - zoneData.day
        : (zoneData.day > upperLimit ? zoneData.day - upperLimit : 0);
      const nightExcess = zoneData.night < lowerLimit
        ? lowerLimit - zoneData.night
        : (zoneData.night > upperLimit ? zoneData.night - upperLimit : 0);
      return Math.max(dayExcess, nightExcess);
  }

    // Checks radiation tolerance against magnetosphere status
    radiationCheck() {
        const hasShield = terraforming.getMagnetosphereStatus();
        const baseDose = Number.isFinite(terraforming.surfaceRadiation) ? terraforming.surfaceRadiation : 0;
        const mitigationDose = this.getRadiationMitigationDose();
        const effectiveDose = hasShield ? 0 : Math.max(0, baseDose - mitigationDose);
        let finalPenalty = hasShield ? 0 : this.getRadiationGrowthPenalty();
        if (finalPenalty < 0.0001) {
            finalPenalty = 0;
        }

        const pass = finalPenalty === 0;
        const reason = hasShield
          ? getLifeText('ui.life.checks.magnetosphereActive', 'Magnetosphere active')
          : (pass
            ? getLifeText('ui.life.checks.doseFullyMitigated', 'Dose fully mitigated ({baseDose} - {mitigationDose} mSv/day)', { baseDose: formatNumber(baseDose, false, 2), mitigationDose: formatNumber(mitigationDose, false, 2) })
            : getLifeText('ui.life.checks.effectiveDose', 'Effective dose: {dose} mSv/day', { dose: formatNumber(effectiveDose, false, 2) }));
        const reductionPercent = finalPenalty * 100;
        return {
          pass,
          reason,
          reduction: reductionPercent,
          baseDose,
          mitigationDose,
          effectiveDose,
          hasShield
        };
    }

  // Checks if the lifeform can survive in at least one zone based on temperature
  // TODO: Incorporate global radiation checks?
  canSurviveAnywhere() {
      const tempResults = this.temperatureSurvivalCheck();
      // Check if any zone passed the temperature check
      return tempResults.global.pass;
  }

  canSurviveInAllZones() {
      const tempResults = this.temperatureSurvivalCheck();
      const zones = getZones();
      return zones.every(zoneName => tempResults[zoneName]?.pass);
  }

  getPrimarySurvivalFailureReason() {
      const tempResults = this.temperatureSurvivalCheck();
      if (tempResults.global.pass) {
          return null;
      }

      const ranges = this.getTemperatureRanges().survival;
      const lower = ranges.min - 0.5;
      const upper = ranges.max + 0.5;
      const distanceToRange = (temp) => {
          if (temp < lower) return lower - temp;
          if (temp > upper) return temp - upper;
          return 0;
      };

      let closestZone = null;
      let closestDistance = Infinity;

      const zones = getZones();
      zones.forEach(zoneName => {
          if (!tempResults[zoneName] || tempResults[zoneName].pass) {
              return;
          }
          const temps = terraforming.temperature.zones[zoneName];
          const dayDistance = distanceToRange(temps.day);
          const nightDistance = distanceToRange(temps.night);
          const zoneDistance = Math.max(dayDistance, nightDistance);
          if (zoneDistance < closestDistance) {
              closestDistance = zoneDistance;
              closestZone = zoneName;
          }
      });

      if (closestZone) {
          const fallbackZoneLabel = `${closestZone[0].toUpperCase()}${closestZone.slice(1)}`;
          const zoneLabel = getLifeText(`ui.terraforming.summaryUi.zones.${closestZone}`, fallbackZoneLabel);
          const reason = tempResults[closestZone].reason || getLifeText('ui.life.checks.unknownZoneFailure', 'Unsure why this zone fails');
          return getLifeText('ui.life.checks.zoneFailure', '{zone}: {reason}', { zone: zoneLabel, reason });
      }

      return tempResults.global.reason || getLifeText('ui.life.cannotSurviveAnywhere', 'Life cannot survive anywhere');
  }

  // Returns an array of zone names where the lifeform can actively grow (meets temp & moisture reqs)
  getGrowableZones() {
      const survivalTempResults = this.temperatureSurvivalCheck();
      const growableZones = [];

      const zones = getZones();
      for (const zoneName of zones) {
          if (survivalTempResults[zoneName]?.pass && this.moistureCheckZone(zoneName).pass) {
              growableZones.push(zoneName);
          }
      }
      return growableZones;
  } // Correct closing brace for the getGrowableZones method

  // Checks if sufficient moisture (liquid only) is available for growth in a specific zone.
  moistureCheckZone(zoneName) {
      if (!terraforming || !terraforming.zonalSurface) {
          console.error("Terraforming or resource data not available for moisture check in zone:", zoneName);
          return { pass: false, reason: getLifeText('ui.life.checks.dataUnavailable', 'Data unavailable') };
      }
      const requirements = getActiveLifeDesignRequirements();
      if (requirements.requiresLiquidWaterForGrowth === false) {
          return { pass: true, reason: null };
      }

      const liquidWater = terraforming.zonalSurface.liquidWater[zoneName] || 0;
      if (liquidWater > 1e-9) {
          return { pass: true, reason: null };
      }
      const ice = terraforming.zonalSurface.ice[zoneName] || 0;
      if (lifeDesigner.isBooleanFlagSet('solidBiochemistry') && ice > 1e-9) {
          return { pass: true, reason: null };
      }

      return { pass: false, reason: getLifeText('ui.life.checks.needLiquidWater', 'Need liquid water') };
  }

  // Returns an object indicating moisture status for all zones
  moistureCheckAllZones() {
      const results = {};
      // Global pass requires ANY zone to pass
      let globalPass = false;
      const zones = getZones();
      for (const zoneName of zones) {
          results[zoneName] = this.moistureCheckZone(zoneName);
          if (results[zoneName].pass) globalPass = true; // If any zone passes, global passes
      }
      results.global = { pass: globalPass, reason: globalPass ? null : getLifeText('ui.life.checks.failsAllZones', 'Fails in all zones') };
      return results;
  }

  // Calculates growth temperature multiplier for a specific zone
  temperatureGrowthMultiplierZone(zoneName) {
      const zoneData = terraforming.temperature.zones[zoneName];
      const requirements = getActiveLifeDesignRequirements();
      const optimal = requirements.optimalGrowthTemperatureBaseK + this.optimalGrowthTemperature.getEffectiveValue();
      const tolerance = this.getGrowthTemperatureToleranceWidth();
      const diff = zoneData.day - optimal;
      const growth = tolerance <= 0 ? Number(diff === 0) : Math.exp(-(diff * diff) / (2 * tolerance * tolerance));
      if (!requirements.requiresPartialMelt) return growth;

      // Crystal–melt contact peaks at equal shares and vanishes in either pure phase.
      const melt = getSilicateMeltFraction(zoneData.value);
      return growth * 4 * melt * (1 - melt);
  }

  // Returns an object with temperature growth multiplier for all zones
  temperatureGrowthCheck() {
      const results = {};
      let globalMultiplier = 0;
      const zones = getZones();
      for (const zoneName of zones) {
          const mult = this.temperatureGrowthMultiplierZone(zoneName);
          results[zoneName] = { pass: true, reason: null, multiplier: mult };
          if (mult > globalMultiplier) globalMultiplier = mult;
      }
      results.global = { pass: true, reason: null, multiplier: globalMultiplier };
      return results;
  }

  getTemperatureRanges() {
    const requirements = getActiveLifeDesignRequirements();
    const survivalTemperatureRangeK = requirements.survivalTemperatureRangeK
      ?? DEFAULT_LIFE_DESIGN_REQUIREMENTS.survivalTemperatureRangeK;
    const survivalRange = {
      min: survivalTemperatureRangeK.min - this.minTemperatureTolerance.getEffectiveValue(),
      max: survivalTemperatureRangeK.max + this.maxTemperatureTolerance.getEffectiveValue()
    };
  
    return {
      survival: survivalRange
    };
  }
}

class LifeDesigner extends EffectableEntity {
  constructor() {
    super({ description: getLifeText('ui.life.designer.title', 'Life Designer') });
    this.baseApplyDuration = 30000;
    this.currentDesign = new LifeDesign(0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
    this.tentativeDesign = null;

    this.baseMaxPoints = lifeDesignerConfig.maxPoints;
    this.designPointBonus = 0;
    this.pointShopMultiplier = 1;
    this.biodomePointMultiplier = 1;
    this.attributeMaxBonuses = {};

    this.isActive = false;
    this.remainingTime = this.getTentativeDuration();
    this.totalTime = this.getTentativeDuration();
    this.elapsedTime = 0;

    this.basePointCost = 100;
    this.pointCostMultiplier = 2;
    this.advancedResearchBaseCost = 1;
    this.advancedResearchLegacyBaseCost = 100000;
    this.saveVersion = 2;
    this.biomassColor = DEFAULT_BIOMASS_COLOR;
    setActiveBiomassColor(DEFAULT_BIOMASS_COLOR);

    this.purchaseCounts = this.createEmptyPurchaseCounts();

    this.biodomePoints = 0;
    this.biodomePointRate = 0;

    this.enabled = false;
  }

  setBiomassColor(color) {
    this.biomassColor = normalizeBiomassColor(color);
    setActiveBiomassColor(this.biomassColor);
  }

  getBiomassAlbedo() {
    return getBiomassAlbedoFromColor(this.biomassColor);
  }

  getBiomassGrowthMultiplier() {
    return getBiomassGrowthMultiplierFromAlbedo(this.getBiomassAlbedo());
  }

  createEmptyPurchaseCounts() {
    return {
      research: 0,
      funding: 0,
      androids: 0,
      components: 0,
      electronics: 0,
      advancedResearch: 0
    };
  }

  replaceEffect(effect) {
    const existingEffectIndex = this.activeEffects.findIndex(
      (activeEffect) => activeEffect.effectId === effect.effectId
    );
    if (existingEffectIndex !== -1) {
      this.activeEffects[existingEffectIndex] = effect;
      this.applyActiveEffects(false);
    } else {
      super.replaceEffect(effect);
    }
  }

  enable(){
    this.enabled = true;
  }

  applyActiveEffects(firstTime = true){
    this.designPointBonus = 0;
    this.pointShopMultiplier = 1;
    this.biodomePointMultiplier = 1;
    this.attributeMaxBonuses = {};
    lifeDesignerConfig.attributeMaxBonuses = this.attributeMaxBonuses;
    super.applyActiveEffects(firstTime);
    this.refreshAttributeMaxUpgrades();
  }

  applyLifeDesignPointBonus(effect){
    this.designPointBonus += effect.value;
  }

  applyLifeDesignPointShopMultiplier(effect) {
    this.pointShopMultiplier *= 1 + effect.value;
  }

  applyLifeDesignPointBiodomeMultiplier(effect) {
    this.biodomePointMultiplier *= 1 + effect.value;
  }

  applyLifeDesignAttributeMaxBonus(effect) {
    const bonuses = effect.bonuses || {};
    for (const key in bonuses) {
      this.attributeMaxBonuses[key] = (this.attributeMaxBonuses[key] || 0) + bonuses[key];
    }
    lifeDesignerConfig.attributeMaxBonuses = this.attributeMaxBonuses;
    this.refreshAttributeMaxUpgrades();
  }

  refreshAttributeMaxUpgrades() {
    this.updateDesignAttributeMaxUpgrades(this.currentDesign);
    this.updateDesignAttributeMaxUpgrades(this.tentativeDesign || this.currentDesign);
  }

  updateDesignAttributeMaxUpgrades(design) {
    for (const key in design) {
      design[key].maxUpgrades = getAttributeMaxUpgrades(key);
    }
    design.normalizeAttributeValues();
  }

  createNewDesign(
    minTemperatureTolerance,
    maxTemperatureTolerance,
    photosynthesisEfficiency,
    radiationTolerance,
    invasiveness,
    spaceEfficiency,
    geologicalBurial,
    growthTemperatureTolerance = 0,
    bioworkforce = 0,
    bioships = 0
  ) {
    this.tentativeDesign = new LifeDesign(
      minTemperatureTolerance,
      maxTemperatureTolerance,
      photosynthesisEfficiency,
      radiationTolerance,
      invasiveness,
      spaceEfficiency,
      geologicalBurial, // Pass geologicalBurial
      growthTemperatureTolerance,
      bioworkforce,
      bioships
    );
  }

  replaceDesign(newDesign) {
    this.tentativeDesign = newDesign;
  }

  confirmDesign() {
    if (this.tentativeDesign) {
      this.tentativeDesign.normalizeAttributeValues();
      this.isActive = true;
      this.remainingTime = this.getTentativeDuration();
      this.totalTime = this.getTentativeDuration();
      this.elapsedTime = 0;
    }
  }

  getProgress() {
    if (this.isActive) {
      const progress = (this.elapsedTime / this.totalTime) * 100;
      return Math.min(progress, 100);
    }
    return 0;
  }

  update(delta) {
    if (isCurrentWorldManagerDisabled('lifeDesigner')) {
      return;
    }
    if (this.isActive) {
      this.elapsedTime += delta;
      this.remainingTime = Math.max(0, this.totalTime - this.elapsedTime);
      if (this.remainingTime === 0) {
        this.isActive = false;
        this.isCompleted = true;
        this.currentDesign = this.tentativeDesign;
        this.tentativeDesign = null;
      }
    }

    this.updateBiodomePoints(delta);
  }

  updateBiodomePoints(delta) {
    const biodome = buildings.biodome;
    const biodomeCount = Number.isFinite(biodome?.activeNumber)
      ? biodome.activeNumber
      : (typeof buildingCountToNumber === 'function'
        ? buildingCountToNumber(biodome?.active)
        : Math.max(0, Math.floor(Number(biodome?.active) || 0)));
    const workerProductivity = biodome.workerProductivity;
    const rate =
      (biodomeCount > 0 ? Math.log10(10 * biodomeCount) : 0) *
      this.biodomePointMultiplier *
      biodome.getEffectivenessMultiplier() *
      workerProductivity;
    this.biodomePointRate = rate;
    this.biodomePoints += (rate * delta) / 3600000;
  }

  cancelDeployment() {
    if (this.isActive) {
      this.isActive = false;
      this.remainingTime = this.getTentativeDuration();
      this.totalTime = this.getTentativeDuration();
      this.elapsedTime = 0;
    }
  }

  discardTentativeDesign() {
    this.tentativeDesign = null;
  }

  getTentativeDuration() {
    if(this.tentativeDesign){
        return this.baseApplyDuration * (Math.log10(Math.max(resources.surface.biomass.value,1)) + 1) / (this.tentativeDesign.invasiveness.getEffectiveValue() + 1);
    } else {
      return this.baseApplyDuration * (Math.log10(Math.max(resources.surface.biomass.value,1)) + 1);
    }
  }

  getPurchaseCount(category) {
    return this.purchaseCounts[category] || 0;
  }

  getAdvancedResearchTotalCostFromZero(purchaseCount) {
    const normalizedCount = Math.max(0, Math.floor(purchaseCount || 0));
    if (normalizedCount === 0) {
      return 0;
    }
    return Math.pow(2, normalizedCount) - 1;
  }

  getLegacyAdvancedResearchTotalCost(purchaseCount) {
    const normalizedCount = Math.max(0, Math.floor(purchaseCount || 0));
    if (normalizedCount === 0) {
      return 0;
    }
    return this.advancedResearchLegacyBaseCost * normalizedCount * (normalizedCount + 1) * (2 * normalizedCount + 1) / 6;
  }

  getAdvancedResearchPurchasesForBudget(totalCost) {
    const normalizedTotalCost = Math.max(0, totalCost || 0);
    if (normalizedTotalCost < this.advancedResearchBaseCost) {
      return 0;
    }

    let low = 0;
    let high = 1;
    let highCost = this.getAdvancedResearchTotalCostFromZero(high);
    while (Number.isFinite(highCost) && highCost <= normalizedTotalCost) {
      low = high;
      high *= 2;
      highCost = this.getAdvancedResearchTotalCostFromZero(high);
    }

    while (low + 1 < high) {
      const mid = Math.floor((low + high) / 2);
      const midCost = this.getAdvancedResearchTotalCostFromZero(mid);
      if (midCost <= normalizedTotalCost) {
        low = mid;
      } else {
        high = mid;
      }
    }

    return low;
  }

  getAdvancedResearchPointCost(purchaseIndex) {
    const index = Math.max(0, Math.floor(purchaseIndex || 0));
    return this.advancedResearchBaseCost * Math.pow(2, index);
  }

  getAdvancedResearchTotalCost(quantity = 1) {
    const normalizedQuantity = Math.max(0, Math.floor(quantity));
    if (normalizedQuantity === 0) {
      return 0;
    }
    const start = this.getPurchaseCount('advancedResearch');
    const end = start + normalizedQuantity;
    return this.getAdvancedResearchTotalCostFromZero(end) - this.getAdvancedResearchTotalCostFromZero(start);
  }

  getPointCost(category, purchaseOffset = 0){
    const purchaseIndex = this.getPurchaseCount(category) + Math.max(0, Math.floor(purchaseOffset));
    if (category === 'advancedResearch') {
      return this.getAdvancedResearchPointCost(purchaseIndex);
    }
    return this.basePointCost * Math.pow(this.pointCostMultiplier, purchaseIndex);
  }

  getTotalPointCost(category, quantity = 1) {
    if (category === 'advancedResearch') {
      return this.getAdvancedResearchTotalCost(quantity);
    }
    const normalizedQuantity = Math.max(1, Math.floor(quantity));
    const firstCost = this.getPointCost(category);
    if (normalizedQuantity === 1) {
      return firstCost;
    }
    const multiplier = this.pointCostMultiplier;
    if (multiplier === 1) {
      return firstCost * normalizedQuantity;
    }
    const ratioIncrease = Math.pow(multiplier, normalizedQuantity) - 1;
    return firstCost * (ratioIncrease / (multiplier - 1));
  }

  canAfford(category, quantity = 1) {
    if (category === 'advancedResearch' && !(lifeManager?.isBooleanFlagSet?.('nextGenBioEngineering'))) {
      return false;
    }
    const totalCost = this.getTotalPointCost(category, quantity);
    const resource = resources.colony[category];
    return resource && resource.value >= totalCost;
  }

  buyPoint(category, quantity = 1) {
    const normalizedQuantity = Math.max(1, Math.floor(quantity));
    if (this.canAfford(category, normalizedQuantity)) {
      const totalCost = this.getTotalPointCost(category, normalizedQuantity);
      resources.colony[category].decrease(totalCost);
      this.purchaseCounts[category] = this.getPurchaseCount(category) + normalizedQuantity;
    }
  }

  maxLifeDesignPoints() {
    const totalPurchases = Object.values(this.purchaseCounts)
      .reduce((acc, val) => acc + val, 0);
    const boostedPurchases = totalPurchases * this.pointShopMultiplier;
    return (
      this.baseMaxPoints +
      this.designPointBonus +
      boostedPurchases +
      Math.floor(this.biodomePoints)
    );
  }

  saveState() {
    const data = {
      version: this.saveVersion,
      currentDesign: this.currentDesign.save(),
      tentativeDesign: this.tentativeDesign ? this.tentativeDesign.save() : null,
      isActive: this.isActive,
      remainingTime: this.remainingTime,
      totalTime: this.totalTime,
      elapsedTime: this.elapsedTime,
      purchaseCounts: { ...this.purchaseCounts },
      biodomePoints: this.biodomePoints,
      biomassColor: this.biomassColor,
      // spaceEfficiency and geologicalBurial are saved within currentDesign/tentativeDesign
    };
    return data;
  }

  loadState(data) {
    const version = data.version || 1;
    this.currentDesign = LifeDesign.load(data.currentDesign);
    if (data.tentativeDesign) {
      this.tentativeDesign = LifeDesign.load(data.tentativeDesign);
    }
    this.isActive = data.isActive;
    this.remainingTime = data.remainingTime;
    this.totalTime = data.totalTime;
    this.elapsedTime = data.elapsedTime;
    this.purchaseCounts = {
      ...this.createEmptyPurchaseCounts(),
      ...(data.purchaseCounts || {})
    };
    if (version < this.saveVersion) {
      const legacyAdvancedResearchPurchases = Math.max(0, Math.floor(this.purchaseCounts.advancedResearch || 0));
      if (legacyAdvancedResearchPurchases > 0) {
        const legacySpent = this.getLegacyAdvancedResearchTotalCost(legacyAdvancedResearchPurchases);
        this.purchaseCounts.advancedResearch = this.getAdvancedResearchPurchasesForBudget(legacySpent) + 1;
      }
    }
    this.biodomePoints = data.biodomePoints || 0;
    this.biomassColor = normalizeBiomassColor(data.biomassColor);
    setActiveBiomassColor(
      lifeManager.isBooleanFlagSet('biopigmentation')
        ? this.biomassColor
        : DEFAULT_BIOMASS_COLOR
    );
  }

  prepareTravelState(resetLevel = GAME_RESET_LEVEL.PLANET) {
    if (resetLevel >= this.travelStateResetAt) {
      return null;
    }
    return {
      advancedResearchPurchases: this.getPurchaseCount('advancedResearch')
    };
  }

  restoreTravelState(travelState = {}, resetLevel = GAME_RESET_LEVEL.PLANET) {
    if (resetLevel >= this.travelStateResetAt) {
      return;
    }
    const restored = Number.isFinite(travelState.advancedResearchPurchases)
      ? travelState.advancedResearchPurchases
      : 0;
    this.purchaseCounts.advancedResearch = Math.max(0, restored);
  }
}

function initializeLifeUI() {
  initializeLifeTerraformingDesignerUI();
}

class LifeManager extends EffectableEntity {
  constructor() {
    super({ description: getLifeText('ui.life.manager', 'Life Manager') });
    this.biomassGrowthLimiters = {};
    lifeDesignerConfig.quantumBiology = false;
  }

  applyBooleanFlag(effect) {
    super.applyBooleanFlag(effect);
    if (effect.flagId === 'quantumBiology') {
      lifeDesignerConfig.quantumBiology = !!effect.value;
    }
    if (effect.flagId === 'biopigmentation') {
      setActiveBiomassColor(
        this.isBooleanFlagSet('biopigmentation')
          ? lifeDesigner.biomassColor
          : DEFAULT_BIOMASS_COLOR
      );
    }
    if (effect.flagId === 'bioworkforce' || effect.flagId === 'bioships' || effect.flagId === 'biopigmentation') {
      queueAutomationUIRefresh();
    }
  }

  getEngineeredNitrogenFixationInfo() {
    const pressurePa = terraforming.atmosphericPressureCache.pressureByKey.inertGas || 0;
    const pressureKPa = pressurePa / 1000;
    const clampedPressure = Math.min(Math.max(pressureKPa, 0), 10);
    const multiplier = 1 + clampedPressure / 10;
    return { multiplier, pressureKPa };
  }

  getLifeGrowthMultiplierBreakdown() {
    let effectMultiplier = 1;
    this.activeEffects.forEach(effect => {
      if (effect.type === 'lifeGrowthMultiplier') {
        effectMultiplier *= effect.value;
      }
    });

    let nitrogenMultiplier = 1;
    let nitrogenPressureKPa = 0;
    if (this.isBooleanFlagSet('engineeredNitrogenFixation')) {
      const info = this.getEngineeredNitrogenFixationInfo();
      nitrogenMultiplier = info.multiplier;
      nitrogenPressureKPa = info.pressureKPa;
    }

    const biomassAlbedo = getActiveBiomassAlbedo();
    const pigmentationMultiplier = getBiomassGrowthMultiplierFromAlbedo(biomassAlbedo);

    return {
      effectMultiplier,
      nitrogenMultiplier,
      nitrogenPressureKPa,
      biomassAlbedo,
      pigmentationMultiplier,
      totalMultiplier: effectMultiplier * nitrogenMultiplier * pigmentationMultiplier,
    };
  }

  getEffectiveLifeGrowthMultiplier() {
    return this.getLifeGrowthMultiplierBreakdown().totalMultiplier;
  }

  getYggieGrowthController() {
    for (let index = 0; index < this.activeEffects.length; index += 1) {
      const effect = this.activeEffects[index];
      if (effect.type === 'yggieGrowthController') {
        return effect.controller;
      }
    }
    return null;
  }

  buildAtmosphericPlan(deltaTime, accumulatedChanges = null) {
    if (accumulatedChanges) {
      accumulatedChanges.atmospheric ||= {};
      accumulatedChanges.colony ||= {};
      accumulatedChanges.surface ||= {};
    }
    const design = lifeDesigner.currentDesign;
    const baseGrowthRate = Number(design.getBaseGrowthRate());
    const requirements = getActiveLifeDesignRequirements();
    const metabolism = requirements.metabolism ?? DEFAULT_LIFE_DESIGN_REQUIREMENTS.metabolism;
    const processId = metabolism.primaryProcessId ?? DEFAULT_LIFE_DESIGN_REQUIREMENTS.metabolism.primaryProcessId;
    const process = metabolism.processes[processId] ?? DEFAULT_LIFE_DESIGN_REQUIREMENTS.metabolism.processes.photosynthesis;
    const growthPerBiomass = process.growth.perBiomass;
    const decayPerBiomass = process.decay.perBiomass;
    const liquidRequirementKeys = Object.entries(growthPerBiomass.surface || {})
      .filter(([, coef]) => coef < 0)
      .map(([resourceKey]) => resourceKey)
      .filter((resourceKey) => resourceKey && resourceKey.indexOf('liquid') === 0);
    const getAtmosphericAvailable = (resourceKey, deltaMaps = []) => {
      const pending = accumulatedChanges ? (accumulatedChanges.atmospheric[resourceKey] || 0) : 0;
      let available = resources.atmospheric[resourceKey].value + pending;
      deltaMaps.forEach((deltas) => {
        available += deltas[resourceKey] || 0;
      });
      return Math.max(0, available);
    };
    const getColonyAvailable = (resourceKey) => {
      const resource = resources.colony[resourceKey];
      if (!resource) {
        return 0;
      }
      const pending = accumulatedChanges ? (accumulatedChanges.colony[resourceKey] || 0) : 0;
      return Math.max(0, resource.value + pending);
    };
    const getGlobalSurfaceAvailable = (resourceKey) => {
      const resource = resources.surface[resourceKey];
      if (!resource) {
        return 0;
      }
      const pending = accumulatedChanges ? (accumulatedChanges.surface[resourceKey] || 0) : 0;
      return Math.max(0, resource.value + pending);
    };
    const sterileDecayWithoutOxygen = process.decay.allowSterileDecayWithoutOxygen === true
      && (decayPerBiomass.atmospheric?.oxygen || 0) < 0
      && getAtmosphericAvailable('oxygen') <= 0;
    const processName = process.displayName || getLifeText('ui.life.photosynthesis', 'Photosynthesis');
    const growthReason = registerRateSource(`life:process:${processId}:growth`, processName);
    const decayReason = registerRateSource(
      `life:process:${processId}:decay`,
      getLifeText('ui.life.rateLabels.processDecay', '{name} Decay', { name: processName })
    );
    const naturalDecayReason = registerRateSource(
      'life:naturalDecay',
      getLifeText('ui.life.rateLabels.naturalDecay', 'Natural Biomass Decay')
    );
    const usesLuminosity = process.growth.usesLuminosity === true;
    const secondsMultiplier = deltaTime / 1000;
    const yggieGrowthController = this.getYggieGrowthController();
    let landMultiplier = getLifeLandMultiplier(terraforming);
    const biomassAreaM2 = getLifeBiomassAreaM2(terraforming);
    if (requirements.lifeDensityLandBasis === 'underground') {
      landMultiplier = 1;
    }
    if (yggieGrowthController) {
      landMultiplier = Math.min(
        landMultiplier,
        yggieGrowthController.getLandCoverageMultiplier()
      );
    }
    const zones = getZones();
    const pendingSurfaceWithdrawals = {};
    if (accumulatedChanges) {
      for (const resourceKey in accumulatedChanges.surface) {
        const amount = accumulatedChanges.surface[resourceKey] || 0;
        if (amount < 0) {
          pendingSurfaceWithdrawals[resourceKey] = amount;
        }
      }
    }
    const pendingSurfaceChangesByZone = accumulatedChanges
      ? terraforming.calculateZonalSurfaceChanges(pendingSurfaceWithdrawals)
      : {};
    const getPendingSurfaceChange = (zoneName, resourceKey) =>
      pendingSurfaceChangesByZone[zoneName]?.[resourceKey] || 0;

    const biomassByZone = {};
    const liquidByZone = {};
    const usesIceForWaterByZone = {};
    const overflowDecayByZone = {};
    zones.forEach(zoneName => {
      biomassByZone[zoneName] = Math.max(
        0,
        (terraforming.zonalSurface.biomass[zoneName] || 0)
          + getPendingSurfaceChange(zoneName, 'biomass')
      );
      liquidByZone[zoneName] = {};
      liquidRequirementKeys.forEach((resourceKey) => {
        liquidByZone[zoneName][resourceKey] = Math.max(
          0,
          (terraforming.zonalSurface[resourceKey][zoneName] || 0)
            + getPendingSurfaceChange(zoneName, resourceKey)
        );
      });
      overflowDecayByZone[zoneName] = 0;
    });

    const decaySurfaceInputsPerBiomass = Object.entries(decayPerBiomass.surface || {})
      .filter(([resourceKey, coef]) => resourceKey !== 'biomass' && coef < 0);
    const decayAtmosphericInputsPerBiomass = Object.entries(decayPerBiomass.atmospheric || {})
      .filter(([, coef]) => coef < 0);
    const getSurfaceAvailable = (zoneName, resourceKey, deltaMaps = []) => {
      let available = (terraforming.zonalSurface[resourceKey][zoneName] || 0)
        + getPendingSurfaceChange(zoneName, resourceKey);
      deltaMaps.forEach((deltasByZone) => {
        available += deltasByZone[zoneName]?.[resourceKey] || 0;
      });
      return Math.max(0, available);
    };
    const calculateDecayPlan = (targetsByZone, atmosphericDeltaMaps = [], surfaceDeltaMaps = []) => {
      const potentialDecayByZone = {};
      let totalPotentialDecay = 0;
      zones.forEach(zoneName => {
        const targetDecay = targetsByZone[zoneName] || 0;
        let maxBySurfaceInputs = targetDecay;
        decaySurfaceInputsPerBiomass.forEach(([resourceKey, coef]) => {
          maxBySurfaceInputs = Math.min(
            maxBySurfaceInputs,
            getSurfaceAvailable(zoneName, resourceKey, surfaceDeltaMaps) / -coef
          );
        });
        potentialDecayByZone[zoneName] = Math.max(0, maxBySurfaceInputs);
        totalPotentialDecay += potentialDecayByZone[zoneName];
      });

      let maxSupportedDecayByAtmosphere = totalPotentialDecay;
      if (!sterileDecayWithoutOxygen) {
        decayAtmosphericInputsPerBiomass.forEach(([resourceKey, coef]) => {
          maxSupportedDecayByAtmosphere = Math.min(
            maxSupportedDecayByAtmosphere,
            getAtmosphericAvailable(resourceKey, atmosphericDeltaMaps) / -coef
          );
        });
      }

      const supportedDecayTotal = Math.max(0, Math.min(totalPotentialDecay, maxSupportedDecayByAtmosphere));
      const atmosphericDeltas = {};
      const surfaceDeltasByZone = {};
      const supportedDecayByZone = {};
      zones.forEach(zoneName => {
        surfaceDeltasByZone[zoneName] = {};
        const supportedDecay = totalPotentialDecay > 0
          ? supportedDecayTotal * (potentialDecayByZone[zoneName] / totalPotentialDecay)
          : 0;
        supportedDecayByZone[zoneName] = supportedDecay;
        if (sterileDecayWithoutOxygen || supportedDecay <= 0) return;
        Object.entries(decayPerBiomass.surface || {}).forEach(([resourceKey, coef]) => {
          if (resourceKey === 'biomass' || !coef) return;
          surfaceDeltasByZone[zoneName][resourceKey] = supportedDecay * coef;
        });
        Object.entries(decayPerBiomass.atmospheric || {}).forEach(([resourceKey, coef]) => {
          atmosphericDeltas[resourceKey] = (atmosphericDeltas[resourceKey] || 0) + supportedDecay * coef;
        });
      });

      return {
        supportedDecayByZone,
        surfaceDeltasByZone,
        atmosphericDeltas,
      };
    };

    const naturalDecayTargetsByZone = {};
    zones.forEach(zoneName => {
      naturalDecayTargetsByZone[zoneName] = Math.min(
        biomassByZone[zoneName],
        biomassByZone[zoneName]
          * NATURAL_BIOMASS_DECAY_FRACTION_PER_SECOND
          * requirements.naturalBiomassDecayMultiplier
          * secondsMultiplier
      );
    });
    const naturalDecayPlan = calculateDecayPlan(naturalDecayTargetsByZone);
    const naturalDecayByZone = naturalDecayPlan.supportedDecayByZone;
    const naturalDecaySurfaceDeltasByZone = naturalDecayPlan.surfaceDeltasByZone;
    const naturalDecayAtmosphericDeltas = naturalDecayPlan.atmosphericDeltas;
    zones.forEach(zoneName => {
      biomassByZone[zoneName] = Math.max(0, biomassByZone[zoneName] - naturalDecayByZone[zoneName]);
      Object.entries(naturalDecaySurfaceDeltasByZone[zoneName]).forEach(([resourceKey, delta]) => {
        if (resourceKey.indexOf('liquid') === 0) {
          liquidByZone[zoneName][resourceKey] = Math.max(0, (liquidByZone[zoneName][resourceKey] || 0) + delta);
        }
      });
      usesIceForWaterByZone[zoneName] = lifeDesigner.isBooleanFlagSet('solidBiochemistry')
        && liquidRequirementKeys.includes('liquidWater')
        && (liquidByZone[zoneName].liquidWater || 0) <= 1e-9
        && getSurfaceAvailable(zoneName, 'ice', [naturalDecaySurfaceDeltasByZone]) > 1e-9;
    });

    const surfaceInputsPerBiomass = Object.entries(growthPerBiomass.surface || {})
      .filter(([, coef]) => coef < 0);
    const globalSurfaceInputsPerBiomass = Object.entries(growthPerBiomass.globalSurface || {})
      .filter(([, coef]) => coef < 0);
    const atmosphericInputsPerBiomass = Object.entries(growthPerBiomass.atmospheric || {})
      .filter(([, coef]) => coef < 0);
    const colonyInputsPerBiomass = Object.entries(growthPerBiomass.colony || {})
      .filter(([, coef]) => coef < 0);

    const biomassGrowthLimiters = {};
    const addBiomassGrowthLimiter = (resourceKey, zoneName, scope, missingAmount) => {
      const entry = biomassGrowthLimiters[resourceKey] || (biomassGrowthLimiters[resourceKey] = {
        scope,
        zones: [],
        missingPerSecond: 0,
        missingByZone: {},
      });
      if (scope === 'surface' && zoneName && !entry.zones.includes(zoneName)) {
        entry.zones.push(zoneName);
      }
      if (scope === 'surface' && zoneName) {
        entry.missingByZone[zoneName] = Math.max(0, missingAmount / secondsMultiplier);
        entry.missingPerSecond = Object.values(entry.missingByZone)
          .reduce((total, missingRate) => total + missingRate, 0);
      } else {
        entry.missingPerSecond = Math.max(entry.missingPerSecond, missingAmount / secondsMultiplier);
      }
    };

    const canGrowByZone = {};
    const maxBiomassDensity = design.getMaxBiomassDensity();
    let effectiveGrowthMultiplier = this.getEffectiveLifeGrowthMultiplier();
    if (yggieGrowthController) {
      effectiveGrowthMultiplier *= yggieGrowthController.getDensityGrowthMultiplier();
    }
    let radPenalty = design.getRadiationGrowthPenalty();
    if (radPenalty < 0.0001) radPenalty = 0;
    const radMult = 1 - radPenalty;
    const baseSurfaceSolarFlux = terraformingParameters.gameplay.solar.solarPanelBaseLuminosity;
    zones.forEach(zoneName => {
      const lumMult = usesLuminosity
        ? terraforming.calculateZonalSurfaceSolarFlux(zoneName) / baseSurfaceSolarFlux
        : 1;
      const tempMult = design.temperatureGrowthMultiplierZone(zoneName);
      const hasRequiredMoisture = requirements.requiresLiquidWaterForGrowth === false
        || (liquidByZone[zoneName].liquidWater || 0) > 1e-9
        || usesIceForWaterByZone[zoneName];
      const liquidMult = hasRequiredMoisture
        && liquidRequirementKeys.every((resourceKey) => resourceKey === 'liquidWater' && usesIceForWaterByZone[zoneName]
          ? getSurfaceAvailable(zoneName, 'ice', [naturalDecaySurfaceDeltasByZone]) > 1e-9
          : (liquidByZone[zoneName][resourceKey] || 0) > 1e-9)
        ? (usesIceForWaterByZone[zoneName] ? 0.5 : 1)
        : 0;
      const zoneArea = biomassAreaM2 * getZonePercentage(zoneName) * landMultiplier;
      const maxBiomassForZone = zoneArea * maxBiomassDensity;
      const growthRate = baseGrowthRate * lumMult * tempMult * radMult * liquidMult * effectiveGrowthMultiplier;
      canGrowByZone[zoneName] = growthRate > 0 && maxBiomassForZone > 0;
    });

    const potentialGrowthByZone = {};
    const thermodynamicGrowthCapByZone = {};
    const thermodynamicGrowthDemandByZone = {};
    const radiationDecayByZone = {};
    zones.forEach(zoneName => {
      potentialGrowthByZone[zoneName] = 0;
      thermodynamicGrowthCapByZone[zoneName] = Infinity;
      thermodynamicGrowthDemandByZone[zoneName] = 0;
      radiationDecayByZone[zoneName] = 0;
    });
    if (gameSettings.lifeThermodynamics && !requirements.ignoresLifeThermodynamics && secondsMultiplier > 0) {
      const parameters = terraformingParameters.gameplay.lifeThermodynamics;
      const simulatedDurationSeconds = secondsMultiplier * parameters.simulatedSecondsPerRealSecond;
      zones.forEach(zoneName => {
        const zoneArea = biomassAreaM2 * getZonePercentage(zoneName);
        const availableFlux = Math.max(
          0,
          terraforming.calculateZonalAverageSurfaceSolarFlux(zoneName)
        );
        thermodynamicGrowthCapByZone[zoneName] = availableFlux
          * requirements.maximumSolarFluxFraction
          * zoneArea
          * simulatedDurationSeconds
          / parameters.chemicalEnergyJPerTon;
      });
    }
    let totalPotentialGrowth = 0;

    zones.forEach(zoneName => {
      let zonalBiomass = biomassByZone[zoneName];
      if (zonalBiomass <= 0) return;

      const zoneArea = biomassAreaM2 * getZonePercentage(zoneName) * landMultiplier;
      const maxBiomassForZone = zoneArea * maxBiomassDensity;

      if (zonalBiomass > maxBiomassForZone) {
        const overflowAmount = zonalBiomass - maxBiomassForZone;
        const overflowDecay = Math.min(overflowAmount, zonalBiomass * 0.01 * secondsMultiplier);
        overflowDecayByZone[zoneName] = overflowDecay;
        zonalBiomass = Math.max(0, zonalBiomass - overflowDecay);
        biomassByZone[zoneName] = zonalBiomass;
      }

      const penaltyFraction = design.temperatureSurvivalPenalty(zoneName);
      const growthFactor = 1 - penaltyFraction;
      const moisturePass = requirements.requiresLiquidWaterForGrowth === false
        || (liquidByZone[zoneName].liquidWater || 0) > 1e-9
        || usesIceForWaterByZone[zoneName];
      if (!moisturePass || growthFactor <= 0) return;

      let zonalMaxGrowthRate = baseGrowthRate;
      zonalMaxGrowthRate *= radMult;
      zonalMaxGrowthRate *= usesLuminosity
        ? terraforming.calculateZonalSurfaceSolarFlux(zoneName) / baseSurfaceSolarFlux
        : 1;
      zonalMaxGrowthRate *= effectiveGrowthMultiplier;
      if (usesIceForWaterByZone[zoneName]) {
        zonalMaxGrowthRate *= 0.5;
      }

      const logisticFactor = maxBiomassForZone > 0
        ? Math.max(0, 1 - zonalBiomass / maxBiomassForZone)
        : 0;
      const tempMultiplier = design.temperatureGrowthMultiplierZone(zoneName);
      const actualGrowthRate = zonalMaxGrowthRate * logisticFactor * tempMultiplier * growthFactor;
      const potentialBiomassDelta = zonalBiomass * actualGrowthRate * secondsMultiplier;
      if (potentialBiomassDelta <= 0) {
        radiationDecayByZone[zoneName] = Math.min(zonalBiomass, -potentialBiomassDelta);
        return;
      }

      let maxBySurfaceInputs = potentialBiomassDelta;
      let limitingSurfaceKey = '';
      let limitingSurfaceValue = potentialBiomassDelta;
      let limitingSurfaceShortfall = 0;
      surfaceInputsPerBiomass.forEach(([resourceKey, coef]) => {
        const requiredPerBiomass = -coef;
        let available = 0;
        const inputResourceKey = resourceKey === 'liquidWater' && usesIceForWaterByZone[zoneName]
          ? 'ice'
          : resourceKey;
        if (inputResourceKey.indexOf('liquid') === 0) {
          available = liquidByZone[zoneName][resourceKey] || 0;
        } else {
          available = getSurfaceAvailable(zoneName, inputResourceKey, [naturalDecaySurfaceDeltasByZone]);
        }
        if (requiredPerBiomass > 0) {
          const maxGrowth = available / requiredPerBiomass;
          maxBySurfaceInputs = Math.min(maxBySurfaceInputs, maxGrowth);
          if (maxGrowth < limitingSurfaceValue) {
            limitingSurfaceValue = maxGrowth;
            limitingSurfaceKey = inputResourceKey;
            limitingSurfaceShortfall = potentialBiomassDelta * requiredPerBiomass - available;
          }
        }
      });
      if (limitingSurfaceKey && limitingSurfaceValue < potentialBiomassDelta) {
        addBiomassGrowthLimiter(limitingSurfaceKey, zoneName, 'surface', limitingSurfaceShortfall);
      }

      const uncapped = Math.max(0, maxBySurfaceInputs);
      thermodynamicGrowthDemandByZone[zoneName] = uncapped;
      const capped = Math.min(uncapped, thermodynamicGrowthCapByZone[zoneName]);
      potentialGrowthByZone[zoneName] = capped;
      totalPotentialGrowth += capped;
    });

    let yggieGrowthControl = null;
    if (yggieGrowthController && totalPotentialGrowth > 0) {
      yggieGrowthControl = yggieGrowthController.getLifeGrowthControl(
        totalPotentialGrowth
      );
      const adjustedPotentialGrowth = Math.max(0, yggieGrowthControl.adjustedPotentialGrowth);
      const adjustmentRatio = totalPotentialGrowth > 0
        ? adjustedPotentialGrowth / totalPotentialGrowth
        : 0;
      zones.forEach((zoneName) => {
        potentialGrowthByZone[zoneName] *= adjustmentRatio;
      });
      totalPotentialGrowth = 0;
      zones.forEach((zoneName) => {
        const adjustedZoneGrowth = potentialGrowthByZone[zoneName];
        let surfaceCappedGrowth = adjustedZoneGrowth;
        let limitingSurfaceKey = '';
        let limitingSurfaceShortfall = 0;
        surfaceInputsPerBiomass.forEach(([resourceKey, coef]) => {
          const requiredPerBiomass = -coef;
          let available = 0;
          const inputResourceKey = resourceKey === 'liquidWater' && usesIceForWaterByZone[zoneName]
            ? 'ice'
            : resourceKey;
          if (inputResourceKey.indexOf('liquid') === 0) {
            available = liquidByZone[zoneName][resourceKey] || 0;
          } else {
            available = getSurfaceAvailable(zoneName, inputResourceKey, [naturalDecaySurfaceDeltasByZone]);
          }
          if (requiredPerBiomass > 0) {
            const maxGrowth = available / requiredPerBiomass;
            if (maxGrowth < surfaceCappedGrowth) {
              surfaceCappedGrowth = maxGrowth;
              limitingSurfaceKey = inputResourceKey;
              limitingSurfaceShortfall = adjustedZoneGrowth * requiredPerBiomass - available;
            }
          }
        });
        if (limitingSurfaceKey) {
          addBiomassGrowthLimiter(limitingSurfaceKey, zoneName, 'surface', limitingSurfaceShortfall);
        }
        potentialGrowthByZone[zoneName] = Math.max(0, surfaceCappedGrowth);
        totalPotentialGrowth += potentialGrowthByZone[zoneName];
      });
      if (yggieGrowthControl.nutrientLimited) {
        addBiomassGrowthLimiter('yggieNutrients', '', 'special', yggieGrowthControl.nutrientShortfall);
      }
    }

    let maxByAtmosphericInputs = totalPotentialGrowth;
    let limitingAtmosphericKey = '';
    let limitingAtmosphericValue = totalPotentialGrowth;
    let limitingAtmosphericShortfall = 0;
    atmosphericInputsPerBiomass.forEach(([resourceKey, coef]) => {
      const requiredPerBiomass = -coef;
      const available = getAtmosphericAvailable(resourceKey, [naturalDecayAtmosphericDeltas]);
      if (requiredPerBiomass > 0) {
        const maxGrowth = available / requiredPerBiomass;
        maxByAtmosphericInputs = Math.min(maxByAtmosphericInputs, maxGrowth);
        if (maxGrowth < limitingAtmosphericValue) {
          limitingAtmosphericValue = maxGrowth;
          limitingAtmosphericKey = resourceKey;
          limitingAtmosphericShortfall = totalPotentialGrowth * requiredPerBiomass - available;
        }
      }
    });
    if (limitingAtmosphericKey && maxByAtmosphericInputs < totalPotentialGrowth) {
      addBiomassGrowthLimiter(limitingAtmosphericKey, '', 'atmospheric', limitingAtmosphericShortfall);
    }

    let maxByGlobalSurfaceInputs = totalPotentialGrowth;
    let limitingGlobalSurfaceKey = '';
    let limitingGlobalSurfaceValue = totalPotentialGrowth;
    let limitingGlobalSurfaceShortfall = 0;
    globalSurfaceInputsPerBiomass.forEach(([resourceKey, coef]) => {
      const requiredPerBiomass = -coef;
      const available = getGlobalSurfaceAvailable(resourceKey);
      if (requiredPerBiomass > 0) {
        const maxGrowth = available / requiredPerBiomass;
        maxByGlobalSurfaceInputs = Math.min(maxByGlobalSurfaceInputs, maxGrowth);
        if (maxGrowth < limitingGlobalSurfaceValue) {
          limitingGlobalSurfaceValue = maxGrowth;
          limitingGlobalSurfaceKey = resourceKey;
          limitingGlobalSurfaceShortfall = totalPotentialGrowth * requiredPerBiomass - available;
        }
      }
    });
    if (limitingGlobalSurfaceKey && maxByGlobalSurfaceInputs < totalPotentialGrowth) {
      addBiomassGrowthLimiter(limitingGlobalSurfaceKey, '', 'surface', limitingGlobalSurfaceShortfall);
    }

    let maxByColonyInputs = totalPotentialGrowth;
    let limitingColonyKey = '';
    let limitingColonyValue = totalPotentialGrowth;
    let limitingColonyShortfall = 0;
    colonyInputsPerBiomass.forEach(([resourceKey, coef]) => {
      const requiredPerBiomass = -coef;
      const available = getColonyAvailable(resourceKey);
      if (requiredPerBiomass > 0) {
        const maxGrowth = available / requiredPerBiomass;
        maxByColonyInputs = Math.min(maxByColonyInputs, maxGrowth);
        if (maxGrowth < limitingColonyValue) {
          limitingColonyValue = maxGrowth;
          limitingColonyKey = resourceKey;
          limitingColonyShortfall = totalPotentialGrowth * requiredPerBiomass - available;
        }
      }
    });
    if (limitingColonyKey && maxByColonyInputs < totalPotentialGrowth) {
      addBiomassGrowthLimiter(limitingColonyKey, '', 'colony', limitingColonyShortfall);
    }

    const totalGrowthBiomass = Math.max(0, Math.min(
      totalPotentialGrowth,
      maxByAtmosphericInputs,
      maxByGlobalSurfaceInputs,
      maxByColonyInputs
    ));
    const zoneGrowthByZone = {};
    zones.forEach(zoneName => {
      zoneGrowthByZone[zoneName] = 0;
    });
    zones.forEach(zoneName => {
      const zonePotential = potentialGrowthByZone[zoneName];
      if (zonePotential <= 0) return;
      zoneGrowthByZone[zoneName] = totalPotentialGrowth > 0
        ? totalGrowthBiomass * (zonePotential / totalPotentialGrowth)
        : 0;
    });

    const canSurviveByZone = {};
    zones.forEach(zoneName => {
      canSurviveByZone[zoneName] = design.temperatureSurvivalCheckZone(zoneName).pass;
    });

    const seedTargets = zones.filter(zoneName => {
      const zonalBiomass = biomassByZone[zoneName];
      return zonalBiomass < 1 && canSurviveByZone[zoneName];
    });
    const seedDonors = zones.filter(zoneName =>
      biomassByZone[zoneName] > 0 && canGrowByZone[zoneName] && !seedTargets.includes(zoneName)
    );

    const planetRadiusMeters = (terraforming.celestialParameters.radius || 3389.5) * 1000;
    const boundaryLengthTropicalTemperate = 4 * Math.PI * planetRadiusMeters * Math.cos(23.5 * Math.PI / 180);
    const boundaryLengthTemperatePolar = 4 * Math.PI * planetRadiusMeters * Math.cos(66.5 * Math.PI / 180);
    const defaultBoundaryLength = 4 * Math.PI * planetRadiusMeters;
    const diskInnerCentralBoundary = 4 * Math.PI * planetRadiusMeters * Math.sqrt(1 / 3);
    const diskCentralOuterBoundary = 4 * Math.PI * planetRadiusMeters * Math.sqrt(2 / 3);
    const getBoundaryLengthMeters = (zoneA, zoneB) => {
      const indexA = zones.indexOf(zoneA);
      const indexB = zones.indexOf(zoneB);
      if (indexA < 0 || indexB < 0 || Math.abs(indexA - indexB) !== 1) return 0;
      if (zones.length === 3 && zones[0] === 'tropical' && zones[1] === 'temperate' && zones[2] === 'polar') {
        const lowerIndex = Math.min(indexA, indexB);
        if (isAldersonDiskWorld()) {
          if (lowerIndex === 0) return diskInnerCentralBoundary;
          if (lowerIndex === 1) return diskCentralOuterBoundary;
        }
        if (lowerIndex === 0) return boundaryLengthTropicalTemperate;
        if (lowerIndex === 1) return boundaryLengthTemperatePolar;
      }
      return defaultBoundaryLength;
    };

    seedTargets.forEach(targetZone => {
      seedDonors.forEach(donorZone => {
        const donorGrowth = zoneGrowthByZone[donorZone];
        if (donorGrowth <= 0) return;
        const boundaryLengthMeters = getBoundaryLengthMeters(donorZone, targetZone);
        if (boundaryLengthMeters <= 0) return;
        const donorCap = donorGrowth * 0.01;
        const targetThermodynamicCapacity = Math.max(
          0,
          thermodynamicGrowthCapByZone[targetZone] - zoneGrowthByZone[targetZone]
        );
        const transferAmount = Math.min(donorGrowth, donorCap, boundaryLengthMeters, targetThermodynamicCapacity);
        if (transferAmount <= 0) return;
        zoneGrowthByZone[donorZone] -= transferAmount;
        zoneGrowthByZone[targetZone] += transferAmount;
      });
    });

    const growthAtmosphericDeltas = {};
    const growthGlobalSurfaceDeltas = {};
    const growthColonyDeltas = {};
    const growthSurfaceDeltasByZone = {};
    zones.forEach(zoneName => {
      growthSurfaceDeltasByZone[zoneName] = {};
    });
    zones.forEach(zoneName => {
      const zoneGrowth = zoneGrowthByZone[zoneName];
      if (zoneGrowth <= 0) return;
      biomassByZone[zoneName] += zoneGrowth;
      Object.entries(growthPerBiomass.surface || {}).forEach(([resourceKey, coef]) => {
        if (resourceKey === 'biomass' || !coef) return;
        const delta = zoneGrowth * coef;
        const inputResourceKey = resourceKey === 'liquidWater'
          && coef < 0
          && usesIceForWaterByZone[zoneName]
          ? 'ice'
          : resourceKey;
        growthSurfaceDeltasByZone[zoneName][inputResourceKey] =
          (growthSurfaceDeltasByZone[zoneName][inputResourceKey] || 0) + delta;
        if (inputResourceKey.indexOf('liquid') === 0) {
          liquidByZone[zoneName][resourceKey] = Math.max(0, (liquidByZone[zoneName][resourceKey] || 0) + delta);
        }
      });
      Object.entries(growthPerBiomass.atmospheric || {}).forEach(([resourceKey, coef]) => {
        growthAtmosphericDeltas[resourceKey] =
          (growthAtmosphericDeltas[resourceKey] || 0) + zoneGrowth * coef;
      });
      Object.entries(growthPerBiomass.colony || {}).forEach(([resourceKey, coef]) => {
        growthColonyDeltas[resourceKey] =
          (growthColonyDeltas[resourceKey] || 0) + zoneGrowth * coef;
      });
    });
    Object.entries(growthPerBiomass.globalSurface || {}).forEach(([resourceKey, coef]) => {
      if (!coef) return;
      growthGlobalSurfaceDeltas[resourceKey] = totalGrowthBiomass * coef;
    });

    const decayTargetsByZone = {};
    zones.forEach(zoneName => {
      decayTargetsByZone[zoneName] = 0;
    });
    zones.forEach(zoneName => {
      const zonalBiomass = biomassByZone[zoneName];
      if (zonalBiomass <= 0) return;
      let targetDecay = radiationDecayByZone[zoneName] || 0;
      const temperatureExcessK = design.getTemperatureSurvivalExcessK(zoneName);
      if (temperatureExcessK > 0) {
        const decayMultiplier = temperatureExcessK < 10
          ? 1
          : Math.pow(2, (temperatureExcessK - 10) / 10);
        const percentDecayAmount = zonalBiomass * 0.01 * decayMultiplier * secondsMultiplier;
        const minDecayAmount = requirements.minimumBiomassDecayRateTPerS * secondsMultiplier * decayMultiplier;
        targetDecay += Math.max(percentDecayAmount, minDecayAmount);
      }
      if (targetDecay <= 0) return;
      targetDecay = Math.min(zonalBiomass, targetDecay);
      decayTargetsByZone[zoneName] = targetDecay;
    });

    if (process.decay.recycleOverflow) {
      // Capacity losses were already excluded from growth. Settle them once through the decay recipe.
      for (const zone of zones) {
        decayTargetsByZone[zone] += overflowDecayByZone[zone];
        overflowDecayByZone[zone] = 0;
      }
    }
    const decayPlan = calculateDecayPlan(
      decayTargetsByZone,
      [naturalDecayAtmosphericDeltas, growthAtmosphericDeltas],
      [naturalDecaySurfaceDeltasByZone, growthSurfaceDeltasByZone]
    );
    const supportedDecayByZone = decayPlan.supportedDecayByZone;
    const decaySurfaceDeltasByZone = decayPlan.surfaceDeltasByZone;
    const decayAtmosphericDeltas = decayPlan.atmosphericDeltas;

    return {
      design,
      requirements,
      process,
      growthPerBiomass,
      decayPerBiomass,
      sterileDecayWithoutOxygen,
      growthReason,
      decayReason,
      naturalDecayReason,
      usesLuminosity,
      secondsMultiplier,
      zones,
      biomassByZone,
      waterByZone: liquidByZone,
      naturalDecayByZone,
      naturalDecaySurfaceDeltasByZone,
      naturalDecayTargetsByZone,
      naturalDecayAtmosphericDeltas,
      overflowDecayByZone,
      biomassGrowthLimiters,
      potentialGrowthByZone,
      totalPotentialGrowth,
      zoneGrowthByZone,
      growthSurfaceDeltasByZone,
      supportedDecayByZone,
      decaySurfaceDeltasByZone,
      decayTargetsByZone,
      canSurviveByZone,
      growthAtmosphericDeltas,
      growthGlobalSurfaceDeltas,
      growthColonyDeltas,
      decayAtmosphericDeltas,
      yggieGrowthController,
      yggieGrowthControl,
      thermodynamicGrowthCapByZone,
      thermodynamicGrowthDemandByZone,
    };
  }

  estimateAtmosphericConsumption(deltaTime, accumulatedChanges = null) {
    const secondsMultiplier = deltaTime / 1000;
    if (secondsMultiplier <= 0) {
      return {};
    }
    const deltas = this.calculateAtmosphericDeltas(deltaTime, accumulatedChanges);
    const consumption = {};
    Object.entries(deltas).forEach(([resourceKey, delta]) => {
      if (delta < 0) {
        consumption[resourceKey] = -delta;
      }
    });
    return consumption;
  }

  estimateAtmosphericIdealNeed(deltaTime, accumulatedChanges = null) {
    const secondsMultiplier = deltaTime / 1000;
    if (secondsMultiplier <= 0) {
      return {};
    }

    const plan = this.buildAtmosphericPlan(deltaTime, accumulatedChanges);
    const need = {};
    const addNeed = (inputsPerBiomass, biomassAmount) => {
      Object.entries(inputsPerBiomass || {}).forEach(([resourceKey, coef]) => {
        if (coef < 0) {
          need[resourceKey] = (need[resourceKey] || 0) + (-coef * biomassAmount);
        }
      });
    };

    addNeed(plan.growthPerBiomass.atmospheric, Math.max(0, plan.totalPotentialGrowth));
    let totalNaturalDecayTarget = 0;
    Object.values(plan.naturalDecayTargetsByZone).forEach((value) => {
      totalNaturalDecayTarget += value || 0;
    });
    let totalDecayTarget = 0;
    Object.values(plan.decayTargetsByZone).forEach((value) => {
      totalDecayTarget += value || 0;
    });
    addNeed(plan.decayPerBiomass.atmospheric, totalNaturalDecayTarget + totalDecayTarget);

    return need;
  }

  calculateAtmosphericDeltas(deltaTime, accumulatedChanges = null) {
    const secondsMultiplier = deltaTime / 1000;
    if (secondsMultiplier <= 0) {
      return {};
    }
    const plan = this.buildAtmosphericPlan(deltaTime, accumulatedChanges);
    const netAtmosphericDeltas = {};
    Object.entries(plan.naturalDecayAtmosphericDeltas).forEach(([resourceKey, delta]) => {
      if (!delta) return;
      netAtmosphericDeltas[resourceKey] = (netAtmosphericDeltas[resourceKey] || 0) + delta;
    });
    Object.entries(plan.growthAtmosphericDeltas).forEach(([resourceKey, delta]) => {
      if (!delta) return;
      netAtmosphericDeltas[resourceKey] = (netAtmosphericDeltas[resourceKey] || 0) + delta;
    });
    Object.entries(plan.decayAtmosphericDeltas).forEach(([resourceKey, delta]) => {
      if (!delta) return;
      netAtmosphericDeltas[resourceKey] = (netAtmosphericDeltas[resourceKey] || 0) + delta;
    });

    return netAtmosphericDeltas;
  }
  // Method to update life growth/decay based on zonal environmental conditions
  // Now uses global atmospheric resources instead of zonal atmosphere
  updateLife(deltaTime, accumulatedChanges = null, accumulatedSpecialChanges = null) {
    if (this.isBooleanFlagSet('ringworldLowGravityLife')) {
      terraforming.setLifeThermodynamicsGrowth({}, 0);
      return;
    }
    const plan = this.buildAtmosphericPlan(deltaTime, accumulatedChanges);
    const {
      design,
      requirements,
      sterileDecayWithoutOxygen,
      growthReason,
      decayReason,
      naturalDecayReason,
      secondsMultiplier,
      zones,
      naturalDecayByZone,
      naturalDecaySurfaceDeltasByZone,
      naturalDecayAtmosphericDeltas,
      overflowDecayByZone,
      biomassGrowthLimiters,
      zoneGrowthByZone,
      growthSurfaceDeltasByZone,
      supportedDecayByZone,
      decaySurfaceDeltasByZone,
      decayTargetsByZone,
      canSurviveByZone,
      growthAtmosphericDeltas,
      growthGlobalSurfaceDeltas,
      growthColonyDeltas,
      decayAtmosphericDeltas,
      yggieGrowthController,
      yggieGrowthControl,
      thermodynamicGrowthDemandByZone,
    } = plan;

    terraforming.biomassDyingZones = {};
    terraforming.biomassUnsurvivableZones = {};
    const biomassDyingChangeByZone = {};
    zones.forEach(zoneName => {
      terraforming.biomassDyingZones[zoneName] = false;
      terraforming.biomassUnsurvivableZones[zoneName] = !canSurviveByZone[zoneName];
      biomassDyingChangeByZone[zoneName] = 0;
    });

    zones.forEach(zoneName => {
      const naturalDecay = naturalDecayByZone[zoneName] || 0;
      if (naturalDecay <= 0) return;
      terraforming.zonalSurface.biomass.change(zoneName, -naturalDecay);
      resources.surface.biomass.modifyRate(-naturalDecay / secondsMultiplier, naturalDecayReason, 'life');
      if (sterileDecayWithoutOxygen && naturalDecay > 1e-9) {
        accumulateSpecialPlanetaryMassImport(
          accumulatedSpecialChanges,
          naturalDecayReason,
          'organic',
          naturalDecay,
          true,
          'life'
        );
      }

      Object.entries(naturalDecaySurfaceDeltasByZone[zoneName]).forEach(([resourceKey, delta]) => {
        if (!delta) return;
        terraforming.zonalSurface[resourceKey].change(zoneName, delta);
        resources.surface[resourceKey].modifyRate(delta / secondsMultiplier, naturalDecayReason, 'life');
      });
    });

    Object.entries(naturalDecayAtmosphericDeltas).forEach(([resourceKey, delta]) => {
      if (!delta) return;
      resources.atmospheric[resourceKey].modifyRate(delta / secondsMultiplier, naturalDecayReason, 'life');
      if (accumulatedChanges) {
        accumulatedChanges.atmospheric[resourceKey] += delta;
      } else {
        resources.atmospheric[resourceKey].value = Math.max(0, resources.atmospheric[resourceKey].value + delta);
      }
    });

    zones.forEach(zoneName => {
      const overflowDecay = overflowDecayByZone[zoneName] || 0;
      if (overflowDecay <= 0) return;
      terraforming.zonalSurface.biomass.change(zoneName, -overflowDecay);
      biomassDyingChangeByZone[zoneName] -= overflowDecay;
      if (secondsMultiplier > 0 && overflowDecay > 1e-9) {
        resources.surface.biomass.modifyRate(
          -overflowDecay / secondsMultiplier,
          getLocalizedRateSource('life:densityDecay', 'ui.resourceRates.sources.lifeDensityDecay', 'Life Density Decay'),
          'life'
        );
      }
    });

    this.biomassGrowthLimiters = biomassGrowthLimiters;

    zones.forEach(zoneName => {
      const zoneGrowth = zoneGrowthByZone[zoneName];
      if (zoneGrowth <= 0) return;

      terraforming.zonalSurface.biomass.change(zoneName, zoneGrowth);
      biomassDyingChangeByZone[zoneName] += zoneGrowth;
      resources.surface.biomass.modifyRate(zoneGrowth / secondsMultiplier, growthReason, 'life');

      const growthSurfaceDeltas = growthSurfaceDeltasByZone[zoneName] || {};
      Object.entries(growthSurfaceDeltas).forEach(([resourceKey, delta]) => {
        if (!delta) return;
        terraforming.zonalSurface[resourceKey].change(zoneName, delta);
        resources.surface[resourceKey].modifyRate(delta / secondsMultiplier, growthReason, 'life');
      });
    });

    if (yggieGrowthController) {
      let totalActualGrowth = 0;
      zones.forEach((zoneName) => {
        totalActualGrowth += zoneGrowthByZone[zoneName] || 0;
      });
      yggieGrowthController.commitLifeGrowth(
        totalActualGrowth,
        yggieGrowthControl,
        secondsMultiplier
      );
    }

    terraforming.setLifeThermodynamicsGrowth(
      zoneGrowthByZone,
      requirements.ignoresLifeThermodynamics ? 0 : secondsMultiplier,
      thermodynamicGrowthDemandByZone
    );

    Object.entries(growthAtmosphericDeltas).forEach(([resourceKey, delta]) => {
      if (!delta) return;
      resources.atmospheric[resourceKey].modifyRate(delta / secondsMultiplier, growthReason, 'life');
      if (accumulatedChanges) {
        accumulatedChanges.atmospheric[resourceKey] += delta;
      } else {
        resources.atmospheric[resourceKey].value = Math.max(0, resources.atmospheric[resourceKey].value + delta);
      }
    });

    Object.entries(growthGlobalSurfaceDeltas).forEach(([resourceKey, delta]) => {
      const resource = resources.surface[resourceKey];
      if (!delta || !resource) return;
      resource.modifyRate(delta / secondsMultiplier, growthReason, 'life');
      if (accumulatedChanges) {
        accumulatedChanges.surface[resourceKey] = (accumulatedChanges.surface[resourceKey] || 0) + delta;
      } else {
        resource.value = Math.max(0, resource.value + delta);
      }
    });

    Object.entries(growthColonyDeltas).forEach(([resourceKey, delta]) => {
      if (!delta || !resources.colony[resourceKey]) return;
      resources.colony[resourceKey].modifyRate(delta / secondsMultiplier, growthReason, 'life');
      if (accumulatedChanges) {
        accumulatedChanges.colony[resourceKey] += delta;
      } else {
        resources.colony[resourceKey].value = Math.max(0, resources.colony[resourceKey].value + delta);
      }
    });

    zones.forEach(zoneName => {
      const targetDecay = decayTargetsByZone[zoneName];
      if (targetDecay <= 0) return;

      const supportedDecay = supportedDecayByZone[zoneName] || 0;
      terraforming.zonalSurface.biomass.change(zoneName, -supportedDecay);
      biomassDyingChangeByZone[zoneName] -= supportedDecay;
      resources.surface.biomass.modifyRate(-supportedDecay / secondsMultiplier, decayReason, 'life');
      if (sterileDecayWithoutOxygen && supportedDecay > 1e-9) {
        accumulateSpecialPlanetaryMassImport(
          accumulatedSpecialChanges,
          decayReason,
          'organic',
          supportedDecay,
          true,
          'life'
        );
      }

      const decaySurfaceDeltas = decaySurfaceDeltasByZone[zoneName] || {};
      Object.entries(decaySurfaceDeltas).forEach(([resourceKey, delta]) => {
        if (!delta) return;
        terraforming.zonalSurface[resourceKey].change(zoneName, delta);
        resources.surface[resourceKey].modifyRate(delta / secondsMultiplier, decayReason, 'life');
      });
    });

    Object.entries(decayAtmosphericDeltas).forEach(([resourceKey, delta]) => {
      if (!delta) return;
      resources.atmospheric[resourceKey].modifyRate(delta / secondsMultiplier, decayReason, 'life');
      if (accumulatedChanges) {
        accumulatedChanges.atmospheric[resourceKey] += delta;
      } else {
        resources.atmospheric[resourceKey].value = Math.max(0, resources.atmospheric[resourceKey].value + delta);
      }
    });

    if (!plan.sterileDecayWithoutOxygen) {
      [
        [naturalDecayByZone, naturalDecayReason],
        [supportedDecayByZone, decayReason],
      ].forEach(([decayByZone, reason]) => {
        const totalDecay = zones.reduce((total, zoneName) => total + decayByZone[zoneName], 0);
        for (const material in plan.decayPerBiomass.buried) {
          const amount = totalDecay * plan.decayPerBiomass.buried[material];
          if (accumulatedSpecialChanges) {
            accumulateSpecialPlanetaryMassImport(accumulatedSpecialChanges, reason, material, amount, true, 'life');
          } else if (hasDynamicMassEnabled(terraforming, currentPlanetParameters)) {
            addDynamicWorldPlanetaryMaterial(terraforming, material, amount);
          }
        }
        Object.entries(plan.decayPerBiomass.globalSurface || {}).forEach(([resourceKey, coef]) => {
          if (coef <= 0 || totalDecay <= 0) return;
          const delta = totalDecay * coef;
          const resource = resources.surface[resourceKey];
          resource.modifyRate(delta / secondsMultiplier, reason, 'life');
          if (accumulatedChanges) {
            accumulatedChanges.surface[resourceKey] = (accumulatedChanges.surface[resourceKey] || 0) + delta;
          } else {
            resource.value += delta;
          }
        });
      });
    }

    zones.forEach(zoneName => {
      if (biomassDyingChangeByZone[zoneName] < -1e-9) {
        terraforming.biomassDyingZones[zoneName] = true;
      }
      if (terraforming.zonalSurface.biomass[zoneName] < 1e-5) {
        terraforming.zonalSurface.biomass[zoneName] = 0;
      }
    });

    // Global resource object amounts are updated directly, modifyRate updates UI tracking.

    const bioshipsValue = design.bioships.getEffectiveValue();
    if (bioshipsValue > 0 && secondsMultiplier > 0) {
      const biomassToSpaceshipsRate = bioshipsValue * BIOSHIPS_FRACTION_PER_POINT_PER_SECOND;
      let totalConvertedBiomass = 0;

      zones.forEach(zoneName => {
        if (!canSurviveByZone[zoneName]) {
          return;
        }
        const currentZonalBiomass = terraforming.zonalSurface.biomass[zoneName] || 0;
        if (currentZonalBiomass <= 0) {
          return;
        }

        const convertedBiomass = Math.min(currentZonalBiomass, currentZonalBiomass * biomassToSpaceshipsRate * secondsMultiplier);
        if (convertedBiomass <= 1e-9) {
          return;
        }

        terraforming.zonalSurface.biomass.change(zoneName, -convertedBiomass);
        totalConvertedBiomass += convertedBiomass;
      });

      if (totalConvertedBiomass > 1e-9) {
        const bioshipsReason = registerRateSource(
          'life:bioships',
          getLifeText('ui.lifeDesigner.attributes.bioships.rateReason', 'Bioships')
        );
        const producedSpaceships = totalConvertedBiomass / BIOSHIP_BIOMASS_PER_SPACESHIP;
        resources.surface.biomass.modifyRate(-totalConvertedBiomass / secondsMultiplier, bioshipsReason, 'life');
        resources.special.spaceships.modifyRate(producedSpaceships / secondsMultiplier, bioshipsReason, 'life');
        resources.special.spaceships.increase(producedSpaceships);
      }
    }

    // --- Geological Burial Step (after growth/decay) ---
    const burialValue = design.geologicalBurial.getEffectiveValue();
    if (burialValue > 0 && secondsMultiplier > 0) {
      // Base burial rate is 0.01% per point per day
      let burialRatePerDay = burialValue * 0.0001;
      // If CO2 has run out, slow burial drastically as life recycles more efficiently
    const co2Amount = resources.atmospheric.carbonDioxide.value + (accumulatedChanges ? accumulatedChanges.atmospheric.carbonDioxide : 0);
      if (co2Amount <= 1) {
        burialRatePerDay = 0; // 10,000 times slower without CO2
      }

      zones.forEach(zoneName => {
        let currentZonalBiomass = terraforming.zonalSurface.biomass[zoneName] || 0;
        if (currentZonalBiomass > 0) {
          let burialAmount = currentZonalBiomass * burialRatePerDay * secondsMultiplier;
          burialAmount = Math.min(burialAmount, currentZonalBiomass); // Cannot bury more than exists

          if (burialAmount > 1e-9) { // Only apply if significant
            terraforming.zonalSurface.biomass.change(zoneName, -burialAmount);
            if (resources.surface.biomass) {
              resources.surface.biomass.modifyRate(
                -burialAmount / secondsMultiplier,
                getLocalizedRateSource('life:geologicalBurial', 'ui.resourceRates.sources.geologicalBurial', 'Geological Burial'),
                'life'
              );
            }
            accumulateSpecialPlanetaryMassImport(
              accumulatedSpecialChanges,
              getLocalizedRateSource('life:geologicalBurial', 'ui.resourceRates.sources.geologicalBurial', 'Geological Burial'),
              'organic',
              burialAmount,
              true,
              'life'
            );
          }
        }
      });
    }

    if (this.isBooleanFlagSet('surfaceFoodProduction')) {
      const biomassResource = resources.surface?.biomass;
      const foodResource = resources.colony?.food;
      const biomassAmount = biomassResource?.value || 0;

      if (foodResource && biomassAmount > 0) {
        const foodPerSecond = biomassAmount
          * terraformingParameters.gameplay.life.surfaceBiomassFoodPerTonPerSecond;
        foodResource.modifyRate(
          foodPerSecond,
          getLocalizedRateSource('life:surfaceBiomass', 'ui.resourceRates.sources.surfaceBiomass', 'Surface Biomass'),
          'life'
        );

        if (secondsMultiplier > 0) {
          if (accumulatedChanges) {
            accumulatedChanges.colony.food += foodPerSecond * secondsMultiplier;
          } else {
            foodResource.increase(foodPerSecond * secondsMultiplier);
          }
        }
      }
    }
  }


}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    LifeDesign,
    LifeDesigner,
    LifeManager,
    getActiveLifeDesignRequirements,
    getActiveLifeMetabolismProcess,
    formatMetabolismGrowthEquation,
  };
} else if (typeof window !== 'undefined') {
  window.LifeDesign = LifeDesign;
  window.LifeDesigner = LifeDesigner;
}

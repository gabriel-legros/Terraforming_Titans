if (typeof makeCollapsibleCard === 'undefined') {
  var makeCollapsibleCard = (typeof globalThis !== 'undefined' && globalThis.makeCollapsibleCard)
    ? globalThis.makeCollapsibleCard
    : null;
  try {
    if (!makeCollapsibleCard && typeof require === 'function') {
      ({ makeCollapsibleCard } = require('../ui-utils.js'));
    }
  } catch (e) {}
}

function getMirrorZones() {
  return getZones();
}

function getMirrorZonesWithFocus() {
  return getZones().concat(['focus']);
}

function getMirrorZonesWithAny() {
  return getZones().concat(['any']);
}

function getMirrorZonesWithFocusUnassigned() {
  return getZones().concat(['focus', 'unassigned']);
}

function getMirrorZonesWithFocusAny() {
  return getZones().concat(['focus', 'any']);
}

function getMirrorZonesWithFocusAnyUnassigned() {
  return getZones().concat(['focus', 'unassigned', 'any']);
}

function getSpaceMirrorText(path, fallback, vars) {
  try {
    return t(path, vars, fallback);
  } catch (error) {
    return fallback;
  }
}

function getSpaceMirrorZoneLabel(zone) {
  const keyMap = {
    tropical: 'ui.projects.spaceMirrorFacility.zones.tropical',
    temperate: 'ui.projects.spaceMirrorFacility.zones.temperate',
    polar: 'ui.projects.spaceMirrorFacility.zones.polar',
    focus: 'ui.projects.spaceMirrorFacility.zones.focus',
    unassigned: 'ui.projects.spaceMirrorFacility.zones.unassigned',
    any: 'ui.projects.spaceMirrorFacility.zones.any',
  };
  const fallbackMap = {
    tropical: 'Tropical',
    temperate: 'Temperate',
    polar: 'Polar',
    focus: 'Focusing',
    unassigned: 'Unassigned',
    any: 'Any Zone',
  };
  if (isAldersonDiskWorld()) {
    const diskFallbackMap = {
      tropical: 'Inner',
      temperate: 'Cent.',
      polar: 'Outer',
    };
    if (diskFallbackMap[zone]) {
      return getSpaceMirrorText(`ui.projects.spaceMirrorFacility.diskZones.${zone}`, diskFallbackMap[zone]);
    }
  }
  return getSpaceMirrorText(keyMap[zone] || '', fallbackMap[zone] || zone);
}

function normalizeMirrorOversightMode(mode) {
  return mode === 'day' || mode === 'night' || mode === 'flux' ? mode : 'average';
}

function normalizeMirrorOversightPriority(zone, priority) {
  const value = parseInt(priority, 10) || 1;
  const maximum = zone === 'focus' ? 5 : 3;
  return Math.max(1, Math.min(maximum, value));
}

function isMirrorOversightFluxMode(mode) {
  return normalizeMirrorOversightMode(mode) === 'flux';
}

function getMirrorOversightTargetDisplayValue(settings, zone) {
  const mode = normalizeMirrorOversightMode(settings?.tempMode?.[zone]);
  const rawTarget = Number(settings?.targets?.[zone]) || 0;
  if (isMirrorOversightFluxMode(mode)) return rawTarget;
  const baseTarget = rawTarget > 0 ? rawTarget : 293.15;
  const toDisp = (typeof toDisplayTemperature === 'function') ? toDisplayTemperature : (v => v);
  return toDisp(baseTarget);
}

function parseMirrorOversightTargetInputValue(settings, zone, rawValue) {
  const parsed = Number(rawValue);
  if (!Number.isFinite(parsed)) return 0;
  if (isMirrorOversightFluxMode(settings?.tempMode?.[zone])) return parsed;
  return gameSettings.useCelsius ? parsed + 273.15 : parsed;
}

function mergeSettingKeys(primary, secondary) {
  const keys = new Set(Object.keys(primary || {}));
  Object.keys(secondary || {}).forEach(key => keys.add(key));
  return Array.from(keys);
}

function getMirrorOversightProjectedState(settings) {
  if (!settings || !settings.advancedOversight) {
    return null;
  }
  return settings.lastProjectedTemperatureState || null;
}

function isSpaceMirrorFacilityFlagActive(flagId) {
  const project = projectManager.projects.spaceMirrorFacility;
  return !!(
    (projectManager.isBooleanFlagSet && projectManager.isBooleanFlagSet(flagId)) ||
    (project.isBooleanFlagSet && project.isBooleanFlagSet(flagId))
  );
}

// Mirror oversight controls
function createDefaultMirrorOversightSettings() {
  return {
    distribution: { tropical: 0, temperate: 0, polar: 0, focus: 0, unassigned: 0 },
    applyToLantern: true,
    useFinerControls: false,
    assignmentStep: { mirrors: 1, lanterns: 1 },
    advancedOversight: false,
    allowAvailableToHeat: true,
    targets: { tropical: 0, temperate: 0, polar: 0, water: 0 },
    waterMultiplier: 1000,
    tempMode: { tropical: 'average', temperate: 'average', polar: 'average' },
    priority: { tropical: 1, temperate: 1, polar: 1, focus: 1 },
    availableHeating: { mirrors: 0, lanterns: 0 },
    autoAssign: { tropical: false, temperate: false, polar: false, focus: false, any: false },
      assignments: {
        mirrors: { tropical: 0, temperate: 0, polar: 0, focus: 0, unassigned: 0, any: 0 },
        lanterns: { tropical: 0, temperate: 0, polar: 0, focus: 0, unassigned: 0, any: 0 },
        reversalMode: { tropical: false, temperate: false, polar: false, focus: false, any: false }
      }
  };
}

function getSignedMirrorAssignment(settings, zone) {
  return Number(settings?.assignments?.mirrors?.[zone]) || 0;
}

function getMirrorAssignmentCount(settings, zone) {
  return Math.abs(getSignedMirrorAssignment(settings, zone));
}

function isMirrorAssignmentReversed(settings, zone) {
  return getSignedMirrorAssignment(settings, zone) < 0;
}

function syncMirrorAssignmentMode(settings) {
  const mirrors = settings.assignments.mirrors || (settings.assignments.mirrors = {});
  const lanterns = settings.assignments.lanterns || (settings.assignments.lanterns = {});
  const reverse = settings.assignments.reversalMode || (
    settings.assignments.reversalMode = { tropical: false, temperate: false, polar: false, focus: false, any: false }
  );
  getMirrorZonesWithFocusAny().forEach(zone => {
    const signedValue = Number(mirrors[zone]) || 0;
    const zoneCanReverse = zone !== 'focus' && zone !== 'any';
    if (settings.advancedOversight) {
      if (signedValue < 0 && zoneCanReverse) {
        reverse[zone] = true;
        return;
      }
      if (zoneCanReverse && reverse[zone] && signedValue > 0) {
        mirrors[zone] = -signedValue;
        return;
      }
      reverse[zone] = false;
      mirrors[zone] = zoneCanReverse ? signedValue : Math.abs(signedValue);
      return;
    }

    const zoneReverse = signedValue < 0 || !!reverse[zone];
    reverse[zone] = zoneReverse;
    mirrors[zone] = Math.floor(Math.abs(signedValue));
    lanterns[zone] = Math.floor(Math.max(0, Number(lanterns[zone]) || 0));
  });

  if (settings.advancedOversight) {
    mirrors.any = 0;
    reverse.any = false;
  }
}

function releaseMirrorUnassignedAssignments(settings) {
  const mirrors = settings.assignments.mirrors || (settings.assignments.mirrors = {});
  const lanterns = settings.assignments.lanterns || (settings.assignments.lanterns = {});
  mirrors.unassigned = 0;
  lanterns.unassigned = 0;
}

function applyMirrorOversightSettings(settings, saved = {}, options = {}) {
  const savedDistribution = saved.distribution || {};
  Object.keys(savedDistribution).forEach(zone => {
    const v = Number(savedDistribution[zone]);
    settings.distribution[zone] = Number.isFinite(v) ? v : settings.distribution[zone];
  });
  if (Object.prototype.hasOwnProperty.call(saved, 'applyToLantern')) {
    settings.applyToLantern = !!saved.applyToLantern;
  }
  if (Object.prototype.hasOwnProperty.call(saved, 'useFinerControls')) {
    settings.useFinerControls = !!saved.useFinerControls;
  }
  if (settings.useFinerControls) {
    settings.applyToLantern = true;
  }

  const normalizeStep = (value) => {
    const num = Number(value);
    if (!Number.isFinite(num) || num <= 0) return 1;
    return Math.max(1, Math.floor(num));
  };
  const stepSource = saved.assignmentStep;
  if (stepSource && stepSource.constructor === Object) {
    if (Object.prototype.hasOwnProperty.call(stepSource, 'mirrors')) {
      settings.assignmentStep.mirrors = normalizeStep(stepSource.mirrors);
    }
    if (Object.prototype.hasOwnProperty.call(stepSource, 'lanterns')) {
      settings.assignmentStep.lanterns = normalizeStep(stepSource.lanterns);
    }
  } else if (stepSource !== undefined) {
    settings.assignmentStep.mirrors = normalizeStep(stepSource);
    settings.assignmentStep.lanterns = normalizeStep(stepSource);
  }
  if (Object.prototype.hasOwnProperty.call(saved, 'advancedOversight')) {
    settings.advancedOversight = !!saved.advancedOversight;
  }
  if (Object.prototype.hasOwnProperty.call(saved, 'allowAvailableToHeat')) {
    settings.allowAvailableToHeat = saved.allowAvailableToHeat !== false;
  }

  if (Object.prototype.hasOwnProperty.call(saved, 'waterMultiplier')) {
    const multiplier = Number(saved.waterMultiplier);
    settings.waterMultiplier = multiplier > 0 ? multiplier : 1000;
  }

  const savedTargets = saved.targets || {};
  Object.keys(savedTargets).forEach(key => {
    const v = Number(savedTargets[key]);
    settings.targets[key] = Number.isFinite(v) ? v : settings.targets[key];
  });

  const savedTempMode = saved.tempMode || {};
  Object.keys(savedTempMode).forEach(zone => {
    settings.tempMode[zone] = normalizeMirrorOversightMode(savedTempMode[zone]);
  });

  const savedPriority = saved.priority || {};
  Object.keys(savedPriority).forEach(zone => {
    settings.priority[zone] = normalizeMirrorOversightPriority(zone, savedPriority[zone]);
  });

  const savedAvailableHeating = saved.availableHeating || {};
  if (Object.prototype.hasOwnProperty.call(savedAvailableHeating, 'mirrors')) {
    const availableMirrorCount = Math.max(0, Number(savedAvailableHeating.mirrors) || 0);
    settings.availableHeating.mirrors = settings.advancedOversight
      ? availableMirrorCount
      : Math.floor(availableMirrorCount);
  }
  if (Object.prototype.hasOwnProperty.call(savedAvailableHeating, 'lanterns')) {
    const availableLanternCount = Math.max(0, Number(savedAvailableHeating.lanterns) || 0);
    settings.availableHeating.lanterns = settings.advancedOversight
      ? availableLanternCount
      : Math.floor(availableLanternCount);
  }

  const savedAuto = saved.autoAssign || {};
  Object.keys(savedAuto).forEach(zone => {
    settings.autoAssign[zone] = !!savedAuto[zone];
  });

  if (!settings.advancedOversight || options.restoreAdvancedAssignments === true) {
    const savedAssignments = saved.assignments || {};
    const savedMirrors = savedAssignments.mirrors || {};
    const savedLanterns = savedAssignments.lanterns || {};
    Object.keys(savedMirrors).forEach(zone => {
      const mv = Number(savedMirrors[zone]);
      settings.assignments.mirrors[zone] = Number.isFinite(mv) ? mv : settings.assignments.mirrors[zone];
    });
    Object.keys(savedLanterns).forEach(zone => {
      const lv = Number(savedLanterns[zone]);
      settings.assignments.lanterns[zone] = Number.isFinite(lv) ? lv : settings.assignments.lanterns[zone];
    });
    const savedReversal = savedAssignments.reversalMode || {};
    Object.keys(savedReversal).forEach(zone => {
      settings.assignments.reversalMode[zone] = !!savedReversal[zone];
    });
  }
  settings.lastProjectedTemperatureState = options.restoreProjectedState === false
    ? null
    : (saved.lastProjectedTemperatureState || null);

  syncMirrorAssignmentMode(settings);
  if (settings.useFinerControls || settings.advancedOversight) {
    releaseMirrorUnassignedAssignments(settings);
  }

  return settings;
}

function applyMirrorOversightTravelSettings(settings, saved = {}) {
  const savedTargets = saved.targets || {};
  mergeSettingKeys(settings.targets, savedTargets).forEach(key => {
    const v = Number(savedTargets[key]);
    settings.targets[key] = Number.isFinite(v) ? v : settings.targets[key];
  });

  const savedTempMode = saved.tempMode || {};
  mergeSettingKeys(settings.tempMode, savedTempMode).forEach(zone => {
    settings.tempMode[zone] = normalizeMirrorOversightMode(savedTempMode[zone]);
  });

  const savedPriority = saved.priority || {};
  mergeSettingKeys(settings.priority, savedPriority).forEach(zone => {
    settings.priority[zone] = normalizeMirrorOversightPriority(zone, savedPriority[zone]);
  });

  settings.allowAvailableToHeat = saved.allowAvailableToHeat !== false;

  return settings;
}

function buildMirrorOversightTravelSnapshot(settings) {
  return {
    applyToLantern: settings.applyToLantern,
    useFinerControls: settings.useFinerControls,
    assignmentStep: { ...settings.assignmentStep },
    advancedOversight: settings.advancedOversight,
    allowAvailableToHeat: settings.allowAvailableToHeat,
    targets: { ...settings.targets },
    tempMode: { ...settings.tempMode },
    priority: { ...settings.priority },
    waterMultiplier: settings.waterMultiplier,
    autoAssign: { ...settings.autoAssign },
  };
}

function buildMirrorOversightAutomationSnapshot(settings) {
  const snapshot = JSON.parse(JSON.stringify(settings || {}));
  delete snapshot.availableHeating;
  delete snapshot.lastProjectedTemperatureState;
  delete snapshot.lastSolution;
  return snapshot;
}

function getQuickBuildCount(building, buildCount) {
  const count = buildCount || 1;
  if (!gameSettings.roundBuildingConstruction) {
    return count;
  }
  return getRoundedBuildCount(building.count, count);
}

function syncQuickBuildCount(quickBuild, structureName) {
  quickBuild.count = selectedBuildCounts[structureName] || quickBuild.count || 1;
}

function getFacilityResourceFactor(building) {
  const base = Number.isFinite(building?._baseProductivity)
    ? building._baseProductivity
    : building?.productivity;
  if (!Number.isFinite(base)) return 1;
  return Math.max(0, Math.min(1, base));
}

function getFacilityProductionFactor(building) {
  if (!building) return 1;
  const factor = building.getEffectiveProductionMultiplier();
  return Number.isFinite(factor) ? factor : 1;
}

function getLanternPowerPerBuilding(lantern) {
  if (!lantern) return 0;
  return (lantern.powerPerBuilding || 0) * getFacilityResourceFactor(lantern) * getFacilityProductionFactor(lantern);
}

function canControlLanternDayNightCycle() {
  if (typeof terraforming === 'undefined' || !terraforming.celestialParameters) return false;
  return terraforming.celestialParameters.rogue === true
    || projectManager?.projects?.artificialSky?.isCompleted === true;
}

function syncLanternDayNightPeriod(project) {
  const celestial = terraforming.celestialParameters;
  const period = project.lanternDayNightPeriod === null
    ? (celestial.rogue
      ? (project.lanternDayNightFallbackPeriod || celestial.dayNightPeriod || celestial.rotationPeriod || 24)
      : (celestial.rotationPeriod || celestial.spinPeriod || 24))
    : project.lanternDayNightPeriod;
  if (celestial.dayNightPeriod === period) return;

  celestial.dayNightPeriod = period;
  const durationData = rotationPeriodToDuration(period);
  const progress = dayNightCycle.getDayProgress();
  dayNightCycle.dayDuration = durationData.duration;
  dayNightCycle.nightDuration = durationData.duration;
  dayNightCycle.rotationDirection = durationData.direction;
  dayNightCycle.setDayProgress(progress);
}

function isLanternMirrorFacilityAvailable() {
  const lantern = buildings.hyperionLantern;
  return !!(lantern
    && lantern.unlocked
    && !lantern.permanentlyDisabled
    && !(lantern.isBooleanFlagSet && lantern.isBooleanFlagSet('disableMirrorFacilityActivation')));
}

function canShowLanternMirrorFacilityStatus(project) {
  const lantern = buildings.hyperionLantern;
  return !!(project.isBooleanFlagSet('hyperionLanternFacilityAccess')
    && lantern
    && !lantern.permanentlyDisabled
    && !(lantern.isBooleanFlagSet && lantern.isBooleanFlagSet('disableMirrorFacilityActivation')));
}

var mirrorOversightSettings = null;

function attachProjectInfoTooltips(rootElement) {
  if (!rootElement) return;
  rootElement.querySelectorAll('.info-tooltip-icon[data-tooltip-text]').forEach(icon => {
    attachDynamicInfoTooltip(icon, icon.getAttribute('data-tooltip-text') || '');
  });
}

function clearQuickBuildCost(element) {
  if (!element) return;
  cleanupDynamicTooltipsIn(element);
  element.textContent = '';
  element.dataset.keys = '';
  element._list = null;
  element._spans = null;
}

function updateQuickBuildCostDisplay(element, building, buildCount) {
  if (!element || !building) {
    clearQuickBuildCost(element);
    return;
  }

  if (!building.getEffectiveCost) {
    clearQuickBuildCost(element);
    return;
  }

  const effectiveCost = building.getEffectiveCost(buildCount);
  const items = [];

  for (const category in effectiveCost) {
    const categoryCost = effectiveCost[category];
    for (const resource in categoryCost) {
      items.push({
        key: `${category}.${resource}`,
        label: resources[category][resource].displayName,
        required: categoryCost[resource],
        available: resources?.[category]?.[resource]?.value ?? 0,
      });
    }
  }

  if (!items.length) {
    clearQuickBuildCost(element);
    return;
  }

  const keyString = items.map(item => item.key).sort().join(',');
  if (element.dataset.keys !== keyString) {
    element.dataset.keys = keyString;
    element.textContent = '';
    let labelNode = element._labelNode;
    if (!labelNode) {
      labelNode = document.createElement('strong');
      element._labelNode = labelNode;
    }
    labelNode.textContent = getSpaceMirrorText('ui.projects.cost', 'Cost:');
    element.appendChild(labelNode);
    const list = document.createElement('span');
    element._list = list;
    element._spans = new Map();
    element.appendChild(list);
    items.forEach((item, idx) => {
      const span = document.createElement('span');
      span._costTextNode = document.createElement('span');
      span.appendChild(span._costTextNode);
      element._spans.set(item.key, span);
      list.appendChild(span);
      if (idx < items.length - 1) {
        list.appendChild(document.createTextNode(', '));
      }
    });
  }

  items.forEach(item => {
    const span = element._spans.get(item.key);
    if (!span) return;
    const text = `${item.label}: ${formatNumber(item.required, true)}`;
    if (span._costTextNode.textContent !== text) {
      span._costTextNode.textContent = text;
    }
    const tooltipLines = [
      getSpaceMirrorText('ui.projects.costTooltip.required', 'Required: {value}', {
        value: formatNumber(item.required, true)
      }),
      getSpaceMirrorText('ui.projects.costTooltip.colonyAvailable', 'Colony available: {value}', {
        value: formatNumber(item.available, true)
      })
    ];
    const hasEnough = item.available >= item.required;
    syncCostExplanationTooltip(span, tooltipLines.join('\n'), !hasEnough);
    const color = hasEnough ? '' : 'red';
    if (span.style.color !== color) {
      span.style.color = color;
    }
  });
}

function applyFacilityActivationChange(building, delta) {
  adjustStructureActivation(building, delta);
  disableAutoActive(building);
  updateBuildingDisplay(buildings);
}

var SpaceMirrorAdvancedOversightModule = (typeof globalThis !== 'undefined' && globalThis.SpaceMirrorAdvancedOversight)
  ? globalThis.SpaceMirrorAdvancedOversight
  : null;
try {
  if (!SpaceMirrorAdvancedOversightModule && typeof require === 'function') {
    ({ SpaceMirrorAdvancedOversight: SpaceMirrorAdvancedOversightModule } = require('./SpaceMirrorAdvancedOversight.js'));
  }
} catch (e) {}




function setMirrorDistribution(zone, value) {
  const dist = mirrorOversightSettings.distribution;
  const v = Math.max(0, Math.min(100, Math.round(Number(value) || 0))) / 100;

  const explicitZones = getMirrorZonesWithFocusUnassigned();
  const clamp01 = (n) => Math.max(0, Math.min(1, n));
  const sumExplicit = () => explicitZones.reduce((s, z) => s + (dist[z] || 0), 0);

  const reduceExplicit = (donors, amount) => {
    let remaining = amount;
    for (const donor of donors) {
      if (remaining <= 0) break;
      const cur = clamp01(dist[donor] || 0);
      if (cur <= 0) continue;
      const take = Math.min(cur, remaining);
      dist[donor] = cur - take;
      remaining -= take;
    }
  };

  if (zone === 'any') {
    const desiredAny = v;
    const desiredExplicitSum = 1 - desiredAny;
    const currentExplicitSum = sumExplicit();

    if (desiredExplicitSum < currentExplicitSum) {
      const toRemove = currentExplicitSum - desiredExplicitSum;
      const zonal = getZones()
        .slice()
        .sort((a, b) => (dist[b] || 0) - (dist[a] || 0));
      reduceExplicit(['unassigned', 'focus', ...zonal], toRemove);
    } else if (desiredExplicitSum > currentExplicitSum) {
      const toAdd = desiredExplicitSum - currentExplicitSum;
      const committed = getMirrorZonesWithFocus();
      const committedSum = committed.reduce((s, z) => s + (dist[z] || 0), 0);
      if (committedSum > 0) {
        committed.forEach(z => {
          dist[z] = (dist[z] || 0) + toAdd * ((dist[z] || 0) / committedSum);
        });
      } else {
        dist.unassigned = (dist.unassigned || 0) + toAdd;
      }
    }
  } else if (explicitZones.includes(zone)) {
    const prev = clamp01(dist[zone] || 0);
    dist[zone] = v;
    const total = sumExplicit();
    if (total > 1) {
      const excess = total - 1;
      const zonalDonors = getZones()
        .filter(z => z !== zone)
        .sort((a, b) => (dist[b] || 0) - (dist[a] || 0));
      const donors = [];
      if (zone !== 'unassigned') donors.push('unassigned');
      donors.push(...zonalDonors);
      if (zone !== 'focus') donors.push('focus');
      reduceExplicit(donors.filter(d => d !== zone), excess);
    } else if (v < prev) {
      // Leaving slack goes back to Any Zone (implicit), not Unassigned.
    }
  } else {
    return;
  }

  explicitZones.forEach(z => { dist[z] = clamp01(dist[z] || 0); });
  const total = sumExplicit();
  if (total > 1) {
    const excess = total - 1;
    const zonal = getZones()
      .slice()
      .sort((a, b) => (dist[b] || 0) - (dist[a] || 0));
    reduceExplicit(['unassigned', ...zonal, 'focus'], excess);
  }

  updateMirrorOversightUI();
}

function resetMirrorOversightSettings() {
  mirrorOversightSettings.distribution.tropical = 0;
  mirrorOversightSettings.distribution.temperate = 0;
  mirrorOversightSettings.distribution.polar = 0;
  mirrorOversightSettings.distribution.focus = 0;
  mirrorOversightSettings.distribution.unassigned = 0;
  mirrorOversightSettings.applyToLantern = true;
  mirrorOversightSettings.useFinerControls = false;
  mirrorOversightSettings.assignmentStep = { mirrors: 1, lanterns: 1 };
  mirrorOversightSettings.advancedOversight = false;
  mirrorOversightSettings.allowAvailableToHeat = true;
  mirrorOversightSettings.targets = { tropical: 0, temperate: 0, polar: 0, water: 0 };
  mirrorOversightSettings.waterMultiplier = 1000;
  mirrorOversightSettings.tempMode = { tropical: 'average', temperate: 'average', polar: 'average' };
  mirrorOversightSettings.priority = { tropical: 1, temperate: 1, polar: 1, focus: 1 };
  mirrorOversightSettings.availableHeating = { mirrors: 0, lanterns: 0 };
  mirrorOversightSettings.autoAssign = { tropical: false, temperate: false, polar: false, focus: false, any: false };
  mirrorOversightSettings.assignments.mirrors = { tropical: 0, temperate: 0, polar: 0, focus: 0, unassigned: 0, any: 0 };
  mirrorOversightSettings.assignments.lanterns = { tropical: 0, temperate: 0, polar: 0, focus: 0, unassigned: 0, any: 0 };
  mirrorOversightSettings.assignments.reversalMode = { tropical: false, temperate: false, polar: false, focus: false, any: false };
  mirrorOversightSettings.lastProjectedTemperatureState = null;
  syncMirrorAssignmentMode(mirrorOversightSettings);
  updateMirrorOversightUI();
}

function distributeAssignmentsFromSliders(type) {
  if (typeof buildings === 'undefined') return;
  const dist = mirrorOversightSettings.distribution || {};
  const total = type === 'mirrors'
    ? (Number.isFinite(buildings.spaceMirror?.activeNumber)
      ? buildings.spaceMirror.activeNumber
      : (typeof buildingCountToNumber === 'function'
        ? buildingCountToNumber(buildings.spaceMirror?.active)
        : Math.max(0, Math.floor(Number(buildings.spaceMirror?.active) || 0))))
    : (Number.isFinite(buildings.hyperionLantern?.activeNumber)
      ? buildings.hyperionLantern.activeNumber
      : (typeof buildingCountToNumber === 'function'
        ? buildingCountToNumber(buildings.hyperionLantern?.active)
        : Math.max(0, Math.floor(Number(buildings.hyperionLantern?.active) || 0))));
  const sliderZones = getMirrorZonesWithFocusUnassigned();
  const assignmentZones = getMirrorZonesWithFocus();
  const raw = assignmentZones.map(z => ({ zone: z, value: total * Math.max(0, dist[z] || 0) }));
  if (!mirrorOversightSettings.advancedOversight) {
    const usedPerc = sliderZones.reduce((s, z) => s + (dist[z] || 0), 0);
    const globalPerc = Math.max(0, 1 - usedPerc);
    raw.push({ zone: 'any', value: total * globalPerc });
  }
  const assignments = {};
  let used = 0;
  raw.forEach(r => {
    assignments[r.zone] = Math.floor(r.value);
    used += assignments[r.zone];
  });
  let remaining = Math.max(0, total - used);
  raw.sort((a, b) => (b.value % 1) - (a.value % 1));
  for (const r of raw) {
    if (remaining <= 0) break;
    assignments[r.zone] += 1;
    remaining--;
  }
  if (mirrorOversightSettings.advancedOversight) assignments.any = 0;
  assignments.unassigned = 0;
  mirrorOversightSettings.assignments[type] = assignments;
  distributeAutoAssignments(type);
}

function distributeAutoAssignments(type) {
  if (typeof buildings === 'undefined') return;
  const zones = getMirrorZonesWithFocus();
  if (!mirrorOversightSettings.advancedOversight) zones.push('any');
  const total = type === 'mirrors'
    ? (Number.isFinite(buildings.spaceMirror?.activeNumber)
      ? buildings.spaceMirror.activeNumber
      : (typeof buildingCountToNumber === 'function'
        ? buildingCountToNumber(buildings.spaceMirror?.active)
        : Math.max(0, Math.floor(Number(buildings.spaceMirror?.active) || 0))))
    : (Number.isFinite(buildings.hyperionLantern?.activeNumber)
      ? buildings.hyperionLantern.activeNumber
      : (typeof buildingCountToNumber === 'function'
        ? buildingCountToNumber(buildings.hyperionLantern?.active)
        : Math.max(0, Math.floor(Number(buildings.hyperionLantern?.active) || 0))));
  const assignments = mirrorOversightSettings.assignments[type];
  zones.forEach(z => {
    if (mirrorOversightSettings.autoAssign[z]) assignments[z] = 0;
  });
  let used = zones.reduce((s, z) => s + Math.max(0, assignments[z] || 0), 0);
  let remaining = Math.max(0, total - used);
  const activeZones = zones.filter(z => mirrorOversightSettings.autoAssign[z]);
  if (activeZones.length && remaining > 0) {
    if (!mirrorOversightSettings.advancedOversight && mirrorOversightSettings.autoAssign.any) {
      const dist = mirrorOversightSettings.distribution || {};
      const globalPerc = Math.max(0, 1 - ((dist.tropical || 0) + (dist.temperate || 0) + (dist.polar || 0) + (dist.focus || 0)));
      if (activeZones.length === 1) {
        assignments.any += remaining;
        remaining = 0;
      } else {
        const target = Math.round(total * globalPerc);
        const add = Math.min(remaining, Math.max(0, target - assignments.any));
        assignments.any += add;
        remaining -= add;
      }
    }
    const otherZones = activeZones.filter(z => z !== 'any');
    if (otherZones.length && remaining > 0) {
      const base = Math.floor(remaining / otherZones.length);
      otherZones.forEach(z => {
        assignments[z] += base;
      });
      remaining -= base * otherZones.length;
      for (const z of otherZones) {
        if (remaining <= 0) break;
        assignments[z] += 1;
        remaining--;
      }
    }
  }
}

function toggleFinerControls(enabled) {
  mirrorOversightSettings.useFinerControls = enabled;
  if (enabled) {
    mirrorOversightSettings.applyToLantern = true;
    distributeAssignmentsFromSliders('mirrors');
    distributeAssignmentsFromSliders('lanterns');
    releaseMirrorUnassignedAssignments(mirrorOversightSettings);
  }
  updateMirrorOversightUI();
}

function sanitizeMirrorDistribution() {
  const dist = mirrorOversightSettings.distribution;
  const zones = getMirrorZonesWithFocusUnassigned();
  let total = 0;
  let changed = false;

  zones.forEach(zone => {
    let v = dist[zone];
    if (v < 0) {
      v = 0;
      changed = true;
    } else if (v > 1) {
      v = 1;
      changed = true;
    }
    dist[zone] = v;
    total += v;
  });

  if (total > 1) {
    changed = true;
    if (total > 1) {
      let excess = total - 1;
      zones
        .slice()
        .sort((a, b) => dist[b] - dist[a])
        .forEach(zone => {
          if (excess <= 0) return;
          const reduce = Math.min(dist[zone], excess);
          dist[zone] -= reduce;
          excess -= reduce;
        });
    } else {
      let deficit = 1 - total;
      zones
        .slice()
        .sort((a, b) => dist[b] - dist[a])
        .forEach(zone => {
          if (deficit <= 0) return;
          const add = Math.min(1 - dist[zone], deficit);
          dist[zone] += add;
          deficit -= add;
        });
    }
  }

  if (changed && typeof updateMirrorOversightUI === 'function') {
    updateMirrorOversightUI();
  }
}

function updateAssignmentDisplays() {
  const types = ['mirrors', 'lanterns'];
  const zones = getMirrorZonesWithFocusAny();
  types.forEach(type => {
    zones.forEach(zone => {
      const el = document.getElementById(`${type}-assign-${zone}`);
      if (el) {
        const value = type === 'mirrors'
          ? getMirrorAssignmentCount(mirrorOversightSettings, zone)
          : (mirrorOversightSettings.assignments[type][zone] || 0);
        el.textContent = formatBuildingCount(value);
      }
    });

    const availableEl = document.getElementById(`available-${type}`);
    if (availableEl) {
      const total = type === 'mirrors'
        ? (Number.isFinite(buildings?.spaceMirror?.activeNumber)
          ? buildings.spaceMirror.activeNumber
          : (typeof buildingCountToNumber === 'function'
            ? buildingCountToNumber(buildings?.spaceMirror?.active)
            : Math.max(0, Math.floor(Number(buildings?.spaceMirror?.active) || 0))))
        : (Number.isFinite(buildings?.hyperionLantern?.activeNumber)
          ? buildings.hyperionLantern.activeNumber
          : (typeof buildingCountToNumber === 'function'
            ? buildingCountToNumber(buildings?.hyperionLantern?.active)
            : Math.max(0, Math.floor(Number(buildings?.hyperionLantern?.active) || 0))));
      const assigned = zones.reduce((s, z) => s + (
        type === 'mirrors'
          ? getMirrorAssignmentCount(mirrorOversightSettings, z)
          : (mirrorOversightSettings.assignments[type][z] || 0)
      ), 0);
      availableEl.textContent = formatBuildingCount(Math.max(0, total - assigned));
    }
  });
  types.forEach(type => {
    const step = mirrorOversightSettings.assignmentStep?.[type] || 1;
    const stepEl = document.querySelector(`.assignment-step-display[data-type="${type}"]`);
    if (stepEl) stepEl.textContent = `x${formatNumber(step, true)}`;
  });

  zones.forEach(zone => {
    types.forEach(type => {
      const step = mirrorOversightSettings.assignmentStep?.[type] || 1;
      const plusBtn = document.querySelector(`.assign-plus[data-type="${type}"][data-zone="${zone}"]`);
      if (plusBtn) plusBtn.textContent = `+${formatNumber(step, true)}`;
      const minusBtn = document.querySelector(`.assign-minus[data-type="${type}"][data-zone="${zone}"]`);
      if (minusBtn) minusBtn.textContent = `-${formatNumber(step, true)}`;
    });
    const checkbox = document.querySelector(`.reversal-checkbox[data-zone="${zone}"]`);
    if (checkbox) {
      checkbox.checked = mirrorOversightSettings.advancedOversight
        ? isMirrorAssignmentReversed(mirrorOversightSettings, zone)
        : !!mirrorOversightSettings.assignments.reversalMode[zone];
    }
  });
}


// Toggle Advanced Oversight mode: uses assignments, hides 'any', and seeds default targets
function toggleAdvancedOversight(enable) {
  const wasAdvanced = !!mirrorOversightSettings.advancedOversight;
  mirrorOversightSettings.advancedOversight = !!enable;
  mirrorOversightSettings.availableHeating.mirrors = 0;
  mirrorOversightSettings.availableHeating.lanterns = 0;
  syncMirrorAssignmentMode(mirrorOversightSettings);
  if (enable) {
    mirrorOversightSettings.useFinerControls = true;
    mirrorOversightSettings.autoAssign.any = false;
    mirrorOversightSettings.autoAssign.tropical = false;
    mirrorOversightSettings.autoAssign.temperate = false;
    mirrorOversightSettings.autoAssign.polar = false;
    mirrorOversightSettings.autoAssign.focus = false;
    if (mirrorOversightSettings.assignments?.mirrors) mirrorOversightSettings.assignments.mirrors.any = 0;
    if (mirrorOversightSettings.assignments?.lanterns) mirrorOversightSettings.assignments.lanterns.any = 0;
    const defK = 293.15;
    if (!mirrorOversightSettings.targets || typeof mirrorOversightSettings.targets !== 'object') {
      mirrorOversightSettings.targets = { tropical: defK, temperate: defK, polar: defK, water: 0 };
    } else {
      if (!mirrorOversightSettings.targets.tropical) mirrorOversightSettings.targets.tropical = defK;
      if (!mirrorOversightSettings.targets.temperate) mirrorOversightSettings.targets.temperate = defK;
      if (!mirrorOversightSettings.targets.polar) mirrorOversightSettings.targets.polar = defK;
      if (!mirrorOversightSettings.targets.water) mirrorOversightSettings.targets.water = 0;
    }
    if (!mirrorOversightSettings.tempMode || typeof mirrorOversightSettings.tempMode !== 'object') {
      mirrorOversightSettings.tempMode = { tropical: 'average', temperate: 'average', polar: 'average' };
    } else {
      if (!mirrorOversightSettings.tempMode.tropical) mirrorOversightSettings.tempMode.tropical = 'average';
      if (!mirrorOversightSettings.tempMode.temperate) mirrorOversightSettings.tempMode.temperate = 'average';
      if (!mirrorOversightSettings.tempMode.polar) mirrorOversightSettings.tempMode.polar = 'average';
    }
  } else if (wasAdvanced) {
    mirrorOversightSettings.useFinerControls = true;
    mirrorOversightSettings.lastProjectedTemperatureState = null;
  }
  syncMirrorAssignmentMode(mirrorOversightSettings);
  if (typeof updateMirrorOversightUI === 'function') updateMirrorOversightUI();
}

function initializeMirrorOversightUI(container) {
  if (!container) return;
  const div = document.createElement('div');
  div.id = 'mirror-oversight-container';
  div.classList.add('mirror-oversight-card');
  div.style.display = 'none';

  div.innerHTML = `
    <div class="card-header">
      <span class="card-title">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.oversight.title', 'Mirror Oversight')}</span>
      <span class="info-tooltip-icon" data-tooltip-text="${getSpaceMirrorText('ui.projects.spaceMirrorFacility.oversight.tooltip', 'Distribute mirror focus among zones.')}"></span>
    </div>
    <div class="card-body">
      <div id="mirror-oversight-sliders">
      <div class="control-group">
        <label for="mirror-oversight-tropical">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.oversight.sliderLabels.tropical', 'Trop.:')}</label>
        <input type="range" id="mirror-oversight-tropical" min="0" max="100" step="1" value="0">
        <span id="mirror-oversight-tropical-value" class="slider-value">0%</span>
        <input type="checkbox" id="mirror-oversight-tropical-reverse" class="slider-reversal-checkbox" data-zone="tropical" style="display:none;">
        <label for="mirror-oversight-tropical-reverse" class="slider-reverse-label" style="display:none;">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.common.reverse', 'Reverse')}</label>
      </div>
      <div class="control-group">
        <label for="mirror-oversight-temperate">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.oversight.sliderLabels.temperate', 'Temp.:')}</label>
        <input type="range" id="mirror-oversight-temperate" min="0" max="100" step="1" value="0">
        <span id="mirror-oversight-temperate-value" class="slider-value">0%</span>
        <input type="checkbox" id="mirror-oversight-temperate-reverse" class="slider-reversal-checkbox" data-zone="temperate" style="display:none;">
        <label for="mirror-oversight-temperate-reverse" class="slider-reverse-label" style="display:none;">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.common.reverse', 'Reverse')}</label>
      </div>
      <div class="control-group">
        <label for="mirror-oversight-polar">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.oversight.sliderLabels.polar', 'Polar:')}</label>
        <input type="range" id="mirror-oversight-polar" min="0" max="100" step="1" value="0">
        <span id="mirror-oversight-polar-value" class="slider-value">0%</span>
        <input type="checkbox" id="mirror-oversight-polar-reverse" class="slider-reversal-checkbox" data-zone="polar" style="display:none;">
        <label for="mirror-oversight-polar-reverse" class="slider-reverse-label" style="display:none;">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.common.reverse', 'Reverse')}</label>
      </div>
      <div class="control-group">
        <label for="mirror-oversight-any">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.zones.any', 'Any Zone')}:</label>
        <input type="range" id="mirror-oversight-any" min="0" max="100" step="1" value="100">
        <span id="mirror-oversight-any-value" class="slider-value">100%</span>
        <input type="checkbox" id="mirror-oversight-any-reverse" class="slider-reversal-checkbox" data-zone="any" style="display:none;">
        <label for="mirror-oversight-any-reverse" class="slider-reverse-label" style="display:none;">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.common.reverse', 'Reverse')}</label>
      </div>
      <div id="mirror-oversight-focus-group" class="control-group" style="display:none;">
        <label for="mirror-oversight-focus">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.zones.focus', 'Focusing')}:<span class="info-tooltip-icon" data-tooltip-text="${getSpaceMirrorText('ui.projects.spaceMirrorFacility.oversight.focusingTooltip', 'Concentrate mirror and lantern energy to melt surface ice into liquid water. Melt is spread between zones in proportion to the surface ice in each zone. With Phase Change Heat enabled, the calculation includes warming the resulting meltwater to each local zone temperature.')}">&#9432;</span></label>
        <input type="range" id="mirror-oversight-focus" min="0" max="100" step="1" value="0">
        <span id="mirror-oversight-focus-value" class="slider-value">0%</span>
        <input type="checkbox" id="mirror-oversight-focus-reverse" class="slider-reversal-checkbox" data-zone="focus" style="display:none; visibility:hidden;">
        <label for="mirror-oversight-focus-reverse" class="slider-reverse-label" style="display:none; visibility:hidden;">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.common.reverse', 'Reverse')}</label>
      </div>
      <div class="control-group">
        <label for="mirror-oversight-unassigned">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.zones.unassigned', 'Unassigned')}:</label>
        <input type="range" id="mirror-oversight-unassigned" min="0" max="100" step="1" value="0">
        <span id="mirror-oversight-unassigned-value" class="slider-value">0%</span>
        <input type="checkbox" id="mirror-oversight-unassigned-reverse" class="slider-reversal-checkbox" data-zone="unassigned" style="display:none; visibility:hidden;">
        <label for="mirror-oversight-unassigned-reverse" class="slider-reverse-label" style="display:none; visibility:hidden;">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.common.reverse', 'Reverse')}</label>
      </div>
      </div>
      <div id="mirror-oversight-lantern-div" class="control-group">
        <span id="mirror-oversight-lantern-fields">
          <input type="checkbox" id="mirror-oversight-lantern">
          <label for="mirror-oversight-lantern">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.oversight.applyToLantern', 'Apply Oversight to Hyperion Lantern')}</label>
          <span class="info-tooltip-icon" data-tooltip-text="${getSpaceMirrorText('ui.projects.spaceMirrorFacility.oversight.applyToLanternTooltip', 'Lets mirror oversight assign Hyperion Lanterns alongside mirrors. Lanterns only add heat and cannot cool zones.')}">&#9432;</span>
        </span>
      </div>
    </div>
  `;
  if (typeof makeCollapsibleCard === 'function') makeCollapsibleCard(div);

  const sliders = {
    tropical: div.querySelector('#mirror-oversight-tropical'),
    temperate: div.querySelector('#mirror-oversight-temperate'),
    polar: div.querySelector('#mirror-oversight-polar'),
    any: div.querySelector('#mirror-oversight-any'),
    focus: div.querySelector('#mirror-oversight-focus'),
    unassigned: div.querySelector('#mirror-oversight-unassigned'),
  };
  Object.keys(sliders).forEach(zone => {
    sliders[zone].addEventListener('input', () => {
      setMirrorDistribution(zone, Number(sliders[zone].value) || 0);
    });
  });

  const sliderReverse = {
    tropical: div.querySelector('#mirror-oversight-tropical-reverse'),
    temperate: div.querySelector('#mirror-oversight-temperate-reverse'),
    polar: div.querySelector('#mirror-oversight-polar-reverse'),
    any: div.querySelector('#mirror-oversight-any-reverse'),
  };
  Object.keys(sliderReverse).forEach(zone => {
    const box = sliderReverse[zone];
    if (!box) return;
      if (!mirrorOversightSettings.assignments.reversalMode) {
        mirrorOversightSettings.assignments.reversalMode = { tropical: false, temperate: false, polar: false, focus: false, any: false };
      }
    box.checked = !!mirrorOversightSettings.assignments.reversalMode[zone];
    box.addEventListener('change', () => {
      mirrorOversightSettings.assignments.reversalMode[zone] = box.checked;
      updateZonalFluxTable();
    });
  });

  const lanternCheckbox = div.querySelector('#mirror-oversight-lantern');
  lanternCheckbox.checked = mirrorOversightSettings.applyToLantern;
  lanternCheckbox.addEventListener('change', () => {
    mirrorOversightSettings.applyToLantern = lanternCheckbox.checked;
    if (mirrorOversightSettings.useFinerControls) {
      mirrorOversightSettings.applyToLantern = true;
    }
    updateMirrorOversightUI();
  });

  // Get the card body element
  const cardBody = div.querySelector('.card-body');

  // Advanced Oversight checkbox and controls (same line as lantern checkbox)
  const lanternDivInit = div.querySelector('#mirror-oversight-lantern-div');
  const advDiv = document.createElement('div');
  advDiv.id = 'mirror-advanced-oversight-div';
  advDiv.className = 'control-group';
  advDiv.style.display = 'none';
  advDiv.innerHTML = `
    <input type="checkbox" id="mirror-advanced-oversight">
    <label for="mirror-advanced-oversight">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.advanced.title', 'Advanced Oversight')}</label>
    <span class="info-tooltip-icon" data-tooltip-text="${getSpaceMirrorText('ui.projects.spaceMirrorFacility.advanced.titleTooltip', 'Unlocks target-based control: set temperature or flux targets per zone and a water melt target. Zonal targets use priorities 1 to 3, available heating uses priority 4.5, and melting can use priorities 1 to 5. Lower numbers are assigned first.')}">&#9432;</span>
    <input type="checkbox" id="mirror-allow-available-heat" style="margin-left:12px;">
    <label for="mirror-allow-available-heat">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.advanced.allowAvailableToHeat', 'Allow available to heat')}</label>
    <span class="info-tooltip-icon" data-tooltip-text="${getSpaceMirrorText('ui.projects.spaceMirrorFacility.advanced.allowAvailableToHeatTooltip', 'Uses only as many available mirrors and lanterns as can help warm zones toward their temperature trend. With Advanced Oversight, this always runs at priority 4.5: Melt priority 4 runs before it, while Melt priority 5 receives the remaining facility capacity.')}">&#9432;</span>
  `;
  if (lanternDivInit) {
    lanternDivInit.style.display = 'flex';
    lanternDivInit.style.alignItems = 'center';
    lanternDivInit.style.gap = '12px';
    lanternDivInit.style.flexWrap = 'nowrap';
    lanternDivInit.insertAdjacentElement('beforeend', advDiv);
  }

  const advancedControls = document.createElement('div');
  advancedControls.id = 'advanced-oversight-controls';
  advancedControls.style.display = 'none';
  advancedControls.innerHTML = `
    <div class="control-group">
      <span class="control-label" style="font-weight:600;">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.advanced.targetsPriority', 'Targets & Priority')}</span>
      <span class="info-tooltip-icon" data-tooltip-text="${getSpaceMirrorText('ui.projects.spaceMirrorFacility.advanced.targetsPriorityTooltip', 'Set temperature targets in the current unit or flux targets in W/m^2 for each zone, plus a water melt target when focusing. Zonal targets use priorities 1 to 3. Melt uses priorities 1 to 5. Lower numbers are assigned first.')}">&#9432;</span>
    </div>
    <div class="stats-grid three-col" style="row-gap:8px;">
      <div class="stat-item" data-zone="tropical" style="display:flex; gap:8px; align-items:center;">
        <label class="stat-label" for="adv-target-tropical">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.oversight.sliderLabels.tropical', 'Trop.')}</label>
        <input type="number" id="adv-target-tropical" class="stat-value" step="0.1" value="0" style="font-size:12px; width:60px;">
        <select id="adv-timing-tropical" class="stat-value mirror-oversight-select-small mirror-oversight-select-timing">
          <option value="average">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.advanced.average', 'Average')}</option>
          <option value="day">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.advanced.day', 'Day')}</option>
          <option value="night">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.advanced.night', 'Night')}</option>
          <option value="flux">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.advanced.flux', 'Flux')}</option>
        </select>
        <select id="adv-priority-tropical" class="stat-value mirror-oversight-select-small mirror-oversight-select-priority">
          <option>1</option><option>2</option><option>3</option>
        </select>
      </div>
      <div class="stat-item" data-zone="temperate" style="display:flex; gap:8px; align-items:center;">
        <label class="stat-label" for="adv-target-temperate">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.oversight.sliderLabels.temperate', 'Temp.')}</label>
        <input type="number" id="adv-target-temperate" class="stat-value" step="0.1" value="0" style="font-size:12px; width:60px;">
        <select id="adv-timing-temperate" class="stat-value mirror-oversight-select-small mirror-oversight-select-timing">
          <option value="average">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.advanced.average', 'Average')}</option>
          <option value="day">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.advanced.day', 'Day')}</option>
          <option value="night">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.advanced.night', 'Night')}</option>
          <option value="flux">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.advanced.flux', 'Flux')}</option>
        </select>
        <select id="adv-priority-temperate" class="stat-value mirror-oversight-select-small mirror-oversight-select-priority">
          <option>1</option><option>2</option><option>3</option>
        </select>
      </div>
      <div class="stat-item" data-zone="polar" style="display:flex; gap:8px; align-items:center;">
        <label class="stat-label" for="adv-target-polar">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.oversight.sliderLabels.polar', 'Polar')}</label>
        <input type="number" id="adv-target-polar" class="stat-value" step="0.1" value="0" style="font-size:12px; width:60px;">
        <select id="adv-timing-polar" class="stat-value mirror-oversight-select-small mirror-oversight-select-timing">
          <option value="average">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.advanced.average', 'Average')}</option>
          <option value="day">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.advanced.day', 'Day')}</option>
          <option value="night">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.advanced.night', 'Night')}</option>
          <option value="flux">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.advanced.flux', 'Flux')}</option>
        </select>
        <select id="adv-priority-polar" class="stat-value mirror-oversight-select-small mirror-oversight-select-priority">
          <option>1</option><option>2</option><option>3</option>
        </select>
      </div>
      <div class="stat-item" id="adv-water-row" style="display:flex; gap:8px; align-items:center;">
        <label class="stat-label" for="adv-target-water">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.advanced.meltRate', 'Melt (t/s)')}</label>
        <input type="number" id="adv-target-water" class="stat-value" step="1" value="0" style="font-size:12px; width:50px;">
        <select id="adv-target-water-scale" class="stat-value mirror-oversight-select-small mirror-oversight-select-scale">
          <option value="1000">k</option>
          <option value="1000000">M</option>
          <option value="1000000000">B</option>
          <option value="1000000000000">T</option>
          <option value="1000000000000000">Q</option>
          <option value="1000000000000000000">Qi</option>
          <option value="1000000000000000000000">Sx</option>
        </select>
        <select id="adv-priority-focus" class="stat-value mirror-oversight-select-small mirror-oversight-select-priority">
          <option>1</option><option>2</option><option>3</option><option>4</option><option>5</option>
        </select>
      </div>
    </div>
  `;
  const targetsHeaderRow = advancedControls.firstElementChild;
  const setLifeOptimalButton = document.createElement('button');
  setLifeOptimalButton.id = 'adv-set-life-optimal';
  setLifeOptimalButton.type = 'button';
  setLifeOptimalButton.textContent = getSpaceMirrorText('ui.projects.spaceMirrorFacility.advanced.setLifeOptimal', 'Set all Targets to Day and Life Optimal Temperature');
  setLifeOptimalButton.style.fontSize = '12px';
  setLifeOptimalButton.style.padding = '2px 6px';
  setLifeOptimalButton.style.marginLeft = '8px';
  targetsHeaderRow.style.display = 'flex';
  targetsHeaderRow.style.alignItems = 'center';
  targetsHeaderRow.style.gap = '8px';
  targetsHeaderRow.style.flexWrap = 'wrap';
  targetsHeaderRow.appendChild(setLifeOptimalButton);
  // Append Targets & Priority below the checkboxes (after lantern-div)
  cardBody.appendChild(advancedControls);

  // Wire up advanced controls inputs
  const advCheckboxInit = div.querySelector('#mirror-advanced-oversight');
  if (advCheckboxInit) {
    advCheckboxInit.checked = !!mirrorOversightSettings.advancedOversight;
    advCheckboxInit.addEventListener('change', () => {
      toggleAdvancedOversight(advCheckboxInit.checked);
    });
  }
  const allowHeatCheckbox = div.querySelector('#mirror-allow-available-heat');
  if (allowHeatCheckbox) {
    allowHeatCheckbox.checked = mirrorOversightSettings.allowAvailableToHeat !== false;
    allowHeatCheckbox.addEventListener('change', () => {
      mirrorOversightSettings.allowAvailableToHeat = allowHeatCheckbox.checked;
      if (!allowHeatCheckbox.checked) {
        mirrorOversightSettings.availableHeating.mirrors = 0;
        mirrorOversightSettings.availableHeating.lanterns = 0;
      }
    });
  }
  const advInputs = {
    tropical: div.querySelector('#adv-target-tropical'),
    temperate: div.querySelector('#adv-target-temperate'),
    polar: div.querySelector('#adv-target-polar'),
    water: div.querySelector('#adv-target-water'),
  };
  const waterScaleSelect = div.querySelector('#adv-target-water-scale');
  const advPriority = {
    tropical: div.querySelector('#adv-priority-tropical'),
    temperate: div.querySelector('#adv-priority-temperate'),
    polar: div.querySelector('#adv-priority-polar'),
    focus: div.querySelector('#adv-priority-focus'),
  };
  const advTiming = {
    tropical: div.querySelector('#adv-timing-tropical'),
    temperate: div.querySelector('#adv-timing-temperate'),
    polar: div.querySelector('#adv-timing-polar'),
  };
  setLifeOptimalButton.addEventListener('click', () => {
    const requirements = getActiveLifeDesignRequirements();
    const optimalK = requirements.optimalGrowthTemperatureBaseK + lifeDesigner.currentDesign.optimalGrowthTemperature.getEffectiveValue();
    const displayValue = gameSettings.useCelsius ? optimalK - 273.15 : optimalK;
    const formattedValue = displayValue.toFixed(2);
    mirrorOversightSettings.targets.tropical = optimalK;
    mirrorOversightSettings.targets.temperate = optimalK;
    mirrorOversightSettings.targets.polar = optimalK;
    mirrorOversightSettings.tempMode = { tropical: 'day', temperate: 'day', polar: 'day' };
    advInputs.tropical.value = formattedValue;
    advInputs.temperate.value = formattedValue;
    advInputs.polar.value = formattedValue;
    advTiming.tropical.value = 'day';
    advTiming.temperate.value = 'day';
    advTiming.polar.value = 'day';
  });
  Object.keys(advInputs).forEach(k => {
    const el = advInputs[k];
    if (!el) return;
    if (k === 'water') {
      const scale = mirrorOversightSettings.waterMultiplier || 1000;
      el.value = Number((mirrorOversightSettings.targets[k] || 0) / scale);
      const handleWaterInput = () => {
        const raw = Number(el.value);
        const mul = mirrorOversightSettings.waterMultiplier || 1000;
        mirrorOversightSettings.targets.water = isNaN(raw) ? 0 : raw * mul;
      };
      el.addEventListener('input', handleWaterInput);
      el.addEventListener('change', handleWaterInput);
    } else {
      el.value = getMirrorOversightTargetDisplayValue(mirrorOversightSettings, k).toFixed(2);
      const handleTargetInput = () => {
        mirrorOversightSettings.targets[k] = parseMirrorOversightTargetInputValue(mirrorOversightSettings, k, el.value);
      };
      el.addEventListener('input', handleTargetInput);
      el.addEventListener('change', handleTargetInput);
    }
  });
  if (waterScaleSelect) {
    waterScaleSelect.value = String(mirrorOversightSettings.waterMultiplier || 1000);
    waterScaleSelect.addEventListener('change', () => {
      const scale = Number(waterScaleSelect.value) || 1;
      mirrorOversightSettings.waterMultiplier = scale;
      const inputVal = Number(advInputs.water?.value) || 0;
      mirrorOversightSettings.targets.water = inputVal * scale;
    });
  }
  Object.keys(advPriority).forEach(k => {
    const el = advPriority[k];
    if (!el) return;
    const cur = mirrorOversightSettings.priority[k] || 1;
    el.value = String(cur);
    el.addEventListener('change', () => {
      mirrorOversightSettings.priority[k] = normalizeMirrorOversightPriority(k, el.value);
    });
  });
  Object.keys(advTiming).forEach(k => {
    const el = advTiming[k];
    if (!el) return;
    const cur = normalizeMirrorOversightMode(mirrorOversightSettings.tempMode?.[k]);
    el.value = cur;
    el.addEventListener('change', () => {
      const val = normalizeMirrorOversightMode(el.value);
      if (!mirrorOversightSettings.tempMode) mirrorOversightSettings.tempMode = { tropical: 'average', temperate: 'average', polar: 'average' };
      mirrorOversightSettings.tempMode[k] = val;
      if (advInputs[k] && document.activeElement !== advInputs[k]) {
        advInputs[k].value = getMirrorOversightTargetDisplayValue(mirrorOversightSettings, k).toFixed(2);
      }
    });
  });

  // Table showing zonal average solar flux and temperatures
  const fluxTable = document.createElement('table');
  fluxTable.id = 'mirror-flux-table';
  const tempUnit = (typeof getTemperatureUnit === 'function') ? getTemperatureUnit() : 'K';
  fluxTable.innerHTML = `
    <thead>
      <tr><th>${getSpaceMirrorText('ui.projects.spaceMirrorFacility.table.zone', 'Zone')}</th><th>${getSpaceMirrorText('ui.projects.spaceMirrorFacility.table.averageSolarFlux', 'Average Solar Flux (W/m^2)')}</th><th>${getSpaceMirrorText('ui.projects.spaceMirrorFacility.table.temperatureCurrentTrend', `Temperature (${tempUnit}) Current / Trend`, { unit: tempUnit })}</th><th>${getSpaceMirrorText('ui.projects.spaceMirrorFacility.table.dayTemperatureCurrentTrend', `Day Temperature (${tempUnit}) Current / Trend`, { unit: tempUnit })}</th></tr>
    </thead>
    <tbody>
      <tr data-zone="tropical"><td>${getSpaceMirrorZoneLabel('tropical')}</td><td id="mirror-flux-tropical">0</td><td id="mirror-temp-tropical">0 / 0</td><td id="mirror-day-temp-tropical">0 / 0</td></tr>
      <tr data-zone="temperate"><td>${getSpaceMirrorZoneLabel('temperate')}</td><td id="mirror-flux-temperate">0</td><td id="mirror-temp-temperate">0 / 0</td><td id="mirror-day-temp-temperate">0 / 0</td></tr>
      <tr data-zone="polar"><td>${getSpaceMirrorZoneLabel('polar')}</td><td id="mirror-flux-polar">0</td><td id="mirror-temp-polar">0 / 0</td><td id="mirror-day-temp-polar">0 / 0</td></tr>
    </tbody>
  `;
  cardBody.appendChild(fluxTable);
  // Fix mis-encoded units in header
  try {
    const fluxHeader = fluxTable.querySelector('thead tr th:nth-child(2)');
    if (fluxHeader) fluxHeader.textContent = getSpaceMirrorText('ui.projects.spaceMirrorFacility.table.averageSolarFluxWm2', 'Average Solar Flux (W/m2)');
  } catch (e) {}

  const finerToggle = document.createElement('div');
  finerToggle.id = 'mirror-finer-toggle';
  finerToggle.classList.add('collapse-toggle');
  finerToggle.innerHTML = `<span id="mirror-finer-icon">▶</span> ${getSpaceMirrorText('ui.projects.spaceMirrorFacility.finerControls.title', 'Finer Controls')}`;
  finerToggle.style.cursor = 'pointer';
  const finerContent = document.createElement('div');
  finerContent.id = 'mirror-finer-content';
  finerContent.style.display = 'none';
  finerContent.innerHTML = `
    <div class="finer-controls-header">
      <div class="control-group">
        <input type="checkbox" id="mirror-use-finer">
        <label for="mirror-use-finer">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.finerControls.useFinerControls', 'Use Finer Controls')}</label>
      </div>
      <!-- Step controls moved next to Available counts for each type. -->
    </div>
    <div id="assignment-grid">
      <div class="grid-header">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.grid.zone', 'Zone')}</div>
      <div class="grid-header grid-header-mirror">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.grid.mirrors', 'Mirrors')}</div>
      <div class="grid-header grid-header-reverse">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.common.reverse', 'Reverse')}</div>
      <div class="grid-header">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.grid.lanterns', 'Lanterns')}</div>
      <div class="grid-header">${getSpaceMirrorText('ui.projects.common.auto', 'Auto')}</div>

      <div class="grid-zone-label">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.grid.available', 'Available')}</div>
      <div class="assign-cell available-mirror-cell">
        <button class="assign-zero" style="visibility: hidden;">0</button>
        <button class="assignment-div10" data-type="mirrors">/10</button>
        <span id="available-mirrors">0</span>
        <button class="assignment-mul10" data-type="mirrors">x10</button>
        <button class="assign-max" style="visibility: hidden;">${getSpaceMirrorText('ui.projects.common.max', 'Max')}</button>
      </div>
      <div class="grid-reversal-cell"></div>
      <div class="assign-cell available-lantern-cell" data-type="lanterns">
        <button class="assign-zero" style="visibility: hidden;">0</button>
        <button class="assignment-div10" data-type="lanterns">/10</button>
        <span id="available-lanterns">0</span>
        <button class="assignment-mul10" data-type="lanterns">x10</button>
        <button class="assign-max" style="visibility: hidden;">${getSpaceMirrorText('ui.projects.common.max', 'Max')}</button>
      </div>
      <div class="grid-auto-cell"></div>

      ${getMirrorZonesWithAny().map(zone => `
        <div class="grid-zone-label" data-zone="${zone}">${getSpaceMirrorZoneLabel(zone)}</div>
        <div class="assign-cell" data-type="mirrors" data-zone="${zone}">
          <button class="assign-zero" data-type="mirrors" data-zone="${zone}">0</button>
          <button class="assign-minus" data-type="mirrors" data-zone="${zone}">-1</button>
          <span id="mirrors-assign-${zone}">0</span>
          <button class="assign-plus" data-type="mirrors" data-zone="${zone}">+1</button>
          <button class="assign-max" data-type="mirrors" data-zone="${zone}">${getSpaceMirrorText('ui.projects.common.max', 'Max')}</button>
        </div>
        <div class="grid-reversal-cell reversal-cell-with-checkbox">
          <input type="checkbox" class="reversal-checkbox" data-zone="${zone}">
        </div>
        <div class="assign-cell" data-type="lanterns" data-zone="${zone}">
          <button class="assign-zero" data-type="lanterns" data-zone="${zone}">0</button>
          <button class="assign-minus" data-type="lanterns" data-zone="${zone}">-1</button>
          <span id="lanterns-assign-${zone}">0</span>
          <button class="assign-plus" data-type="lanterns" data-zone="${zone}">+1</button>
          <button class="assign-max" data-type="lanterns" data-zone="${zone}">${getSpaceMirrorText('ui.projects.common.max', 'Max')}</button>
        </div>
        <div class="grid-auto-cell">
          <input type="checkbox" class="auto-assign" data-zone="${zone}">
        </div>
      `).join('')}
      <div class="grid-zone-label" data-zone="focus" style="display:none;">${getSpaceMirrorZoneLabel('focus')}</div>
      <div class="assign-cell" data-type="mirrors" data-zone="focus" style="display:none;">
        <button class="assign-zero" data-type="mirrors" data-zone="focus">0</button>
        <button class="assign-minus" data-type="mirrors" data-zone="focus">-1</button>
        <span id="mirrors-assign-focus">0</span>
        <button class="assign-plus" data-type="mirrors" data-zone="focus">+1</button>
        <button class="assign-max" data-type="mirrors" data-zone="focus">${getSpaceMirrorText('ui.projects.common.max', 'Max')}</button>
      </div>
      <div class="grid-reversal-cell reversal-cell-with-checkbox" data-zone="focus" style="display:none;">
        <input type="checkbox" class="reversal-checkbox" data-zone="focus" style="visibility:hidden;">
      </div>
      <div class="assign-cell" data-type="lanterns" data-zone="focus" style="display:none;">
        <button class="assign-zero" data-type="lanterns" data-zone="focus">0</button>
        <button class="assign-minus" data-type="lanterns" data-zone="focus">-1</button>
        <span id="lanterns-assign-focus">0</span>
        <button class="assign-plus" data-type="lanterns" data-zone="focus">+1</button>
        <button class="assign-max" data-type="lanterns" data-zone="focus">${getSpaceMirrorText('ui.projects.common.max', 'Max')}</button>
      </div>
      <div class="grid-auto-cell" data-zone="focus" style="display:none;">
        <input type="checkbox" class="auto-assign" data-zone="focus">
      </div>
    </div>
  `;
  cardBody.appendChild(finerToggle);
  cardBody.appendChild(finerContent);

  const finerIcon = finerToggle.querySelector('#mirror-finer-icon');
  finerToggle.addEventListener('click', () => {
    const open = finerContent.style.display !== 'none';
    finerContent.style.display = open ? 'none' : 'block';
    if (finerIcon) finerIcon.textContent = open ? '▶' : '▼';
  });

  const useFiner = finerContent.querySelector('#mirror-use-finer');
  useFiner.addEventListener('change', () => {
    toggleFinerControls(useFiner.checked);
  });
  finerContent.querySelectorAll('.auto-assign').forEach(box => {
    box.addEventListener('change', () => {
      const zone = box.dataset.zone;
      mirrorOversightSettings.autoAssign[zone] = box.checked;
      if (!mirrorOversightSettings.advancedOversight) {
        distributeAutoAssignments('mirrors');
        distributeAutoAssignments('lanterns');
      }
      updateAssignmentDisplays();
      updateZonalFluxTable();
    });
  });
  finerContent.querySelectorAll('.reversal-checkbox').forEach(box => {
    box.addEventListener('change', () => {
      const zone = box.dataset.zone;
        if (!mirrorOversightSettings.assignments.reversalMode) mirrorOversightSettings.assignments.reversalMode = { tropical: false, temperate: false, polar: false, focus: false, any: false };
      mirrorOversightSettings.assignments.reversalMode[zone] = box.checked;
      updateZonalFluxTable();
    });
  });
  finerContent.querySelectorAll('.assignment-mul10').forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.dataset.type;
      mirrorOversightSettings.assignmentStep[type] *= 10;
      updateAssignmentDisplays();
    });
  });
  finerContent.querySelectorAll('.assignment-div10').forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.dataset.type;
      const cur = mirrorOversightSettings.assignmentStep[type] || 1;
      mirrorOversightSettings.assignmentStep[type] = Math.max(1, Math.floor(cur / 10));
      updateAssignmentDisplays();
    });
  });

  finerContent.querySelectorAll('.assign-zero, .assign-minus, .assign-plus, .assign-max').forEach(btn => {
    btn.addEventListener('click', () => {
      const zone = btn.dataset.zone;
      const type = btn.dataset.type;
      const getTotal = () => type === 'mirrors'
        ? (Number.isFinite(buildings?.spaceMirror?.activeNumber)
          ? buildings.spaceMirror.activeNumber
          : (typeof buildingCountToNumber === 'function'
            ? buildingCountToNumber(buildings?.spaceMirror?.active)
            : Math.max(0, Math.floor(Number(buildings?.spaceMirror?.active) || 0))))
        : (Number.isFinite(buildings?.hyperionLantern?.activeNumber)
          ? buildings.hyperionLantern.activeNumber
          : (typeof buildingCountToNumber === 'function'
            ? buildingCountToNumber(buildings?.hyperionLantern?.active)
            : Math.max(0, Math.floor(Number(buildings?.hyperionLantern?.active) || 0))));
      const assignments = mirrorOversightSettings.assignments[type];
      const step = mirrorOversightSettings.assignmentStep?.[type] || 1;
      const current = assignments[zone] || 0;

      if (btn.classList.contains('assign-zero')) {
        assignments[zone] = 0;
      } else if (btn.classList.contains('assign-minus')) {
        assignments[zone] = Math.max(0, current - step);
      } else if (btn.classList.contains('assign-plus')) {
        const other = getMirrorZonesWithFocusAny()
          .filter(z => z !== zone)
          .reduce((s, z) => s + (assignments[z] || 0), 0);
        const total = getTotal();
        assignments[zone] = Math.min(current + step, total - other);
      } else if (btn.classList.contains('assign-max')) {
        const other = getMirrorZonesWithFocusAny()
          .filter(z => z !== zone)
          .reduce((s, z) => s + (assignments[z] || 0), 0);
        const total = getTotal();
        assignments[zone] = Math.max(0, total - other);
      }

      distributeAutoAssignments(type);
      updateAssignmentDisplays();
      updateZonalFluxTable();
    });
  });

  updateAssignmentDisplays();
  attachProjectInfoTooltips(div);

  container.appendChild(div);

  // Build cache of frequently used nodes inside the oversight UI
  rebuildMirrorOversightCache();
  updateZonalFluxTable();
  updateMirrorOversightUI();
}

let mirrorOversightCache = null;

function mirrorOversightUiMissingActiveZones(container) {
  const assignmentGrid = container.querySelector('#assignment-grid');
  if (!assignmentGrid) return true;
  return getZones().some(zone => (
    !container.querySelector(`#mirror-oversight-${zone}`) ||
    !container.querySelector(`#adv-target-${zone}`) ||
    !container.querySelector(`#mirror-flux-${zone}`) ||
    !assignmentGrid.querySelector(`.assign-cell[data-type="mirrors"][data-zone="${zone}"]`) ||
    !assignmentGrid.querySelector(`.assign-cell[data-type="lanterns"][data-zone="${zone}"]`) ||
    !assignmentGrid.querySelector(`.auto-assign[data-zone="${zone}"]`)
  ));
}

function rebuildMirrorOversightUiIfMissingZones(container) {
  if (!mirrorOversightUiMissingActiveZones(container)) return false;
  const parent = container.parentElement;
  const finerContent = document.getElementById('mirror-finer-content');
  const wasFinerOpen = finerContent && finerContent.style.display !== 'none';
  container.remove();
  mirrorOversightCache = null;
  initializeMirrorOversightUI(parent);
  if (wasFinerOpen) {
    const rebuiltFinerContent = document.getElementById('mirror-finer-content');
    const rebuiltFinerIcon = document.getElementById('mirror-finer-icon');
    if (rebuiltFinerContent) rebuiltFinerContent.style.display = 'block';
    if (rebuiltFinerIcon) rebuiltFinerIcon.textContent = '▼';
  }
  return true;
}

function rebuildMirrorOversightCache() {
  if (typeof document === 'undefined') return;
  const container = document.getElementById('mirror-oversight-container') || document.createElement('div');
  const zoneKeys = ['tropical', 'temperate', 'polar'];
  const sliderZoneElements = {};
  zoneKeys.forEach(zone => {
    const elements = [
      container.querySelector(`label[for="mirror-oversight-${zone}"]`),
      container.querySelector(`#mirror-oversight-${zone}`),
      container.querySelector(`#mirror-oversight-${zone}-value`),
      container.querySelector(`#mirror-oversight-${zone}-reverse`),
      container.querySelector(`label[for="mirror-oversight-${zone}-reverse"]`)
    ].filter(Boolean);
    sliderZoneElements[zone] = elements;
  });
  const advancedZoneRows = {};
  Array.from(container.querySelectorAll('#advanced-oversight-controls .stat-item[data-zone]'))
    .forEach(row => { advancedZoneRows[row.dataset.zone] = row; });
  const advancedZoneLabels = {};
  zoneKeys.forEach(zone => {
    advancedZoneLabels[zone] = container.querySelector(`label[for="adv-target-${zone}"]`);
  });
  const advancedPrioritySelects = [...zoneKeys, 'focus'].map(zone => [
    zone, container.querySelector(`#adv-priority-${zone}`)
  ]);
  const fluxZoneRows = {};
  Array.from(container.querySelectorAll('#mirror-flux-table tbody tr[data-zone]'))
    .forEach(row => { fluxZoneRows[row.dataset.zone] = row; });
  const fluxCells = {};
  zoneKeys.forEach(zone => {
    fluxCells[zone] = {
      flux: container.querySelector(`#mirror-flux-${zone}`),
      temp: container.querySelector(`#mirror-temp-${zone}`),
      dayTemp: container.querySelector(`#mirror-day-temp-${zone}`)
    };
  });
  mirrorOversightCache = {
    container,
    lanternHeader: document.querySelector('#assignment-grid .grid-header:nth-child(4)') || null,
    lanternCells: Array.from(document.querySelectorAll('#assignment-grid .assign-cell[data-type="lanterns"]')),
    availableLanternCells: Array.from(document.querySelectorAll('.available-lantern-cell')),
    reversalHeader: document.querySelector('#assignment-grid .grid-header:nth-child(3)') || null,
    reversalCells: Array.from(document.querySelectorAll('#assignment-grid .grid-reversal-cell')),
    autoAssignBoxes: Array.from(document.querySelectorAll('#assignment-grid .auto-assign')),
    assignmentControls: Array.from(document.querySelectorAll('#mirror-finer-content button, #mirror-finer-content input[type="checkbox"]:not(#mirror-use-finer)')),
    focusZoneCells: Array.from(document.querySelectorAll('#assignment-grid > div[data-zone="focus"]')),
    fluxTempHeader: document.querySelector('#mirror-flux-table thead tr th:nth-child(3)') || null,
    dayTempHeader: document.querySelector('#mirror-flux-table thead tr th:nth-child(4)') || null,
    fluxZoneRows,
    fluxCells,
    sliderZoneElements,
    advancedZoneLabels,
    advancedZoneRows,
    advancedPrioritySelects,
    gridZoneLabels: Array.from(document.querySelectorAll('#assignment-grid .grid-zone-label[data-zone]')),
    sliderReverseBoxes: Array.from(document.querySelectorAll('#mirror-oversight-sliders .slider-reversal-checkbox')),
    sliderReverseLabels: Array.from(document.querySelectorAll('#mirror-oversight-sliders .slider-reverse-label')),
    lanternStepControls: document.querySelector('.lantern-step-controls') || null,
    allowHeatCheckbox: document.getElementById('mirror-allow-available-heat') || null,
  };
}

function ensureMirrorOversightCache() {
  const container = typeof document !== 'undefined'
    ? (document.getElementById('mirror-oversight-container') || document.createElement('div'))
    : null;
  if (!mirrorOversightCache || mirrorOversightCache.container !== container) {
    rebuildMirrorOversightCache();
  }
}

function applyMirrorZoneVisibility() {
  const C = mirrorOversightCache;
  const activeZones = getZones();
  const zoneKeys = ['tropical', 'temperate', 'polar'];
  zoneKeys.forEach(zone => {
    const isVisible = activeZones.includes(zone);
    const label = getSpaceMirrorZoneLabel(zone);
    const sliderLabel = C.sliderZoneElements[zone][0];
    if (sliderLabel) sliderLabel.textContent = `${label}:`;
    const advancedLabel = C.advancedZoneLabels[zone];
    if (advancedLabel) advancedLabel.textContent = label;
    const fluxLabelCell = C.fluxZoneRows[zone]?.firstElementChild;
    if (fluxLabelCell) fluxLabelCell.textContent = label;
    C.sliderZoneElements[zone].forEach(el => { el.style.display = isVisible ? '' : 'none'; });
    C.advancedZoneRows[zone].style.display = isVisible ? 'flex' : 'none';
    C.fluxZoneRows[zone].style.display = isVisible ? '' : 'none';
  });
  C.gridZoneLabels.forEach(label => {
    const zone = label.dataset.zone;
    if (zone) label.textContent = getSpaceMirrorZoneLabel(zone);
  });
}

function updateMirrorOversightUI() {
  if (typeof document === 'undefined') return;
  const container = document.getElementById('mirror-oversight-container');
  if (!container) return;
  if (rebuildMirrorOversightUiIfMissingZones(container)) return;
  ensureMirrorOversightCache();
  applyMirrorZoneVisibility();
  const enabled = isSpaceMirrorFacilityFlagActive('spaceMirrorFacilityOversight');
  container.style.display = enabled ? 'block' : 'none';
  const dist = mirrorOversightSettings.distribution || { tropical: 0, temperate: 0, polar: 0, focus: 0, unassigned: 0 };
  const vals = {
    tropical: Math.max(0, Math.round((dist.tropical || 0) * 100)),
    temperate: Math.max(0, Math.round((dist.temperate || 0) * 100)),
    polar: Math.max(0, Math.round((dist.polar || 0) * 100)),
    focus: Math.max(0, Math.round((dist.focus || 0) * 100)),
    unassigned: Math.max(0, Math.round((dist.unassigned || 0) * 100))
  };
  const anyVal = Math.max(0, 100 - vals.tropical - vals.temperate - vals.polar - vals.focus - vals.unassigned);

  const focusGroup = document.getElementById('mirror-oversight-focus-group');
  let focusEnabled = false;
  if (typeof projectManager !== 'undefined') {
    if (projectManager.isBooleanFlagSet && projectManager.isBooleanFlagSet('spaceMirrorFocusing')) {
      focusEnabled = true;
    } else if (projectManager.projects &&
               projectManager.projects.spaceMirrorFacility &&
               typeof projectManager.projects.spaceMirrorFacility.isBooleanFlagSet === 'function' &&
               projectManager.projects.spaceMirrorFacility.isBooleanFlagSet('spaceMirrorFocusing')) {
      focusEnabled = true;
    }
  }
  if (focusGroup) focusGroup.style.display = focusEnabled ? 'flex' : 'none';

  getMirrorZonesWithFocusAnyUnassigned().forEach(zone => {
    const slider = document.getElementById(`mirror-oversight-${zone}`);
    const span = document.getElementById(`mirror-oversight-${zone}-value`);
    const val = zone === 'any' ? anyVal : vals[zone];
    if (slider) slider.value = val;
    if (span) span.textContent = val + '%';
  });

  const lantern = document.getElementById('mirror-oversight-lantern');
  const lanternDiv = document.getElementById('mirror-oversight-lantern-div');
  const lanternFields = document.getElementById('mirror-oversight-lantern-fields');
  if (lantern) lantern.checked = !!mirrorOversightSettings.applyToLantern;
  const lanternUnlocked = isLanternMirrorFacilityAvailable();

  const smfProject = (typeof projectManager !== 'undefined' && projectManager.projects)
    ? projectManager.projects.spaceMirrorFacility
    : null;
  const reversalAvailable = !!(smfProject && smfProject.reversalAvailable);
  const C = mirrorOversightCache || {};
  if (C.sliderReverseBoxes) {
    C.sliderReverseBoxes.forEach(box => {
      const zone = box.dataset.zone;
      box.checked = !!mirrorOversightSettings.assignments.reversalMode?.[zone];
      box.style.display = reversalAvailable ? '' : 'none';
    });
  }
  if (C.sliderReverseLabels) {
    C.sliderReverseLabels.forEach(label => {
      label.style.display = reversalAvailable ? '' : 'none';
    });
  }
  const advancedUnlocked = isSpaceMirrorFacilityFlagActive('advancedOversight');
  const advDiv = document.getElementById('mirror-advanced-oversight-div');
  const advCheckbox = document.getElementById('mirror-advanced-oversight');
  if (advDiv) advDiv.style.display = advancedUnlocked ? 'flex' : 'none';
  if (lanternFields) lanternFields.style.display = lanternUnlocked ? '' : 'none';
  if (lanternDiv) {
    lanternDiv.style.display = (lanternUnlocked || advancedUnlocked) ? 'flex' : 'none';
    lanternDiv.style.alignItems = 'center';
    lanternDiv.style.gap = '12px';
    lanternDiv.style.flexWrap = 'nowrap';
  }
  if (advCheckbox) advCheckbox.checked = !!mirrorOversightSettings.advancedOversight;
  if (mirrorOversightCache?.allowHeatCheckbox) {
    mirrorOversightCache.allowHeatCheckbox.checked = mirrorOversightSettings.allowAvailableToHeat !== false;
  }
  const advControls = document.getElementById('advanced-oversight-controls');
  for (const [zone, select] of C.advancedPrioritySelects) {
    if (select && document.activeElement !== select) {
      const value = String(mirrorOversightSettings.priority[zone] || 1);
      if (select.value !== value) select.value = value;
    }
  }
  // Show zone targets using temperature units or W/m^2 and hide the water row without focusing
  ['tropical','temperate','polar'].forEach(k => {
    const input = document.getElementById(`adv-target-${k}`);
    if (input && mirrorOversightSettings.targets && document.activeElement !== input) {
      input.value = getMirrorOversightTargetDisplayValue(mirrorOversightSettings, k).toFixed(2);
    }
    const timing = document.getElementById(`adv-timing-${k}`);
    if (timing && document.activeElement !== timing) timing.value = normalizeMirrorOversightMode(mirrorOversightSettings.tempMode?.[k]);
  });
  const waterRow = document.getElementById('adv-water-row');
  if (waterRow) waterRow.style.display = focusEnabled ? 'flex' : 'none';
  const waterInput = document.getElementById('adv-target-water');
  const waterScale = document.getElementById('adv-target-water-scale');
  if (waterScale && document.activeElement !== waterScale) {
    waterScale.value = String(mirrorOversightSettings.waterMultiplier || 1000);
  }
  if (waterInput && mirrorOversightSettings.targets && document.activeElement !== waterInput && document.activeElement !== waterScale) {
    const scale = mirrorOversightSettings.waterMultiplier || 1000;
    waterInput.value = Number((mirrorOversightSettings.targets.water || 0) / scale);
  }
  if (C.lanternHeader) C.lanternHeader.style.display = lanternUnlocked ? '' : 'none';
  if (C.lanternCells) C.lanternCells.forEach(cell => { cell.style.display = lanternUnlocked ? 'flex' : 'none'; });
  if (C.availableLanternCells) C.availableLanternCells.forEach(cell => { cell.style.display = lanternUnlocked ? 'flex' : 'none'; });
  if (C.lanternStepControls) C.lanternStepControls.style.display = lanternUnlocked ? '' : 'none';
  if (C.reversalHeader) C.reversalHeader.style.display = reversalAvailable ? '' : 'none';
  if (C.reversalCells) C.reversalCells.forEach(cell => { cell.style.display = reversalAvailable ? 'flex' : 'none'; });

  const assignmentGrid = document.getElementById('assignment-grid');
  if (assignmentGrid) {
    assignmentGrid.classList.toggle('reversal-available', reversalAvailable);
    if (lanternUnlocked && reversalAvailable) {
      assignmentGrid.style.gridTemplateColumns = '100px 1fr 80px 1fr 50px';
    } else if (lanternUnlocked) {
      assignmentGrid.style.gridTemplateColumns = '100px 1fr 1fr 50px';
    } else if (reversalAvailable) {
      assignmentGrid.style.gridTemplateColumns = '100px 1fr 80px 50px';
    } else {
      assignmentGrid.style.gridTemplateColumns = '100px 1fr 50px';
    }
  }

  const useFiner = mirrorOversightSettings.useFinerControls;
  getMirrorZonesWithFocusAnyUnassigned().forEach(zone => {
    const slider = document.getElementById(`mirror-oversight-${zone}`);
    if (slider) slider.disabled = useFiner;
  });
  const useFinerEl = document.getElementById('mirror-use-finer');
  if (useFinerEl) useFinerEl.checked = useFiner;
  if (C.autoAssignBoxes) C.autoAssignBoxes.forEach(box => {
    const zone = box.dataset.zone;
    box.checked = !!mirrorOversightSettings.autoAssign[zone];
  });
  // In advanced oversight mode, show assignments but do not allow manual control
  const slidersWrapper = document.getElementById('mirror-oversight-sliders');
  const anySliderEl = document.getElementById('mirror-oversight-any');
  const anyWrapper = anySliderEl ? anySliderEl.parentElement : null;
  const advancedOn = !!mirrorOversightSettings.advancedOversight && (document.getElementById('mirror-advanced-oversight-div')?.style.display !== 'none');
  if (slidersWrapper) slidersWrapper.style.display = advancedOn ? 'none' : '';
  if (anyWrapper) anyWrapper.style.display = advancedOn ? 'none' : 'flex';
  if (advControls) advControls.style.display = advancedOn ? '' : 'none';

  const finerContent = document.getElementById('mirror-finer-content');
  const finerToggle = document.getElementById('mirror-finer-toggle');
  if (advancedOn) {
    if (finerContent) finerContent.style.display = 'block';
    if (finerToggle) finerToggle.style.display = 'none';
    const header = document.querySelector('#mirror-finer-content .finer-controls-header');
    if (header) header.style.display = 'none';
  } else {
    if (finerToggle) finerToggle.style.display = '';
    const header = document.querySelector('#mirror-finer-content .finer-controls-header');
    if (header) header.style.display = '';
  }

  if (C.assignmentControls) C.assignmentControls.forEach(el => { el.disabled = advancedOn || !useFiner; });
  if (useFiner && !mirrorOversightSettings.advancedOversight) {
    distributeAutoAssignments('mirrors');
    distributeAutoAssignments('lanterns');
  }
  updateAssignmentDisplays();
  if (C.focusZoneCells) C.focusZoneCells.forEach(el => {
    if (!focusEnabled) {
      el.style.display = 'none';
    } else if (el.classList.contains('grid-reversal-cell')) {
      el.style.display = reversalAvailable ? 'flex' : 'none';
    } else if (el.classList.contains('assign-cell') && el.dataset.type === 'lanterns') {
      el.style.display = lanternUnlocked ? 'flex' : 'none';
    } else if (el.classList.contains('assign-cell')) {
      el.style.display = 'flex';
    } else {
      el.style.display = '';
    }
  });


  if (enabled) {
    updateZonalFluxTable();
  }
}

function updateZonalFluxTable() {
  if (typeof document === 'undefined' || typeof terraforming === 'undefined') return;
  const tempUnit = (typeof getTemperatureUnit === 'function') ? getTemperatureUnit() : 'K';
  ensureMirrorOversightCache();
  const C = mirrorOversightCache || {};
  const projectedState = getMirrorOversightProjectedState(mirrorOversightSettings);
  const header = C.fluxTempHeader;
  if (header) header.textContent = getSpaceMirrorText(
    'ui.projects.spaceMirrorFacility.table.temperatureCurrentTrend',
    `Temperature (${tempUnit}) Current / Trend`,
    { unit: tempUnit }
  );
  const dayHeader = C.dayTempHeader;
  if (dayHeader) dayHeader.textContent = getSpaceMirrorText(
    'ui.projects.spaceMirrorFacility.table.dayTemperatureCurrentTrend',
    `Day Temperature (${tempUnit}) Current / Trend`,
    { unit: tempUnit }
  );
  const zones = getZones();
  const displayDivisor = isAldersonDiskWorld() || currentPlanetParameters?.classification?.type === 'ring' ? 1 : 4;
  zones.forEach(zone => {
    const cells = C.fluxCells[zone];
    const fluxCell = cells.flux;
    const tempCell = cells.temp;
    const dayTempCell = cells.dayTemp;
    const projectedZone = projectedState?.temperature?.zones?.[zone] || null;
    let flux = 0;
    if (Number.isFinite(projectedState?.luminosity?.zonalFluxes?.[zone])) {
      flux = projectedState.luminosity.zonalFluxes[zone] / displayDivisor;
    } else if (typeof terraforming.calculateZoneSolarFlux === 'function') {
      flux = terraforming.calculateZoneSolarFlux(zone) / displayDivisor;
    }
    if (fluxCell) fluxCell.textContent = formatNumber(flux, false, 2);

    if (tempCell) {
      let temp = 0;
      let trend = 0;
      if (terraforming.temperature && terraforming.temperature.zones && terraforming.temperature.zones[zone]) {
        temp = Number.isFinite(terraforming.temperature.zones[zone].value)
          ? terraforming.temperature.zones[zone].value
          : 0;
        trend = Number.isFinite(projectedZone?.trendValue)
          ? projectedZone.trendValue
          : (Number.isFinite(terraforming.temperature.zones[zone].trendValue)
            ? terraforming.temperature.zones[zone].trendValue
            : 0);
      }
      if (typeof toDisplayTemperature === 'function') {
        temp = toDisplayTemperature(temp);
        trend = toDisplayTemperature(trend);
      }
      const tempText = formatNumber(temp, false, 2);
      const trendText = formatNumber(trend, false, 2);
      tempCell.textContent = `${tempText} / ${trendText}`;
    }

    if (dayTempCell) {
      let dayTemp = 0;
      let dayTrend = 0;
      if (terraforming.temperature && terraforming.temperature.zones && terraforming.temperature.zones[zone]) {
        const zoneTemps = terraforming.temperature.zones[zone];
        if (Number.isFinite(zoneTemps.day)) dayTemp = zoneTemps.day;
        dayTrend = Number.isFinite(projectedZone?.day)
          ? projectedZone.day
          : (() => {
            const meanValue = Number.isFinite(zoneTemps.value) ? zoneTemps.value : 0;
            const offset = Number.isFinite(zoneTemps.day) && Number.isFinite(zoneTemps.value)
              ? zoneTemps.day - zoneTemps.value
              : 0;
            const trendMean = Number.isFinite(projectedZone?.trendValue)
              ? projectedZone.trendValue
              : (Number.isFinite(zoneTemps.trendValue) ? zoneTemps.trendValue : meanValue);
            return trendMean + offset;
          })();
      }
      if (typeof toDisplayTemperature === 'function') {
        dayTemp = toDisplayTemperature(dayTemp);
        dayTrend = toDisplayTemperature(dayTrend);
      }
      const dayTempText = formatNumber(dayTemp, false, 2);
      const dayTrendText = formatNumber(dayTrend, false, 2);
      dayTempCell.textContent = `${dayTempText} / ${dayTrendText}`;
    }
  });
}

function applyFocusedMelt(terraforming, resources, durationSeconds) {
  let focusMeltAmount = 0;
  if (typeof projectManager !== 'undefined' &&
      ((projectManager.isBooleanFlagSet && projectManager.isBooleanFlagSet('spaceMirrorFocusing')) ||
       (projectManager.projects &&
        projectManager.projects.spaceMirrorFacility &&
        typeof projectManager.projects.spaceMirrorFacility.isBooleanFlagSet === 'function' &&
        projectManager.projects.spaceMirrorFacility.isBooleanFlagSet('spaceMirrorFocusing')))) {
    const isRogue = terraforming.celestialParameters.rogue === true;
    let focusPower = 0;
    if (mirrorOversightSettings.useFinerControls || mirrorOversightSettings.advancedOversight) {
      distributeAutoAssignments('mirrors');
      distributeAutoAssignments('lanterns');
      const assignM = mirrorOversightSettings.assignments?.mirrors || {};
      const assignL = mirrorOversightSettings.assignments?.lanterns || {};
      const mirrorPowerPer = isRogue ? 0 : terraforming.calculateMirrorEffect().interceptedPower * getFacilityResourceFactor(buildings?.spaceMirror);
      const lantern = buildings?.hyperionLantern;
      const lanternPowerPer = getLanternPowerPerBuilding(lantern);
      const focusMirrorCount = mirrorOversightSettings.advancedOversight
        ? Math.abs(assignM.focus || 0)
        : (assignM.focus || 0);
      // When applyToLantern is false, lanterns don't contribute to focusing (they're in Any Zone)
      const lanternFocusPower = mirrorOversightSettings.applyToLantern ? lanternPowerPer * (assignL.focus || 0) : 0;
      focusPower = mirrorPowerPer * focusMirrorCount + lanternFocusPower;
    } else {
      const dist = mirrorOversightSettings?.distribution || {};
      const focusPerc = dist.focus || 0;
      if (focusPerc > 0) {
        const mirrorPowerPer = isRogue ? 0 : terraforming.calculateMirrorEffect().interceptedPower * getFacilityResourceFactor(buildings?.spaceMirror);
        const mirrorPowerTotal = mirrorPowerPer * (buildings['spaceMirror']?.activeNumber || 0);
        const lantern = buildings?.hyperionLantern;
        const lanternPowerPer = getLanternPowerPerBuilding(lantern);
        const lanternPowerTotal = mirrorOversightSettings.applyToLantern
          ? lanternPowerPer * (lantern?.activeNumber || 0)
          : 0;
        focusPower = (mirrorPowerTotal + lanternPowerTotal) * focusPerc;
      }
    }
    if (focusPower > 0) {
      const zonesData = ['tropical','temperate','polar'].map(z => ({
        zone: z,
        temp: terraforming.temperature.zones[z].value,
        ice: terraforming.zonalSurface.ice[z]
      })).filter(z => z.ice > 0);
      const totalIce = zonesData.reduce((sum, z) => sum + z.ice, 0);
      let meltFraction = 0;

      if (gameSettings.phaseChangeHeat) {
        const thermodynamics = terraformingParameters.phaseChange.water;
        const energyForAllIce = zonesData.reduce((total, z) => total +
          z.ice * terraformingParameters.physical.kgPerTon *
          calculatePhaseTransitionEnergyPerKg('solid', 'liquid', z.temp, thermodynamics), 0);
        meltFraction = Math.min(1, focusPower * durationSeconds / energyForAllIce);
      } else {
        const C_P_ICE = 2100; // J/kg·K
        const L_F_WATER = 334000; // J/kg
        const deltaT = Math.max(0, 273.15 - (terraforming.temperature.value || 0));
        const energyPerKg = C_P_ICE * deltaT + L_F_WATER;
        const meltKgPerSec = focusPower / energyPerKg;
        meltFraction = Math.min(1, meltKgPerSec * durationSeconds / 1000 / totalIce);
      }

      for (const z of zonesData) {
        const meltHere = z.ice * meltFraction;
        terraforming.zonalSurface.ice.change(z.zone, -meltHere);
        terraforming.zonalSurface.liquidWater.change(z.zone, meltHere);
        focusMeltAmount += meltHere;
      }

      if (focusMeltAmount > 0) {
        if (resources.surface?.ice) resources.surface.ice.value -= focusMeltAmount;
        if (resources.surface?.liquidWater) resources.surface.liquidWater.value += focusMeltAmount;
      }
    }
  }
  return focusMeltAmount;
}

function calculateZoneSolarFluxWithFacility(terraforming, zone, angleAdjusted = false) {
  const isDisk = isAldersonDiskWorld();
  let ratio = 0;
  if (currentPlanetParameters?.classification?.type === 'ring') {
    ratio = getZoneRatio('tropical');
  }
  else if (!isDisk) {
    ratio = angleAdjusted ? getZoneRatio(zone) : (getZoneRatio(zone) / 0.25);
  }
  const totalSurfaceArea = terraforming.celestialParameters.surfaceArea;
  const baseSolar = isDisk
    ? terraforming.calculateDiskDirectSolarFlux(zone)
    : terraforming.luminosity.solarFlux; // W/m^²

  const mirrorPowerPer = terraforming.calculateMirrorEffect(isDisk ? zone : undefined).interceptedPower * getFacilityResourceFactor(buildings?.spaceMirror);
  const lantern = buildings?.hyperionLantern;
  const lanternPowerPer = getLanternPowerPerBuilding(lantern);
  const totalMirrorPower = mirrorPowerPer * (buildings?.spaceMirror?.activeNumber || 0);
  const totalLanternPower = lanternPowerPer * (lantern?.activeNumber || 0);

  let distributedMirrorPower = totalMirrorPower;
  let focusedMirrorPower = 0;
  let distributedLanternPower = totalLanternPower;
  let focusedLanternPower = 0;
  let focusedMirrorFlux = 0;
  let focusedLanternFlux = 0;

  if (
    typeof projectManager?.projects?.spaceMirrorFacility !== 'undefined' &&
    projectManager.projects.spaceMirrorFacility.isBooleanFlagSet &&
    projectManager.projects.spaceMirrorFacility.isBooleanFlagSet('spaceMirrorFacilityOversight') &&
    typeof mirrorOversightSettings !== 'undefined'
  ) {
    if (mirrorOversightSettings.advancedOversight) {
      // Advanced mode: use explicit assignments only (no auto distribution)
      const assignM = mirrorOversightSettings.assignments.mirrors || {};
      const assignL = mirrorOversightSettings.assignments.lanterns || {};
      distributedMirrorPower = 0;
      focusedMirrorPower = mirrorPowerPer * Math.abs(assignM[zone] || 0);
      if (mirrorOversightSettings.applyToLantern) {
        distributedLanternPower = 0;
        focusedLanternPower = lanternPowerPer * (assignL[zone] || 0);
      }
      // When applyToLantern is false, lanterns stay at totalLanternPower (Any Zone behavior)
    } else if (mirrorOversightSettings.useFinerControls) {
      // Finer controls (legacy): use current assignment with optional auto-assign
      distributeAutoAssignments('mirrors');
      distributeAutoAssignments('lanterns');
      const assignM = mirrorOversightSettings.assignments.mirrors || {};
      const assignL = mirrorOversightSettings.assignments.lanterns || {};
      distributedMirrorPower = mirrorPowerPer * (assignM.any || 0);
      focusedMirrorPower = mirrorPowerPer * (assignM[zone] || 0);
      if (mirrorOversightSettings.applyToLantern) {
        distributedLanternPower = lanternPowerPer * (assignL.any || 0);
        focusedLanternPower = lanternPowerPer * (assignL[zone] || 0);
      }
      // When applyToLantern is false, lanterns stay at totalLanternPower (Any Zone behavior)
    } else {
      // Slider distribution
      const dist = mirrorOversightSettings.distribution || {};
      const zonePerc = Math.max(0, dist[zone] || 0);
      const globalPerc = Math.max(
        0,
        1 - (
          (dist.tropical || 0) +
          (dist.temperate || 0) +
          (dist.polar || 0) +
          (dist.focus || 0) +
          (dist.unassigned || 0)
        )
      );

      distributedMirrorPower = totalMirrorPower * globalPerc;
      focusedMirrorPower = totalMirrorPower * zonePerc;

      if (mirrorOversightSettings.applyToLantern) {
        distributedLanternPower = totalLanternPower * globalPerc;
        focusedLanternPower = totalLanternPower * zonePerc;
      }
      // When applyToLantern is false, lanterns stay at totalLanternPower (Any Zone behavior)
    }

    const zoneArea = totalSurfaceArea * getZonePercentage(zone);
    if (zoneArea > 0) {
      const fluxScale = isDisk || angleAdjusted ? 1 : 4;
      if (focusedMirrorPower > 0) focusedMirrorFlux = fluxScale * focusedMirrorPower / zoneArea;
      if (focusedLanternPower > 0) focusedLanternFlux = fluxScale * focusedLanternPower / zoneArea;
    }
  }

  const anyReverse = mirrorOversightSettings.advancedOversight
    ? false
    : !!mirrorOversightSettings.assignments.reversalMode?.any;
  const zoneReverse = mirrorOversightSettings.advancedOversight
    ? ((mirrorOversightSettings.assignments.mirrors?.[zone] || 0) < 0)
    : !!mirrorOversightSettings.assignments.reversalMode?.[zone];

  const fluxScale = isDisk || angleAdjusted ? 1 : 4;
  const distributedMirrorFlux = totalSurfaceArea > 0
    ? ((anyReverse ? -fluxScale : fluxScale) * distributedMirrorPower / totalSurfaceArea)
    : 0;
  const distributedLanternFlux = totalSurfaceArea > 0 ? fluxScale * distributedLanternPower / totalSurfaceArea : 0;

  if (focusedMirrorFlux && zoneReverse) {
    focusedMirrorFlux = -focusedMirrorFlux;
  }

  const totalFluxForZone = isDisk
    ? baseSolar + distributedMirrorFlux + distributedLanternFlux + focusedMirrorFlux + focusedLanternFlux
    : (baseSolar + distributedMirrorFlux + distributedLanternFlux) * ratio + focusedMirrorFlux + focusedLanternFlux;

  return Math.max(totalFluxForZone, 2.4e-5);
}

// The solver starts from the current assignment fluxes, then tunes the distribution
// for the climate state that will enter the next fixed physics step.
function runAdvancedOversightAssignments(project, deltaTime) {
  if (
    isEquilibrating ||
    !mirrorOversightSettings.advancedOversight ||
    !isSpaceMirrorFacilityFlagActive('advancedOversight')
  ) {
    SpaceMirrorAdvancedOversight.retryStates.delete(mirrorOversightSettings);
    return;
  }
  sanitizeMirrorDistribution();
  SpaceMirrorAdvancedOversight.runAssignments(project, mirrorOversightSettings, deltaTime);
}

class SpaceMirrorFacilityProject extends Project {
  constructor(config, name) {
    super(config, name);
    this.reversalAvailable = false;
    this.lanternDayNightPeriod = null;
    this.lanternDayNightFallbackPeriod = null;
    this.needsLanternDayNightPeriodMigration = false;
    this.mirrorOversightSettings = createDefaultMirrorOversightSettings();
    mirrorOversightSettings = this.mirrorOversightSettings;
  }

  isPermanentlyDisabled() {
    return super.isPermanentlyDisabled() || this.isBooleanFlagSet('stellarEngineMirrorFacilityLockout');
  }

  complete() {
    if (this.isPermanentlyDisabled()) {
      return;
    }
    super.complete();
  }

  enableHyperionLanternIfAvailable() {
    if (this.isCompleted && this.isBooleanFlagSet('hyperionLanternFacilityAccess')) {
      addEffect({
        target: 'building',
        targetId: 'hyperionLantern',
        effectId: 'space-mirror-facility-enable-hyperion-lantern',
        type: 'enable',
        sourceId: this
      });
    }
  }

  applyEffect(effect) {
    super.applyEffect(effect);
    if (effect.type === 'booleanFlag' && effect.flagId === 'hyperionLanternFacilityAccess') {
      this.enableHyperionLanternIfAvailable();
    }
  }

  applyCompletionEffect() {
    super.applyCompletionEffect();
    this.enableHyperionLanternIfAvailable();
  }

  enforceMirrorLockout() {
    const mirrorBuilding = buildings?.spaceMirror;
    if (mirrorBuilding && mirrorBuilding.isBooleanFlagSet && mirrorBuilding.isBooleanFlagSet('disableMirrorFacilityActivation') && mirrorBuilding.active > 0n) {
      applyFacilityActivationChange(mirrorBuilding, -mirrorBuilding.activeNumber);
    }
    const lanternBuilding = buildings?.hyperionLantern;
    if (lanternBuilding && lanternBuilding.isBooleanFlagSet && lanternBuilding.isBooleanFlagSet('disableMirrorFacilityActivation') && lanternBuilding.active > 0n) {
      applyFacilityActivationChange(lanternBuilding, -lanternBuilding.activeNumber);
    }
  }

  enableReversal() {
    this.reversalAvailable = true;
    if (typeof updateMirrorOversightUI === 'function') {
      updateMirrorOversightUI();
    }
  }

  update(deltaTime) {
    this.enforceMirrorLockout();
    sanitizeMirrorDistribution();
    super.update(deltaTime);
  }

  renderUI(container) {
    const mirrorDetails = document.createElement('div');
    mirrorDetails.classList.add('info-card', 'mirror-details-card');
    mirrorDetails.innerHTML = `
      <div class="card-header">
        <span class="card-title">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.status.mirrorTitle', 'Mirror Status')}</span>
      </div>
      <div class="card-body">
        <div class="stats-grid three-col">
          <div class="stat-item">
            <span class="stat-label">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.status.mirrors', 'Mirrors:')}</span>
            <span id="num-mirrors" class="stat-value">0</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.status.powerPerMirror', 'Power/Mirror:')}</span>
            <span id="power-per-mirror" class="stat-value">0 W</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.status.powerPerArea', 'Power/m²:')}</span>
            <span id="power-per-mirror-area" class="stat-value">0 W/m²</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.status.totalPower', 'Total Power:')}</span>
            <span id="total-power" class="stat-value">0 W</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.status.totalPowerPerArea', 'Total Power/m²:')}</span>
            <span id="total-power-area" class="stat-value">0 W/m²</span>
          </div>
        </div>
      </div>
      <div class="mirror-facility-overlay">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.status.incompleteOverlay', 'Complete facility to enable mirrors')}</div>
    `;
    mirrorDetails.classList.toggle('facility-incomplete', !this.isCompleted);
    if (typeof makeCollapsibleCard === 'function') makeCollapsibleCard(mirrorDetails);
    container.appendChild(mirrorDetails);

    const mirrorQuick = document.createElement('div');
    mirrorQuick.classList.add('quick-build-row');
    mirrorQuick.style.display = 'none';
    const mirrorQuickLabel = document.createElement('span');
    mirrorQuickLabel.classList.add('quick-build-label');
    mirrorQuickLabel.textContent = getSpaceMirrorText('ui.projects.spaceMirrorFacility.quickBuild.label', 'Quick Build:');
    mirrorQuick.appendChild(mirrorQuickLabel);
    const mirrorQuickButton = document.createElement('button');
    mirrorQuickButton.classList.add('quick-build-button');
    mirrorQuick.appendChild(mirrorQuickButton);
    // Reserve space so the build button can grow without moving the step controls
    const mirrorSpacer = document.createElement('div');
    mirrorSpacer.classList.add('qb-spacer');
    const mirrorMul = document.createElement('button');
    mirrorMul.classList.add('increment-button', 'qb-inc');
    mirrorMul.textContent = getSpaceMirrorText('ui.projects.common.timesTen', 'x10');
    mirrorQuick.appendChild(mirrorSpacer);
    const mirrorDiv = document.createElement('button');
    mirrorDiv.classList.add('increment-button', 'qb-inc');
    mirrorDiv.textContent = getSpaceMirrorText('ui.projects.common.divideTen', '/10');
    mirrorQuick.appendChild(mirrorDiv);
    mirrorQuick.appendChild(mirrorMul);
    const mirrorZero = document.createElement('button');
    mirrorZero.classList.add('increment-button', 'qb-inc');
    mirrorZero.textContent = getSpaceMirrorText('ui.projects.common.zero', '0');
    mirrorQuick.appendChild(mirrorZero);
    const mirrorMax = document.createElement('button');
    mirrorMax.classList.add('increment-button', 'qb-inc');
    mirrorMax.textContent = getSpaceMirrorText('ui.projects.common.max', 'Max');
    mirrorQuick.appendChild(mirrorMax);
    const mirrorCost = document.createElement('span');
    mirrorCost.classList.add('quick-build-cost');
    mirrorQuick.appendChild(mirrorCost);
    // Place inside the Mirror Status card body for nicer layout
    const mirrorCardBody = mirrorDetails.querySelector('.card-body');
    if (mirrorCardBody) mirrorCardBody.appendChild(mirrorQuick);

    const lanternDetails = document.createElement('div');
    lanternDetails.classList.add('info-card', 'lantern-details-card');
    lanternDetails.style.display = 'none';
    lanternDetails.innerHTML = `
      <div class="card-header">
        <span class="card-title">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.status.lanternTitle', 'Lantern Status')}</span>
      </div>
      <div class="card-body">
        <div class="stats-grid three-col">
          <div class="stat-item">
            <span class="stat-label">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.status.lanterns', 'Lanterns:')}</span>
            <span id="num-lanterns" class="stat-value">0</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.status.powerPerLantern', 'Power/Lantern:')}</span>
            <span id="power-per-lantern" class="stat-value">0 W</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.status.powerPerArea', 'Power/m²:')}</span>
            <span id="power-per-lantern-area" class="stat-value">0 W/m²</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.status.totalPower', 'Total Power:')}</span>
            <span id="total-lantern-power" class="stat-value">0 W</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.status.totalPowerPerArea', 'Total Power/m²:')}</span>
            <span id="total-lantern-area" class="stat-value">0 W/m²</span>
          </div>
        </div>
        <div id="rogue-day-night-control" class="lantern-day-night-control" style="display:none;">
          <label class="quick-build-label" for="rogue-day-night-period">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.dayNight.periodHours', 'Day-Night Period (hours):')}</label>
          <input type="number" id="rogue-day-night-period" class="lantern-day-night-period-input" min="1" max="1000" step="1">
          <span class="info-tooltip-icon" style="flex-shrink:0;" data-tooltip-text="${getSpaceMirrorText('ui.projects.spaceMirrorFacility.dayNight.tooltip', 'Set a 1-1000 hour day-night period for Lanterns. Leave this blank to follow the world\'s current natural day-night cycle, including changes made by Planetary Thrusters. Delete the number to return to the natural cycle.')}">&#9432;</span>
        </div>
      </div>
      <div class="mirror-facility-overlay">${getSpaceMirrorText('ui.projects.spaceMirrorFacility.status.incompleteLanternOverlay', 'Complete facility to enable lanterns')}</div>
    `;
    attachProjectInfoTooltips(lanternDetails);
    lanternDetails.classList.toggle('facility-incomplete', !this.isCompleted);
    if (typeof makeCollapsibleCard === 'function') makeCollapsibleCard(lanternDetails);
    container.appendChild(lanternDetails);

    const lanternQuick = document.createElement('div');
    lanternQuick.classList.add('quick-build-row');
    lanternQuick.style.display = 'none';
    const lanternQuickLabel = document.createElement('span');
    lanternQuickLabel.classList.add('quick-build-label');
    lanternQuickLabel.textContent = getSpaceMirrorText('ui.projects.spaceMirrorFacility.quickBuild.label', 'Quick Build:');
    lanternQuick.appendChild(lanternQuickLabel);
    const lanternQuickButton = document.createElement('button');
    lanternQuickButton.classList.add('quick-build-button');
    lanternQuick.appendChild(lanternQuickButton);
    // Reserve space so the build button can grow without moving the step controls
    const lanternSpacer = document.createElement('div');
    lanternSpacer.classList.add('qb-spacer');
    const lanternMul = document.createElement('button');
    lanternMul.classList.add('increment-button', 'qb-inc');
    lanternMul.textContent = getSpaceMirrorText('ui.projects.common.timesTen', 'x10');
    lanternQuick.appendChild(lanternSpacer);
    const lanternDiv = document.createElement('button');
    lanternDiv.classList.add('increment-button', 'qb-inc');
    lanternDiv.textContent = getSpaceMirrorText('ui.projects.common.divideTen', '/10');
    lanternQuick.appendChild(lanternDiv);
    lanternQuick.appendChild(lanternMul);
    const lanternZero = document.createElement('button');
    lanternZero.classList.add('increment-button', 'qb-inc');
    lanternZero.textContent = getSpaceMirrorText('ui.projects.common.zero', '0');
    lanternQuick.appendChild(lanternZero);
    const lanternMax = document.createElement('button');
    lanternMax.classList.add('increment-button', 'qb-inc');
    lanternMax.textContent = getSpaceMirrorText('ui.projects.common.max', 'Max');
    lanternQuick.appendChild(lanternMax);
    const lanternCost = document.createElement('span');
    lanternCost.classList.add('quick-build-cost');
    lanternQuick.appendChild(lanternCost);
    // Place inside the Lantern Status card body
    const lanternCardBody = lanternDetails.querySelector('.card-body');
    if (lanternCardBody) lanternCardBody.appendChild(lanternQuick);

    if (typeof initializeMirrorOversightUI === 'function') {
      initializeMirrorOversightUI(container);
    }
    
    const rogueDayNightInput = lanternDetails.querySelector('#rogue-day-night-period');
    
    projectElements[this.name] = {
      ...projectElements[this.name],
      mirrorDetails: {
        container: mirrorDetails,
        numMirrors: mirrorDetails.querySelector('#num-mirrors'),
        powerPerMirror: mirrorDetails.querySelector('#power-per-mirror'),
        powerPerMirrorArea: mirrorDetails.querySelector('#power-per-mirror-area'),
        totalPower: mirrorDetails.querySelector('#total-power'),
        totalPowerArea: mirrorDetails.querySelector('#total-power-area'),
      },
      lanternDetails: {
        container: lanternDetails,
        numLanterns: lanternDetails.querySelector('#num-lanterns'),
        powerPerLantern: lanternDetails.querySelector('#power-per-lantern'),
        powerPerLanternArea: lanternDetails.querySelector('#power-per-lantern-area'),
        totalPower: lanternDetails.querySelector('#total-lantern-power'),
        totalPowerArea: lanternDetails.querySelector('#total-lantern-area'),
        rogueDayNightControl: lanternDetails.querySelector('#rogue-day-night-control'),
        rogueDayNightInput: rogueDayNightInput,
      },
      quickBuild: {
        mirror: {
          container: mirrorQuick,
          button: mirrorQuickButton,
          mul: mirrorMul,
          div: mirrorDiv,
          zero: mirrorZero,
          max: mirrorMax,
          cost: mirrorCost,
          count: 1,
        },
        lantern: {
          container: lanternQuick,
          button: lanternQuickButton,
          mul: lanternMul,
          div: lanternDiv,
          zero: lanternZero,
          max: lanternMax,
          cost: lanternCost,
          count: 1,
        },
      },
    };

    const els = projectElements[this.name];
    els.quickBuild.mirror.button.addEventListener('click', () => {
      if (buildings.spaceMirror) {
        const buildCount = getQuickBuildCount(buildings.spaceMirror, els.quickBuild.mirror.count);
        buildings.spaceMirror.buildStructure(buildCount);
        this.updateUI();
      }
    });
    els.quickBuild.mirror.mul.addEventListener('click', () => {
      const nextCount = multiplyByTen(selectedBuildCounts.spaceMirror || els.quickBuild.mirror.count);
      selectedBuildCounts.spaceMirror = nextCount;
      els.quickBuild.mirror.count = nextCount;
      this.updateUI();
    });
    els.quickBuild.mirror.div.addEventListener('click', () => {
      const nextCount = divideByTen(selectedBuildCounts.spaceMirror || els.quickBuild.mirror.count);
      selectedBuildCounts.spaceMirror = nextCount;
      els.quickBuild.mirror.count = nextCount;
      this.updateUI();
    });
    els.quickBuild.mirror.zero.addEventListener('click', () => {
      const building = buildings.spaceMirror;
      applyFacilityActivationChange(building, -building.activeNumber);
      this.updateUI();
    });
    els.quickBuild.mirror.max.addEventListener('click', () => {
      const building = buildings.spaceMirror;
      applyFacilityActivationChange(building, building.countNumber - building.activeNumber);
      this.updateUI();
    });
    els.quickBuild.lantern.button.addEventListener('click', () => {
      if (buildings.hyperionLantern) {
        const buildCount = getQuickBuildCount(buildings.hyperionLantern, els.quickBuild.lantern.count);
        buildings.hyperionLantern.buildStructure(buildCount);
        this.updateUI();
      }
    });
    els.quickBuild.lantern.mul.addEventListener('click', () => {
      const nextCount = multiplyByTen(selectedBuildCounts.hyperionLantern || els.quickBuild.lantern.count);
      selectedBuildCounts.hyperionLantern = nextCount;
      els.quickBuild.lantern.count = nextCount;
      this.updateUI();
    });
    els.quickBuild.lantern.div.addEventListener('click', () => {
      const nextCount = divideByTen(selectedBuildCounts.hyperionLantern || els.quickBuild.lantern.count);
      selectedBuildCounts.hyperionLantern = nextCount;
      els.quickBuild.lantern.count = nextCount;
      this.updateUI();
    });
    els.quickBuild.lantern.zero.addEventListener('click', () => {
      const building = buildings.hyperionLantern;
      applyFacilityActivationChange(building, -building.activeNumber);
      this.updateUI();
    });
    els.quickBuild.lantern.max.addEventListener('click', () => {
      const building = buildings.hyperionLantern;
      applyFacilityActivationChange(building, building.countNumber - building.activeNumber);
      this.updateUI();
    });
    
    if (rogueDayNightInput) {
      const applyRogueDayNightPeriod = () => {
        if (rogueDayNightInput.value === '') {
          this.lanternDayNightPeriod = null;
          syncLanternDayNightPeriod(this);
          return;
        }
        const newPeriod = Math.max(1, Math.min(1000, Number(rogueDayNightInput.value)));
        if (this.lanternDayNightPeriod === null) {
          this.lanternDayNightFallbackPeriod = terraforming.celestialParameters.dayNightPeriod || 24;
        }
        this.lanternDayNightPeriod = newPeriod;
        rogueDayNightInput.value = newPeriod;
        if (canControlLanternDayNightCycle()) {
          syncLanternDayNightPeriod(this);
        }
      };

      rogueDayNightInput.addEventListener('focus', () => {
        rogueDayNightInput.dataset.editing = 'true';
      });
      rogueDayNightInput.addEventListener('blur', () => {
        rogueDayNightInput.dataset.editing = 'false';
      });
      rogueDayNightInput.addEventListener('input', applyRogueDayNightPeriod);
      rogueDayNightInput.addEventListener('change', applyRogueDayNightPeriod);
    }
  }

  updateUI() {
    const elements = projectElements[this.name];
    if (!elements || !elements.mirrorDetails) return;
    elements.mirrorDetails.container.classList.toggle('facility-incomplete', !this.isCompleted);
    const mirrorBuilding = buildings['spaceMirror'];
    const numMirrors = Number.isFinite(mirrorBuilding?.activeNumber)
      ? mirrorBuilding.activeNumber
      : (typeof buildingCountToNumber === 'function'
        ? buildingCountToNumber(mirrorBuilding?.active)
        : Math.max(0, Math.floor(Number(mirrorBuilding?.active) || 0)));
    const mirrorEffect = terraforming.calculateMirrorEffect();
    const mirrorResourceFactor = getFacilityResourceFactor(mirrorBuilding);
    const mirrorAssignmentShare = mirrorBuilding._allowFullProductivity
      ? 1
      : (Number.isFinite(mirrorBuilding._assignmentShare) ? mirrorBuilding._assignmentShare : 1);
    const powerPerMirror = mirrorEffect.interceptedPower * mirrorResourceFactor;
    const powerPerMirrorArea = mirrorEffect.powerPerUnitArea * mirrorResourceFactor;
    const totalPower = powerPerMirror * numMirrors * mirrorAssignmentShare;
    const totalPowerArea = powerPerMirrorArea * numMirrors * mirrorAssignmentShare;
    // Ensure unit text uses ASCII-safe format
    if (elements.mirrorDetails.powerPerMirrorArea) {
      elements.mirrorDetails.powerPerMirrorArea.textContent = `${formatNumber(powerPerMirrorArea, false, 2)} W/m²`;
    }
    if (elements.mirrorDetails.totalPowerArea) {
      elements.mirrorDetails.totalPowerArea.textContent = `${formatNumber(totalPowerArea, false, 2)} W/m²`;
    }

    elements.mirrorDetails.numMirrors.textContent = formatNumber(numMirrors, false, 2);
    elements.mirrorDetails.powerPerMirror.textContent = formatNumber(powerPerMirror, false, 2);
    elements.mirrorDetails.powerPerMirrorArea.textContent = `${formatNumber(powerPerMirrorArea, false, 2)} W/m²`;
    elements.mirrorDetails.totalPower.textContent = formatNumber(totalPower, false, 2);
    elements.mirrorDetails.totalPowerArea.textContent = `${formatNumber(totalPowerArea, false, 2)} W/m²`;

    if (elements.quickBuild && elements.quickBuild.mirror) {
      const qb = elements.quickBuild.mirror;
      qb.container.style.display = this.isCompleted ? 'grid' : 'none';
      if (this.isCompleted) {
        const building = buildings.spaceMirror;
        syncQuickBuildCount(qb, 'spaceMirror');
        const buildCount = getQuickBuildCount(building, qb.count);
        qb.button.textContent = getSpaceMirrorText(
          'ui.projects.spaceMirrorFacility.quickBuild.build',
          `Build ${formatNumber(buildCount, true)} ${building.displayName}`,
          { count: formatNumber(buildCount, true), name: building.displayName }
        );
        const canAfford = typeof building.canAfford === 'function' ? building.canAfford(buildCount) : true;
        if (qb.button.classList) {
          if (!canAfford) qb.button.classList.add('cant-afford');
          else qb.button.classList.remove('cant-afford');
        } else {
          qb.button.style.color = canAfford ? '' : 'red';
        }
        if (qb.cost) {
          updateQuickBuildCostDisplay(qb.cost, building, buildCount);
        }
      } else if (qb.cost) {
        clearQuickBuildCost(qb.cost);
      }
    }

    if (elements.lanternDetails) {
      const lantern = buildings.hyperionLantern;
      const showLanternStatus = canShowLanternMirrorFacilityStatus(this);
      const showLantern = this.isCompleted && isLanternMirrorFacilityAvailable();
      elements.lanternDetails.container.style.display = showLanternStatus ? 'block' : 'none';
      elements.lanternDetails.container.classList.toggle('facility-incomplete', !this.isCompleted);
      if (elements.quickBuild && elements.quickBuild.lantern) {
        elements.quickBuild.lantern.container.style.display = showLantern ? 'grid' : 'none';
      }
      
      const canControlDayNight = canControlLanternDayNightCycle();
      if (elements.lanternDetails.rogueDayNightControl) {
        elements.lanternDetails.rogueDayNightControl.style.display = (showLantern && canControlDayNight) ? 'flex' : 'none';
      }
      if (elements.lanternDetails.rogueDayNightInput && canControlDayNight && typeof terraforming !== 'undefined') {
        if (this.needsLanternDayNightPeriodMigration) {
          const storedPeriod = terraforming.celestialParameters.dayNightPeriod || 24;
          this.lanternDayNightPeriod = Math.max(1, Math.min(1000, storedPeriod));
          this.lanternDayNightFallbackPeriod = storedPeriod;
          this.needsLanternDayNightPeriodMigration = false;
        }
        const dayNightInput = elements.lanternDetails.rogueDayNightInput;
        if (document.activeElement !== dayNightInput && dayNightInput.dataset.editing !== 'true') {
          const inputValue = this.lanternDayNightPeriod === null ? '' : this.lanternDayNightPeriod;
          if (dayNightInput.value !== String(inputValue)) dayNightInput.value = inputValue;
        }
      }
      
      if (showLantern) {
        const birchWorldProject = projectManager.projects.birchWorld;
        const usesBirchLayerArea = birchWorldProject?.unlocked && birchWorldProject.isCurrentSmbhShellworld();
        const area = usesBirchLayerArea
          ? terraforming.celestialParameters.surfaceArea
          : (terraforming.celestialParameters.crossSectionArea || terraforming.celestialParameters.surfaceArea);
        const numLanterns = Number.isFinite(lantern?.activeNumber)
          ? lantern.activeNumber
          : (typeof buildingCountToNumber === 'function'
            ? buildingCountToNumber(lantern?.active)
            : Math.max(0, Math.floor(Number(lantern?.active) || 0)));
        const lanternAssignmentShare = lantern._allowFullProductivity
          ? 1
          : (Number.isFinite(lantern._assignmentShare) ? lantern._assignmentShare : 1);
        const powerPerLantern = getLanternPowerPerBuilding(lantern);
        const powerPerLanternArea = area > 0 ? powerPerLantern / area : 0;
        const totalLanternPower = powerPerLantern * numLanterns * lanternAssignmentShare;
        const totalLanternArea = powerPerLanternArea * numLanterns * lanternAssignmentShare;
        // Ensure unit text uses ASCII-safe format
        if (elements.lanternDetails.powerPerLanternArea) {
          elements.lanternDetails.powerPerLanternArea.textContent = `${formatNumber(powerPerLanternArea, false, 2)} W/²`;
        }
        if (elements.lanternDetails.totalPowerArea) {
          elements.lanternDetails.totalPowerArea.textContent = `${formatNumber(totalLanternArea, false, 2)} W/²`;
        }
        elements.lanternDetails.numLanterns.textContent = formatNumber(numLanterns, false, 2);
        elements.lanternDetails.powerPerLantern.textContent = formatNumber(powerPerLantern, false, 2);
        elements.lanternDetails.powerPerLanternArea.textContent = `${formatNumber(powerPerLanternArea, false, 2)} W/m²`;
        elements.lanternDetails.totalPower.textContent = formatNumber(totalLanternPower, false, 2);
        elements.lanternDetails.totalPowerArea.textContent = `${formatNumber(totalLanternArea, false, 2)} W/m²`;

        if (elements.quickBuild && elements.quickBuild.lantern) {
          const qb = elements.quickBuild.lantern;
          syncQuickBuildCount(qb, 'hyperionLantern');
          const buildCount = getQuickBuildCount(lantern, qb.count);
          qb.button.textContent = getSpaceMirrorText(
            'ui.projects.spaceMirrorFacility.quickBuild.build',
            `Build ${formatNumber(buildCount, true)} ${lantern.displayName}`,
            { count: formatNumber(buildCount, true), name: lantern.displayName }
          );
          const canAfford = typeof lantern.canAfford === 'function' ? lantern.canAfford(buildCount) : true;
          if (qb.button.classList) {
            if (!canAfford) qb.button.classList.add('cant-afford');
            else qb.button.classList.remove('cant-afford');
          } else {
            qb.button.style.color = canAfford ? '' : 'red';
          }
          if (qb.cost) {
            updateQuickBuildCostDisplay(qb.cost, lantern, buildCount);
          }
        }
      } else if (elements.quickBuild && elements.quickBuild.lantern && elements.quickBuild.lantern.cost) {
        clearQuickBuildCost(elements.quickBuild.lantern.cost);
      }
    }

    if (typeof updateMirrorOversightUI === 'function') {
      updateMirrorOversightUI();
    }
  }

  saveAutomationSettings() {
    return {
      ...super.saveAutomationSettings(),
      lanternDayNightPeriod: this.lanternDayNightPeriod,
      mirrorOversightSettings: buildMirrorOversightAutomationSnapshot(this.mirrorOversightSettings)
    };
  }

  loadAutomationSettings(settings = {}, options = {}) {
    super.loadAutomationSettings(settings);
    if (Object.prototype.hasOwnProperty.call(settings, 'lanternDayNightPeriod')) {
      const savedPeriod = Number(settings.lanternDayNightPeriod);
      if (settings.lanternDayNightPeriod === null) {
        this.lanternDayNightPeriod = null;
      } else {
        if (this.lanternDayNightPeriod === null) {
          this.lanternDayNightFallbackPeriod = terraforming.celestialParameters.dayNightPeriod || 24;
        }
        this.lanternDayNightPeriod = Math.max(1, Math.min(1000, savedPeriod));
      }
      syncLanternDayNightPeriod(this);
    }
    if (!Object.prototype.hasOwnProperty.call(settings, 'mirrorOversightSettings')) {
      return;
    }
    const preserveAdvancedAssignments = options.isPresetApplication === true
      && this.mirrorOversightSettings?.advancedOversight === true
      && settings.mirrorOversightSettings?.advancedOversight === true;
    const currentAdvancedAssignments = preserveAdvancedAssignments
      ? {
          mirrors: { ...(this.mirrorOversightSettings.assignments?.mirrors || {}) },
          lanterns: { ...(this.mirrorOversightSettings.assignments?.lanterns || {}) },
          reversalMode: { ...(this.mirrorOversightSettings.assignments?.reversalMode || {}) },
        }
      : null;
    if (options.isPresetApplication !== true) {
      this.mirrorOversightSettings = createDefaultMirrorOversightSettings();
      mirrorOversightSettings = this.mirrorOversightSettings;
    }
    applyMirrorOversightSettings(
      this.mirrorOversightSettings,
      settings.mirrorOversightSettings || {},
      { restoreProjectedState: options.isPresetApplication !== true }
    );
    if (currentAdvancedAssignments) {
      this.mirrorOversightSettings.assignments.mirrors = currentAdvancedAssignments.mirrors;
      this.mirrorOversightSettings.assignments.lanterns = currentAdvancedAssignments.lanterns;
      this.mirrorOversightSettings.assignments.reversalMode = currentAdvancedAssignments.reversalMode;
      syncMirrorAssignmentMode(this.mirrorOversightSettings);
    }

    if (typeof updateMirrorOversightUI === 'function') {
      updateMirrorOversightUI();
    }
  }

  saveState() {
    return {
      ...super.saveState(),
      lanternDayNightPeriod: this.lanternDayNightPeriod,
      lanternDayNightFallbackPeriod: this.lanternDayNightFallbackPeriod,
      mirrorOversightSettings: JSON.parse(JSON.stringify(this.mirrorOversightSettings)),
    };
  }

  loadState(state) {
    super.loadState(state);
    if (Object.prototype.hasOwnProperty.call(state || {}, 'lanternDayNightPeriod')) {
      const savedPeriod = Number(state.lanternDayNightPeriod);
      this.lanternDayNightPeriod = state.lanternDayNightPeriod === null
        ? null
        : Math.max(1, Math.min(1000, savedPeriod));
      this.lanternDayNightFallbackPeriod = state.lanternDayNightFallbackPeriod || null;
      this.needsLanternDayNightPeriodMigration = false;
    } else {
      this.lanternDayNightPeriod = null;
      this.lanternDayNightFallbackPeriod = null;
      this.needsLanternDayNightPeriodMigration = true;
    }
    this.mirrorOversightSettings = createDefaultMirrorOversightSettings();
    mirrorOversightSettings = this.mirrorOversightSettings;
    applyMirrorOversightSettings(
      this.mirrorOversightSettings,
      state?.mirrorOversightSettings,
      { restoreAdvancedAssignments: true }
    );

    if (typeof updateMirrorOversightUI === 'function') {
      updateMirrorOversightUI();
    }
  }

  prepareTravelSnapshot(resetLevel = GAME_RESET_LEVEL.PLANET) {
    sanitizeMirrorDistribution();
  }

  saveTravelState(resetLevel = GAME_RESET_LEVEL.PLANET) {
    const settings = this.mirrorOversightSettings;
    if (gameSettings.preserveProjectSettingsOnTravel) {
      return {
        mirrorOversightSettings: buildMirrorOversightTravelSnapshot(settings),
      };
    }
    return {
      mirrorOversightSettings: {
        targets: { ...settings.targets },
        tempMode: { ...settings.tempMode },
        priority: { ...settings.priority },
        allowAvailableToHeat: settings.allowAvailableToHeat,
      },
    };
  }

  loadTravelState(state = {}) {
    this.mirrorOversightSettings = createDefaultMirrorOversightSettings();
    mirrorOversightSettings = this.mirrorOversightSettings;
    const saved = state.mirrorOversightSettings || state;
    if (gameSettings.preserveProjectSettingsOnTravel) {
      applyMirrorOversightSettings(this.mirrorOversightSettings, saved);
    } else {
      applyMirrorOversightTravelSettings(this.mirrorOversightSettings, saved);
    }

    if (typeof updateMirrorOversightUI === 'function') {
      updateMirrorOversightUI();
    }
  }
}

// Expose constructor globally for browser usage
if (typeof globalThis !== 'undefined') {
  globalThis.SpaceMirrorFacilityProject = SpaceMirrorFacilityProject;
  globalThis.setMirrorDistribution = setMirrorDistribution;
  globalThis.resetMirrorOversightSettings = resetMirrorOversightSettings;
  globalThis.initializeMirrorOversightUI = initializeMirrorOversightUI;
  globalThis.updateMirrorOversightUI = updateMirrorOversightUI;
  globalThis.updateZonalFluxTable = updateZonalFluxTable;
  globalThis.applyFocusedMelt = applyFocusedMelt;
  globalThis.calculateZoneSolarFluxWithFacility = calculateZoneSolarFluxWithFacility;
  globalThis.toggleFinerControls = toggleFinerControls;
  globalThis.updateAssignmentDisplays = updateAssignmentDisplays;
  globalThis.toggleAdvancedOversight = toggleAdvancedOversight;
  globalThis.runAdvancedOversightAssignments = runAdvancedOversightAssignments;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    SpaceMirrorFacilityProject,
    setMirrorDistribution,
    resetMirrorOversightSettings,
    initializeMirrorOversightUI,
    updateMirrorOversightUI,
    updateZonalFluxTable,
    applyFocusedMelt,
    calculateZoneSolarFluxWithFacility,
    distributeAssignmentsFromSliders,
    distributeAutoAssignments,
    toggleFinerControls,
    updateAssignmentDisplays,
    toggleAdvancedOversight,
    runAdvancedOversightAssignments,
  };
}








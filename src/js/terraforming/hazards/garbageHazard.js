function isPlainObject(value) {
  return value !== null && value.constructor === Object;
}

function withHazardSeverity(entry, defaultSeverity = 1) {
  if (!isPlainObject(entry)) {
    return { value: entry, severity: defaultSeverity };
  }

  const result = { ...entry };
  if (!Object.prototype.hasOwnProperty.call(result, 'severity')) {
    result.severity = defaultSeverity;
  }

  return result;
}

function normalizeHazardPenalties(penalties) {
  const source = isPlainObject(penalties) ? penalties : {};
  const normalized = {};

  Object.keys(source).forEach((key) => {
    normalized[key] = withHazardSeverity(source[key]);
  });

  return normalized;
}

function normalizeGarbageParameters(parameters) {
  const source = isPlainObject(parameters) ? parameters : {};
  const normalized = {};

  Object.keys(source).forEach((key) => {
    if (key === 'penalties') {
      normalized.penalties = normalizeHazardPenalties(source.penalties);
      return;
    }

    if (key === 'surfaceResources') {
      if (isPlainObject(source.surfaceResources)) {
        normalized.surfaceResources = {};
        Object.keys(source.surfaceResources).forEach((resourceKey) => {
          const resourceConfig = source.surfaceResources[resourceKey];
          normalized.surfaceResources[resourceKey] = isPlainObject(resourceConfig)
            ? { ...resourceConfig }
            : { amountMultiplier: 1 };
        });
      } else if (Array.isArray(source.surfaceResources)) {
        normalized.surfaceResources = {};
        source.surfaceResources.forEach((resourceKey) => {
          normalized.surfaceResources[resourceKey] = { amountMultiplier: 1 };
        });
      } else {
        normalized.surfaceResources = {};
      }
      return;
    }

    normalized[key] = withHazardSeverity(source[key]);
  });

  if (!Object.prototype.hasOwnProperty.call(normalized, 'penalties')) {
    normalized.penalties = {};
  }

  if (!Object.prototype.hasOwnProperty.call(normalized, 'surfaceResources')) {
    normalized.surfaceResources = {};
  }

  return normalized;
}

const HIDE_WHEN_SMALL_THRESHOLD = terraformingParameters.hazards.garbage.hideWhenSmallThreshold;

class GarbageHazard {
  constructor(manager) {
    this.manager = manager;
    this.androidAttritionRates = {};
    this.pendingAndroidLoss = 0;
    this.pendingAttritionSeconds = 0;
    this.clearedCategories = {};
    this.androidAttritionDelaySeconds = 0;
    this.permanentlyCleared = false;
  }

  normalize(parameters) {
    return normalizeGarbageParameters(parameters);
  }

  resetClearedCategories() {
    if (this.permanentlyCleared) {
      return;
    }
    this.clearedCategories = {};
  }

  isResourceCleared(currentAmount, initialAmount, resource) {
    if (initialAmount <= 0 || currentAmount <= 0) {
      return true;
    }
    return !!(resource && resource.hideWhenSmall && currentAmount < HIDE_WHEN_SMALL_THRESHOLD);
  }

  markCategoryCleared(key, currentAmount, initialAmount, resource) {
    if (this.isResourceCleared(currentAmount, initialAmount, resource)) {
      this.clearedCategories[key] = true;
    }
  }

  isCategoryCleared(key) {
    return !!this.clearedCategories[key];
  }

  getClearedCategories() {
    if (this.permanentlyCleared) {
      this.setAllCategoriesCleared(this.manager.parameters.garbage);
    }
    return { ...this.clearedCategories };
  }

  save() {
    return {
      clearedCategories: this.getClearedCategories(),
      androidAttritionDelaySeconds: this.androidAttritionDelaySeconds,
      permanentlyCleared: this.permanentlyCleared
    };
  }

  load(data) {
    const cleared = (data && data.clearedCategories) || {};
    this.clearedCategories = { ...cleared };
    const storedDelay = data && data.androidAttritionDelaySeconds !== undefined
      ? data.androidAttritionDelaySeconds
      : 0;
    this.androidAttritionDelaySeconds = Math.max(0, storedDelay || 0);
    this.permanentlyCleared = !!(data && data.permanentlyCleared);
  }

  setAllCategoriesCleared(garbageParameters) {
    const surfaceResources = garbageParameters?.surfaceResources || {};
    const resourceKeys = Object.keys(surfaceResources);
    const cleared = {};
    resourceKeys.forEach((resourceKey) => {
      cleared[resourceKey] = true;
    });
    this.clearedCategories = cleared;
  }

  isCleared(terraforming, garbageParameters) {
    if (this.permanentlyCleared) {
      this.setAllCategoriesCleared(garbageParameters);
      return true;
    }

    const surfaceResources = garbageParameters?.surfaceResources || {};
    const resourceKeys = Object.keys(surfaceResources);
    if (!resourceKeys.length) {
      return true;
    }

    let resourcesState = null;
    try {
      resourcesState = resources;
    } catch (error) {
      resourcesState = null;
    }

    const resourcesObj = resourcesState && resourcesState.surface ? resourcesState : { surface: {} };

    for (let index = 0; index < resourceKeys.length; index += 1) {
      const resourceKey = resourceKeys[index];
      const garbageResource = resourcesObj.surface[resourceKey];
      const currentAmount = Number.isFinite(garbageResource?.value) ? garbageResource.value : 0;
      const initialAmount = Number.isFinite(garbageResource?.initialValue) ? garbageResource.initialValue : 0;
      const resourceCleared = this.isResourceCleared(currentAmount, initialAmount, garbageResource);
      this.markCategoryCleared(resourceKey, currentAmount, initialAmount, garbageResource);
      if (!resourceCleared) {
        return false;
      }
    }

    return true;
  }

  formatGarbageResourceName(key) {
    const withSpaces = `${key}`.replace(/([A-Z])/g, ' $1');
    return withSpaces.charAt(0).toUpperCase() + withSpaces.slice(1);
  }

  initializeResources(terraforming, garbageParameters, options = {}) {
    if (!garbageParameters || !garbageParameters.surfaceResources) {
      return;
    }

    this.resetClearedCategories();
    this.initializeAndroidAttritionDelay(garbageParameters, options);

    const surfaceResourcesConfig = isPlainObject(garbageParameters.surfaceResources)
      ? garbageParameters.surfaceResources
      : {};
    const surfaceResourceKeys = Object.keys(surfaceResourcesConfig);
    if (!surfaceResourceKeys.length) {
      return;
    }

    let resourcesState = null;
    try {
      resourcesState = resources;
    } catch (error) {
      resourcesState = null;
    }

    const resourcesObj = resourcesState && resourcesState.surface ? resourcesState : null;
    if (!resourcesObj) {
      return;
    }
    const initialLand = resolveWorldGeometricLand(terraforming, resourcesObj.surface.land);
    const unlockOnly = options.unlockOnly === true;

    let ResourceClass = null;
    try {
      ResourceClass = Resource;
    } catch (error) {
      ResourceClass = null;
    }

    let unlock = null;
    try {
      unlock = unlockResource;
    } catch (error) {
      unlock = null;
    }

    surfaceResourceKeys.forEach((resourceKey) => {
      const resourceConfig = surfaceResourcesConfig[resourceKey] || {};
      const amountMultiplier = resourceConfig.amountMultiplier === undefined ? 1 : resourceConfig.amountMultiplier;
      const calculatedValue = initialLand * amountMultiplier;
      const resourceValue = unlockOnly ? 0 : calculatedValue;

      if (resourcesObj.surface[resourceKey]) {
        const existingResource = resourcesObj.surface[resourceKey];
        existingResource.unlocked = true;
        if (!unlockOnly && (options.resetValue === true || existingResource.value === 0)) {
          existingResource.value = resourceValue;
        }
        existingResource.initialValue = calculatedValue;
        if (unlock && unlock.call) {
          unlock(existingResource);
        }
        return;
      }

      if (!ResourceClass) {
        return;
      }

      const resourceData = {
        name: resourceKey,
        displayName: this.formatGarbageResourceName(resourceKey),
        category: 'surface',
        initialValue: calculatedValue,
        hasCap: false,
        unlocked: true,
        hideWhenSmall: true,
        unit: 'ton'
      };

      const newResource = new ResourceClass(resourceData);
      newResource.value = resourceValue;
      resourcesObj.surface[resourceKey] = newResource;

      if (unlock && unlock.call) {
        unlock(newResource);
      }
    });
  }

  initializeAndroidAttritionDelay(garbageParameters, options = {}) {
    const penalties = garbageParameters && garbageParameters.penalties ? garbageParameters.penalties : {};
    const hasAttritionPenalty = Object.keys(penalties).some((key) => {
      const entry = penalties[key];
      return entry && entry.androidAttrition !== undefined;
    });
    this.androidAttritionDelaySeconds = (!options.unlockOnly && hasAttritionPenalty) ? 60 : 0;
  }

  getAndroidAttritionDelaySeconds() {
    return this.androidAttritionDelaySeconds || 0;
  }

  clearEffectsOnTravel() {
    this.androidAttritionRates = {};
    this.androidAttritionDelaySeconds = 0;

    const clearHazardEffects = (target) => {
      if (target && target.removeEffect) {
        target.removeEffect({ sourceId: 'hazardPenalties' });
      }
    };

    let nanotech = null;
    try {
      nanotech = nanotechManager;
    } catch (error) {
      nanotech = null;
    }
    clearHazardEffects(nanotech);

    let scanner = null;
    try {
      scanner = oreScanner;
    } catch (error) {
      scanner = null;
    }
    clearHazardEffects(scanner);

    let lifeModule = null;
    try {
      lifeModule = lifeManager;
    } catch (error) {
      lifeModule = null;
    }
    clearHazardEffects(lifeModule);
  }

  applyEffects({ addEffect, buildings, colonies }, garbageParameters) {
    if (!garbageParameters || !garbageParameters.penalties || !garbageParameters.surfaceResources) {
      this.androidAttritionRates = {};
      return false;
    }

    if (this.permanentlyCleared) {
      this.androidAttritionRates = {};
      this.setAllCategoriesCleared(garbageParameters);
      return false;
    }

    let resourcesState = null;
    try {
      resourcesState = resources;
    } catch (error) {
      resourcesState = null;
    }

    const resourcesObj = resourcesState && resourcesState.surface ? resourcesState : null;
    if (!resourcesObj) {
      this.androidAttritionRates = {};
      return false;
    }

    this.androidAttritionRates = {};
    let appliedEffectCount = 0;
    const addHazardEffect = (effect) => {
      appliedEffectCount += 1;
      addEffect(effect);
    };

    let nanotech = null;
    try {
      nanotech = nanotechManager;
    } catch (error) {
      nanotech = null;
    }

    let oreScannerModule = null;
    try {
      oreScannerModule = oreScanner;
    } catch (error) {
      oreScannerModule = null;
    }

    let lifeModule = null;
    try {
      lifeModule = lifeManager;
    } catch (error) {
      lifeModule = null;
    }

    const androidResource = resourcesState?.colony?.androids || null;

    const garbageResourceKeys = Object.keys(garbageParameters.surfaceResources);
    let allCleared = true;

    garbageResourceKeys.forEach((garbageResourceKey) => {
      const garbageResource = resourcesObj.surface[garbageResourceKey];
      if (!garbageResource) {
        return;
      }

      const currentAmount = Number.isFinite(garbageResource.value) ? garbageResource.value : 0;
      const initialAmount = Number.isFinite(garbageResource.initialValue) ? garbageResource.initialValue : 1;
      const resourceCleared = this.isResourceCleared(currentAmount, initialAmount, garbageResource);
      this.markCategoryCleared(garbageResourceKey, currentAmount, initialAmount, garbageResource);
      if (!resourceCleared) {
        allCleared = false;
      } else {
        return;
      }

      const penalties = garbageParameters.penalties[garbageResourceKey];
      if (!penalties) {
        return;
      }

      const hazardEffectName = `Garbage Hazard (${this.formatGarbageResourceName(garbageResourceKey)})`;
      const garbageRatio = initialAmount > 0 ? Math.min(1, Math.max(0, currentAmount / initialAmount)) : 0;

      if (penalties.sandHarvesterMultiplier !== undefined && buildings.sandQuarry) {
        const minMultiplier = Number.isFinite(penalties.sandHarvesterMultiplier) ? penalties.sandHarvesterMultiplier : 0.1;
        const productionMultiplier = 1 - garbageRatio * (1 - minMultiplier);

        addHazardEffect({
          effectId: `garbageHazard-${garbageResourceKey}-sandHarvester`,
          target: 'building',
          targetId: 'sandQuarry',
          type: 'resourceProductionMultiplier',
          resourceCategory: 'colony',
          resourceTarget: 'silicon',
          value: productionMultiplier,
          sourceId: 'hazardPenalties',
          name: hazardEffectName,
        });
      }

      if (penalties.nanoColonyGrowthMultiplier !== undefined && nanotech) {
        const minMultiplier = Number.isFinite(penalties.nanoColonyGrowthMultiplier) ? penalties.nanoColonyGrowthMultiplier : 0.1;
        const growthMultiplier = 1 - garbageRatio * (1 - minMultiplier);

        addHazardEffect({
          effectId: `garbageHazard-${garbageResourceKey}-nanoColony`,
          target: 'nanotechManager',
          type: 'nanoColonyGrowthMultiplier',
          value: growthMultiplier,
          sourceId: 'hazardPenalties',
          name: hazardEffectName,
        });
      }

      if (penalties.happiness !== undefined) {
        const maxPenalty = Number.isFinite(penalties.happiness) ? Math.abs(penalties.happiness) : 0.1;
        const happinessPenalty = garbageRatio * maxPenalty;

        Object.keys(colonies).forEach((colonyId) => {
          addHazardEffect({
            effectId: `garbageHazard-${garbageResourceKey}-happiness-${colonyId}`,
            target: 'colony',
            targetId: colonyId,
            type: 'happinessPenalty',
            value: happinessPenalty,
            sourceId: 'hazardPenalties',
            name: hazardEffectName,
          });
        });
      }

      if (penalties.oreScanningSpeedMultiplier !== undefined && oreScannerModule) {
        const minMultiplier = Number.isFinite(penalties.oreScanningSpeedMultiplier) ? penalties.oreScanningSpeedMultiplier : 0.1;
        const scanningMultiplier = 1 - garbageRatio * (1 - minMultiplier);

        addHazardEffect({
          effectId: `garbageHazard-${garbageResourceKey}-oreScanning`,
          target: 'oreScanner',
          type: 'scanningSpeedMultiplier',
          value: scanningMultiplier,
          sourceId: 'hazardPenalties',
          name: hazardEffectName,
        });
      }

      if (penalties.lifeGrowthMultiplier !== undefined && lifeModule) {
        const minMultiplier = Number.isFinite(penalties.lifeGrowthMultiplier) ? penalties.lifeGrowthMultiplier : 0.1;
        const lifeMultiplier = 1 - garbageRatio * (1 - minMultiplier);

        addHazardEffect({
          effectId: `garbageHazard-${garbageResourceKey}-lifeGrowth`,
          target: 'lifeManager',
          type: 'lifeGrowthMultiplier',
          value: lifeMultiplier,
          sourceId: 'hazardPenalties',
          name: hazardEffectName,
        });
      }

      if (penalties.androidAttrition !== undefined && androidResource) {
        const attritionRate = Number.isFinite(penalties.androidAttrition) ? penalties.androidAttrition : 0.001;
        this.androidAttritionRates[garbageResourceKey] = garbageRatio * attritionRate;
      }
    });

    if (allCleared) {
      this.permanentlyCleared = true;
      this.setAllCategoriesCleared(garbageParameters);
    } else {
      this.clearedCategories = {};
    }

    return appliedEffectCount > 0;
  }

  update(deltaSeconds, accumulatedChanges = null) {
    if (!this.androidAttritionRates || deltaSeconds <= 0) {
      return;
    }

    let remainingSeconds = deltaSeconds;
    if (this.androidAttritionDelaySeconds > 0) {
      const delayConsumed = Math.min(this.androidAttritionDelaySeconds, remainingSeconds);
      this.androidAttritionDelaySeconds -= delayConsumed;
      remainingSeconds -= delayConsumed;
      if (remainingSeconds <= 0) {
        return;
      }
    }

    let totalAttritionRate = 0;
    Object.values(this.androidAttritionRates).forEach((rate) => {
      if (Number.isFinite(rate)) {
        totalAttritionRate += rate;
      }
    });

    if (totalAttritionRate <= 0) {
      return;
    }

    const androidResource = resources.colony.androids;
    const currentAndroids = androidResource.value;
    // Androids already consumed this tick cannot also be destroyed by radiation.
    const available = currentAndroids + Math.min(0, accumulatedChanges?.colony.androids || 0);
    if (available <= 0) {
      return;
    }

    const androidLoss = Math.min(available, currentAndroids * totalAttritionRate * remainingSeconds);
    androidResource.value -= androidLoss;
    this.pendingAndroidLoss += androidLoss;
    this.pendingAttritionSeconds += remainingSeconds;
    if (!accumulatedChanges) {
      this.applyPendingAndroidSalvage();
    }
  }

  applyPendingAndroidSalvage() {
    if (this.pendingAndroidLoss <= 0) {
      return;
    }
    const source = getLocalizedRateSource(
      'hazard:radioactiveAttrition',
      'ui.resourceRates.sources.radioactiveAttrition',
      'Radioactive Attrition'
    );
    const androids = resources.colony.androids;
    androids.modifyRate(-this.pendingAndroidLoss / this.pendingAttritionSeconds, source, 'hazard');
    for (const conversion of getMaintenanceConversionEntries(androids)) {
      const target = resources[conversion.category][conversion.resource];
      const amount = this.pendingAndroidLoss * conversion.value;
      target.increase(amount, true);
      target.modifyRate(amount / this.pendingAttritionSeconds, source, 'hazard');
      if (!target.unlocked) {
        target.enable();
      }
    }
    this.pendingAndroidLoss = 0;
    this.pendingAttritionSeconds = 0;
  }
}

try {
  window.GarbageHazard = GarbageHazard;
} catch (error) {
  try {
    global.GarbageHazard = GarbageHazard;
  } catch (innerError) {
    // no-op
  }
}

try {
  module.exports = { GarbageHazard };
} catch (error) {
  // Module system not available in browser
}

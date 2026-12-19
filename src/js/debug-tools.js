(function(){
  const isNode = typeof module !== 'undefined' && module.exports;
  let waterCycleInstance,
      co2CycleInstance,
      rapidSublimationRateCO2,
      methaneCycleInstance,
      calculateWaterEvaporationRate,
      calculateWaterSublimationRate,
      calculateMethaneEvaporationRate,
      calculateMethaneSublimationRate,
      getZonePercentage,
      getZoneRatio,
      estimateCoverage,
      reconstructJournalState,
      calculateAtmosphericPressure,
      boilingPointWater,
      boilingPointMethane;
  if (isNode) {
    const waterMod = require('./terraforming/water-cycle.js');
    waterCycleInstance = waterMod.waterCycle;
    boilingPointWater = waterMod.boilingPointWater;
    calculateWaterEvaporationRate = waterMod.calculateWaterEvaporationRate;
    calculateWaterSublimationRate = waterMod.calculateWaterSublimationRate;
    const dryIceMod = require('./terraforming/dry-ice-cycle.js');
    co2CycleInstance = dryIceMod.co2Cycle;
    rapidSublimationRateCO2 = dryIceMod.rapidSublimationRateCO2;

    const hydrocarbonMod = require('./terraforming/hydrocarbon-cycle.js');
    methaneCycleInstance = hydrocarbonMod.methaneCycle;
    calculateMethaneEvaporationRate = hydrocarbonMod.calculateMethaneEvaporationRate;
    calculateMethaneSublimationRate = hydrocarbonMod.calculateMethaneSublimationRate;
    boilingPointMethane = hydrocarbonMod.boilingPointMethane;

    const physics = require('./terraforming/physics.js');
    calculateAtmosphericPressure = physics.calculateAtmosphericPressure;

    const zonesMod = require('./terraforming/zones.js');
    getZonePercentage = zonesMod.getZonePercentage;
    getZoneRatio = zonesMod.getZoneRatio;
    estimateCoverage = zonesMod.estimateCoverage;
    globalThis.ZONES = zonesMod.ZONES;

    reconstructJournalState = require('./journal-reconstruction.js');
  } else {
    waterCycleInstance = globalThis.waterCycle;
    co2CycleInstance = globalThis.co2Cycle;
    rapidSublimationRateCO2 = globalThis.rapidSublimationRateCO2;
    methaneCycleInstance = globalThis.methaneCycle;
    calculateWaterEvaporationRate = globalThis.calculateWaterEvaporationRate;
    calculateWaterSublimationRate = globalThis.calculateWaterSublimationRate;
    calculateMethaneEvaporationRate = globalThis.calculateMethaneEvaporationRate;
    calculateMethaneSublimationRate = globalThis.calculateMethaneSublimationRate;
    boilingPointWater = globalThis.boilingPointWater;
    boilingPointMethane = globalThis.boilingPointMethane;
    getZonePercentage = globalThis.getZonePercentage;
    getZoneRatio = globalThis.getZoneRatio;
    estimateCoverage = globalThis.estimateCoverage;
    reconstructJournalState = globalThis.reconstructJournalState;
    calculateAtmosphericPressure = globalThis.calculateAtmosphericPressure;
  }
  function captureValues() {
    const globalVals = {
      ice: resources.surface.ice?.value || 0,
      liquidWater: resources.surface.liquidWater?.value || 0,
      dryIce: resources.surface.dryIce?.value || 0,
      liquidCO2: resources.surface.liquidCO2?.value || 0,
      liquidHydrogen: resources.surface.liquidHydrogen?.value || 0,
      liquidMethane: resources.surface.liquidMethane?.value || 0,
      hydrocarbonIce: resources.surface.hydrocarbonIce?.value || 0,
      liquidOxygen: resources.surface.liquidOxygen?.value || 0,
      oxygenIce: resources.surface.oxygenIce?.value || 0,
      liquidNitrogen: resources.surface.liquidNitrogen?.value || 0,
      nitrogenIce: resources.surface.nitrogenIce?.value || 0,
      land: resources.surface.land.value || 0,
      co2: resources.atmospheric.carbonDioxide?.value || 0,
      waterVapor: resources.atmospheric.atmosphericWater?.value || 0,
      atmosphericMethane: resources.atmospheric.atmosphericMethane?.value || 0,
      atmosphericAmmonia: resources.atmospheric.atmosphericAmmonia?.value || 0,
      oxygen: resources.atmospheric.oxygen?.value || 0,
      inertGas: resources.atmospheric.inertGas?.value || 0,
      hydrogen: resources.atmospheric.hydrogen?.value || 0,
      sulfuricAcid: resources.atmospheric.sulfuricAcid?.value || 0,
      buriedIce: 0
    };
    const zonalVals = {};
    const zonalTemps = {};
    if (typeof ZONES !== 'undefined' && terraforming) {
      const legacyWater = terraforming.zonalWater || {};
      const legacyCO2 = terraforming.zonalCO2 || {};
      const legacyHydrocarbons = terraforming.zonalHydrocarbons || {};
      ZONES.forEach(zone => {
        const zoneWater = legacyWater[zone] || {};
        const zoneCO2 = legacyCO2[zone] || {};
        const zoneHydro = legacyHydrocarbons[zone] || {};
        const zoneData = {
          liquidWater: terraforming.zonalSurface.liquidWater[zone] ?? zoneWater.liquid ?? 0,
          ice: terraforming.zonalSurface.ice[zone] ?? zoneWater.ice ?? 0,
          buriedIce: terraforming.zonalSurface.buriedIce[zone] ?? zoneWater.buriedIce ?? 0,
          dryIce: terraforming.zonalSurface.dryIce[zone] ?? zoneCO2.ice ?? 0,
          buriedDryIce: terraforming.zonalSurface.buriedDryIce[zone] ?? zoneCO2.buriedIce ?? 0,
          liquidCO2: terraforming.zonalSurface.liquidCO2[zone] ?? zoneCO2.liquid ?? 0,
          liquidHydrogen: terraforming.zonalSurface.liquidHydrogen[zone] ?? 0,
          biomass: terraforming.zonalSurface.biomass[zone] ?? 0,
          hazardousBiomass: terraforming.zonalSurface.hazardousBiomass[zone] ?? 0,
          liquidMethane: terraforming.zonalSurface.liquidMethane[zone] ?? zoneHydro.liquid ?? 0,
          hydrocarbonIce: terraforming.zonalSurface.hydrocarbonIce[zone] ?? zoneHydro.ice ?? 0,
          buriedHydrocarbonIce: terraforming.zonalSurface.buriedHydrocarbonIce[zone] ?? zoneHydro.buriedIce ?? 0,
          liquidOxygen: terraforming.zonalSurface.liquidOxygen[zone] ?? 0,
          oxygenIce: terraforming.zonalSurface.oxygenIce[zone] ?? 0,
          buriedOxygenIce: terraforming.zonalSurface.buriedOxygenIce[zone] ?? 0,
          liquidNitrogen: terraforming.zonalSurface.liquidNitrogen[zone] ?? 0,
          nitrogenIce: terraforming.zonalSurface.nitrogenIce[zone] ?? 0,
          buriedNitrogenIce: terraforming.zonalSurface.buriedNitrogenIce[zone] ?? 0
        };
        globalVals.buriedIce += zoneData.buriedIce;
        zonalVals[zone] = { ...zoneData };
        zonalTemps[zone] = {
          initial: terraforming.temperature?.zones?.[zone]?.initial || 0,
          value: terraforming.temperature?.zones?.[zone]?.value || 0,
          day: terraforming.temperature?.zones?.[zone]?.day || 0,
          night: terraforming.temperature?.zones?.[zone]?.night || 0
        };
      });
    }
    return { global: globalVals, zones: zonalVals, temperatures: zonalTemps };
  }

  function isStable(prev, cur, threshold) {
    const keys = ['ice','buriedIce','liquidWater','dryIce','liquidCO2','liquidHydrogen','co2','waterVapor','liquidMethane','hydrocarbonIce','liquidOxygen','oxygenIce','liquidNitrogen','nitrogenIce','atmosphericMethane','atmosphericAmmonia','oxygen','inertGas','hydrogen','sulfuricAcid'];
    for (const k of keys) {
      if (Math.abs(cur.global[k] - prev.global[k]) > threshold) return false;
    }
    for (const zone in cur.zones) {
      for (const k of ['ice','buriedIce','liquidWater','dryIce','buriedDryIce','liquidCO2','liquidHydrogen','biomass','liquidMethane','hydrocarbonIce','buriedHydrocarbonIce','liquidOxygen','oxygenIce','buriedOxygenIce','liquidNitrogen','nitrogenIce','buriedNitrogenIce']) {
        if (Math.abs(cur.zones[zone][k] - prev.zones[zone][k]) > threshold) return false;
      }
    }
    return true;
  }

  function buildOverrideObject(values) {
    const surface = {
      ice: { initialValue: values.global.ice },
      liquidWater: { initialValue: values.global.liquidWater },
      dryIce: { initialValue: values.global.dryIce },
      liquidCO2: { initialValue: values.global.liquidCO2 },
      liquidHydrogen: { initialValue: values.global.liquidHydrogen },
      liquidMethane: { initialValue: values.global.liquidMethane },
      hydrocarbonIce: { initialValue: values.global.hydrocarbonIce },
      liquidOxygen: { initialValue: values.global.liquidOxygen },
      oxygenIce: { initialValue: values.global.oxygenIce },
      liquidNitrogen: { initialValue: values.global.liquidNitrogen },
      nitrogenIce: { initialValue: values.global.nitrogenIce },
      land: { initialValue: values.global.land }
    };
    const atmospheric = {
      carbonDioxide: { initialValue: values.global.co2 },
      atmosphericWater: { initialValue: values.global.waterVapor },
      atmosphericMethane: { initialValue: values.global.atmosphericMethane },
      atmosphericAmmonia: { initialValue: values.global.atmosphericAmmonia },
      oxygen: { initialValue: values.global.oxygen },
      inertGas: { initialValue: values.global.inertGas },
      hydrogen: { initialValue: values.global.hydrogen },
      sulfuricAcid: { initialValue: values.global.sulfuricAcid }
    };
    const zonalSurface = {};
    const zonalTemperatures = {};
    for (const zone in values.zones) {
      zonalSurface[zone] = {
        liquidWater: values.zones[zone].liquidWater,
        ice: values.zones[zone].ice,
        buriedIce: values.zones[zone].buriedIce,
        dryIce: values.zones[zone].dryIce,
        buriedDryIce: values.zones[zone].buriedDryIce,
        liquidCO2: values.zones[zone].liquidCO2,
        liquidHydrogen: values.zones[zone].liquidHydrogen,
        biomass: values.zones[zone].biomass,
        hazardousBiomass:  values.zones[zone].hazardousBiomass,
        liquidMethane: values.zones[zone].liquidMethane,
        hydrocarbonIce: values.zones[zone].hydrocarbonIce,
        buriedHydrocarbonIce: values.zones[zone].buriedHydrocarbonIce,
        liquidOxygen: values.zones[zone].liquidOxygen,
        oxygenIce: values.zones[zone].oxygenIce,
        buriedOxygenIce: values.zones[zone].buriedOxygenIce,
        liquidNitrogen: values.zones[zone].liquidNitrogen,
        nitrogenIce: values.zones[zone].nitrogenIce,
        buriedNitrogenIce: values.zones[zone].buriedNitrogenIce
      };
      const zoneTemps = (values.temperatures && values.temperatures[zone]) || {};
      zonalTemperatures[zone] = {
        value: zoneTemps.value || 0,
        day: zoneTemps.day || 0,
        night: zoneTemps.night || 0
      };
    }
    return { resources: { surface, atmospheric }, zonalSurface, zonalTemperatures };
  }

  function captureDynamicWorldCelestialSnapshot() {
    const source = terraforming?.celestialParameters || null;
    if (!source) {
      return null;
    }

    const keys = [
      'distanceFromSun',
      'hasNaturalMagnetosphere',
      'albedo',
      'rotationPeriod',
      'spinPeriod',
      'starLuminosity',
      'coreHeatFlux',
      'surfaceArea',
      'crossSectionArea',
      'baseLand',
      'baseRadius',
      'baseMass',
      'baseGravity',
      'basePlanetaryMass',
      'basePlanetaryVolumeM3',
      'baseSurfaceMassKg',
      'baseAtmosphericMassKg',
      'dynamicDirectMassDeltaKg',
      'dynamicDirectVolumeDeltaM3',
      'dynamicMassDeltaKg',
      'dynamicSurfaceVolumeDeltaM3',
      'currentPlanetaryMassKg',
      'currentSurfaceMassKg',
      'currentAtmosphericMassKg',
      'currentPlanetaryVolumeM3',
      'currentSurfaceVolumeM3',
      'mass',
      'radius',
      'gravity',
      'sector'
    ];
    const snapshot = {};
    let hasValue = false;

    keys.forEach(key => {
      if (Number.isFinite(source[key]) || typeof source[key] === 'string' || typeof source[key] === 'boolean') {
        snapshot[key] = source[key];
        hasValue = true;
      }
    });

    return hasValue ? snapshot : null;
  }

  function generateOverrideSnippet(values) {
    const override = buildOverrideObject(values);
    if (currentPlanetParameters?.specialAttributes?.dynamicMass === true) {
      const celestialSnapshot = captureDynamicWorldCelestialSnapshot();
      if (celestialSnapshot) {
        override.celestialParameters = celestialSnapshot;
      }
      if (resources?.surface?.land) {
        override.resources.surface.land = {
          initialValue: resources.surface.land.value
        };
      }
    }
    return JSON.stringify(override, null, 2);
  }
  function formatZonalTemperatureSnippet(temperatures) {
    const zonesList = typeof ZONES !== 'undefined' ? ZONES : ['tropical', 'temperate', 'polar'];
    const source = temperatures || {};
    const lines = ['  "zonalTemperatures": {'];
    zonesList.forEach((zone, index) => {
      const zoneTemps = source[zone] || {};
      const closing = index === zonesList.length - 1 ? '' : ',';
      lines.push(`    "${zone}": {`);
      lines.push(`      "value": ${zoneTemps.value ?? 0},`);
      lines.push(`      "day": ${zoneTemps.day ?? 0},`);
      lines.push(`      "night": ${zoneTemps.night ?? 0}`);
      lines.push(`    }${closing}`);
    });
    lines.push('  }');
    return lines.join('\n');
  }

  function logTerraformingOverride() {
    const values = captureValues();
    const snippet = generateOverrideSnippet(values);
    const override = JSON.parse(snippet);
    const oxygenOverride = override.resources.atmospheric.oxygen.initialValue;
    const inertOverride = override.resources.atmospheric.inertGas.initialValue;
    const landOverride = override.resources.surface.land.initialValue;
    console.log('Override snippet:\n' + snippet);
    console.log('Oxygen override initialValue:', oxygenOverride);
    console.log('Inert gas override initialValue:', inertOverride);
    console.log('Land override initialValue:', landOverride);
    console.log('Zonal temperature block:\n' + formatZonalTemperatureSnippet(override.zonalTemperatures || {}));
    return snippet;
  }

  function giveColonyResources(amount = 1e50, colonyResources = resources.colony) {
    for (const key in colonyResources) {
      colonyResources[key].increase(amount, true);
    }
    return amount;
  }

  //fastForwardToEquilibrium(options = {stepMs : 1000, updateStep : 1000, maxSteps : 1000})
  function fastForwardToEquilibrium(options = {}) {
    let stepMs = options.stepMs || 1000; // The "jump" size, e.g., 1 hour
    const fixedUpdateStep = options.updateStep || 100; // The actual step for updateLogic, hardcoded to 1s
    const maxSteps = options.maxSteps || 1000; // Max number of jumps
    const stableSteps = options.stableSteps || 10;
    const threshold = options.threshold ?? 1;
    const refineFactor = options.refineFactor || 0.5;
    const minStepMs = options.minStepMs || 1000 * 60; // Min jump size, e.g., 1 minute

    let prev = captureValues();
    let stable = 0;
    let step;

    for (step = 0; step < maxSteps; step++) {
        const numUpdates = Math.max(1, Math.floor(stepMs / fixedUpdateStep));
        for (let i = 0; i < numUpdates; i++) {
            const noisyStepMs = fixedUpdateStep;
            terraforming.updateResources(noisyStepMs, { refreshStandaloneRates: true });
        }
        const cur = captureValues();

        if (isStable(prev, cur, threshold)) {
            stable++;
        } else {
            stable = 0;
        }

        if (stable >= stableSteps) {
            if (stepMs > minStepMs) {
                stepMs = Math.max(minStepMs, stepMs * refineFactor);
                stable = 0;
            } else {
                console.log('Equilibrium reached after', step + 1, 'steps');
                console.log('Global values:', cur.global);
                console.log('Zonal values:', cur.zones);
                console.log('Override snippet:\n' + generateOverrideSnippet(cur));
                return cur;
            }
        }

        prev = cur;
    }

    console.log('Max steps reached without clear equilibrium');
    console.log('Global values:', prev.global);
    console.log('Zonal values:', prev.zones);
    console.log('Override snippet:\n' + generateOverrideSnippet(prev));
    return prev;
  }

  function calculateEquilibriumConstants() {
    if (!this.initialValuesCalculated) {
      console.error("Cannot calculate equilibrium constants before initial values are set.");
      return;
    }

    const gravity = this.celestialParameters.gravity;
    let initialTotalPressurePa = 0;
    let initialWaterPressurePa = 0;
    let initialCo2PressurePa = 0;
    let initialMethanePressurePa = 0;
    for (const gas in resources.atmospheric) {
      const amount = resources.atmospheric[gas]?.value || 0;
      const pressure = calculateAtmosphericPressure(amount, gravity, this.celestialParameters.radius);
      initialTotalPressurePa += pressure;
      if (gas === 'atmosphericWater') initialWaterPressurePa = pressure;
      if (gas === 'carbonDioxide') initialCo2PressurePa = pressure;
      if (gas === 'atmosphericMethane') initialMethanePressurePa = pressure;
    }
    let initialTotalWaterEvapSublRate = 0;
    let initialTotalCO2SublRate = 0;
    let initialTotalMethaneEvapRate = 0;
    let potentialPrecipitationRateFactor = 0;
    let potentialCondensationRateFactor = 0;
    let potentialMethaneCondensationRateFactor = 0;

    const zones = ZONES;
    const waterHumidity = waterCycleInstance.buildStatisticalHumidityState(
      this,
      zones,
      initialTotalPressurePa,
      initialWaterPressurePa
    );
    const co2Humidity = co2CycleInstance.buildStatisticalHumidityState(
      this,
      zones,
      initialTotalPressurePa,
      initialCo2PressurePa
    );
    const methaneHumidity = methaneCycleInstance.buildStatisticalHumidityState(
      this,
      zones,
      initialTotalPressurePa,
      initialMethanePressurePa
    );
    for (const zone of zones) {
      const dayTemp = this.temperature.zones[zone].day;
      const nightTemp = this.temperature.zones[zone].night;
      const zonalFluxDivisor = isAldersonDiskWorld() || isRingWorld() ? 1 : 4;
      const zonalSolarFlux = this.calculateZoneSolarFlux(zone) / zonalFluxDivisor;
      const zoneArea = this.celestialParameters.surfaceArea * getZonePercentage(zone);

      const liquidWater = this.zonalSurface.liquidWater[zone] || 0;
      const surfaceIce = this.zonalSurface.ice[zone] || 0;
      const surfaceDryIce = this.zonalSurface.dryIce[zone] || 0;
      const liquidWaterCoverage = estimateCoverage(liquidWater, zoneArea, undefined, 'liquidWater');
      const iceCoverage = estimateCoverage(surfaceIce, zoneArea, 0.01);
      const dryIceCoverage = estimateCoverage(surfaceDryIce, zoneArea, 0.01);

      const daySolarFlux = 2 * zonalSolarFlux;
      const nightSolarFlux = 0;

      const evaporationRate = calculateWaterEvaporationRate({
        zoneArea,
        liquidWaterCoverage,
        dayTemperature: dayTemp,
        nightTemperature: nightTemp,
        waterVaporPressure: waterHumidity.byZone[zone].vaporPressure,
        avgAtmPressure: initialTotalPressurePa,
        zonalSolarFlux,
      });

      const waterSublimationRate = calculateWaterSublimationRate({
        zoneArea,
        iceCoverage,
        dayTemperature: dayTemp,
        nightTemperature: nightTemp,
        waterVaporPressure: waterHumidity.byZone[zone].vaporPressure,
        avgAtmPressure: initialTotalPressurePa,
        zonalSolarFlux,
      });

      let dayCo2Subl = 0, nightCo2Subl = 0;
      const dryIceArea = zoneArea * dryIceCoverage;
      if (dryIceArea > 0 && typeof dayTemp === 'number') {
        const rate = co2CycleInstance.sublimationRate({
          T: dayTemp,
          solarFlux: daySolarFlux,
          atmPressure: initialTotalPressurePa,
          vaporPressure: co2Humidity.byZone[zone].vaporPressure,
          r_a: 100,
        });
        dayCo2Subl = rate * dryIceArea / 1000;
      }
      if (dryIceArea > 0 && typeof nightTemp === 'number') {
        const rate = co2CycleInstance.sublimationRate({
          T: nightTemp,
          solarFlux: nightSolarFlux,
          atmPressure: initialTotalPressurePa,
          vaporPressure: co2Humidity.byZone[zone].vaporPressure,
          r_a: 100,
        });
        nightCo2Subl = rate * dryIceArea / 1000;
      }

      const co2SublimationRate = (dayCo2Subl + nightCo2Subl) / 2;

      initialTotalWaterEvapSublRate += evaporationRate + waterSublimationRate;
      initialTotalCO2SublRate += co2SublimationRate;

      const availableDryIce = zoneData.dryIce || 0;
      const rapidCo2Rate = rapidSublimationRateCO2(dayTemp, availableDryIce);
      initialTotalCO2SublRate += rapidCo2Rate;

      const { liquidRate, iceRate } = waterCycleInstance.condensationRateFactor({
        zoneArea,
        gravity,
        dayTemp,
        nightTemp,
        transitionRange: 2,
        vaporPressure: waterHumidity.byZone[zone].vaporPressure,
        dayPressureState: waterHumidity.byZone[zone].dayPressureState,
        nightPressureState: waterHumidity.byZone[zone].nightPressureState
      });
      potentialPrecipitationRateFactor += liquidRate + iceRate;

      const { iceRate: co2CondRateFactor } = co2CycleInstance.condensationRateFactor({
        zoneArea,
        gravity,
        dayTemp,
        nightTemp,
        transitionRange: 2,
        vaporPressure: co2Humidity.byZone[zone].vaporPressure,
        dayPressureState: co2Humidity.byZone[zone].dayPressureState,
        nightPressureState: co2Humidity.byZone[zone].nightPressureState
      });
      potentialCondensationRateFactor += co2CondRateFactor;

      const liquidMethane = zoneData.liquidMethane || 0;
      const liquidMethaneCoverage = estimateCoverage(liquidMethane, zoneArea, undefined, 'liquidMethane');
      const methaneEvaporationRateValue = calculateMethaneEvaporationRate({
        zoneArea,
        liquidMethaneCoverage,
        dayTemperature: dayTemp,
        nightTemperature: nightTemp,
        methaneVaporPressure: methaneHumidity.byZone[zone].vaporPressure,
        avgAtmPressure: initialTotalPressurePa,
        zonalSolarFlux
      });
      initialTotalMethaneEvapRate += methaneEvaporationRateValue;

      const hydrocarbonIce = zoneData.hydrocarbonIce || 0;
      const hydrocarbonIceCoverage = estimateCoverage(hydrocarbonIce, zoneArea, 0.01);
      const methaneSublimationRateValue = calculateMethaneSublimationRate({
        zoneArea,
        hydrocarbonIceCoverage,
        dayTemperature: dayTemp,
        nightTemperature: nightTemp,
        methaneVaporPressure: methaneHumidity.byZone[zone].vaporPressure,
        avgAtmPressure: initialTotalPressurePa,
        zonalSolarFlux
      });
      initialTotalMethaneEvapRate += methaneSublimationRateValue;

      const { liquidRate: ch4Liquid, iceRate: ch4Ice } = methaneCycleInstance.condensationRateFactor({
        zoneArea,
        gravity,
        dayTemp,
        nightTemp,
        transitionRange: 2,
        vaporPressure: methaneHumidity.byZone[zone].vaporPressure,
        dayPressureState: methaneHumidity.byZone[zone].dayPressureState,
        nightPressureState: methaneHumidity.byZone[zone].nightPressureState
      });
      potentialMethaneCondensationRateFactor += ch4Liquid + ch4Ice;
    }

    if (potentialPrecipitationRateFactor > 1e-12) {
      waterCycleInstance.equilibriumCondensationParameter =
        initialTotalWaterEvapSublRate / potentialPrecipitationRateFactor;
    } else if (initialTotalWaterEvapSublRate < 1e-12) {
      waterCycleInstance.equilibriumCondensationParameter = 0.0001;
    } else {
      console.warn(
        'Initial state has upward water flux but no potential precipitation. Using default multiplier.'
      );
      waterCycleInstance.equilibriumCondensationParameter = 0.0001;
    }

    const defaultCondensationParameter = 1.7699e-7;
    if (potentialCondensationRateFactor > 1e-12) {
      co2CycleInstance.equilibriumCondensationParameter =
        initialTotalCO2SublRate / potentialCondensationRateFactor;
    } else if (initialTotalCO2SublRate < 1e-12) {
      co2CycleInstance.equilibriumCondensationParameter = defaultCondensationParameter;
    } else {
      console.warn(
        'Initial state has upward CO2 flux but no potential condensation. Using default parameter.'
      );
      co2CycleInstance.equilibriumCondensationParameter = defaultCondensationParameter;
    }

    const defaultMethaneCondensationParameter = 0.1;
    if (potentialMethaneCondensationRateFactor > 1e-12) {
      methaneCycleInstance.equilibriumCondensationParameter =
        initialTotalMethaneEvapRate / potentialMethaneCondensationRateFactor;
    } else if (initialTotalMethaneEvapRate < 1e-12) {
      methaneCycleInstance.equilibriumCondensationParameter =
        defaultMethaneCondensationParameter;
    } else {
      console.warn(
        'Initial state has upward Methane flux but no potential condensation. Using default parameter.'
      );
      methaneCycleInstance.equilibriumCondensationParameter =
        defaultMethaneCondensationParameter;
    }

    console.log(
      `Calculated Equilibrium Water Condensation Parameter (Rate-Based): ${waterCycleInstance.equilibriumCondensationParameter}`
    );
    console.log(
      `Calculated Equilibrium Condensation Parameter (Rate-Based): ${co2CycleInstance.equilibriumCondensationParameter}`
    );
    console.log(
      `Calculated Equilibrium Methane Condensation Parameter (Rate-Based): ${methaneCycleInstance.equilibriumCondensationParameter}`
    );
  }

  function debugCaptureSector(label) {
    const sector = findGalaxySector(label);
    if (!sector) throw new Error(`Unknown galaxy sector: ${label}`);
    for (const operation of Array.from(galaxyManager.operationManager.operations.values())) {
      if (operation.sectorKey === sector.key) galaxyManager.cancelOperation(operation);
    }
    galaxyManager.replaceSectorControl(sector.key, { [UHF_FACTION_ID]: 1 });
    updateGalaxyUI({ force: true });
    updateGalacticInvasionUI({ force: true });
    storyManager.updateCurrentObjectiveUI();
    return sector;
  }

  function forceCompleteTerraformingNoChecks() {
    const alreadyTerraformed = spaceManager.isPlanetTerraformed(spaceManager.getCurrentPlanetKey());
    if (currentPlanetParameters.specialAttributes.countsAsStandardTerraformingRun !== false) {
      if (fastestTerraformDays === null || playTimeSeconds < fastestTerraformDays) {
        fastestTerraformDays = playTimeSeconds;
      }
      if (fastestTerraformRealSeconds === null || realPlayTimeSeconds < fastestTerraformRealSeconds) {
        fastestTerraformRealSeconds = realPlayTimeSeconds;
      }
    }

    terraforming.readyForCompletion = true;
    terraforming.completed = true;
    spaceManager.updateCurrentPlanetTerraformedStatus(true, {
      playTimeSeconds,
      realPlayTimeSeconds
    });

    if (!alreadyTerraformed) {
      spaceManager.grantDominionTerraformReward(terraforming.requirementId);
      patienceManager.onTerraformingComplete();
    }

    updateSpaceUI();
    updateCompleteTerraformingButton();

    return true;
  }



  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { fastForwardToEquilibrium, generateOverrideSnippet, logTerraformingOverride, calculateEquilibriumConstants, reconstructJournalState, giveColonyResources, forceCompleteTerraformingNoChecks };
  } else {
    globalThis.fastForwardToEquilibrium = fastForwardToEquilibrium;
    globalThis.generateOverrideSnippet = generateOverrideSnippet;
    globalThis.logTerraformingOverride = logTerraformingOverride;
    globalThis.reconstructJournalState = reconstructJournalState;
    globalThis.forceCompleteTerraformingNoChecks = forceCompleteTerraformingNoChecks;
    window.giveColonyResources = giveColonyResources;
    window.debugCaptureSector = debugCaptureSector;
    globalThis.runEquilibriumCalculation = function(terraformingInstance) {
      if (terraformingInstance && typeof terraformingInstance.calculateInitialValues === 'function') {
        console.log('Calling calculateEquilibriumConstants. initialValuesCalculated =', terraformingInstance.initialValuesCalculated);
        calculateEquilibriumConstants.call(terraformingInstance);
      } else {
        console.error("Please pass the terraforming game object, e.g., runEquilibriumCalculation(terraforming)");
      }
    };
  }
})();














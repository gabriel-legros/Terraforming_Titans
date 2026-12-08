const STELLAR_DISPOSAL_ENERGY_PER_TON = 10_000_000;
const STELLAR_DISPOSAL_WASTE_RESOURCES = [
  'scrapMetal',
  'garbage',
  'trash',
  'junk',
  'radioactiveWaste',
];

class SpaceDisposalProject extends SpaceExportBaseProject {
  getSpaceDisposalText(path, fallback, vars) {
    try {
      return t(path, vars, fallback);
    } catch (error) {
      return fallback;
    }
  }

  constructor(config, name) {
    super(config, name);
    this.massDriverEnabled = false;
    this.massDriverShipEquivalency = this.attributes.massDriverShipEquivalency ?? 10;
    this.maxDisposalTargets = 15;
    this.nextDisposalTargetId = 1;
    this.disposalTargets = [];
    this.lastDisposalEnergyDemand = 0; // Stored as a per-second rate so tick length changes do not distort the grace floor.
    this.lastActiveDisposalTargetIds = [];
    this.stellarWasteDisposalGroupUnlocked = null;
    this.ensureDisposalTargets();
  }

  canUseStellarWasteDisposal() {
    return this.isBooleanFlagSet('stellarGarbageDisposal');
  }

  isStellarWasteSelection(selection) {
    return selection?.category === 'surface'
      && STELLAR_DISPOSAL_WASTE_RESOURCES.includes(selection.resource);
  }

  getDisposalGroupData() {
    const stellarWasteUnlocked = this.canUseStellarWasteDisposal();
    if (
      !this.disposalGroupData
      || this.stellarWasteDisposalGroupUnlocked !== stellarWasteUnlocked
    ) {
      this.disposalGroupData = this.buildDisposalGroupData();
      this.stellarWasteDisposalGroupUnlocked = stellarWasteUnlocked;
    }
    return this.disposalGroupData;
  }

  getMassDriverShipEquivalency() {
    let multiplier = 1;
    for (let i = 0; i < this.activeEffects.length; i += 1) {
      const effect = this.activeEffects[i];
      if (effect.type === 'massDriverShipEquivalencyMultiplier') {
        multiplier += Math.max(0, effect.value || 0);
      }
    }
    return this.massDriverShipEquivalency * multiplier;
  }

  isPlanetaryMassSelection(selection) {
    return selection?.category === 'special' && selection?.resource === 'planetaryMass';
  }

  canUsePlanetaryMassDisposal() {
    return hasDynamicMassEnabled(terraforming, currentPlanetParameters);
  }

  isLiquidHydrogenDisposalSelection(selection) {
    return selection?.category === 'surface' && selection?.resource === 'liquidHydrogen';
  }

  isLiquidHydrogenDisposalTemperatureAllowed() {
    return terraforming.temperature.value < 373.15;
  }

  getLiquidHydrogenDisposalTemperatureLabel() {
    return `${formatNumber(toDisplayTemperature(373.15), false, 2)}${getTemperatureUnit()}`;
  }

  getLiquidHydrogenDisposalOptionLabel() {
    return this.getSpaceDisposalText(
      'ui.projects.spaceDisposal.liquidHydrogenRequiresTemperature',
      `Liquid Hydrogen (requires surface temperature < ${this.getLiquidHydrogenDisposalTemperatureLabel()})`,
      { value: this.getLiquidHydrogenDisposalTemperatureLabel() }
    );
  }

  getSelectionAvailableAmount(selection, accumulatedChanges = null) {
    if (!selection) {
      return 0;
    }
    if (this.isPlanetaryMassSelection(selection)) {
      return getDynamicWorldPlanetaryMassAvailableTons(terraforming);
    }
    return this.getEffectiveAvailableAmount(selection.category, selection.resource, accumulatedChanges);
  }

  disposeSelectionAmount(selection, amount) {
    if (!selection || amount <= 0) {
      return 0;
    }
    if (this.isPlanetaryMassSelection(selection)) {
      return disposeDynamicWorldPlanetaryMass(terraforming, amount);
    }
    resources[selection.category][selection.resource].decrease(amount);
    if (selection.category === 'surface') {
      terraforming.distributeSurfaceChangesToZones({ [selection.resource]: -amount });
    }
    return amount;
  }

  buildDisposalGroupData() {
    const disposalGroupData = super.buildDisposalGroupData();
    const hydrogenKeys = {
      'colony:colonyHydrogen': true,
      'surface:liquidHydrogen': true,
      'atmospheric:hydrogen': true,
    };
    const filteredGroupList = [];
    Object.keys(disposalGroupData.groupMap).forEach((groupKey) => {
      const group = disposalGroupData.groupMap[groupKey];
      const options = group.options.filter(option => !hydrogenKeys[`${option.category}:${option.resource}`]);
      if (!options.length) {
        delete disposalGroupData.groupMap[groupKey];
        return;
      }
      group.options = options;
      filteredGroupList.push(group);
    });
    disposalGroupData.groupList = filteredGroupList;
    Object.keys(hydrogenKeys).forEach((resourceKey) => {
      delete disposalGroupData.resourceGroupLookup[resourceKey];
      delete disposalGroupData.resourceMetaLookup[resourceKey];
    });

    const hydrogenOptions = [
      {
        category: 'colony',
        resource: 'colonyHydrogen',
        label: this.getSpaceDisposalText('ui.projects.spaceDisposal.colonyHydrogen', 'Colony Hydrogen'),
      },
      {
        category: 'surface',
        resource: 'liquidHydrogen',
        label: this.getLiquidHydrogenDisposalOptionLabel(),
      },
      {
        category: 'atmospheric',
        resource: 'hydrogen',
        label: this.getSpaceDisposalText('ui.projects.spaceDisposal.atmosphericHydrogen', 'Atmospheric Hydrogen'),
      },
    ];
    const hydrogenGroup = {
      key: 'hydrogen',
      label: this.getSpaceDisposalText('ui.projects.spaceDisposal.hydrogen', 'Hydrogen'),
      options: hydrogenOptions,
    };
    disposalGroupData.groupList.push(hydrogenGroup);
    disposalGroupData.groupMap.hydrogen = hydrogenGroup;
    hydrogenOptions.forEach((option) => {
      const resourceKey = `${option.category}:${option.resource}`;
      disposalGroupData.resourceGroupLookup[resourceKey] = hydrogenGroup.key;
      disposalGroupData.resourceMetaLookup[resourceKey] = {
        groupKey: hydrogenGroup.key,
        phaseType: option.category === 'atmospheric' ? 'gas' : (option.resource === 'liquidHydrogen' ? 'liquid' : null),
      };
    });

    if (this.canUseStellarWasteDisposal()) {
      const stellarWasteOptions = STELLAR_DISPOSAL_WASTE_RESOURCES.map(resource => ({
        category: 'surface',
        resource,
        label: resources.surface[resource].displayName || resource,
      }));
      const stellarWasteGroup = {
        key: 'stellarWaste',
        label: this.getSpaceDisposalText('ui.projects.spaceDisposal.stellarWaste', 'Stellar Waste'),
        options: stellarWasteOptions,
      };
      disposalGroupData.groupList.push(stellarWasteGroup);
      disposalGroupData.groupMap.stellarWaste = stellarWasteGroup;
      stellarWasteOptions.forEach((option) => {
        const resourceKey = `${option.category}:${option.resource}`;
        disposalGroupData.resourceGroupLookup[resourceKey] = stellarWasteGroup.key;
        disposalGroupData.resourceMetaLookup[resourceKey] = {
          groupKey: stellarWasteGroup.key,
          phaseType: null,
        };
      });
    }

    if (!this.canUsePlanetaryMassDisposal()) {
      return disposalGroupData;
    }

    const option = {
      category: 'special',
      resource: 'planetaryMass',
      label: this.getSpaceDisposalText('ui.projects.spaceDisposal.planetaryMass', 'Planetary Mass'),
    };
    const groupKey = 'specialPlanetaryMass';
    const resourceKey = `${option.category}:${option.resource}`;
    disposalGroupData.groupList.push({
      key: groupKey,
      label: option.label,
      options: [option],
    });
    disposalGroupData.groupMap[groupKey] = disposalGroupData.groupList[disposalGroupData.groupList.length - 1];
    disposalGroupData.resourceGroupLookup[resourceKey] = groupKey;
    disposalGroupData.resourceMetaLookup[resourceKey] = {
      groupKey,
      phaseType: null,
    };
    return disposalGroupData;
  }

  getAutomationTemperatureReading() {
    const trend = terraforming.temperature.trendValue;
    if (Number.isFinite(trend)) {
      return trend;
    }
    return super.getAutomationTemperatureReading();
  }

  getExportRateLabel() {
    return registerRateSource(
      'project:resourceDisposal',
      this.getSpaceDisposalText('ui.projects.spaceDisposal.resourceDisposal', 'Resource Disposal')
    );
  }

  getCostRateLabel() {
    return registerRateSource(
      'project:resourceDisposal',
      this.getSpaceDisposalText('ui.projects.spaceDisposal.resourceDisposal', 'Resource Disposal')
    );
  }

  getDefaultDisposalSelection() {
    const disposalGroupData = this.getDisposalGroupData();
    const firstGroup = disposalGroupData.groupList[0];
    if (!firstGroup || !firstGroup.options.length) {
      return null;
    }
    const firstOption = firstGroup.options[0];
    return {
      category: firstOption.category,
      resource: firstOption.resource,
    };
  }

  cloneSelection(selection) {
    if (!selection || !selection.category || !selection.resource) {
      return null;
    }
    return {
      category: selection.category,
      resource: selection.resource,
    };
  }

  createDisposalTarget(overrides = {}) {
    const defaults = this.getDefaultLimitSettings();
    const hasSelectionOverride = Object.prototype.hasOwnProperty.call(overrides, 'selectedDisposalResource');
    const selection = hasSelectionOverride
      ? this.cloneSelection(overrides.selectedDisposalResource)
      : (this.cloneSelection(this.selectedDisposalResource) || this.getDefaultDisposalSelection());
    const target = {
      id: overrides.id ?? this.nextDisposalTargetId++,
      selectedDisposalResource: selection,
      autoStart: overrides.autoStart === true,
      disableBelowTemperature: overrides.disableBelowTemperature === true,
      disableTemperatureThreshold: overrides.disableTemperatureThreshold ?? defaults.disableTemperatureThreshold,
      disableBelowPressure: overrides.disableBelowPressure === true,
      disablePressureThreshold: overrides.disablePressureThreshold ?? defaults.disablePressureThreshold,
      disableBelowCoverage: overrides.disableBelowCoverage === true,
      disableCoverageThreshold: overrides.disableCoverageThreshold ?? defaults.disableCoverageThreshold,
    };
    if (target.id >= this.nextDisposalTargetId) {
      this.nextDisposalTargetId = target.id + 1;
    }
    return target;
  }

  ensureDisposalTargets() {
    if (Array.isArray(this.disposalTargets) && this.disposalTargets.length) {
      this.sanitizeDisposalTargets();
      return;
    }
    this.disposalTargets = [this.createLegacyTarget()];
    this.sanitizeDisposalTargets();
  }

  createLegacyTarget() {
    const legacySelection = this.cloneSelection(this.selectedDisposalResource) || this.getDefaultDisposalSelection();
    const legacyKey = legacySelection ? `${legacySelection.category}:${legacySelection.resource}` : null;
    const legacySettings = legacyKey && this.disposalLimitSettings
      ? this.disposalLimitSettings[legacyKey]
      : null;
    const settings = legacySettings || {
      disableBelowTemperature: this.disableBelowTemperature,
      disableTemperatureThreshold: this.disableTemperatureThreshold,
      disableBelowPressure: this.disableBelowPressure,
      disablePressureThreshold: this.disablePressureThreshold,
      disableBelowCoverage: this.disableBelowCoverage,
      disableCoverageThreshold: this.disableCoverageThreshold,
    };
    return this.createDisposalTarget({
      selectedDisposalResource: legacySelection,
      autoStart: this.autoStart === true,
      disableBelowTemperature: settings.disableBelowTemperature === true,
      disableTemperatureThreshold: settings.disableTemperatureThreshold,
      disableBelowPressure: settings.disableBelowPressure === true,
      disablePressureThreshold: settings.disablePressureThreshold,
      disableBelowCoverage: settings.disableBelowCoverage === true,
      disableCoverageThreshold: settings.disableCoverageThreshold,
    });
  }

  sanitizeDisposalTargets() {
    const disposalGroupData = this.getDisposalGroupData();
    const validKeys = disposalGroupData.resourceGroupLookup || {};
    const sanitized = [];
    for (let i = 0; i < (this.disposalTargets || []).length && sanitized.length < this.maxDisposalTargets; i += 1) {
      const rawTarget = this.disposalTargets[i];
      if (!rawTarget) {
        continue;
      }
      const target = this.createDisposalTarget(rawTarget);
      const selection = target.selectedDisposalResource;
      const key = selection ? `${selection.category}:${selection.resource}` : null;
      // Research effects are restored after project state; keep waste targets until then.
      if (!key || (!validKeys[key] && !this.isStellarWasteSelection(selection))) {
        target.selectedDisposalResource = null;
      }
      sanitized.push(target);
    }
    if (!sanitized.length) {
      sanitized.push(this.createLegacyTarget());
    }
    this.disposalTargets = sanitized;
    this.syncProjectAutoStartState();
  }

  syncProjectAutoStartState() {
    const firstTarget = this.disposalTargets[0];
    this.selectedDisposalResource = firstTarget ? this.cloneSelection(firstTarget.selectedDisposalResource) : null;
    this.waitForCapacity = false;
    this.disableBelowTemperature = firstTarget ? firstTarget.disableBelowTemperature === true : false;
    this.disableTemperatureThreshold = firstTarget ? firstTarget.disableTemperatureThreshold : 303.15;
    this.disableBelowPressure = firstTarget ? firstTarget.disableBelowPressure === true : false;
    this.disablePressureThreshold = firstTarget ? firstTarget.disablePressureThreshold : 0;
    this.disableBelowCoverage = firstTarget ? firstTarget.disableBelowCoverage === true : false;
    this.disableCoverageThreshold = firstTarget ? firstTarget.disableCoverageThreshold : 0;
    this.autoStart = this.hasAnyAutoStartTarget();
  }

  cloneDisposalTargets() {
    return this.disposalTargets.map(target => ({
      id: target.id,
      selectedDisposalResource: this.cloneSelection(target.selectedDisposalResource),
      autoStart: target.autoStart === true,
      disableBelowTemperature: target.disableBelowTemperature === true,
      disableTemperatureThreshold: target.disableTemperatureThreshold,
      disableBelowPressure: target.disableBelowPressure === true,
      disablePressureThreshold: target.disablePressureThreshold,
      disableBelowCoverage: target.disableBelowCoverage === true,
      disableCoverageThreshold: target.disableCoverageThreshold,
    }));
  }

  hasAnyAutoStartTarget() {
    for (let i = 0; i < this.disposalTargets.length; i += 1) {
      if (this.disposalTargets[i].autoStart) {
        return true;
      }
    }
    return false;
  }

  getTargetSelectionKey(target) {
    const selection = target?.selectedDisposalResource;
    if (!selection || !selection.category || !selection.resource) {
      return '';
    }
    return `${selection.category}:${selection.resource}`;
  }

  getDisposalSelectionSignature() {
    const parts = [];
    for (let i = 0; i < this.disposalTargets.length; i += 1) {
      const target = this.disposalTargets[i];
      parts.push([
        this.getTargetSelectionKey(target),
        target.autoStart ? 1 : 0,
        target.disableBelowTemperature ? 1 : 0,
        target.disableTemperatureThreshold,
        target.disableBelowPressure ? 1 : 0,
        target.disablePressureThreshold,
        target.disableBelowCoverage ? 1 : 0,
        target.disableCoverageThreshold,
        this.isLiquidHydrogenDisposalSelection(target.selectedDisposalResource)
          ? (this.isLiquidHydrogenDisposalTemperatureAllowed() ? 1 : 0)
          : '',
      ].join(':'));
    }
    return parts.join('|');
  }

  getTargetById(targetId) {
    for (let i = 0; i < this.disposalTargets.length; i += 1) {
      if (this.disposalTargets[i].id === targetId) {
        return this.disposalTargets[i];
      }
    }
    return null;
  }

  getAutoStartTargets() {
    return this.disposalTargets.filter(target => target.autoStart && target.selectedDisposalResource);
  }

  canTargetStart(target, accumulatedChanges = null, deltaTime = this.currentTickDeltaTime || 0) {
    if (!this.canTargetRun(target, accumulatedChanges)) {
      return false;
    }

    const selection = target.selectedDisposalResource;
    const available = this.getSelectionAvailableAmount(selection, accumulatedChanges);
    return this.getTargetClampedDisposalAmount(
      target,
      this.getShipCapacity(),
      selection.category,
      selection.resource,
      available,
      deltaTime,
      accumulatedChanges
    ) > 0;
  }

  getRunnableTargets(accumulatedChanges = null, deltaTime = this.currentTickDeltaTime || 0) {
    const autoTargets = this.getAutoStartTargets();
    return autoTargets.filter(target => this.canTargetStart(target, accumulatedChanges, deltaTime));
  }

  getDisposalTargetsForDisplay() {
    const runnableTargets = this.getRunnableTargets();
    if (!this.isActive || !this.lastActiveDisposalTargetIds.length) {
      return runnableTargets;
    }
    return this.disposalTargets.filter(target => (
      runnableTargets.includes(target) || this.lastActiveDisposalTargetIds.includes(target.id)
    ));
  }

  getTargetShare(targetId, targetList = this.getDisposalTargetsForDisplay()) {
    if (!targetList.length) {
      return 0;
    }
    for (let i = 0; i < targetList.length; i += 1) {
      if (targetList[i].id === targetId) {
        return 1 / targetList.length;
      }
    }
    return 0;
  }

  getTargetTransportCount(target, transportCount, targetList) {
    if (!target || !targetList.length || transportCount <= 0) {
      return 0;
    }
    return transportCount / targetList.length;
  }

  getTargetMeta(target) {
    const selection = target?.selectedDisposalResource;
    if (!selection) {
      return null;
    }
    const selectionKey = `${selection.category}:${selection.resource}`;
    const disposalGroupData = this.getDisposalGroupData();
    const meta = disposalGroupData.resourceMetaLookup?.[selectionKey];
    return meta || this.getFallbackDisposalMeta(selection);
  }

  isTargetSafeGhgSelection(target) {
    const selection = target?.selectedDisposalResource;
    return selection?.category === 'atmospheric' && selection?.resource === 'greenhouseGas';
  }

  shouldTargetShowPressureControl(target) {
    return this.getTargetMeta(target)?.phaseType === 'gas';
  }

  shouldTargetShowCoverageControl(target) {
    const phaseType = this.getTargetMeta(target)?.phaseType;
    return phaseType === 'liquid' || phaseType === 'ice';
  }

  getTargetCoverageResourceKey(target) {
    const selection = target?.selectedDisposalResource;
    if (!selection || selection.category !== 'surface') {
      return null;
    }
    const phaseType = this.getTargetMeta(target)?.phaseType;
    if (phaseType === 'liquid' || phaseType === 'ice') {
      return selection.resource;
    }
    return null;
  }

  canTargetRun(target, accumulatedChanges = null) {
    if (!target || !target.selectedDisposalResource) {
      return false;
    }
    if (
      this.isStellarWasteSelection(target.selectedDisposalResource)
      && !this.canUseStellarWasteDisposal()
    ) {
      return false;
    }
    if (
      this.isLiquidHydrogenDisposalSelection(target.selectedDisposalResource) &&
      !this.isLiquidHydrogenDisposalTemperatureAllowed()
    ) {
      return false;
    }
    if (!this.isBooleanFlagSet('atmosphericMonitoring')) {
      return true;
    }

    if (target.disableBelowTemperature && this.isTargetSafeGhgSelection(target)) {
      const available = this.getSelectionAvailableAmount(target.selectedDisposalResource, accumulatedChanges);
      if (this.calculateTemperatureForGreenhouseAmount(available) <= target.disableTemperatureThreshold) {
        return false;
      }
    }

    if (target.disableBelowPressure && this.shouldTargetShowPressureControl(target)) {
      const selection = target.selectedDisposalResource;
      const amount = this.getSelectionAvailableAmount(selection, accumulatedChanges);
      const pressurePa = calculateAtmosphericPressure(
        amount,
        terraforming.celestialParameters.gravity,
        terraforming.celestialParameters.radius,
        terraforming.celestialParameters.surfaceArea
      );
      if ((pressurePa / 1000) <= target.disablePressureThreshold) {
        return false;
      }
    }

    if (target.disableBelowCoverage && this.shouldTargetShowCoverageControl(target)) {
      const coverageKey = this.getTargetCoverageResourceKey(target);
      const selection = target.selectedDisposalResource;
      const available = this.getSelectionAvailableAmount(selection, accumulatedChanges);
      const floorAmount = this.getTargetCoverageFloorAmount(
        target,
        selection.category,
        selection.resource,
        available
      );
      if (coverageKey && available <= floorAmount) {
        return false;
      }
    }

    return true;
  }

  getTargetStatusText(target, activeTargets) {
    if (!target.autoStart) {
      return this.getSpaceDisposalText('ui.projects.spaceDisposal.status.idle', 'Idle');
    }
    for (let i = 0; i < activeTargets.length; i += 1) {
      if (activeTargets[i].id === target.id) {
        return this.getSpaceDisposalText('ui.projects.spaceDisposal.status.active', 'Active');
      }
    }
    if (!this.canTargetRun(target)) {
      return this.getSpaceDisposalText('ui.projects.spaceDisposal.status.blocked', 'Blocked');
    }
    return this.getSpaceDisposalText('ui.projects.spaceDisposal.status.waiting', 'Waiting');
  }

  getTargetStatusDetail(target) {
    if (!target.autoStart) {
      return this.getSpaceDisposalText('ui.projects.spaceDisposal.statusDetail.enableAutoStart', 'Enable auto start to include this target in disposal runs.');
    }
    if (this.canTargetRun(target)) {
      return this.getSpaceDisposalText('ui.projects.spaceDisposal.statusDetail.included', 'Included in the current disposal split.');
    }
    if (this.isLiquidHydrogenDisposalSelection(target.selectedDisposalResource)) {
      return this.getSpaceDisposalText(
        'ui.projects.spaceDisposal.statusDetail.liquidHydrogenTooHot',
        `Surface temperature must be below ${this.getLiquidHydrogenDisposalTemperatureLabel()}.`,
        { value: this.getLiquidHydrogenDisposalTemperatureLabel() }
      );
    }
    if (target.disableBelowTemperature && this.isTargetSafeGhgSelection(target)) {
      return this.getSpaceDisposalText(
        'ui.projects.spaceDisposal.statusDetail.temperatureBelow',
        `Temperature below ${formatNumber(toDisplayTemperature(target.disableTemperatureThreshold), false, 2)}${getTemperatureUnit()}.`,
        { value: `${formatNumber(toDisplayTemperature(target.disableTemperatureThreshold), false, 2)}${getTemperatureUnit()}` }
      );
    }
    if (target.disableBelowPressure && this.shouldTargetShowPressureControl(target)) {
      return this.getSpaceDisposalText(
        'ui.projects.spaceDisposal.statusDetail.pressureBelow',
        `Pressure below ${formatNumber(target.disablePressureThreshold * 1000, true, 2)} Pa.`,
        { value: formatNumber(target.disablePressureThreshold * 1000, true, 2) }
      );
    }
    if (target.disableBelowCoverage && this.shouldTargetShowCoverageControl(target)) {
      return this.getSpaceDisposalText(
        'ui.projects.spaceDisposal.statusDetail.coverageBelow',
        `Coverage below ${formatNumber(target.disableCoverageThreshold * 100, true, 2)}%.`,
        { value: formatNumber(target.disableCoverageThreshold * 100, true, 2) }
      );
    }
    return this.getSpaceDisposalText('ui.projects.spaceDisposal.statusDetail.unavailable', 'Unavailable.');
  }

  createResourceDisposalUI() {
    const sectionContainer = document.createElement('div');
    sectionContainer.classList.add('project-section-container');

    const title = document.createElement('h4');
    title.classList.add('section-title');
    title.textContent = this.getSpaceDisposalText('ui.projects.spaceDisposal.export', 'Export');
    sectionContainer.appendChild(title);

    const detailsGrid = document.createElement('div');
    detailsGrid.classList.add('project-details-grid', 'resource-disposal-summary-grid');

    const disposalPerShip = document.createElement('div');
    disposalPerShip.id = `${this.name}-disposal-per-ship`;

    const totalDisposal = document.createElement('div');
    totalDisposal.id = `${this.name}-total-disposal`;

    const tempReduction = document.createElement('div');
    tempReduction.id = `${this.name}-temperature-reduction`;

    detailsGrid.append(disposalPerShip, totalDisposal, tempReduction);
    sectionContainer.appendChild(detailsGrid);

    projectElements[this.name] = {
      ...projectElements[this.name],
      disposalDetailsGrid: detailsGrid,
      disposalPerShipElement: disposalPerShip,
      totalDisposalElement: totalDisposal,
      temperatureReductionElement: tempReduction,
    };

    return sectionContainer;
  }

  renderUI(container) {
    super.renderUI(container);

    const elements = projectElements[this.name] || {};
    if (elements.massDriverInfoSection) {
      return;
    }

    const sectionContainer = document.createElement('div');
    sectionContainer.classList.add('project-section-container', 'resource-disposal-builder-section');

    const infoContent = document.createElement('div');
    infoContent.id = `${this.name}-mass-driver-info`;
    infoContent.classList.add('info-card', 'mass-driver-status-card');

    const cardHeader = document.createElement('div');
    cardHeader.classList.add('card-header');
    const title = document.createElement('span');
    title.classList.add('card-title');
    title.textContent = this.getSpaceDisposalText('ui.projects.spaceDisposal.massDrivers', 'Mass Drivers');
    cardHeader.appendChild(title);

    const cardBody = document.createElement('div');
    cardBody.classList.add('card-body');

    const statusContainer = document.createElement('div');
    statusContainer.classList.add('stats-grid', 'two-col', 'mass-driver-status-grid');

    const activeContainer = document.createElement('div');
    activeContainer.classList.add('stat-item');

    const activeLabel = document.createElement('span');
    activeLabel.classList.add('stat-label', 'mass-driver-label');
    activeLabel.textContent = this.getSpaceDisposalText('ui.projects.spaceDisposal.active', 'Active: ');
    const activeValue = document.createElement('span');
    activeValue.id = `${this.name}-active-mass-drivers`;
    activeValue.classList.add('stat-value', 'mass-driver-count');
    activeContainer.append(activeLabel, activeValue);

    const builtContainer = document.createElement('div');
    builtContainer.classList.add('stat-item');
    const builtLabel = document.createElement('span');
    builtLabel.classList.add('stat-label', 'mass-driver-built-label');
    builtLabel.textContent = this.getSpaceDisposalText('ui.projects.spaceDisposal.built', 'Built: ');
    const builtValue = document.createElement('span');
    builtValue.id = `${this.name}-built-mass-drivers`;
    builtValue.classList.add('stat-value', 'mass-driver-built-count');
    builtContainer.append(builtLabel, builtValue);

    statusContainer.append(activeContainer, builtContainer);

    const quickBuildContainer = document.createElement('div');
    quickBuildContainer.classList.add('quick-build-row', 'mass-driver-quick-build-row');
    const quickBuildLabel = document.createElement('span');
    quickBuildLabel.classList.add('quick-build-label');
    quickBuildLabel.textContent = this.getSpaceDisposalText('ui.projects.spaceDisposal.quickBuild.label', 'Quick Build:');
    const quickBuildButton = document.createElement('button');
    quickBuildButton.classList.add('quick-build-button');
    const quickBuildSpacer = document.createElement('div');
    quickBuildSpacer.classList.add('qb-spacer');
    const quickBuildMultiplyButton = document.createElement('button');
    quickBuildMultiplyButton.classList.add('increment-button', 'qb-inc');
    quickBuildMultiplyButton.textContent = this.getSpaceDisposalText('ui.projects.common.timesTen', 'x10');
    const quickBuildDivideButton = document.createElement('button');
    quickBuildDivideButton.classList.add('increment-button', 'qb-inc');
    quickBuildDivideButton.textContent = this.getSpaceDisposalText('ui.projects.common.divideTen', '/10');
    const quickBuildCost = document.createElement('span');
    quickBuildCost.classList.add('quick-build-cost');
    quickBuildContainer.append(
      quickBuildLabel,
      quickBuildButton,
      quickBuildSpacer,
      quickBuildDivideButton,
      quickBuildMultiplyButton,
      quickBuildCost
    );

    const assignmentContainer = document.createElement('div');
    assignmentContainer.classList.add('mass-driver-assignment-row');
    const assignmentButtons = document.createElement('div');
    assignmentButtons.classList.add('mass-driver-assignment-buttons');
    const assignmentLabel = document.createElement('span');
    assignmentLabel.classList.add('mass-driver-assignment-label');
    assignmentLabel.textContent = this.getSpaceDisposalText('ui.projects.spaceDisposal.assignment', 'Assignment:');

    const createButton = (text, handler, parent = assignmentButtons) => {
      const button = document.createElement('button');
      button.classList.add('increment-button');
      button.textContent = text;
      button.addEventListener('click', handler);
      parent.appendChild(button);
      return button;
    };

    const applyManualMassDriverChange = (change) => {
      change();
      disableAutoActive(this.getMassDriverStructure());
      this.updateUI();
    };

    const zeroButton = createButton(this.getSpaceDisposalText('ui.projects.common.zero', '0'), () => {
      applyManualMassDriverChange(() => this.setMassDriverActive(0));
    });

    const decreaseButton = createButton('', () => {
      applyManualMassDriverChange(() => this.adjustMassDriverActive(-1));
    });

    const increaseButton = createButton('', () => {
      applyManualMassDriverChange(() => this.adjustMassDriverActive(1));
    });

    const maxButton = createButton(this.getSpaceDisposalText('ui.projects.common.max', 'Max'), () => {
      const structure = this.getMassDriverStructure();
      applyManualMassDriverChange(() => this.setMassDriverActive(structure.count));
    });

    const autoContainer = document.createElement('label');
    autoContainer.classList.add('auto-active-container');

    const maxAutoActiveCheckbox = document.createElement('input');
    maxAutoActiveCheckbox.type = 'checkbox';
    maxAutoActiveCheckbox.classList.add('auto-active-checkbox');
    maxAutoActiveCheckbox.checked = this.getMassDriverStructure().autoActiveEnabled;
    maxAutoActiveCheckbox.addEventListener('change', (event) => {
      event.stopPropagation();
      if (maxAutoActiveCheckbox.disabled) {
        maxAutoActiveCheckbox.checked = this.getMassDriverStructure().autoActiveEnabled;
        return;
      }
      const structure = this.getMassDriverStructure();
      structure.autoActiveEnabled = maxAutoActiveCheckbox.checked;
      if (structure.autoActiveEnabled) {
        this.setMassDriverActive(structure.count);
        updateBuildingDisplay(buildings);
      }
      this.updateUI();
    });
    maxAutoActiveCheckbox.addEventListener('click', (event) => {
      event.stopPropagation();
    });

    const autoLabel = document.createElement('span');
    autoLabel.textContent = this.getSpaceDisposalText('ui.projects.spaceDisposal.setActiveToTarget', 'Set active to target');
    autoContainer.append(maxAutoActiveCheckbox, autoLabel);
    assignmentContainer.append(assignmentLabel, assignmentButtons, autoContainer);

    quickBuildButton.addEventListener('click', () => {
      this.getMassDriverStructure().buildStructure(this.getMassDriverBuildCount());
      this.updateUI();
    });

    quickBuildMultiplyButton.addEventListener('click', () => {
      this.shiftMassDriverStep(true);
      this.updateUI();
    });

    quickBuildDivideButton.addEventListener('click', () => {
      this.shiftMassDriverStep(false);
      this.updateUI();
    });

    const infoNote = document.createElement('p');
    infoNote.classList.add('project-description', 'mass-driver-note');
    infoNote.textContent = this.getSpaceDisposalText('ui.projects.spaceDisposal.massDriverNote', 'Electromagnetic launch rails fling cargo without rockets. Each Mass Driver counts as 10 spaceships.');
    cardBody.append(statusContainer, quickBuildContainer, assignmentContainer, infoNote);
    infoContent.append(cardHeader, cardBody);
    sectionContainer.appendChild(infoContent);

    const builderHeader = document.createElement('div');
    builderHeader.classList.add('resource-disposal-builder-header');

    const builderCopy = document.createElement('div');
    builderCopy.classList.add('resource-disposal-builder-copy');

    const builderHeading = document.createElement('div');
    builderHeading.classList.add('resource-disposal-builder-heading');
    builderHeading.textContent = this.getSpaceDisposalText('ui.projects.spaceDisposal.disposalTargets', 'Disposal Targets');

    const builderSubheading = document.createElement('div');
    builderSubheading.classList.add('resource-disposal-builder-subheading');
    builderSubheading.textContent = this.getSpaceDisposalText('ui.projects.spaceDisposal.disposalTargetsSubheading', 'Configure up to 15 resources. Active auto-start targets split assigned disposal evenly.');

    builderCopy.append(builderHeading, builderSubheading);

    const builderActions = document.createElement('div');
    builderActions.classList.add('resource-disposal-builder-actions');

    const builderCount = document.createElement('span');
    builderCount.classList.add('resource-disposal-target-count');

    const addTargetButton = document.createElement('button');
    addTargetButton.classList.add('resource-disposal-add-target-button');
    addTargetButton.textContent = this.getSpaceDisposalText('ui.projects.spaceDisposal.addTarget', '+ Add target');
    addTargetButton.addEventListener('click', () => {
      this.addDisposalTarget();
    });

    builderActions.append(builderCount, addTargetButton);
    builderHeader.append(builderCopy, builderActions);
    sectionContainer.appendChild(builderHeader);

    const targetList = document.createElement('div');
    targetList.classList.add('resource-disposal-target-list');
    sectionContainer.appendChild(targetList);

    container.appendChild(sectionContainer);

    projectElements[this.name] = {
      ...elements,
      massDriverInfoSection: sectionContainer,
      massDriverTitleElement: title,
      massDriverInfoElement: infoContent,
      massDriverActiveElement: activeValue,
      massDriverBuiltElement: builtValue,
      massDriverCountElement: activeValue,
      massDriverZeroButton: zeroButton,
      massDriverDecreaseButton: decreaseButton,
      massDriverIncreaseButton: increaseButton,
      massDriverMaxButton: maxButton,
      massDriverMaxAutoActiveCheckbox: maxAutoActiveCheckbox,
      massDriverAutoActiveContainer: autoContainer,
      massDriverQuickBuildButton: quickBuildButton,
      massDriverQuickBuildCost: quickBuildCost,
      massDriverInfoNoteElement: infoNote,
      disposalTargetList: targetList,
      disposalTargetRows: {},
      disposalBuilderCount: builderCount,
      disposalAddTargetButton: addTargetButton,
    };

    this.updateMassDriverButtonLabels();
    this.rebuildDisposalTargetList();
  }

  renderAutomationUI(container) {
    const row = this.createHighAgilityFreightersCheckbox();
    const elements = projectElements[this.name];
    if (elements.autoAssignCheckboxContainer) {
      elements.autoAssignCheckboxContainer.appendChild(row);
    } else {
      container.appendChild(row);
    }
    this.updateHighAgilityFreightersCheckbox();
  }

  addDisposalTarget() {
    if (this.disposalTargets.length >= this.maxDisposalTargets) {
      return;
    }
    const nextSelection = this.getNextAvailableSelection();
    this.disposalTargets.push(this.createDisposalTarget({
      selectedDisposalResource: nextSelection || this.getDefaultDisposalSelection(),
    }));
    this.syncProjectAutoStartState();
    this.clearContinuousExecutionPlanCache();
    this.rebuildDisposalTargetList();
    this.updateUI();
  }

  removeDisposalTarget(targetId) {
    if (this.disposalTargets.length <= 1) {
      return;
    }
    this.disposalTargets = this.disposalTargets.filter(target => target.id !== targetId);
    this.syncProjectAutoStartState();
    this.clearContinuousExecutionPlanCache();
    this.rebuildDisposalTargetList();
    this.updateUI();
  }

  moveDisposalTarget(targetId, direction) {
    const fromIndex = this.disposalTargets.findIndex(target => target.id === targetId);
    if (fromIndex < 0) {
      return;
    }
    const toIndex = direction === 'up' ? fromIndex - 1 : fromIndex + 1;
    if (toIndex < 0 || toIndex >= this.disposalTargets.length) {
      return;
    }
    const movingTarget = this.disposalTargets[fromIndex];
    this.disposalTargets[fromIndex] = this.disposalTargets[toIndex];
    this.disposalTargets[toIndex] = movingTarget;
    this.syncProjectAutoStartState();
    this.clearContinuousExecutionPlanCache();
    this.rebuildDisposalTargetList();
    this.updateUI();
  }

  getNextAvailableSelection(excludeTargetId = null) {
    const usedKeys = {};
    for (let i = 0; i < this.disposalTargets.length; i += 1) {
      const target = this.disposalTargets[i];
      if (target.id === excludeTargetId) {
        continue;
      }
      const key = this.getTargetSelectionKey(target);
      if (key) {
        usedKeys[key] = true;
      }
    }

    const disposalGroupData = this.getDisposalGroupData();
    for (let i = 0; i < disposalGroupData.groupList.length; i += 1) {
      const group = disposalGroupData.groupList[i];
      for (let j = 0; j < group.options.length; j += 1) {
        const option = group.options[j];
        const key = `${option.category}:${option.resource}`;
        if (!usedKeys[key]) {
          return {
            category: option.category,
            resource: option.resource,
          };
        }
      }
    }
    return null;
  }

  rebuildDisposalTargetList() {
    const elements = projectElements[this.name];
    if (!elements?.disposalTargetList) {
      return;
    }

    const previousRows = elements.disposalTargetRows || {};
    const nextRows = {};
    const usedRows = new Set();

    elements.disposalTargetList._uiListenerCleanups = [];
    for (let i = 0; i < this.disposalTargets.length; i += 1) {
      const target = this.disposalTargets[i];
      let row = previousRows[target.id];
      if (!row) {
        row = this.createDisposalTargetRow(target, i);
      }
      usedRows.add(row);
      elements.disposalTargetRows[target.id] = row;
      nextRows[target.id] = row;
      elements.disposalTargetList.appendChild(row.card);
      row.badge.textContent = `${i + 1}`;
    }
    Object.keys(previousRows).forEach(targetId => {
      const row = previousRows[targetId];
      if (!usedRows.has(row)) {
        cleanupTrackedUIListeners(row.card);
        cleanupDynamicTooltipsIn(row.card);
        row.card.remove();
      }
    });
    elements.disposalTargetRows = nextRows;

    this.refreshDisposalTargetSelects();
  }

  rebuildDisposalTargetListIfRendered() {
    const elements = projectElements[this.name];
    if (!elements?.disposalTargetList) {
      return;
    }
    this.rebuildDisposalTargetList();
  }

  createDisposalTargetRow(target, index) {
    const card = document.createElement('div');
    card.classList.add('resource-disposal-target-card');

    const topRow = document.createElement('div');
    topRow.classList.add('resource-disposal-target-top');

    const marker = document.createElement('div');
    marker.classList.add('resource-disposal-target-marker');

    const badge = document.createElement('div');
    badge.classList.add('resource-disposal-target-badge');
    badge.textContent = `${index + 1}`;

    const status = document.createElement('span');
    status.classList.add('resource-disposal-target-status');

    marker.append(badge, status);

    const selects = document.createElement('div');
    selects.classList.add('resource-disposal-target-selects');

    const typeContainer = document.createElement('div');
    typeContainer.classList.add('resource-disposal-target-select-group');
    const typeLabel = document.createElement('span');
    typeLabel.classList.add('resource-disposal-target-select-label');
    typeLabel.textContent = this.getSpaceDisposalText('ui.projects.spaceDisposal.export', 'Export');
    const typeSelect = document.createElement('select');
    addTrackedUIListener(card, typeSelect, 'change', () => {
      this.handleTargetGroupChange(target.id, typeSelect.value);
    });
    typeContainer.append(typeLabel, typeSelect);

    const phaseContainer = document.createElement('div');
    phaseContainer.classList.add('resource-disposal-target-select-group');
    const phaseLabel = document.createElement('span');
    phaseLabel.classList.add('resource-disposal-target-select-label');
    phaseLabel.textContent = this.getSpaceDisposalText('ui.projects.spaceDisposal.phase', 'Phase');
    const phaseSelect = document.createElement('select');
    addTrackedUIListener(card, phaseSelect, 'change', () => {
      const activeTarget = this.getTargetById(target.id);
      if (!phaseSelect.value) {
        activeTarget.selectedDisposalResource = null;
        this.syncProjectAutoStartState();
        this.clearContinuousExecutionPlanCache();
        this.refreshDisposalTargetSelects();
        this.updateUI();
        return;
      }
      const parts = phaseSelect.value.split(':');
      activeTarget.selectedDisposalResource = {
        category: parts[0],
        resource: parts[1],
      };
      this.syncProjectAutoStartState();
      this.clearContinuousExecutionPlanCache();
      this.refreshDisposalTargetSelects();
      this.updateUI();
    });
    phaseContainer.append(phaseLabel, phaseSelect);

    selects.append(typeContainer, phaseContainer);

    const side = document.createElement('div');
    side.classList.add('resource-disposal-target-side');

    const share = document.createElement('div');
    share.classList.add('resource-disposal-target-share');

    const removeButton = document.createElement('button');
    removeButton.classList.add('resource-disposal-remove-target-button');
    removeButton.textContent = this.getSpaceDisposalText('ui.projects.spaceDisposal.remove', 'Remove');
    addTrackedUIListener(card, removeButton, 'click', () => {
      this.removeDisposalTarget(target.id);
    });

    const actionsRow = document.createElement('div');
    actionsRow.classList.add('resource-disposal-target-actions-row');

    const reorderButtons = document.createElement('div');
    reorderButtons.classList.add('resource-disposal-target-reorder-buttons');

    const moveUpButton = document.createElement('button');
    moveUpButton.type = 'button';
    moveUpButton.textContent = '↑';
    addTrackedUIListener(card, moveUpButton, 'click', () => {
      this.moveDisposalTarget(target.id, 'up');
    });

    const moveDownButton = document.createElement('button');
    moveDownButton.type = 'button';
    moveDownButton.textContent = '↓';
    addTrackedUIListener(card, moveDownButton, 'click', () => {
      this.moveDisposalTarget(target.id, 'down');
    });

    reorderButtons.append(moveUpButton, moveDownButton);

    actionsRow.append(removeButton, reorderButtons);
    side.append(share, actionsRow);
    topRow.append(marker, selects, side);

    const controls = document.createElement('div');
    controls.classList.add('resource-disposal-target-controls-row');

    const autoToggle = this.createTargetCheckbox(
      target,
      'autoStart',
      this.getSpaceDisposalText('ui.projects.autoStart', 'Auto start'),
      (checked) => {
        const activeTarget = this.getTargetById(target.id);
        activeTarget.autoStart = checked;
        this.syncProjectAutoStartState();
        this.clearContinuousExecutionPlanCache();
        this.updateUI();
      }
    );

    controls.append(autoToggle.container);

    const temperatureControl = this.createTargetThresholdControl(target.id, {
      key: 'temperature',
      labelText: this.getSpaceDisposalText('ui.projects.spaceDisposal.disableBelowTemperature', 'Disable below temperature'),
      checkboxKey: 'disableBelowTemperature',
      thresholdKey: 'disableTemperatureThreshold',
      parse: (value) => gameSettings.useCelsius ? value + 273.15 : value,
      format: (value) => toDisplayTemperature(value),
      unitText: () => getTemperatureUnit(),
    });

    const pressureControl = this.createTargetThresholdControl(target.id, {
      key: 'pressure',
      labelText: this.getSpaceDisposalText('ui.projects.spaceDisposal.disableBelowPressure', 'Disable below pressure'),
      checkboxKey: 'disableBelowPressure',
      thresholdKey: 'disablePressureThreshold',
      parse: (value) => value / 1000,
      format: (value) => value * 1000,
      unitText: () => 'Pa',
    });

    const coverageControl = this.createTargetThresholdControl(target.id, {
      key: 'coverage',
      labelText: this.getSpaceDisposalText('ui.projects.spaceDisposal.disableBelowCoverage', 'Disable below coverage'),
      checkboxKey: 'disableBelowCoverage',
      thresholdKey: 'disableCoverageThreshold',
      parse: (value) => Math.max(0, Math.min(100, value)) / 100,
      format: (value) => value * 100,
      unitText: () => '%',
    });

    controls.append(
      temperatureControl.container,
      pressureControl.container,
      coverageControl.container
    );

    card.append(topRow, controls);

    return {
      card,
      marker,
      badge,
      typeSelect,
      phaseSelect,
      phaseContainer,
      phaseLabel,
      share,
      removeButton,
      moveUpButton,
      moveDownButton,
      autoToggle,
      temperatureControl,
      pressureControl,
      coverageControl,
      status,
    };
  }

  createTargetCheckbox(target, key, labelText, onChange) {
    const container = document.createElement('label');
    container.classList.add('checkbox-container', 'resource-disposal-target-checkbox');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = target[key] === true;
    addTrackedUIListener(container, checkbox, 'change', () => {
      onChange(checkbox.checked);
    });
    const label = document.createElement('span');
    label.textContent = labelText;
    container.append(checkbox, label);
    return { container, checkbox, label };
  }

  createTargetThresholdControl(targetId, config) {
    const container = document.createElement('div');
    container.classList.add('resource-disposal-target-limit-control');

    const toggleLabel = document.createElement('label');
    toggleLabel.classList.add('checkbox-container');

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    addTrackedUIListener(container, checkbox, 'change', () => {
      const target = this.getTargetById(targetId);
      target[config.checkboxKey] = checkbox.checked;
      this.syncProjectAutoStartState();
      this.clearContinuousExecutionPlanCache();
      this.updateUI();
    });

    const text = document.createElement('span');
    text.textContent = config.labelText;
    toggleLabel.append(checkbox, text);

    const input = document.createElement('input');
    input.type = 'text';
    input.inputMode = 'decimal';
    runWithTrackedUIListeners(container, () => wireStringNumberInput(input, {
      parseValue: (value) => {
        const parsed = parseFlexibleNumber(value);
        return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
      },
      formatValue: (value) => formatNumber(Math.max(0, value), true, 2),
      onValue: (value) => {
        const target = this.getTargetById(targetId);
        target[config.thresholdKey] = config.parse(Math.max(0, value));
        this.syncProjectAutoStartState();
        this.clearContinuousExecutionPlanCache();
        this.updateUI();
      },
    }));

    const unit = document.createElement('span');
    unit.classList.add('resource-disposal-target-limit-unit');

    container.append(toggleLabel, input, unit);
    return { container, checkbox, input, unit };
  }

  syncSelectOptions(select, options) {
    while (select.options.length < options.length) {
      select.appendChild(document.createElement('option'));
    }
    while (select.options.length > options.length) {
      select.removeChild(select.options[select.options.length - 1]);
    }
    options.forEach((optionData, index) => {
      const option = select.options[index];
      if (option.value !== optionData.value) {
        option.value = optionData.value;
      }
      if (option.textContent !== optionData.label) {
        option.textContent = optionData.label;
      }
      option.disabled = optionData.disabled === true;
    });
  }

  handleTargetGroupChange(targetId, groupKey) {
    const target = this.getTargetById(targetId);
    if (!target) {
      return;
    }
    if (groupKey === '') {
      target.selectedDisposalResource = null;
      this.syncProjectAutoStartState();
      this.clearContinuousExecutionPlanCache();
      this.refreshDisposalTargetSelects();
      this.updateUI();
      return;
    }
    const disposalGroupData = this.getDisposalGroupData();
    const group = disposalGroupData.groupMap[groupKey];
    if (!group || !group.options.length) {
      return;
    }
    let selectedOption = null;
    const usedKeys = {};
    for (let i = 0; i < this.disposalTargets.length; i += 1) {
      const otherTarget = this.disposalTargets[i];
      if (otherTarget.id === targetId) {
        continue;
      }
      usedKeys[this.getTargetSelectionKey(otherTarget)] = true;
    }
    for (let i = 0; i < group.options.length; i += 1) {
      const option = group.options[i];
      const key = `${option.category}:${option.resource}`;
      if (!usedKeys[key]) {
        selectedOption = option;
        break;
      }
    }
    if (!selectedOption) {
      selectedOption = group.options[0];
    }
    target.selectedDisposalResource = {
      category: selectedOption.category,
      resource: selectedOption.resource,
    };
    this.syncProjectAutoStartState();
    this.clearContinuousExecutionPlanCache();
    this.refreshDisposalTargetSelects();
    this.updateUI();
  }

  refreshDisposalTargetSelects() {
    const elements = projectElements[this.name];
    if (!elements?.disposalTargetRows) {
      return;
    }

    const disposalGroupData = this.getDisposalGroupData();
    elements.disposalRenderedGroupData = disposalGroupData;
    const usedKeys = {};
    for (let i = 0; i < this.disposalTargets.length; i += 1) {
      usedKeys[this.getTargetSelectionKey(this.disposalTargets[i])] = true;
    }

    for (let i = 0; i < this.disposalTargets.length; i += 1) {
      const target = this.disposalTargets[i];
      const row = elements.disposalTargetRows[target.id];
      if (!row) {
        continue;
      }

      const selectionKey = this.getTargetSelectionKey(target);
      const groupKey = disposalGroupData.resourceGroupLookup[selectionKey] || '';
      const typeOptions = [{
        value: '',
        label: this.getSpaceDisposalText('ui.projects.spaceDisposal.none', '—')
      }];
      for (let groupIndex = 0; groupIndex < disposalGroupData.groupList.length; groupIndex += 1) {
        const group = disposalGroupData.groupList[groupIndex];
        typeOptions.push({
          value: group.key,
          label: group.label
        });
      }
      this.syncSelectOptions(row.typeSelect, typeOptions);

      row.typeSelect.value = groupKey;
      const group = disposalGroupData.groupMap[groupKey];
      const phaseOptions = [{
        value: '',
        label: this.getSpaceDisposalText('ui.projects.spaceDisposal.none', '—')
      }];

      if (group) {
        for (let optionIndex = 0; optionIndex < group.options.length; optionIndex += 1) {
          const optionData = group.options[optionIndex];
          const optionKey = `${optionData.category}:${optionData.resource}`;
          const selectedByOther = usedKeys[optionKey] && optionKey !== selectionKey;
          phaseOptions.push({
            value: optionKey,
            label: this.isLiquidHydrogenDisposalSelection(optionData)
              ? this.getLiquidHydrogenDisposalOptionLabel()
              : optionData.label,
            disabled: selectedByOther
          });
        }
      }
      this.syncSelectOptions(row.phaseSelect, phaseOptions);

      row.phaseSelect.value = selectionKey || '';
      row.phaseLabel.textContent = group && group.key === 'storageDepotResource'
        ? this.getSpaceDisposalText('ui.projects.spaceDisposal.whichOne', 'Which one')
        : this.getSpaceDisposalText('ui.projects.spaceDisposal.phase', 'Phase');
      row.phaseContainer.style.display = group && group.options.length > 1 ? 'flex' : 'none';
      row.removeButton.disabled = this.disposalTargets.length <= 1;
      const isFirst = i === 0;
      const isLast = i === this.disposalTargets.length - 1;
      row.moveUpButton.disabled = isFirst;
      row.moveDownButton.disabled = isLast;
      row.moveUpButton.classList.toggle('disabled', isFirst);
      row.moveDownButton.classList.toggle('disabled', isLast);
    }
  }

  getMassDriverStructure() {
    return buildings.massDriver;
  }

  getMassDriverStep() {
    selectedBuildCounts.massDriver ||= 1;
    return selectedBuildCounts.massDriver;
  }

  getMassDriverBuildCount() {
    const step = this.getMassDriverStep();
    if (!gameSettings.roundBuildingConstruction) {
      return step;
    }
    return getRoundedBuildCount(this.getMassDriverStructure().count, step);
  }

  applyMassDriverChange(delta) {
    if (!delta) {
      return;
    }
    const wasContinuous = this.isContinuous();
    const structure = this.getMassDriverStructure();
    adjustStructureActivation(structure, delta);
    updateBuildingDisplay(buildings);
    this.finalizeAssignmentChange(wasContinuous);
  }

  setMassDriverActive(target) {
    const structure = this.getMassDriverStructure();
    const targetCount = Number.isFinite(target)
      ? target
      : (typeof buildingCountToNumber === 'function'
        ? buildingCountToNumber(target)
        : Math.max(0, Math.floor(Number(target) || 0)));
    const activeCount = Number.isFinite(structure?.activeNumber)
      ? structure.activeNumber
      : (typeof buildingCountToNumber === 'function'
        ? buildingCountToNumber(structure?.active)
        : Math.max(0, Math.floor(Number(structure?.active) || 0)));
    this.applyMassDriverChange(targetCount - activeCount);
  }

  adjustMassDriverActive(direction) {
    const step = this.getMassDriverStep();
    this.applyMassDriverChange(direction * step);
  }

  shiftMassDriverStep(increase) {
    selectedBuildCounts.massDriver ||= 1;
    selectedBuildCounts.massDriver = increase
      ? multiplyByTen(selectedBuildCounts.massDriver)
      : divideByTen(selectedBuildCounts.massDriver);
    this.updateMassDriverButtonLabels();
    updateBuildingDisplay(buildings);
  }

  updateMassDriverButtonLabels() {
    const elements = projectElements[this.name];
    if (!elements) {
      return;
    }
    const step = this.getMassDriverStep();
    const formattedStep = formatNumber(step, true);
    if (elements.massDriverDecreaseButton) {
      const decreaseText = `-${formattedStep}`;
      if (elements.massDriverDecreaseButton.textContent !== decreaseText) {
        elements.massDriverDecreaseButton.textContent = decreaseText;
      }
    }
    if (elements.massDriverIncreaseButton) {
      const increaseText = `+${formattedStep}`;
      if (elements.massDriverIncreaseButton.textContent !== increaseText) {
        elements.massDriverIncreaseButton.textContent = increaseText;
      }
    }
    if (elements.massDriverQuickBuildButton) {
      const structure = this.getMassDriverStructure();
      const buildCount = this.getMassDriverBuildCount();
      const quickBuildText = this.getSpaceDisposalText(
        'ui.projects.spaceDisposal.quickBuild.build',
        `Build ${formatNumber(buildCount, true)} ${structure.displayName}`,
        { count: formatNumber(buildCount, true), name: structure.displayName }
      );
      if (elements.massDriverQuickBuildButton.textContent !== quickBuildText) {
        elements.massDriverQuickBuildButton.textContent = quickBuildText;
      }
      const cannotAfford = !structure.canAfford(buildCount);
      if (elements.massDriverQuickBuildButton.classList.contains('cant-afford') !== cannotAfford) {
        elements.massDriverQuickBuildButton.classList.toggle('cant-afford', cannotAfford);
      }
      updateQuickBuildCostDisplay(elements.massDriverQuickBuildCost, structure, buildCount);
    }
  }

  getMassDriverContribution(applyProductivity = false) {
    if (!this.isBooleanFlagSet('massDriverEnabled')) {
      return 0;
    }
    const structure = buildings.massDriver;
    const activeCount = Number.isFinite(structure?.activeNumber)
      ? structure.activeNumber
      : (typeof buildingCountToNumber === 'function'
        ? buildingCountToNumber(structure?.active)
        : Math.max(0, Math.floor(Number(structure?.active) || 0)));
    const equivalency = this.getMassDriverShipEquivalency();
    if (!applyProductivity) {
      return activeCount * equivalency;
    }
    const productivity = Number.isFinite(structure.productivity)
      ? Math.max(0, Math.min(1, structure.productivity))
      : 0;
    return activeCount * equivalency * productivity;
  }

  getSpaceshipOnlyCount() {
    return super.getActiveShipCount();
  }

  getAutomationShipCount() {
    return super.getActiveShipCount();
  }

  getActiveShipCount() {
    return super.getActiveShipCount() + this.getMassDriverContribution();
  }

  getHazardousMachineryActiveShipCount() {
    return this.getHazardousMachineryWorkerLoadActive() ? this.getSpaceshipOnlyCount() : 0;
  }

  getContinuousOperationContext(deltaTime = 1000, productivity = 1) {
    const duration = this.getShipOperationDuration ? this.getShipOperationDuration() : this.getEffectiveDuration();
    const fraction = duration > 0 ? deltaTime / duration : 0;
    const throughputFraction = getSpaceAccessThroughputFraction(this);
    const shipCount = this.getSpaceshipOnlyCount() * throughputFraction;
    const auxiliaryCount = this.getMassDriverContribution(true);
    const totalTransportCount = shipCount + auxiliaryCount;
    const successChance = shipCount > 0 ? this.getKesslerSuccessChance() : 1;
    const failureChance = shipCount > 0 ? (1 - successChance) : 0;
    return {
      deltaTime,
      duration,
      fraction,
      seconds: deltaTime / 1000,
      productivity,
      throughputFraction,
      shipCount,
      auxiliaryCount,
      totalTransportCount,
      successChance,
      failureChance,
    };
  }

  getContinuousCostCountForResource(category, resource, context) {
    return resource === 'energy' ? context.totalTransportCount : context.shipCount;
  }

  getContinuousGainCount(context) {
    return context.shipCount;
  }

  getContinuousFundingCount(context) {
    return context.auxiliaryCount + (context.shipCount * context.successChance);
  }

  getContinuousShipLossCount(context) {
    return context.shipCount;
  }

  getKesslerFailureChance() {
    const shipCount = this.getSpaceshipOnlyCount();
    return shipCount > 0 ? super.getKesslerFailureChance() : 0;
  }

  checkKesslerShipFailure(activeTime, startRemaining) {
    const shipCount = this.getSpaceshipOnlyCount();
    if (shipCount <= 0) {
      this.resetKesslerShipRoll();
      return false;
    }
    return super.checkKesslerShipFailure(activeTime, startRemaining);
  }

  calculateSpaceshipCost(projectedSpaceAccessCoverage) {
    const totalCost = super.calculateSpaceshipCost(projectedSpaceAccessCoverage);
    const activeTargets = this.getRunnableTargets();
    if (!activeTargets.length) {
      return totalCost;
    }

    let stellarWasteTargetCount = 0;
    for (let i = 0; i < activeTargets.length; i += 1) {
      if (this.isStellarWasteSelection(activeTargets[i].selectedDisposalResource)) {
        stellarWasteTargetCount += 1;
      }
    }
    if (stellarWasteTargetCount <= 0) {
      return totalCost;
    }

    const stellarWasteShare = stellarWasteTargetCount / activeTargets.length;
    const stellarWasteTonsPerTransport = this.getShipCapacity() * stellarWasteShare;
    totalCost.colony ||= {};
    totalCost.colony.energy = (totalCost.colony.energy || 0)
      + stellarWasteTonsPerTransport * STELLAR_DISPOSAL_ENERGY_PER_TON;
    return totalCost;
  }

  calculateSpaceshipTotalCost(perSecond = false) {
    const totalCost = {};
    const costPerShip = this.calculateSpaceshipCost();
    const duration = this.getShipOperationDuration ? this.getShipOperationDuration() : this.getEffectiveDuration();
    const shipCount = this.getSpaceshipOnlyCount();
    const massDriverCount = perSecond
      ? this.getMassDriverContribution(true)
      : this.getMassDriverContribution();
    const perSecondMultiplier = perSecond ? (1000 / duration) : 1;
    const cappedShipCount = perSecond
      ? shipCount * getSpaceAccessThroughputFraction(this)
      : shipCount;
    const shipMultiplier = perSecond
      ? cappedShipCount * perSecondMultiplier
      : (shipCount > 0 ? 1 : 0);
    const energyMultiplier = perSecond ? (cappedShipCount + massDriverCount) * perSecondMultiplier : 1;
    for (const category in costPerShip) {
      totalCost[category] = {};
      for (const resource in costPerShip[category]) {
        const multiplier = resource === 'energy' ? energyMultiplier : shipMultiplier;
        totalCost[category][resource] = costPerShip[category][resource] * multiplier;
      }
    }
    return totalCost;
  }

  getDiscreteDisposalEntries() {
    const deltaTime = this.currentTickDeltaTime || 0;
    const activeTargets = this.getRunnableTargets(null, deltaTime);
    if (!activeTargets.length) {
      return [];
    }
    const transportShare = this.getTargetTransportCount(activeTargets[0], 1, activeTargets);
    const requestedAmount = this.getShipCapacity() * transportShare;
    return activeTargets.map(target => ({
      targetId: target.id,
      target,
      category: target.selectedDisposalResource.category,
      resource: target.selectedDisposalResource.resource,
      requestedAmount,
      deltaTime,
      accumulatedChanges: null,
    }));
  }

  getContinuousDisposalEntries(context, productivity = 1, accumulatedChanges = null) {
    const activeTargets = this.getRunnableTargets(accumulatedChanges, context.deltaTime);
    if (!activeTargets.length) {
      return [];
    }
    const transportShare = this.getTargetTransportCount(activeTargets[0], context.totalTransportCount, activeTargets);
    const requestedAmount = this.getShipCapacity() * transportShare * context.fraction * productivity;
    if (requestedAmount <= 0) {
      return [];
    }
    return activeTargets.map(target => ({
      targetId: target.id,
      target,
      category: target.selectedDisposalResource.category,
      resource: target.selectedDisposalResource.resource,
      requestedAmount,
      deltaTime: context.deltaTime,
      accumulatedChanges,
    }));
  }

  getDisposalConstrainedContinuousDemand(deltaTime = 1000, productivity = 1, accumulatedChanges = null) {
    const totals = { cost: {}, disposalRatio: 0 };
    if (!this.isContinuous() || !this.isActive || this.isBlockedByPulsarStorm()) {
      return totals;
    }

    const context = this.getContinuousOperationContext(deltaTime, productivity);
    if (context.fraction <= 0 || context.totalTransportCount <= 0) {
      return totals;
    }

    const potentialCost = {};
    const costPerShip = this.calculateSpaceshipCost();
    for (const category in costPerShip) {
      for (const resource in costPerShip[category]) {
        if (this.ignoreCostForResource && this.ignoreCostForResource(category, resource)) {
          continue;
        }
        const count = this.getContinuousCostCountForResource(category, resource, context);
        const amount = costPerShip[category][resource] * count * context.fraction * productivity;
        if (amount > 0) {
          this.addAmountToResourceMap(potentialCost, category, resource, amount);
        }
      }
    }

    const disposalEntries = this.getContinuousDisposalEntries(context, productivity, accumulatedChanges);
    if (!disposalEntries.length) {
      return totals;
    }

    const disposalResourceKeys = {};
    for (let i = 0; i < disposalEntries.length; i += 1) {
      const entry = disposalEntries[i];
      disposalResourceKeys[`${entry.category}:${entry.resource}`] = true;
    }

    let disposalRatio = 1;
    const hasIndependentDisposalScaling = Object.keys(disposalResourceKeys).length > 1;
    if (!hasIndependentDisposalScaling) {
      for (let i = 0; i < disposalEntries.length; i += 1) {
        const entry = disposalEntries[i];
        if (entry.requestedAmount <= 0) {
          continue;
        }
        const sharedCostNeed = potentialCost[entry.category]?.[entry.resource] || 0;
        const available = this.getEffectiveAvailableAmount(entry.category, entry.resource, accumulatedChanges);
        const combinedPotential = entry.requestedAmount + sharedCostNeed;
        const combinedNeeded = this.getClampedDisposalAmountForEntry({
          ...entry,
          requestedAmount: combinedPotential,
        }, available);
        const entryRatio = combinedPotential > 0
          ? Math.max(0, Math.min(1, combinedNeeded / combinedPotential))
          : 1;
        disposalRatio = Math.min(disposalRatio, entryRatio);
      }
    }

    this.addScaledResourceMap(totals.cost, potentialCost, disposalRatio);
    totals.disposalRatio = disposalRatio;
    return totals;
  }

  estimateProductivityCostAndGain(deltaTime = 1000) {
    const totals = this.getDisposalConstrainedContinuousDemand(deltaTime, 1, null);
    const demandSeconds = deltaTime / 1000;
    const previousEnergyDemandRate = Math.max(0, this.lastDisposalEnergyDemand || 0);
    const currentEnergyDemand = totals.cost.colony?.energy || 0;
    const currentEnergyDemandRate = demandSeconds > 0
      ? currentEnergyDemand / demandSeconds
      : 0;
    if (
      this.isActive
      && this.hasAnyAutoStartTarget()
      && previousEnergyDemandRate > currentEnergyDemandRate
    ) {
      if (!totals.cost.colony) {
        totals.cost.colony = {};
      }
      totals.cost.colony.energy = previousEnergyDemandRate * demandSeconds;
    }
    return { cost: totals.cost, gain: {} };
  }

  calculateSpaceshipTotalResourceGain(perSecond = false) {
    const totalResourceGain = {};
    const gainPerShip = this.calculateSpaceshipGainPerShip() || {};
    const duration = this.getShipOperationDuration ? this.getShipOperationDuration() : this.getEffectiveDuration();
    const activeShips = this.getSpaceshipOnlyCount();
    const multiplier = perSecond ? activeShips * (1000 / duration) : 1;
    for (const category in gainPerShip) {
      totalResourceGain[category] = {};
      for (const resource in gainPerShip[category]) {
        totalResourceGain[category][resource] = gainPerShip[category][resource] * multiplier;
      }
    }
    return totalResourceGain;
  }

  getClampedDisposalAmountForEntry(entry, availableAmount) {
    const target = entry.target || this.getTargetById(entry.targetId);
    return this.getTargetClampedDisposalAmount(
      target,
      entry.requestedAmount,
      entry.category,
      entry.resource,
      availableAmount,
      entry.deltaTime ?? this.currentTickDeltaTime ?? 0,
      entry.accumulatedChanges ?? null
    );
  }

  getEffectiveAvailableAmount(category, resource, accumulatedChanges = null) {
    if (category === 'special' && resource === 'planetaryMass') {
      return getDynamicWorldPlanetaryMassAvailableTons(terraforming);
    }
    return super.getEffectiveAvailableAmount(category, resource, accumulatedChanges);
  }

  getTargetClampedDisposalAmount(
    target,
    requestedAmount,
    category,
    resource,
    availableAmount,
    deltaTime = this.currentTickDeltaTime || 0,
    accumulatedChanges = null
  ) {
    const maxByAvailable = Math.max(0, Math.min(requestedAmount, availableAmount));
    if (maxByAvailable <= 0) {
      return 0;
    }

    const floorAmount = this.getTargetDisposalLowerLimitFloorAmount(
      target,
      category,
      resource,
      availableAmount,
      deltaTime,
      accumulatedChanges
    );
    if (floorAmount <= 0) {
      return maxByAvailable;
    }

    const maxDisposableByFloor = Math.max(0, availableAmount - floorAmount + 1);
    return Math.max(0, Math.min(maxByAvailable, maxDisposableByFloor));
  }

  getTargetDisposalLowerLimitFloorAmount(
    target,
    category,
    resource,
    availableAmount,
    deltaTime = this.currentTickDeltaTime || 0,
    accumulatedChanges = null
  ) {
    if (!this.isBooleanFlagSet('atmosphericMonitoring') || !target?.selectedDisposalResource) {
      return 0;
    }
    const selection = target.selectedDisposalResource;
    if (category !== selection.category || resource !== selection.resource) {
      return 0;
    }

    let floorAmount = 0;

    if (target.disableBelowPressure && this.shouldTargetShowPressureControl(target)) {
      floorAmount = Math.max(floorAmount, this.getTargetPressureFloorAmount(target));
    }

    if (target.disableBelowCoverage && this.shouldTargetShowCoverageControl(target)) {
      floorAmount = Math.max(
        floorAmount,
        this.getTargetCoverageFloorAmount(target, category, resource, availableAmount)
      );
    }

    if (target.disableBelowTemperature && this.isTargetSafeGhgSelection(target)) {
      floorAmount = Math.max(
        floorAmount,
        this.getTargetGreenhouseTemperatureFloorAmount(target, availableAmount)
      );
    }

    if (category === 'atmospheric' && this.shouldTargetShowPressureControl(target)) {
      floorAmount += this.getAtmosphericNeedForGas(resource, deltaTime, accumulatedChanges);
    }

    return floorAmount;
  }

  getAtmosphericNeedForGas(gas, deltaTime = this.currentTickDeltaTime || 0, accumulatedChanges = null) {
    return lifeManager.estimateAtmosphericConsumption(deltaTime, accumulatedChanges)[gas] || 0;
  }

  getTargetPressureFloorAmount(target) {
    const gravity = terraforming.celestialParameters.gravity;
    const radius = terraforming.celestialParameters.radius;
    const pressurePerUnitPa = calculateAtmosphericPressure(1, gravity, radius, terraforming.celestialParameters.surfaceArea);
    if (pressurePerUnitPa <= 0) {
      return 0;
    }
    return (target.disablePressureThreshold * 1000) / pressurePerUnitPa;
  }

  getTargetCoverageFloorAmount(target, category, resource, availableAmount = null) {
    if (category !== 'surface') {
      return 0;
    }
    const coverageKey = this.getTargetCoverageResourceKey(target);
    if (!coverageKey || resource !== coverageKey) {
      return 0;
    }
    const descriptor = this.getZonalDisposalDescriptor(category, resource);
    if (!descriptor) {
      return 0;
    }

    const zones = getZones();
    const zoneEntries = zones.map((zone) => {
      const zoneArea = terraforming.zonalCoverageCache?.[zone]?.zoneArea || 0;
      return {
        amount: descriptor.container[descriptor.key][zone] || 0,
        zoneArea,
        weight: getZonePercentage(zone),
      };
    });

    const currentTotal = zoneEntries.reduce((sum, entry) => sum + entry.amount, 0);
    const totalAmount = availableAmount === null ? currentTotal : Math.max(0, availableAmount);
    if (currentTotal <= 0 || totalAmount <= 0) {
      return 0;
    }

    const currentCoverage = this.calculateCoverageForTotalAmount(zoneEntries, totalAmount, coverageKey);
    if (currentCoverage <= target.disableCoverageThreshold) {
      return totalAmount;
    }

    let low = 0;
    let high = totalAmount;
    for (let i = 0; i < 24; i += 1) {
      const mid = (low + high) / 2;
      const coverage = this.calculateCoverageForTotalAmount(zoneEntries, mid, coverageKey);
      if (coverage >= target.disableCoverageThreshold) {
        high = mid;
      } else {
        low = mid;
      }
    }

    return high;
  }

  calculateCoverageForTotalAmount(zoneEntries, totalAmount, coverageKey) {
    if (totalAmount <= 0) {
      return 0;
    }
    const currentTotal = zoneEntries.reduce((sum, entry) => sum + entry.amount, 0);
    if (currentTotal <= 0) {
      return 0;
    }
    const scale = totalAmount / currentTotal;
    const totalWeight = zoneEntries.reduce((sum, entry) => sum + entry.weight, 0);
    const weightDivisor = totalWeight > 0 ? totalWeight : zoneEntries.length;
    let weightedCoverage = 0;

    zoneEntries.forEach((entry) => {
      const amount = entry.amount * scale;
      const coverage = estimateCoverage(amount, entry.zoneArea, undefined, coverageKey);
      const weight = totalWeight > 0 ? entry.weight : 1;
      weightedCoverage += coverage * (weight / weightDivisor);
    });

    return Math.max(0, Math.min(1, weightedCoverage));
  }

  getTargetGreenhouseTemperatureFloorAmount(target, availableAmount) {
    const currentAmount = Math.max(0, availableAmount);
    if (currentAmount <= 0) {
      return 0;
    }

    if (this.calculateTemperatureForGreenhouseAmount(currentAmount) <= target.disableTemperatureThreshold) {
      return currentAmount;
    }

    let low = 0;
    let high = currentAmount;
    for (let i = 0; i < 12; i += 1) {
      const mid = (low + high) / 2;
      const temp = this.calculateTemperatureForGreenhouseAmount(mid);
      if (temp >= target.disableTemperatureThreshold) {
        high = mid;
      } else {
        low = mid;
      }
    }
    return high;
  }

  shouldAutomationDisable(accumulatedChanges = null) {
    return this.getRunnableTargets(accumulatedChanges).length === 0;
  }

  canStart() {
    if (!Project.prototype.canStart.call(this)) {
      return false;
    }
    if (this.isBlockedByPulsarStorm()) {
      return false;
    }
    if (this.getActiveShipCount() === 0) {
      return false;
    }

    const activeTargets = this.getRunnableTargets();
    if (!activeTargets.length) {
      return false;
    }

    if (this.isContinuous()) {
      return true;
    }

    const totalSpaceshipCost = this.calculateSpaceshipTotalCost();
    for (const category in totalSpaceshipCost) {
      for (const resource in totalSpaceshipCost[category]) {
        if (this.ignoreCostForResource && this.ignoreCostForResource(category, resource)) {
          continue;
        }
        if (resources[category][resource].value < totalSpaceshipCost[category][resource]) {
          return false;
        }
      }
    }

    return true;
  }

  deductResources(resources) {
    Project.prototype.deductResources.call(this, resources);
    let shortfall = false;
    let costShortfall = false;
    let disposalShortfall = false;
    if (this.isContinuous()) {
      this.shortfallLastTick = shortfall;
      this.costShortfallLastTick = false;
      this.disposalShortfallLastTick = false;
      return;
    }

    if (this.attributes.spaceMining || this.attributes.spaceExport) {
      const totalSpaceshipCost = this.calculateSpaceshipTotalCost();
      for (const category in totalSpaceshipCost) {
        for (const resource in totalSpaceshipCost[category]) {
          if (this.ignoreCostForResource && this.ignoreCostForResource(category, resource)) {
            continue;
          }
          const required = totalSpaceshipCost[category][resource];
          const available = resources[category][resource].value;
          const spend = Math.min(required, available);
          if (spend < required) {
            shortfall = shortfall || required > 0;
            costShortfall = costShortfall || required > 0;
          }
          resources[category][resource].decrease(spend);
        }
      }
    }

    if (!this.attributes.spaceExport) {
      this.shortfallLastTick = shortfall;
      this.costShortfallLastTick = costShortfall;
      this.disposalShortfallLastTick = disposalShortfall;
      return;
    }

    const disposalEntries = this.getDiscreteDisposalEntries();
    let totalDisposed = 0;

    for (let i = 0; i < disposalEntries.length; i += 1) {
      const entry = disposalEntries[i];
      const available = this.getSelectionAvailableAmount(entry);
      const actualAmount = this.getClampedDisposalAmountForEntry(entry, available);
      if (actualAmount < entry.requestedAmount) {
        shortfall = shortfall || entry.requestedAmount > 0;
        disposalShortfall = disposalShortfall || entry.requestedAmount > 0;
      }
      totalDisposed += this.disposeSelectionAmount(entry, actualAmount);
    }

    if (totalDisposed > 0) {
      if (this.attributes.fundingGainAmount > 0) {
        this.pendingGain = {
          colony: {
            funding: this.calculateExportFundingGain(totalDisposed)
          }
        };
      } else {
        this.pendingGain = null;
      }
      terraforming.refreshDynamicWorldGeometry(currentPlanetParameters);
      reconcileLandResourceValue();
    } else {
      this.pendingGain = null;
    }

    this.shortfallLastTick = shortfall;
    this.costShortfallLastTick = costShortfall;
    this.disposalShortfallLastTick = disposalShortfall;
  }

  applyContinuousPlanRates(plan, applyRates = true) {
    if (!applyRates || !plan.context || plan.context.deltaTime <= 0) {
      return;
    }
    const rateFactor = 1000 / plan.context.deltaTime;

    for (const category in plan.cost) {
      for (const resource in plan.cost[category]) {
        const amount = plan.cost[category][resource];
        if (amount <= 0) {
          continue;
        }
        resources[category][resource].modifyRate(-amount * rateFactor, plan.costRateLabel, 'project');
      }
    }

    for (let i = 0; i < plan.disposalEntries.length; i += 1) {
      const entry = plan.disposalEntries[i];
      if (this.isPlanetaryMassSelection(entry)) {
        modifyPlanetaryMassRate(-(entry.appliedAmount || 0) * rateFactor, plan.exportRateLabel);
        continue;
      }
      resources[entry.category][entry.resource].modifyRate(
        -(entry.appliedAmount || 0) * rateFactor,
        plan.exportRateLabel,
        'project'
      );
    }

    for (const category in plan.resourceGain) {
      for (const resource in plan.resourceGain[category]) {
        const amount = plan.resourceGain[category][resource];
        if (amount <= 0) {
          continue;
        }
        if (isSpecialProjectResource(category, resource)) {
          continue;
        }
        resources[category][resource].modifyRate(amount * rateFactor, plan.gainRateLabel, 'project');
      }
    }

    if (plan.fundingGain > 0) {
      resources.colony.funding.modifyRate(plan.fundingGain * rateFactor, plan.exportRateLabel, 'project');
    }
  }

  applyContinuousPlan(plan, accumulatedChanges = null) {
    const demand = this.getDisposalConstrainedContinuousDemand(plan.context?.deltaTime || 0, 1, accumulatedChanges);
    const demandSeconds = (plan.context?.deltaTime || 0) / 1000;
    this.lastDisposalEnergyDemand = demandSeconds > 0
      ? (demand.cost.colony?.energy || 0) / demandSeconds
      : 0;
    this.lastActiveDisposalTargetIds = plan.disposalEntries
      .filter(entry => (entry.appliedAmount || 0) > 0)
      .map(entry => entry.targetId);

    if (!plan.context || !plan.hasContinuousWork) {
      return;
    }

    for (const category in plan.cost) {
      for (const resource in plan.cost[category]) {
        const amount = plan.cost[category][resource];
        if (amount <= 0) {
          continue;
        }
        if (accumulatedChanges) {
          if (!accumulatedChanges[category]) {
            accumulatedChanges[category] = {};
          }
          if (accumulatedChanges[category][resource] === undefined) {
            accumulatedChanges[category][resource] = 0;
          }
          accumulatedChanges[category][resource] -= amount;
        } else {
          resources[category][resource].decrease(amount);
        }
      }
    }

    let planetaryMassDisposed = 0;
    for (let i = 0; i < plan.disposalEntries.length; i += 1) {
      const entry = plan.disposalEntries[i];
      const amount = entry.appliedAmount || 0;
      if (amount <= 0) {
        continue;
      }
      if (this.isPlanetaryMassSelection(entry)) {
        planetaryMassDisposed += this.disposeSelectionAmount(entry, amount);
        continue;
      }
      if (accumulatedChanges) {
        if (!accumulatedChanges[entry.category]) {
          accumulatedChanges[entry.category] = {};
        }
        if (accumulatedChanges[entry.category][entry.resource] === undefined) {
          accumulatedChanges[entry.category][entry.resource] = 0;
        }
        accumulatedChanges[entry.category][entry.resource] -= amount;
      } else {
        resources[entry.category][entry.resource].decrease(amount);
        if (entry.category === 'surface') {
          terraforming.distributeSurfaceChangesToZones({ [entry.resource]: -amount });
        }
      }
    }

    if (plan.gainFraction > 0) {
      this.applyingContinuousPlanGain = true;
      try {
        this.applySpaceshipResourceGain(
          plan.gainBase,
          plan.gainFraction,
          accumulatedChanges,
          plan.context.productivity
        );
      } finally {
        this.applyingContinuousPlanGain = false;
      }
    }

    if (plan.fundingGain > 0) {
      if (accumulatedChanges) {
        if (!accumulatedChanges.colony) {
          accumulatedChanges.colony = {};
        }
        if (accumulatedChanges.colony.funding === undefined) {
          accumulatedChanges.colony.funding = 0;
        }
        accumulatedChanges.colony.funding += plan.fundingGain;
      } else {
        resources.colony.funding.increase(plan.fundingGain);
      }
    }

    if (planetaryMassDisposed > 0) {
      terraforming.refreshDynamicWorldGeometry(currentPlanetParameters);
      reconcileLandResourceValue();
    }
  }

  updateUI() {
    super.updateUI();
    const elements = projectElements[this.name];
    if (!elements) {
      return;
    }

    this.syncProjectAutoStartState();

    if (elements.autoStartCheckboxContainer) {
      if (elements.autoStartCheckboxContainer.style.display !== 'none') {
        elements.autoStartCheckboxContainer.style.display = 'none';
      }
    }
    if (elements.waitCapacityCheckboxContainer) {
      if (elements.waitCapacityCheckboxContainer.style.display !== 'none') {
        elements.waitCapacityCheckboxContainer.style.display = 'none';
      }
    }
    if (elements.temperatureControl) {
      if (elements.temperatureControl.style.display !== 'none') {
        elements.temperatureControl.style.display = 'none';
      }
    }
    if (elements.pressureControl) {
      if (elements.pressureControl.style.display !== 'none') {
        elements.pressureControl.style.display = 'none';
      }
    }
    if (elements.coverageControl) {
      if (elements.coverageControl.style.display !== 'none') {
        elements.coverageControl.style.display = 'none';
      }
    }

    if (elements.massDriverInfoSection && elements.massDriverInfoElement) {
      if (this.isBooleanFlagSet('massDriverEnabled')) {
        if (elements.massDriverTitleElement) {
          if (elements.massDriverTitleElement.style.display !== '') {
            elements.massDriverTitleElement.style.display = '';
          }
        }
        const structure = this.getMassDriverStructure();
        if (elements.massDriverActiveElement) {
          const activeText = formatBuildingCount(structure.active);
          if (elements.massDriverActiveElement.textContent !== activeText) {
            elements.massDriverActiveElement.textContent = activeText;
          }
        }
        if (elements.massDriverBuiltElement) {
          const builtText = formatBuildingCount(structure.count);
          if (elements.massDriverBuiltElement.textContent !== builtText) {
            elements.massDriverBuiltElement.textContent = builtText;
          }
        }
        const autoActiveLocked = structure.enforceAutoActiveLock
          ? structure.enforceAutoActiveLock()
          : (structure.isAutoActiveLocked && structure.isAutoActiveLocked());
        if (elements.massDriverMaxAutoActiveCheckbox) {
          if (elements.massDriverMaxAutoActiveCheckbox.checked !== structure.autoActiveEnabled) {
            elements.massDriverMaxAutoActiveCheckbox.checked = structure.autoActiveEnabled;
          }
          if (elements.massDriverMaxAutoActiveCheckbox.disabled !== autoActiveLocked) {
            elements.massDriverMaxAutoActiveCheckbox.disabled = autoActiveLocked;
          }
        }
        if (elements.massDriverAutoActiveContainer) {
          if (elements.massDriverAutoActiveContainer.classList.contains('automation-locked') !== autoActiveLocked) {
            elements.massDriverAutoActiveContainer.classList.toggle('automation-locked', autoActiveLocked);
          }
        }
        if (elements.massDriverInfoElement.style.display !== '') {
          elements.massDriverInfoElement.style.display = '';
        }
        if (elements.massDriverInfoNoteElement.style.display !== '') {
          elements.massDriverInfoNoteElement.style.display = '';
        }
        this.updateMassDriverButtonLabels();
      } else {
        if (elements.massDriverTitleElement) {
          if (elements.massDriverTitleElement.style.display !== 'none') {
            elements.massDriverTitleElement.style.display = 'none';
          }
        }
        if (elements.massDriverInfoElement.style.display !== 'none') {
          elements.massDriverInfoElement.style.display = 'none';
        }
        if (elements.massDriverInfoNoteElement.style.display !== 'none') {
          elements.massDriverInfoNoteElement.style.display = 'none';
        }
      }
    }

    const displayTargets = this.getDisposalTargetsForDisplay();

    if (elements.disposalPerShipElement) {
      const disposalPerShipText = this.getSpaceDisposalText(
        'ui.projects.spaceDisposal.maxExportPerShip',
        `Max Export/Ship: ${formatNumber(this.getShipCapacity(), true)}`,
        { value: formatNumber(this.getShipCapacity(), true) }
      );
      if (elements.disposalPerShipElement.textContent !== disposalPerShipText) {
        elements.disposalPerShipElement.textContent = disposalPerShipText;
      }
    }

    if (elements.totalDisposalElement) {
      const totalDisposal = this.calculateSpaceshipTotalDisposal();
      let total = 0;
      for (const category in totalDisposal) {
        for (const resource in totalDisposal[category]) {
          total += totalDisposal[category][resource];
        }
      }
      let totalDisposalText;
      if (this.isContinuous()) {
        total *= 1000 / this.getEffectiveDuration();
        totalDisposalText = this.getSpaceDisposalText(
          'ui.projects.spaceDisposal.totalExportPerSecond',
          `Total Export: ${formatNumber(total, true)}/s`,
          { value: formatNumber(total, true) }
        );
      } else {
        totalDisposalText = this.getSpaceDisposalText(
          'ui.projects.spaceDisposal.totalExport',
          `Total Export: ${formatNumber(total, true)}`,
          { value: formatNumber(total, true) }
        );
      }
      if (elements.totalDisposalElement.textContent !== totalDisposalText) {
        elements.totalDisposalElement.textContent = totalDisposalText;
      }
      const totalDisposalColor = this.disposalShortfallLastTick === true ? 'red' : '';
      if (elements.totalDisposalElement.style.color !== totalDisposalColor) {
        elements.totalDisposalElement.style.color = totalDisposalColor;
      }
    }

    if (elements.temperatureReductionElement) {
      const reduction = this.calculateTemperatureReduction();
      if (reduction > 0) {
        const suffix = this.isContinuous() ? `${getTemperatureUnit()}/s` : getTemperatureUnit();
        const temperatureReductionText = this.getSpaceDisposalText(
          'ui.projects.spaceDisposal.temperatureReduction',
          `Temperature Reduction: ${formatNumber(toDisplayTemperatureDelta(reduction), false, 2)}${suffix}`,
          { value: `${formatNumber(toDisplayTemperatureDelta(reduction), false, 2)}${suffix}` }
        );
        if (elements.temperatureReductionElement.textContent !== temperatureReductionText) {
          elements.temperatureReductionElement.textContent = temperatureReductionText;
        }
        if (elements.temperatureReductionElement.style.display !== 'block') {
          elements.temperatureReductionElement.style.display = 'block';
        }
      } else {
        if (elements.temperatureReductionElement.style.display !== 'none') {
          elements.temperatureReductionElement.style.display = 'none';
        }
      }
    }

    if (elements.disposalBuilderCount) {
      const builderCountText = `${this.disposalTargets.length}/${this.maxDisposalTargets}`;
      if (elements.disposalBuilderCount.textContent !== builderCountText) {
        elements.disposalBuilderCount.textContent = builderCountText;
      }
    }
    if (elements.disposalAddTargetButton) {
      const addTargetDisabled = this.disposalTargets.length >= this.maxDisposalTargets;
      if (elements.disposalAddTargetButton.disabled !== addTargetDisabled) {
        elements.disposalAddTargetButton.disabled = addTargetDisabled;
      }
    }
    const temperatureUnit = getTemperatureUnit();
    if (
      elements.disposalLiquidHydrogenTemperatureUnit !== temperatureUnit
      || elements.disposalRenderedGroupData !== this.getDisposalGroupData()
    ) {
      elements.disposalLiquidHydrogenTemperatureUnit = temperatureUnit;
      this.refreshDisposalTargetSelects();
    }

    for (let i = 0; i < this.disposalTargets.length; i += 1) {
      const target = this.disposalTargets[i];
      const row = elements.disposalTargetRows?.[target.id];
      if (!row) {
        continue;
      }
      const share = this.getTargetShare(target.id, displayTargets);
      const transportCount = this.getTargetTransportCount(target, this.getActiveShipCount(), displayTargets);
      const shareText = share > 0 ? `${formatNumber(transportCount, true)} ships eq` : '';
      if (row.share.textContent !== shareText) {
        row.share.textContent = shareText;
      }

      const autoStart = target.autoStart === true;
      if (row.autoToggle.checkbox.checked !== autoStart) {
        row.autoToggle.checkbox.checked = autoStart;
      }

      const disableBelowTemperature = target.disableBelowTemperature === true;
      if (row.temperatureControl.checkbox.checked !== disableBelowTemperature) {
        row.temperatureControl.checkbox.checked = disableBelowTemperature;
      }
      if (document.activeElement !== row.temperatureControl.input) {
        const temperatureValue = formatNumber(toDisplayTemperature(target.disableTemperatureThreshold), true, 2);
        if (row.temperatureControl.input.value !== temperatureValue) {
          row.temperatureControl.input.value = temperatureValue;
        }
      }
      const temperatureUnitText = getTemperatureUnit();
      if (row.temperatureControl.unit.textContent !== temperatureUnitText) {
        row.temperatureControl.unit.textContent = temperatureUnitText;
      }
      const temperatureDisplay = this.isTargetSafeGhgSelection(target) && this.isBooleanFlagSet('atmosphericMonitoring') ? 'flex' : 'none';
      if (row.temperatureControl.container.style.display !== temperatureDisplay) {
        row.temperatureControl.container.style.display = temperatureDisplay;
      }

      const disableBelowPressure = target.disableBelowPressure === true;
      if (row.pressureControl.checkbox.checked !== disableBelowPressure) {
        row.pressureControl.checkbox.checked = disableBelowPressure;
      }
      if (document.activeElement !== row.pressureControl.input) {
        const pressureValue = formatNumber(target.disablePressureThreshold * 1000, true, 2);
        if (row.pressureControl.input.value !== pressureValue) {
          row.pressureControl.input.value = pressureValue;
        }
      }
      const pressureUnitText = this.getSpaceDisposalText('ui.projects.spaceDisposal.pa', 'Pa');
      if (row.pressureControl.unit.textContent !== pressureUnitText) {
        row.pressureControl.unit.textContent = pressureUnitText;
      }
      const pressureDisplay = this.shouldTargetShowPressureControl(target) && this.isBooleanFlagSet('atmosphericMonitoring') ? 'flex' : 'none';
      if (row.pressureControl.container.style.display !== pressureDisplay) {
        row.pressureControl.container.style.display = pressureDisplay;
      }

      const disableBelowCoverage = target.disableBelowCoverage === true;
      if (row.coverageControl.checkbox.checked !== disableBelowCoverage) {
        row.coverageControl.checkbox.checked = disableBelowCoverage;
      }
      if (document.activeElement !== row.coverageControl.input) {
        const coverageValue = formatNumber(target.disableCoverageThreshold * 100, true, 2);
        if (row.coverageControl.input.value !== coverageValue) {
          row.coverageControl.input.value = coverageValue;
        }
      }
      const coverageUnitText = this.getSpaceDisposalText('ui.projects.spaceDisposal.percent', '%');
      if (row.coverageControl.unit.textContent !== coverageUnitText) {
        row.coverageControl.unit.textContent = coverageUnitText;
      }
      const coverageDisplay = this.shouldTargetShowCoverageControl(target) && this.isBooleanFlagSet('atmosphericMonitoring') ? 'flex' : 'none';
      if (row.coverageControl.container.style.display !== coverageDisplay) {
        row.coverageControl.container.style.display = coverageDisplay;
      }

      const statusText = this.getTargetStatusText(target, displayTargets);
      if (row.status.textContent !== statusText) {
        row.status.textContent = statusText;
      }
      const statusState = statusText.toLowerCase();
      if (row.status.dataset.state !== statusState) {
        row.status.dataset.state = statusState;
      }
    }
  }

  calculateTemperatureReduction() {
    const totalDisposal = this.calculateSpaceshipTotalDisposal();
    let removed = totalDisposal.atmospheric?.greenhouseGas || 0;
    if (this.isContinuous() && removed > 0) {
      removed *= 1000 / this.getEffectiveDuration();
    }
    if (removed <= 0 || !resources.atmospheric.greenhouseGas) {
      return 0;
    }

    const ghg = resources.atmospheric.greenhouseGas;
    const originalAmount = ghg.value;
    const removal = Math.min(removed, originalAmount);
    const originalTemp = terraforming.temperature.trendValue ?? 0;

    const snapshot = terraforming.saveTemperatureState instanceof Function
      ? terraforming.saveTemperatureState()
      : null;
    let newTemp = originalTemp;

    try {
      ghg.value = originalAmount - removal;
      terraforming.updateSurfaceTemperature(0);
      newTemp = terraforming.temperature?.trendValue ?? newTemp;
    } finally {
      ghg.value = originalAmount;
      if (snapshot && terraforming.restoreTemperatureState instanceof Function) {
        terraforming.restoreTemperatureState(snapshot);
      } else {
        terraforming.updateSurfaceTemperature(0);
      }
    }

    return originalTemp - newTemp;
  }

  saveAutomationSettings() {
    const settings = super.saveAutomationSettings();
    delete settings.selectedDisposalResource;
    delete settings.waitForCapacity;
    delete settings.disableBelowTemperature;
    delete settings.disableTemperatureThreshold;
    delete settings.disableBelowPressure;
    delete settings.disablePressureThreshold;
    delete settings.disableBelowCoverage;
    delete settings.disableCoverageThreshold;
    delete settings.disposalLimitSettings;
    settings.disposalTargets = this.cloneDisposalTargets();
    return settings;
  }

  loadAutomationSettings(settings = {}) {
    super.loadAutomationSettings(settings);
    if (Array.isArray(settings.disposalTargets) && settings.disposalTargets.length) {
      this.disposalTargets = settings.disposalTargets.map(target => this.createDisposalTarget(target));
    } else {
      this.disposalTargets = [this.createLegacyTarget()];
    }
    this.sanitizeDisposalTargets();
    this.clearContinuousExecutionPlanCache();
    this.rebuildDisposalTargetListIfRendered();
  }

  saveState() {
    return {
      ...super.saveState(),
      disposalTargets: this.cloneDisposalTargets(),
      nextDisposalTargetId: this.nextDisposalTargetId,
      lastDisposalEnergyDemand: this.lastDisposalEnergyDemand,
    };
  }

  loadState(state) {
    super.loadState(state);
    this.lastDisposalEnergyDemand = Math.max(0, state.lastDisposalEnergyDemand || 0);
    if (Array.isArray(state.disposalTargets) && state.disposalTargets.length) {
      this.nextDisposalTargetId = state.nextDisposalTargetId || 1;
      this.disposalTargets = state.disposalTargets.map(target => this.createDisposalTarget(target));
    } else {
      this.disposalTargets = [this.createLegacyTarget()];
    }
    this.sanitizeDisposalTargets();
    this.clearContinuousExecutionPlanCache();
    this.rebuildDisposalTargetListIfRendered();
  }

  saveTravelState() {
    return {
      ...super.saveTravelState(),
      disposalTargets: this.cloneDisposalTargets(),
      nextDisposalTargetId: this.nextDisposalTargetId,
    };
  }

  loadTravelState(state = {}) {
    super.loadTravelState(state);
    if (Array.isArray(state.disposalTargets) && state.disposalTargets.length) {
      this.nextDisposalTargetId = state.nextDisposalTargetId || 1;
      this.disposalTargets = state.disposalTargets.map(target => this.createDisposalTarget(target));
    } else {
      this.disposalTargets = [this.createLegacyTarget()];
    }
    this.sanitizeDisposalTargets();
    this.clearContinuousExecutionPlanCache();
    this.rebuildDisposalTargetListIfRendered();
  }
}

try {
  window.SpaceDisposalProject = SpaceDisposalProject;
} catch (err) {
  // window is not available
}

try {
  module.exports = SpaceDisposalProject;
} catch (err) {
  // module is not available
}

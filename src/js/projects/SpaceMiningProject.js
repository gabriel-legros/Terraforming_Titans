const ATMOSPHERIC_MONITORING_TOLERANCE = 0.00001;

function getSpaceMiningText(path, fallback, vars) {
  try {
    return t(path, vars, fallback);
  } catch (error) {
    return fallback;
  }
}

function normalizeWaterImportTarget(target) {
  if (target === 'colony' || target === 'colonyOnly' || target === 'colonyAndSpaceStorage' || target === 'spaceStorage') {
    return target;
  }
  return 'surface';
}

function normalizeMaterialImportTarget(target) {
  if (target === 'planetaryMass'
    || target === 'spaceStorage'
    || target === 'colonyAndSpaceStorage'
    || target === 'colonyAndPlanetaryMass') {
    return target;
  }
  return 'colony';
}

function normalizeGasImportTarget(target, gas) {
  if (target === 'spaceStorage') {
    return 'spaceStorage';
  }
  if (gas === 'hydrogen' && (target === 'colony' || target === 'colonyOnly' || target === 'colonyAndSpaceStorage')) {
    return target;
  }
  return 'atmospheric';
}

function ensureSelectOption(select, value, labelText) {
  if (!select) {
    return null;
  }
  let option = select.querySelector(`option[value="${value}"]`);
  if (!option) {
    option = document.createElement('option');
    option.value = value;
    option.textContent = labelText;
    select.appendChild(option);
  }
  return option;
}

function removeSelectOption(select, value) {
  if (!select) {
    return;
  }
  const option = select.querySelector(`option[value="${value}"]`);
  if (option) {
    option.remove();
  }
}

function normalizeCoveragePercentInput(value) {
  const parsed = parseFlexibleNumber(value);
  const clamped = Number.isFinite(parsed) ? Math.max(0, Math.min(parsed, 100)) : 0;
  return Math.round(clamped * 1000000) / 1000000;
}

function formatCoverageThresholdPercent(threshold) {
  return String(normalizeCoveragePercentInput(threshold * 100));
}

class SpaceMiningProject extends SpaceshipProject {
  constructor(config, name) {
    super(config, name);
    this.spaceshipReplicationEnabled = true;
    this.disableAbovePressure = false;
    this.disablePressureThreshold = 0;
    this.disableAboveOxygenPressure = false;
    this.disableOxygenPressureThreshold = 0;
    this.disableAboveWaterCoverage = false;
    this.waterCoverageThreshold = 0.2;
    this.waterCoverageDisableMode = 'coverage';
    this.includeIceInWaterCoverage = false;
    this.includeVaporInWaterCoverage = false;
    this.disableAboveCo2Coverage = false;
    this.co2CoverageThreshold = 0.2;
    this.co2CoverageDisableMode = 'coverage';
    this.disableIfDiskworldHydrogenFillCovered = false;
    this.hasOxygenPressureControl = false;
    this.pressureUnit = 'Pa';
    this.oxygenPressureUnit = 'Pa';
    this.waterImportTarget = 'surface';
    this.materialImportTarget = 'colony';
    this.gasImportTarget = 'atmospheric';
    this.aerobrakingEnabled = false;
    const maxPressure = config.attributes?.maxPressure;
    if (Number.isFinite(maxPressure)) {
      this.disablePressureThreshold = maxPressure;
    }
    const maxOxygenPressure = config.attributes?.maxOxygenPressure;
    if (Number.isFinite(maxOxygenPressure)) {
      this.disableOxygenPressureThreshold = maxOxygenPressure;
      this.hasOxygenPressureControl = true;
    }
    const maxWaterCoverage = config.attributes?.maxWaterCoverage;
    if (Number.isFinite(maxWaterCoverage)) {
      this.waterCoverageThreshold = maxWaterCoverage;
      this.disableAboveWaterCoverage = true;
    }
  }

  getMaxAssignableShips() {
    return warpGateNetworkManager.getCapForProject(this);
  }

  getAerobrakingResourceKey() {
    if (this.attributes.dynamicWaterImport) {
      return 'liquidWater';
    }
    const gas = this.getTargetAtmosphericResource();
    return gas === 'carbonDioxide' || gas === 'inertGas' || gas === 'hydrogen'
      ? gas
      : null;
  }

  isAerobrakingTargetSelected() {
    if (this.attributes.dynamicWaterImport) {
      return this.waterImportTarget === 'surface';
    }
    return this.getAerobrakingResourceKey() && this.gasImportTarget === 'atmospheric';
  }

  isAerobrakingActive() {
    return gameSettings.aerobraking
      && this.aerobrakingEnabled
      && this.isAerobrakingTargetSelected()
      && terraforming.hasAerobrakingAtmosphere();
  }

  getAerobrakingSpaceAccessBypassFraction() {
    return this.isAerobrakingActive() ? 1 : 0;
  }

  getSpaceAccessCapacityBypassFraction() {
    if ((this.attributes.dynamicWaterImport && this.waterImportTarget === 'spaceStorage')
      || (this.getPlanetaryMassImportResource() && this.materialImportTarget === 'spaceStorage')
      || this.isGasStorageImportSelected()) {
      return 1;
    }
    return super.getSpaceAccessCapacityBypassFraction();
  }

  createAerobrakingCheckbox() {
    if (!this.getAerobrakingResourceKey()) {
      return null;
    }
    const container = document.createElement('div');
    container.classList.add('checkbox-container', 'aerobraking-container');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = `${this.name}-aerobraking`;
    checkbox.checked = this.aerobrakingEnabled;
    const label = document.createElement('label');
    label.htmlFor = checkbox.id;
    label.textContent = getSpaceMiningText('ui.projects.spaceship.aerobraking', 'Aerobraking');
    const info = document.createElement('span');
    info.classList.add('info-tooltip-icon');
    info.innerHTML = '&#9432;';
    attachDynamicInfoTooltip(
      info,
      getSpaceMiningText(
        'ui.projects.spaceship.aerobrakingTooltip',
        'Bypasses Space Access Capacity when the destination is the surface or atmosphere and atmospheric column mass is at least 100 kg/m\u00B2. Converts arrival energy into planetary heat.',
        { minimum: TERRAFORMING_AEROBRAKING_PARAMETERS.minimumAtmosphericColumnMassKgM2 }
      )
    );
    const warning = document.createElement('span');
    warning.classList.add('info-tooltip-icon', 'aerobraking-warning');
    warning.innerHTML = '&#9888;&#xFE0E;';
    warning.hidden = true;
    const warningTooltip = attachDynamicInfoTooltip(warning, '');
    warningTooltip._prepareTooltipContent = () => {
      const columnMass = terraforming.calculateAtmosphericComposition().totalMass / terraforming.celestialParameters.surfaceArea;
      const text = getSpaceMiningText('ui.projects.spaceship.aerobrakingThinAtmosphere', '', {
        current: formatNumber(columnMass, false, 2),
        minimum: formatNumber(TERRAFORMING_AEROBRAKING_PARAMETERS.minimumAtmosphericColumnMassKgM2, false, 0)
      });
      if (warningTooltip.textContent !== text) setTooltipText(warningTooltip, text);
    };
    checkbox.addEventListener('change', () => {
      this.aerobrakingEnabled = checkbox.checked;
      for (const projectName in projectManager.projects) {
        updateProjectUI(projectName);
      }
    });
    container.append(checkbox, label, info, warning);
    projectElements[this.name] = {
      ...projectElements[this.name],
      aerobrakingContainer: container,
      aerobrakingCheckbox: checkbox,
      aerobrakingWarning: warning,
      aerobrakingWarningTooltip: warningTooltip
    };
    return container;
  }

  applyLegacyWaterCoverageMode(mode) {
    if (mode === 'target') {
      this.includeIceInWaterCoverage = true;
      this.waterCoverageThreshold = Math.max(0, Math.min(terraforming.waterTarget, 1));
    }
  }

  assignSpaceships(count) {
    const maxShips = this.getMaxAssignableShips();
    const maxDelta = maxShips - this.assignedSpaceships;
    const adjusted = count > 0
      ? Math.min(count, maxDelta)
      : Math.max(count, -this.assignedSpaceships);
    super.assignSpaceships(adjusted);
  }

  shouldPenalizeMetalProduction() {
    const gainMetal = this.attributes.resourceGainPerShip?.colony?.metal;
    const cost = this.calculateSpaceshipCost();
    const metalCost = cost.colony?.metal || 0;
    return !!gainMetal && metalCost > 0;
  }

  ignoreCostForResource(category, resource) {
    return category === 'colony'
      && resource === 'metal'
      && this.shouldPenalizeMetalProduction()
      && !this.isPlanetaryMassImportSelected();
  }

  applyMetalCostPenalty(gain, metalCostOverride) {
    if (!this.shouldPenalizeMetalProduction() || this.isPlanetaryMassImportSelected()) return;
    let deduction = metalCostOverride;
    if (deduction === undefined) {
      const cost = this.calculateSpaceshipCost();
      deduction = cost.colony?.metal || 0;
    }
    if (gain.colony && typeof gain.colony.metal === 'number') {
      gain.colony.metal = Math.max(0, gain.colony.metal - deduction);
    }
  }

  getGasAbbreviation(gas) {
    const map = { carbonDioxide: 'CO2', inertGas: 'N2', oxygen: 'O2' };
    return map[gas] || gas;
  }

  isSpaceshipReplicationUnlocked() {
    return globalEffects.isBooleanFlagSet('selfReplicatingShips');
  }

  createSpaceshipReplicationControl() {
    const control = document.createElement('div');
    control.classList.add('checkbox-container', 'spaceship-replication-control');
    control.id = `${this.name}-spaceship-replication-control`;
    control.style.display = this.isSpaceshipReplicationUnlocked() ? 'flex' : 'none';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = `${this.name}-spaceship-replication-checkbox`;
    checkbox.classList.add('spaceship-replication-checkbox');
    checkbox.checked = this.spaceshipReplicationEnabled !== false;
    checkbox.addEventListener('change', () => {
      this.spaceshipReplicationEnabled = checkbox.checked;
    });
    control.appendChild(checkbox);

    const label = document.createElement('label');
    label.htmlFor = checkbox.id;
    label.textContent = getSpaceMiningText(
      'ui.projects.spaceMining.spaceshipReplication',
      'Spaceship replication'
    );

    const tooltip = document.createElement('span');
    tooltip.className = 'info-tooltip-icon';
    tooltip.innerHTML = '&#9432;';
    attachDynamicInfoTooltip(
      tooltip,
      getSpaceMiningText(
        'ui.projects.spaceMining.spaceshipReplicationTooltip',
        'Spaceships replicate using unused metal asteroid mining cap at a rate of 0.1%/s.'
      )
    );
    label.appendChild(tooltip);
    control.appendChild(label);

    projectElements[this.name] = {
      ...projectElements[this.name],
      spaceshipReplicationControl: control,
      spaceshipReplicationCheckbox: checkbox,
    };

    return control;
  }

  createGasPressureControl(gas, checkedProp, thresholdProp, key) {
    if (!gas) {
      return null;
    }
    const control = document.createElement('div');
    control.classList.add('checkbox-container', `${key}-control`);
    control.id = `${this.name}-${key}-control`;
    control.style.display = this.isBooleanFlagSet('atmosphericMonitoring') ? 'flex' : 'none';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = `${this.name}-${key}-checkbox`;
    checkbox.classList.add(`${key}-checkbox`);
    checkbox.checked = this[checkedProp];
    checkbox.addEventListener('change', () => {
      this[checkedProp] = checkbox.checked;
    });
    control.appendChild(checkbox);

    const label = document.createElement('label');
    const gasLabel = this.getGasAbbreviation(gas);
    label.textContent = getSpaceMiningText(
      'ui.projects.spaceMining.disableIfGasPressureAbove',
      `Disable if ${gasLabel} pressure above: `,
      { gas: gasLabel }
    );
    label.htmlFor = checkbox.id;
    control.appendChild(label);

    const input = document.createElement('input');
    input.type = 'text';
    input.inputMode = 'decimal';
    input.classList.add(`${key}-input`);
    input.value = formatNumber(this[thresholdProp] * 1000, true, 2);
    wireStringNumberInput(input, {
      parseValue: (value) => {
        const parsed = parseFlexibleNumber(value);
        return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
      },
      formatValue: (value) => formatNumber(Math.max(0, value), true, 2),
      onValue: (value) => {
        this[thresholdProp] = Math.max(0, value) / 1000;
      },
      datasetKey: `${key}PressurePa`,
    });
    control.appendChild(input);

    const unitLabel = document.createElement('span');
    unitLabel.classList.add(`${key}-unit`);
    unitLabel.textContent = getSpaceMiningText('ui.projects.spaceMining.pa', 'Pa');
    control.appendChild(unitLabel);

    projectElements[this.name] = {
      ...projectElements[this.name],
      [`${key}Control`]: control,
      [`${key}Checkbox`]: checkbox,
      [`${key}Input`]: input,
      [`${key}UnitLabel`]: unitLabel,
    };

    return control;
  }

  createPressureControl() {
    const gas = this.getTargetAtmosphericResource();
    return this.createGasPressureControl(gas, 'disableAbovePressure', 'disablePressureThreshold', 'pressure');
  }

  createWaterCoverageControl() {
    const control = document.createElement('div');
    control.classList.add('checkbox-container', 'water-coverage-control');
    control.id = `${this.name}-water-coverage-control`;
    control.style.display = this.isBooleanFlagSet('atmosphericMonitoring') ? 'flex' : 'none';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = `${this.name}-water-coverage-checkbox`;
    checkbox.classList.add('water-coverage-checkbox');
    checkbox.checked = this.disableAboveWaterCoverage;
    checkbox.addEventListener('change', () => {
      this.disableAboveWaterCoverage = checkbox.checked;
    });
    control.appendChild(checkbox);

    const label = document.createElement('label');
    label.textContent = getSpaceMiningText('ui.projects.spaceMining.disableIf', 'Disable if ');
    label.htmlFor = checkbox.id;
    control.appendChild(label);

    const coverageLabel = document.createElement('span');
    coverageLabel.textContent = getSpaceMiningText('ui.projects.spaceMining.waterCoverageAbove', 'water coverage above');
    control.appendChild(coverageLabel);

    const input = document.createElement('input');
    input.type = 'text';
    input.inputMode = 'decimal';
    input.classList.add('water-coverage-input');
    input.value = formatCoverageThresholdPercent(this.waterCoverageThreshold);
    wireStringNumberInput(input, {
      parseValue: normalizeCoveragePercentInput,
      formatValue: (value) => String(value),
      onValue: (value) => {
        this.waterCoverageThreshold = value / 100;
      },
      datasetKey: 'waterCoveragePercent',
    });
    control.appendChild(input);

    const percent = document.createElement('span');
    percent.classList.add('water-coverage-unit');
    percent.textContent = getSpaceMiningText('ui.projects.spaceMining.percent', '%');
    control.appendChild(percent);

    const includeIceCheckbox = document.createElement('input');
    includeIceCheckbox.type = 'checkbox';
    includeIceCheckbox.id = `${this.name}-water-coverage-include-ice-checkbox`;
    includeIceCheckbox.classList.add('water-coverage-include-ice-checkbox');
    includeIceCheckbox.checked = this.includeIceInWaterCoverage === true;
    includeIceCheckbox.addEventListener('change', () => {
      this.includeIceInWaterCoverage = includeIceCheckbox.checked;
    });
    control.appendChild(includeIceCheckbox);

    const includeIceLabel = document.createElement('label');
    includeIceLabel.htmlFor = includeIceCheckbox.id;
    includeIceLabel.textContent = getSpaceMiningText('ui.projects.spaceMining.includeIceInCount', 'Include ice in count');
    control.appendChild(includeIceLabel);

    const includeVaporCheckbox = document.createElement('input');
    includeVaporCheckbox.type = 'checkbox';
    includeVaporCheckbox.id = `${this.name}-water-coverage-include-vapor-checkbox`;
    includeVaporCheckbox.classList.add('water-coverage-include-vapor-checkbox');
    includeVaporCheckbox.checked = this.includeVaporInWaterCoverage === true;
    includeVaporCheckbox.addEventListener('change', () => {
      this.includeVaporInWaterCoverage = includeVaporCheckbox.checked;
    });
    control.appendChild(includeVaporCheckbox);

    const includeVaporLabel = document.createElement('label');
    includeVaporLabel.htmlFor = includeVaporCheckbox.id;
    includeVaporLabel.textContent = getSpaceMiningText('ui.projects.spaceMining.includeVapourInCount', 'Include vapour in count');
    control.appendChild(includeVaporLabel);

    projectElements[this.name] = {
      ...projectElements[this.name],
      waterCoverageControl: control,
      waterCoverageCheckbox: checkbox,
      waterCoverageInput: input,
      waterCoveragePercent: percent,
      waterCoverageIncludeIceCheckbox: includeIceCheckbox,
      waterCoverageIncludeVaporCheckbox: includeVaporCheckbox,
    };

    return control;
  }

  createCo2CoverageControl() {
    const control = document.createElement('div');
    control.classList.add('checkbox-container', 'co2-coverage-control');
    control.id = `${this.name}-co2-coverage-control`;
    control.style.display = this.isBooleanFlagSet('atmosphericMonitoring') ? 'flex' : 'none';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = `${this.name}-co2-coverage-checkbox`;
    checkbox.classList.add('co2-coverage-checkbox');
    checkbox.checked = this.disableAboveCo2Coverage;
    checkbox.addEventListener('change', () => {
      this.disableAboveCo2Coverage = checkbox.checked;
    });
    control.appendChild(checkbox);

    const label = document.createElement('label');
    label.textContent = getSpaceMiningText('ui.projects.spaceMining.disableIf', 'Disable if ');
    label.htmlFor = checkbox.id;
    control.appendChild(label);

    const modeSelect = document.createElement('select');
    modeSelect.classList.add('co2-coverage-mode');
    [
      { value: 'coverage', text: getSpaceMiningText('ui.projects.spaceMining.liquidCo2CoverageAbove', 'liquid CO2 coverage above') },
      { value: 'target', text: getSpaceMiningText('ui.projects.spaceMining.liquidCo2DryIceAboveTarget', 'liquid CO2+dry ice above target') }
    ].forEach(optionData => {
      const option = document.createElement('option');
      option.value = optionData.value;
      option.textContent = optionData.text;
      modeSelect.appendChild(option);
    });
    modeSelect.value = this.co2CoverageDisableMode;
    control.appendChild(modeSelect);

    const input = document.createElement('input');
    input.type = 'text';
    input.inputMode = 'decimal';
    input.classList.add('co2-coverage-input');
    input.value = formatCoverageThresholdPercent(this.co2CoverageThreshold);
    wireStringNumberInput(input, {
      parseValue: normalizeCoveragePercentInput,
      formatValue: (value) => String(value),
      onValue: (value) => {
        this.co2CoverageThreshold = value / 100;
      },
      datasetKey: 'co2CoveragePercent',
    });
    control.appendChild(input);

    const percent = document.createElement('span');
    percent.classList.add('co2-coverage-unit');
    percent.textContent = getSpaceMiningText('ui.projects.spaceMining.percent', '%');
    control.appendChild(percent);

    const updateControlVisibility = () => {
      const targetOption = modeSelect.querySelector('option[value="target"]');
      const showTargetOption = this.hasCo2LiquidTarget();
      targetOption.style.display = showTargetOption ? '' : 'none';
      if (!showTargetOption && this.co2CoverageDisableMode === 'target') {
        this.co2CoverageDisableMode = 'coverage';
        modeSelect.value = 'coverage';
      }
      const showInput = this.co2CoverageDisableMode === 'coverage';
      input.style.display = showInput ? '' : 'none';
      percent.style.display = showInput ? '' : 'none';
    };

    modeSelect.addEventListener('change', () => {
      this.co2CoverageDisableMode = modeSelect.value;
      updateControlVisibility();
    });

    updateControlVisibility();

    projectElements[this.name] = {
      ...projectElements[this.name],
      co2CoverageControl: control,
      co2CoverageCheckbox: checkbox,
      co2CoverageInput: input,
      co2CoverageMode: modeSelect,
      co2CoveragePercent: percent,
      co2CoverageVisibilityUpdate: updateControlVisibility,
    };

    return control;
  }

  createWaterImportTargetControl() {
    const control = document.createElement('div');
    control.classList.add('checkbox-container', 'water-import-target-control');
    control.id = `${this.name}-water-import-target-control`;
    control.style.display = this.shouldShowWaterImportTargetControl() ? 'flex' : 'none';

    const label = document.createElement('label');
    label.textContent = getSpaceMiningText('ui.projects.spaceMining.target', 'Target ');
    control.appendChild(label);

    const select = document.createElement('select');
    select.classList.add('water-import-target-select');
    [
      { value: 'surface', text: getSpaceMiningText('ui.projects.spaceMining.surface', 'Surface') },
      { value: 'colony', text: getSpaceMiningText('ui.projects.spaceMining.colony', 'Colony') },
      { value: 'colonyAndSpaceStorage', text: getSpaceMiningText('ui.projects.spaceMining.colonyAndSpaceStorage', 'Colony then Space Storage') },
      { value: 'colonyOnly', text: getSpaceMiningText('ui.projects.spaceMining.colonyOnly', 'Colony only') },
      { value: 'spaceStorage', text: getSpaceMiningText('ui.projects.spaceMining.spaceStorage', 'Space Storage') }
    ].forEach(optionData => {
      const option = document.createElement('option');
      option.value = optionData.value;
      option.textContent = optionData.text;
      if (optionData.value === 'spaceStorage') {
        option.style.display = this.isSpaceStorageTargetAvailable() ? '' : 'none';
      }
      if (optionData.value === 'colonyAndSpaceStorage') {
        option.style.display = this.isSpaceStorageTargetAvailable() && this.isBooleanFlagSet('waterImportTargeting')
          ? ''
          : 'none';
      }
      select.appendChild(option);
    });
    select.value = this.waterImportTarget;
    select.addEventListener('change', () => {
      this.waterImportTarget = normalizeWaterImportTarget(select.value);
      this.updateUI();
    });
    control.appendChild(select);

    projectElements[this.name] = {
      ...projectElements[this.name],
      waterImportTargetControl: control,
      waterImportTargetLabel: label,
      waterImportTargetSelect: select,
      waterImportTargetColonyOption: select.querySelector('option[value="colony"]'),
      waterImportTargetColonyAndSpaceStorageOption: select.querySelector('option[value="colonyAndSpaceStorage"]'),
      waterImportTargetColonyOnlyOption: select.querySelector('option[value="colonyOnly"]'),
      waterImportTargetSpaceStorageOption: select.querySelector('option[value="spaceStorage"]'),
    };

    return control;
  }

  getPlanetaryMassImportResource() {
    if (this.attributes.resourceGainPerShip?.colony?.metal) {
      return 'metal';
    }
    if (this.attributes.resourceGainPerShip?.colony?.silicon) {
      return 'silicon';
    }
    return null;
  }

  canImportToPlanetaryMass() {
    return this.getPlanetaryMassImportResource() && hasDynamicMassEnabled(terraforming, currentPlanetParameters);
  }

  isPlanetaryMassImportSelected() {
    return this.canImportToPlanetaryMass() && this.materialImportTarget === 'planetaryMass';
  }

  isMaterialColonyAndPlanetaryMassImportSelected() {
    return this.canImportToPlanetaryMass() && this.materialImportTarget === 'colonyAndPlanetaryMass';
  }

  isMaterialColonyAndSpaceStorageImportSelected() {
    return this.getPlanetaryMassImportResource() && this.materialImportTarget === 'colonyAndSpaceStorage';
  }

  isGasStorageImportSelected() {
    return this.getTargetAtmosphericResource() && this.gasImportTarget === 'spaceStorage';
  }

  isHydrogenColonyImportSelected() {
    return this.getTargetAtmosphericResource() === 'hydrogen'
      && (this.gasImportTarget === 'colony'
        || this.gasImportTarget === 'colonyOnly'
        || this.gasImportTarget === 'colonyAndSpaceStorage');
  }

  isSpaceStorageImportSelected() {
    return (this.attributes.dynamicWaterImport
        && (this.waterImportTarget === 'spaceStorage' || this.waterImportTarget === 'colonyAndSpaceStorage'))
      || (this.getPlanetaryMassImportResource()
        && (this.materialImportTarget === 'spaceStorage' || this.materialImportTarget === 'colonyAndSpaceStorage'))
      || this.isGasStorageImportSelected()
      || this.gasImportTarget === 'colonyAndSpaceStorage';
  }

  shouldSkipSpaceshipCostEffect(effect) {
    return super.shouldSkipSpaceshipCostEffect(effect)
      || (effect.skipForSpaceStorageImports === true && this.isSpaceStorageImportSelected());
  }

  isAtmosphericImportTargetSelected() {
    const gas = this.getTargetAtmosphericResource();
    if (!gas) {
      return false;
    }
    if (gas === 'hydrogen' && this.gasImportTarget === 'colony') {
      return true;
    }
    return !this.isGasStorageImportSelected() && !this.isHydrogenColonyImportSelected();
  }

  isSpaceStorageTargetAvailable() {
    const project = projectManager.projects?.spaceStorage;
    return !!project && project.enabled !== false && project.unlocked !== false;
  }

  shouldShowWaterImportTargetControl() {
    return this.attributes.dynamicWaterImport
      && (this.isBooleanFlagSet('waterImportTargeting') || this.isSpaceStorageTargetAvailable());
  }

  ensureAutoStartTargetRow(container) {
    let row = projectElements[this.name]?.autoStartTargetRow;
    if (!row) {
      row = document.createElement('div');
      row.classList.add('auto-start-target-row');
      row.style.display = 'flex';
      row.style.alignItems = 'center';
      row.style.gap = '12px';
      row.style.flexWrap = 'wrap';
      container.insertBefore(row, container.firstChild);
      projectElements[this.name] = {
        ...projectElements[this.name],
        autoStartTargetRow: row,
      };
    }

    const autoStartControl = projectElements[this.name]?.autoStartCheckboxContainer
      || container.querySelector(`#${this.name}-auto-start`)?.closest('.checkbox-container');
    if (autoStartControl && autoStartControl.parentNode !== row) {
      row.appendChild(autoStartControl);
    }
    return row;
  }

  placeTargetControlInline(container, control) {
    if (!control) {
      return;
    }
    const row = this.ensureAutoStartTargetRow(container);
    if (control.parentNode !== row) {
      row.appendChild(control);
    }
  }

  shouldShowDisableIfControls() {
    if (this.attributes.dynamicWaterImport
      && (this.waterImportTarget === 'spaceStorage' || this.waterImportTarget === 'colonyAndSpaceStorage')) {
      return false;
    }
    if (this.getTargetAtmosphericResource() && this.gasImportTarget === 'spaceStorage') {
      return false;
    }
    return true;
  }

  areDisableRulesActive() {
    return this.shouldShowDisableIfControls();
  }

  getPlanetaryMassGainResourceKey() {
    const resource = this.getPlanetaryMassImportResource();
    if (resource === 'metal' || resource === 'silicon') {
      return 'planetaryMass';
    }
    return null;
  }

  createMaterialImportTargetControl() {
    const control = document.createElement('div');
    control.classList.add('checkbox-container', 'material-import-target-control');
    control.id = `${this.name}-material-import-target-control`;
    control.style.display = 'flex';

    const label = document.createElement('label');
    label.textContent = getSpaceMiningText('ui.projects.spaceMining.target', 'Target ');
    control.appendChild(label);

    const select = document.createElement('select');
    select.classList.add('material-import-target-select');
    [
      { value: 'colony', text: getSpaceMiningText('ui.projects.spaceMining.colony', 'Colony') },
      { value: 'colonyAndSpaceStorage', text: getSpaceMiningText('ui.projects.spaceMining.colonyAndSpaceStorage', 'Colony then Space Storage') },
      { value: 'spaceStorage', text: getSpaceMiningText('ui.projects.spaceMining.spaceStorage', 'Space Storage') },
      { value: 'colonyAndPlanetaryMass', text: getSpaceMiningText('ui.projects.spaceMining.colonyAndPlanetaryMass', 'Colony and Planetary Mass') },
      { value: 'planetaryMass', text: getSpaceMiningText('ui.projects.spaceMining.planetaryMass', 'Planetary Mass') }
    ].forEach(optionData => {
      const option = document.createElement('option');
      option.value = optionData.value;
      option.textContent = optionData.text;
      if (optionData.value === 'spaceStorage' || optionData.value === 'colonyAndSpaceStorage') {
        option.style.display = this.isSpaceStorageTargetAvailable() ? '' : 'none';
      }
      if (optionData.value === 'planetaryMass') {
        option.style.display = this.canImportToPlanetaryMass() ? '' : 'none';
      }
      if (optionData.value === 'colonyAndPlanetaryMass') {
        option.style.display = this.canImportToPlanetaryMass() ? '' : 'none';
      }
      select.appendChild(option);
    });
    select.value = this.materialImportTarget;
    select.addEventListener('change', () => {
      this.materialImportTarget = normalizeMaterialImportTarget(select.value);
    });
    control.appendChild(select);

    projectElements[this.name] = {
      ...projectElements[this.name],
      materialImportTargetControl: control,
      materialImportTargetLabel: label,
      materialImportTargetSelect: select,
      materialImportTargetSpaceStorageOption: select.querySelector('option[value="spaceStorage"]'),
      materialImportTargetColonyAndSpaceStorageOption: select.querySelector('option[value="colonyAndSpaceStorage"]'),
      materialImportTargetColonyAndPlanetaryMassOption: select.querySelector('option[value="colonyAndPlanetaryMass"]'),
    };

    return control;
  }

  createGasImportTargetControl() {
    const gas = this.getTargetAtmosphericResource();
    if (!gas) {
      return null;
    }
    if (!this.isSpaceStorageTargetAvailable() && gas !== 'hydrogen') {
      return null;
    }

    const control = document.createElement('div');
    control.classList.add('checkbox-container', 'gas-import-target-control');
    control.id = `${this.name}-gas-import-target-control`;

    const label = document.createElement('label');
    label.textContent = getSpaceMiningText('ui.projects.spaceMining.target', 'Target ');
    control.appendChild(label);

    const select = document.createElement('select');
    select.classList.add('gas-import-target-select');
    const options = [
      { value: 'atmospheric', text: getSpaceMiningText('ui.projects.spaceMining.atmosphere', 'Atmosphere') },
      { value: 'spaceStorage', text: getSpaceMiningText('ui.projects.spaceMining.spaceStorage', 'Space Storage') }
    ];
    if (gas === 'hydrogen') {
      options.splice(
        1,
        0,
        { value: 'colony', text: getSpaceMiningText('ui.projects.spaceMining.colonyAndAtmosphere', 'Colony and Atmosphere') },
        { value: 'colonyAndSpaceStorage', text: getSpaceMiningText('ui.projects.spaceMining.colonyAndSpaceStorage', 'Colony then Space Storage') },
        { value: 'colonyOnly', text: getSpaceMiningText('ui.projects.spaceMining.colonyOnly', 'Colony only') }
      );
    }
    options.forEach(optionData => {
      const option = document.createElement('option');
      option.value = optionData.value;
      option.textContent = optionData.text;
      if (optionData.value === 'spaceStorage') {
        option.style.display = this.isSpaceStorageTargetAvailable() ? '' : 'none';
      }
      if (optionData.value === 'colonyAndSpaceStorage') {
        option.style.display = this.isSpaceStorageTargetAvailable() ? '' : 'none';
      }
      select.appendChild(option);
    });
    this.gasImportTarget = normalizeGasImportTarget(this.gasImportTarget, gas);
    select.value = this.gasImportTarget;
    select.addEventListener('change', () => {
      this.gasImportTarget = normalizeGasImportTarget(select.value, gas);
    });
    control.appendChild(select);

    projectElements[this.name] = {
      ...projectElements[this.name],
      gasImportTargetControl: control,
      gasImportTargetLabel: label,
      gasImportTargetSelect: select,
      gasImportTargetSpaceStorageOption: select.querySelector('option[value="spaceStorage"]'),
      gasImportTargetColonyAndSpaceStorageOption: select.querySelector('option[value="colonyAndSpaceStorage"]'),
    };

    return control;
  }

  isDiskworldHydrogenFillDisableControlAvailable() {
    if (this.name !== 'hydrogenSpaceMining') {
      return false;
    }
    const diskProject = projectManager.projects?.diskworldTerraforming;
    if (!diskProject || diskProject.unlocked === false || diskProject.enabled === false) {
      return false;
    }
    if (currentPlanetParameters?.classification?.type !== 'disk') {
      return false;
    }
    return true;
  }

  createDiskworldHydrogenFillDisableControl() {
    const control = document.createElement('div');
    control.classList.add('checkbox-container', 'diskworld-hydrogen-fill-disable-control');
    control.id = `${this.name}-diskworld-hydrogen-fill-disable-control`;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = `${this.name}-diskworld-hydrogen-fill-disable-checkbox`;
    checkbox.classList.add('diskworld-hydrogen-fill-disable-checkbox');
    checkbox.checked = this.disableIfDiskworldHydrogenFillCovered === true;
    checkbox.addEventListener('change', () => {
      this.disableIfDiskworldHydrogenFillCovered = checkbox.checked;
    });
    control.appendChild(checkbox);

    const label = document.createElement('label');
    label.htmlFor = checkbox.id;
    label.textContent = getSpaceMiningText(
      'ui.projects.spaceMining.disableIfDiskworldHydrogenFillCovered',
      'Disable if total hydrogen above fill required'
    );
    control.appendChild(label);

    projectElements[this.name] = {
      ...projectElements[this.name],
      diskworldHydrogenFillDisableControl: control,
      diskworldHydrogenFillDisableCheckbox: checkbox,
      diskworldHydrogenFillDisableLabel: label,
    };

    return control;
  }

  isDiskworldHydrogenFillCovered() {
    if (!this.isDiskworldHydrogenFillDisableControlAvailable()) {
      return false;
    }
    const diskProject = projectManager.projects?.diskworldTerraforming;
    if (!diskProject || typeof diskProject.refreshMassState !== 'function') {
      return false;
    }
    const remainingFillHydrogen = Math.max((diskProject.currentRequiredHydrogenTons || 0) - (diskProject.hydrogenFilledTons || 0), 0);
    const totalHydrogen = Math.max(resources.atmospheric.hydrogen.value || 0, 0) + Math.max(resources.surface.liquidHydrogen.value || 0, 0);
    return totalHydrogen >= remainingFillHydrogen;
  }

  renderAutomationUI(container) {
    if (this.name === 'oreSpaceMining') {
      const replicationControl = projectElements[this.name]?.spaceshipReplicationControl || this.createSpaceshipReplicationControl();
      if (replicationControl.parentNode !== container) {
        container.appendChild(replicationControl);
      }
    }
    if (!projectElements[this.name]?.pressureControl) {
      const gas = this.getTargetAtmosphericResource();
      const pressureControl = this.createGasPressureControl(gas, 'disableAbovePressure', 'disablePressureThreshold', 'pressure');
      if (pressureControl) {
        container.appendChild(pressureControl);
      }
    }
    if (this.attributes.dynamicWaterImport && !projectElements[this.name]?.waterImportTargetControl) {
      this.placeTargetControlInline(container, this.createWaterImportTargetControl());
    }
    if (this.attributes.dynamicWaterImport && !projectElements[this.name]?.waterCoverageControl) {
      container.appendChild(this.createWaterCoverageControl());
    }
    if (this.getTargetAtmosphericResource() && !projectElements[this.name]?.gasImportTargetControl) {
      const gasTargetControl = this.createGasImportTargetControl();
      this.placeTargetControlInline(container, gasTargetControl);
    }
    if (this.getPlanetaryMassImportResource() && !projectElements[this.name]?.materialImportTargetControl) {
      this.placeTargetControlInline(container, this.createMaterialImportTargetControl());
    }
    if (this.getTargetAtmosphericResource() === 'carbonDioxide' && !projectElements[this.name]?.co2CoverageControl) {
      container.appendChild(this.createCo2CoverageControl());
    }
    if (this.name === 'hydrogenSpaceMining' && !projectElements[this.name]?.diskworldHydrogenFillDisableControl) {
      container.appendChild(this.createDiskworldHydrogenFillDisableControl());
    }
    if (this.hasOxygenPressureControl && !projectElements[this.name]?.oxygenPressureControl) {
      container.appendChild(this.createGasPressureControl('oxygen', 'disableAboveOxygenPressure', 'disableOxygenPressureThreshold', 'oxygenPressure'));
    }
    const highAgilityControl = this.createHighAgilityFreightersCheckbox();
    if (highAgilityControl.parentNode !== container) {
      container.appendChild(highAgilityControl);
    }
  }

  renderUI(container) {
    super.renderUI(container);
  }

  updateUI() {
    super.updateUI();
    const elements = projectElements[this.name];
    if (!elements) return;
    if (this.name === 'oreSpaceMining' && elements.spaceshipReplicationControl && elements.automationSettingsContainer) {
      if (elements.spaceshipReplicationControl.parentNode !== elements.automationSettingsContainer) {
        elements.automationSettingsContainer.appendChild(elements.spaceshipReplicationControl);
        invalidateAutomationSettingsCache?.(this.name);
      }
    }
    if (elements.automationSettingsContainer) {
      const gas = this.getTargetAtmosphericResource();
      const canShowGasTarget = gas && (this.isSpaceStorageTargetAvailable() || gas === 'hydrogen');
      if (canShowGasTarget && !elements.gasImportTargetControl) {
        const gasTargetControl = this.createGasImportTargetControl();
        this.placeTargetControlInline(elements.automationSettingsContainer, gasTargetControl);
      }
      this.ensureAutoStartTargetRow(elements.automationSettingsContainer);
      if (this.attributes.dynamicWaterImport && !elements.waterImportTargetControl) {
        this.placeTargetControlInline(elements.automationSettingsContainer, this.createWaterImportTargetControl());
      }
      if (this.getPlanetaryMassImportResource()
        && (this.isSpaceStorageTargetAvailable() || this.canImportToPlanetaryMass())
        && !elements.materialImportTargetControl) {
        this.placeTargetControlInline(elements.automationSettingsContainer, this.createMaterialImportTargetControl());
      }
      if (elements.waterImportTargetControl) {
        this.placeTargetControlInline(elements.automationSettingsContainer, elements.waterImportTargetControl);
      }
      if (elements.gasImportTargetControl) {
        this.placeTargetControlInline(elements.automationSettingsContainer, elements.gasImportTargetControl);
      }
      if (elements.materialImportTargetControl) {
        this.placeTargetControlInline(elements.automationSettingsContainer, elements.materialImportTargetControl);
      }
    }
    const showDisableIfControls = this.shouldShowDisableIfControls();
    if (elements.spaceshipReplicationControl) {
      elements.spaceshipReplicationControl.style.display = this.isSpaceshipReplicationUnlocked() ? 'flex' : 'none';
    }
    if (elements.spaceshipReplicationCheckbox) {
      elements.spaceshipReplicationCheckbox.checked = this.spaceshipReplicationEnabled !== false;
    }
    if (elements.pressureControl) {
      elements.pressureControl.style.display = this.isBooleanFlagSet('atmosphericMonitoring') && showDisableIfControls ? 'flex' : 'none';
    }
    if (elements.pressureCheckbox) {
      elements.pressureCheckbox.checked = this.disableAbovePressure;
    }
    if (elements.pressureInput && document.activeElement !== elements.pressureInput) {
      elements.pressureInput.value = formatNumber(this.disablePressureThreshold * 1000, true, 2);
    }
    if (elements.pressureUnitLabel) {
      elements.pressureUnitLabel.textContent = getSpaceMiningText('ui.projects.spaceMining.pa', 'Pa');
    }
    if (elements.waterCoverageControl) {
      elements.waterCoverageControl.style.display = this.shouldShowWaterCoverageControl(showDisableIfControls) ? 'flex' : 'none';
    }
    if (elements.waterCoverageCheckbox) {
      elements.waterCoverageCheckbox.checked = this.disableAboveWaterCoverage;
    }
    if (elements.waterCoverageInput && document.activeElement !== elements.waterCoverageInput) {
      elements.waterCoverageInput.value = formatCoverageThresholdPercent(this.waterCoverageThreshold);
    }
    if (elements.waterCoverageIncludeIceCheckbox) {
      elements.waterCoverageIncludeIceCheckbox.checked = this.includeIceInWaterCoverage === true;
    }
    if (elements.waterCoverageIncludeVaporCheckbox) {
      elements.waterCoverageIncludeVaporCheckbox.checked = this.includeVaporInWaterCoverage === true;
    }
    if (elements.co2CoverageControl) {
      const shouldShowCo2Control = this.isBooleanFlagSet('atmosphericMonitoring') && this.hasCo2LiquidTarget();
      elements.co2CoverageControl.style.display = shouldShowCo2Control && showDisableIfControls ? 'flex' : 'none';
    }
    if (elements.co2CoverageCheckbox) {
      elements.co2CoverageCheckbox.checked = this.disableAboveCo2Coverage;
    }
    if (elements.co2CoverageMode) {
      elements.co2CoverageMode.value = this.co2CoverageDisableMode;
    }
    if (elements.co2CoverageInput && document.activeElement !== elements.co2CoverageInput) {
      elements.co2CoverageInput.value = formatCoverageThresholdPercent(this.co2CoverageThreshold);
    }
    if (elements.co2CoverageVisibilityUpdate) {
      elements.co2CoverageVisibilityUpdate();
    }
    if (elements.waterImportTargetControl) {
      const showWaterTarget = this.shouldShowWaterImportTargetControl();
      elements.waterImportTargetControl.style.display = showWaterTarget ? 'flex' : 'none';
    }
    if (elements.waterImportTargetSelect && !elements.waterImportTargetColonyOption) {
      elements.waterImportTargetColonyOption = ensureSelectOption(
        elements.waterImportTargetSelect,
        'colony',
        getSpaceMiningText('ui.projects.spaceMining.colony', 'Colony')
      );
    }
    if (elements.waterImportTargetSelect && !elements.waterImportTargetColonyOnlyOption) {
      elements.waterImportTargetColonyOnlyOption = ensureSelectOption(
        elements.waterImportTargetSelect,
        'colonyOnly',
        getSpaceMiningText('ui.projects.spaceMining.colonyOnly', 'Colony only')
      );
    }
    if (elements.waterImportTargetSelect && !elements.waterImportTargetColonyAndSpaceStorageOption) {
      elements.waterImportTargetColonyAndSpaceStorageOption = ensureSelectOption(
        elements.waterImportTargetSelect,
        'colonyAndSpaceStorage',
        getSpaceMiningText('ui.projects.spaceMining.colonyAndSpaceStorage', 'Colony then Space Storage')
      );
    }
    if (elements.waterImportTargetSelect && !elements.waterImportTargetSpaceStorageOption) {
      elements.waterImportTargetSpaceStorageOption = ensureSelectOption(
        elements.waterImportTargetSelect,
        'spaceStorage',
        getSpaceMiningText('ui.projects.spaceMining.spaceStorage', 'Space Storage')
      );
    }
    if (elements.waterImportTargetColonyOption
      && elements.waterImportTargetColonyOnlyOption
      && elements.waterImportTargetColonyAndSpaceStorageOption) {
      const allowColonyTargets = this.isBooleanFlagSet('waterImportTargeting');
      elements.waterImportTargetColonyOption.style.display = allowColonyTargets ? '' : 'none';
      elements.waterImportTargetColonyOnlyOption.style.display = allowColonyTargets ? '' : 'none';
      const allowCombinedTarget = allowColonyTargets && this.isSpaceStorageTargetAvailable();
      elements.waterImportTargetColonyAndSpaceStorageOption.style.display = allowCombinedTarget ? '' : 'none';
      if (!allowColonyTargets
        && (this.waterImportTarget === 'colony'
          || this.waterImportTarget === 'colonyOnly'
          || this.waterImportTarget === 'colonyAndSpaceStorage')) {
        this.waterImportTarget = 'surface';
      }
    }
    if (elements.waterImportTargetSpaceStorageOption) {
      const allowSpaceStorage = this.isSpaceStorageTargetAvailable();
      elements.waterImportTargetSpaceStorageOption.style.display = allowSpaceStorage ? '' : 'none';
      if (!allowSpaceStorage
        && (this.waterImportTarget === 'spaceStorage' || this.waterImportTarget === 'colonyAndSpaceStorage')) {
        this.waterImportTarget = 'surface';
      }
    }
    if (elements.waterImportTargetSelect) {
      elements.waterImportTargetSelect.value = this.waterImportTarget;
    }
    if (elements.materialImportTargetControl) {
      const showMaterialTarget = this.getPlanetaryMassImportResource()
        && (this.isSpaceStorageTargetAvailable() || this.canImportToPlanetaryMass());
      elements.materialImportTargetControl.style.display = showMaterialTarget ? 'flex' : 'none';
    }
    if (elements.materialImportTargetSelect && !elements.materialImportTargetSpaceStorageOption) {
      elements.materialImportTargetSpaceStorageOption = ensureSelectOption(
        elements.materialImportTargetSelect,
        'spaceStorage',
        getSpaceMiningText('ui.projects.spaceMining.spaceStorage', 'Space Storage')
      );
    }
    if (elements.materialImportTargetSelect && !elements.materialImportTargetColonyAndSpaceStorageOption) {
      elements.materialImportTargetColonyAndSpaceStorageOption = ensureSelectOption(
        elements.materialImportTargetSelect,
        'colonyAndSpaceStorage',
        getSpaceMiningText('ui.projects.spaceMining.colonyAndSpaceStorage', 'Colony then Space Storage')
      );
    }
    if (elements.materialImportTargetSpaceStorageOption && elements.materialImportTargetColonyAndSpaceStorageOption) {
      const allowSpaceStorage = this.isSpaceStorageTargetAvailable();
      elements.materialImportTargetSpaceStorageOption.style.display = allowSpaceStorage ? '' : 'none';
      elements.materialImportTargetColonyAndSpaceStorageOption.style.display = allowSpaceStorage ? '' : 'none';
      if (!allowSpaceStorage
        && (this.materialImportTarget === 'spaceStorage' || this.materialImportTarget === 'colonyAndSpaceStorage')) {
        this.materialImportTarget = 'colony';
      }
    }
    if (elements.materialImportTargetSelect) {
      if (this.canImportToPlanetaryMass()) {
        const planetaryMassOption = ensureSelectOption(
          elements.materialImportTargetSelect,
          'planetaryMass',
          getSpaceMiningText('ui.projects.spaceMining.planetaryMass', 'Planetary Mass')
        );
        planetaryMassOption.style.display = '';
        elements.materialImportTargetColonyAndPlanetaryMassOption = ensureSelectOption(
          elements.materialImportTargetSelect,
          'colonyAndPlanetaryMass',
          getSpaceMiningText('ui.projects.spaceMining.colonyAndPlanetaryMass', 'Colony and Planetary Mass')
        );
        elements.materialImportTargetColonyAndPlanetaryMassOption.style.display = '';
      } else {
        removeSelectOption(elements.materialImportTargetSelect, 'planetaryMass');
        removeSelectOption(elements.materialImportTargetSelect, 'colonyAndPlanetaryMass');
        if (elements.materialImportTargetPlanetaryMassOption) {
          delete elements.materialImportTargetPlanetaryMassOption;
        }
        delete elements.materialImportTargetColonyAndPlanetaryMassOption;
        if (this.materialImportTarget === 'planetaryMass' || this.materialImportTarget === 'colonyAndPlanetaryMass') {
          this.materialImportTarget = 'colony';
        }
      }
    }
    if (elements.materialImportTargetSelect) {
      elements.materialImportTargetSelect.value = this.materialImportTarget;
    }
    const gasTarget = this.getTargetAtmosphericResource();
    const showGasTargetControl = gasTarget && (this.isSpaceStorageTargetAvailable() || gasTarget === 'hydrogen');
    if (elements.gasImportTargetControl) {
      elements.gasImportTargetControl.style.display = showGasTargetControl ? 'flex' : 'none';
    }
    if (elements.gasImportTargetSpaceStorageOption) {
      const allowSpaceStorage = this.isSpaceStorageTargetAvailable();
      elements.gasImportTargetSpaceStorageOption.style.display = allowSpaceStorage ? '' : 'none';
      if (!allowSpaceStorage && this.gasImportTarget === 'spaceStorage') {
        this.gasImportTarget = 'atmospheric';
      }
    }
    if (elements.gasImportTargetColonyAndSpaceStorageOption) {
      const allowSpaceStorage = this.isSpaceStorageTargetAvailable();
      elements.gasImportTargetColonyAndSpaceStorageOption.style.display = allowSpaceStorage ? '' : 'none';
      if (!allowSpaceStorage && this.gasImportTarget === 'colonyAndSpaceStorage') {
        this.gasImportTarget = 'atmospheric';
      }
    }
    if (elements.gasImportTargetSelect) {
      this.gasImportTarget = normalizeGasImportTarget(this.gasImportTarget, this.getTargetAtmosphericResource());
      elements.gasImportTargetSelect.value = this.gasImportTarget;
    }
    if (elements.oxygenPressureControl) {
      elements.oxygenPressureControl.style.display = this.isBooleanFlagSet('atmosphericMonitoring') && showDisableIfControls ? 'flex' : 'none';
    }
    if (elements.oxygenPressureCheckbox) {
      elements.oxygenPressureCheckbox.checked = this.disableAboveOxygenPressure;
    }
    if (elements.oxygenPressureInput && document.activeElement !== elements.oxygenPressureInput) {
      elements.oxygenPressureInput.value = formatNumber(this.disableOxygenPressureThreshold * 1000, true, 2);
    }
    if (elements.oxygenPressureUnitLabel) {
      elements.oxygenPressureUnitLabel.textContent = getSpaceMiningText('ui.projects.spaceMining.pa', 'Pa');
    }
    if (elements.diskworldHydrogenFillDisableControl) {
      elements.diskworldHydrogenFillDisableControl.style.display = this.isDiskworldHydrogenFillDisableControlAvailable() ? 'flex' : 'none';
    }
    if (elements.diskworldHydrogenFillDisableCheckbox) {
      elements.diskworldHydrogenFillDisableCheckbox.checked = this.disableIfDiskworldHydrogenFillCovered === true;
    }
    if (elements.diskworldHydrogenFillDisableLabel) {
      elements.diskworldHydrogenFillDisableLabel.textContent = getSpaceMiningText(
        'ui.projects.spaceMining.disableIfDiskworldHydrogenFillCovered',
        'Disable if total hydrogen above fill required'
      );
    }
    if (elements.aerobrakingContainer) {
      elements.aerobrakingContainer.style.display = gameSettings.aerobraking ? 'flex' : 'none';
      elements.aerobrakingCheckbox.checked = this.aerobrakingEnabled;
      elements.aerobrakingCheckbox.disabled = !this.isAerobrakingTargetSelected();
      const showWarning = gameSettings.aerobraking && this.aerobrakingEnabled
        && this.isAerobrakingTargetSelected() && !terraforming.hasAerobrakingAtmosphere();
      if (elements.aerobrakingWarning.hidden === showWarning) {
        elements.aerobrakingWarning.hidden = !showWarning;
      }
      elements.aerobrakingWarningTooltip._dynamicTooltipEnabled = showWarning;
      if (showWarning) elements.aerobrakingWarningTooltip._prepareTooltipContent();
      else if (elements.aerobrakingWarningTooltip.style.display !== 'none') {
        elements.aerobrakingWarningTooltip.style.display = 'none';
      }
    }
  }

  getTargetAtmosphericResource() {
    const attrs = this.attributes.resourceGainPerShip || this.attributes.resourceGain;
    if (attrs && attrs.atmospheric) {
      const keys = Object.keys(attrs.atmospheric);
      if (keys.length > 0) {
        return keys[0];
      }
    }
    return null;
  }

  waterCoverageLimitEnabled(hasMonitoring) {
    const monitoringOn = hasMonitoring ?? this.isBooleanFlagSet('atmosphericMonitoring');
    return monitoringOn
      && this.attributes.dynamicWaterImport
      && this.disableAboveWaterCoverage
      && this.waterImportTarget !== 'colonyOnly'
      && this.waterImportTarget !== 'colonyAndSpaceStorage'
      && this.waterImportTarget !== 'spaceStorage';
  }

  co2CoverageLimitEnabled(hasMonitoring) {
    const monitoringOn = hasMonitoring ?? this.isBooleanFlagSet('atmosphericMonitoring');
    return monitoringOn
      && this.getTargetAtmosphericResource() === 'carbonDioxide'
      && this.disableAboveCo2Coverage
      && this.isAtmosphericImportTargetSelected();
  }

  hasCo2LiquidTarget() {
    return terraforming.liquidCoverageTargets.some((entry) => entry.coverageKey === 'liquidCO2');
  }

  getCo2TargetAmount() {
    const targetEntry = terraforming.liquidCoverageTargets.find((entry) => entry.coverageKey === 'liquidCO2');
    if (!targetEntry) {
      return 0;
    }
    const surfaceArea = terraforming.celestialParameters.surfaceArea;
    let total = 0;
    for (const zone of getZones()) {
      const zoneArea = surfaceArea * getZonePercentage(zone);
      total += estimateAmountForCoverage(targetEntry.coverageTarget, zoneArea, undefined, 'liquidCO2');
    }
    return total;
  }

  getCo2IceTotalAmount() {
    let total = 0;
    for (const zone of getZones()) {
      total += (terraforming.zonalSurface.liquidCO2[zone] || 0)
        + (terraforming.zonalSurface.dryIce[zone] || 0);
    }
    return total;
  }

  exceedsCo2CoverageLimit(hasMonitoring) {
    if (!this.co2CoverageLimitEnabled(hasMonitoring)) {
      return false;
    }
    if (this.co2CoverageDisableMode === 'target' && this.hasCo2LiquidTarget()) {
      const totalAmount = this.getCo2IceTotalAmount();
      const targetAmount = this.getCo2TargetAmount();
      return totalAmount >= (targetAmount * (1 - ATMOSPHERIC_MONITORING_TOLERANCE));
    }
    const liquidCoverage = calculateAverageCoverage(terraforming, 'liquidCO2') || 0;
    const totalCoverage = Math.min(1, liquidCoverage);
    return totalCoverage >= (this.co2CoverageThreshold - ATMOSPHERIC_MONITORING_TOLERANCE);
  }

  getWaterTargetAmount() {
    const surfaceArea = terraforming.celestialParameters.surfaceArea;
    let total = 0;
    for (const zone of getZones()) {
      const zoneArea = surfaceArea * getZonePercentage(zone);
      total += estimateAmountForCoverage(terraforming.waterTarget, zoneArea, undefined, 'liquidWater');
    }
    return total;
  }

  getWaterIceTotalAmount() {
    let total = 0;
    for (const zone of getZones()) {
      total += (terraforming.zonalSurface.liquidWater[zone] || 0)
        + (terraforming.zonalSurface.ice[zone] || 0);
    }
    return total;
  }

  getEffectiveWaterCoverage(accumulatedChanges = null) {
    if (this.includeIceInWaterCoverage !== true && this.includeVaporInWaterCoverage !== true) {
      return calculateAverageCoverage(terraforming, 'liquidWater') || 0;
    }
    const surfaceArea = terraforming.celestialParameters.surfaceArea;
    const vaporAmount = this.includeVaporInWaterCoverage === true
      ? (resources.atmospheric.atmosphericWater.value || 0) + (accumulatedChanges?.atmospheric?.atmosphericWater || 0)
      : 0;
    let totalCoverage = 0;
    for (const zone of getZones()) {
      const zoneWeight = getZonePercentage(zone);
      const zoneArea = surfaceArea * zoneWeight;
      let amount = terraforming.zonalSurface.liquidWater[zone] || 0;
      amount += accumulatedChanges?.surface?.liquidWater || 0;
      if (this.includeIceInWaterCoverage === true) {
        amount += terraforming.zonalSurface.ice[zone] || 0;
        amount += accumulatedChanges?.surface?.ice || 0;
      }
      amount += vaporAmount * zoneWeight;
      totalCoverage += estimateCoverage(amount, zoneArea, undefined, 'liquidWater') * zoneWeight;
    }
    return Math.max(0, Math.min(totalCoverage, 1));
  }

  exceedsWaterCoverageLimit(hasMonitoring) {
    if (!this.waterCoverageLimitEnabled(hasMonitoring)) {
      return false;
    }
    const totalCoverage = this.getEffectiveWaterCoverage();
    return totalCoverage >= (this.waterCoverageThreshold - ATMOSPHERIC_MONITORING_TOLERANCE);
  }

  getColonyResourceCapacityRemaining(resourceName, accumulatedChanges = null) {
    const resource = resources.colony[resourceName];
    if (!resource.hasCap) {
      return Infinity;
    }
    const pending = accumulatedChanges?.colony?.[resourceName] || 0;
    return Math.max(0, resource.cap - resource.value - pending);
  }

  shouldWaterCoverageLimitBlockImport(amount = null, hasMonitoring = null, accumulatedChanges = null) {
    if (!this.exceedsWaterCoverageLimit(hasMonitoring)) {
      return false;
    }
    if (this.isBooleanFlagSet('waterImportTargeting') && this.waterImportTarget === 'colony') {
      const capacity = this.getColonyResourceCapacityRemaining('water', accumulatedChanges);
      return amount > 0 ? capacity + 1e-9 < amount : capacity <= 0;
    }
    return true;
  }

  shouldShowWaterCoverageControl(showDisableIfControls) {
    return this.isBooleanFlagSet('atmosphericMonitoring')
      && showDisableIfControls
      && this.attributes.dynamicWaterImport
      && this.waterImportTarget !== 'colonyOnly'
      && this.waterImportTarget !== 'colonyAndSpaceStorage'
      && this.waterImportTarget !== 'spaceStorage';
  }

  getSurfaceCoverageLimitRemaining(coverageKey, threshold, accumulatedChanges = null) {
    const surfaceArea = terraforming.celestialParameters.surfaceArea;
    let current = 0;
    let limit = 0;
    for (const zone of getZones()) {
      const zoneArea = surfaceArea * getZonePercentage(zone);
      if (coverageKey === 'liquidWater') {
        current += terraforming.zonalSurface.liquidWater[zone] || 0;
        if (this.includeIceInWaterCoverage === true) {
          current += terraforming.zonalSurface.ice[zone] || 0;
        }
      } else {
        current += (terraforming.zonalSurface.liquidCO2[zone] || 0)
          + (terraforming.zonalSurface.dryIce[zone] || 0);
      }
      limit += estimateAmountForCoverage(threshold, zoneArea, undefined, coverageKey);
    }
    if (coverageKey === 'liquidWater') {
      current += accumulatedChanges?.surface?.liquidWater || 0;
      if (this.includeIceInWaterCoverage === true) {
        current += accumulatedChanges?.surface?.ice || 0;
      }
      if (this.includeVaporInWaterCoverage === true) {
        current += (resources.atmospheric.atmosphericWater.value || 0) + (accumulatedChanges?.atmospheric?.atmosphericWater || 0);
      }
    } else {
      current += accumulatedChanges?.surface?.liquidCO2 || 0;
      current += accumulatedChanges?.surface?.dryIce || 0;
    }
    return Math.max(0, limit - current);
  }

  getWaterImportLimitRemaining(accumulatedChanges = null) {
    if (!this.isBooleanFlagSet('atmosphericMonitoring') || !this.attributes.dynamicWaterImport || !this.disableAboveWaterCoverage) {
      return Infinity;
    }
    return this.getSurfaceCoverageLimitRemaining('liquidWater', this.waterCoverageThreshold, accumulatedChanges);
  }

  getCarbonDioxideCoverageLimitRemaining(accumulatedChanges = null) {
    if (!this.isBooleanFlagSet('atmosphericMonitoring') || this.getTargetAtmosphericResource() !== 'carbonDioxide' || !this.disableAboveCo2Coverage) {
      return Infinity;
    }
    if (this.co2CoverageDisableMode === 'target' && this.hasCo2LiquidTarget()) {
      const current = this.getCo2IceTotalAmount() + (accumulatedChanges?.surface?.liquidCO2 || 0) + (accumulatedChanges?.surface?.dryIce || 0);
      return Math.max(0, this.getCo2TargetAmount() - current);
    }
    return this.getSurfaceCoverageLimitRemaining('liquidCO2', this.co2CoverageThreshold, accumulatedChanges);
  }

  getPressureLimitMass(limitKPa) {
    const gSurface = terraforming.celestialParameters.gravity;
    const radius = terraforming.celestialParameters.radius;
    const surfaceArea = terraforming.celestialParameters.surfaceArea
      || (4 * Math.PI * Math.pow(radius * 1000, 2));
    const limitPa = limitKPa * 1000;
    return (limitPa * surfaceArea) / (1000 * gSurface);
  }

  getAtmosphericNeedForGas(gas, deltaTime = this.currentTickDeltaTime || 0, accumulatedChanges = null) {
    const idealNeed = lifeManager.estimateAtmosphericIdealNeed(deltaTime, accumulatedChanges)[gas] || 0;
    const actualNeed = lifeManager.estimateAtmosphericConsumption(deltaTime, accumulatedChanges)[gas] || 0;
    const projectedConsumptionRate = resources.atmospheric[gas]?.projectedConsumptionRate || 0;
    const projectedConsumption = Math.max(0, projectedConsumptionRate) * Math.max(0, deltaTime) / 1000;
    return projectedConsumption + Math.max(idealNeed, actualNeed);
  }

  isGasPressureLimitReached(gas, limitKPa, deltaTime = this.currentTickDeltaTime || 0, accumulatedChanges = null) {
    const atmosphericResource = resources.atmospheric[gas];
    if (!gas || !atmosphericResource) {
      return false;
    }
    const amount = (atmosphericResource.value || 0) + (accumulatedChanges?.atmospheric?.[gas] || 0);
    const maxMass = this.getPressureLimitMass(limitKPa);
    const consumptionBuffer = this.getAtmosphericNeedForGas(gas, deltaTime, accumulatedChanges);
    return amount >= maxMass + consumptionBuffer;
  }

  getGasImportPressureLimitRemaining(gas, accumulatedChanges = null) {
    if (!this.isBooleanFlagSet('atmosphericMonitoring') || !this.disableAbovePressure) {
      return Infinity;
    }
    const atmosphericResource = resources.atmospheric[gas];
    if (!gas || !atmosphericResource) {
      return Infinity;
    }
    const amount = (atmosphericResource.value || 0) + (accumulatedChanges?.atmospheric?.[gas] || 0);
    const maxMass = this.getPressureLimitMass(this.disablePressureThreshold);
    const consumptionBuffer = this.getAtmosphericNeedForGas(gas, this.currentTickDeltaTime || 0, accumulatedChanges);
    return Math.max(0, maxMass + consumptionBuffer - amount);
  }

  getHydrogenFillLimitRemaining(accumulatedChanges = null) {
    if (this.disableIfDiskworldHydrogenFillCovered !== true || !this.isDiskworldHydrogenFillDisableControlAvailable()) {
      return Infinity;
    }
    const diskProject = projectManager.projects.diskworldTerraforming;
    const required = Math.max((diskProject.currentRequiredHydrogenTons || 0) - (diskProject.hydrogenFilledTons || 0), 0);
    const current =
      Math.max((resources.atmospheric.hydrogen.value || 0) + (accumulatedChanges?.atmospheric?.hydrogen || 0), 0)
      + Math.max((resources.surface.liquidHydrogen.value || 0) + (accumulatedChanges?.surface?.liquidHydrogen || 0), 0);
    return Math.max(0, required - current);
  }

  getImportLimitRemainingForDelivery(resourceKey, targetCategory, targetResource, accumulatedChanges = null) {
    if (resourceKey === 'liquidWater') {
      const coverageRemaining = this.getWaterImportLimitRemaining(accumulatedChanges);
      if (targetCategory === 'surface') {
        return coverageRemaining;
      }
      if (targetCategory === 'colony' && targetResource === 'water') {
        return this.getColonyResourceCapacityRemaining('water', accumulatedChanges) + coverageRemaining;
      }
      if (targetCategory === 'atmospheric' && targetResource === 'atmosphericWater') {
        return coverageRemaining;
      }
      return Infinity;
    }
    let remaining = this.getGasImportPressureLimitRemaining(targetResource, accumulatedChanges);
    if (resourceKey === 'carbonDioxide') {
      remaining = Math.min(remaining, this.getCarbonDioxideCoverageLimitRemaining(accumulatedChanges));
    }
    if (resourceKey === 'hydrogen') {
      remaining = Math.min(remaining, this.getHydrogenFillLimitRemaining(accumulatedChanges));
    }
    return remaining;
  }

  shouldAutomationDisable(accumulatedChanges = null) {
    if (!this.areDisableRulesActive()) {
      return false;
    }
    const hasMonitoring = this.isBooleanFlagSet('atmosphericMonitoring');
    if (this.shouldWaterCoverageLimitBlockImport(null, hasMonitoring, accumulatedChanges)) {
      return true;
    }
    if (this.exceedsCo2CoverageLimit(hasMonitoring)) {
      return true;
    }
    if (hasMonitoring && this.disableAbovePressure && this.isAtmosphericImportTargetSelected()) {
      const gas = this.getTargetAtmosphericResource();
      if (this.isGasPressureLimitReached(gas, this.disablePressureThreshold, this.currentTickDeltaTime || 0, accumulatedChanges)) {
        return true;
      }
    }
    if (hasMonitoring && this.disableAboveOxygenPressure && this.isAtmosphericImportTargetSelected()) {
      if (this.isGasPressureLimitReached('oxygen', this.disableOxygenPressureThreshold, this.currentTickDeltaTime || 0, accumulatedChanges)) {
        return true;
      }
    }
    if (this.disableIfDiskworldHydrogenFillCovered === true && this.isDiskworldHydrogenFillCovered()) {
      resources.atmospheric.hydrogen.automationLimited = true;
      return true;
    }
    return false;
  }

  canStart() {
    if (!super.canStart()) return false;
    if (!this.areDisableRulesActive()) {
      return true;
    }
    const hasMonitoring = this.isBooleanFlagSet('atmosphericMonitoring');
    if (this.shouldWaterCoverageLimitBlockImport(null, hasMonitoring)) {
      return false;
    }
    if (this.exceedsCo2CoverageLimit(hasMonitoring)) {
      return false;
    }
    if (hasMonitoring && this.disableAbovePressure && this.isAtmosphericImportTargetSelected()) {
      const gas = this.getTargetAtmosphericResource();
      if (this.isGasPressureLimitReached(gas, this.disablePressureThreshold)) {
        return false;
      }
    }
    if (hasMonitoring && this.disableAboveOxygenPressure && this.isAtmosphericImportTargetSelected()) {
      if (this.isGasPressureLimitReached('oxygen', this.disableOxygenPressureThreshold)) {
        return false;
      }
    }
    if (this.disableIfDiskworldHydrogenFillCovered === true && this.isDiskworldHydrogenFillCovered()) {
      return false;
    }

    return true;
  }

  saveAutomationSettings() {
    const settings = {
      ...super.saveAutomationSettings(),
      disableAbovePressure: this.disableAbovePressure === true,
      disablePressureThreshold: this.disablePressureThreshold,
      disableAboveOxygenPressure: this.disableAboveOxygenPressure === true,
      disableOxygenPressureThreshold: this.disableOxygenPressureThreshold,
      disableAboveWaterCoverage: this.disableAboveWaterCoverage === true,
      waterCoverageThreshold: this.waterCoverageThreshold,
      includeIceInWaterCoverage: this.includeIceInWaterCoverage === true,
      includeVaporInWaterCoverage: this.includeVaporInWaterCoverage === true,
      disableAboveCo2Coverage: this.disableAboveCo2Coverage === true,
      co2CoverageThreshold: this.co2CoverageThreshold,
      co2CoverageDisableMode: this.co2CoverageDisableMode,
      disableIfDiskworldHydrogenFillCovered: this.disableIfDiskworldHydrogenFillCovered === true,
      waterImportTarget: this.waterImportTarget,
      materialImportTarget: this.materialImportTarget,
      gasImportTarget: this.gasImportTarget,
      aerobrakingEnabled: this.aerobrakingEnabled === true,
    };
    if (this.name === 'oreSpaceMining') {
      settings.spaceshipReplicationEnabled = this.spaceshipReplicationEnabled !== false;
    }
    return settings;
  }

  loadAutomationSettings(settings = {}) {
    super.loadAutomationSettings(settings);
    if (this.name === 'oreSpaceMining' && Object.prototype.hasOwnProperty.call(settings, 'spaceshipReplicationEnabled')) {
      this.spaceshipReplicationEnabled = settings.spaceshipReplicationEnabled !== false;
    }
    if (Object.prototype.hasOwnProperty.call(settings, 'disableAbovePressure')) {
      this.disableAbovePressure = settings.disableAbovePressure === true;
    }
    if (Object.prototype.hasOwnProperty.call(settings, 'disablePressureThreshold')) {
      this.disablePressureThreshold = settings.disablePressureThreshold || 0;
    }
    if (Object.prototype.hasOwnProperty.call(settings, 'disableAboveOxygenPressure')) {
      this.disableAboveOxygenPressure = settings.disableAboveOxygenPressure === true;
    }
    if (Object.prototype.hasOwnProperty.call(settings, 'disableOxygenPressureThreshold')) {
      this.disableOxygenPressureThreshold = settings.disableOxygenPressureThreshold || 0;
    }
    if (Object.prototype.hasOwnProperty.call(settings, 'disableAboveWaterCoverage')) {
      this.disableAboveWaterCoverage = settings.disableAboveWaterCoverage === true;
    }
    if (Object.prototype.hasOwnProperty.call(settings, 'waterCoverageThreshold')) {
      this.waterCoverageThreshold = Math.max(0, Math.min(settings.waterCoverageThreshold || 0, 1));
    }
    if (Object.prototype.hasOwnProperty.call(settings, 'waterCoverageDisableMode')) {
      this.applyLegacyWaterCoverageMode(settings.waterCoverageDisableMode);
    }
    if (Object.prototype.hasOwnProperty.call(settings, 'includeIceInWaterCoverage')) {
      this.includeIceInWaterCoverage = settings.includeIceInWaterCoverage === true;
    }
    if (Object.prototype.hasOwnProperty.call(settings, 'includeVaporInWaterCoverage')) {
      this.includeVaporInWaterCoverage = settings.includeVaporInWaterCoverage === true;
    }
    if (Object.prototype.hasOwnProperty.call(settings, 'disableAboveCo2Coverage')) {
      this.disableAboveCo2Coverage = settings.disableAboveCo2Coverage === true;
    }
    if (Object.prototype.hasOwnProperty.call(settings, 'co2CoverageThreshold')) {
      this.co2CoverageThreshold = Math.max(0, Math.min(settings.co2CoverageThreshold || 0, 1));
    }
    if (Object.prototype.hasOwnProperty.call(settings, 'co2CoverageDisableMode')) {
      this.co2CoverageDisableMode = settings.co2CoverageDisableMode || this.co2CoverageDisableMode;
    }
    if (Object.prototype.hasOwnProperty.call(settings, 'disableIfDiskworldHydrogenFillCovered')) {
      this.disableIfDiskworldHydrogenFillCovered = settings.disableIfDiskworldHydrogenFillCovered === true;
    }
    if (Object.prototype.hasOwnProperty.call(settings, 'waterImportTarget')) {
      this.waterImportTarget = normalizeWaterImportTarget(settings.waterImportTarget);
    }
    if (Object.prototype.hasOwnProperty.call(settings, 'materialImportTarget')) {
      this.materialImportTarget = normalizeMaterialImportTarget(settings.materialImportTarget);
    }
    if (Object.prototype.hasOwnProperty.call(settings, 'gasImportTarget')) {
      this.gasImportTarget = normalizeGasImportTarget(settings.gasImportTarget, this.getTargetAtmosphericResource());
    }
    if (Object.prototype.hasOwnProperty.call(settings, 'aerobrakingEnabled')) {
      this.aerobrakingEnabled = settings.aerobrakingEnabled === true;
    }
    if (!this.getTargetAtmosphericResource()) {
      this.disableAbovePressure = false;
      this.disablePressureThreshold = 0;
      this.disableAboveOxygenPressure = false;
      this.disableOxygenPressureThreshold = 0;
    }
  }

  saveState() {
    const state = {
      ...super.saveState(),
      disableAbovePressure: this.disableAbovePressure,
      disablePressureThreshold: this.disablePressureThreshold,
      disableAboveOxygenPressure: this.disableAboveOxygenPressure,
      disableOxygenPressureThreshold: this.disableOxygenPressureThreshold,
      disableAboveWaterCoverage: this.disableAboveWaterCoverage,
      waterCoverageThreshold: this.waterCoverageThreshold,
      includeIceInWaterCoverage: this.includeIceInWaterCoverage === true,
      includeVaporInWaterCoverage: this.includeVaporInWaterCoverage === true,
      disableAboveCo2Coverage: this.disableAboveCo2Coverage,
      co2CoverageThreshold: this.co2CoverageThreshold,
      co2CoverageDisableMode: this.co2CoverageDisableMode,
      disableIfDiskworldHydrogenFillCovered: this.disableIfDiskworldHydrogenFillCovered === true,
      pressureUnit: 'Pa',
      oxygenPressureUnit: 'Pa',
      waterImportTarget: this.waterImportTarget,
      materialImportTarget: this.materialImportTarget,
      gasImportTarget: this.gasImportTarget,
      aerobrakingEnabled: this.aerobrakingEnabled === true,
    };
    if (this.name === 'oreSpaceMining') {
      state.spaceshipReplicationEnabled = this.spaceshipReplicationEnabled !== false;
    }
    return state;
  }

  loadState(state) {
    super.loadState(state);
    this.spaceshipReplicationEnabled = state.spaceshipReplicationEnabled !== false;
    this.disableAbovePressure = state.disableAbovePressure || false;
    this.disablePressureThreshold = state.disablePressureThreshold || 0;
    this.disableAboveOxygenPressure = state.disableAboveOxygenPressure || false;
    this.disableOxygenPressureThreshold = state.disableOxygenPressureThreshold || 0;
    this.disableAboveWaterCoverage = state.disableAboveWaterCoverage ?? this.disableAboveWaterCoverage;
    if (Number.isFinite(state.waterCoverageThreshold)) {
      this.waterCoverageThreshold = Math.max(0, Math.min(state.waterCoverageThreshold, 1));
    }
    this.applyLegacyWaterCoverageMode(state.waterCoverageDisableMode);
    this.includeIceInWaterCoverage = this.includeIceInWaterCoverage === true || state.includeIceInWaterCoverage === true;
    this.includeVaporInWaterCoverage = state.includeVaporInWaterCoverage === true;
    this.disableAboveCo2Coverage = state.disableAboveCo2Coverage ?? this.disableAboveCo2Coverage;
    if (Number.isFinite(state.co2CoverageThreshold)) {
      this.co2CoverageThreshold = Math.max(0, Math.min(state.co2CoverageThreshold, 1));
    }
    this.co2CoverageDisableMode = state.co2CoverageDisableMode || this.co2CoverageDisableMode;
    this.disableIfDiskworldHydrogenFillCovered = state.disableIfDiskworldHydrogenFillCovered === true;
    this.pressureUnit = 'Pa';
    this.oxygenPressureUnit = 'Pa';
    this.waterImportTarget = normalizeWaterImportTarget(state.waterImportTarget || this.waterImportTarget);
    this.materialImportTarget = normalizeMaterialImportTarget(state.materialImportTarget || this.materialImportTarget);
    this.gasImportTarget = normalizeGasImportTarget(state.gasImportTarget || this.gasImportTarget, this.getTargetAtmosphericResource());
    this.aerobrakingEnabled = state.aerobrakingEnabled === true;
  }

  saveTravelState() {
    if (!gameSettings.preserveProjectSettingsOnTravel) {
      return {};
    }
    const state = {
      disableAbovePressure: this.disableAbovePressure,
      disablePressureThreshold: this.disablePressureThreshold,
      disableAboveOxygenPressure: this.disableAboveOxygenPressure,
      disableOxygenPressureThreshold: this.disableOxygenPressureThreshold,
      disableAboveWaterCoverage: this.disableAboveWaterCoverage,
      waterCoverageThreshold: this.waterCoverageThreshold,
      includeIceInWaterCoverage: this.includeIceInWaterCoverage === true,
      includeVaporInWaterCoverage: this.includeVaporInWaterCoverage === true,
      disableAboveCo2Coverage: this.disableAboveCo2Coverage,
      co2CoverageThreshold: this.co2CoverageThreshold,
      co2CoverageDisableMode: this.co2CoverageDisableMode,
      disableIfDiskworldHydrogenFillCovered: this.disableIfDiskworldHydrogenFillCovered === true,
      pressureUnit: 'Pa',
      oxygenPressureUnit: 'Pa',
      waterImportTarget: this.waterImportTarget,
      materialImportTarget: this.materialImportTarget,
      gasImportTarget: this.gasImportTarget,
      aerobrakingEnabled: this.aerobrakingEnabled === true,
    };
    if (this.name === 'oreSpaceMining') {
      state.spaceshipReplicationEnabled = this.spaceshipReplicationEnabled !== false;
    }
    return state;
  }

  loadTravelState(state = {}) {
    if (!gameSettings.preserveProjectSettingsOnTravel) {
      return;
    }
    this.spaceshipReplicationEnabled = state.spaceshipReplicationEnabled !== false;
    this.disableAbovePressure = !!state.disableAbovePressure;
    this.disablePressureThreshold = state.disablePressureThreshold ?? this.disablePressureThreshold;
    this.disableAboveOxygenPressure = !!state.disableAboveOxygenPressure;
    this.disableOxygenPressureThreshold = state.disableOxygenPressureThreshold ?? this.disableOxygenPressureThreshold;
    this.disableAboveWaterCoverage = state.disableAboveWaterCoverage ?? this.disableAboveWaterCoverage;
    this.waterCoverageThreshold = state.waterCoverageThreshold ?? this.waterCoverageThreshold;
    this.applyLegacyWaterCoverageMode(state.waterCoverageDisableMode);
    this.includeIceInWaterCoverage = this.includeIceInWaterCoverage === true || state.includeIceInWaterCoverage === true;
    this.includeVaporInWaterCoverage = state.includeVaporInWaterCoverage === true;
    this.disableAboveCo2Coverage = state.disableAboveCo2Coverage ?? this.disableAboveCo2Coverage;
    this.co2CoverageThreshold = state.co2CoverageThreshold ?? this.co2CoverageThreshold;
    this.co2CoverageDisableMode = state.co2CoverageDisableMode || this.co2CoverageDisableMode;
    this.disableIfDiskworldHydrogenFillCovered = state.disableIfDiskworldHydrogenFillCovered === true;
    this.pressureUnit = 'Pa';
    this.oxygenPressureUnit = 'Pa';
    this.waterImportTarget = normalizeWaterImportTarget(state.waterImportTarget || this.waterImportTarget);
    this.materialImportTarget = normalizeMaterialImportTarget(state.materialImportTarget || this.materialImportTarget);
    this.gasImportTarget = normalizeGasImportTarget(state.gasImportTarget || this.gasImportTarget, this.getTargetAtmosphericResource());
    if (Object.prototype.hasOwnProperty.call(state, 'aerobrakingEnabled')) {
      this.aerobrakingEnabled = state.aerobrakingEnabled === true;
    }
  }

  calculateSpaceshipGainPerShip() {
    if (this.isPlanetaryMassImportSelected()) {
      const resourceKey = this.getPlanetaryMassGainResourceKey();
      const resourceAmount = this.attributes.resourceGainPerShip?.colony?.metal || this.attributes.resourceGainPerShip?.colony?.silicon || 0;
      const capacity = this.getShipCapacity(resourceAmount);
      return resourceKey ? { underground: { [resourceKey]: capacity } } : {};
    }
    if (this.attributes.dynamicWaterImport && this.attributes.resourceGainPerShip?.surface?.ice) {
      const capacity = this.getShipCapacity(this.attributes.resourceGainPerShip.surface.ice);
      if (this.isAerobrakingActive()) {
        return { atmospheric: { atmosphericWater: capacity } };
      }
      if (this.waterImportTarget === 'spaceStorage') {
        return { spaceStorage: { liquidWater: capacity } };
      }
      if (this.isBooleanFlagSet('waterImportTargeting') && this.waterImportTarget !== 'surface') {
        return { colony: { water: capacity } };
      }
      const zones = getZones();
      const allBelow = zones.every(z => (terraforming?.temperature?.zones?.[z]?.value || 0) <= 273.15);
      const resource = allBelow ? 'ice' : 'liquidWater';
      return { surface: { [resource]: capacity } };
    }
    if (this.getPlanetaryMassImportResource() && this.materialImportTarget === 'spaceStorage') {
      const resource = this.attributes.resourceGainPerShip?.colony?.metal ? 'metal' : 'silicon';
      const amount = this.attributes.resourceGainPerShip?.colony?.[resource] || 0;
      return { spaceStorage: { [resource]: this.getShipCapacity(amount) } };
    }
    if (this.isGasStorageImportSelected()) {
      const gas = this.getTargetAtmosphericResource();
      const amount = this.attributes.resourceGainPerShip?.atmospheric?.[gas] || 0;
      return { spaceStorage: { [gas]: this.getShipCapacity(amount) } };
    }
    if (this.isHydrogenColonyImportSelected()) {
      const amount = this.attributes.resourceGainPerShip?.atmospheric?.hydrogen || 0;
      return { colony: { colonyHydrogen: this.getShipCapacity(amount) } };
    }
    return super.calculateSpaceshipGainPerShip();
  }

  calculateSpaceshipTotalResourceGain(perSecond = false) {
    if (this.attributes.dynamicWaterImport && this.attributes.resourceGainPerShip?.surface?.ice) {
      const gainPerShip = this.calculateSpaceshipGainPerShip();
      const category = gainPerShip.colony
        ? 'colony'
        : (gainPerShip.surface
          ? 'surface'
          : (gainPerShip.atmospheric ? 'atmospheric' : (gainPerShip.spaceStorage ? 'spaceStorage' : null)));
      if (!category || !gainPerShip[category]) {
        return super.calculateSpaceshipTotalResourceGain(perSecond);
      }
      const resource = Object.keys(gainPerShip[category])[0];
      if (!resource) {
        return super.calculateSpaceshipTotalResourceGain(perSecond);
      }
      const multiplier = perSecond
        ? this.getActiveShipCount()
          * getSpaceAccessThroughputFraction(this)
          * (1000 / (this.getShipOperationDuration ? this.getShipOperationDuration() : this.getEffectiveDuration()))
        : 1;
      return { [category]: { [resource]: gainPerShip[category][resource] * multiplier } };
    }
    return super.calculateSpaceshipTotalResourceGain(perSecond);
  }

  estimateProductionRateCostAndGain(deltaTime = 1000, applyRates = true, productivity = 1) {
    const material = this.getPlanetaryMassImportResource();
    if (!material || !this.isActive || !this.isContinuous() || this.isBlockedByPulsarStorm()) {
      return null;
    }

    const context = this.getContinuousOperationContext(deltaTime, productivity);
    if (context.fraction <= 0 || context.totalTransportCount <= 0) {
      return { cost: {}, gain: {} };
    }

    const totals = { cost: {}, gain: {} };
    const costPerShip = this.calculateSpaceshipCost();
    for (const category in costPerShip) {
      for (const resource in costPerShip[category]) {
        if (this.ignoreCostForResource && this.ignoreCostForResource(category, resource)) {
          continue;
        }
        const count = this.getContinuousCostCountForResource(category, resource, context);
        const amount = costPerShip[category][resource] * count * context.fraction * productivity;
        this.addAmountToResourceMap(totals.cost, category, resource, amount);
      }
    }

    const gainPerShip = this.calculateSpaceshipGainPerShip() || {};
    const gainCount = this.getContinuousGainCount(context);
    for (const category in gainPerShip) {
      for (const resource in gainPerShip[category]) {
        const amount = gainPerShip[category][resource] *
          gainCount *
          context.fraction *
          context.successChance *
          context.productivity;
        this.addAmountToResourceMap(totals.gain, category, resource, amount);
      }
    }
    if (this.applyMetalCostPenalty) {
      const metalPenalty = (costPerShip.colony?.metal || 0) *
        gainCount *
        context.fraction *
        context.successChance *
        context.productivity;
      this.applyMetalCostPenalty(totals.gain, metalPenalty);
    }

    if (applyRates) {
      const seconds = deltaTime / 1000;
      if (seconds > 0) {
        const costLabel = this.getCostRateLabel();
        for (const category in totals.cost) {
          for (const resource in totals.cost[category]) {
            resources[category][resource].modifyRate(
              -(totals.cost[category][resource] / seconds),
              costLabel,
              'project'
            );
          }
        }
        const gainLabel = this.getExportRateLabel(this.attributes.spaceMining ? 'Spaceship Mining' : 'Spaceship Export');
        for (const category in totals.gain) {
          for (const resource in totals.gain[category]) {
            resources[category][resource].modifyRate(
              totals.gain[category][resource] / seconds,
              gainLabel,
              'project'
            );
          }
        }
      }
    }

    return totals;
  }

  applyColonyResourceImport(resourceName, amount, accumulatedChanges = null, accumulatedSpecialChanges = null, options = {}) {
    const resource = resources.colony[resourceName];
    const allowOverflow = options.allowOverflow === true;
    const deferOverflow = options.deferOverflow === true;
    const specialChangeKey = options.specialChangeKey;

    if (accumulatedChanges && (allowOverflow || deferOverflow)) {
      if (!accumulatedChanges.colony) accumulatedChanges.colony = {};
      accumulatedChanges.colony[resourceName] = (accumulatedChanges.colony[resourceName] || 0) + amount;
      if (specialChangeKey) {
        accumulatedSpecialChanges[specialChangeKey] =
          (accumulatedSpecialChanges[specialChangeKey] || 0) + amount;
      }
      return 0;
    }

    if (!accumulatedChanges && deferOverflow) {
      const previousValue = resource.value;
      resource.value += amount;
      if (!resource.hasCap) {
        return 0;
      }
      const limit = previousValue >= resource.cap ? previousValue : resource.cap;
      const overflow = Math.max(0, resource.value - limit);
      resource.value -= overflow;
      return overflow;
    }

    const pending = accumulatedChanges?.colony?.[resourceName] || 0;
    const current = resource.value + pending;
    const limit = resource.hasCap
      ? (allowOverflow ? current + amount : (current >= resource.cap ? current : resource.cap))
      : current + amount;
    const available = Math.max(0, limit - current);
    const toColony = Math.min(amount, available);
    if (toColony > 0) {
      if (accumulatedChanges) {
        if (!accumulatedChanges.colony) accumulatedChanges.colony = {};
        accumulatedChanges.colony[resourceName] = (accumulatedChanges.colony[resourceName] || 0) + toColony;
      } else {
        resource.value += toColony;
      }
    }
    if (accumulatedSpecialChanges && allowOverflow && specialChangeKey) {
      accumulatedSpecialChanges[specialChangeKey] =
        (accumulatedSpecialChanges[specialChangeKey] || 0) + amount;
    }
    return amount - toColony;
  }

  applyPlanetaryMassImport(material, amount, accumulatedSpecialChanges = null) {
    if (!(amount > 0)) {
      return;
    }
    const sourceLabel = this.getExportRateLabel(this.attributes.spaceMining ? 'Spaceship Mining' : 'Spaceship Export');
    if (accumulatedSpecialChanges) {
      accumulateSpecialPlanetaryMassImport(accumulatedSpecialChanges, sourceLabel, material, amount, false, 'project');
      return;
    }
    addDynamicWorldPlanetaryMaterial(terraforming, material, amount);
    modifyPlanetaryMassRate(amount, sourceLabel);
    terraforming.refreshDynamicWorldGeometry(currentPlanetParameters);
    reconcileLandResourceValue();
  }

  getContinuousGainScaleLimit(context, gainBase, accumulatedChanges = null, productivity = 1) {
    let ratio = super.getContinuousGainScaleLimit(context, gainBase, accumulatedChanges, productivity);
    if (this.attributes.dynamicWaterImport && gainBase.atmospheric?.atmosphericWater) {
      const desired = gainBase.atmospheric.atmosphericWater
        * context.fraction
        * context.successChance
        * productivity;
      const remaining = this.getImportLimitRemainingForDelivery(
        'liquidWater',
        'atmospheric',
        'atmosphericWater',
        accumulatedChanges
      );
      const waterRatio = desired > 0 ? Math.max(0, Math.min(1, remaining / desired)) : 1;
      if (waterRatio < 1) {
        resources.atmospheric.atmosphericWater.automationLimited = true;
      }
      ratio = Math.min(ratio, waterRatio);
    }
    if (gainBase.spaceStorage) {
      const spaceStorageProject = projectManager.projects?.spaceStorage;
      if (spaceStorageProject) {
        const gainRatio = context.fraction * context.successChance * productivity;
        if (gainRatio > 0 && spaceStorageProject.computeStorageIntakePlan) {
          const intakePlan = spaceStorageProject.computeStorageIntakePlan(
            gainBase.spaceStorage,
            accumulatedChanges,
            gainRatio
          );
          ratio = Math.min(ratio, intakePlan.ratio);
          intakePlan.limitedResources.forEach((resourceKey) => {
            resources.spaceStorage[resourceKey].automationLimited = true;
          });
        }
      }
    }
    const hasMonitoring = this.isBooleanFlagSet('atmosphericMonitoring');
    if (!hasMonitoring || !this.disableAbovePressure || !gainBase.atmospheric || !this.isAtmosphericImportTargetSelected()) {
      return ratio;
    }

    const gas = this.getTargetAtmosphericResource();
    if (!gas || !gainBase.atmospheric[gas]) {
      return ratio;
    }

    const desired = gainBase.atmospheric[gas] * context.fraction * context.successChance * productivity;
    if (desired <= 0) {
      return ratio;
    }

    const deltaTime = context.duration * context.fraction * context.successChance;
    const currentAmount = resources.atmospheric[gas].value + (accumulatedChanges?.atmospheric?.[gas] || 0);
    const maxMass = this.getPressureLimitMass(this.disablePressureThreshold);
    const gasLifeConsumption = this.getAtmosphericNeedForGas(gas, deltaTime, accumulatedChanges);
    const safetyMargin = gasLifeConsumption > 0 ? 1 : 0;
    const remaining = Math.max(0, Math.max(0, maxMass - currentAmount) + gasLifeConsumption - safetyMargin);
    const pressureRatio = Math.max(0, Math.min(1, remaining / desired));
    if (pressureRatio < 1) {
      resources.atmospheric[gas].automationLimited = true;
    }
    ratio = Math.min(ratio, pressureRatio);
    return ratio;
  }

  estimateProductivityCostAndGain(deltaTime = 1000) {
    const totals = super.estimateProductivityCostAndGain(deltaTime);
    if (!this.isActive || !this.isContinuous()) {
      return totals;
    }

    const context = this.getContinuousOperationContext(deltaTime, 1);
    if (context.fraction <= 0 || context.totalTransportCount <= 0) {
      return totals;
    }

    const gainBase = {};
    const gainPerShip = this.calculateSpaceshipGainPerShip() || {};
    const gainCount = this.getContinuousGainCount(context);
    for (const category in gainPerShip) {
      gainBase[category] = {};
      for (const resource in gainPerShip[category]) {
        gainBase[category][resource] = gainPerShip[category][resource] * gainCount;
      }
    }
    if (this.applyMetalCostPenalty) {
      const costPerShip = this.calculateSpaceshipCost();
      const metalPenalty = (costPerShip.colony?.metal || 0) * gainCount;
      this.applyMetalCostPenalty(gainBase, metalPenalty);
    }

    const usefulRatio = Math.max(
      0,
      Math.min(1, this.getContinuousGainScaleLimit(context, gainBase, null, 1))
    );
    for (const category in totals.cost) {
      for (const resource in totals.cost[category]) {
        totals.cost[category][resource] *= usefulRatio;
      }
    }
    return totals;
  }

  applySpaceshipResourceGain(gain, fraction, accumulatedChanges = null, productivity = 1, accumulatedSpecialChanges = null) {
    const hasMonitoring = this.isBooleanFlagSet('atmosphericMonitoring');
    if (this.exceedsCo2CoverageLimit(hasMonitoring)) {
      resources.surface.liquidCO2.automationLimited = true;
      return;
    }
    if (this.attributes.dynamicWaterImport && gain.atmospheric?.atmosphericWater) {
      const scale = fraction * productivity;
      const desired = gain.atmospheric.atmosphericWater * scale;
      const remaining = this.getImportLimitRemainingForDelivery(
        'liquidWater',
        'atmospheric',
        'atmosphericWater',
        accumulatedChanges
      );
      const applied = Math.min(desired, remaining);
      if (applied < desired) {
        resources.atmospheric.atmosphericWater.automationLimited = true;
      }
      if (!(applied > 0)) {
        return;
      }
      gain.atmospheric.atmosphericWater = scale > 0 ? applied / scale : 0;
      terraforming.applyAerobrakingHeat(applied, accumulatedSpecialChanges);
      super.applySpaceshipResourceGain(gain, fraction, accumulatedChanges, productivity, accumulatedSpecialChanges);
      return;
    }
    if (this.attributes.dynamicWaterImport && (gain.surface || gain.colony)) {
      const entry = gain.colony || gain.surface;
      const resourceName = Object.keys(entry)[0];
      const zones = getZones();
      const temps = terraforming?.temperature?.zones || {};
      const allBelow = zones.every(z => (temps[z]?.value || 0) <= 273.15);
      let amount = entry[resourceName] * fraction * productivity;
      if (this.isBooleanFlagSet('waterImportTargeting') && this.waterImportTarget !== 'surface') {
        if (this.waterImportTarget === 'colonyAndSpaceStorage') {
          if (accumulatedChanges) {
            this.applyColonyResourceImport(
              'water',
              amount,
              accumulatedChanges,
              accumulatedSpecialChanges,
              {
                allowOverflow: true,
                specialChangeKey: 'colonyWaterOverflowToSpaceStorage'
              }
            );
          } else {
            const overflow = this.applyColonyResourceImport('water', amount, null, null, { deferOverflow: true });
            if (overflow > 0) {
              const scale = fraction * productivity;
              const storageGain = { spaceStorage: { liquidWater: scale > 0 ? overflow / scale : 0 } };
              this.applySpaceshipResourceGain(storageGain, fraction, null, productivity, accumulatedSpecialChanges);
            }
          }
          return;
        }
        const importWithoutOverflow = this.waterImportTarget === 'colonyOnly';
        const colonyCapacity = this.waterImportTarget === 'colony'
          ? this.getColonyResourceCapacityRemaining('water', accumulatedChanges)
          : Infinity;
        if (!importWithoutOverflow && this.shouldWaterCoverageLimitBlockImport(amount, hasMonitoring, accumulatedChanges)) {
          const colonyAmount = Math.min(amount, colonyCapacity);
          if (colonyAmount > 0) {
            this.applyColonyResourceImport(
              'water',
              colonyAmount,
              accumulatedChanges,
              null,
              { allowOverflow: false }
            );
          }
          const surfaceResource = allBelow ? 'ice' : 'liquidWater';
          resources.surface[surfaceResource].automationLimited = true;
          return;
        }
        this.applyColonyResourceImport(
          'water',
          amount,
          accumulatedChanges,
          importWithoutOverflow ? accumulatedSpecialChanges : null,
          {
            allowOverflow: !!accumulatedChanges && (this.waterImportTarget === 'colony' || importWithoutOverflow),
            specialChangeKey: importWithoutOverflow ? 'colonyWaterNoOverflow' : null
          }
        );
        return;
      }
      if (this.shouldWaterCoverageLimitBlockImport(amount, hasMonitoring, accumulatedChanges)) {
        const surfaceResource = allBelow ? 'ice' : 'liquidWater';
        resources.surface[surfaceResource].automationLimited = true;
        return;
      }
      const surfaceResource = (allBelow || resourceName === 'ice') ? 'ice' : 'liquidWater';
      if (accumulatedChanges) {
        if (this.isAerobrakingActive()) {
          terraforming.applyAerobrakingHeat(amount, accumulatedSpecialChanges);
        }
        accumulatedChanges.surface[surfaceResource] = (accumulatedChanges.surface[surfaceResource] || 0) + amount;
      } else {
        if (this.isAerobrakingActive()) {
          terraforming.applyAerobrakingHeat(amount);
        }
        resources.surface[surfaceResource].value += amount;
        terraforming.distributeSurfaceChangesToZones({ [surfaceResource]: amount });
      }
      return;
    }
    if (this.isHydrogenColonyImportSelected() && gain.colony?.colonyHydrogen) {
      const amount = gain.colony.colonyHydrogen * fraction * productivity;
      const importWithoutOverflow = this.gasImportTarget === 'colonyOnly';
      if (this.gasImportTarget === 'colonyAndSpaceStorage' && accumulatedChanges) {
        this.applyColonyResourceImport(
          'colonyHydrogen',
          amount,
          accumulatedChanges,
          accumulatedSpecialChanges,
          {
            allowOverflow: true,
            specialChangeKey: 'colonyHydrogenOverflowToSpaceStorage'
          }
        );
        return;
      }
      if (this.gasImportTarget === 'colonyAndSpaceStorage') {
        const overflow = this.applyColonyResourceImport(
          'colonyHydrogen',
          amount,
          null,
          null,
          { deferOverflow: true }
        );
        if (overflow > 0) {
          const scale = fraction * productivity;
          const storageGain = { spaceStorage: { hydrogen: scale > 0 ? overflow / scale : 0 } };
          this.applySpaceshipResourceGain(storageGain, fraction, null, productivity, accumulatedSpecialChanges);
        }
        return;
      }
      this.applyColonyResourceImport(
        'colonyHydrogen',
        amount,
        accumulatedChanges,
        importWithoutOverflow ? accumulatedSpecialChanges : null,
        {
          allowOverflow: !!accumulatedChanges && (this.gasImportTarget === 'colony' || importWithoutOverflow),
          specialChangeKey: importWithoutOverflow ? 'colonyHydrogenNoOverflow' : null
        }
      );
      return;
    }
    if (this.isMaterialColonyAndSpaceStorageImportSelected()) {
      const material = this.getPlanetaryMassImportResource();
      if (!material || !gain.colony?.[material]) {
        return;
      }
      const amount = gain.colony[material] * fraction * productivity;
      if (accumulatedChanges) {
        this.applyColonyResourceImport(
          material,
          amount,
          accumulatedChanges,
          accumulatedSpecialChanges,
          {
            allowOverflow: true,
            specialChangeKey: material === 'metal'
              ? 'colonyMetalOverflowToSpaceStorage'
              : 'colonySiliconOverflowToSpaceStorage'
          }
        );
      } else {
        const overflow = this.applyColonyResourceImport(material, amount, null, null, { deferOverflow: true });
        if (overflow > 0) {
          const scale = fraction * productivity;
          const storageGain = { spaceStorage: { [material]: scale > 0 ? overflow / scale : 0 } };
          this.applySpaceshipResourceGain(storageGain, fraction, null, productivity, accumulatedSpecialChanges);
        }
      }
      return;
    }
    if (this.isMaterialColonyAndPlanetaryMassImportSelected()) {
      const material = this.getPlanetaryMassImportResource();
      if (!material || !gain.colony?.[material]) {
        return;
      }
      const amount = gain.colony[material] * fraction * productivity;
      if (accumulatedChanges) {
        this.applyColonyResourceImport(material, amount, accumulatedChanges, null, { deferOverflow: true });
        const sourceLabel = this.getExportRateLabel(this.attributes.spaceMining ? 'Spaceship Mining' : 'Spaceship Export');
        accumulateMaterialOverflowToPlanetaryMass(accumulatedSpecialChanges, sourceLabel, material, amount);
      } else {
        const overflow = this.applyColonyResourceImport(material, amount, null, null, { deferOverflow: true });
        this.applyPlanetaryMassImport(material, overflow);
      }
      return;
    }
    if (this.isPlanetaryMassImportSelected() && gain.underground?.planetaryMass) {
      const material = this.getPlanetaryMassImportResource();
      if (!material) {
        return;
      }
      const amount = gain.underground.planetaryMass * fraction * productivity;
      this.applyPlanetaryMassImport(material, amount, accumulatedSpecialChanges);
      return;
    }
    if (!this.applyingContinuousPlanGain && hasMonitoring && this.disableAbovePressure && this.isAtmosphericImportTargetSelected() && gain.atmospheric) {
      const gas = this.getTargetAtmosphericResource();
      const entry = gain.atmospheric;
      const duration = this.getShipOperationDuration ? this.getShipOperationDuration() : this.getEffectiveDuration();
      const deltaTime = this.isContinuous() ? fraction * duration : 0;
      const currentAmount = resources.atmospheric[gas].value + (accumulatedChanges?.atmospheric?.[gas] || 0);
      const maxMass = this.getPressureLimitMass(this.disablePressureThreshold);
      const gasLifeConsumption = this.getAtmosphericNeedForGas(gas, deltaTime, accumulatedChanges);
      const safetyMargin = gasLifeConsumption > 0 ? 1 : 0;
      const remaining = Math.max(0, Math.max(0, maxMass - currentAmount) + gasLifeConsumption - safetyMargin);
      const desired = entry[gas] * fraction * productivity;
      const applied = Math.min(desired, remaining);
      if (applied < desired) {
        resources.atmospheric[gas].automationLimited = true;
      }
      if (applied <= 0) {
        delete entry[gas];
        if (Object.keys(entry).length === 0) {
          delete gain.atmospheric;
        }
      } else {
        const scale = fraction * productivity;
        entry[gas] = scale > 0 ? applied / scale : 0;
      }
    }
    if (this.isAerobrakingActive() && gain.atmospheric) {
      const gas = this.getTargetAtmosphericResource();
      const amount = (gain.atmospheric[gas] || 0) * fraction * productivity;
      terraforming.applyAerobrakingHeat(amount, accumulatedSpecialChanges);
    }
    if (gain.spaceStorage) {
      const spaceStorageProject = projectManager.projects?.spaceStorage;
      if (spaceStorageProject && spaceStorageProject.computeStorageIntakePlan) {
        const scale = fraction * productivity;
        const intakePlan = spaceStorageProject.computeStorageIntakePlan(
          gain.spaceStorage,
          accumulatedChanges,
          scale
        );
        for (const resourceKey in gain.spaceStorage) {
          const allowed = intakePlan.allowedByResource[resourceKey] || 0;
          if (!(allowed > 0)) {
            delete gain.spaceStorage[resourceKey];
            continue;
          }
          gain.spaceStorage[resourceKey] = scale > 0 ? (allowed / scale) : 0;
        }
        intakePlan.limitedResources.forEach((resourceKey) => {
          resources.spaceStorage[resourceKey].automationLimited = true;
        });
        if (!Object.keys(gain.spaceStorage).length) delete gain.spaceStorage;
      }
    }
    super.applySpaceshipResourceGain(gain, fraction, accumulatedChanges, productivity, accumulatedSpecialChanges);
  }
}

// Expose constructor globally for browser usage
if (typeof globalThis !== 'undefined') {
  globalThis.SpaceMiningProject = SpaceMiningProject;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = SpaceMiningProject;
}

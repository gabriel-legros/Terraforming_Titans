// rwgUI.js

// Guard flags
let rwgUIInitialized = false;
const equilibratedWorlds = new Set();
let historyContainerEl;
let historyListEl;
let historyCollapsed = false;
let historyData = [];
let lastHistoryState = '';
let historyHeaderRowEl;
let historyRowEls = [];
const RWG_HISTORY_ROW_LIMIT = 10;
let rwgSeedEl;
let rwgTargetEl;
let rwgTypeEl;
let rwgOrbitEl;
let rwgHazardEl;
let rwgHazardListEl;
let rwgHazardItemsEl;
let rwgHazardItems = {};
let rwgHazardListOrder = [];
let rwgResultEl;
let rwgResultSeedEl;
let rwgTravelBtnEl;
let rwgDominionEl;
let rwgDominionLoreBtnEl;
let rwgDominionInfoEl;
let rwgEquilibrateInfoEl;
let rwgDynamicMassEl;
let rwgDynamicMassRowEl;
let rwgDynamicMassInfoEl;
let rwgSettingsCardEl;
let rwgDominionLoreOverlayEl;
let rwgDominionLoreListEl;
let rwgDominionLoreTextEl;
let rwgDominionLoreRewardStatusEl;
let rwgDominionLoreRewardDescriptionEl;
let rwgDominionLoreBodyTextEl;
let rwgDominionLoreCloseBtnEl;
let rwgDominionLoreItems = {};
let rwgDominionLoreOrder = [];
let rwgSelectedDominion = 'human';
let rwgOrbitStateSignature = '';

if (!globalThis.__rwgGravityHelpers) {
  globalThis.__rwgGravityHelpers = {};
}

var rwgGravityHelpers = globalThis.__rwgGravityHelpers;

if (!rwgGravityHelpers.constants) {
  rwgGravityHelpers.constants = {
    linearThreshold: 10,
    linearRate: 0.1,
    exponentialThreshold: 20,
    exponentialInterval: 10,
    multiplierCap: 1e12
  };
}

if (!rwgGravityHelpers.roundTo) {
  rwgGravityHelpers.roundTo = (value, decimals) => {
    const factor = Math.pow(10, decimals);
    return Math.round(value * factor) / factor;
  };
}

if (!rwgGravityHelpers.calculateGravityCostMultiplier) {
  rwgGravityHelpers.calculateGravityCostMultiplier = (gravity) => {
    if (!Number.isFinite(gravity)) return 1;
    const constants = rwgGravityHelpers.constants;
    const linearExcess = Math.max(0, gravity - constants.linearThreshold);
    const linearIncrease = linearExcess * constants.linearRate;
    let exponentialIncrease = 0;
    if (gravity > constants.exponentialThreshold) {
      const exponent = (gravity - constants.exponentialThreshold) / constants.exponentialInterval;
      exponentialIncrease = Math.pow(2, exponent) - 1;
    }
    return Math.min(constants.multiplierCap, 1 + linearIncrease + exponentialIncrease);
  };
}

if (!rwgGravityHelpers.createGravityWarning) {
  rwgGravityHelpers.createGravityWarning = (gravity, fmt, options = {}) => {
    const constants = rwgGravityHelpers.constants;
    if (!Number.isFinite(gravity) || gravity <= constants.linearThreshold) return '';
    const { includeFlavor = false } = options;
    const happinessPenalty = Math.min((gravity - constants.linearThreshold) * 5, 100);
    const costMultiplier = rwgGravityHelpers.calculateGravityCostMultiplier(gravity);
    const costIncrease = Math.max(0, (costMultiplier - 1) * 100);
    const flavor = includeFlavor ? getRwgUiText('gravity.flavor', 'Humans and their bodies are very sensitive to high gravity. ') : '';
    const happinessLine = `${flavor}${getRwgUiText('gravity.happinessLine', 'Every m/s² above 10 reduces happiness by 5%, up to a 100% reduction.')}`;
    const costLine = gravity > constants.exponentialThreshold
      ? getRwgUiText('gravity.costLineExponential', 'Construction costs climb 10% per m/s² above 10 and gain an exponential surcharge that doubles every additional 10 m/s² beyond 20.')
      : getRwgUiText('gravity.costLineLinear', 'Construction costs climb 10% per m/s² above 10.');
    const happinessText = fmt(rwgGravityHelpers.roundTo(happinessPenalty, 2), false, 2);
    const costText = fmt(rwgGravityHelpers.roundTo(costIncrease, 2), false, 2);
    const penaltyLine = getRwgUiText(
      'gravity.penaltyLine',
      'This world imposes a {happiness}% happiness penalty and adds {cost}% to all building and colony costs.',
      { happiness: happinessText, cost: costText }
    );
    const severityClass = gravity >= 20 ? 'rwg-gravity-warning-high' : 'rwg-gravity-warning-medium';
    return createAttachedTooltipIconMarkup(`${happinessLine} ${costLine} ${penaltyLine}`, `rwg-gravity-warning ${severityClass}`);
  };
}

var calculateGravityCostMultiplier = rwgGravityHelpers.calculateGravityCostMultiplier;
var createGravityWarning = rwgGravityHelpers.createGravityWarning;

const hazardDisplayNames = {
  hazardousBiomass: 'Hazardous Biomass',
  garbage: 'Garbage',
  kessler: 'Kessler Skies',
  pulsar: 'Pulsar',
  debrisDisk: 'Debris Disk'
};
const dominionDisplayNames = { human: 'Human', gabbagian: 'Gabbagian', ammonia: 'Fritizian', oommaa: 'Oommaa', klishy: 'Klishy', kerati: 'Kerati', shrilek: 'Shrilek', vanadophore: 'Vanadophore', yggies: 'Yggie', shiivert: 'Shiivert', random: 'Random' };
const RWG_DOMINION_RANDOM = 'random';
const HAZARD_MODE_NONE = 'none';
const HAZARD_MODE_ENABLED = 'hazards';
const RWG_EQUILIBRATION_FASTEST_TERRAFORM_SKIP_SECONDS = 60;

function getRwgText(path, fallback, vars) {
  try {
    return t(path, vars, fallback);
  } catch (error) {
    if (!vars) return fallback;
    let text = fallback;
    Object.keys(vars).forEach((key) => {
      text = text.replaceAll(`{${key}}`, String(vars[key]));
    });
    return text;
  }
}

function getRwgUiText(path, fallback, vars) {
  return getRwgText(`ui.rwg.${path}`, fallback, vars);
}

function getSpecialSeedLocalizationText(path, fallback, vars) {
  if (!path) {
    return fallback;
  }
  return t(path, vars, fallback);
}

function getSpecialSeedDisplayName(result) {
  const seedKey = result?.specialSeedKey || result?.merged?.rwgMeta?.specialSeedKey || '';
  const fallback = result?.merged?.name || result?.name || getRwgUiText('details.generatedWorld', 'Generated World');
  return seedKey ? getSpecialSeedLocalizationText(`catalogs.specialSeeds.${seedKey}.name`, fallback) : fallback;
}

function attachRwgWorldRenameControl(result, seedUsed) {
  const container = rwgResultEl?.querySelector('.rwg-world-name');
  const seed = String(result?.seedString || seedUsed || '');
  if (!container || !seed) return;
  const fallbackName = getSpecialSeedDisplayName(result);
  const savedName = spaceManager.randomWorldStatuses[seed]?.name;
  container.querySelector('.artificial-history-name-text').textContent = savedName || fallbackName;
  attachRandomWorldRenameControl(container, seed, fallbackName);
}

function getSpecialSeedEffectDescription(entry) {
  const fallback = entry?.description || entry?.label || entry?.name || entry?.id || '';
  if (entry?.descriptionKey) {
    return getSpecialSeedLocalizationText(entry.descriptionKey, fallback);
  }
  if (entry?.labelKey) {
    return getSpecialSeedLocalizationText(entry.labelKey, fallback);
  }
  return fallback;
}

function getRwgHazardDisplayName(id) {
  const fallback = hazardDisplayNames[id] || getRwgText(`resources.surface.${id}.name`, id);
  return getRwgUiText(`hazards.names.${id}`, fallback);
}

function getRwgDominionDisplayName(id) {
  return getRwgUiText(`dominions.${id}`, dominionDisplayNames[id] || id);
}

function escapeTooltipAttribute(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function createAttachedTooltipIconMarkup(text, extraClass = '') {
  const classes = extraClass ? `info-tooltip-icon ${extraClass}` : 'info-tooltip-icon';
  return `<span class="${classes}" data-rwg-tooltip="${escapeTooltipAttribute(text)}">&#9432;</span>`;
}

function attachOrUpdateDynamicTooltip(iconElement, text, whiteSpace = '') {
  if (!iconElement) return null;
  const existing = iconElement.querySelector('.dynamic-tooltip');
  if (existing) {
    existing.textContent = text;
    existing.style.whiteSpace = whiteSpace || '';
    return existing;
  }
  const tooltip = attachDynamicInfoTooltip(iconElement, text);
  if (tooltip && whiteSpace) tooltip.style.whiteSpace = whiteSpace;
  return tooltip;
}

function attachPendingRwgTooltips(root) {
  if (!root) return;
  root.querySelectorAll('[data-rwg-tooltip]').forEach((icon) => {
    attachOrUpdateDynamicTooltip(icon, icon.dataset.rwgTooltip || '');
  });
}

function normalizeHazardList(source) {
  if (Array.isArray(source)) {
    return source
      .map((entry) => String(entry).trim())
      .filter((entry) => entry && entry !== 'none' && entry !== 'auto');
  }
  if (source && source.constructor === Object) {
    return Object.keys(source)
      .map((entry) => String(entry).trim())
      .filter((entry) => entry && entry !== 'none' && entry !== 'auto');
  }
  const text = String(source || '').trim();
  if (!text || text === 'none' || text === 'auto') return [];
  return text.split(',')
    .map((entry) => String(entry).trim())
    .filter((entry) => entry && entry !== 'none' && entry !== 'auto');
}

function formatHazardList(hazards) {
  const list = normalizeHazardList(hazards);
  if (!list.length) return '';
  return list.join(',');
}

function getCheckedHazards() {
  return rwgHazardListOrder
    .filter((id) => rwgHazardItems[id] && rwgHazardItems[id].input.checked)
    .map((id) => id);
}

function getPersistedHazardSelection() {
  const checked = getCheckedHazards();
  if (checked.length) return checked;
  let mgr = null;
  try { mgr = rwgManager; } catch (_) { mgr = null; }
  if (mgr && typeof mgr.getEnabledHazards === 'function') {
    return normalizeHazardList(mgr.getEnabledHazards());
  }
  return [];
}

function getSelectedHazards() {
  if (rwgHazardEl.value !== HAZARD_MODE_ENABLED) return [];
  return getCheckedHazards();
}

function setSelectedHazards(hazards) {
  const selection = new Set(normalizeHazardList(hazards));
  rwgHazardListOrder.forEach((id) => {
    const entry = rwgHazardItems[id];
    if (entry) entry.input.checked = selection.has(id);
  });
}

function syncEnabledHazards() {
  let mgr = null;
  try { mgr = rwgManager; } catch (_) { mgr = null; }
  if (mgr && mgr.setEnabledHazards) {
    mgr.setEnabledHazards(getSelectedHazards());
  }
}

function refreshDominionSelect() {
  if (!rwgDominionEl || !rwgDominionLoreBtnEl || !rwgDominionLoreOverlayEl) {
    return;
  }
  const dominionsUnlocked = rwgManager.isFeatureUnlocked('dominions');
  if (!dominionsUnlocked) {
    rwgDominionEl.style.display = 'none';
    rwgDominionLoreBtnEl.style.display = 'none';
    if (rwgDominionInfoEl) rwgDominionInfoEl.style.display = 'none';
    rwgDominionLoreOverlayEl.style.display = 'none';
    return;
  }
  rwgDominionLoreBtnEl.style.display = '';
  if (rwgDominionInfoEl) rwgDominionInfoEl.style.display = '';
  const dominions = rwgManager.getAvailableDominions();
  const entries = rwgManager.getDominionOrder()
    .map((id) => {
      const unlocked = rwgManager.isDominionUnlocked(id);
      const requirementLabel = rwgManager.getDominionUnlockLabel(id);
      return {
        id,
        unlocked,
        requirementLabel,
        show: unlocked || requirementLabel
      };
    })
    .filter((entry) => entry.show);
  entries.push({
    id: RWG_DOMINION_RANDOM,
    unlocked: true,
    requirementLabel: '',
    show: true
  });
  const signature = entries
    .map((entry) => `${entry.id}:${entry.unlocked ? 'open' : 'locked'}`)
    .join(',');
  const selected = dominions.includes(rwgSelectedDominion) || rwgSelectedDominion === RWG_DOMINION_RANDOM
    ? rwgSelectedDominion
    : dominions[0];
  rwgSelectedDominion = selected;
  if (rwgDominionEl.dataset.lastDominionList !== signature) {
    while (rwgDominionEl.options.length < entries.length) {
      rwgDominionEl.appendChild(document.createElement('option'));
    }
    while (rwgDominionEl.options.length > entries.length) {
      rwgDominionEl.removeChild(rwgDominionEl.options[rwgDominionEl.options.length - 1]);
    }
    entries.forEach((entry, index) => {
      const opt = rwgDominionEl.options[index];
      if (opt.value !== entry.id) opt.value = entry.id;
      const displayName = getRwgDominionDisplayName(entry.id);
      const locked = !entry.unlocked;
      const label = locked && entry.requirementLabel
        ? `${displayName} (${entry.requirementLabel})`
        : displayName;
      const text = getRwgUiText('controls.dominionOption', 'Dominion: {value}', { value: label });
      if (opt.textContent !== text) opt.textContent = text;
      opt.disabled = locked;
    });
    rwgDominionEl.dataset.lastDominionList = signature;
  }
  rwgDominionEl.value = selected;
  rwgDominionEl.style.display = entries.length > 1 ? '' : 'none';
}

function initializeDominionLoreOverlay() {
  const overlay = document.createElement('div');
  overlay.id = 'rwg-dominion-lore-overlay';
  overlay.className = 'rwg-lore-overlay';
  overlay.style.display = 'none';

  const win = document.createElement('div');
  win.className = 'rwg-lore-window';

  const header = document.createElement('div');
  header.className = 'rwg-lore-header';
  const title = document.createElement('div');
  title.className = 'rwg-lore-title';
  title.textContent = getRwgText('ui.rwg.dominionLore.title', 'Dominion Lore');
  const closeBtn = document.createElement('button');
  closeBtn.id = 'rwg-dominion-lore-close';
  closeBtn.className = 'rwg-btn';
  closeBtn.textContent = getRwgText('ui.rwg.dominionLore.close', 'Close');
  header.appendChild(title);
  header.appendChild(closeBtn);

  const body = document.createElement('div');
  body.className = 'rwg-lore-body';
  const list = document.createElement('div');
  list.id = 'rwg-dominion-lore-list';
  list.className = 'rwg-lore-list';
  const text = document.createElement('div');
  text.id = 'rwg-dominion-lore-text';
  text.className = 'rwg-lore-text';
  const rewardStatus = document.createElement('div');
  rewardStatus.className = 'rwg-lore-reward-status';
  rewardStatus.style.display = 'none';
  const loreBody = document.createElement('div');
  loreBody.className = 'rwg-lore-text-body';
  const rewardDescription = document.createElement('p');
  rewardDescription.style.display = 'none';
  text.appendChild(rewardStatus);
  text.appendChild(rewardDescription);
  text.appendChild(loreBody);
  body.appendChild(list);
  body.appendChild(text);

  win.appendChild(header);
  win.appendChild(body);
  overlay.appendChild(win);
  document.body.appendChild(overlay);

  rwgDominionLoreOverlayEl = overlay;
  rwgDominionLoreListEl = list;
  rwgDominionLoreTextEl = text;
  rwgDominionLoreRewardStatusEl = rewardStatus;
  rwgDominionLoreRewardDescriptionEl = rewardDescription;
  rwgDominionLoreBodyTextEl = loreBody;
  rwgDominionLoreCloseBtnEl = closeBtn;

  closeBtn.addEventListener('click', () => {
    closeDominionLore();
  });
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) closeDominionLore();
  });
}

function refreshDominionLoreList() {
  const order = rwgManager.getDominionOrder();
  const signature = order
    .map((id) => {
      const unlocked = rwgManager.isDominionUnlocked(id);
      return `${id}:${unlocked ? 'open' : 'locked'}`;
    })
    .join(',');
  if (rwgDominionLoreListEl.dataset.lastDominionLore === signature) return false;
  rwgDominionLoreListEl.textContent = '';
  rwgDominionLoreItems = {};
  rwgDominionLoreOrder = ['about', ...order];
  rwgDominionLoreOrder.forEach((id) => {
    const entry = document.createElement('button');
    entry.type = 'button';
    entry.className = 'rwg-lore-item';
    if (id === 'about') {
      entry.textContent = getRwgText('ui.rwg.dominionLore.aboutTitle', 'About');
      entry.addEventListener('click', () => {
        selectDominionLore('about');
      });
      rwgDominionLoreItems[id] = entry;
      rwgDominionLoreListEl.appendChild(entry);
      return;
    }
    const unlocked = rwgManager.isDominionUnlocked(id);
    const requirementLabel = rwgManager.getDominionUnlockLabel(id);
    const requirement = terraformingRequirements[id];
    const displayName = requirement ? requirement.displayName : getRwgDominionDisplayName(id);
    entry.textContent = unlocked || !requirementLabel
      ? displayName
      : `${displayName} (${requirementLabel})`;
    if (!unlocked) {
      entry.classList.add('locked');
      entry.disabled = true;
    } else {
      entry.addEventListener('click', () => {
        selectDominionLore(id);
      });
    }
    rwgDominionLoreItems[id] = entry;
    rwgDominionLoreListEl.appendChild(entry);
  });
  rwgDominionLoreListEl.dataset.lastDominionLore = signature;
  return true;
}

function selectDominionLore(id) {
  const hasReward = !!terraformingParameters.gameplay.dominionTerraformRewards[id];
  rwgDominionLoreRewardDescriptionEl.style.display = hasReward ? '' : 'none';
  rwgDominionLoreRewardDescriptionEl.textContent = hasReward
    ? t('ui.rwg.dominionLore.rewardDescription', { reward: t(`ui.rwg.dominionLore.rewards.${id}`) })
    : '';
  rwgDominionLoreOrder.forEach((entryId) => {
    const item = rwgDominionLoreItems[entryId];
    item.classList.toggle('active', entryId === id);
  });
  if (id === 'about') {
    rwgDominionLoreRewardStatusEl.style.display = 'none';
    rwgDominionLoreRewardStatusEl.textContent = '';
    rwgDominionLoreRewardStatusEl.className = 'rwg-lore-reward-status';
    rwgDominionLoreBodyTextEl.textContent = getRwgText(
      'ui.rwg.dominionLore.aboutBody',
      'Dominions are the major galactic biosphere lineages.'
    );
    return;
  }
  if (id === 'human' || id === 'gabbagian') {
    rwgDominionLoreRewardStatusEl.style.display = 'none';
    rwgDominionLoreRewardStatusEl.textContent = '';
    rwgDominionLoreRewardStatusEl.className = 'rwg-lore-reward-status';
  } else {
    const rewardClaimed = !!spaceManager.dominionTerraformRewards[id];
    rwgDominionLoreRewardStatusEl.style.display = '';
    rwgDominionLoreRewardStatusEl.textContent = rewardClaimed
      ? getRwgText('ui.rwg.dominionLore.rewardClaimed', 'Reward claimed')
      : getRwgText('ui.rwg.dominionLore.rewardUnclaimed', 'Reward unclaimed');
    rwgDominionLoreRewardStatusEl.className = 'rwg-lore-reward-status';
    rwgDominionLoreRewardStatusEl.classList.add(rewardClaimed ? 'claimed' : 'unclaimed');
  }
  rwgDominionLoreBodyTextEl.textContent = terraformingRequirements[id].lore;
}

function openDominionLore() {
  refreshDominionLoreList();
  const unlockedSelection = rwgDominionLoreOrder.find((id) => rwgManager.isDominionUnlocked(id));
  const selected = rwgDominionLoreOrder.includes(rwgSelectedDominion)
    ? rwgSelectedDominion
    : (unlockedSelection || rwgDominionLoreOrder[0]);
  selectDominionLore(selected);
  rwgDominionLoreOverlayEl.style.display = 'flex';
}

function closeDominionLore() {
  rwgDominionLoreOverlayEl.style.display = 'none';
}

function cacheResultControls() {
  rwgResultEl = document.getElementById('rwg-result');
  rwgResultSeedEl = rwgResultEl.querySelector('.rwg-seed-value');
  rwgTravelBtnEl = document.getElementById('rwg-travel-btn');
  rwgDominionEl = document.getElementById('rwg-dominion');
  rwgDominionLoreBtnEl = document.getElementById('rwg-dominion-lore-btn');
  rwgDominionInfoEl = document.getElementById('rwg-dominion-info');
  rwgEquilibrateInfoEl = document.getElementById('rwg-equilibrate-info');
  attachPendingRwgTooltips(rwgResultEl);
  if (rwgEquilibrateInfoEl) {
    const tooltipText = buildEquilibrateTooltipText();
    attachOrUpdateDynamicTooltip(rwgEquilibrateInfoEl, tooltipText, 'pre-line');
  }
  rwgDominionEl && (rwgDominionEl.onchange = () => {
    rwgSelectedDominion = rwgDominionEl.value;
  });
  rwgDominionEl && refreshDominionSelect();
  rwgDominionLoreBtnEl.onclick = () => openDominionLore();
}

function updateRwgDominionSelection(res, seedUsed) {
  rwgSelectedDominion = rwgDominionEl.value;
  const previousSeedString = res.seedString;
  const equilibrated = isRandomWorldEquilibrated(seedUsed, res.seedString);
  rwgManager.applyDominionSelection(res, rwgSelectedDominion);
  const { seed, options } = decodeSeedOptions(seedUsed);
  const seedKey = encodeSeedOptions(seed, { ...options, dominionId: res.dominionId });
  if (equilibrated) {
    equilibratedWorlds.add(seedKey);
    equilibratedWorlds.add(res.seedString);
  }
  rwgResultSeedEl.textContent = res.seedString;
  const enteredSeed = rwgSeedEl.value.trim();
  if (enteredSeed && (enteredSeed === previousSeedString || decodeSeedOptions(enteredSeed).seed === seed)) {
    rwgSeedEl.value = res.seedString;
  }
  writeResultDataset(rwgResultEl, res, seedKey);
  attachEquilibrateHandler(res, seedKey, res.archetype, rwgResultEl);
  attachTravelHandler(res, seedKey);
  updateRandomWorldUI();
}

function applyDynamicMassSelection(res, enabled) {
  const override = res.override || (res.override = {});
  const special = { ...(override.specialAttributes || {}) };
  special.dynamicMass = res.archetype === 'jupiter-like' || enabled === true;
  override.specialAttributes = special;
  res.merged.specialAttributes = {
    ...(res.merged.specialAttributes || {}),
    ...special
  };
}

function syncDynamicMassCheckboxForType(type) {
  if (!rwgDynamicMassEl) return;
  const forced = type === 'jupiter-like';
  if (forced) {
    rwgDynamicMassEl.checked = true;
  }
  rwgDynamicMassEl.disabled = forced;
}

function isDynamicMassRwgControlUnlocked() {
  const mgr = typeof rwgManager !== 'undefined' ? rwgManager : globalThis.rwgManager;
  if (!mgr) {
    return false;
  }
  if (typeof mgr.isDynamicMassUnlocked === 'function') {
    return mgr.isDynamicMassUnlocked();
  }
  return mgr.enableDynamicMass === true || mgr.isBooleanFlagSet?.('enableDynamicMass') === true;
}

function refreshRwgSettingsVisibility() {
  const dominionsUnlocked = rwgManager.isFeatureUnlocked('dominions');
  const dynamicMassUnlocked = isDynamicMassRwgControlUnlocked();
  if (rwgDominionEl && rwgDominionLoreBtnEl) {
    const dominionDisplay = dominionsUnlocked ? '' : 'none';
    rwgDominionEl.style.display = dominionDisplay;
    rwgDominionLoreBtnEl.style.display = dominionDisplay;
    if (rwgDominionInfoEl) rwgDominionInfoEl.style.display = dominionDisplay;
  }
  if (rwgDynamicMassEl && !dynamicMassUnlocked) {
    rwgDynamicMassEl.checked = false;
  }
  syncDynamicMassCheckboxForType(rwgTypeEl?.value);
  if (rwgDynamicMassRowEl) {
    rwgDynamicMassRowEl.style.display = dynamicMassUnlocked ? '' : 'none';
  }
  if (rwgDynamicMassInfoEl) {
    rwgDynamicMassInfoEl.style.display = dynamicMassUnlocked ? '' : 'none';
  }
  if (rwgSettingsCardEl) {
    rwgSettingsCardEl.style.display = (dominionsUnlocked || dynamicMassUnlocked) ? '' : 'none';
  }
}

function updateHazardListVisibility() {
  rwgHazardListEl.style.display = rwgHazardEl.value === HAZARD_MODE_ENABLED ? '' : 'none';
}

function refreshHazardSelect() {
  if (!rwgHazardEl) return;
  const previousSelection = getPersistedHazardSelection();
  const mgr = typeof rwgManager !== 'undefined' ? rwgManager : globalThis.rwgManager;
  const featureUnlocked = mgr && typeof mgr.isFeatureUnlocked === 'function'
    ? mgr.isFeatureUnlocked('hazards')
    : false;
  const hazards = mgr && typeof mgr.getAvailableHazards === 'function'
    ? mgr.getAvailableHazards()
    : [];
  const hasHazards = featureUnlocked && hazards.length;
  if (!hasHazards) {
    rwgHazardEl.style.display = 'none';
    if (rwgHazardEl.value !== HAZARD_MODE_NONE) rwgHazardEl.value = HAZARD_MODE_NONE;
    if (rwgHazardListEl) rwgHazardListEl.style.display = 'none';
    return;
  }

  rwgHazardEl.style.display = '';
  if (!rwgHazardEl.dataset.hasModes) {
    const frag = document.createDocumentFragment();
    const noneOpt = document.createElement('option');
    noneOpt.value = HAZARD_MODE_NONE;
    noneOpt.textContent = getRwgUiText('controls.hazardsNone', 'Hazards: None');
    frag.appendChild(noneOpt);
    const hazardsOpt = document.createElement('option');
    hazardsOpt.value = HAZARD_MODE_ENABLED;
    hazardsOpt.textContent = getRwgUiText('controls.hazards', 'Hazards');
    frag.appendChild(hazardsOpt);
    rwgHazardEl.innerHTML = '';
    rwgHazardEl.appendChild(frag);
    rwgHazardEl.dataset.hasModes = 'true';
  }
  const key = JSON.stringify(hazards);
  if (rwgHazardItemsEl && rwgHazardItemsEl.dataset.lastHazardList !== key) {
    rwgHazardItems = {};
    rwgHazardListOrder = hazards.slice();
    rwgHazardItemsEl.innerHTML = '';
    hazards.forEach((id) => {
      const row = document.createElement('label');
      row.className = 'rwg-hazard-item';
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.value = id;
      input.addEventListener('change', () => {
        syncEnabledHazards();
      });
      const text = document.createElement('span');
      text.textContent = getRwgHazardDisplayName(id);
      if (id === 'pulsar') {
        const icon = document.createElement('span');
        icon.className = 'info-tooltip-icon';
        icon.innerHTML = '&#9432;';
        attachDynamicInfoTooltip(icon, getRwgUiText('hazards.pulsarTooltip', 'The pulsar hazard is generated but does not replace the star.  On rogue worlds, a special "Rogue Pulsar" star is added instead, with low solar flux at the planet.'));
        text.appendChild(document.createTextNode(' '));
        text.appendChild(icon);
      }
      row.appendChild(input);
      row.appendChild(text);
      rwgHazardItemsEl.appendChild(row);
      rwgHazardItems[id] = { input, label: text };
    });
    rwgHazardItemsEl.dataset.lastHazardList = key;
    setSelectedHazards(previousSelection);
  }

  const hasSelection = Array.from(rwgHazardEl.options).some((opt) => opt.value === rwgHazardEl.value);
  if (previousSelection.length) {
    rwgHazardEl.value = HAZARD_MODE_ENABLED;
  } else if (!hasSelection) {
    rwgHazardEl.value = HAZARD_MODE_NONE;
  }
  updateHazardListVisibility();
  syncEnabledHazards();
}

function refreshTypeSelect() {
  if (!rwgTypeEl) return;
  const mgr = typeof rwgManager !== 'undefined' ? rwgManager : globalThis.rwgManager;
  const meta = globalThis.RWG_WORLD_TYPES || {};
  const baseOrder = [
    'mars-like',
    'cold-desert',
    'icy-moon',
    'titan-like',
    'carbon-planet',
    'desiccated-desert',
    'super-earth',
    'chthonian',
    'venus-like',
    'rogue',
    'ammonia-rich',
    'molten',
    'jupiter-like'
  ];
  const types = [];
  baseOrder.forEach((t) => { if (!types.includes(t) && meta[t]) types.push(t); });
  Object.keys(meta).forEach((t) => { if (!types.includes(t)) types.push(t); });

  const signature = JSON.stringify(types.map((t) => ({
    t,
    locked: mgr && typeof mgr.isTypeLocked === 'function' ? mgr.isTypeLocked(t) : false
  })));
  if (rwgTypeEl.dataset.lastTypeList === signature) return;

  rwgTypeEl.dataset.lastTypeList = signature;
  const previous = rwgTypeEl.value;
  const frag = document.createDocumentFragment();
  const autoOpt = document.createElement('option');
  autoOpt.value = 'auto';
  autoOpt.textContent = getRwgUiText('controls.typeAuto', 'Type: Auto');
  autoOpt.selected = true;
  frag.appendChild(autoOpt);

  types.forEach((t) => {
    const info = meta[t] || {};
    const opt = document.createElement('option');
    opt.value = t;
    const base = getRwgUiText('controls.typeValue', 'Type: {value}', { value: info.displayName || t });
    opt.textContent = base;
    opt.dataset.baseText = base;
    const locked = mgr && typeof mgr.isTypeLocked === 'function' ? mgr.isTypeLocked(t) : false;
    if (locked) {
      opt.disabled = true;
      opt.textContent = getRwgUiText('controls.lockedUnknown', '???? (Locked)');
    }
    frag.appendChild(opt);
  });

  rwgTypeEl.innerHTML = '';
  rwgTypeEl.appendChild(frag);
  const canRestore = Array.from(rwgTypeEl.options).some((opt) => opt.value === previous);
  rwgTypeEl.value = canRestore ? previous : 'auto';
}

function getTypeOrbitLockState(type, mgr) {
  const rawEntry = mgr?.params?.orbit?.typeOrbitLocks?.[type];
  const normalizedEntry = Array.isArray(rawEntry) ? { presets: rawEntry } : rawEntry || {};
  return {
    presets: Array.isArray(normalizedEntry.presets) ? normalizedEntry.presets.filter(Boolean) : [],
    excludedPresets: Array.isArray(normalizedEntry.excludedPresets) ? normalizedEntry.excludedPresets.filter(Boolean) : []
  };
}

function refreshOrbitSelectState(mgr) {
  if (!rwgOrbitEl) return;

  const selectedType = rwgTypeEl ? rwgTypeEl.value : 'auto';
  const forceRogueOrbitOnly = selectedType === 'rogue';
  const typeOrbitLock = selectedType && selectedType !== 'auto'
    ? getTypeOrbitLockState(selectedType, mgr)
    : { presets: [], excludedPresets: [] };
  const allowedByType = typeOrbitLock.presets.length ? typeOrbitLock.presets : null;
  const optionStates = Array.from(rwgOrbitEl.options).map((opt) => {
    const isAuto = opt.value === 'auto';
    const isRogueOrbit = opt.value === 'rogue';
    if (isAuto) {
      return {
        value: opt.value,
        hidden: forceRogueOrbitOnly,
        disabled: forceRogueOrbitOnly,
        text: opt.textContent
      };
    }
    if (isRogueOrbit && !forceRogueOrbitOnly) {
      const base = opt.dataset.baseText || opt.textContent.replace(' (Locked)', '').replace('????', '').trim();
      return { value: opt.value, base, hidden: true, disabled: true, text: base };
    }
    if (!isRogueOrbit && forceRogueOrbitOnly) {
      const base = opt.dataset.baseText || opt.textContent.replace(' (Locked)', '').replace('????', '').trim();
      return { value: opt.value, base, hidden: true, disabled: true, text: base };
    }
    const hardLocked = typeof mgr.isOrbitLocked === 'function' ? mgr.isOrbitLocked(opt.value) : false;
    const typeLocked = !!(allowedByType
      ? !allowedByType.includes(opt.value)
      : typeOrbitLock.excludedPresets.includes(opt.value));
    const locked = hardLocked || typeLocked;
    const base = opt.dataset.baseText || opt.textContent.replace(' (Locked)', '').replace('????', '').trim();
    return {
      value: opt.value,
      hidden: false,
      base,
      disabled: locked,
      text: hardLocked
        ? getRwgUiText('controls.lockedUnknown', '???? (Locked)')
        : (locked ? getRwgUiText('controls.lockedSuffix', '{value} (Locked)', { value: base }) : base)
    };
  });
  const signature = JSON.stringify(optionStates.map((state) => ({
    value: state.value,
    hidden: state.hidden,
    disabled: state.disabled,
    text: state.text
  })));
  if (rwgOrbitStateSignature === signature) return;

  rwgOrbitStateSignature = signature;
  optionStates.forEach((state, index) => {
    const opt = rwgOrbitEl.options[index];
    if (!opt) return;
    if (state.base) opt.dataset.baseText = state.base;
    opt.hidden = !!state.hidden;
    opt.disabled = state.disabled;
    opt.textContent = state.text;
  });
  const selectedOption = Array.from(rwgOrbitEl.options).find((opt) => opt.value === rwgOrbitEl.value);
  if (selectedOption && (selectedOption.disabled || selectedOption.hidden)) {
    rwgOrbitEl.value = forceRogueOrbitOnly ? 'rogue' : 'auto';
  }
}

function encodeSeedOptions(seed, opts = {}) {
  const t = opts.target ?? 'auto';
  const ty = opts.type ?? 'auto';
  const o = opts.orbitPreset ?? 'auto';
  const h = formatHazardList(opts.hazards ?? opts.hazard) || 'none';
  const dominion = opts.dominionId && opts.dominionId !== 'human' ? `|${opts.dominionId}` : '';
  const dm = opts.dynamicMass ? '1' : '0';
  return `${seed}|${t}|${ty}|${o}|${h}${dominion}|${dm}`;
}

function decodeSeedOptions(str) {
  const parts = String(str).split('|');
  const seed = parts[0] || '';
  const t = parts[1] ?? 'auto';
  const ty = parts[2] ?? 'auto';
  const o = parts[3] ?? 'auto';
  const h = parts[4] ?? 'auto';
  const legacyDynamicMass = parts[5] === '0' || parts[5] === '1';
  const dominionId = !legacyDynamicMass && parts[5] ? parts[5] : 'human';
  const dynamicMassField = parts[legacyDynamicMass ? 5 : 6];
  const dm = dynamicMassField === undefined ? null : dynamicMassField === '1';
  const hazards = normalizeHazardList(h);
  return { seed, options: { target: t, type: ty, orbitPreset: o, hazards, dominionId, dynamicMass: dm } };
}

function initializeRandomWorldUI() {
  const container = document.getElementById('space-random');
  if (!container) return;
  if (rwgUIInitialized) return;
  rwgUIInitialized = true;

  container.innerHTML = '';
  try { resetRWGEffectsUI(); } catch(_) {}

  const header = document.createElement('div');
  header.className = 'rwg-header';
  header.innerHTML = `<div class="rwg-title">${getRwgUiText('title', 'Random Worlds')}</div>`;
  container.appendChild(header);

  const controls = document.createElement('div');
  controls.className = 'rwg-controls';
  controls.innerHTML = `
    <div class="rwg-input">
      <label for="rwg-seed">${getRwgUiText('controls.seed', 'Seed')}</label>
      <input id="rwg-seed" class="rwg-text" type="text" placeholder="${getRwgUiText('controls.seedPlaceholder', 'Enter seed or leave blank')}" />
    </div>
    <div class="rwg-select">
      <select id="rwg-target">
        <option value="auto" selected>${getRwgUiText('controls.targetAuto', 'Target: Auto')}</option>
        <option value="planet">${getRwgUiText('controls.targetPlanet', 'Target: Planet')}</option>
        <option value="moon">${getRwgUiText('controls.targetMoon', 'Target: Moon')}</option>
      </select>
      <select id="rwg-type"></select>
      <select id="rwg-orbit">
        <option value="auto" selected>${getRwgUiText('controls.orbitAuto', 'Orbit: Auto')}</option>
        <option value="rogue">${getRwgUiText('controls.orbitRogue', 'Orbit: Rogue')}</option>
        <option value="very-cold">${getRwgUiText('controls.orbitVeryCold', 'Orbit: Very Cold')}</option>
        <option value="cold">${getRwgUiText('controls.orbitCold', 'Orbit: Cold')}</option>
        <option value="hz-outer">${getRwgUiText('controls.orbitHzOuter', 'Orbit: HZ Outer')}</option>
        <option value="hz-mid">${getRwgUiText('controls.orbitHzMid', 'Orbit: HZ Mid')}</option>
        <option value="hz-inner">${getRwgUiText('controls.orbitHzInner', 'Orbit: HZ Inner')}</option>
        <option value="hot" disabled>${getRwgUiText('controls.orbitHotLocked', 'Orbit: Hot (Locked)')}</option>
        <option value="very-hot" disabled>${getRwgUiText('controls.orbitVeryHotLocked', 'Orbit: Very Hot (Locked)')}</option>
      </select>
      <select id="rwg-hazard" style="display:none;">
        <option value="none" selected>${getRwgUiText('controls.hazardsNone', 'Hazards: None')}</option>
        <option value="hazards">${getRwgUiText('controls.hazards', 'Hazards')}</option>
      </select>
    </div>
    <div>
      <button id="rwg-generate-planet" class="rwg-btn primary">${getRwgUiText('controls.generateWorld', 'Generate World')}</button>
    </div>
  `;
  container.appendChild(controls);

  const settingsCard = document.createElement('div');
  settingsCard.className = 'rwg-card rwg-settings-card';
  settingsCard.innerHTML = `
    <div class="rwg-control-row">
      <select id="rwg-dominion" class="rwg-inline-select"></select>
      <button id="rwg-dominion-lore-btn" class="rwg-btn">${getRwgUiText('controls.lore', 'Lore')}</button>
      <label id="rwg-dynamic-mass-row" class="rwg-checkbox-row" for="rwg-dynamic-mass">
        <input id="rwg-dynamic-mass" type="checkbox" />
        <span>${getRwgUiText('controls.dynamicMass', 'Dynamic Mass')}</span>
      </label>
      <span id="rwg-dynamic-mass-info" class="info-tooltip-icon">&#9432;</span>
    </div>
  `;
  container.appendChild(settingsCard);

  const hazardList = document.createElement('details');
  hazardList.id = 'rwg-hazard-list';
  hazardList.className = 'rwg-card rwg-hazard-list rwg-collapsible';
  hazardList.open = true;
  hazardList.style.display = 'none';
  hazardList.innerHTML = `
    <summary class="rwg-collapsible-summary"><span class="summary-arrow">▼</span>${getRwgUiText('hazards.title', 'Hazards')}</summary>
    <div class="rwg-collapsible-body">
      <div class="rwg-hazard-note">${getRwgUiText('hazards.note', 'Every hazard selected counts as +1 for Random World effects.')}</div>
      <div id="rwg-hazard-items" class="rwg-hazard-items"></div>
    </div>
  `;
  container.appendChild(hazardList);

  rwgSeedEl = container.querySelector('#rwg-seed');
  rwgTargetEl = container.querySelector('#rwg-target');
  rwgTypeEl = container.querySelector('#rwg-type');
  rwgOrbitEl = container.querySelector('#rwg-orbit');
  rwgOrbitStateSignature = '';
  rwgHazardEl = container.querySelector('#rwg-hazard');
  rwgDominionEl = container.querySelector('#rwg-dominion');
  rwgDominionLoreBtnEl = container.querySelector('#rwg-dominion-lore-btn');
  rwgDominionInfoEl = container.querySelector('#rwg-dominion-info');
  rwgDynamicMassRowEl = container.querySelector('#rwg-dynamic-mass-row');
  rwgDynamicMassEl = container.querySelector('#rwg-dynamic-mass');
  rwgSettingsCardEl = settingsCard;
  rwgHazardListEl = hazardList;
  rwgHazardItemsEl = hazardList.querySelector('#rwg-hazard-items');
  rwgDynamicMassInfoEl = container.querySelector('#rwg-dynamic-mass-info');
  if (rwgDynamicMassEl) {
    rwgDynamicMassEl.checked = false;
  }
  refreshRwgSettingsVisibility();
  if (rwgDominionEl) {
    rwgDominionEl.onchange = () => {
      rwgSelectedDominion = rwgDominionEl.value;
    };
    refreshDominionSelect();
  }
  if (rwgDominionLoreBtnEl) {
    rwgDominionLoreBtnEl.onclick = () => openDominionLore();
  }
  if (rwgDynamicMassInfoEl) {
    attachDynamicInfoTooltip(
      rwgDynamicMassInfoEl,
      getRwgUiText(
        'controls.dynamicMassTooltip',
        'When enabled, this world recalculates planetary mass, radius, gravity, and live land from tracked resource deltas. When disabled, world geometry stays fixed.'
      )
    );
  }
  if (rwgHazardEl) {
    if (rwgHazardItemsEl) rwgHazardItemsEl.dataset.lastHazardList = '[]';
    refreshHazardSelect();
    rwgHazardEl.addEventListener('change', () => {
      updateHazardListVisibility();
      syncEnabledHazards();
    });
  }

  if (rwgTypeEl) {
    rwgTypeEl.dataset.lastTypeList = '[]';
    refreshTypeSelect();
    rwgTypeEl.addEventListener('change', () => {
      syncDynamicMassCheckboxForType(rwgTypeEl.value);
      updateRandomWorldUI();
    });
  }

  const result = document.createElement('div');
  result.id = 'rwg-result';
  result.className = 'rwg-result';
  container.appendChild(result);
  rwgResultEl = result;

  const history = document.createElement('details');
  history.id = 'rwg-history';
  history.className = 'rwg-history rwg-collapsible';
  history.open = true;
  history.innerHTML = `
    <summary class="rwg-collapsible-summary"><span id="rwg-history-arrow" class="summary-arrow">▼</span>${getRwgUiText('history.title', 'Visited Worlds (Last 10)')}</summary>
    <div class="rwg-collapsible-body">
      <div id="rwg-history-list"></div>
    </div>`;
  container.appendChild(history);

  historyContainerEl = history;
  historyListEl = history.querySelector('#rwg-history-list');
  historyCollapsed = false;

  initializeDominionLoreOverlay();

  rwgSeedEl.addEventListener('input', () => {
    const { options } = decodeSeedOptions(rwgSeedEl.value.trim());
    rwgSelectedDominion = rwgManager.isFeatureUnlocked('dominions')
      && rwgManager.getAvailableDominions().includes(options.dominionId)
      ? options.dominionId
      : 'human';
    refreshDominionSelect();
  });

  // Wire buttons
  const btnPlanet = controls.querySelector('#rwg-generate-planet');
  btnPlanet.addEventListener('click', () => {
    const seedInput = rwgSeedEl.value.trim();
    const targetSel = rwgTargetEl;
    const orbitSel = rwgOrbitEl;
    const typeSel = rwgTypeEl;
    refreshHazardSelect();
    if (seedInput) {
      if (seedInput.includes('|')) {
        const { seed, options } = decodeSeedOptions(seedInput);
        if (targetSel) targetSel.value = options.target;
        if (typeSel) typeSel.value = options.type;
        refreshOrbitSelectState(rwgManager);
        orbitSel.value = options.orbitPreset;
        if (!orbitSel.value || orbitSel.selectedOptions[0].disabled) {
          orbitSel.value = options.type === 'rogue' ? 'rogue' : 'auto';
        }
        const requestedDynamicMass = options.dynamicMass === null
          ? (rwgDynamicMassEl?.checked === true)
          : options.dynamicMass === true;
        if (rwgDynamicMassEl) rwgDynamicMassEl.checked = (isDynamicMassRwgControlUnlocked() && requestedDynamicMass) || options.type === 'jupiter-like';
        const hazards = normalizeHazardList(options.hazards);
        if (rwgHazardEl) {
          rwgHazardEl.value = hazards.length ? HAZARD_MODE_ENABLED : HAZARD_MODE_NONE;
          setSelectedHazards(hazards);
          updateHazardListVisibility();
        }
        drawSingle(seed, { ...options, hazards, dynamicMass: requestedDynamicMass });
      } else {
        const target = targetSel.value;
        const orbit = orbitSel.value;
        const type = typeSel.value;
        const hazards = getSelectedHazards();
        const dynamicMass = rwgDynamicMassEl?.checked === true;
        drawSingle(seedInput, { target, orbitPreset: orbit, type, hazards, dynamicMass });
      }
    } else {
      const target = targetSel.value;
      const orbit = orbitSel.value;
      const type = typeSel.value;
      const hazards = getSelectedHazards();
      const dynamicMass = rwgDynamicMassEl?.checked === true;
      drawSingle(undefined, { target, orbitPreset: orbit, type, hazards, dynamicMass });
    }
  });

  renderHistory();
  try { updateRWGEffectsUI(); } catch(_) {}
}

function ensureRandomWorldUI() {
  if (document.getElementById('space-random')) {
    if (!rwgUIInitialized) initializeRandomWorldUI();
  }
}

function isReplayableSeedResult(result) {
  return !!result?.allowReplay;
}

function isSpecialSeedResult(result) {
  return !!(result?.specialSeedKey
    || result?.merged?.rwgMeta?.specialSeedKey
    || result?.override?.rwgMeta?.specialSeedKey);
}

function resultSkipsEquilibration(result) {
  return !!(result?.merged?.specialAttributes?.skipEquilibration
    || result?.override?.specialAttributes?.skipEquilibration);
}

function writeResultDataset(box, result, seedUsed) {
  if (!box || !box.dataset) return;
  box.dataset.seedUsed = seedUsed;
  box.dataset.canonicalSeed = result?.seedString || '';
  box.dataset.allowReplay = isReplayableSeedResult(result) ? '1' : '0';
  box.dataset.specialSeed = isSpecialSeedResult(result) ? '1' : '0';
  box.dataset.skipEquilibration = resultSkipsEquilibration(result) ? '1' : '0';
}

function hasFastTerraformEquilibrationBypass() {
  return fastestTerraformRealSeconds !== null
    && fastestTerraformRealSeconds < RWG_EQUILIBRATION_FASTEST_TERRAFORM_SKIP_SECONDS;
}

function isRandomWorldEquilibrated(seedUsed, canonicalSeed) {
  if (!seedUsed) return false;
  return equilibratedWorlds.has(seedUsed)
    || (canonicalSeed ? equilibratedWorlds.has(canonicalSeed) : false);
}

function getRandomWorldEquilibrationState(seedUsed, canonicalSeed, specialSeed, skipEquilibration) {
  const fastestBypassUnlocked = hasFastTerraformEquilibrationBypass();
  const bypassUnlocked = !!skipEquilibration || (fastestBypassUnlocked && !specialSeed);
  const eqDone = isRandomWorldEquilibrated(seedUsed, canonicalSeed);
  return {
    fastestBypassUnlocked,
    bypassUnlocked,
    specialSeed: !!specialSeed,
    skipEquilibration: !!skipEquilibration,
    eqDone,
    satisfied: bypassUnlocked || eqDone
  };
}

function getRandomWorldTravelEquilibrationWarning(state) {
  if (state.satisfied) return '';
  if (state.specialSeed && state.fastestBypassUnlocked) {
    return getRwgUiText('warnings.specialSeedNeedsEquilibrate', 'Special seeds still require Equilibrate before traveling.');
  }
  return getRwgUiText('warnings.pressEquilibrate', 'Press Equilibrate at least once before traveling.');
}

function buildEquilibrateTooltipText() {
  const fastestRecordText = fastestTerraformRealSeconds === null
    ? getRwgUiText('equilibrate.none', 'none')
    : `${fastestTerraformRealSeconds.toFixed(2)}s`;
  return getRwgUiText(
    'equilibrate.tooltip',
    'The climate model in Terraforming Titans is quite complex. It is not realistic for the random world generator to generate worlds that already start near equilibrium. However, most real worlds are fairly near equilibrium, at least on a short term, ignoring seasons, atmospheric loss, star heating, etc.\n\nTo reach this state, worlds can be simulated for thousands of years, as necessary, so that the climate stabilizes. This can be ended early if preferred. Some milestones might complete very easily if equilibrium fails to be reached, but it is otherwise not a major issue. For best results, keep the window in focus while running the simulation. The rest of the game will pause.\n\nEquilibrate is required before random-world travel unless this save has a Fastest Terraform real-time record strictly under 60s. Special seeds require Equilibrate unless the seed explicitly skips it.\nCurrent Fastest Terraform (real time): {value}.',
    { value: fastestRecordText }
  );
}

function updateRandomWorldUI() {
  const mgr = typeof rwgManager !== 'undefined' ? rwgManager : globalThis.rwgManager;
  if (!mgr) return;

  refreshRwgSettingsVisibility();
  refreshHazardSelect();
  refreshTypeSelect();
  rwgDominionEl && refreshDominionSelect();
  if (rwgEquilibrateInfoEl) {
    attachOrUpdateDynamicTooltip(rwgEquilibrateInfoEl, buildEquilibrateTooltipText(), 'pre-line');
  }
  if (rwgDominionLoreOverlayEl && rwgDominionLoreOverlayEl.style.display === 'flex') {
    const activeLoreId = rwgDominionLoreOrder.find((id) => {
      const item = rwgDominionLoreItems[id];
      return item && item.classList.contains('active');
    });
    const changed = refreshDominionLoreList();
    if (changed || activeLoreId) {
      const unlockedSelection = rwgDominionLoreOrder.find((id) => rwgManager.isDominionUnlocked(id));
      const selected = rwgDominionLoreOrder.includes(activeLoreId)
        ? activeLoreId
        : (unlockedSelection || rwgDominionLoreOrder[0]);
      selected && selectDominionLore(selected);
    }
  }

  if (rwgTypeEl) {
    Array.from(rwgTypeEl.options).forEach(opt => {
      if (opt.value === 'auto') return;
      const locked = typeof mgr.isTypeLocked === 'function' ? mgr.isTypeLocked(opt.value) : false;
      if (opt.disabled === locked) return; // No change needed

      const base = opt.dataset.baseText || opt.textContent.replace(' (Locked)', '');
      opt.dataset.baseText = base;
      const newText = locked ? base + ' (Locked)' : base;
      opt.disabled = locked;
      opt.textContent = newText;
    });
  }
  refreshOrbitSelectState(mgr);
  // Update the currently displayed world's travel lock/warning, if present
  try {
    const sm = typeof spaceManager !== 'undefined' ? spaceManager : globalThis.spaceManager;
    const travelBtn = /** @type {HTMLButtonElement|null} */(rwgTravelBtnEl || document.getElementById('rwg-travel-btn'));
    rwgTravelBtnEl = travelBtn || rwgTravelBtnEl;
    if (rwgResultEl && travelBtn && sm) {
      const seedUsed = rwgResultEl.dataset ? rwgResultEl.dataset.seedUsed : undefined;
      const canonicalSeed = rwgResultEl.dataset ? (rwgResultEl.dataset.canonicalSeed || rwgResultEl.dataset.seedString) : undefined;
      const specialSeed = rwgResultEl.dataset?.specialSeed === '1';
      const skipEquilibration = rwgResultEl.dataset?.skipEquilibration === '1';
      const replayAllowed = rwgResultEl.dataset?.allowReplay === '1';
      const eqState = getRandomWorldEquilibrationState(seedUsed, canonicalSeed, specialSeed, skipEquilibration);
      const alreadyTerraformed = (canonicalSeed && typeof sm.isSeedTerraformed === 'function')
        ? sm.isSeedTerraformed(canonicalSeed)
        : (seedUsed && typeof sm.isSeedTerraformed === 'function' ? sm.isSeedTerraformed(seedUsed) : false);
      const lockedByStory = typeof sm.isRandomTravelLocked === 'function' ? sm.isRandomTravelLocked() : false;
      const travelDisabled = lockedByStory || (!!alreadyTerraformed && !replayAllowed) || !eqState.satisfied;
      travelBtn.disabled = travelDisabled;

      const warningMsg = galaxyInvasionManager.dagon.active
        ? t('ui.space.invasion.dagon.travelLocked')
        : lockedByStory
        ? getRwgUiText('warnings.completeCurrentStory', 'You must complete the story for the current world first')
        : ((!replayAllowed && alreadyTerraformed)
          ? getRwgUiText('warnings.alreadyTerraformed', 'This world has already been terraformed.')
          : getRandomWorldTravelEquilibrationWarning(eqState));
      let warnEl = document.getElementById('rwg-travel-warning');
      if (warningMsg) {
        if (!warnEl) {
          warnEl = document.createElement('span');
          warnEl.id = 'rwg-travel-warning';
          warnEl.className = 'rwg-inline-warning';
          travelBtn.parentElement?.appendChild(warnEl);
        }
        warnEl.textContent = getRwgUiText('warnings.inline', '⚠ {value} ⚠', { value: warningMsg });
      } else if (warnEl && warnEl.parentElement) {
        warnEl.parentElement.removeChild(warnEl);
      }
    }
  } catch(_) {}

  renderHistory();
}

function attachTravelHandler(res, sStr) {
  attachRwgWorldRenameControl(res, sStr);
  rwgDominionEl.onchange = () => updateRwgDominionSelection(res, sStr);
  const travelBtn = rwgTravelBtnEl || document.getElementById('rwg-travel-btn');
  rwgTravelBtnEl = travelBtn || rwgTravelBtnEl;
  if (!travelBtn) return;
  travelBtn.onclick = () => {
    const attemptTravel = (skipCurrentWorldWarnings) => {
      const canonical = res?.seedString || sStr;
      const eqState = getRandomWorldEquilibrationState(sStr, canonical, isSpecialSeedResult(res), resultSkipsEquilibration(res));
      if (!eqState.satisfied) return;
      if (!isReplayableSeedResult(res) && spaceManager?.isSeedTerraformed && (spaceManager.isSeedTerraformed(canonical) || spaceManager.isSeedTerraformed(sStr))) return;
      if (!skipCurrentWorldWarnings && handleCurrentWorldTravelWarnings(() => attemptTravel(true))) {
        return;
      }
      if (spaceManager?.travelToRandomWorld) {
        if (eqState.bypassUnlocked && !eqState.eqDone && !isSpecialSeedResult(res)) {
          const override = res.override || (res.override = {});
          const selectedHazards = normalizeHazardList(
            res?.hazards
            || res?.hazard
            || override?.rwgMeta?.selectedHazards
            || res?.merged?.rwgMeta?.selectedHazards
          );
          if (selectedHazards.includes('hazardousBiomass') || selectedHazards.includes('hazardousMachinery')) {
            const special = override.specialAttributes || (override.specialAttributes = {});
            if (selectedHazards.includes('hazardousBiomass')) {
              special.deferHazardousBiomassTravelTuning = true;
            }
            if (selectedHazards.includes('hazardousMachinery')) {
              special.deferHazardousMachineryTravelTuning = true;
            }
          }
          res.merged = deepMerge(defaultPlanetParameters, override);
          syncResultStarData(res);
        }
        const travelled = spaceManager.travelToRandomWorld(res, sStr);
        if (travelled) {
          const box = document.getElementById('rwg-result');
          if (box) {
            box.innerHTML = renderWorldDetail(res, sStr);
            try { writeResultDataset(box, res, sStr); } catch(_){}
            cacheResultControls();
            attachEquilibrateHandler(res, sStr, undefined, box);
            attachTravelHandler(res, sStr);
          }
          updateRandomWorldUI();
          resetGameFrameClock(true);
        }
      }
    };
    attemptTravel(false);
  };
}

function drawSingle(seed, options) {
  if (typeof generateRandomPlanet !== 'function') return;
  refreshHazardSelect();
  const hazardSelect = rwgHazardEl;
  const hazardOptions = normalizeHazardList(options?.hazards ?? options?.hazard);
  if (hazardOptions.length) {
    hazardSelect.value = HAZARD_MODE_ENABLED;
    setSelectedHazards(hazardOptions);
    updateHazardListVisibility();
  }
  const normalizedHazards = hazardOptions.length ? hazardOptions : getSelectedHazards();
  const resolvedOptions = {
    target: options?.target,
    orbitPreset: options?.orbitPreset,
    type: options?.type,
    hazards: normalizedHazards,
    dynamicMass: options?.type === 'jupiter-like' || (isDynamicMassRwgControlUnlocked() && options?.dynamicMass === true)
  };
  const sStr = seed ? String(seed) : String((Math.random() * 1e9) >>> 0);

  const orbitSelect = rwgOrbitEl;
  const orbitOptions = orbitSelect
    ? Array.from(orbitSelect.options)
        .filter(opt => !opt.disabled && opt.value !== 'auto')
        .map(opt => opt.value)
    : undefined;

  const typeSelect = rwgTypeEl;
  const typeOptions = typeSelect
    ? Array.from(typeSelect.options)
        .filter(opt => !opt.disabled && opt.value !== 'auto')
        .map(opt => opt.value)
    : undefined;

  let res = generateRandomPlanet(sStr, {
    target: resolvedOptions.target,
    orbitPreset: resolvedOptions.orbitPreset,
    availableOrbits: orbitOptions,
    type: resolvedOptions.type,
    availableTypes: typeOptions,
    dominionId: rwgSelectedDominion,
    hazards: normalizedHazards
  });
  if (res.archetype === 'jupiter-like') {
    resolvedOptions.dynamicMass = true;
    if (rwgDynamicMassEl) rwgDynamicMassEl.checked = true;
    syncDynamicMassCheckboxForType(rwgTypeEl?.value);
  }
  applyDynamicMassSelection(res, resolvedOptions.dynamicMass);
  const appliedHazards = normalizeHazardList(res?.hazards ?? res?.hazard ?? normalizedHazards);
  hazardSelect.value = normalizedHazards.length ? HAZARD_MODE_ENABLED : HAZARD_MODE_NONE;
  if (normalizedHazards.length) {
    setSelectedHazards(normalizedHazards);
  }
  updateHazardListVisibility();
  syncEnabledHazards();
  const seedKey = encodeSeedOptions(sStr, { ...resolvedOptions, hazards: appliedHazards, dominionId: res.dominionId });
  equilibratedWorlds.delete(seedKey);
  equilibratedWorlds.delete(res.seedString);
  let archetype = res.archetype;
  const box = document.getElementById('rwg-result');
  if (!box) return;
  box.innerHTML = renderWorldDetail(res, seedKey, archetype);
  try { writeResultDataset(box, res, seedKey); } catch(_){}
  cacheResultControls();
  attachEquilibrateHandler(res, seedKey, archetype, box);
  attachTravelHandler(res, seedKey);
}

function attachEquilibrateHandler(res, sStr, archetype, box) {
  // Attach equilibrate handler if available
  const eqBtn = document.getElementById('rwg-equilibrate-btn');
  if (resultSkipsEquilibration(res) && eqBtn) {
    eqBtn.disabled = true;
    return;
  }
  if (eqBtn && typeof runEquilibration === 'function') {
    eqBtn.onclick = async () => {
      const prevSpeed = typeof getGameSpeed === 'function' ? getGameSpeed() : 1;
      if (typeof setGameSpeed === 'function') setGameSpeed(0);
      const cancelToken = { cancelled: false };
      // Progress window
      const overlay = document.createElement('div');
      overlay.className = 'rwg-equilibration-overlay';

      const win = document.createElement('div');
      win.style.background = '#222';
      win.style.padding = '16px';
      win.style.border = '1px solid #555';
      win.style.color = '#fff';
      win.style.width = '260px';

      const progressLabel = document.createElement('div');
      progressLabel.id = 'rwg-progress-label';
      progressLabel.style.marginBottom = '4px';
      progressLabel.textContent = getRwgUiText('equilibrate.progressMinimum');

      const barContainer = document.createElement('div');
      barContainer.style.width = '100%';
      barContainer.style.height = '20px';
      barContainer.style.background = '#444';
      barContainer.style.marginBottom = '12px';

      const bar = document.createElement('div');
      bar.style.height = '100%';
      bar.style.width = '0%';
      bar.style.background = '#0f0';
      barContainer.appendChild(bar);

      const statsDiv = document.createElement('div');
      statsDiv.style.marginBottom = '12px';
      const stableRefText = document.createElement('div');
      stableRefText.textContent = getRwgUiText('equilibrate.refinementsStability', 'Number of refinements from stability: {value}', { value: 0 });
      const unstableRefText = document.createElement('div');
      unstableRefText.textContent = getRwgUiText('equilibrate.refinementsInstability', 'Number of refinements from instability: {value}', { value: 0 });
      const timeSimText = document.createElement('div');
      timeSimText.textContent = getRwgUiText('equilibrate.timeSimulated', 'Time simulated: {value}', { value: '0s' });
      statsDiv.appendChild(stableRefText);
      statsDiv.appendChild(unstableRefText);
      statsDiv.appendChild(timeSimText);
      const stepsText = document.createElement('div');
      stepsText.textContent = getRwgUiText('equilibrate.stepsSimulated', undefined, { value: 0, total: formatNumber(terraformingParameters.gameplay.equilibration.maximumSteps, true) });
      statsDiv.appendChild(stepsText);

      const endBtn = document.createElement('button');
      endBtn.id = 'rwg-end-early-btn';
      endBtn.textContent = getRwgUiText('equilibrate.endEarly', 'End Early');
      endBtn.onclick = () => { cancelToken.endEarly = true; };

      const addTimeBtn = document.createElement('button');
      addTimeBtn.textContent = getRwgUiText('equilibrate.addTime', undefined, { value: formatNumber(terraformingParameters.gameplay.equilibration.additionalSteps, true) });
      addTimeBtn.onclick = () => {
        cancelToken.addSteps = (cancelToken.addSteps || 0) + terraformingParameters.gameplay.equilibration.additionalSteps;
      };

      const cancelBtn = document.createElement('button');
      cancelBtn.textContent = getRwgUiText('equilibrate.cancel', 'Cancel');
      cancelBtn.onclick = () => { cancelToken.cancelled = true; };

      win.appendChild(progressLabel);
      win.appendChild(barContainer);
      win.appendChild(statsDiv);
      win.appendChild(endBtn);
      win.appendChild(addTimeBtn);
      win.appendChild(cancelBtn);
      overlay.appendChild(win);
      document.body.appendChild(overlay);

      eqBtn.disabled = true;
      try {
        const eqInput = buildEquilibrationInputParams(res);
        const result = await runEquilibration(eqInput, {
          cancelToken
        }, (p, info) => {
          progressLabel.textContent = getRwgUiText(info.phase === 'verifying' ? 'equilibrate.progressAdditional' : 'equilibrate.progressMinimum');
          bar.style.width = `${(p * 100).toFixed(2)}%`;
          if (info) {
            stepsText.textContent = getRwgUiText('equilibrate.stepsSimulated', undefined, { value: formatNumber(info.step, true), total: formatNumber(info.stepBudget, true) });
            stableRefText.textContent = getRwgUiText(
              'equilibrate.refinementsStabilityTarget',
              undefined,
              { value: info.refinementsFromStability || 0 }
            );
            unstableRefText.textContent = getRwgUiText(
              'equilibrate.refinementsInstability',
              'Number of refinements from instability: {value}',
              { value: info.refinementsFromInstability || 0 }
            );
            if (typeof formatDuration === 'function') {
              const seconds = (info.simulatedMs || 0) / 1000 * 86400;
              timeSimText.textContent = getRwgUiText('equilibrate.timeSimulated', 'Time simulated: {value}', { value: formatDuration(seconds) });
            }
          }
        });
        const mergedAfterEq = deepMerge(defaultPlanetParameters, result.override);
        const newRes = { ...res, override: result.override, merged: mergedAfterEq };
        syncResultStarData(newRes);
        try { if (newRes?.seedString) equilibratedWorlds.add(newRes.seedString); } catch(_){}
        equilibratedWorlds.add(sStr);
        box.innerHTML = renderWorldDetail(newRes, sStr, archetype);
        try { writeResultDataset(box, newRes, sStr); } catch(_){}
        cacheResultControls();
        attachEquilibrateHandler(newRes, sStr, archetype, box);
        attachTravelHandler(newRes, sStr);
      } catch (e) {
        if (e?.message !== 'cancelled') {
          console.error('Equilibration failed:', e);
        }
      } finally {
        if (typeof setGameSpeed === 'function') setGameSpeed(prevSpeed);
        const btn = document.getElementById('rwg-equilibrate-btn');
        if (btn) btn.disabled = false;
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      }
    };
  }
}

function renderPlanetCard(p, index) {
  const fmt = typeof formatNumber === 'function' ? formatNumber : (n => n);
  const c = p.merged?.celestialParameters || {};
  const cls = p.classification || p.merged?.classification;
  const gWarn = createGravityWarning(c.gravity, fmt);
  return `
    <div class="rwg-planet-card">
      <div class="rwg-planet-title">${p.name || p.merged?.name || getRwgUiText('cards.planetFallback', 'Planet {value}', { value: index + 1 })}</div>
      <div class="rwg-grid">
        <div><strong>${getRwgUiText('cards.orbit', 'Orbit')}</strong><div>${(p.orbitAU ?? c.distanceFromSun)?.toFixed ? (p.orbitAU ?? c.distanceFromSun).toFixed(2) : (p.orbitAU ?? c.distanceFromSun)} AU</div></div>
        <div><strong>${getRwgUiText('cards.radius', 'Radius')}</strong><div>${fmt((c.radius ?? 0).toFixed ? c.radius.toFixed(0) : c.radius)} km</div></div>
        <div><strong>${getRwgUiText('cards.gravity', 'Gravity')}</strong><div>${fmt((c.gravity ?? 0).toFixed ? c.gravity.toFixed(2) : c.gravity)} m/s²${gWarn}</div></div>
        <div><strong>${getRwgUiText('cards.albedo', 'Albedo')}</strong><div>${(c.albedo ?? 0)}</div></div>
        <div><strong>${getRwgUiText('cards.type', 'Type')}</strong><div>${cls?.archetype || '—'}</div></div>
      </div>
    </div>`;
}

function resolveWorldStar(res) {
  const source = res?.override?.star || res?.star || res?.merged?.star || res?.original?.star || {};
  const celestialLum = res?.override?.celestialParameters?.starLuminosity
    ?? res?.merged?.celestialParameters?.starLuminosity;
  return {
    name: source.name || getRwgUiText('details.unknownStar', 'Unknown Star'),
    spectralType: source.spectralType || '-',
    luminositySolar: Number(source.luminositySolar ?? celestialLum ?? 1),
    massSolar: Number(source.massSolar ?? 1),
    temperatureK: Number(source.temperatureK ?? 0),
    radiusSolar: Number(source.radiusSolar ?? 0),
    habitableZone: source.habitableZone || null
  };
}

function syncResultStarData(res) {
  const star = resolveWorldStar(res);
  res.star = { ...star };
  res.merged = res.merged || {};
  res.merged.star = {
    ...(res.merged.star || {}),
    ...star
  };
  res.merged.celestialParameters = res.merged.celestialParameters || {};
  res.merged.celestialParameters.starLuminosity = star.luminositySolar;
  return star;
}

function buildEquilibrationInputParams(res) {
  const base = deepMerge(defaultPlanetParameters, res?.override || {});
  const star = resolveWorldStar(res);
  base.star = {
    ...(base.star || {}),
    ...star
  };
  base.celestialParameters = base.celestialParameters || {};
  base.celestialParameters.starLuminosity = star.luminositySolar;
  return base;
}

async function runAutoTravelEquilibrationPopup(res) {
  const prevSpeed = typeof getGameSpeed === 'function' ? getGameSpeed() : 1;
  if (typeof setGameSpeed === 'function') setGameSpeed(0);
  const cancelToken = { cancelled: false };

  const overlay = document.createElement('div');
  overlay.className = 'rwg-equilibration-overlay';

  const win = document.createElement('div');
  win.style.background = '#222';
  win.style.padding = '16px';
  win.style.border = '1px solid #555';
  win.style.color = '#fff';
  win.style.width = '260px';

  const progressLabel = document.createElement('div');
  progressLabel.id = 'rwg-progress-label';
  progressLabel.style.marginBottom = '4px';
  progressLabel.textContent = getRwgUiText('equilibrate.progressMinimum');

  const barContainer = document.createElement('div');
  barContainer.style.width = '100%';
  barContainer.style.height = '20px';
  barContainer.style.background = '#444';
  barContainer.style.marginBottom = '12px';

  const bar = document.createElement('div');
  bar.style.height = '100%';
  bar.style.width = '0%';
  bar.style.background = '#0f0';
  barContainer.appendChild(bar);

  const statsDiv = document.createElement('div');
  statsDiv.style.marginBottom = '12px';
  const stableRefText = document.createElement('div');
  stableRefText.textContent = getRwgUiText('equilibrate.refinementsStability', 'Number of refinements from stability: {value}', { value: 0 });
  const unstableRefText = document.createElement('div');
  unstableRefText.textContent = getRwgUiText('equilibrate.refinementsInstability', 'Number of refinements from instability: {value}', { value: 0 });
  const timeSimText = document.createElement('div');
  timeSimText.textContent = getRwgUiText('equilibrate.timeSimulated', 'Time simulated: {value}', { value: '0s' });
  statsDiv.appendChild(stableRefText);
  statsDiv.appendChild(unstableRefText);
  statsDiv.appendChild(timeSimText);
  const stepsText = document.createElement('div');
  stepsText.textContent = getRwgUiText('equilibrate.stepsSimulated', undefined, { value: 0, total: formatNumber(terraformingParameters.gameplay.equilibration.maximumSteps, true) });
  statsDiv.appendChild(stepsText);

  const endBtn = document.createElement('button');
  endBtn.id = 'rwg-end-early-btn';
  endBtn.textContent = getRwgUiText('equilibrate.endEarly', 'End Early');
  endBtn.onclick = () => { cancelToken.endEarly = true; };

  const addTimeBtn = document.createElement('button');
  addTimeBtn.textContent = getRwgUiText('equilibrate.addTime', undefined, { value: formatNumber(terraformingParameters.gameplay.equilibration.additionalSteps, true) });
  addTimeBtn.onclick = () => {
    cancelToken.addSteps = (cancelToken.addSteps || 0) + terraformingParameters.gameplay.equilibration.additionalSteps;
  };

  const cancelBtn = document.createElement('button');
  cancelBtn.textContent = getRwgUiText('equilibrate.cancel', 'Cancel');
  cancelBtn.onclick = () => { cancelToken.cancelled = true; };

  win.appendChild(progressLabel);
  win.appendChild(barContainer);
  win.appendChild(statsDiv);
  win.appendChild(endBtn);
  win.appendChild(addTimeBtn);
  win.appendChild(cancelBtn);
  overlay.appendChild(win);
  document.body.appendChild(overlay);

  try {
    const eqInput = buildEquilibrationInputParams(res);
    const result = await runEquilibration(eqInput, {
      cancelToken
    }, (p, info) => {
      progressLabel.textContent = getRwgUiText(info.phase === 'verifying' ? 'equilibrate.progressAdditional' : 'equilibrate.progressMinimum');
      bar.style.width = `${(p * 100).toFixed(2)}%`;
      if (info) {
        stepsText.textContent = getRwgUiText('equilibrate.stepsSimulated', undefined, { value: formatNumber(info.step, true), total: formatNumber(info.stepBudget, true) });
        stableRefText.textContent = getRwgUiText(
          'equilibrate.refinementsStabilityTarget',
          undefined,
          { value: info.refinementsFromStability || 0 }
        );
        unstableRefText.textContent = getRwgUiText(
          'equilibrate.refinementsInstability',
          'Number of refinements from instability: {value}',
          { value: info.refinementsFromInstability || 0 }
        );
        if (typeof formatDuration === 'function') {
          const seconds = (info.simulatedMs || 0) / 1000 * 86400;
          timeSimText.textContent = getRwgUiText('equilibrate.timeSimulated', 'Time simulated: {value}', { value: formatDuration(seconds) });
        }
      }
    });
    const mergedAfterEq = deepMerge(defaultPlanetParameters, result.override);
    const newRes = { ...res, override: result.override, merged: mergedAfterEq };
    syncResultStarData(newRes);
    return newRes;
  } catch (e) {
    if (e?.message === 'cancelled') {
      return null;
    }
    throw e;
  } finally {
    if (typeof setGameSpeed === 'function') setGameSpeed(prevSpeed);
    if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
  }
}

function renderWorldDetail(res, seedUsed, forcedType, options = {}) {
  const fmt = typeof formatNumber === 'function' ? formatNumber : (n => n);
  const c = res.merged?.celestialParameters || {};
  const gravityPenaltyEnabled = (res.override?.gravityPenaltyEnabled ?? res.merged?.gravityPenaltyEnabled ?? res.gravityPenaltyEnabled) !== false;
  const seedString = res.seedString;
  const r = res.merged?.resources || {};
  const cls = res.override?.classification || res.merged?.classification;
  const surf = r.surface || {};
  const temps = res.override?.finalTemps || null;
  const ug = r.underground || {};
  const geoMax = ug.geothermal?.maxDeposits ?? 0;
  const coreHeatFlux = Math.max(0, c.coreHeatFlux || 0);
  const fluxWm2 = estimateFlux(res);
  const teqCalc = estimateEquilibriumTemp(res, fluxWm2);
  const teqDisplay = cls?.TeqK || (teqCalc ? Math.round(teqCalc) : null);
  // Star summary + parent body if any
  const star = syncResultStarData(res);
  const toDisplayTemp = typeof toDisplayTemperature === 'function' ? toDisplayTemperature : (v => v);
  const tempUnit = typeof getTemperatureUnit === 'function' ? getTemperatureUnit() : 'K';
  const starPanel = `
    <details class="rwg-card rwg-collapsible" open>
      <summary class="rwg-collapsible-summary"><span class="summary-arrow">▼</span>${getRwgUiText('details.starDetailsTitle', 'Star Details')}</summary>
      <div class="rwg-collapsible-body">
        <h3>${getRwgUiText('details.starTitle', 'Star: {value}', { value: star.name })}</h3>
        <div class="rwg-infobar">
          <div class="rwg-chip"><div class="label">${getRwgUiText('details.spectral', 'Spectral')}</div><div class="value">${star.spectralType}</div></div>
          <div class="rwg-chip"><div class="label">${getRwgUiText('details.luminosity', 'Luminosity')}</div><div class="value">${(star.luminositySolar).toFixed(3)} L☉</div></div>
          <div class="rwg-chip"><div class="label">${getRwgUiText('details.mass', 'Mass')}</div><div class="value">${(star.massSolar).toFixed(3)} M☉</div></div>
          <div class="rwg-chip"><div class="label">${getRwgUiText('details.temp', 'Temp')}</div><div class="value">${fmt(toDisplayTemp(star.temperatureK))} ${tempUnit}</div></div>
        </div>
      </div>
    </details>`;

  const parent = c.parentBody ? `
    <div class="rwg-card">
      <h3>${getRwgUiText('details.parentBodyTitle', 'Parent Body: {value}', { value: c.parentBody.name })}</h3>
      <div class="rwg-infobar">
        <div class="rwg-chip"><div class="label">${getRwgUiText('details.mass', 'Mass')}</div><div class="value">${fmt(c.parentBody.mass)}</div></div>
        <div class="rwg-chip"><div class="label">${getRwgUiText('details.radius', 'Radius')}</div><div class="value">${fmt(c.parentBody.radius)} km</div></div>
        <div class="rwg-chip"><div class="label">${getRwgUiText('details.orbitRadius', 'Orbit Radius')}</div><div class="value">${fmt(c.parentBody.orbitRadius)} km</div></div>
      </div>
    </div>` : '';
  const specialSeedEffects = Array.isArray(res?.specialEffects)
    ? res.specialEffects
    : (Array.isArray(res?.merged?.rwgMeta?.specialEffects) ? res.merged.rwgMeta.specialEffects : []);
  const specialSeedDesigner = res?.specialSeedDesigner || res?.merged?.rwgMeta?.specialSeedDesigner || '';
  const uniqueSpecialSeedEffects = [];
  const seenSpecialSeedEffects = new Set();
  specialSeedEffects.forEach((entry) => {
    const id = entry?.id || '';
    const description = getSpecialSeedEffectDescription(entry) || id;
    const dedupeKey = `${id}::${description}`;
    if (seenSpecialSeedEffects.has(dedupeKey)) {
      return;
    }
    seenSpecialSeedEffects.add(dedupeKey);
    uniqueSpecialSeedEffects.push({ description });
  });
  const specialEffectsPanel = (specialSeedDesigner || uniqueSpecialSeedEffects.length) ? `
    <div class="rwg-card">
      <h3>${getRwgUiText('details.specialSeedEffects', 'Special Seed Effects')}</h3>
      ${specialSeedDesigner ? `<div class="rwg-row"><span>${getRwgUiText('details.designedBy', 'Designed by {value}', { value: specialSeedDesigner })}</span></div>` : ''}
      ${uniqueSpecialSeedEffects.map((entry) => {
        return `<div class="rwg-row rwg-row-negative"><span>${entry.description}</span></div>`;
      }).join('')}
    </div>` : '';

  const sm = typeof spaceManager !== 'undefined' ? spaceManager : globalThis.spaceManager;
  const worldSeed = String(res.seedString || seedUsed || '');
  const defaultWorldName = getSpecialSeedDisplayName(res);
  const worldName = sm?.randomWorldStatuses?.[worldSeed]?.name || defaultWorldName;
  const renameControl = options.renameWorld === false || !worldSeed
    ? ''
    : `<button type="button" class="artificial-history-edit-btn" aria-label="${escapeTooltipAttribute(getRwgUiText('details.renameWorldTitle', 'Rename this random world'))}"></button>`;
  const replayAllowed = isReplayableSeedResult(res);
  const eqState = getRandomWorldEquilibrationState(seedUsed, res.seedString, isSpecialSeedResult(res), resultSkipsEquilibration(res));
  const equilibrateDisabled = eqState.skipEquilibration;
  const alreadyTerraformed = (res.seedString && sm?.isSeedTerraformed)
    ? sm.isSeedTerraformed(res.seedString)
    : (seedUsed && sm?.isSeedTerraformed ? sm.isSeedTerraformed(seedUsed) : false);
  const lockedByStory = sm?.isRandomTravelLocked ? sm.isRandomTravelLocked() : false;
  const travelDisabled = lockedByStory || (alreadyTerraformed && !replayAllowed) || !eqState.satisfied;
  const showTemps = !seedUsed || eqState.eqDone;
  const meanTVal = (showTemps && temps)
    ? `${fmt(Math.round(toDisplayTemp(temps.mean)))} ${tempUnit}`
    : '—';
  const dayTVal = (showTemps && temps)
    ? `${fmt(Math.round(toDisplayTemp(temps.day)))} ${tempUnit}`
    : '—';
  const nightTVal = (showTemps && temps)
    ? `${fmt(Math.round(toDisplayTemp(temps.night)))} ${tempUnit}`
    : '—';
  const galaxy = globalThis?.galaxyManager;
  const galaxyEnabled = Boolean(galaxy?.enabled);
  const sectorChip = (galaxyEnabled && c.sector)
    ? `<div class="rwg-chip"><div class="label">${getRwgUiText('details.sector', 'Sector')}</div><div class="value">${c.sector}</div></div>`
    : '';
  const warningMsg = galaxyInvasionManager.dagon.active
    ? t('ui.space.invasion.dagon.travelLocked')
    : lockedByStory
    ? getRwgUiText('warnings.completeCurrentStory', 'You must complete the story for the current world first')
    : ((!replayAllowed && alreadyTerraformed)
      ? getRwgUiText('warnings.alreadyTerraformed', 'This world has already been terraformed.')
      : getRandomWorldTravelEquilibrationWarning(eqState));
  const gWarn = gravityPenaltyEnabled ? createGravityWarning(c.gravity, fmt, { includeFlavor: true }) : '';
  const worldPanel = `
    <details class="rwg-card rwg-collapsible" open>
      <summary class="rwg-collapsible-summary"><span class="summary-arrow">▼</span>${getRwgUiText('details.worldDetailsTitle', 'World Details')}</summary>
      <div class="rwg-collapsible-body">
      <h3 class="rwg-world-name artificial-history-name">
        <span class="artificial-history-name-text">${escapeTooltipAttribute(worldName)}</span>
        ${renameControl}
      </h3>
      <div class="rwg-control-row">
        <button id="rwg-equilibrate-btn" class="rwg-btn" ${equilibrateDisabled ? 'disabled' : ''}>${getRwgUiText('controls.equilibrate', 'Equilibrate')}</button>
        <span id="rwg-equilibrate-info" class="info-tooltip-icon">&#9432;</span>
        <button id="rwg-travel-btn" class="rwg-btn" ${travelDisabled ? 'disabled' : ''}>${getRwgUiText('controls.travel', 'Travel')}</button>
      </div>
      ${warningMsg ? `<div class="rwg-control-row rwg-warning-row"><span id="rwg-travel-warning" class="rwg-inline-warning">${getRwgUiText('warnings.inline', '⚠ {value} ⚠', { value: warningMsg })}</span></div>` : ''}
      <div class="rwg-seed-row">
        <div class="rwg-chip rwg-chip-seed">
          <div class="label">${getRwgUiText('details.seed', 'Seed')}</div>
          <div class="value rwg-seed-value">${seedString}</div>
        </div>
      </div>
      <div class="rwg-infobar">
        <div class="rwg-chip"><div class="label">${getRwgUiText('details.orbit', 'Orbit')}</div><div class="value">${(res.orbitAU ?? c.distanceFromSun)?.toFixed ? (res.orbitAU ?? c.distanceFromSun).toFixed(2) : (res.orbitAU ?? c.distanceFromSun)} AU</div></div>
        <div class="rwg-chip"><div class="label">${getRwgUiText('details.radius', 'Radius')}</div><div class="value">${fmt(c.radius)} km</div></div>
        <div class="rwg-chip"><div class="label">${getRwgUiText('details.gravity', 'Gravity')}</div><div class="value">${fmt(c.gravity)} m/s²${gWarn}</div></div>
        <div class="rwg-chip"><div class="label">${getRwgUiText('details.albedo', 'Albedo')}</div><div class="value">${c.albedo}</div></div>
        <div class="rwg-chip"><div class="label">${getRwgUiText('details.spinDuration', 'Spin duration')}</div><div class="value">${fmt(c.spinPeriod)} h</div></div>
        <div class="rwg-chip"><div class="label">${getRwgUiText('details.flux', 'Flux')}</div><div class="value">${fmt((fluxWm2).toFixed ? fluxWm2.toFixed(0) : fluxWm2)} W/m²</div></div>
        ${coreHeatFlux > 0 ? `<div class="rwg-chip"><div class="label">${getRwgUiText('details.coreHeat', 'Core Heat')}</div><div class="value">${fmt(coreHeatFlux)} W/m²</div></div>` : ''}
        <div class="rwg-chip"><div class="label">${getRwgUiText('details.magnetosphere', 'Magnetosphere')}</div><div class="value">${c.hasNaturalMagnetosphere ? getRwgUiText('common.yes', 'Yes') : getRwgUiText('common.no', 'No')}</div></div>
        <div class="rwg-chip"><div class="label">${getRwgUiText('details.geoMax', 'Geo (max)')}</div><div class="value">${geoMax > 0 ? fmt(geoMax) : '—'}</div></div>
        <div class="rwg-chip"><div class="label">${getRwgUiText('details.type', 'Type')}</div><div class="value">${forcedType && forcedType !== 'auto' ? (RWG_WORLD_TYPES[forcedType]?.displayName || forcedType) : (cls?.archetype ? (RWG_WORLD_TYPES[cls.archetype]?.displayName || cls.archetype) : '—')}</div></div>
        <div class="rwg-chip"><div class="label">${getRwgUiText('details.teq', 'Teq')}</div><div class="value">${teqDisplay ? fmt(toDisplayTemp(teqDisplay)) + ' ' + tempUnit : '—'}</div></div>
        <div class="rwg-chip"><div class="label">${getRwgUiText('details.meanT', 'Mean T')}</div><div class="value">${meanTVal}</div></div>
        <div class="rwg-chip"><div class="label">${getRwgUiText('details.dayT', 'Day T')}</div><div class="value">${dayTVal}</div></div>
        <div class="rwg-chip"><div class="label">${getRwgUiText('details.nightT', 'Night T')}</div><div class="value">${nightTVal}</div></div>
        ${sectorChip}
      </div>
      <div class="rwg-columns" style="margin-top:10px;">
        <div>
          <h4>${getRwgUiText('details.atmosphere', 'Atmosphere')}</h4>
          ${renderAtmoTable(res)}
        </div>
        <div>
          <h4>${getRwgUiText('details.surface', 'Surface')}</h4>
          ${renderResourceRow(getRwgUiText('details.landHa', 'Land (ha)'), surf.land)}
          ${renderSurfaceResources(surf)}
        </div>
      </div>
      </div>
    </details>`;

  return `${specialEffectsPanel}${starPanel}${parent}${worldPanel}`;
}

function estimateFlux(res) {
  try {
    const c = res.merged?.celestialParameters || {};
    const star = resolveWorldStar(res);
    const { solarLuminosityW, astronomicalUnitMeters } = terraformingParameters.physical;
    const distanceAU = res.orbitAU ?? c.distanceFromSun;
    if (!star || !distanceAU) return 0;
    const luminosity = Number.isFinite(star.luminositySolar) ? star.luminositySolar : 1;
    if (luminosity <= 0) return 0;
    return (solarLuminosityW * luminosity) / (4 * Math.PI * Math.pow(distanceAU * astronomicalUnitMeters, 2));
  } catch {
    return 0;
  }
}

function estimateEquilibriumTemp(res, fluxWm2) {
  try {
    const c = res.merged?.celestialParameters || {};
    const albedo = c.albedo ?? 0.3;
    const sigma = terraformingParameters.physical.stefanBoltzmannConstant;
    if (!fluxWm2) return null;
    return Math.pow((fluxWm2 * (1 - albedo)) / (4 * sigma), 0.25);
  } catch {
    return null;
  }
}

function renderResourceRow(label, resource, showSmall) {
  const amount = resource?.initialValue ?? 0;
  if (!showSmall && resource?.hideWhenSmall && Math.abs(amount) < 1e-4) return '';
  const fmt = typeof formatNumber === 'function' ? formatNumber : (n => n);
  const v = fmt(amount);
  return `<div class="rwg-row"><span>${label}</span><span>${v}</span></div>`;
}

function renderSurfaceResources(surface) {
  const keys = [];
  Object.values(resourcePhaseGroups).forEach((group) => {
    keys.push(group.surfaceKeys.liquid, group.surfaceKeys.ice);
  });
  keys.push('liquidHydrogen');
  const defaults = defaultPlanetResources?.surface || {};
  const seen = new Set();
  const rows = [];
  keys.forEach((key) => {
    if (seen.has(key)) return;
    seen.add(key);
    const resource = surface[key];
    const amount = resource?.initialValue ?? 0;
    if (!amount) return;
    const defaultResource = defaults[key];
    const label = resource?.displayName || resource?.name || defaultResource?.displayName || defaultResource?.name || key;
    const row = renderResourceRow(label, resource, true);
    if (row) rows.push(row);
  });
  return rows.join('');
}


function estimateGasPressure(res, gasKey) {
  try {
    if (typeof calculateAtmosphericPressure !== 'function') return null;
    const c = res.merged?.celestialParameters || {};
    const amt = res.merged?.resources?.atmospheric?.[gasKey]?.initialValue || 0; // tons
    if (!c.gravity || !c.radius) return null;
    const pa = calculateAtmosphericPressure(amt, c.gravity, c.radius);
    return pa;
  } catch { return null; }
}

function renderAtmoTable(res) {
  const rows = [
    { label: getRwgUiText('atmo.co2', 'CO₂'), key: 'carbonDioxide' },
    { label: getRwgUiText('atmo.n2', 'N₂'), key: 'inertGas' },
    { label: getRwgUiText('atmo.o2', 'O₂'), key: 'oxygen' },
    { label: getRwgUiText('atmo.waterVapor', 'Water Vap.'), key: 'atmosphericWater' },
    { label: getRwgUiText('atmo.safeGhg', 'Safe GHG'), key: 'greenhouseGas' },
    { label: getRwgUiText('atmo.ch4', 'CH₄'), key: 'atmosphericMethane' },
    { label: getRwgUiText('atmo.nh3', 'NH₃'), key: 'atmosphericAmmonia' },
    { label: getRwgUiText('atmo.h2', 'H₂'), key: 'hydrogen' },
    { label: getRwgUiText('atmo.h2so4', 'H₂SO₄'), key: 'sulfuricAcid' }
  ];
  const fmt = typeof formatNumber === 'function' ? formatNumber : (n => n);
  const defaults = globalThis.defaultPlanetParameters?.resources?.atmospheric || {};
  const cells = rows.map(r => {
    const resource = res.merged?.resources?.atmospheric?.[r.key];
    const amt = resource?.initialValue;
    const hideSmall = resource?.hideWhenSmall ?? defaults[r.key]?.hideWhenSmall;
    if (hideSmall && Math.abs(amt ?? 0) < 1e-4) return '';
    const amtText = (amt === undefined || amt === null) ? '—' : fmt(amt);
    const pressurePa = estimateGasPressure(res, r.key);
    const pText = (typeof pressurePa === 'number' && isFinite(pressurePa)) ? formatPascalValue(pressurePa, 2) : '—';
    return `<div class="rwg-row"><span>${r.label}</span><span>${amtText}</span><span>${pText}</span></div>`;
  }).filter(Boolean).join('');
  // Header row
  const header = `<div class="rwg-row"><span><strong>${getRwgUiText('atmo.gas', 'Gas')}</strong></span><span><strong>${getRwgUiText('atmo.amount', 'Amount')}</strong></span><span><strong>${getRwgUiText('atmo.pressure', 'Pressure')}</strong></span></div>`;
  return `<div class="rwg-atmo-table">${header}${cells}</div>`;
}

function renderHistory() {
  const sm = typeof spaceManager !== 'undefined' ? spaceManager : globalThis.spaceManager;
  if (!sm || !historyListEl) return;
  const currentSeed = String(sm.currentRandomSeed ?? '');
  const entries = Object.entries(sm.randomWorldStatuses || {})
    .filter(([, st]) => st?.visited && !st?.artificial)
    .map(([seed, st]) => ({
      name: st.name || getRwgUiText('history.seedName', 'Seed {value}', { value: seed }),
      // Prefer top-level archetype from RWG result; fall back to any embedded classification
      type: (st.cachedArchetype
            || st.archetype
            || st.classification?.archetype
            || st.original?.archetype
            || st.original?.classification?.archetype
            || st.original?.merged?.classification?.archetype
           ) || '—',
      seed,
      colonists: typeof st.colonists === 'number' ? st.colonists : 0,
      stateKey: (String(sm.currentRandomSeed ?? '') === String(seed))
        ? 'current'
        : (st.terraformed ? 'terraformed' : 'abandoned'),
      departedAt: st.departedAt || 0
    }))
    .sort((a, b) => {
      const aCur = a.seed === currentSeed;
      const bCur = b.seed === currentSeed;
      if (aCur && !bCur) return -1;
      if (bCur && !aCur) return 1;
      return b.departedAt - a.departedAt;
    })
    .slice(0, RWG_HISTORY_ROW_LIMIT);
  const newState = JSON.stringify(entries);
  if (newState === lastHistoryState) return;
  lastHistoryState = newState;
  historyData = entries;
  // Hide the entire history container if no visited worlds
  if (historyContainerEl) {
    historyContainerEl.style.display = entries.length ? '' : 'none';
  }
  renderHistoryPage();
}

function renderHistoryPage() {
  if (!historyListEl) return;
  const fmt = typeof formatNumber === 'function' ? formatNumber : (n => n);
  if (!historyHeaderRowEl || historyHeaderRowEl.parentElement !== historyListEl) {
    historyListEl.replaceChildren();
    historyHeaderRowEl = document.createElement('div');
    historyHeaderRowEl.className = 'rwg-history-head';
    ['name', 'type', 'seed', 'population', 'state', 'departed'].forEach((key) => {
      const span = document.createElement('span');
      span.textContent = getRwgUiText(`history.${key}`, key);
      historyHeaderRowEl.appendChild(span);
    });
    historyListEl.appendChild(historyHeaderRowEl);
    historyRowEls = [];
  }

  while (historyRowEls.length < historyData.length) {
    const row = document.createElement('div');
    row.className = 'rwg-history-row';
    ['name', 'type', 'seed', 'pop', 'state', 'departed'].forEach((className) => {
      const span = document.createElement('span');
      if (className !== 'type' && className !== 'state' && className !== 'departed') {
        span.className = className;
      }
      row.appendChild(span);
    });
    historyRowEls.push(row);
    historyListEl.appendChild(row);
  }
  while (historyRowEls.length > historyData.length) {
    const row = historyRowEls.pop();
    row.remove();
  }

  historyData.forEach((r, index) => {
    const row = historyRowEls[index];
    const cells = row.children;
    const displayType = RWG_WORLD_TYPES[r.type]?.displayName || r.type;
    const d = r.departedAt ? new Date(r.departedAt).toLocaleString() : '—';
    const pop = fmt(r.colonists || 0);
    const stateLabel = getRwgUiText(`history.${r.stateKey}`, r.stateKey);
    cells[0].textContent = r.name;
    cells[1].textContent = displayType;
    cells[2].textContent = r.seed;
    cells[3].textContent = pop;
    cells[4].textContent = stateLabel;
    cells[4].className = r.stateKey === 'current' ? 'state-current' : '';
    cells[5].textContent = d;
  });
}

// Hook into Space UI whenever Random subtab is shown
document.addEventListener('click', (e) => {
  const el = e.target.closest('.space-subtab');
  if (!el) return;
  const id = el.dataset.subtab;
  if (id === 'space-random') {
    ensureRandomWorldUI();
  }
});

// If Random gets activated programmatically
if (typeof showSpaceRandomTab === 'function') {
  const originalShow = showSpaceRandomTab;
  showSpaceRandomTab = function() {
    originalShow();
    ensureRandomWorldUI();
  };
}

if (typeof updateSpaceUI === 'function') {
  const originalUpdateSpaceUI = updateSpaceUI;
  updateSpaceUI = function(...args) {
    originalUpdateSpaceUI.apply(this, args);
    updateRandomWorldUI();
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { initializeRandomWorldUI, ensureRandomWorldUI, updateRandomWorldUI, renderWorldDetail, attachEquilibrateHandler, attachTravelHandler };
}



applyLanguageToGameData();

var hopeCreditsImagePath = 'assets/images/hope_credits.webp';
var preloadedHopeCreditsImage = new Image();
preloadedHopeCreditsImage.src = hopeCreditsImagePath;

let defaultPlanet = 'mars';
let tabManager;
let currentPlanetParameters = getPlanetParameters(defaultPlanet);
Object.defineProperty(globalThis, 'currentPlanetParameters', {
  get: () => currentPlanetParameters,
  set: (v) => { currentPlanetParameters = v; },
  configurable: true,
});

let resources = {};
Object.defineProperty(globalThis, 'resources', {
  get: () => resources,
  set: (v) => { resources = v; },
  configurable: true,
});
let maintenanceFraction = currentPlanetParameters.buildingParameters.maintenanceFraction;
let shipEfficiency = 1;
let dayNightCycle;
let buildings = {};
Object.defineProperty(globalThis, 'buildings', {
  get: () => buildings,
  set: (value) => {
    buildings = value;
  },
  configurable: true,
});
let colonies = {};
let structures = {};
let populationModule;
let oreScanner = { saveState: () => ({}), loadState: () => {}, scanData: {} };
let projectManager;  // Use ProjectManager instead of individual projects
let storyStarted = false;  // Track if the story has been triggered
let terraforming;
let lifeDesigner;
let lifeManager;
let researchManager;
let fundingModule;
let spaceManager;
let automationManager;
let artificialManager;
let atlasManager;
let warpGateNetworkManager;
let isEquilibrating = false;
let autoTravelContext = {
  active: false,
  skipWorldVisualizerInitialization: false,
  suppressTabSwitch: false,
  restoreTabState: null
};
let autoTravelLoadingPopupElement = null;
let suppressPlanetVisualizerRuntime = false;
let planetVisualizerRuntimeFailed = false;
let planetVisualizerRuntimeFailureReason = '';

const DIFFICULTY_SETTING_DEFAULTS = {
  disableDayNightCycle: false,
  earlyAdvancedOversight: false,
  disableFusionConsumptionScaling: false,
  disableSpeedControls: false,
  immigrationPool: false,
  disableColonistDecay: false,
  unfulfilledMaintenancePenalties: false,
  phaseChangeHeat: false,
  factoryHeating: false,
  lifeThermodynamics: false,
  realisticFactoryEnergyConsumption: false,
  spaceAccessCapacity: false,
  aerobraking: false,
  infinitePatience: false,
  disableDailyPatience: false,
  fixedGoldenAsteroidInterval: false,
  liftersStrippingCap: false,
  orbitalCap: false,
  orbitalCapMultiplier: 1,
  orbitalCountMultiplier: 1,
  allowSpaceStorageBiomassWithdrawOnNonHumanDominion: false,
  disableMoltenSurfaceAttrition: false,
  noOverpopulationCylinders: false,
  fundingMultiplier: 1,
  buildingCostMultiplier: 1,
  researchCostMultiplier: 1,
  workerRequirementMultiplier: 1,
  projectDurationMultiplier: 1,
  megaProjectDurationMultiplier: 1,
  megaProjectCostMultiplier: 1,
  popGrowthMultiplier: 1,
  lifeGrowthMultiplier: 1,
  maintenanceCostMultiplier: 1,
  spaceshipEnergyBeforeSpaceElevatorMultiplier: 1,
  spaceshipEnergyAfterSpaceElevatorMultiplier: 1,
  advancedResearchMultiplier: 1,
  androidHiveMindMultiplier: 1,
  skillPointsGainMultiplier: 1,
  solisPointsGainMultiplier: 1,
  artifactsGainMultiplier: 1,
  galaxyFleetCapacityMultiplier: 1,
  galaxyThreatScalingMultiplier: 1,
  invasionMultiplier: 1,
  artificialWorldConstructionTimeMultiplier: 1,
  rwgRewardsCap: null,
  rwgEffectEffectiveness: 1,
  workersPerAndroid: 1,
  marketPricing: null,
  difficultySettingsLocked: false,
  difficultySettingsLockedWorldKey: '',
  difficultySettingsLockedWorldName: '',
};

let gameSettings = {
  autosaveIntervalSeconds: 300,
  autosaveCount: 3,
  framerate: 30,
  uiScale: 1,
  useCelsius: false,
  colorblindPalette: 'redGreen',
  themeMode: 'darkBlue',
  darkMode: true,
  keepTabRunningAudio: false,
  enableTerraformingSubsteps: true,
  hideCompletedResearch: false,
  hideCompletedInvasions: true,
  hiddenResearchIds: [],
  silenceSolisAlert: false,
  silenceMilestoneAlert: false,
  silenceUnlockAlert: false,
  preserveProjectAutoStart: false,
  preserveProjectSettingsOnTravel: false,
  autobuildAlsoSetsActive: true,
  colonyUpgradeUnchecksAutobuild: false,
  autobuildIgnoreAutoUpgradeColonies: false,
  roundBuildingConstruction: false,
  planetVisualizerDebugEnabled: false,
  keepHiddenStructuresOnTravel: false,
  keepHiddenResearchOnTravel: false,
  noSpecializationWarningOnTravel: false,
  alwaysDisableAutomationOnLoad: false,
  showSpaceStorageResources: false,
  showSpaceStorageInDefaultPanel: false,
  showNetResourceRateWithAutobuild: false,
  highlightFullResourceCaps: false,
  resourceDepletionWarningSeconds: 120,
  autoPauseEnergyEnabled: false,
  autoPauseEnergyThreshold: 0,
  autoPauseColonistsEnabled: false,
  autoPauseColonistsThreshold: 0,
  simplifyGoldenAsteroid: false,
  suppressFaith: false,
  ...DIFFICULTY_SETTING_DEFAULTS,
  scientificNotationThreshold: 1e30,
  pauseKeybind: 'Space',
  dialogueSkipKeybind: 'NumpadAdd',
  fullscreenKeybind: 'F11',
};

Object.defineProperty(globalThis, 'gameSettings', {
  get: () => gameSettings,
  set: (value) => {
    if (Object(value) !== value) {
      return;
    }
    gameSettings = value;
    globalThis.planetVisualizerDebugEnabled = !!gameSettings.planetVisualizerDebugEnabled;
  },
  configurable: true,
});

globalThis.planetVisualizerDebugEnabled = gameSettings.planetVisualizerDebugEnabled;

const colorblindPalettes = {
  redGreen: {
    success: '#4caf50',
    failure: 'red',
    storageBlocked: '#c026d3',
  },
  blueOrange: {
    success: '#0072b2',
    failure: '#e69f00',
    storageBlocked: '#9c4dcc',
  },
  purpleYellow: {
    success: '#7b3294',
    failure: '#fdb863',
    storageBlocked: '#00897b',
  },
  cyanMagenta: {
    success: '#00bfc4',
    failure: '#cc79a7',
    storageBlocked: '#b45309',
  },
  grayscale: {
    success: '#111111',
    failure: '#777777',
    storageBlocked: '#444444',
  },
};

function getColorblindPaletteKey() {
  return colorblindPalettes[gameSettings.colorblindPalette]
    ? gameSettings.colorblindPalette
    : 'redGreen';
}

function getStatusColor(status) {
  const paletteKey = getColorblindPaletteKey();
  const palette = colorblindPalettes[paletteKey];
  if (status === 'success' && paletteKey === 'redGreen' && gameSettings.themeMode === 'oledBlack') {
    return '#6AA84F';
  }
  if (status === 'failure' && paletteKey === 'redGreen' && gameSettings.themeMode === 'oledBlack') {
    return '#ef7070';
  }
  if (status === 'storageBlocked' && paletteKey === 'redGreen' && gameSettings.themeMode === 'oledBlack') {
    return '#f472f4';
  }
  if (status === 'storageBlocked') {
    return palette.storageBlocked;
  }
  return status === 'success' ? palette.success : palette.failure;
}

function getStatusProgressBackground(progressPercent) {
  return `linear-gradient(to right, ${getStatusColor('success')} ${progressPercent}%, #ccc ${progressPercent}%)`;
}

function applyColorblindPaletteSettings() {
  const root = document.documentElement;
  root.style.setProperty('--status-success-color', getStatusColor('success'));
  root.style.setProperty('--status-failure-color', getStatusColor('failure'));
  root.style.setProperty('--status-storage-blocked-color', getStatusColor('storageBlocked'));
}

applyColorblindPaletteSettings();
let globalEffects = new EffectableEntity({description : 'Manages global effects'});
let skillManager;
let solisManager;
let warpGateCommand;
let patienceManager;
let rwgManager;
let galaxyManager;
let galaxyInvasionManager;
let nanotechManager;
let followersManager;
let milestonesManager;
let earthManager;
let achievementManager;
let playTimeSeconds = 0;
let totalPlayTimeSeconds = 0;
let realPlayTimeSeconds = 0;
let totalRealPlayTimeSeconds = 0;
let fastestTerraformDays = null;
let fastestTerraformRealSeconds = null;
let birchWorldTerraformTimeSeconds = null;
let birchWorldTerraformRealTimeSeconds = null;
let gameCompleted = false;
let gameSpeed = 1;

Object.defineProperty(globalThis, 'galaxyManager', {
  get: () => galaxyManager,
  set: (value) => { galaxyManager = value; },
  configurable: true,
});

Object.defineProperty(globalThis, 'galaxyInvasionManager', {
  get: () => galaxyInvasionManager,
  set: (value) => { galaxyInvasionManager = value; },
  configurable: true,
});

Object.defineProperty(globalThis, 'artificialManager', {
  get: () => artificialManager,
  set: (value) => { artificialManager = value; },
  configurable: true,
});

Object.defineProperty(globalThis, 'atlasManager', {
  get: () => atlasManager,
  set: (value) => { atlasManager = value; },
  configurable: true,
});

Object.defineProperty(globalThis, 'isEquilibrating', {
  get: () => isEquilibrating,
  set: (value) => { isEquilibrating = !!value; },
  configurable: true,
});

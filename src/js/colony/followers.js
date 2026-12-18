function getFollowersText(path, fallback, vars) {
  try {
    return t(path, vars, fallback);
  } catch (error) {
    return fallback;
  }
}

const FOLLOWERS_ZEAL_WORKER_EFFECT_SOURCE_ID = 'followersZealWorkerEfficiency';
const FOLLOWERS_ART_WORKER_EFFECT_SOURCE_ID = 'followersArtWorkerEfficiency';

class FollowersManager extends EffectableEntity {
  constructor() {
    super({
      description: getFollowersText('ui.colony.followers.managerDescription', 'Manages followers systems'),
      resetAt: GAME_RESET_LEVEL.NEW_GAME
    });
    this.enabled = false;
    this.assignmentMode = 'manual';
    this.assignmentStep = 1;
    this.autoAssignId = null;
    this.manualAssignments = {};
    this.weights = {};
    this.lastProductionRates = {};
    this.lastAppliedAssignments = {};
    this.orbitalStorageCapBonusCache = {};
    this.faithInitialized = false;
    this.worldBelieverRatio = 0.1;
    this.galacticPopulation = 0;
    this.nonBirchGalacticBelievers = 0;
    this.galacticBelievers = 0;
    this.birchWorldPopulation = 0;
    this.birchWorldBelievers = 0;
    this.smbhGalacticPopulationContribution = 0;
    this.smbhGalacticBelieversContribution = 0;
    this.galacticBelieverPercentFallback = 0.1;
    this.lastFaithWorldConversionRate = 0;
    this.lastFaithGalacticConversionRate = 0;
    this.lastFaithWorldCap = 0.15;
    this.artifactsInvested = 0;
    this.fundingInvested = 0;
    this.artifactInvestmentStep = 1;
    this.fundingInvestmentStep = 1000;
    this.holyWorldPoints = 0;
    this.holyWorldCompletions = 0;
    this.holyWorldConsecratedWorlds = {};
    this.holyWorldShopPurchases = this.createEmptyHolyWorldShopPurchases();
    this.uiDirty = true;
    this.ensureTrackedOrbitals();
  }

  markUIDirty() {
    this.uiDirty = true;
  }

  createEmptyHolyWorldShopPurchases() {
    return {
      festivalGoldenDuration: 0,
      patienceMax: 0,
      conversionPower: 0
    };
  }

  getHolyWorldShopItems() {
    return [
      {
        id: 'festivalGoldenDuration',
        label: getFollowersText('ui.colony.followers.holyWorld.shop.festivalGoldenDuration.label', 'Festival and Gold Duration +5s'),
        description: getFollowersText('ui.colony.followers.holyWorld.shop.festivalGoldenDuration.description', 'Increases Festival and Golden Asteroid multiplier durations by 5 seconds each.'),
        maxPurchases: 18,
        cost: 1
      },
      {
        id: 'patienceMax',
        label: getFollowersText('ui.colony.followers.holyWorld.shop.patienceMax.label', 'Maximum Patience +1'),
        description: getFollowersText('ui.colony.followers.holyWorld.shop.patienceMax.description', 'Increases maximum patience by 1.'),
        maxPurchases: 12,
        cost: 1
      },
      {
        id: 'conversionPower',
        label: getFollowersText('ui.colony.followers.holyWorld.shop.conversionPower.label', 'Conversion Power +10%'),
        description: getFollowersText('ui.colony.followers.holyWorld.shop.conversionPower.description', 'Increases Faith conversion power by 10%.'),
        maxPurchases: 10,
        cost: 1
      }
    ];
  }

  getHolyWorldShopItemMap() {
    const map = {};
    const items = this.getHolyWorldShopItems();
    for (let i = 0; i < items.length; i += 1) {
      map[items[i].id] = items[i];
    }
    return map;
  }

  getCurrentWorldHolyKey() {
    if (spaceManager.currentRandomSeed !== null) {
      return `seed:${spaceManager.currentRandomSeed}`;
    }
    if (spaceManager.currentArtificialKey !== null) {
      return `artificial:${spaceManager.currentArtificialKey}`;
    }
    return `planet:${spaceManager.currentPlanetKey}`;
  }

  isCurrentWorldHolyConsecrated() {
    return !!this.holyWorldConsecratedWorlds[this.getCurrentWorldHolyKey()];
  }

  resetConsecrationForSeed(seed) {
    const key = `seed:${String(seed)}`;
    if (!this.holyWorldConsecratedWorlds[key]) {
      return;
    }
    delete this.holyWorldConsecratedWorlds[key];
    this.markUIDirty();
  }

  getHolyWorldCostScale() {
    return 2 ** Math.max(0, this.holyWorldCompletions);
  }

  getHolyWorldCost() {
    const scale = this.getHolyWorldCostScale();
    return {
      colony: {
        metal: 1e12 * scale,
        glass: 1e12 * scale,
        superalloys: 1e11 * scale,
        components: 1e10 * scale,
        electronics: 1e10 * scale
      }
    };
  }

  canAffordHolyWorldCost() {
    const cost = this.getHolyWorldCost();
    for (const category in cost) {
      for (const resourceName in cost[category]) {
        if (resources[category][resourceName].value < cost[category][resourceName]) {
          return false;
        }
      }
    }
    return true;
  }

  deductHolyWorldCost() {
    const cost = this.getHolyWorldCost();
    for (const category in cost) {
      for (const resourceName in cost[category]) {
        resources[category][resourceName].decrease(cost[category][resourceName]);
      }
    }
  }

  getHolyWorldOccupancyRatio() {
    const cap = Math.max(0, resources.colony.colonists.cap || 0);
    if (cap <= 0) {
      return 0;
    }
    return Math.max(0, resources.colony.colonists.value) / cap;
  }

  getHolyWorldEcumenopolisCoverage() {
    const geometricLand = Math.max(0, resolveWorldGeometricLand(terraforming));
    if (geometricLand <= 0) {
      return 0;
    }
    const ecumenopolis = colonies.t7_colony;
    const activeCount = Number.isFinite(ecumenopolis?.activeNumber)
      ? ecumenopolis.activeNumber
      : (typeof buildingCountToNumber === 'function'
        ? buildingCountToNumber(ecumenopolis?.active)
        : Math.max(0, Math.floor(Number(ecumenopolis?.active) || 0)));
    return (activeCount * ecumenopolis.requiresLand) / geometricLand;
  }

  getHolyWorldRequirements() {
    const noOtherSpecialization = !hasOtherWorldSpecialization(null);
    const terraformed = spaceManager.isCurrentWorldTerraformed();
    const ecumenopolisCoverage = this.getHolyWorldEcumenopolisCoverage();
    const occupancyRatio = this.getHolyWorldOccupancyRatio();
    return [
      {
        id: 'terraformed',
        label: getFollowersText('ui.colony.followers.holyWorld.requirements.terraformed', 'World is fully terraformed'),
        met: terraformed
      },
      {
        id: 'noOtherSpecialization',
        label: getFollowersText('ui.colony.followers.holyWorld.requirements.noOtherSpecialization', 'No other world specialization complete or ongoing'),
        met: noOtherSpecialization
      },
      {
        id: 'ecumenopolisCoverage',
        label: getFollowersText(
          'ui.colony.followers.holyWorld.requirements.ecumenopolisCoverage',
          'Ecumenopolis coverage at least 80% ({value}%)',
          { value: formatNumber(ecumenopolisCoverage * 100, false, 2) }
        ),
        met: ecumenopolisCoverage >= 0.8
      },
      {
        id: 'occupancy',
        label: getFollowersText(
          'ui.colony.followers.holyWorld.requirements.occupancy',
          'Colonist occupancy at least 90% ({value}%)',
          { value: formatNumber(occupancyRatio * 100, false, 2) }
        ),
        met: occupancyRatio >= 0.9
      }
    ];
  }

  isFaithSuppressed() {
    return !!gameSettings.suppressFaith;
  }

  canConsecrateHolyWorld() {
    if (!this.enabled || this.isCurrentWorldHolyConsecrated() || this.isFaithSuppressed()) {
      return false;
    }
    const requirements = this.getHolyWorldRequirements();
    for (let i = 0; i < requirements.length; i += 1) {
      if (!requirements[i].met) {
        return false;
      }
    }
    return this.canAffordHolyWorldCost();
  }

  consecrateHolyWorld() {
    if (!this.canConsecrateHolyWorld()) {
      return false;
    }
    this.deductHolyWorldCost();
    const key = this.getCurrentWorldHolyKey();
    this.holyWorldConsecratedWorlds[key] = true;
    this.holyWorldCompletions += 1;
    this.markUIDirty();
    return true;
  }

  getHolyWorldPointBalance() {
    return this.holyWorldPoints;
  }

  getHolyWorldTravelPointGain() {
    if (this.isFaithSuppressed()) {
      return 0;
    }
    return this.isCurrentWorldHolyConsecrated() ? terraforming.getSpecializationPointMultiplier() : 0;
  }

  getHolyWorldShopPurchaseCount(id) {
    return this.holyWorldShopPurchases[id] || 0;
  }

  canPurchaseHolyWorldUpgrade(item) {
    if (this.isFaithSuppressed()) {
      return false;
    }
    const purchases = this.getHolyWorldShopPurchaseCount(item.id);
    if (purchases >= item.maxPurchases) {
      return false;
    }
    return this.holyWorldPoints >= item.cost;
  }

  purchaseHolyWorldUpgrade(id, purchaseCount = 1) {
    if (this.isFaithSuppressed()) {
      return false;
    }
    const itemMap = this.getHolyWorldShopItemMap();
    const item = itemMap[id];
    if (!item || purchaseCount <= 0) {
      return false;
    }
    const currentPurchases = this.getHolyWorldShopPurchaseCount(id);
    const remaining = Math.max(0, item.maxPurchases - currentPurchases);
    const maxAffordable = Math.floor(this.holyWorldPoints / item.cost);
    const actual = Math.min(purchaseCount, remaining, maxAffordable);
    if (actual <= 0) {
      return false;
    }
    this.holyWorldPoints -= actual * item.cost;
    this.holyWorldShopPurchases[id] = currentPurchases + actual;
    this.applyHolyWorldEffects();
    this.markUIDirty();
    return true;
  }

  respecHolyWorldShop() {
    if (this.isFaithSuppressed()) {
      return;
    }
    const items = this.getHolyWorldShopItems();
    let refund = 0;
    for (let i = 0; i < items.length; i += 1) {
      const item = items[i];
      refund += this.getHolyWorldShopPurchaseCount(item.id) * item.cost;
    }
    this.holyWorldPoints += refund;
    this.holyWorldShopPurchases = this.createEmptyHolyWorldShopPurchases();
    this.applyHolyWorldEffects();
    this.markUIDirty();
  }

  getHolyWorldFestivalDurationBonusMs() {
    if (this.isFaithSuppressed()) {
      return 0;
    }
    return this.getHolyWorldShopPurchaseCount('festivalGoldenDuration') * 5000;
  }

  getHolyWorldPatienceMaxBonus() {
    if (this.isFaithSuppressed()) {
      return 0;
    }
    return this.getHolyWorldShopPurchaseCount('patienceMax');
  }

  getHolyWorldConversionPowerMultiplier() {
    if (this.isFaithSuppressed()) {
      return 1;
    }
    return 1 + (this.getHolyWorldShopPurchaseCount('conversionPower') * 0.1);
  }

  applyHolyWorldEffects() {
    if (!this.enabled || this.isFaithSuppressed()) {
      removeEffect({ target: 'global', sourceId: 'holyWorld' });
      removeEffect({ target: 'patienceManager', sourceId: 'holyWorld' });
      return;
    }
    addEffect({
      target: 'global',
      type: 'festivalDurationBonusMs',
      value: this.getHolyWorldFestivalDurationBonusMs(),
      effectId: 'holyworld-festival-duration',
      sourceId: 'holyWorld'
    });
    addEffect({
      target: 'global',
      type: 'goldenAsteroidDurationBonusMs',
      value: this.getHolyWorldFestivalDurationBonusMs(),
      effectId: 'holyworld-golden-duration',
      sourceId: 'holyWorld'
    });
    addEffect({
      target: 'patienceManager',
      type: 'patienceMaxHoursBonus',
      value: this.getHolyWorldPatienceMaxBonus(),
      effectId: 'holyworld-patience-max',
      sourceId: 'holyWorld'
    });
  }

  syncPopulationWorkerEffect(sourceId, effectId, multiplier, name) {
    if (Math.abs(multiplier - 1) <= 1e-9) {
      removeEffect({ target: 'population', sourceId });
      return;
    }
    addEffect({
      target: 'population',
      type: 'colonistWorkerEfficiencyMultiplier',
      value: multiplier,
      effectId,
      sourceId,
      name
    });
  }

  applyPopulationEffects() {
    if (!isManagerEffectivelyEnabled(this, 'followersManager') || this.isFaithSuppressed()) {
      removeEffect({ target: 'population', sourceId: FOLLOWERS_ZEAL_WORKER_EFFECT_SOURCE_ID });
      removeEffect({ target: 'population', sourceId: FOLLOWERS_ART_WORKER_EFFECT_SOURCE_ID });
      return;
    }
    this.syncPopulationWorkerEffect(
      FOLLOWERS_ZEAL_WORKER_EFFECT_SOURCE_ID,
      'followers-zeal-worker-efficiency',
      1 + this.getZealWorkerEfficiencyBonus(),
      getFollowersText('ui.colony.followers.faith.bonuses.zeal', 'Zeal (Worker Efficiency)')
    );
    this.syncPopulationWorkerEffect(
      FOLLOWERS_ART_WORKER_EFFECT_SOURCE_ID,
      'followers-art-worker-efficiency',
      this.getArtWorkerPerColonistMultiplier(),
      getFollowersText('ui.colony.followers.art.title', 'Art Gallery')
    );
  }

  getOrbitalConfigs() {
    return followersOrbitalParameters.orbitals.filter(config => (
      !config.enableFlag || this.isBooleanFlagSet(config.enableFlag)
    ));
  }

  ensureTrackedOrbitals() {
    const configs = this.getOrbitalConfigs();
    let autoAssignStillValid = false;
    for (let i = 0; i < configs.length; i += 1) {
      const id = configs[i].id;
      if (id === this.autoAssignId) {
        autoAssignStillValid = true;
      }
      if (!Number.isFinite(this.manualAssignments[id])) {
        this.manualAssignments[id] = 0;
      }
      if (!Number.isFinite(this.weights[id])) {
        this.weights[id] = 0;
      }
      if (!Number.isFinite(this.lastProductionRates[id])) {
        this.lastProductionRates[id] = 0;
      }
      if (!Number.isFinite(this.lastAppliedAssignments[id])) {
        this.lastAppliedAssignments[id] = 0;
      }
    }
    if (!autoAssignStillValid) {
      this.autoAssignId = null;
    }
  }

  clampPercent(value) {
    if (value <= 0) {
      return 0;
    }
    if (value >= 1) {
      return 1;
    }
    return value;
  }

  getCurrentWorldPopulation() {
    return Math.max(0, resources.colony.colonists.value);
  }

  getGalacticBelieverPercent() {
    if (this.galacticPopulation > 0) {
      return this.clampPercent(this.galacticBelievers / this.galacticPopulation);
    }
    return this.clampPercent(this.galacticBelieverPercentFallback);
  }

  syncGalacticBelievers() {
    const nonBirchBelievers = Math.max(0, this.nonBirchGalacticBelievers || 0);
    const birchBelievers = Math.max(0, this.birchWorldBelievers || 0);
    this.galacticPopulation = Math.max(0, spaceManager.galacticPopulation || 0);
    this.galacticBelievers = this.isCurrentWorldSupermassiveShellworld()
      ? nonBirchBelievers
      : nonBirchBelievers + birchBelievers;
    if (this.galacticPopulation > 0 && this.galacticBelievers > this.galacticPopulation) {
      this.galacticBelievers = this.galacticPopulation;
    }
  }

  getWorldBelieverPercent() {
    return this.clampPercent(this.worldBelieverRatio);
  }

  setWorldBelieverPercent(percent) {
    this.worldBelieverRatio = this.clampPercent(percent);
  }

  getWorldBelievers() {
    return this.getWorldBelieverPercent() * this.getCurrentWorldPopulation();
  }

  getPilgrimGrowthBonus() {
    if (this.isFaithSuppressed()) {
      return 0;
    }
    return this.getGalacticBelieverPercent();
  }

  getZealWorkerEfficiencyBonus() {
    if (this.isFaithSuppressed()) {
      return 0;
    }
    return this.getWorldBelieverPercent() * 2;
  }

  getArtPowerPopulation() {
    return Math.max(0, this.galacticPopulation + this.getCurrentWorldPopulation());
  }

  getArtifactInvestmentStep() {
    return this.artifactInvestmentStep;
  }

  getFundingInvestmentStep() {
    return this.fundingInvestmentStep;
  }

  setArtifactInvestmentStep(step) {
    const next = Math.max(1, step);
    this.artifactInvestmentStep = next;
    this.markUIDirty();
  }

  setFundingInvestmentStep(step) {
    const next = Math.max(1, step);
    this.fundingInvestmentStep = next;
    this.markUIDirty();
  }

  divideArtifactInvestmentStep() {
    this.setArtifactInvestmentStep(this.artifactInvestmentStep / 10);
  }

  multiplyArtifactInvestmentStep() {
    this.setArtifactInvestmentStep(this.artifactInvestmentStep * 10);
  }

  divideFundingInvestmentStep() {
    this.setFundingInvestmentStep(this.fundingInvestmentStep / 10);
  }

  multiplyFundingInvestmentStep() {
    this.setFundingInvestmentStep(this.fundingInvestmentStep * 10);
  }

  getArtifactResource() {
    return resources.special.alienArtifact;
  }

  getFundingResource() {
    return resources.colony.funding;
  }

  investArtifacts(amount) {
    const value = Math.max(0, amount);
    if (value <= 0) {
      return false;
    }
    const artifactResource = this.getArtifactResource();
    const invested = Math.min(value, artifactResource.value);
    if (invested <= 0) {
      return false;
    }
    artifactResource.decrease(invested);
    this.artifactsInvested += invested;
    this.markUIDirty();
    return true;
  }

  investArtifactsStep() {
    return this.investArtifacts(this.artifactInvestmentStep);
  }

  investArtifactsMax() {
    const artifactResource = this.getArtifactResource();
    return this.investArtifacts(artifactResource.value);
  }

  investFunding(amount) {
    const value = Math.max(0, amount);
    if (value <= 0) {
      return false;
    }
    const fundingResource = this.getFundingResource();
    const invested = Math.min(value, fundingResource.value);
    if (invested <= 0) {
      return false;
    }
    fundingResource.decrease(invested);
    this.fundingInvested += invested;
    this.markUIDirty();
    return true;
  }

  investFundingStep() {
    return this.investFunding(this.fundingInvestmentStep);
  }

  investFundingMax() {
    const fundingResource = this.getFundingResource();
    return this.investFunding(fundingResource.value);
  }

  getArtifactPowerMultiplier() {
    return Math.max(1, this.artifactsInvested);
  }

  getFundingPowerMultiplier() {
    return Math.max(1, this.fundingInvested);
  }

  getArtPower() {
    const basePower = Math.max(1, this.getArtPowerPopulation());
    return basePower * this.getArtifactPowerMultiplier() * this.getFundingPowerMultiplier();
  }

  getArtHappinessBonus() {
    const artPower = this.getArtPower();
    if (artPower <= 1) {
      return 0;
    }
    return Math.max(0, Math.log10(artPower) / 400);
  }

  getArtWorkerPerColonistMultiplier() {
    return 1 + 5 * this.getArtHappinessBonus();
  }

  getArtPowerSnapshot() {
    const population = this.getArtPowerPopulation();
    const basePower = Math.max(1, population);
    const artifactMultiplier = this.getArtifactPowerMultiplier();
    const fundingMultiplier = this.getFundingPowerMultiplier();
    const artPower = basePower * artifactMultiplier * fundingMultiplier;
    const happinessBonus = artPower > 1 ? Math.max(0, Math.log10(artPower) / 400) : 0;
    return {
      population,
      basePower,
      artifactMultiplier,
      fundingMultiplier,
      artPower,
      artifactsInvested: this.artifactsInvested,
      fundingInvested: this.fundingInvested,
      artifactStep: this.artifactInvestmentStep,
      fundingStep: this.fundingInvestmentStep,
      happinessBonus,
      workerMultiplier: 1 + 5 * happinessBonus
    };
  }

  getApostlesOrbitalsMultiplier() {
    if (this.isFaithSuppressed()) {
      return 1;
    }
    const galacticPercent = this.getGalacticBelieverPercent();
    const bonus = Math.max(0, Math.min(9, (galacticPercent - 0.1) * 10));
    return 1 + bonus;
  }

  getMissionaryGalacticConversionMultiplier() {
    if (this.isFaithSuppressed()) {
      return 1;
    }
    return 1 + this.getWorldBelieverPercent();
  }

  getFaithConversionRatePerSecond() {
    const base = (0.05 / (5 * 3600)) / 0.1;
    return base * this.getHolyWorldConversionPowerMultiplier();
  }

  getCrusadersWorldConversionMultiplier() {
    if (this.isFaithSuppressed()) {
      return 1;
    }
    const worldPopulation = this.getCurrentWorldPopulation();
    if (worldPopulation <= 0) {
      return 1;
    }
    const crusaderRatio = Math.max(0, resources.special.crusaders.value)
      * getCrusaderEffectivenessMultiplier() / worldPopulation;
    const bonusProgress = Math.log10(1 + crusaderRatio * 100) / 2;
    return 1 + Math.max(0, Math.min(1, bonusProgress));
  }

  getCurrentWorldBelieverCap() {
    const capBonus = this.isCurrentWorldHolyConsecrated() ? 0.15 : 0.05;
    return Math.min(1, this.getGalacticBelieverPercent() + capBonus);
  }

  getFaithSnapshot() {
    const faithSuppressed = this.isFaithSuppressed();
    const worldPopulation = this.getCurrentWorldPopulation();
    const worldPercent = this.getWorldBelieverPercent();
    const galacticPercent = this.getGalacticBelieverPercent();
    const apostlesMultiplier = this.getApostlesOrbitalsMultiplier();
    return {
      worldPopulation,
      worldBelievers: worldPopulation * worldPercent,
      worldPercent,
      worldCapPercent: this.getCurrentWorldBelieverCap(),
      galacticPopulation: this.galacticPopulation,
      galacticBelievers: this.galacticBelievers,
      birchWorldPopulation: this.birchWorldPopulation,
      birchWorldBelievers: this.birchWorldBelievers,
      galacticPercent,
      rates: {
        worldPerSecond: faithSuppressed ? 0 : this.lastFaithWorldConversionRate,
        galacticPerSecond: faithSuppressed ? 0 : this.lastFaithGalacticConversionRate
      },
      crusadersWorldConversionMultiplier: faithSuppressed ? 1 : this.getCrusadersWorldConversionMultiplier(),
      bonuses: {
        pilgrim: this.getPilgrimGrowthBonus(),
        zeal: this.getZealWorkerEfficiencyBonus(),
        apostles: apostlesMultiplier - 1,
        missionaries: this.getMissionaryGalacticConversionMultiplier() - 1
      },
      atWorldCap: worldPercent >= this.getCurrentWorldBelieverCap() - 1e-12
    };
  }

  getEmptyPatienceFaithSpendGains() {
    return {
      worldBelieverGain: 0,
      galacticBelieverGain: 0,
      worldPercentGain: 0,
      galacticPercentGain: 0,
      worldCapPercent: 0,
      fillsWorldCap: false
    };
  }

  getPatienceFaithSpendGains(hours) {
    const empty = this.getEmptyPatienceFaithSpendGains();
    if (!this.enabled || this.isFaithSuppressed() || hours <= 0) {
      return empty;
    }

    this.initializeFaithIfNeeded();
    const worldPopulation = this.getCurrentWorldPopulation();
    const galacticPopulation = this.galacticPopulation;
    if (worldPopulation <= 0) {
      return empty;
    }

    let remainingSeconds = hours * 3600;
    let worldPercent = this.getWorldBelieverPercent();
    const galacticPercent = this.getGalacticBelieverPercent();
    const worldCapPercent = this.getCurrentWorldBelieverCap();
    const worldRate = this.getFaithConversionRatePerSecond()
      * worldPercent
      * this.getCrusadersWorldConversionMultiplier();
    let worldPercentGain = 0;
    let fillsWorldCap = false;
    let reachesWorldCap = worldPercent >= worldCapPercent - 1e-12;

    if (!reachesWorldCap && worldRate > 0) {
      const secondsToWorldCap = (worldCapPercent - worldPercent) / worldRate;
      const worldSeconds = Math.min(remainingSeconds, secondsToWorldCap);
      const directWorldGain = Math.min(worldCapPercent - worldPercent, worldRate * worldSeconds);
      worldPercent += directWorldGain;
      worldPercentGain += directWorldGain;
      remainingSeconds -= worldSeconds;
      reachesWorldCap = worldPercent >= worldCapPercent - 1e-12;
      fillsWorldCap = reachesWorldCap;
    }

    let galacticPercentGain = 0;
    if (remainingSeconds > 0 && reachesWorldCap && galacticPopulation > 0 && galacticPercent < 1) {
      const baseWorldConversionRate = this.getFaithConversionRatePerSecond() * worldPercent;
      const galacticRate = (baseWorldConversionRate / 250) * this.getMissionaryGalacticConversionMultiplier();
      if (galacticRate > 0) {
        galacticPercentGain = Math.min(1 - galacticPercent, galacticRate * remainingSeconds);
        worldPercentGain += Math.min(1 - worldPercent, galacticPercentGain);
      }
    }

    return {
      worldBelieverGain: worldPercentGain * worldPopulation,
      galacticBelieverGain: galacticPercentGain * galacticPopulation,
      worldPercentGain,
      galacticPercentGain,
      worldCapPercent,
      fillsWorldCap
    };
  }

  applyPatienceFaithSpend(hours) {
    const gains = this.getPatienceFaithSpendGains(hours);
    if (gains.worldPercentGain <= 0 && gains.galacticPercentGain <= 0) {
      return gains;
    }

    if (gains.worldPercentGain > 0) {
      this.setWorldBelieverPercent(this.getWorldBelieverPercent() + gains.worldPercentGain);
    }

    if (gains.galacticPercentGain > 0 && this.galacticPopulation > 0) {
      const galacticPercent = Math.min(1, this.getGalacticBelieverPercent() + gains.galacticPercentGain);
      this.nonBirchGalacticBelievers = galacticPercent * Math.max(0, spaceManager.nonBirchGalacticPopulation || 0);
      this.birchWorldBelievers = galacticPercent * Math.max(0, spaceManager.birchWorldPopulation || 0);
      this.syncGalacticBelievers();
      this.galacticBelieverPercentFallback = galacticPercent;
    }

    const worldPercent = this.getWorldBelieverPercent();
    const galacticPercent = this.getGalacticBelieverPercent();
    const baseWorldConversionRate = this.getFaithConversionRatePerSecond() * worldPercent;
    this.lastFaithWorldConversionRate = baseWorldConversionRate * this.getCrusadersWorldConversionMultiplier();
    this.lastFaithGalacticConversionRate = 0;
    if (worldPercent >= Math.min(1, galacticPercent + 0.05) - 1e-12 && this.galacticPopulation > 0 && galacticPercent < 1) {
      this.lastFaithGalacticConversionRate = (baseWorldConversionRate / 250) * this.getMissionaryGalacticConversionMultiplier();
    }
    this.lastFaithWorldCap = this.getCurrentWorldBelieverCap();
    this.markUIDirty();
    return gains;
  }

  recalculateGalacticPopulation() {
    const nextPopulation = Math.max(0, spaceManager.galacticPopulation || 0);
    this.birchWorldPopulation = Math.max(0, spaceManager.birchWorldPopulation || 0);
    if (nextPopulation === this.galacticPopulation) {
      this.syncGalacticBelievers();
      return;
    }
    const galacticPercent = this.getGalacticBelieverPercent();
    this.galacticPopulation = nextPopulation;
    this.nonBirchGalacticBelievers = galacticPercent * Math.max(0, spaceManager.nonBirchGalacticPopulation || 0);
    this.galacticBelieverPercentFallback = galacticPercent;
    this.syncGalacticBelievers();
    this.markUIDirty();
  }

  initializeFaithIfNeeded() {
    if (this.faithInitialized) {
      return;
    }
    this.recalculateGalacticPopulation();
    this.nonBirchGalacticBelievers = Math.max(0, spaceManager.nonBirchGalacticPopulation || 0) * 0.1;
    this.birchWorldBelievers = Math.max(0, spaceManager.birchWorldPopulation || 0) * 0.1;
    this.syncGalacticBelievers();
    this.galacticBelieverPercentFallback = 0.1;
    this.setWorldBelieverPercent(this.getGalacticBelieverPercent());
    this.lastFaithWorldCap = this.getCurrentWorldBelieverCap();
    this.faithInitialized = true;
  }

  onColonistsImported(amount) {
    if (!this.enabled || amount <= 0) {
      return;
    }
    this.initializeFaithIfNeeded();
    const currentPopulation = this.getCurrentWorldPopulation();
    if (currentPopulation <= 0) {
      return;
    }
    const previousPopulation = Math.max(0, currentPopulation - amount);
    const previousBelievers = this.getWorldBelieverPercent() * previousPopulation;
    const importedBelievers = amount * this.getGalacticBelieverPercent();
    const nextRatio = (previousBelievers + importedBelievers) / currentPopulation;
    this.setWorldBelieverPercent(nextRatio);
  }

  onTravelDeparture(population = this.getCurrentWorldPopulation()) {
    if (!this.enabled) {
      return;
    }
    this.initializeFaithIfNeeded();
    const worldPopulation = Math.max(0, population);
    if (worldPopulation <= 0) {
      return;
    }
    const worldBelievers = worldPopulation * this.getWorldBelieverPercent();
    if (this.isCurrentWorldSupermassiveShellworld()) {
      this.birchWorldPopulation = worldPopulation;
      this.birchWorldBelievers = worldBelievers;
      this.smbhGalacticPopulationContribution = this.birchWorldPopulation;
      this.smbhGalacticBelieversContribution = this.birchWorldBelievers;
      this.syncGalacticBelievers();
      this.galacticBelieverPercentFallback = this.getGalacticBelieverPercent();
      this.markUIDirty();
      return;
    }
    this.galacticPopulation = spaceManager.galacticPopulation;
    this.nonBirchGalacticBelievers += worldBelievers;
    this.syncGalacticBelievers();
    this.galacticBelieverPercentFallback = this.getGalacticBelieverPercent();
    if (!this.isFaithSuppressed() && this.isCurrentWorldHolyConsecrated()) {
      this.holyWorldPoints += 1;
    }
  }

  isCurrentWorldSupermassiveShellworld() {
    if (spaceManager.currentArtificialKey === null) {
      return false;
    }
    const status = spaceManager.getCurrentWorldStatus();
    const typeCandidates = [
      status?.type,
      status?.classification?.type,
      status?.original?.merged?.classification?.type,
      status?.original?.classification?.type,
      status?.artificialSnapshot?.type
    ];
    const coreCandidates = [
      status?.core,
      status?.classification?.core,
      status?.original?.merged?.classification?.core,
      status?.original?.classification?.core,
      status?.artificialSnapshot?.core
    ];
    const type = typeCandidates.find((value) => value && value !== 'unknown');
    const core = coreCandidates.find((value) => value && value !== 'unknown');
    return type === 'shell' && core === 'smbh';
  }

  updateFaith(deltaTime) {
    if (!this.enabled || this.isFaithSuppressed()) {
      this.lastFaithWorldConversionRate = 0;
      this.lastFaithGalacticConversionRate = 0;
      return;
    }
    this.initializeFaithIfNeeded();
    const worldPopulation = this.getCurrentWorldPopulation();
    if (worldPopulation <= 0 || deltaTime <= 0) {
      this.lastFaithWorldConversionRate = 0;
      this.lastFaithGalacticConversionRate = 0;
      return;
    }

    const seconds = deltaTime / 1000;
    const conversionFactor = this.getFaithConversionRatePerSecond();
    const crusadersMultiplier = this.getCrusadersWorldConversionMultiplier();
    let worldPercent = this.getWorldBelieverPercent();
    let galacticPercent = this.getGalacticBelieverPercent();
    const worldCapBonus = this.isCurrentWorldHolyConsecrated() ? 0.15 : 0.05;
    const galacticSyncCap = Math.min(1, galacticPercent + 0.05);
    const worldCap = Math.min(1, galacticPercent + worldCapBonus);
    this.lastFaithWorldCap = worldCap;

    const baseWorldConversionRate = conversionFactor * worldPercent;
    this.lastFaithWorldConversionRate = baseWorldConversionRate * crusadersMultiplier;
    if (worldPercent < worldCap) {
      const deltaPercent = this.lastFaithWorldConversionRate * seconds;
      worldPercent = Math.min(worldCap, worldPercent + deltaPercent);
      this.setWorldBelieverPercent(worldPercent);
    }

    this.lastFaithGalacticConversionRate = 0;
    if (worldPercent < galacticSyncCap || this.galacticPopulation <= 0 || galacticPercent >= 1) {
      return;
    }

    const galacticRate = (baseWorldConversionRate / 250) * this.getMissionaryGalacticConversionMultiplier();
    this.lastFaithGalacticConversionRate = galacticRate;
    const galacticDelta = Math.min(1 - galacticPercent, galacticRate * seconds);
    if (galacticDelta <= 0) {
      return;
    }

    galacticPercent += galacticDelta;
    this.nonBirchGalacticBelievers = galacticPercent * Math.max(0, spaceManager.nonBirchGalacticPopulation || 0);
    this.birchWorldBelievers = galacticPercent * Math.max(0, spaceManager.birchWorldPopulation || 0);
    this.syncGalacticBelievers();
    this.galacticBelieverPercentFallback = galacticPercent;

    const syncedWorldPercent = Math.min(1, this.getWorldBelieverPercent() + galacticDelta);
    this.setWorldBelieverPercent(syncedWorldPercent);
  }

  getAvailableOrbitals() {
    if (this.isBooleanFlagSet('disableOrbitals')) {
      return 0;
    }
    const worlds = Math.floor(spaceManager.getTerraformedPlanetCount());
    const boosted = Math.floor(
      worlds
      * this.getApostlesOrbitalsMultiplier()
      * this.getActiveEffectMultiplier('availableOrbitalsMultiplier')
      * gameSettings.orbitalCountMultiplier
    );
    const available = boosted > 0 ? boosted : 0;
    if (!gameSettings.orbitalCap) {
      return available;
    }
    const landCap = Math.floor(resources.surface.land.value * gameSettings.orbitalCapMultiplier);
    return Math.min(available, Math.max(0, landCap));
  }

  isKesslerOrbitalsRestricted() {
    return hazardManager.parameters.kessler && !hazardManager.kesslerHazard.isCleared();
  }

  isOrbitalRestrictedByKessler(id) {
    return this.isKesslerOrbitalsRestricted() && id !== 'research';
  }

  isOrbitalRestricted(id) {
    return this.isOrbitalRestrictedByKessler(id)
      || (id === 'research' && this.isBooleanFlagSet('disableResearchOrbitals'));
  }

  getAssignmentMode() {
    return this.assignmentMode;
  }

  setAssignmentMode(mode) {
    this.assignmentMode = mode === 'weight' ? 'weight' : 'manual';
    this.markUIDirty();
  }

  getAutoAssignId() {
    if (this.isOrbitalRestricted(this.autoAssignId)) {
      return null;
    }
    return this.autoAssignId;
  }

  setAutoAssign(id, enabled) {
    this.ensureTrackedOrbitals();
    if (!enabled) {
      if (this.autoAssignId === id) {
        this.autoAssignId = null;
      }
      this.markUIDirty();
      return;
    }
    if (this.isOrbitalRestricted(id)) {
      this.markUIDirty();
      return;
    }
    this.autoAssignId = id;
    this.markUIDirty();
  }

  getAssignmentStep() {
    return this.assignmentStep;
  }

  setAssignmentStep(step) {
    const next = Math.max(1, Math.floor(step));
    this.assignmentStep = next;
    this.markUIDirty();
  }

  multiplyAssignmentStep() {
    this.setAssignmentStep(this.assignmentStep * 10);
  }

  divideAssignmentStep() {
    this.setAssignmentStep(this.assignmentStep / 10);
  }

  getWeight(id) {
    const value = this.weights[id];
    return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
  }

  setWeight(id, value) {
    this.ensureTrackedOrbitals();
    const next = Math.max(0, Math.floor(value));
    this.weights[id] = next;
    this.markUIDirty();
  }

  adjustWeight(id, delta) {
    const current = this.getWeight(id);
    this.setWeight(id, current + delta);
  }

  getManualAssignment(id) {
    const value = this.manualAssignments[id];
    return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
  }

  getTotalManualAssigned() {
    this.ensureTrackedOrbitals();
    const configs = this.getOrbitalConfigs();
    let total = 0;
    for (let i = 0; i < configs.length; i += 1) {
      const id = configs[i].id;
      if (this.isOrbitalRestricted(id)) {
        continue;
      }
      total += this.getManualAssignment(id);
    }
    return total;
  }

  getManualMaxFor(id) {
    if (this.isOrbitalRestricted(id)) {
      return 0;
    }
    const cap = this.getAvailableOrbitals();
    const current = this.getManualAssignment(id);
    const others = this.getTotalManualAssigned() - current;
    const maxForThis = cap - others;
    return maxForThis > 0 ? maxForThis : 0;
  }

  setManualAssignment(id, value) {
    this.ensureTrackedOrbitals();
    if (this.isOrbitalRestricted(id)) {
      this.manualAssignments[id] = 0;
      this.markUIDirty();
      return;
    }
    let next = Math.max(0, Math.floor(value));
    const maxForThis = this.getManualMaxFor(id);
    if (next > maxForThis) {
      next = maxForThis;
    }
    this.manualAssignments[id] = next;
    this.markUIDirty();
  }

  adjustManualAssignment(id, delta) {
    const current = this.getManualAssignment(id);
    this.setManualAssignment(id, current + delta);
  }

  setManualAssignmentToMax(id) {
    this.setManualAssignment(id, this.getManualMaxFor(id));
  }

  isTargetResourceUnlocked(config) {
    if (config.sourceType === 'storage') {
      return true;
    }
    const resource = resources[config.targetCategory][config.targetResource];
    return !!resource && resource.unlocked;
  }

  getWeightAssignments(capacity) {
    const configs = this.getOrbitalConfigs();
    const assignments = {};
    for (let i = 0; i < configs.length; i += 1) {
      assignments[configs[i].id] = 0;
    }
    if (capacity <= 0) {
      return assignments;
    }

    const weighted = [];
    for (let i = 0; i < configs.length; i += 1) {
      const config = configs[i];
      const weight = this.getWeight(config.id);
      if (weight <= 0) {
        continue;
      }
      if (this.isOrbitalRestricted(config.id)) {
        continue;
      }
      if (!this.isTargetResourceUnlocked(config)) {
        continue;
      }
      weighted.push({ config, weight, index: i });
    }

    if (weighted.length === 0) {
      return assignments;
    }

    const capacityInteger = BigInt(capacity);
    let totalWeightInteger = 0n;
    for (let i = 0; i < weighted.length; i += 1) {
      weighted[i].weightInteger = BigInt(weighted[i].weight);
      totalWeightInteger += weighted[i].weightInteger;
    }

    let assignedInteger = 0n;
    const remainders = [];
    for (let i = 0; i < weighted.length; i += 1) {
      const item = weighted[i];
      const weightedCapacity = capacityInteger * item.weightInteger;
      const base = weightedCapacity / totalWeightInteger;
      assignments[item.config.id] = base;
      assignedInteger += base;
      remainders.push({
        id: item.config.id,
        remainder: weightedCapacity % totalWeightInteger,
        weight: item.weight,
        index: item.index
      });
    }

    let remaining = capacityInteger - assignedInteger;
    remainders.sort((a, b) => {
      if (a.remainder !== b.remainder) return a.remainder > b.remainder ? -1 : 1;
      if (b.weight !== a.weight) return b.weight - a.weight;
      return a.index - b.index;
    });

    let cursor = 0;
    while (remaining > 0n && remainders.length > 0) {
      const target = remainders[cursor % remainders.length];
      assignments[target.id] += 1n;
      remaining -= 1n;
      cursor += 1;
    }

    for (let i = 0; i < weighted.length; i += 1) {
      assignments[weighted[i].config.id] = Number(assignments[weighted[i].config.id]);
    }

    // Numeric assignments above the safe-integer range can still round during summation.
    const finalItem = weighted[weighted.length - 1];
    let assignedBeforeFinal = 0;
    for (let i = 0; i < finalItem.index; i += 1) {
      assignedBeforeFinal += assignments[configs[i].id];
    }
    assignments[finalItem.config.id] = Math.max(0, capacity - assignedBeforeFinal);

    return assignments;
  }

  normalizeManualAssignmentsToCapacity(capacity) {
    this.ensureTrackedOrbitals();
    const configs = this.getOrbitalConfigs();
    const autoAssignId = this.getAutoAssignId();
    const hasAutoAssign = !!autoAssignId;
    for (let i = 0; i < configs.length; i += 1) {
      const id = configs[i].id;
      if (this.isOrbitalRestricted(id)) {
        this.manualAssignments[id] = 0;
        continue;
      }
      if (hasAutoAssign && id === autoAssignId) {
        this.manualAssignments[id] = 0;
      } else {
        this.manualAssignments[id] = this.getManualAssignment(id);
      }
    }

    let total = this.getTotalManualAssigned();
    if (total <= capacity) {
      if (hasAutoAssign) {
        this.manualAssignments[autoAssignId] = Math.max(0, capacity - total);
      }
      return { ...this.manualAssignments };
    }

    let overflow = total - capacity;
    const ordered = configs
      .filter((cfg) => !(hasAutoAssign && cfg.id === autoAssignId))
      .slice()
      .sort((a, b) => this.getManualAssignment(b.id) - this.getManualAssignment(a.id));
    for (let i = 0; i < ordered.length && overflow > 0; i += 1) {
      const id = ordered[i].id;
      const current = this.getManualAssignment(id);
      if (current <= 0) {
        continue;
      }
      const reduction = Math.min(current, overflow);
      this.manualAssignments[id] = current - reduction;
      overflow -= reduction;
    }

    if (hasAutoAssign) {
      let assignedWithoutAuto = 0;
      for (let i = 0; i < configs.length; i += 1) {
        const id = configs[i].id;
        if (id === autoAssignId) {
          continue;
        }
        assignedWithoutAuto += this.manualAssignments[id] || 0;
      }
      this.manualAssignments[autoAssignId] = Math.max(0, capacity - assignedWithoutAuto);
    }

    return { ...this.manualAssignments };
  }

  getAssignmentsSnapshot() {
    this.ensureTrackedOrbitals();
    const capacity = this.getAvailableOrbitals();
    const assignments = this.assignmentMode === 'weight'
      ? this.getWeightAssignments(capacity)
      : this.normalizeManualAssignmentsToCapacity(capacity);

    let assigned = 0;
    const configs = this.getOrbitalConfigs();
    for (let i = 0; i < configs.length; i += 1) {
      assigned += assignments[configs[i].id] || 0;
    }

    return {
      mode: this.assignmentMode,
      availableOrbitals: capacity,
      assigned,
      unassigned: Math.max(0, capacity - assigned),
      assignments,
    };
  }

  getSourceStructure(config) {
    if (config.sourceType === 'colony') {
      return colonies[config.sourceId];
    }
    return buildings[config.sourceId];
  }

  getPerOrbitalRate(config) {
    if (config.sourceType === 'storage') {
      return 0;
    }

    const targetResource = resources[config.targetCategory][config.targetResource];
    if (!targetResource || !targetResource.unlocked) {
      return 0;
    }

    if (config.sourceType === 'fixed') {
      const baseRate = Number.isFinite(config.fixedRate) ? config.fixedRate : 0;
      const multiplier = Number.isFinite(config.multiplier) ? config.multiplier : 1;
      return baseRate * multiplier;
    }

    const sourceStructure = this.getSourceStructure(config);
    if (!sourceStructure) {
      return 0;
    }

    const sourceCategory = config.sourceCategory || config.targetCategory;
    const sourceResource = config.sourceResource || config.targetResource;
    const modifiedProduction = sourceStructure.getModifiedProduction ? sourceStructure.getModifiedProduction() : null;
    const perStructure = modifiedProduction && modifiedProduction[sourceCategory]
      ? (modifiedProduction[sourceCategory][sourceResource] || 0)
      : 0;

    if (perStructure <= 0) {
      return 0;
    }

    const multiplier = Number.isFinite(config.multiplier) ? config.multiplier : 1;
    return perStructure * multiplier;
  }

  getPerOrbitalRateById(id) {
    const configs = this.getOrbitalConfigs();
    for (let i = 0; i < configs.length; i += 1) {
      if (configs[i].id === id) {
        return this.getPerOrbitalRate(configs[i]);
      }
    }
    return 0;
  }

  getPerOrbitalCapBonus(config) {
    const perOrbitalRate = this.getPerOrbitalRate(config);
    return Math.max(100, perOrbitalRate * 10);
  }

  getStorageOrbitalBonuses(config) {
    const bonuses = {};
    const multiplier = Number.isFinite(config.multiplier) ? config.multiplier : 1;
    const sourceIds = Array.isArray(config.storageSourceIds) ? config.storageSourceIds : [];
    for (let i = 0; i < sourceIds.length; i += 1) {
      const source = buildingsParameters[sourceIds[i]];
      const storage = source && source.storage ? source.storage : {};
      for (const category in storage) {
        for (const resourceName in storage[category]) {
          const amount = storage[category][resourceName] * multiplier;
          const cacheKey = `${category}:${resourceName}`;
          bonuses[cacheKey] = (bonuses[cacheKey] || 0) + amount;
        }
      }
    }
    return bonuses;
  }

  rebuildOrbitalStorageCapBonusCache() {
    if (!isManagerEffectivelyEnabled(this, 'followersManager')) {
      this.orbitalStorageCapBonusCache = {};
      return;
    }

    const snapshot = this.getAssignmentsSnapshot();
    const configs = this.getOrbitalConfigs();
    const bonusCache = {};
    for (let i = 0; i < configs.length; i += 1) {
      const config = configs[i];
      const assigned = snapshot.assignments[config.id] || 0;
      if (assigned <= 0) {
        continue;
      }

      if (config.sourceType === 'storage') {
        const storageBonuses = this.getStorageOrbitalBonuses(config);
        for (const cacheKey in storageBonuses) {
          const separatorIndex = cacheKey.indexOf(':');
          const category = cacheKey.slice(0, separatorIndex);
          const resourceName = cacheKey.slice(separatorIndex + 1);
          const targetResource = resources[category][resourceName];
          if (!targetResource || !targetResource.hasCap || !targetResource.unlocked) {
            continue;
          }
          bonusCache[cacheKey] = (bonusCache[cacheKey] || 0)
            + storageBonuses[cacheKey] * assigned;
        }
        continue;
      }

      const targetResource = resources[config.targetCategory][config.targetResource];
      if (!targetResource || !targetResource.hasCap || !targetResource.unlocked) {
        continue;
      }

      const cacheKey = `${config.targetCategory}:${config.targetResource}`;
      if (!bonusCache[cacheKey]) {
        bonusCache[cacheKey] = 0;
      }
      bonusCache[cacheKey] += this.getPerOrbitalCapBonus(config) * assigned;
    }
    this.orbitalStorageCapBonusCache = bonusCache;
  }

  getOrbitalStorageCapBonusForResource(category, resourceName) {
    if (!isManagerEffectivelyEnabled(this, 'followersManager')) {
      return 0;
    }
    const cacheKey = `${category}:${resourceName}`;
    return this.orbitalStorageCapBonusCache[cacheKey] || 0;
  }

  getLastProductionRate(id) {
    return this.lastProductionRates[id] || 0;
  }

  produceOrbitals(deltaTime) {
    this.ensureTrackedOrbitals();
    if (!isManagerEffectivelyEnabled(this, 'followersManager') || deltaTime <= 0) {
      this.lastProductionRates = {};
      this.lastAppliedAssignments = {};
      return;
    }

    const snapshot = this.getAssignmentsSnapshot();
    const seconds = deltaTime / 1000;
    const rates = {};
    const appliedAssignments = {};
    const configs = this.getOrbitalConfigs();

    for (let i = 0; i < configs.length; i += 1) {
      const config = configs[i];
      const id = config.id;
      const assigned = snapshot.assignments[id] || 0;
      appliedAssignments[id] = assigned;

      if (config.sourceType === 'storage') {
        rates[id] = 0;
        continue;
      }

      let rate = 0;
      const targetResource = resources[config.targetCategory][config.targetResource];
      if (assigned > 0 && targetResource && targetResource.unlocked) {
        const perOrbital = this.getPerOrbitalRate(config);
        rate = perOrbital * assigned;
      }

      rates[id] = rate;
      if (rate <= 0) {
        continue;
      }

      const amount = rate * seconds;
      if (targetResource.hasCap) {
        const upperBound = Math.max(targetResource.cap, targetResource.value);
        const overflow = Math.max(0, targetResource.value + amount - upperBound);
        if (overflow > 0) {
          projectManager.projects.galactic_market.queueOverflowSale(
            config.targetCategory,
            config.targetResource,
            overflow
          );
        }
        targetResource.value = Math.min(targetResource.value + amount, upperBound);
      } else {
        targetResource.value += amount;
      }
    }

    this.lastProductionRates = rates;
    this.lastAppliedAssignments = appliedAssignments;
  }

  applyOrbitalProductionRates() {
    if (!isManagerEffectivelyEnabled(this, 'followersManager')) {
      this.lastProductionRates = {};
      this.lastAppliedAssignments = {};
      return;
    }

    const configs = this.getOrbitalConfigs();
    for (let i = 0; i < configs.length; i += 1) {
      const config = configs[i];
      const rate = this.lastProductionRates[config.id] || 0;
      if (rate <= 0) {
        continue;
      }

      const targetResource = resources[config.targetCategory][config.targetResource];
      if (!targetResource) {
        continue;
      }
      targetResource.modifyRate(
        rate,
        getLocalizedRateSource(
          'followers:orbitals',
          'ui.colony.followers.orbitals.rateSource',
          'Orbital'
        ),
        'followers'
      );
    }
  }

  resetTransientState() {
    this.lastProductionRates = {};
    this.lastAppliedAssignments = {};
    this.orbitalStorageCapBonusCache = {};
  }

  enable() {
    if (isCurrentWorldManagerDisabled('followersManager')) {
      return;
    }
    const wasEnabled = this.enabled;
    this.enabled = true;
    if (!wasEnabled) {
      this.initializeFaithIfNeeded();
      this.applyHolyWorldEffects();
    }
    this.markUIDirty();
  }

  prepareTravelState(resetLevel = GAME_RESET_LEVEL.PLANET) {
    if (
      resetLevel < this.departureResetAt
      && isManagerEffectivelyEnabled(this, 'followersManager')
    ) {
      this.investFundingMax();
    }
    const travelState = {
      lastProductionRates: { ...this.lastProductionRates },
      lastAppliedAssignments: { ...this.lastAppliedAssignments }
    };
    this.clearEffectsOnTravel();
    this.resetTransientState();
    return resetLevel < this.travelStateResetAt ? travelState : null;
  }

  restoreTravelState(travelState = {}, resetLevel = GAME_RESET_LEVEL.PLANET) {
    if (resetLevel >= this.travelStateResetAt) {
      return;
    }
    this.resetTransientState();
    if (this.enabled) {
      this.initializeFaithIfNeeded();
      this.setWorldBelieverPercent(this.getGalacticBelieverPercent());
    }
    this.markUIDirty();
  }

  updateUI() {
    this.uiDirty = false;
    updateColonySubtabsVisibility();
    updateFollowersUI();
  }

  reapplyEffects() {
    if (isCurrentWorldManagerDisabled('followersManager')) {
      this.applyPopulationEffects();
      return;
    }
    this.applyHolyWorldEffects();
    this.applyPopulationEffects();
    this.markUIDirty();
  }

  saveState() {
    this.ensureTrackedOrbitals();
    return {
      enabled: this.enabled,
      assignmentMode: this.assignmentMode,
      assignmentStep: this.assignmentStep,
      autoAssignId: this.autoAssignId,
      manualAssignments: { ...this.manualAssignments },
      weights: { ...this.weights },
      faith: {
        faithInitialized: this.faithInitialized,
        worldBelieverRatio: this.worldBelieverRatio,
        galacticPopulation: this.galacticPopulation,
        nonBirchGalacticBelievers: this.nonBirchGalacticBelievers,
        galacticBelievers: this.galacticBelievers,
        birchWorldPopulation: this.birchWorldPopulation,
        birchWorldBelievers: this.birchWorldBelievers,
        smbhGalacticPopulationContribution: this.smbhGalacticPopulationContribution,
        smbhGalacticBelieversContribution: this.smbhGalacticBelieversContribution,
        galacticBelieverPercentFallback: this.galacticBelieverPercentFallback
      },
      holyWorld: {
        points: this.holyWorldPoints,
        completions: this.holyWorldCompletions,
        consecratedWorlds: { ...this.holyWorldConsecratedWorlds },
        shopPurchases: { ...this.holyWorldShopPurchases }
      },
      artGallery: {
        artifactsInvested: this.artifactsInvested,
        fundingInvested: this.fundingInvested,
        artifactStep: this.artifactInvestmentStep,
        fundingStep: this.fundingInvestmentStep
      },
      booleanFlags: Array.from(this.booleanFlags)
    };
  }

  loadState(data = {}) {
    this.enabled = !!data.enabled;
    this.assignmentMode = data.assignmentMode === 'weight' ? 'weight' : 'manual';
    this.assignmentStep = Number.isFinite(data.assignmentStep)
      ? Math.max(1, Math.floor(data.assignmentStep))
      : 1;
    this.autoAssignId = data.autoAssignId || null;

    const savedAssignments = data.manualAssignments || data.assignments || {};
    const savedWeights = data.weights || {};
    const faith = data.faith || {};
    const holyWorld = data.holyWorld || {};
    const artGallery = data.artGallery || {};

    this.manualAssignments = {};
    this.weights = {};
    this.lastProductionRates = {};
    this.lastAppliedAssignments = {};

    const configs = this.getOrbitalConfigs();
    for (let i = 0; i < configs.length; i += 1) {
      const id = configs[i].id;
      this.manualAssignments[id] = Number.isFinite(savedAssignments[id])
        ? Math.max(0, Math.floor(savedAssignments[id]))
        : 0;
      this.weights[id] = Number.isFinite(savedWeights[id])
        ? Math.max(0, Math.floor(savedWeights[id]))
        : 0;
      this.lastProductionRates[id] = 0;
      this.lastAppliedAssignments[id] = 0;
    }

    this.booleanFlags = new Set(Array.isArray(data.booleanFlags) ? data.booleanFlags : []);
    this.faithInitialized = !!faith.faithInitialized;
    this.worldBelieverRatio = this.clampPercent(faith.worldBelieverRatio ?? 0.1);
    this.galacticPopulation = spaceManager.galacticPopulation;
    const hasSavedBirchWorldBelievers = Object.prototype.hasOwnProperty.call(faith, 'birchWorldBelievers');
    const legacyBirchWorldPopulation = Math.max(0, faith.smbhGalacticPopulationContribution || 0);
    const legacyBirchWorldBelievers = Math.max(0, faith.smbhGalacticBelieversContribution || 0);
    this.birchWorldPopulation = Object.prototype.hasOwnProperty.call(faith, 'birchWorldPopulation')
      ? Math.max(0, faith.birchWorldPopulation || 0)
      : Math.max(0, spaceManager.birchWorldPopulation || legacyBirchWorldPopulation || 0);
    this.birchWorldBelievers = hasSavedBirchWorldBelievers
      ? Math.max(0, faith.birchWorldBelievers || 0)
      : legacyBirchWorldBelievers;
    this.nonBirchGalacticBelievers = Object.prototype.hasOwnProperty.call(faith, 'nonBirchGalacticBelievers')
      ? Math.max(0, faith.nonBirchGalacticBelievers || 0)
      : Math.max(0, (faith.galacticBelievers || 0) - this.birchWorldBelievers);
    this.syncGalacticBelievers();
    this.smbhGalacticPopulationContribution = this.birchWorldPopulation;
    this.smbhGalacticBelieversContribution = this.birchWorldBelievers;
    this.galacticBelieverPercentFallback = this.clampPercent(
      faith.galacticBelieverPercentFallback ?? 0.1
    );
    this.holyWorldPoints = Math.max(0, holyWorld.points || 0);
    this.holyWorldCompletions = Math.max(0, holyWorld.completions || 0);
    this.holyWorldConsecratedWorlds = { ...(holyWorld.consecratedWorlds || {}) };
    Object.keys(this.holyWorldConsecratedWorlds).forEach((key) => {
      if (!key.startsWith('seed:')) {
        return;
      }
      const seed = key.slice(5);
      if (spaceManager.randomWorldStatuses[seed]) {
        return;
      }
      delete this.holyWorldConsecratedWorlds[key];
    });
    this.holyWorldShopPurchases = {
      ...this.createEmptyHolyWorldShopPurchases(),
      ...(holyWorld.shopPurchases || {})
    };
    this.artifactsInvested = Math.max(0, artGallery.artifactsInvested || 0);
    this.fundingInvested = Math.max(0, artGallery.fundingInvested || 0);
    this.artifactInvestmentStep = Math.max(1, artGallery.artifactStep || 1);
    this.fundingInvestmentStep = Math.max(1, artGallery.fundingStep || 1000);
    if (hasSavedBirchWorldBelievers && this.galacticPopulation > 0 && this.galacticBelievers > this.galacticPopulation) {
      this.galacticBelievers = this.galacticPopulation;
    }
    if (this.birchWorldPopulation > 0 && this.birchWorldBelievers > this.birchWorldPopulation) {
      this.birchWorldBelievers = this.birchWorldPopulation;
    }
    if (this.enabled && !this.faithInitialized) {
      this.initializeFaithIfNeeded();
    }
    this.reapplyEffects();
  }

  update(deltaTime) {
    if (!isManagerEffectivelyEnabled(this, 'followersManager')) {
      return;
    }

    if (this.assignmentMode === 'weight') {
      this.getAssignmentsSnapshot();
    }
    this.recalculateGalacticPopulation();
    this.updateFaith(deltaTime);
    this.applyPopulationEffects();
  }
}

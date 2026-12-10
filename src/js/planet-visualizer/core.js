(function () {
  class PlanetVisualizer {
    constructor() {
      // Cached UI elements
      this.elements = {
        container: null,
        overlay: null,
      };

      // three.js members
      this.renderer = null;
      this.scene = null;
      this.camera = null;
      this.sphere = null;
      this.ringMesh = null;
      this.diskMesh = null;
      this.surfaceMesh = null;
      this.lavaOverlayMesh = null;
      this.lavaOverlayMaterial = null;
      this.lavaOverlayTexture = null;
      this.lavaOverlayTextureKey = '';
      this.gasOverlayMesh = null;
      this.gasOverlayMaterial = null;
      this.gasOverlayTexture = null;
      this.gasOverlayTextureKey = '';
      this.gasOverlayTextures = null;
      this.ringShadeMesh = null;
      this.ringShadeMaterial = null;
      this.ringShadeOffset = 0;
      this.ringShadeDriftSpeed = 0.006;
      this.birchWorldLightsGroup = null;
      this.earthAsteroidGroup = null;
      this.earthAsteroidMesh = null;
      this.earthAsteroidTransforms = [];
      this.earthLunaGroup = null;
      this.earthLunaMesh = null;
      this.earthLunaTexture = null;
      this._earthAsteroidVisibleKey = -1;

      // Lighting and atmosphere
      this.sunLight = null;
      this.ambientLight = null;
      this.sunMesh = null;
      this.atmoMesh = null;
      this.atmoMaterial = null;
      this.stellarGlowInnerMesh = null;
      this.stellarGlowOuterMesh = null;
      this.stellarGlowInnerMaterial = null;
      this.stellarGlowOuterMaterial = null;
      this.stellarGlowSprite = null;
      this.stellarGlowSpriteMaterial = null;
      this.stellarVisualState = {
        active: false,
        isStar: false,
        progress: 0,
        color: new THREE.Color(0xffad5c),
        surfaceEmission: 0,
        haloStrength: 0,
      };

      // Environment visuals
      this.starField = null;
      this.cityLightsGroup = null;
      this.cityLights = [];
      this.maxCityLights = 1000;
      this.lastCityLightCount = -1;

      // Spaceships
      this.shipCapacity = 1000;
      this.shipsEnabled = false;
      this.shipStates = [];
      this.shipHeads = null;
      this.shipTrails = null;
      this.shipHeadPositions = null;
      this.shipTrailPositions = null;
      this.shipTrailColors = null;

      // Animation helpers
      this._lastAnimTime = performance.now();
      this._spawnAcc = 0;
      this._spawnRate = 6;
      this._lastSliderSync = 0;
      this._earthVisualStateKey = '';
      this._earthAsteroidOrbit = 0;
      this._earthLunaOrbit = 0.72;

      // Render sizing
      this.width = 0;
      this.height = 0;
      this.planetAngle = 0;
      this.rotationSpeed = 0.01;
      this.cameraDistance = 3.5;
      this.cameraHeight = 0.0;

      // Surface caches
      this.lastCraterFactorKey = null;
      this.craterLayer = null;
      this.cloudLayer = null;
      this.waterMask = null;
      this.craterAlphaData = null;
      this.craterZoneHists = null;
      this.heightMap = null;
      this.heightZoneHists = null;

      // Cloud caches
      this.cloudMesh = null;
      this.cloudMaterial = null;
      this.cloudMap = null;
      this.cloudHist = null;
      this.cloudDrift = 0;
      this.cloudDriftSpeed = 0.005;

      this._zoneRowIndex = null;

      // Bind methods used as callbacks
      this.animate = this.animate.bind(this);
      this.onResize = this.onResize.bind(this);
      this.applySlidersToGame = this.applySlidersToGame.bind(this);
      this.syncSlidersFromGame = this.syncSlidersFromGame.bind(this);
      this.updateSliderValueLabels = this.updateSliderValueLabels.bind(this);
      this.refreshGameModeSliderDisplays = this.refreshGameModeSliderDisplays.bind(this);

      // Debug controls cache
      const globalScope = (typeof globalThis !== 'undefined') ? globalThis : window;
      const persistedDebug = !!(globalScope && globalScope.planetVisualizerDebugEnabled);
      this.debug = {
        enabled: persistedDebug,
        container: null,
        rows: {},
        mode: 'game',
        modeSelect: null,
        presetSelect: null,
      };

      // Visualizer-local state (does not affect game)
      this.viz = {
        illum: 1,
        pop: 0,
        kpa: { co2: 0, o2: 0, inert: 0, h2o: 0, ch4: 0 },
        coverage: {
          water: 0,
          life: 0,
          hazardousLife: 0,
          fineSand: 0,
          yggieOvergrowth: 0,
          swamp: 0,
          klishyWeb: 0,
          cloud: 0,
          ecumenopolis: 0,
          nanoworld: 0,
        },
        zonalCoverage: {
          tropical: { water: 0, ice: 0, life: 0, hazardousLife: 0, fineSand: 0 },
          temperate: { water: 0, ice: 0, life: 0, hazardousLife: 0, fineSand: 0 },
          polar: { water: 0, ice: 0, life: 0, hazardousLife: 0, fineSand: 0 },
        },
        baseColor: '#8a2a2a',
        heightMapKey: '',
        // Large-scale surface feature (e.g., Mars dark regions)
        surfaceFeatures: {
          enabled: false,
          strength: 0,   // 0..10 multiplicative darkening strength
          scale: 12,     // spatial frequency; larger = more patches
          contrast: 1.2, // shape of darkening mask
          offsetX: 0.0,  // wrap offset in longitude (-1..1)
          offsetY: 0.0,  // wrap offset in latitude  (-1..1)
        },
      };

      this.dustTintStartColor = '';
      this.lastDustTintColor = '';
      this.dustTintColor = '';
      this.dustTintStartColors = null;
      this.lastDustTintColors = null;
      this.dustTintColors = null;

    }

    get resources() {
      return (typeof window !== 'undefined' ? window.resources : null);
    }

    get terraforming() {
      return terraforming;
    }

    isRingWorld() {
      return currentPlanetParameters?.classification?.type === 'ring';
    }

    isDiskWorld() {
      return currentPlanetParameters?.classification?.type === 'disk'
        || currentPlanetParameters?.specialAttributes?.zoneLayout === 'aldersonDisk';
    }

    isSmbhShellWorld() {
      const classification = currentPlanetParameters?.classification || {};
      return classification.type === 'shell' && classification.core === 'smbh';
    }

    isStellarWorld() {
      return getStellarEvolutionState(this.terraforming, currentPlanetParameters).stage === 'star';
    }

    isFlatWorld() {
      return this.isRingWorld() || this.isDiskWorld();
    }

    getDiskInnerRatio() {
      const attrs = currentPlanetParameters?.specialAttributes || {};
      const disk = attrs.disk || {};
      const outerRadiusAU = attrs.diskRadiusAU || disk.radiusAU || currentPlanetParameters?.celestialParameters?.distanceFromSun || 1;
      const innerRadiusAU = attrs.diskInnerRadiusAU || disk.innerRadiusAU || 0;
      return Math.max(0.16, Math.min(0.82, innerRadiusAU / outerRadiusAU));
    }

    getDiskTextureZoneIndex(x, y, w, h) {
      const dx = (x / Math.max(1, w - 1)) * 2 - 1;
      const dy = (y / Math.max(1, h - 1)) * 2 - 1;
      const radius = Math.sqrt(dx * dx + dy * dy);
      const inner = this.getDiskInnerRatio();
      const width = Math.max(0.001, 1 - inner);
      const annulusT = Math.max(0, Math.min(0.999999, (radius - inner) / width));
      return Math.min(2, Math.floor(annulusT * 3));
    }

    getTextureZoneIndex(x, y, w, h) {
      if (this.isRingWorld()) return 0;
      if (this.isDiskWorld()) return this.getDiskTextureZoneIndex(x, y, w, h);
      const v = y / Math.max(1, h - 1);
      const latRad = (0.5 - v) * Math.PI;
      const absDeg = Math.abs(latRad * (180 / Math.PI));
      if (absDeg >= 66.5) return 2;
      if (absDeg >= 23.5) return 1;
      return 0;
    }

    createDiskAnnulusGeometry(innerRadius, outerRadius, radialSegments = 24, thetaSegments = 192) {
      const positions = [];
      const normals = [];
      const uvs = [];
      const indices = [];
      for (let r = 0; r <= radialSegments; r++) {
        const t = r / radialSegments;
        const radius = innerRadius + (outerRadius - innerRadius) * t;
        for (let s = 0; s <= thetaSegments; s++) {
          const a = (s / thetaSegments) * Math.PI * 2;
          const x = Math.cos(a) * radius;
          const z = Math.sin(a) * radius;
          positions.push(x, 0, z);
          normals.push(0, 1, 0);
          uvs.push(0.5 + x / (outerRadius * 2), 0.5 + z / (outerRadius * 2));
        }
      }
      const stride = thetaSegments + 1;
      for (let r = 0; r < radialSegments; r++) {
        for (let s = 0; s < thetaSegments; s++) {
          const a = r * stride + s;
          const b = a + 1;
          const c = (r + 1) * stride + s;
          const d = c + 1;
          indices.push(a, c, b, b, c, d);
        }
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
      geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geometry.setIndex(indices);
      geometry.computeBoundingSphere();
      return geometry;
    }

    getZoneKeys() {
      const zones = this.terraforming?.zoneKeys;
      return (Array.isArray(zones) && zones.length) ? zones : ['tropical', 'temperate', 'polar'];
    }

    normalizeHexColor(value) {
      if (typeof value !== 'string') return null;
      let hex = value.trim();
      if (!hex) return null;
      if (hex[0] !== '#') {
        if (/^[0-9a-fA-F]{6}$/.test(hex) || /^[0-9a-fA-F]{3}$/.test(hex)) {
          hex = `#${hex}`;
        } else {
          return null;
        }
      }
      if (/^#[0-9a-fA-F]{6}$/.test(hex)) {
        return `#${hex.slice(1).toLowerCase()}`;
      }
      if (/^#[0-9a-fA-F]{3}$/.test(hex)) {
        const r = hex[1];
        const g = hex[2];
        const b = hex[3];
        return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
      }
      return null;
    }

    mixHexColors(hexA, hexB, t) {
      const a = this.normalizeHexColor(hexA) || '#8a2a2a';
      const b = this.normalizeHexColor(hexB) || '#8a2a2a';
      const amt = Math.max(0, Math.min(1, t));
      const parse = (hex) => {
        const value = parseInt(hex.slice(1), 16);
        return {
          r: (value >> 16) & 255,
          g: (value >> 8) & 255,
          b: value & 255,
        };
      };
      const lerp = (x, y) => Math.round(x + (y - x) * amt);
      const toHex = (v) => v.toString(16).padStart(2, '0');
      const aRgb = parse(a);
      const bRgb = parse(b);
      const r = lerp(aRgb.r, bRgb.r);
      const g = lerp(aRgb.g, bRgb.g);
      const bVal = lerp(aRgb.b, bRgb.b);
      return `#${toHex(r)}${toHex(g)}${toHex(bVal)}`;
    }

    hexToRgb(hex) {
      const normalized = this.normalizeHexColor(hex) || '#8a2a2a';
      const value = parseInt(normalized.slice(1), 16);
      return {
        r: (value >> 16) & 255,
        g: (value >> 8) & 255,
        b: value & 255,
      };
    }

    rgbToHex({ r, g, b }) {
      const toHex = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
      return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
    }

    getGameBaseColor() {
      if (this.isEarthReconstructionVisualActive()) {
        return '#878a81';
      }
      const base = currentPlanetParameters.visualization?.baseColor || '#8a2a2a';
      return base;
    }

    getDustTintRatio() {
      const surfaceArea = terraforming.celestialParameters.surfaceArea || currentPlanetParameters.celestialParameters.surfaceArea || 0;
      const dustAmount = resources.special.albedoUpgrades.value;
      return surfaceArea > 0 ? Math.max(0, Math.min(1, dustAmount / surfaceArea)) : 0;
    }

    getDustTintColorKey() {
      const colors = this.dustTintColors;
      if (!colors) return this.normalizeHexColor(this.dustTintColor) || this.viz.baseColor;
      return ['north', 'south']
        .flatMap(hemisphere => ['tropical', 'temperate', 'polar'].map(zone => colors[hemisphere][zone]))
        .map(color => {
          const rgb = this.hexToRgb(color);
          return [rgb.r, rgb.g, rgb.b].map(value => Math.round(value / 4)).join('_');
        })
        .join('|');
    }

    averageDustTintColors(colors) {
      let red = 0;
      let green = 0;
      let blue = 0;
      let count = 0;
      for (const hemisphere of ['north', 'south']) {
        for (const zone of ['tropical', 'temperate', 'polar']) {
          const rgb = this.hexToRgb(colors[hemisphere][zone]);
          red += rgb.r;
          green += rgb.g;
          blue += rgb.b;
          count++;
        }
      }
      return this.rgbToHex({ r: red / count, g: green / count, b: blue / count });
    }

    updateDustTint() {
      const surface = this.surfaceMesh;
      if (!surface || !surface.material || !surface.material.color) return;
      const base = this.getGameBaseColor();
      const dustFactory = buildings.dustFactory;
      if (dustFactory.dustColorChanged) {
        const currentTint = this.lastDustTintColor || this.dustTintColor || base;
        this.dustTintStartColor = currentTint || base;
        const currentColors = this.lastDustTintColors || this.dustTintColors;
        this.dustTintStartColors = currentColors
          ? {
              north: { ...currentColors.north },
              south: { ...currentColors.south },
            }
          : {
              north: { tropical: currentTint, temperate: currentTint, polar: currentTint },
              south: { tropical: currentTint, temperate: currentTint, polar: currentTint },
            };
        dustFactory.dustColorChanged = false;
      }
      const ratio = this.getDustTintRatio();
      const colors = { north: {}, south: {} };
      for (const hemisphere of ['north', 'south']) {
        for (const zone of ['tropical', 'temperate', 'polar']) {
          const targetTint = this.mixHexColors(base, dustFactorySettings.dustColors[hemisphere][zone], ratio);
          colors[hemisphere][zone] = this.dustTintStartColors
            ? this.mixHexColors(this.dustTintStartColors[hemisphere][zone], targetTint, ratio)
            : targetTint;
        }
      }
      this.dustTintColors = colors;
      this.dustTintColor = this.averageDustTintColors(colors);
      surface.material.color.setRGB(1, 1, 1);
      this.lastDustTintColor = this.dustTintColor;
      this.lastDustTintColors = {
        north: { ...colors.north },
        south: { ...colors.south },
      };
      if (ratio >= 1) {
        this.dustTintStartColor = '';
        this.dustTintStartColors = null;
      }
    }

    setBaseColor(color, opts = {}) {
      const normalized = this.normalizeHexColor(color)
        || this.normalizeHexColor(this.viz.baseColor)
        || '#8a2a2a';
      const prev = this.viz.baseColor;
      const changed = opts.force || prev !== normalized;
      this.viz.baseColor = normalized;
      if (changed) {
        // When base color is sourced from the game, also reseed surface feature params
        if (opts.fromGame) {
          this.resetSurfaceFeaturesFromSeed();
        }
        this.lastCraterFactorKey = null;
        if (!opts.skipSurfaceUpdate) {
          this.updateSurfaceTextureFromPressure(true);
        }
      }

      const colorRow = this.debug?.rows?.baseColor;
      const shouldSyncControls = !opts.fromGame || this.debug.mode !== 'debug' || opts.force;
      if (colorRow && shouldSyncControls) {
        if (colorRow.color) colorRow.color.value = normalized;
        if (colorRow.text) colorRow.text.value = normalized.toUpperCase();
      }
      return normalized;
    }

    resetSurfaceFeaturesFromSeed() {
      const seed = this.hashSeedFromPlanet();
      const rand01 = (ax, ay) => {
        const v = Math.sin(ax * 127.1 + ay * 311.7) * 43758.5453;
        return v - Math.floor(v);
      };
      const r1 = rand01(seed.x + 0.13, seed.y + 0.57);
      const r2 = rand01(seed.x + 0.61, seed.y + 0.19);
      const r3 = rand01(seed.x + 0.27, seed.y + 0.83);
      const r4 = rand01(seed.x + 0.91, seed.y + 0.41);
      const target = this.viz.surfaceFeatures || (this.viz.surfaceFeatures = {});
      if (target.scale == null) target.scale = 8 + r1 * 10;
      if (target.contrast == null) target.contrast = 0.9 + r2 * 1.6;
      target.offsetX = (r3 * 2 - 1) * 0.5;
      target.offsetY = (r4 * 2 - 1) * 0.3;
    }

    updateDebugControlState() {
      const isDebug = this.debug.mode === 'debug';
      const colorRow = this.debug?.rows?.baseColor;
      if (colorRow) {
        if (colorRow.color) colorRow.color.disabled = !isDebug;
        if (colorRow.text) colorRow.text.disabled = !isDebug;
      }
      if (this.debug?.presetSelect) {
        this.debug.presetSelect.disabled = !isDebug;
      }
      if (this.debug?.archetypeSelect) {
        this.debug.archetypeSelect.disabled = !isDebug;
      }
    }

    updateDebugVisibility() {
      const container = this.debug?.container;
      if (!container) return;
      if (this.debug.enabled) {
        container.classList.remove('planet-visualizer-debug--hidden');
      } else {
        container.classList.add('planet-visualizer-debug--hidden');
      }
    }

    persistDebugModeState(enabled) {
      const scope = (typeof globalThis !== 'undefined') ? globalThis : window;
      if (!scope) return;
      if (!scope.gameSettings) {
        scope.gameSettings = {};
      }
      scope.gameSettings.planetVisualizerDebugEnabled = enabled;
      scope.planetVisualizerDebugEnabled = enabled;
    }

    setDebugMode(enabled, options = {}) {
      const bool = !!enabled;
      this.debug.enabled = bool;
      if (bool && !this.debug.container && this.buildDebugControls) {
        this.buildDebugControls();
      }
      const hasRows = !!(this.debug?.rows && this.debug.rows.illum);
      if (bool && this.debug.mode === 'game' && this.syncSlidersFromGame && hasRows) {
        this.syncSlidersFromGame();
      }
      this.updateDebugVisibility();
      if (this.updateDebugControlState) {
        this.updateDebugControlState();
      }
      if (!options.skipPersist) {
        this.persistDebugModeState(bool);
      }
      return this.debug.enabled;
    }

    createSurfaceMesh() {
      const isRing = this.isRingWorld();
      const isDisk = this.isDiskWorld();
      const isBirchWorld = this.isSmbhShellWorld();
      const material = isBirchWorld
        ? new THREE.MeshBasicMaterial({
          color: 0xffffff,
          side: THREE.FrontSide,
        })
        : new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: this.isFlatWorld() ? 0.85 : 0.9,
          metalness: 0.0,
          side: isRing ? THREE.BackSide : (isDisk ? THREE.DoubleSide : THREE.FrontSide),
        });
      if (isRing) {
        const ringRadius = 1;
        const ringHeight = 0.23625;
        const geometry = new THREE.CylinderGeometry(ringRadius, ringRadius, ringHeight, 96, 1, true);
        this.ringMesh = new THREE.Mesh(geometry, material);
        this.ringMesh.userData.baseRoughness = material.roughness;
        this.ringMesh.userData.baseMetalness = material.metalness;
        this.scene.add(this.ringMesh);
        this.surfaceMesh = this.ringMesh;
        this.sphere = null;
        this.diskMesh = null;
        this.ringHeight = ringHeight;
        this.ringRadius = ringRadius;
      } else if (isDisk) {
        const diskOuterRadius = 1.18;
        const diskInnerRadius = diskOuterRadius * this.getDiskInnerRatio();
        const geometry = this.createDiskAnnulusGeometry(diskInnerRadius, diskOuterRadius);
        this.diskMesh = new THREE.Mesh(geometry, material);
        this.diskMesh.userData.baseRoughness = material.roughness;
        this.diskMesh.userData.baseMetalness = material.metalness;
        this.scene.add(this.diskMesh);
        this.surfaceMesh = this.diskMesh;
        this.sphere = null;
        this.ringMesh = null;
        this.ringHeight = 0;
        this.ringRadius = 1;
        this.diskOuterRadius = diskOuterRadius;
        this.diskInnerRadius = diskInnerRadius;
      } else {
        const geometry = new THREE.SphereGeometry(1, isBirchWorld ? 96 : 32, isBirchWorld ? 64 : 32);
        this.sphere = new THREE.Mesh(geometry, material);
        this.sphere.userData.baseRoughness = material.roughness;
        this.sphere.userData.baseMetalness = material.metalness;
        this.scene.add(this.sphere);
        this.surfaceMesh = this.sphere;
        this.ringMesh = null;
        this.diskMesh = null;
        this.ringHeight = 0;
        this.ringRadius = 1;
        this.diskOuterRadius = 0;
        this.diskInnerRadius = 0;
      }
    }

    createBirchWorldLights() {
      if (!this.sphere || this.birchWorldLightsGroup) return;
      const group = new THREE.Group();
      this.sphere.add(group);
      this.birchWorldLightsGroup = group;
    }

    updateBirchWorldLights() {
    }

    createEarthAsteroidBelt() {
      if (this.earthAsteroidGroup || !this.isEarthReconstructionVisualActive()) return;
      const group = new THREE.Group();
      const geometry = new THREE.DodecahedronGeometry(1, 0);
      const material = new THREE.MeshStandardMaterial({
        color: 0x78716b,
        roughness: 0.92,
        metalness: 0.02,
      });
      const count = 60;
      const mesh = new THREE.InstancedMesh(geometry, material, count);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      const dummy = new THREE.Object3D();
      for (let i = 0; i < count; i += 1) {
        const angle = (i / count) * Math.PI * 2;
        const stagger = ((i * 17) % count) / count;
        const radius = 1.75 + (stagger - 0.5) * 0.8;
        const height = (((i * 29) % count) / count - 0.5) * 1.1;
        const size = 0.035 + (((i * 11) % count) / count) * 0.055;
        this.earthAsteroidTransforms.push({
          position: new THREE.Vector3(Math.cos(angle) * radius, height, Math.sin(angle) * radius),
          rotation: new THREE.Euler(i * 0.37, i * 0.61, i * 0.19),
          scale: new THREE.Vector3(size * 1.25, size * 0.8, size)
        });
        dummy.position.copy(this.earthAsteroidTransforms[i].position);
        dummy.rotation.copy(this.earthAsteroidTransforms[i].rotation);
        dummy.scale.copy(this.earthAsteroidTransforms[i].scale);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      group.add(mesh);
      group.rotation.x = 0.25;
      group.rotation.z = -0.18;
      this.scene.add(group);
      this.earthAsteroidGroup = group;
      this.earthAsteroidMesh = mesh;
      this.updateEarthAsteroidVisibility(true);
    }

    updateEarthAsteroidVisibility(force = false) {
      if (!this.earthAsteroidMesh || !earthManager) return;
      const massSteps = earthManager.getActionCount('increaseMass');
      if (!force && massSteps === this._earthAsteroidVisibleKey) return;
      this._earthAsteroidVisibleKey = massSteps;
      const remainingRatio = Math.max(0, Math.min(1, 1 - massSteps / EARTH_RECONSTRUCTION_MAX_MASS_STEPS));
      const visibleCount = Math.ceil(this.earthAsteroidTransforms.length * remainingRatio);
      const dummy = new THREE.Object3D();
      for (let i = 0; i < this.earthAsteroidTransforms.length; i += 1) {
        const transform = this.earthAsteroidTransforms[i];
        dummy.position.copy(transform.position);
        dummy.rotation.copy(transform.rotation);
        dummy.scale.copy(i < visibleCount ? transform.scale : new THREE.Vector3(0, 0, 0));
        dummy.updateMatrix();
        this.earthAsteroidMesh.setMatrixAt(i, dummy.matrix);
      }
      this.earthAsteroidMesh.instanceMatrix.needsUpdate = true;
    }

    updateEarthAsteroidBelt() {
      if (!this.isEarthReconstructionVisualActive()) {
        if (this.earthAsteroidGroup) {
          this.earthAsteroidGroup.visible = false;
        }
        return;
      }
      this.createEarthAsteroidBelt();
      if (!this.earthAsteroidGroup) return;
      this.earthAsteroidGroup.visible = true;
      this.updateEarthAsteroidVisibility();
      this._earthAsteroidOrbit += 0.0015;
      this.earthAsteroidGroup.rotation.y = this._earthAsteroidOrbit;
    }

    createEarthLunaTexture() {
      if (this.earthLunaTexture) return this.earthLunaTexture;
      const size = 512;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      const img = ctx.createImageData(size, size);
      const data = img.data;
      const hash = (x, y) => {
        const n = Math.sin(x * 127.1 + y * 311.7 + 91.73) * 43758.5453;
        return n - Math.floor(n);
      };
      for (let y = 0; y < size; y += 1) {
        for (let x = 0; x < size; x += 1) {
          const idx = (y * size + x) * 4;
          const broad = hash(Math.floor(x / 18), Math.floor(y / 18));
          const fine = hash(x, y);
          const shade = 142 + broad * 42 + fine * 18;
          data[idx] = shade;
          data[idx + 1] = shade;
          data[idx + 2] = shade * 0.96;
          data[idx + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      for (let i = 0; i < 46; i += 1) {
        const x = hash(i * 5.3, 1.7) * size;
        const y = hash(i * 2.1, 8.9) * size;
        const r = 6 + hash(i * 3.7, 4.1) * 30;
        const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
        g.addColorStop(0, 'rgba(70,70,70,0.38)');
        g.addColorStop(0.55, 'rgba(95,95,95,0.22)');
        g.addColorStop(0.72, 'rgba(230,230,220,0.22)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      const texture = new THREE.CanvasTexture(canvas);
      if (THREE && THREE.SRGBColorSpace) {
        texture.colorSpace = THREE.SRGBColorSpace;
      }
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.ClampToEdgeWrapping;
      texture.needsUpdate = true;
      this.earthLunaTexture = texture;
      return texture;
    }

    createEarthLuna() {
      if (this.earthLunaGroup || !this.isEarthReconstructionVisualActive()) return;
      const group = new THREE.Group();
      const geometry = new THREE.SphereGeometry(0.16, 48, 32);
      const material = new THREE.MeshStandardMaterial({
        map: this.createEarthLunaTexture(),
        color: 0xffffff,
        roughness: 0.96,
        metalness: 0
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(0, 0, 0);
      group.add(mesh);
      group.visible = false;
      this.scene.add(group);
      this.earthLunaGroup = group;
      this.earthLunaMesh = mesh;
    }

    updateEarthLuna() {
      if (!this.isEarthReconstructionVisualActive()) {
        if (this.earthLunaGroup) {
          this.earthLunaGroup.visible = false;
        }
        return;
      }
      this.createEarthLuna();
      if (!this.earthLunaGroup || !this.earthLunaMesh) return;
      const visible = earthManager.getActionCount('replaceLuna') >= EARTH_RECONSTRUCTION_MAX_LUNA_STEPS;
      this.earthLunaGroup.visible = visible;
      if (!visible) return;

      this.earthLunaGroup.position.set(1.38, 1.08, -0.9);
      this.earthLunaMesh.rotation.set(0.12, 0, 0);
    }

    isEarthReconstructionVisualActive() {
      return spaceManager
        && spaceManager.getCurrentPlanetKey
        && spaceManager.getCurrentPlanetKey() === 'earth'
        && earthManager
        && earthManager.enabled;
    }

    applyEarthVisualOverrides() {
      if (!this.isEarthReconstructionVisualActive()) {
        this._earthVisualStateKey = '';
        return;
      }
      const state = earthManager.getVisualizerState();
      const radiusScale = state.radiusScale;
      const axialTiltDeg = state.axialTiltDeg || 0;
      const stateKey = `${radiusScale}|${axialTiltDeg}`;
      if (stateKey === this._earthVisualStateKey) return;
      this._earthVisualStateKey = stateKey;
      if (this.surfaceMesh) {
        this.surfaceMesh.scale.setScalar(radiusScale);
      }
      if (this.cloudMesh) {
        this.cloudMesh.scale.setScalar(radiusScale);
      }
      if (this.atmoMesh) {
        this.atmoMesh.scale.setScalar(radiusScale);
      }
      this.setBaseColor('#878a81', { fromGame: true, skipSurfaceUpdate: true });
    }

    applyEarthTiltedSpin(angle, cloudAngle) {
      const state = earthManager.getVisualizerState();
      const tilt = (state.axialTiltDeg || 0) * Math.PI / 180;
      const tiltQuaternion = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), tilt);
      const spinAxis = new THREE.Vector3(0, 1, 0);
      if (this.surfaceMesh) {
        const spinQuaternion = new THREE.Quaternion().setFromAxisAngle(spinAxis, angle);
        this.surfaceMesh.quaternion.copy(tiltQuaternion).multiply(spinQuaternion);
      }
      if (this.cloudMesh) {
        const cloudSpinQuaternion = new THREE.Quaternion().setFromAxisAngle(spinAxis, cloudAngle);
        this.cloudMesh.quaternion.copy(tiltQuaternion).multiply(cloudSpinQuaternion);
      }
    }

    positionEarthReconstructionCamera() {
      if (!this.camera) return;
      this.camera.position.set(0, this.cameraHeight, this.cameraDistance);
      this.camera.lookAt(0, 0, 0);
      if (this.sunLight) {
        this.sunLight.position.set(0, this.cameraHeight, this.cameraDistance + 2);
      }
      if (this.sunMesh) {
        this.sunMesh.position.set(0, this.cameraHeight, this.cameraDistance + 3.2);
      }
    }

    init() {
      const container = document.getElementById('planet-visualizer');
      const overlay = document.getElementById('planet-visualizer-overlay');
      this.elements.container = container;
      this.elements.overlay = overlay;

      this.width = container.clientWidth;
      this.height = container.clientHeight;
      if (!this.width || !this.height) {
        this.width = this.height = 320;
      }

      this.renderer = new THREE.WebGLRenderer({ antialias: true });
      this.renderer.setPixelRatio(window.devicePixelRatio || 1);
      this.renderer.setSize(this.width, this.height);
      this.renderer.setClearColor(0x000000, 1);
      container.appendChild(this.renderer.domElement);
      this.onWebGlContextRestored = () => {
        this.resetSurfaceTextureThrottle();
        this.updateSurfaceTextureFromPressure(true);
        if (this.cloudMaterial) this.updateCloudTexture(true);
      };
      this.renderer.domElement.addEventListener(
        'webglcontextrestored',
        this.onWebGlContextRestored
      );

      this.scene = new THREE.Scene();
      this.createStarField();
      const isRing = this.isRingWorld();
      const isDisk = this.isDiskWorld();
      const isBirchWorld = this.isSmbhShellWorld();
      if (isRing) {
        this.cameraDistance = 0;
        this.cameraHeight = 0;
      } else if (isDisk) {
        this.cameraDistance = 0;
        this.cameraHeight = 2.45;
      } else {
        this.cameraDistance = 3.5;
        this.cameraHeight = -0.12;
      }
      this.camera = new THREE.PerspectiveCamera(45, this.width / this.height, 0.1, 1000);
      if (isDisk) {
        this.camera.position.set(0, this.cameraHeight, 1.55);
      } else {
        this.camera.position.z = this.cameraDistance;
        this.camera.position.y = this.cameraHeight;
      }
      this.camera.lookAt(0, 0, 0);

      const initialIllum = this.getGameIllumination();
      this.viz.illum = initialIllum;
      const visualIllum = isBirchWorld ? 1.35 : initialIllum;
      const baseColorFromGame = this.getGameBaseColor();
      if (baseColorFromGame) {
        this.setBaseColor(baseColorFromGame, { fromGame: true, force: true, skipSurfaceUpdate: true });
      } else {
        this.setBaseColor(this.viz.baseColor, { force: true, skipSurfaceUpdate: true });
      }

      // Heuristic defaults for Mars-like worlds: enable large-scale dark features
      const planetName = (currentPlanetParameters?.name || '').toLowerCase();
      const isMars = planetName.indexOf('mars') !== -1;
      if (isMars) {
        const f = this.viz.surfaceFeatures;
        f.enabled = true;
        f.strength = 0.67;  // stronger darkening by default
        f.scale = 12;      // default scale 12 for visibility/detail
        f.contrast = 2.0;  // higher contrast for visibility
      }
      if (isRing || isDisk) {
        this.sunLight = new THREE.PointLight(0xffffff, visualIllum, 0, 2);
        this.sunLight.position.set(0, 0, 0);
      } else {
        this.sunLight = new THREE.DirectionalLight(0xffffff, visualIllum);
        this.sunLight.position.set(5, 3, 2);
      }
      this.scene.add(this.sunLight);
      // Keep nightside visible with subtle ambient fill
      this.ambientLight = new THREE.AmbientLight(0xffffff, isBirchWorld ? 0.34 : (isDisk ? 0.8 : 0.06));
      this.scene.add(this.ambientLight);

      const sunGeom = new THREE.SphereGeometry(0.15, 16, 16);
      const sunMat = new THREE.MeshBasicMaterial({ color: 0xfff5a6 });
      this.sunMesh = new THREE.Mesh(sunGeom, sunMat);
      if (isDisk) {
        this.sunMesh.position.set(0, 0.035, 0);
        this.sunMesh.scale.setScalar(0.2);
        this.sunMesh.renderOrder = 20;
        this.sunMesh.material.depthTest = false;
      } else if (isBirchWorld || this.isStellarWorld()) {
        this.sunMesh.visible = false;
      } else {
        this.sunMesh.position.copy(this.sunLight.position).multiplyScalar(1.6);
      }
      this.scene.add(this.sunMesh);
      this.updateSunPosition();

      this.createSurfaceMesh();
      if (isBirchWorld) {
        this.createBirchWorldLights();
      } else {
        this.createLavaOverlayMesh();
        this.createGasOverlayMesh();
      }
      if (!this.isFlatWorld() && !isBirchWorld) {
        this.createCityLights();
        this.createAtmosphere();
      }
      if (!isBirchWorld) {
        this.createCloudSphere();
      }
      if (isRing) {
        this.createRingShadePanels();
      }
      this.createShipSystem();

      window.addEventListener('resize', this.onResize);

      this.setDebugMode(this.debug.enabled, { skipPersist: true });

      this.updateOverlayText();
      if (this.debug.mode === 'game') this.updateZonalCoverageFromGameSafe();
      this.updateSurfaceTextureFromPressure(true);
      this.applyEarthVisualOverrides();
      if (this.isEarthReconstructionVisualActive()) {
        this.positionEarthReconstructionCamera();
      }
      this.updateEarthAsteroidBelt();
      this.updateEarthLuna();
      if (isBirchWorld) {
        this.updateBirchWorldLights();
      } else {
        this.updateLavaOverlay();
        this.updateGasOverlay();
        this.updateCityLights();
        this.updateCloudUniforms();
      }
      this.animate();
    }

    dispose() {
      this.disposeCloudCompositor();
      window.removeEventListener('resize', this.onResize);
      this.disposeSurfaceShaderResources();

      if (this.debug.container && this.debug.container.parentNode) {
        this.debug.container.parentNode.removeChild(this.debug.container);
      }
      this.debug.container = null;
      this.debug.rows = {};

      const disposedTextures = new Set();
      const disposedMaterials = new Set();
      const disposedGeometries = new Set();
      const disposeTexture = (texture) => {
        if (!texture || !texture.isTexture || disposedTextures.has(texture)) return;
        disposedTextures.add(texture);
        texture.dispose();
      };
      const disposeMaterial = (material) => {
        if (Array.isArray(material)) {
          material.forEach(disposeMaterial);
          return;
        }
        if (!material || disposedMaterials.has(material)) return;
        disposedMaterials.add(material);
        Object.values(material).forEach(disposeTexture);
        if (material.uniforms) {
          Object.values(material.uniforms).forEach(uniform => {
            const value = uniform.value;
            if (Array.isArray(value)) {
              value.forEach(disposeTexture);
            } else {
              disposeTexture(value);
            }
          });
        }
        material.dispose();
      };

      if (this.scene) {
        disposeTexture(this.scene.background);
        disposeTexture(this.scene.environment);
        this.scene.traverse(object => {
          if (object.isInstancedMesh) object.dispose();
          if (object.geometry && !disposedGeometries.has(object.geometry)) {
            disposedGeometries.add(object.geometry);
            object.geometry.dispose();
          }
          disposeMaterial(object.material);
        });
        this.scene.clear();
      }

      [
        this.lavaOverlayTexture,
        this.gasOverlayTexture,
        this.earthLunaTexture,
        this._birchWorldTexture,
        this._surfaceCanvasTexture,
        this._ecumenopolisEmissionTexture,
        this._nanoworldEmissionTexture,
      ].forEach(disposeTexture);
      if (this.gasOverlayTextures) {
        Object.values(this.gasOverlayTextures).forEach(disposeTexture);
      }

      if (this.renderer) {
        const canvas = this.renderer.domElement;
        canvas.removeEventListener('webglcontextrestored', this.onWebGlContextRestored);
        this.renderer.dispose();
        this.renderer.forceContextLoss();
        if (canvas.parentNode) {
          canvas.parentNode.removeChild(canvas);
        }
      }

      this.renderer = null;
      this.scene = null;
      this.camera = null;
      this.elements.container = null;
      this.elements.overlay = null;
    }

    onResize() {
      if (!this.elements.container) return;
      const w = this.elements.container.clientWidth;
      const h = this.elements.container.clientHeight;
      if (w === 0 || h === 0 || (w === this.width && h === this.height)) return;
      this.width = w;
      this.height = h;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    }

    animate() {
      let angle;
      if (typeof dayNightCycle !== 'undefined' && dayNightCycle && typeof dayNightCycle.getDayProgress === 'function') {
        const progress = dayNightCycle.getDayProgress();
        angle = (progress % 1) * Math.PI * 2;
      } else {
        this.planetAngle += this.rotationSpeed;
        angle = this.planetAngle;
      }
      this.planetAngle = angle;
      const isRing = this.isRingWorld();
      const isDisk = this.isDiskWorld();
      const isBirchWorld = this.isSmbhShellWorld();
      const isEarthReconstruction = this.isEarthReconstructionVisualActive();
      if (this.cloudMesh) {
        const now = performance.now();
        if (!this._lastCloudTime) this._lastCloudTime = now;
        const dt = Math.min(0.05, (now - this._lastCloudTime) / 1000);
        this._lastCloudTime = now;
        this.cloudDrift = (this.cloudDrift || 0) + (this.cloudDriftSpeed || 0.005) * dt;
      }
      if (isEarthReconstruction) {
        this.applyEarthTiltedSpin(angle, angle + (this.cloudDrift || 0));
      } else {
        if (this.surfaceMesh) {
          this.surfaceMesh.rotation.y = isDisk ? 0 : angle;
        }
        if (this.cloudMesh) {
          this.cloudMesh.rotation.y = isDisk ? 0 : angle + this.cloudDrift;
        }
      }
      if (isRing) {
        this.camera.position.set(0, this.cameraHeight, 0);
        this.camera.lookAt(1, 0, 0);
        this.updateRingShadePanels(angle);
      } else if (isDisk) {
        this.camera.position.set(0, this.cameraHeight, 1.55);
        this.camera.lookAt(0, 0, 0);
      } else if (isEarthReconstruction) {
        this.positionEarthReconstructionCamera();
      } else {
        const ang = angle;
        this.camera.position.set(
          Math.sin(ang) * this.cameraDistance,
          this.cameraHeight,
          Math.cos(ang) * this.cameraDistance
        );
        this.camera.lookAt(0, 0, 0);
      }

      this.updateOverlayText();
      if (this.debug && this.debug.mode === 'game') {
        this.updateZonalCoverageFromGameSafe();
      }
      if (isBirchWorld) {
        this.updateBirchWorldLights();
      } else {
        this.applyEarthVisualOverrides();
        this.updateEarthAsteroidBelt();
        this.updateEarthLuna();
        this.updateDustTint();
        this.updateSurfaceHeatMaterial();
        this.updateLavaOverlay();
        this.updateGasOverlay();
        this.updateSurfaceTextureFromPressure();
        this.updateCityLights();
        this.updateAtmosphereUniforms();
        this.updateCloudUniforms();
      }
      this.updateShips();

      if (this.debug && this.debug.mode === 'game' && this.debug.rows && this.debug.container) {
        const now = performance.now();
        if (now - this._lastSliderSync > 500) {
          this.syncSlidersFromGame();
          this._lastSliderSync = now;
        }
      }

      this.renderer.render(this.scene, this.camera);
    }

    updateZonalCoverageFromGameSafe(readZonalSurfaceDirectly = false) {
      try { this.updateZonalCoverageFromGame(readZonalSurfaceDirectly); } catch (e) {}
    }

    getDominionSurfaceVisualState() {
      const coverage = this.viz.coverage;
      const zonal = this.viz.zonalCoverage;
      if (coverage.fineSand > 0) {
        return {
          style: 1,
          coverage: ['tropical', 'temperate', 'polar'].map(zone => zonal[zone].fineSand),
        };
      }
      const styles = [
        [2, coverage.yggieOvergrowth],
        [3, coverage.swamp],
        [4, coverage.klishyWeb],
      ];
      const active = styles.find(entry => entry[1] > 0);
      const fraction = active ? Math.max(0, Math.min(1, active[1] / 100)) : 0;
      return {
        style: active ? active[0] : 0,
        coverage: [fraction, fraction, fraction],
      };
    }

    updateZonalCoverageFromGame(readZonalSurfaceDirectly = false) {
      const t = terraforming;
      const zones = this.getZoneKeys();
      const z = this.viz.zonalCoverage;
      let waterSum = 0;
      let lifeSum = 0;
      let hazardousLifeSum = 0;
      let fineSandSum = 0;
      let weightSum = 0;
      for (const zone of zones) {
        let w, i, b, hb, sand;
        if (
          !readZonalSurfaceDirectly
          && t
          && t.zonalCoverageCache
          && t.zonalCoverageCache[zone]
        ) {
          const c = t.zonalCoverageCache[zone];
          w = c.liquidWater; i = c.ice; b = c.biomass;
          hb = c.hazardousBiomass;
          sand = c.fineSand;
        } else {
          const area = (t.celestialParameters.surfaceArea || 0) * getZonePercentage(zone);
          w = estimateCoverage(t.zonalSurface.liquidWater[zone] || 0, area, 0.0001, 'liquidWater');
          i = estimateCoverage(t.zonalSurface.ice[zone] || 0, area, 0.0001 * 100);
          b = estimateCoverage(t.zonalSurface.biomass[zone] || 0, area, 0.0001 * 100000);
          hb = estimateCoverage(t.zonalSurface.hazardousBiomass[zone] || 0, area, 0.0001 * 100000);
          sand = estimateCoverage(t.zonalSurface.fineSand[zone] || 0, area, 0.0001);
        }
        z[zone].water = Math.max(0, Math.min(1, Number(w) || 0));
        z[zone].ice = Math.max(0, Math.min(1, Number(i) || 0));
        z[zone].life = Math.max(0, Math.min(0.75, Number(b) || 0));
        z[zone].hazardousLife = Math.max(0, Math.min(0.75, Number(hb) || 0));
        z[zone].fineSand = Math.max(0, Math.min(1, Number(sand) || 0));
        const weight = t?.getZoneWeight ? t.getZoneWeight(zone) : 1;
        waterSum += z[zone].water * weight;
        lifeSum += z[zone].life * weight;
        hazardousLifeSum += z[zone].hazardousLife * weight;
        fineSandSum += z[zone].fineSand * weight;
        weightSum += weight;
      }
      if (
        this.isEarthReconstructionVisualActive() &&
        earthManager.getActionCount('addWater') >= EARTH_RECONSTRUCTION_MAX_WATER_STEPS
      ) {
        const tropicalWeight = t?.getZoneWeight ? t.getZoneWeight('tropical') : 1;
        const temperateWeight = t?.getZoneWeight ? t.getZoneWeight('temperate') : 1;
        waterSum += (0.71 - z.tropical.water) * tropicalWeight;
        waterSum += (0.70 - z.temperate.water) * temperateWeight;
        z.tropical.water = 0.71;
        z.temperate.water = 0.70;
      }
      const norm = weightSum > 0 ? weightSum : zones.length;
      const avgWater = norm > 0 ? (waterSum / norm) : 0;
      const avgLife = norm > 0 ? (lifeSum / norm) : 0;
      const avgHazardousLife = norm > 0 ? (hazardousLifeSum / norm) : 0;
      const avgFineSand = norm > 0 ? (fineSandSum / norm) : 0;
      const cloudFraction = Number.isFinite(t?.luminosity?.cloudFraction)
        ? Math.max(0, Math.min(1, t.luminosity.cloudFraction))
        : avgWater;
      this.viz.coverage.water = avgWater * 100;
      this.viz.coverage.life = Math.min(0.75, avgLife) * 100;
      this.viz.coverage.hazardousLife = Math.min(0.75, avgHazardousLife) * 100;
      const dominionId = t.requirementId;
      this.viz.coverage.fineSand = dominionId === 'shrilek' ? avgFineSand * 100 : 0;
      const geometricLand = Math.max(0, resolveWorldGeometricLand(t, resources.surface.land));
      const treeOfLife = projectManager.projects.treeOfLife;
      const swampLand = resources.surface.land.getReservedAmountForSource('planetarySwampification') || 0;
      const klishyWeb = projectManager.projects.klishyWeb;
      const klishyProgress = klishyWeb.isCompleted
        ? 1
        : Math.max(0, Math.min(1, (klishyWeb.startingDuration - klishyWeb.remainingTime) / klishyWeb.startingDuration));
      this.viz.coverage.yggieOvergrowth = dominionId === 'yggies'
        ? treeOfLife.getLandCoverageMultiplier() * 100
        : 0;
      this.viz.coverage.swamp = dominionId === 'shiivert' && geometricLand > 0
        ? Math.max(0, Math.min(100, swampLand / geometricLand * 100))
        : 0;
      this.viz.coverage.klishyWeb = dominionId === 'klishy' ? klishyProgress * 100 : 0;
      this.viz.coverage.cloud = Math.max(0, Math.min(100, cloudFraction * 100));
      this.viz.coverage.ecumenopolis = Math.max(0, Math.min(100, getEcumenopolisLandFraction(t) * 100));
      this.viz.coverage.nanoworld = projectManager.projects.nanoworld.isCompleted ? 100 : 0;
    }

    getCurrentPopulation() {
      if (this.debug.mode === 'debug') {
        return this.viz.pop || 0;
      }
      return (resources?.colony?.colonists?.value) || 0;
    }

    getGameIllumination() {
      const flux = terraforming?.luminosity?.modifiedSolarFlux;
      if (typeof flux === 'number' && Number.isFinite(flux)) {
        return Math.max(0, flux) / 250;
      }
      if (typeof currentPlanetParameters !== 'undefined' && currentPlanetParameters?.celestialParameters) {
        const fallback = currentPlanetParameters.celestialParameters.starLuminosity;
        if (typeof fallback === 'number' && Number.isFinite(fallback)) {
          return fallback;
        }
      }
      return 1;
    }

    hashSeedFromPlanet() {
      const name = (currentPlanetParameters && currentPlanetParameters.name) || 'Planet';
      let h = 2166136261 >>> 0; for (let i = 0; i < name.length; i++) { h ^= name.charCodeAt(i); h = Math.imul(h, 16777619); }
      const x = ((h & 0xffff) / 65535);
      const y = (((h >>> 16) & 0xffff) / 65535);
      return { x, y };
    }

    massFromPressureKPa(kPa, g, radiusKm) {
      const pPa = Math.max(0, kPa) * 1000;
      const surfaceArea = 4 * Math.PI * Math.pow(radiusKm * 1000, 2);
      return (pPa * surfaceArea) / (1000 * g);
    }

    computeTotalPressureKPa() {
      if (this.debug.mode === 'debug') {
        const k = this.viz.kpa;
        return (k.co2 + k.o2 + k.inert + k.h2o + k.ch4);
      }
      return terraforming.atmosphericPressureCache.totalPressureKPa || 0;
    }

    computeInertPressureKPa() {
      if (this.debug.mode === 'debug') {
        return this.viz.kpa.inert || 0;
      }
      return (terraforming.atmosphericPressureCache.pressureByKey.inertGas || 0) / 1000;
    }
  }

  window.PlanetVisualizer = PlanetVisualizer;

  function reportPlanetVisualizerFailure(error) {
    const message = error && error.message ? error.message : '';
    console.error('World visualizer initialization failed:', error);
    suppressPlanetVisualizerRuntime = true;
    planetVisualizerRuntimeFailed = true;
    planetVisualizerRuntimeFailureReason = message;
    if (typeof updateWorldVisualizerDisabledPrompt === 'function') {
      updateWorldVisualizerDisabledPrompt();
    }
    if (typeof updateWorldVisualizerFailurePrompt === 'function') {
      updateWorldVisualizerFailurePrompt();
    }
  }

  window.destroyPlanetVisualizerUI = function destroyPlanetVisualizerUI() {
    const viz = window.planetVisualizer;
    if (!viz) return;
    viz.dispose();
    window.planetVisualizer = null;
  };

  window.initializePlanetVisualizerUI = function initializePlanetVisualizerUI() {
    try {
      if (typeof window.destroyPlanetVisualizerUI === 'function') {
        window.destroyPlanetVisualizerUI();
      }
      window.planetVisualizer = new PlanetVisualizer();
      window.planetVisualizer.init();
      planetVisualizerRuntimeFailed = false;
      planetVisualizerRuntimeFailureReason = '';
      if (typeof updateWorldVisualizerFailurePrompt === 'function') {
        updateWorldVisualizerFailurePrompt();
      }
    } catch (e) {
      window.destroyPlanetVisualizerUI();
      reportPlanetVisualizerFailure(e);
    }
  };
})();

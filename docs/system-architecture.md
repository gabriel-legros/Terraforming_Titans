# System Architecture and Invariants

This document records durable ownership and cross-system constraints. Feature values and current behavior belong in parameters, implementation, and tests rather than a manual changelog.

## Runtime Layout

- `index.html` is the ordered classic-script entry point. Browser game files consume required upstream globals directly.
- `src/js/terraforming/terraforming.js` owns `Terraforming` construction and update orchestration. Adjacent ordered `terraforming-*.js` files attach status, resource stepping, climate, effects, and persistence behavior.
- Core simulation is centered on terraforming, physics, and cycle modules. Economy/colony behavior is centered on resources, buildings, colonies, and their UI modules.
- Nuclear Alchemy and Nanoalchemy share the furnace recipe catalog. Each recipe defines its complexity, space storage key, and planetary output category. The nanocolony divides its work by recipe weight before applying complexity and scales all outputs together when colony hydrogen is scarce.
- `StoryManager` in `progress.js` owns story progression. Story-only project classes live under `src/js/story/` and load after their base classes.
- Dagon encounter state belongs to `GalacticInvasionManager`; occupation and fleets remain owned by `GalaxyManager`. Scripted control changes use `replaceSectorControl` to reconcile control memory and caches. Chapter ? and the invasion cutscene share persisted progression. See [Dagon development controls](dagon-invasion.md).
- `SpaceManager` owns planet travel/state.
- Random-world seeds append the stable dominion id after the hazards field only for non-Human dominions; use `none` for an empty hazards field in that format. Seed input selects an unlocked encoded dominion, otherwise Human. Dominion changes update the preview and travel seed without regenerating the world or discarding equilibration. Legacy Human seeds and trailing dynamic-mass fields remain readable. Automated travel uses the same dominion and seed synchronization as manual generation.
- Dominion first-terraform bonuses derive from `SpaceManager.dominionTerraformRewards` and the effect definitions in `terraformingParameters.gameplay.dominionTerraformRewards`. Reapply them after world initialization, save restoration, and shared-manager effect reconciliation using stable effect ids; loading or travel never grants artifacts again. These bonuses apply across dominions, including previously claimed rewards.
- `temperatureMaintenancePenaltyMultiplier` scales only the surcharge above ×1 after the temperature curve is capped. Use the same calculation for the surface and the 1 atm aerostat floor before applying building-specific mitigation.
- Per-artificial-world infrastructure completion belongs on the corresponding `SpaceManager.artificialWorldStatuses` entry. Project instances mirror the current entry and do not carry completion to another world through project travel state.
- Artificial-world Auto Prepay shares manual prepayment accounting and payment-source settings. Construction eligibility is checked before each tick's payment, and construction consumes the accumulated credit once fully funded. The automation checkbox and Start/Prepay mode persist separately; older saves default to Start.
- `src/js/save-settings/settings.js` owns setting migration, runtime application, and UI synchronization. `save.js` passes the saved settings payload to it.
- `EffectableEntity` in `effectable-entity.js` supplies shared effect and flag behavior.

## Parameter and Constructor Ownership

- Physical, atmosphere, geometry, phase-change, climate, gameplay, and hazard defaults live in `src/js/terraforming/terraforming-parameters.js`.
- Random-world generation uses the shared phase-change parameters and surface phase resource keys for initial inventories, and the world-geometry liquid hydrogen density calculation for gas giants. RWG owns its seed-specific starting-phase rules.
- Dynamic-world surface gravity excludes atmospheric mass. Atmospheric pressure is zero at zero surface gravity, including worlds depleted of all solid mass; negative gravity remains invalid. Gravity penalties instead estimate gravity at the altitude where atmospheric pressure reaches 1 atm, including the atmosphere below that altitude.
- World-specific values live in planet or special-seed parameters. Derive dependent values only after mod patch stages have run.
- Physical rotation uses `celestialParameters.spinPeriod`; the day-night cycle uses `dayNightPeriod`, initialized from `rotationPeriod` when absent. Generated starless rogue worlds retain deterministic seeded physical spin independently of their day-night cycle. Planetary Thrusters remain available on rogue worlds for physical spin only; motion is disabled and Hyperion Lanterns control the day-night cycle. RWG previews show physical spin as "Spin duration".
- Specialized building, colony, and project constructors are selected through each parameter entry's `type`. Keep constructor selection data-driven.
- Neutron Star Smasher saves cumulative merger progress through the shared finite-target project state. Only whole mergers grant rewards. Its replaceable import-cap effect carries both the metal cap and created black-hole count; the Warp Gate Network manager rebuilds those derived totals, and Artificial Quasars add the created holes after network scaling. Like Planet Cracker bonuses, the metal cap is measured in ship slots: convert ejecta throughput using the unmodified metal mining payload and trip duration, then allow normal ship upgrades and mining costs to apply. Save/load and travel must not scale or award those rewards a second time.
- Building-specific logic belongs in a dedicated subclass under `src/js/buildings/`.
- World-specialization exclusion, warnings, and unlock checks use the shared helpers in `SpecializationProject.js`; do not introduce fixed specialization lists.

## New Game, Load, and Travel

### New Game

`startNewGame()` fully rebuilds state and returns to Mars. It preserves General settings, resets Difficulty settings and their lock state, and carries no gameplay progression forward. Any value initialized late in a session must also have an explicit new-game initialization path.

The Difficulty section's `Reset to default` button restores the shared difficulty defaults and reapplies their effects without changing General settings or progression. It is available only while difficulty settings are unlocked.

All worlds use the shared base funding rate of 10 per second, including generated worlds restored from saves. The funding multiplier applies to `FundingModule` production, including base funding and Solis funding bonuses. It stacks with existing funding production effects and does not scale market sales or other independent funding sources.

Android Hive Mind and workers-per-android difficulty settings install effects on `androidResearch` and `PopulationModule`. Research production and android worker capacity consume those effects, combining them with Dominion bonuses. Difficulty resets remove only the settings' effects.

Market pricing stores independent base buy/sell overrides by resource category and stable resource id in Difficulty settings. Cargo Rocket uses the shared buy prices; Galactic Market uses both sides. Metal Exportation scales its configured funding per metal by the ratio of the metal sell-price override to the default market sell price, preserving its default payout. This applies to timed and continuous payouts, previews, and the displayed gain per resource. Missing overrides use the project parameter buy prices and existing sell-price factors, independently of custom prices on the other side. Ship purchase surcharges, sell saturation, and trade limits continue to apply. Prices persist across travel, default for legacy saves, and follow the difficulty lock and reset lifecycle.

### Load

`loadGame()` rebuilds through `initializeGameState({ skipStoryInitialization: true })`. Difficulty settings reset to defaults before saved values are applied so absent legacy fields do not inherit the prior session.

Legacy world snapshots missing `specialAttributes` receive an empty flags object before world-status restoration and building initialization.

RWG effect effectiveness defaults to `1` and recalculates all earned random-world rewards from the original world and hazard counts. Apply the reward-count cap first, then scale additive bonuses, multiplier bonuses above `1`, and divisor bonuses above `1`; this also scales the bonus portion of capped import divisors. Changing effectiveness never rewrites progression counts or compounds previously applied effects. The same calculation supplies gameplay effects and their UI summary.

### Travel

`selectPlanet(key)` performs a level-1 reset through `initializeGameState({ resetLevel: GAME_RESET_LEVEL.PLANET })`, then completes the UI refresh. `GAME_RESET_LEVEL` reserves ordered reset scopes: `PLANET` is `1`, `GALAXY` is `2`, and `NEW_GAME` is `100` so additional prestige layers can be inserted without renumbering the full reset.

Lifecycle state owners use three independent thresholds:

- `resetAt` replaces or resets the object when `resetLevel >= resetAt`. It defaults to `PLANET`.
- `travelStateResetAt` stops copying partial state into the replacement object when `resetLevel >= travelStateResetAt`. It defaults to `NEW_GAME`.
- `departureResetAt` stops departure rewards, conversions, and aggregation when `resetLevel >= departureResetAt`. It defaults to `GALAXY`.

Managers that currently persist across planet travel explicitly use `resetAt: GAME_RESET_LEVEL.NEW_GAME`, preserving existing behavior until a future prestige layer deliberately assigns lower thresholds. A surviving manager must rebind or reapply effects to newly created world objects. Non-effectable state owners declare equivalent threshold properties directly.

`prepareForTravel({ resetLevel })` captures transient gameplay state in one level-tagged `preparedTravelState` envelope before the world changes. It contains project state, preserved resources, structure autobuild controls, Construction Office settings, Life Designer state, follower transient state, and Hazardous Machinery travel settings. Initialization consumes the envelope only when its level exactly matches, then clears it. Full resets clear it without restoring. Each capture and restore path applies the owning object's `travelStateResetAt`; fields absent from a matching snapshot keep the replacement object's constructor defaults.

Travel snapshots are deliberately separate from ordinary `saveState()`/`loadState()` persistence and do not change save keys or formats. Projects are reconstructed at `PLANET` and use `saveTravelState(resetLevel)` / `loadTravelState(state, resetLevel)` for partial preservation. Resources still require `preserveOnTravel`; that compatibility flag and `travelStateResetAt` must both permit capture. Presentation-only preferences such as hidden entries, navigation, and graph-window state follow their UI lifecycle and are not gameplay travel snapshots.

Departure has two phases. `prepareTravelState(resetLevel)` is progression finalization and runs only below the owner's `departureResetAt`; examples include specialization awards, population commits, and O'Neill conversion. `cleanupForReset(resetLevel)` removes old-world effects and references whenever the world is replaced, regardless of prestige level. Snapshot-only normalization belongs in `prepareTravelSnapshot(resetLevel)`, which runs whenever that object's transient snapshot is preserved. `SpaceManager.recordDepartureSnapshot({ resetLevel })` likewise skips world-status recording, galactic population aggregation, follower departure aggregation, and departure skill rewards at `GALAXY` or higher while leaving cleanup active.

Persistent meta systems include Research (with regular research reset), Skills, Solis, Space, Galactic Invasion, Story, and explicitly preserved manager-owned resources/state. Research automation checkboxes and priorities persist across travel, including SMBH shellworld research restoration; world snapshots restore completion without replacing those current settings. Do not infer persistence merely because an object happens to survive one path.

UI controllers can outlive gameplay managers. Rebind their current manager context on every lifecycle initialization; do not retain the instance from the first build in a closure.

## Resource and Simulation Pipeline

The `produceResources` pipeline is:

1. Calculate theoretical production.
2. Recalculate storage.
3. Solve productivity.
4. Reset and accumulate production/consumption.
5. Apply funding, terraforming, and life effects.
6. Clamp caps.
7. Aggregate display rates.

Durable constraints:

- Game logic quantization and terraforming use `terraformingParameters.gameplay.simulation.resourceSubstepMs` (default `20`) as the shared resource step. Both multiply this duration by the game-speed multiplier so each step covers the same real-time interval; terraforming also requires the substep setting to be enabled. Calibration tools and settings copy read the same parameter.
- `updateLogic` refreshes worker requirements once before `produceResources`; production and spaceship traffic use that demand snapshot. `updatePopulation` later refreshes worker capacity and the workers resource value without recalculating demand.
- Continuous atmosphere, zonal-surface, and albedo deltas are applied proportionally inside fixed terraforming substeps. Do not defer them to a later frame boundary.
- Water pumps, ice harvesters, and atmospheric water collectors use the same resource transfer. Each climate substep withdraws available input from the zonal surface inventory or the atmosphere. Colony output and reported rates are settled from the total actually withdrawn.
- Maintenance reserves its full demand before project operations, but converts only paid amounts into waste or atmospheric resources. Reconcile unpaid conversions against later production before climate stepping and again after resource transfers settle, before final resource clamping.
- Resource rate maps use stable, non-localized ids. Buildings use `building:<internal name>`, projects use `project:<internal name>`, and shared/mod processes register namespaced ids. Gameplay and automation query ids; UI resolves display names.
- Ship automation entry caps apply to the ships allocated by that step. Repeated projects accumulate assignments across steps, while project-level ship limits and the available fleet constrain the combined total. Energy-budget steps rebalance only their energy-consuming allocations by ship weight, retaining caps that the budget can fund; zero-energy allocations and earlier steps remain unchanged. Released ships are available to later steps.
- The automation sidebar's Pause all switch persists as `AutomationManager.paused`. It suspends all eight manager-owned automation updates and automatic travel presets/scripts without changing individual settings, script position, or timers. Resuming continues those updates; building/colony auto-build and project auto-start remain independent.
- Resource production uses its three-step productivity fixed point. Preserve ordered floating-point grouping in interim projections and end any assignment-normalization batch before actual resource application.
- `PreciseDecimal` is the immutable exact base-10 type for systems that explicitly need exact arithmetic across incompatible magnitudes. Ordinary physics and UI stay on `Number`.
- Runtime zonal surface state is resource-first: `terraforming.zonalSurface[resourceKey][zone]`. Use `ZonalResource.change(zone, delta)` for relative mutations and `set`/the property setter only for intentional replacement. Precision state belongs to the value; do not add parallel remainder stores.
- Surface land uses its existing fixed-point `BigInt` reservation/value ledger. Assignment systems that store `BigInt` counts convert to `Number` only at rate/formula boundaries.
- Hydra owns its five swarm inventories in a world-specific story project. Aether spends orbital debris as feedstock; its swarm mass is separate from the Kessler resource. Continuous environmental transfers use the shared resource accumulator, and victory removes Hydra's effects without clearing unrelated physical debris. See [Hydra](hydra.md) for tuning and calibration.
- Titan's The Aftermath uses the `earthProbe` save id. The project and relief shipments unlock at chapter 4.4; investigation leads unlock at chapter 4.12, with the later trajectory milestone still gated by chapter 5.6. The card shows the current lead, and the journal records completed leads as `The Aftermath x/15: title : text`. In `story-language.js`, each numbered entry under `catalogs.story.projects.earthProbe.leads` pairs its title with its story. The repeat count tracks completed leads, and saved journal step indices preserve individual findings, including out-of-order progress from older saves. Mars chaos is derived from completed milestones and distinct relief shipments. Players can send one shipment per resource as soon as the project opens. The chaos income multipliers apply throughout play on Titan, including before the investigation opens.
- Project costs may include non-consumable availability requirements by overriding `isCostConsumed(category, resource)`. Such entries remain visible in the cost UI and participate in project-specific availability checks, while `getConsumableCost()` excludes them from discrete and continuous deductions.
- Space Storage shares a cap allocation across reserve checks, cost previews, and inventory rows. Call `sanitizeResourceCaps()` after editing `resourceCaps` in place so weighted and remaining-space limits refresh together. Capacity changes invalidate the allocation on the next lookup. Cap-dialog drafts and expansion forecasts calculate their own allocation. Intake planning uses each resource's pending balance up to its cap when budgeting shared space. Resource settlement applies caps and handles overflow.
- Colony energy storage includes the same standard ore-import base shipment energy per unassigned ship and per ship assigned to an idle or paused project, regardless of assignment. Both include ship efficiency and the before-Space-Elevator multiplier, excluding cost penalties and elevator benefits. Space Storage uses its transfer lifecycle rather than its expansion lifecycle to determine whether assigned ships are ongoing.
- Repeatable construction uses `ContinuousExpansionProject` directly or its capability on the required specialized base class. `getExpansionUnitCost()` supplies the recipe for one complete expansion; shared `getScaledCost()` prices a new timed cycle only for its unpaid remainder. `expansionAccounting` selects existing progress, completed, and prepaid fields, a limit, and any specialized carried-progress effects. Whole-cycle projects use `timedOnly`; instant batches retain their count types and use `Project.scaleCost()`.
- Continuous expansion estimates and deductions share `planExpansionProgress()`: cap requested work first, consume prepaid credit, then constrain unpaid work to colony and space-storage availability including pending changes. Start does not charge continuous work. Duration effects carry elapsed timed progress before replacing timers with continuous-mode sentinels; a paid manual cycle stays active until its remaining credit is consumed and completes only the current expansion. Fractional progress and prepaid credit survive restart and save/load; estimates never consume credit or advance progress. `ProjectManager` also carries the cycle amount and prepaid credit when a project's travel snapshot retains active construction or fractional progress, restoring them before subclass loaders can change construction modes. Projects that reset construction on travel do not retain this credit. Production operations and transfers keep their separate resource accounting.
- Deeper Mining's paid timed increment is an average-depth increment and is diluted when new mines join. Underground Land Expansion and Swampification supply dynamic land limits and reservation allowances. Swampification rounds its target land reservation down to whole hectares and subtracts completed segments before fractional progress when calculating remaining land allowance. Space Access retains its construction recipe until that installation completes. Artificial Sky construction applies its hazard outcomes after the shared work budget is purchased.
- Molten-surface structure attrition belongs to `Terraforming` rather than `HazardManager`, so it remains active on worlds that disable optional hazard systems. It runs with environmental hazard updates after climate stepping unless the `disableMoltenSurfaceAttrition` difficulty setting is enabled. Geological lava or plasma must reserve all geometric land before attrition begins; temperature-maintenance immunity also grants molten-surface immunity. Operational Aerostats additionally protect their own colony and the active structures covered by existing direct-support and worker-capacity calculations.
- Every life metabolism growth/decay recipe must conserve mass. Validate coefficient arithmetic rather than tuning it by feel.
- Non-zonal surface metabolism inputs and outputs use `perBiomass.globalSurface`; zonal liquids and biomass remain under `perBiomass.surface`.
- Global surface decay outputs follow the biomass actually removed by natural and environmental decay. Biodomes apply growth recipes across surface, global surface, atmosphere, and colony resources, adding metabolic energy to their operating energy cost.
- Decay products in `perBiomass.buried` return to planetary mass on dynamic worlds and never enter surface inventories. Recipes with `decay.recycleOverflow` also process biomass lost above carrying capacity through the decay recipe, counting that loss once.
- Dominion life designs may set `ignoresLifeThermodynamics`; dominion requirements may set `ignoresLuminosity` or use `lifeDensityLandBasis: 'underground'`. Underground biomass capacity uses land added beyond geometric surface land, while its terraforming density target uses the world's full geometric land area as the potential underground footprint.
- Dominion life designs may set `innateRadiationTolerancePoints`; these points are added to designed Radiation Tolerance before the standard quadratic mitigation formula is applied and do not consume life-design points.
- Life designs with `requiresPartialMelt` use the same temperature thresholds as lava land reservation. Mean zonal temperature gives a melt fraction `f` and natural growth scales by `4f(1 − f)`. This describes local crystal contact independently of the geological heat source or reserved land. Mantle Bellows completion gates Vitrari terraforming only. Its construction cost scales with geometric hectares.
- Shiivert terraforming overrides the artificial-world and geological-heat restrictions on Underground Land Expansion. On worlds with geological heat, the project remains visible but cannot start or progress until the natural or artificial crust is fully complete. On those otherwise-ineligible worlds, each added hectare retains the normal excavation cost and additionally consumes the configured artificial-substrate silica and superalloy costs.
- Passive natural biomass turnover uses the active dominion's configured decay multiplier. Environmental, overflow, and metabolism-specific decay remain separate and are not scaled by this multiplier.
- Life Thermodynamics applies only to natural zonal surface-life growth. It caps chemical-energy storage against each dominion's configured fraction of the canonical zonal surface solar flux after converting it to the zone-wide average for curvature and night, and contributes its signed zonal flux directly to the radiative temperature trend; direct biomass transfers and constructed or space-based growth do not participate.

## Climate and Phase Change

- Surface optics use `climate.surfaceModel` and `climate.surfaceAlbedo` in `terraforming-parameters.js`. `surface-albedo.js` resolves resource-keyed coverages for both runtime and random-world generation. Liquid hydrogen claims area first, other exposed volatiles share the remainder, biomass claims up to 75% of the remaining area, and deposits share the substrate below those coverings. Visible fractions plus uncovered ground total one. Land, hazardous biomass, hazardous machinery, waste resources (scrap metal, garbage, trash, junk and radioactive waste) and buried reservoirs have no optical contribution.
- Resource coverage scales belong in `planet-resource-parameters.js`: zonal resources use `zonalConfig.coverageScale` (and optional per-key `coverageScales`), while global deposits use top-level `coverageScale`. Runtime and world generation read these definitions. Global deposits retain their existing resource/save representation; derive their uniform optical footprint from tons per geometric square metre using the configured coverage scale. Do not use expanded or available construction land. Planet `celestialParameters.surfaceAlbedo` entries override material coefficients; biomass uses the active life design. Loose rocks use the world's unmodified rock albedo by default, while uncovered ground uses zonal Dust Factory albedo.
- Surface liquid coverage below 0.005% follows the small-pool curve in `zones.js`. It joins the standard linear segment with the same slope. Pass the liquid resource key to both the coverage estimate and its inverse so climate, world generation and mass targets agree.
- Optical masking does not remove thermal inventories: liquid heat capacity continues to use raw coverage and liquid mass. Ground deposits do not displace optical liquid/ice shares or alter thermal inventory. Live climate, mirror projections and the surface breakdown must use the same zonal ground and material albedos.

- `Terraforming.calculateSurfaceSolarFlux()` and `calculateZonalSurfaceSolarFlux(zone)` are the canonical cloud/haze-adjusted light APIs. `calculateZonalAverageSurfaceSolarFlux(zone)` additionally applies each zone's projected illuminated-area ratio for curvature and night. Consumers must not reinterpret `modifiedSolarFlux` or world geometry independently.
- Solar-panel cooling conserves planet-wide power and distributes it by mirror-modified zonal sunlight after local surface albedo. Ordinary factory heat stays uniform.
- Life Thermodynamics cooling is zonal and trend-shifting. Keep it in the radiative balance with factory heat rather than in the trend-constrained phase-change path. Advanced Oversight trial projections hold cooling fixed below the solar cap; while the cap is active, they project the lesser of chemical-energy demand or the configured fraction of trial zonal surface flux so mirror assignments solve the coupled response without tick-to-tick swings.
- Boiling draws from the exposed shallow layer (zone area times coverage, depth and density), capped by available liquid. When a cycle has no equilibrium boiling point at or below its triple-point pressure, existing liquid uses the triple-point temperature as the boiling threshold and the cooling floor for Phase Change Heat.
- Temperature trends, meridional mixing, and Advanced Oversight projections exclude phase-change heat. The previous tick's phase heat may modify progress toward the phase-free trend but cannot reverse that motion or cross the trend.
- Mega Heat Sinks do not directly mitigate phase-change heat. Their unused cooling can absorb atmospheric-combustion and aerobraking heat before either raises temperature.
- Phase Change Heat keeps exact transition-energy accounting and does not use equilibrium snapping.
- Atmospheric oxidation tuning stays under `terraformingParameters.atmosphere.chemistry.oxidation`; aerobraking heat parameters stay under `terraformingParameters.atmosphere.aerobraking`.

## Advanced Oversight

- Solve ideal zonal flux and focus-melt demand first, then project that plan onto current mirror and Hyperion Lantern capacity by priority.
- Prepare one scoped projection context per terraforming substep and reuse its flux-invariant inputs across trial fluxes. Never retain that context across substeps.
- Retain the best ideal-flux candidate between oversight calls. Stalled searches back off using simulation time, with a bounded periodic retry; changed targets, modes, priorities, or material projected-climate drift wake the search early. Retry state is runtime-only and scoped to the current settings and world. Reevaluate the cached fluxes and allocate current mirror/lantern capacity every call, including during backoff.
- Run oversight after each woven climate-resource slice and immediately before its physics step.
- Keep solved UI projections separate from live terraforming trend fields.
- Preserve explicit signed mirror assignments on full restore (`negative` means reverse/cooling). Presets and travel restores retain the advanced-oversight assignment guard unless explicitly restoring assignments.
- Guard binary searches against number-precision stalls at extreme counts; stop when the midpoint no longer changes.

## Build Targets

- Browser and Steam/Electron builds share gameplay. Branch only platform capability and presentation through `src/js/build-target.js`, `GAME_FEATURES`, preload APIs, and release scripts.
- Do not persist build-target flags in saves or fork whole gameplay systems by platform.
- Electron entry points are `electron/main.cjs` and `electron/preload.cjs`. Packaged saves are file-backed under the Electron user-data `saves` directory. Serialized game-state JSON escapes non-ASCII code units so save data remains encoding-safe across browser storage, Electron IPC, files, and clipboard transfers.
- Windows fullscreen keeps the game in its existing native window and applies borderless display bounds instead of invoking Electron's fullscreen transition. This preserves the Steam Overlay while avoiding persistent Windows 11 task-switcher ghost windows.
- Background simulation in Electron depends on disabled Chromium background throttling/suspension; preserve that behavior.

## Mod Security and Patching

- Modded Electron sessions load through the protected `tt-game://app` overlay. Never expose local/Workshop filesystem paths to renderer code.
- Mods may not replace `electron/`, preload, `index.html`, vendor files, build metadata, or `src/js/modding/`.
- Keep `nodeIntegration: false`, `contextIsolation: true`, `sandbox: true`, and `webSecurity: true`. Do not restore Chromium's `--no-sandbox` switch.
- Patch live parameter objects at the explicit stages in `index.html`; do not parse or splice JavaScript source. Object patches merge recursively, arrays/scalars replace, and `$delete`, `$replace`, and `$number` are reserved operations.
- Custom constructors register through `registerProjectConstructor(type, ctor)` and `registerBuildingConstructor(type, ctor)`. Type ids are namespaced and parameter ids are DOM-safe; unknown types and duplicate keys are errors.
- Active mods do not suppress Steam achievements. Log only compact mod ids and error counts, never full session or patch graphs.

See `docs/modding/local-development.md` for the local mod workflow.

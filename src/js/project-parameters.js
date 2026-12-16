const projectParameters = {
  cargo_rocket: {
    type: 'CargoRocketProject',
    name: '',
    category :"resources",
    cost: {
    },
    duration: 60000,  // Duration of the project in milliseconds (e.g., 3 minutes)
    description: '',
    repeatable: true,  // Flag indicating if the project is repeatable
    maxRepeatCount: Infinity,  // Infinite repeats allowed
    unlocked: true,
    attributes: {
      resourceChoiceGainCost: {
        colony: {
          metal : 2,
          glass: 1,
          water : 1,
          food : 1,
          components: 10,
          electronics: 10,
          androids: 200,
        },
        special: {
          spaceships:25000
        }
      }
    }
  },
  galactic_market: {
    type: 'GalacticMarketProject',
    name: '',
    category :"resources",
    cost: {
    },
    duration: 0,
    description: '',
    repeatable: true,
    maxRepeatCount: Infinity,
    unlocked: false,
    attributes: {
      continuousAsBuilding: true,
      resourceChoiceGainCost: {
        colony: {
          metal: 2,
          glass: 1,
          water: 1,
          food: 1,
          components: 10,
          electronics: 10,
          superconductors: 100,
          androids: 200,
        },
        special: {
          spaceships: 25000,
        },
      },
    }
  },
  metalSalvaging: {
    type: 'MetalSalvagingProject',
    name: '',
    category: 'resources',
    cost: {},
    duration: 10_000,
    description: '',
    repeatable: true,
    maxRepeatCount: Infinity,
    unlocked: false,
    attributes: {
      planet: 'olympus',
      continuousAsBuilding: true,
      resourceGain: { surface: { scrapMetal: 1 } },
      showInResourcesRate: true
    }
  },
  import_colonists_1: {
    type: 'ImportColonistsProject',
    name: '',
    category :"resources",
    cost: {
    },
    duration: 60000,  // Duration of the project in milliseconds
    description: '',
    repeatable: true,  // Flag indicating if the project is repeatable
    maxRepeatCount: Infinity,
    unlocked: false,
    attributes: {
      resourceGain: {
        colony: {
          colonists: 5
        }
      }
    }
  },
  exportResources: {
    type: 'SpaceExportProject',
    name : '',
    category : "resources",
    cost: {},
    duration: 100000,
    description: '',
    repeatable: true,
    maxRepeatCount: Infinity,
    unlocked: false,
    kesslerDebrisSize: 'large',
    attributes: {
      spaceExport : true,
      continuousAsBuilding: true,
      costPerShip : {colony : {metal : 100000, energy : 10000000000}},
      disposable : {colony : ['metal']},
      defaultDisposal : {category : 'colony', resource : 'metal'},
      disposalAmount : 1000000,
      fundingGainAmount : 0.1
    }
  },
  satellite: {
    type: 'ScannerProject',
    name: '',
    category :"infrastructure",
    cost: {
      colony: {
        metal: 50,
        electronics: 10,
        energy: 500000
      }
    },
    duration: 60000,  // Duration of the project in milliseconds (e.g., 1 minute)
    description: '',
    repeatable: true,  // Flag indicating if the project is repeatable
    maxRepeatCount: 1000,
    unlocked: false,
    kesslerDebrisSize: 'small',
    attributes: {
      scanner: {
        canSearchForDeposits: true,  // Flag indicating the satellite can search for ore deposits
        searchValue: 0.00001,  // Search value indicating effectiveness in finding ore deposits
        depositType: "ore"  // Specify which type of deposit the scanner searches for
      }
    }
  },
  geo_satellite: {
    type: 'ScannerProject',
    name: '',
    category :"infrastructure",
    cost: {
      colony: {
        metal: 50,
        electronics: 10,
        energy: 500000
      }
    },
    duration: 60000,  // Duration of the project in milliseconds (e.g., 1 minute)
    description: '',
    repeatable: true,  // Flag indicating if the project is repeatable
    maxRepeatCount: 100,
    unlocked: false,
    kesslerDebrisSize: 'small',
    attributes: {
      scanner: {
        canSearchForDeposits: true,  // Flag indicating the satellite can search for geothermal deposits
        searchValue: 0.001,  // Search value indicating effectiveness in finding geothermal deposits
        depositType: "geothermal"  // Specify which type of deposit the scanner searches for
      }
    }
  },
  spaceMirrorFacility: {
    type: 'SpaceMirrorFacilityProject',
    name: '',
    category :"infrastructure",
    cost: {
      colony: {
        metal: 10000,
        electronics: 1000,
        components: 1000
      }
    },
    duration: 180000,
    description: '',
    repeatable: false,
    unlocked: false,
    kesslerDebrisSize: 'large',
    attributes: {
      disableWhenHazard: ['pulsar', 'debrisDisk'],
      spaceMirrorFacility: true,
      completionEffect: [
        {
          target: 'building',
          targetId: 'spaceMirror',
          effectId: 'space-mirror-facility-enable-space-mirror',
          type: 'enable'
        }
      ]
    }
  },
  ringworldTerraforming: {
    type: 'RingworldTerraformingProject',
    name: '',
    category: 'infrastructure',
    cost: {},
    duration: 0,
    description: '',
    repeatable: false,
    unlocked: false,
    attributes: {
      deprioritized: true,
      energyRequired: 1e21,
      shipEnergyMultiplier: 0.1,
      power: 0,
      powerStep: 1e21
    }
  },
  diskworldTerraforming: {
    type: 'DiskworldTerraformingProject',
    name: '',
    category: 'infrastructure',
    cost: {},
    duration: 0,
    description: '',
    repeatable: false,
    unlocked: false,
    attributes: {
      deprioritized: true,
      pumpRate: 0,
      pumpStep: 1
    }
  },
  deeperMining: {
    type: 'DeeperMiningProject',
    name: '',
    category : "infrastructure",
    cost: {
      colony: {
        components: 10
      }
    },
    duration: 120000,
    description: '',
    repeatable: true,
    maxDepth: 10000,
    unlocked : false,
    attributes : {
      costOreMineScaling : true,
      effectScaling : true,
      keepStartBarVisible: true,
      completionEffect: [
        {
          target: 'building',
          targetId: 'oreMine',
          effectId: 'deeper_mining',
          type: 'productionMultiplier',
          value: 1
        }
      ]
    }
  },
  undergroundExpansion: {
    type: 'UndergroundExpansionProject',
    name: '',
    category: "infrastructure",
    cost: {
      colony: {
        metal: 500,
        components: 50
      }
    },
    duration: 240000,
    description: '',
    repeatable: true,
    maxRepeatCount: 10000,
    unlocked: false,
    attributes: {
      artificialUndergroundCost: {
        colony: {
          silicon: 25_000_000,
          superalloys: 100
        }
      }
    }
  },
  planetarySwampification: {
    type: 'PlanetarySwampificationProject',
    name: '',
    category: 'infrastructure',
    cost: {
      surface: {
        liquidWater: 1_000,
        land: 1
      },
      atmospheric: {
        atmosphericMethane: 10,
        atmosphericAmmonia: 1
      },
      colony: {
        energy: 100_000
      }
    },
    duration: 240000,
    description: '',
    repeatable: true,
    maxRepeatCount: 1,
    unlocked: false,
    automationRequiresEverEnabled: true,
    attributes: {
      landReservationShare: 1
    }
  },
  oreSpaceMining: {
    type: 'SpaceMiningProject',
    name: '',
    category :"resources",
    cost: {},
    duration: 100000,
    description: '',
    repeatable: true,
    maxRepeatCount: Infinity,
    unlocked: false,
    kesslerDebrisSize: 'large',
    attributes: {
      spaceMining : true,
      importCapResource: 'metal',
      continuousAsBuilding: true,
      costPerShip : {colony : {metal : 100000, energy : 100000000000}},
      resourceGainPerShip : {colony: {metal : 500000}},
      kesslerDebrisFromGainFraction: 0.25
    }
  },
  siliconSpaceMining: {
    type: 'SpaceMiningProject',
    name: '',
    category :"resources",
    cost: {},
    duration: 100000,
    description: '',
    repeatable: true,
    maxRepeatCount: Infinity,
    unlocked: false,
    kesslerDebrisSize: 'large',
    attributes: {
      spaceMining : true,
      importCapResource: 'silicon',
      continuousAsBuilding: true,
      costPerShip : {colony : {metal : 100000, energy : 100000000000}},
      resourceGainPerShip : {colony: {silicon : 500000}},
      kesslerDebrisFromGainFraction: 0.25
    }
  },
  carbonSpaceMining: {
    type: 'SpaceMiningProject',
    name: '',
    category :"resources",
    cost: {},
    duration: 100000,
    description: '',
    repeatable: true,
    maxRepeatCount: Infinity,
    unlocked: false,
    kesslerDebrisSize: 'large',
    attributes: {
      spaceMining : true,
      importCapResource: 'carbon',
      continuousAsBuilding: true,
      costPerShip : {colony : {metal : 100000, energy : 100_000_000_000}},
      resourceGainPerShip : {atmospheric: {carbonDioxide : 1000000}},
      maxPressure: 0.01,
      maxOxygenPressure: 15
    }
  },
  waterSpaceMining: {
    type: 'SpaceMiningProject',
    name: '',
    category :"resources",
    cost: {},
    duration: 100000,
    description: '',
    repeatable: true,
    maxRepeatCount: Infinity,
    unlocked: false,
    kesslerDebrisSize: 'large',
    attributes: {
      spaceMining : true,
      importCapResource: 'water',
      continuousAsBuilding: true,
      dynamicWaterImport: true,
      maxWaterCoverage: 0.2,
      costPerShip : {colony : {metal : 100000, energy : 100000000000}},
      resourceGainPerShip : {surface: {ice : 1000000}}
    }
  },
  nitrogenSpaceMining: {
    type: 'SpaceMiningProject',
    name: '',
    category :"resources",
    cost: {},
    duration: 100000,
    description: '',
    repeatable: true,
    maxRepeatCount: Infinity,
    unlocked: false,
    kesslerDebrisSize: 'large',
    attributes: {
      spaceMining : true,
      importCapResource: 'nitrogen',
      continuousAsBuilding: true,
      costPerShip : {colony : {metal : 100000, energy : 100000000000}},
      resourceGainPerShip : {atmospheric: {inertGas : 1000000}},
      maxPressure: 75
    }
  },
  hydrogenSpaceMining: {
    type: 'SpaceMiningProject',
    name: '',
    category :"resources",
    cost: {},
    duration: 100000,
    description: '',
    repeatable: true,
    maxRepeatCount: Infinity,
    unlocked: false,
    kesslerDebrisSize: 'large',
    attributes: {
      spaceMining: true,
      importCapResource: 'hydrogen',
      continuousAsBuilding: true,
      costPerShip: { colony: { metal: 100000, energy: 100000000000 } },
      resourceGainPerShip: { atmospheric: { hydrogen: 1000000 } },
      maxPressure: 75
    }
  },
  spaceElevator: {
    type: 'SpaceElevatorProject',
    name: '',
    category :"infrastructure",
    cost: {
      colony: {
        metal : 50000000,
        electronics : 1000000,
        components: 1000000
      }
    },
    duration: 360000,
    description: '',
    repeatable: true,
    maxRepeatCount: Infinity,
    unlocked : false,
    attributes : {
      disableWhenHazard: ['kessler', 'pulsar'],
      landCostScaling: true,
      spaceAccess: {
        elevatorCapacity: 50_000_000,
        skyhookCapacity: 10_000_000,
        workersPerCompletion: 50_000_000,
        continuousThresholdMs: 1000,
        skyhookCost: {
          colony: {
            metal: 50_000_000,
            electronics: 1_000_000,
            components: 1_000_000,
          },
        },
        elevatorCost: {
          colony: {
            baseMetal: 10_000_000,
            metalPerReferenceTether: 40_000_000,
            electronics: 1_000_000,
            components: 1_000_000,
            superalloysPerReferenceTether: 4_000_000,
          },
        },
        tether: {
          traditionalSpecificStrength: 5_000_000,
          superalloySpecificStrength: 5_000_000_000_000,
          maximumTaper: 10,
          integrationSteps: 512,
          geometryCacheRelativeTolerance: 0.001,
          referenceWorld: {
            gravity: 3.711,
            radiusMeters: 3_389_500,
            spinSeconds: 24.6 * 3600,
          },
        },
      },
      completionEffect: [
        {
          target : 'building',
          targetId : 'spaceMirror',
          effectId: 'space-elevator-space-mirror-metal-cost',
          type : 'resourceCostMultiplier',
          resourceCategory : 'colony',
          resourceId : 'metal',
          value : 0
        },
        {
          target : 'project',
          targetId : 'oreSpaceMining',
          effectId: 'space-elevator-ore-space-mining-metal-cost',
          type : 'resourceCostMultiplier',
          resourceCategory : 'colony',
          resourceId : 'metal',
          value : 0
        },
        {
          target : 'project',
          targetId : 'siliconSpaceMining',
          effectId: 'space-elevator-silicon-space-mining-metal-cost',
          type : 'resourceCostMultiplier',
          resourceCategory : 'colony',
          resourceId : 'metal',
          value : 0
        },
        {
          target : 'project',
          targetId : 'carbonSpaceMining',
          effectId: 'space-elevator-carbon-space-mining-metal-cost',
          type : 'resourceCostMultiplier',
          resourceCategory : 'colony',
          resourceId : 'metal',
          value : 0
        },
        {
          target : 'project',
          targetId : 'nitrogenSpaceMining',
          effectId: 'space-elevator-nitrogen-space-mining-metal-cost',
          type : 'resourceCostMultiplier',
          resourceCategory : 'colony',
          resourceId : 'metal',
          value : 0
        },
        {
          target : 'project',
          targetId : 'hydrogenSpaceMining',
          effectId: 'space-elevator-hydrogen-space-mining-metal-cost',
          type : 'resourceCostMultiplier',
          resourceCategory : 'colony',
          resourceId : 'metal',
          value : 0
        },
        {
          target : 'project',
          targetId : 'waterSpaceMining',
          effectId: 'space-elevator-water-space-mining-metal-cost',
          type : 'resourceCostMultiplier',
          resourceCategory : 'colony',
          resourceId : 'metal',
          value : 0
        },
        {
          target : 'project',
          targetId : 'disposeResources',
          effectId: 'space-elevator-dispose-resources-metal-cost',
          type : 'resourceCostMultiplier',
          resourceCategory : 'colony',
          resourceId : 'metal',
          value : 0
        },
        {
          target : 'project',
          targetId : 'exportResources',
          effectId: 'space-elevator-export-resources-metal-cost',
          type : 'resourceCostMultiplier',
          resourceCategory : 'colony',
          resourceId : 'metal',
          value : 0
        },
        {
          target : 'project',
          targetId : 'spaceStorage',
          effectId: 'space-elevator-space-storage-spaceship-metal-cost',
          type : 'spaceshipCostMultiplier',
          resourceCategory : 'colony',
          resourceId : 'metal',
          value : 0
        }
      ]
    }
  },
  magneticShield : {
    type: 'Project',
    name : '',
    category :"infrastructure",
    cost: {
      colony: {
        metal: 1e10,
        glass: 1e10,
        electronics: 1e9,
        components: 1e9,
        superconductors : 1e8
      }
    },
    duration: 120000,
    description: '',
    repeatable: false,
    unlocked : false,
    attributes : {
      disableWhenHazard: ['pulsar'],
      landCostScaling: true,
      completionEffect: [
        {
          type: 'booleanFlag',
          target: 'terraforming',
          effectId: 'magnetic-shield-terraforming-flag',
          flagId: 'magneticShield',
          value: true
        },
        {
          target: 'terraforming',
          effectId: 'magnetic-shield-life-growth',
          type: 'lifeGrowthMultiplier',
          value: 1.5
        }
      ]
    }
  },
  klishyWeb: {
    type: 'Project',
    name: '',
    category: 'infrastructure',
    cost: {
      colony: {
        glass: 1_000_000_000_000_000,
        metal: 1_000_000_000_000_000,
        components : 10_000_000_000_000,
        superconductors : 10_000_000_000_000
      }
    },
    duration: 300000,
    description: '',
    repeatable: false,
    unlocked: false,
    automationRequiresEverEnabled: true,
    attributes: {
      geometricLandCostScalingBaseline: 10_000_000_000
    }
  },
  mantleBellows: {
    type: 'Project',
    name: '',
    category: 'infrastructure',
    // Per hectare: refractory channels, well casings, induction pumps and startup heat.
    // 5 GW-days supplies 432 TJ, enough to heat and fuse ~200,000 t of lining.
    cost: {
      colony: {
        silicon: 200_000,
        metal: 50_000,
        superalloys: 10_000,
        components: 2_000,
        superconductors: 500,
        energy: 5_000_000_000,
      },
    },
    duration: 900_000,
    description: '',
    repeatable: false,
    unlocked: false,
    automationRequiresEverEnabled: true,
    attributes: {
      geometricLandCostScalingBaseline: 1,
    },
  },
  shrilekHydrocarbonReserves: {
    type: 'Project',
    name: '',
    category: 'infrastructure',
    cost: {
      atmospheric: {
        atmosphericMethane: 25_000_000_000_000,
        hydrogen: 7_500_000_000_000
      },
      colony: {
        energy: 5_000_000_000_000_000
      }
    },
    duration: 240000,
    description: '',
    repeatable: false,
    unlocked: false,
    automationRequiresEverEnabled: true,
    attributes: {}
  },
  keratiHive: {
    type: 'KeratiHiveProject',
    name: '',
    category: 'infrastructure',
    cost: {},
    duration: 0,
    description: '',
    repeatable: false,
    unlocked: false,
    automationRequiresEverEnabled: true,
    attributes: {
      tuning: {
        initialState: {
          territory: 1,
          spawningPools: 1,
          poolProgress: 0,
          hiveFood: 0,
          honey: 0,
          larva: 0,
          drones: 1,
          builders: 0,
          hunters: 0,
          princesses: 1,
          queens: 0,
          empresses: 0
        },
        batch: {
          defaultAmount: 1,
          maxAmount: 1e18
        },
        foodTransfer: {
          defaultAmount: 1
        },
        completedWorkersPerInitialLand: 50,
        costs: {
          droneLarva: 1,
          droneHoney: 5,
          builderLarva: 1,
          builderHoney: 15,
          hunterLarva: 1,
          hunterHoney: 50,
          princessLarva: 2,
          princessHoney: 100,
          queenHoney: 5000,
          empressHoney: 100000
        },
        rates: {
          droneFoodPerSecond: 1,
          droneHoneyPerSecond: 1,
          builderHoneyPerSecond: 5,
          builderPoolProgressPerSecond: 0.005,
          hunterBiomassPerSecond: 0.1,
          hunterFoodPerSecond: 10,
          hunterTerritoryPerSecond: 0.005,
          princessLarvaPerSecond: 0.1,
          queenLarvaPerSecond: 1,
          empressLarvaPerSecond: 10
        },
        territoryPerPool: 1
      }
    }
  },
  treeOfLife: {
    type: 'TreeOfLifeProject',
    name: '',
    category: 'infrastructure',
    cost: {},
    duration: 0,
    description: '',
    repeatable: false,
    unlocked: false,
    automationRequiresEverEnabled: true,
    attributes: {}
  },
  artificialSky: {
    type: 'ArtificialSkyProject',
    name: '',
    category: 'infrastructure',
    cost: {
      colony: {
        superalloys: 1_000,
        water: 300_000,
        metal: 100_000
      }
    },
    duration: 50000000,
    description: '',
    repeatable: true,
    maxRepeatCount: 1,
    unlocked: false,
    kesslerDebrisSize: 'large',
    attributes: {
      spaceMining: true,
      disableWhenHazard: ['debrisDisk']
    }
  },
  artificialCrust: {
    type: 'ArtificialCrustProject',
    name: '',
    category: 'infrastructure',
    cost: {
      colony: {
        superalloys: 100,
        components: 2_000,
        metal: 200_000
      }
    },
    duration: 50000,
    description: '',
    repeatable: true,
    maxRepeatCount: 1,
    unlocked: true,
    automationRequiresEverEnabled: true,
    attributes: {
      spaceMining: true,
    }
  },
  aerostatStructuralNet: {
    type: 'AerostatStructuralNetProject',
    name: '',
    category: 'infrastructure',
    cost: {
      colony: {
        superalloys: 1,
      }
    },
    duration: 1200,
    description: '',
    repeatable: true,
    maxRepeatCount: 1,
    unlocked: false,
    automationRequiresEverEnabled: true,
    attributes: {
      spaceMining: true,
    }
  },
  vanadoBiosphereBuoyancy: {
    type: 'VanadoBiosphereBuoyancyProject',
    name: '',
    category: 'infrastructure',
    cost: {},
    duration: 0,
    description: '',
    repeatable: false,
    unlocked: true,
    attributes: {
      biomassPerAerostat: 100_000,
      minimumSupport: 100,
      maximumSupport: 10_000_000,
      hideAutoStart: true,
      showInResourcesRate: false
    }
  },
  planetaryThruster: {
    type: 'PlanetaryThrustersProject',
    name: '',
    category: 'infrastructure',
    cost: {
      colony: {
        metal: 5_000_000_000,
        components: 10_000_000_000,
        electronics: 200_000_000
      }
    },
    duration: 300000,
    description: '',
    repeatable: false,
    unlocked: false,
    attributes: {
      deprioritized: true,
      disableWhenHazard: ['kessler']
    }
  },
  dysonSwarmReceiver : {
    type: 'DysonSwarmReceiverProject',
    name : '',
    category : 'mega',
    cost: {
      colony: {
        metal: 10000000,
        components: 1000000,
        electronics: 100000
      }
    },
    duration: 300000,
    description: '',
    repeatable: false,
    unlocked: false,
    attributes: {
      canUseSpaceStorage: true,
      completedWhenUnlocked: true,
      spaceBuilding: true,
      spaceBuildingProductivity: true,
      spaceEnergyProducer: true
    }
  },
  spaceChemistry: {
    type: 'SpaceChemistryProject',
    name: '',
    category: 'mega',
    cost: {
      colony: {
        metal: 100_000_000,
        glass: 10_000_000,
        components: 2_000_000,
        electronics: 1_000_000
      }
    },
    duration: 60_000,
    description: '',
    repeatable: true,
    maxRepeatCount: Infinity,
    unlocked: false,
    attributes: {
      canUseSpaceStorage: true,
      alchemyParameter: 100_000,
      spaceBuilding: true,
      spaceBuildingProductivity: true
    }
  },
  dysonSphere: {
    type: 'DysonSphereProject',
    name: '',
    category: 'giga',
    cost: {
      colony: {
        superalloys: 1_000_000_000_000_000_000,
      }
    },
    duration: 18_000_000,
    description: '',
    repeatable: false,
    unlocked: false,
    attributes: {
      canUseSpaceStorage: true,
      preserveProgressOnTravel: true,
      spaceBuilding: true,
      spaceBuildingProductivity: true,
      spaceEnergyProducer: true
    }
  },
  hephaestusMegaconstruction: {
    type: 'HephaestusMegaconstructionProject',
    name: '',
    category: 'giga',
    cost: {
      colony: {
        superalloys: 500_000_000_000,
        components: 5_000_000_000_000
      }
    },
    duration: 18_000_000,
    description: '',
    repeatable: true,
    maxRepeatCount: Infinity,
    unlocked: false,
    attributes: { canUseSpaceStorage: true, preserveProgressOnTravel: true }
  },
  nuclearAlchemyFurnace: {
    type: 'NuclearAlchemyFurnaceProject',
    name: '',
    category: 'giga',
    cost: {
      colony: {
        superalloys: 1_000_000_000_000_000,
        components: 100_000_000_000_000,
        superconductors: 100_000_000_000_000
      }
    },
    duration: 36_000_000,
    description: '',
    repeatable: true,
    maxRepeatCount: Infinity,
    unlocked: false,
    attributes: {
      canUseSpaceStorage: true,
      alchemyParameter: 50_000_000_000,
      spaceBuilding: true,
      spaceBuildingProductivity: true
    }
  },
  superalloyGigafoundry: {
    type: 'SuperalloyGigafoundryProject',
    name: '',
    category: 'giga',
    cost: {
      colony: {
        superalloys: 1_000_000_000_000_000,
        components: 100_000_000_000_000,
        superconductors: 100_000_000_000_000,
        glass: 100_000_000_000_000,
        electronics: 50_000_000_000_000
      }
    },
    duration: 144_000_000,
    description: '',
    repeatable: true,
    maxRepeatCount: Infinity,
    unlocked: false,
    attributes: {
      canUseSpaceStorage: true,
      alchemyParameter: 1,
      spaceBuilding: true,
      spaceBuildingProductivity: true
    }
  },
  graphenePrinter: {
    type: 'GraphenePrinterProject',
    name: '',
    category: 'giga',
    cost: {
      colony: {
        components: 1_000_000_000_000_000,
        glass: 100_000_000_000_000,
        electronics: 50_000_000_000_000
      }
    },
    duration: 144_000_000,
    description: '',
    repeatable: true,
    maxRepeatCount: Infinity,
    unlocked: false,
    attributes: {
      canUseSpaceStorage: true,
      alchemyParameter: 1,
      spaceBuilding: true,
      spaceBuildingProductivity: true
    }
  },
  artificialStars: {
    type: 'ArtificialStarsProject',
    name: '',
    category: 'giga',
    cost: {
      colony: {
        superalloys: 5_000_000_000_000_000,
        components: 500_000_000_000_000,
        superconductors: 500_000_000_000_000
      }
    },
    duration: 180_000_000,
    description: '',
    repeatable: true,
    maxRepeatCount: Infinity,
    unlocked: false,
    attributes: {
      canUseSpaceStorage: true,
      alchemyParameter: 1,
      spaceBuilding: true,
      spaceBuildingProductivity: true,
      spaceEnergyProducer: true
    }
  },
  apolloCoreSurgeryPlatform: {
    type: 'ApolloCoreSurgeryPlatformProject',
    name: '',
    category: 'giga',
    cost: {
      colony: {
        superalloys: 100_000_000_000_000_000_000,
        components: 1_000_000_000_000_000_000,
        electronics: 10_000_000_000_000
      }
    },
    duration: 18_000_000,
    description: '',
    repeatable: false,
    unlocked: false,
    attributes: {
      canUseSpaceStorage: true,
      spaceBuilding: true,
      preserveProgressOnTravel: true
    }
  },
  planetCrackers: {
    type: 'PlanetCrackersProject',
    name: '',
    category: 'tera',
    cost: {
      colony: {
        superalloys: 1_000_000_000_000_000_000_000,
        superconductors: 100_000_000_000_000_000_000,
        components: 10_000_000_000_000_000_000,
        electronics: 100_000_000_000_000
      }
    },
    duration: 36_000_000_000_000,
    description: '',
    repeatable: true,
    maxRepeatCount: Infinity,
    unlocked: false,
    attributes: {
      canUseSpaceStorage: true,
      alchemyParameter: 1,
      spaceBuilding: true,
      spaceBuildingProductivity: true,
      preserveProgressOnTravel: true,
      planetCracking: {
        planetsPerAssignmentSecond: 1,
        spaceEnergyPerPlanet: 1e28,
        planetTypes: {
          ironRich: {
            label: '',
            complexity: 10,
            total: 10_000_000_000,
            capBonuses: {
              metal: 6_000_000_000,
              silicon: 4_000_000_000,
              carbon: 0,
              water: 0
            }
          },
          carbonRich: {
            label: '',
            complexity: 10,
            total: 1_000_000_000,
            capBonuses: {
              metal: 3_000_000_000,
              silicon: 4_000_000_000,
              carbon: 3_000_000_000,
              water: 0
            }
          },
          waterRich: {
            label: '',
            complexity: 10,
            total: 100_000_000_000,
            capBonuses: {
              metal: 1_000_000_000,
              silicon: 4_000_000_000,
              carbon: 0,
              water: 5_000_000_000
            }
          },
          rocky: {
            label: '',
            complexity: 10,
            total: 200_000_000_000,
            capBonuses: {
              metal: 3_000_000_000,
              silicon: 7_000_000_000
            }
          }
        }
      }
    }
  },
  whiteDwarfHarvesters: {
    type: 'WhiteDwarfHarvestersProject',
    name: '',
    category: 'tera',
    cost: {
      colony: {
        superalloys: 2_500_000_000_000_000_000_000,
        electronics: 10_000_000_000_000_000_000,
        superconductors: 100_000_000_000_000_000_000
      }
    },
    duration: 360_000_000_000_000,
    description: '',
    repeatable: true,
    maxRepeatCount: Infinity,
    unlocked: false,
    attributes: {
      canUseSpaceStorage: true,
      lifterUnitRate: 3e20,
      lifterEnergyPerUnit: 2e32,
      spaceBuilding: true,
      spaceBuildingProductivity: true,
      lifterStripRecipe: {
        label: '',
        complexity: 1,
        displayOrder: 2
      },
      lifterHarvestRecipes: {
        whiteDwarfHarvest: {
          label: '',
          storageKey: 'graphite',
          outputMultiplier: 0.42857142857142855,
          complexity: 1,
          displayOrder: 1,
          outputs: {
            graphite: 0.42857142857142855,
            oxygen: 0.5714285714285714
          }
        }
      }
    }
  },
  artificialQuasars: {
    type: 'ArtificialQuasarsProject',
    name: '',
    category: 'tera',
    cost: {
      colony: {
        superalloys: 30_000_000_000_000_000_000_000_000,
        superconductors: 15_000_000_000_000_000_000_000_000,
        components: 300_000_000_000_000_000_000_000,
        electronics: 150_000_000_000_000_000_000_000
      }
    },
    duration: 4_000_000_000_000_000_000,
    description: '',
    repeatable: true,
    maxRepeatCount: Infinity,
    unlocked: false,
    attributes: {
      canUseSpaceStorage: true,
      lifterUnitRate: 1.6416e36,
      lifterEnergyPerUnit: 0,
      spaceBuilding: true,
      spaceBuildingProductivity: true,
      spaceEnergyProducer: true,
      preserveProgressOnTravel: true,
      lifterStripRecipe: {
        label: '',
        complexity: 1,
        displayOrder: 2
      },
      lifterHarvestRecipes: {
        blackHoleSpinEnergy: {
          label: '',
          storageKey: 'spaceEnergy',
          outputMultiplier: 1,
          complexity: 1,
          displayOrder: 1
        }
      }
    }
  },
  neutronStarSmasher: {
    type: 'NeutronStarSmasherProject',
    name: '',
    category: 'tera',
    cost: {
      colony: {
        superalloys: 40_000_000_000_000_000_000_000_000,
        superconductors: 10_000_000_000_000_000_000_000_000,
        components: 600_000_000_000_000_000_000_000,
        electronics: 200_000_000_000_000_000_000_000
      }
    },
    duration: 400_000_000_000_000_000,
    description: '',
    repeatable: true,
    maxRepeatCount: Infinity,
    unlocked: false,
    attributes: {
      canUseSpaceStorage: true,
      spaceBuilding: true,
      spaceBuildingProductivity: true,
      preserveProgressOnTravel: true
    }
  },
  matrioshkaBrain: {
    type: 'MatrioshkaBrainProject',
    name: '',
    category: 'tera',
    cost: {
      colony: {
        electronics: 10_000_000_000_000_000_000_000_000_000,
        superconductors: 1_000_000_000_000_000_000_000_000_000,
        superalloys: 500_000_000_000_000_000_000_000_000,
        components: 100_000_000_000_000_000_000_000_000
      }
    },
    duration: 20 * 60 * 60 * 1000,
    description: '',
    repeatable: false,
    unlocked: false,
    attributes: {
      canUseSpaceStorage: true,
      preserveProgressOnTravel: true,
      spaceBuilding: true,
      spaceBuildingProductivity: true
    }
  },
  orbitalRing: {
    type: 'OrbitalRingProject',
    name: '',
    category: 'mega',
    cost: {
      colony: {
        metal: 1_000_000_000_000_000,
        components: 100_000_000_000_000,
        superalloys: 10_000_000_000_000
      }
    },
    duration: 1800000,
    description: '',
    repeatable: true,
    maxRepeatCount: Infinity,
    unlocked: false,
    attributes: { canUseSpaceStorage: true, showInResourcesRate: false }
  },
  shellworldOrbitalRing: {
    type: 'ShellworldOrbitalRingProject',
    name: '',
    category: 'infrastructure',
    cost: {
      colony: {
        metal: 2_500_000_000_000_000,
        components: 100_000_000_000_000,
        superalloys: 500_000_000_000_000
      }
    },
    duration: 30 * 60 * 1000,
    description: '',
    repeatable: false,
    unlocked: false,
    attributes: {
      canUseSpaceStorage: true,
      showInResourcesRate: false
    }
  },
  birchWorld: {
    type: 'BirchWorldProject',
    name: '',
    category: 'infrastructure',
    cost: {},
    duration: 300000,
    description: '',
    repeatable: true,
    maxRepeatCount: Infinity,
    unlocked: false,
    attributes: {
      canUseSpaceStorage: true,
      showInResourcesRate: false,
      ignoreDurationModifiers: true
    }
  },
  spaceStorage : {
    type: 'SpaceStorageProject',
    name : '',
    category : 'mega',
    cost: {
      colony: {
        metal: 100_000_000_000,
      }
    },
    duration: 300000,
    description: '',
    repeatable: true,
    maxRepeatCount: Infinity,
    unlocked: false,
    kesslerDebrisSize: 'large',
    attributes: {
      spaceStorage: true,
      shipBaseDuration: 25_000,
      costPerShip: { colony: { metal : 100_000, energy: 25_000_000_000 } },
      transportPerShip: 1_000_000,
      canUseSpaceStorage: true,
      defaultExpansionRecipe: 'standard',
      expansionRecipes: {
        standard: {
          label: '',
          expansionSpeedMultiplier: 1,
          cost: {
            colony: {
              metal: 100_000_000_000
            }
          }
        },
        warp: {
          label: '',
          requiresProjectFlag: 'warpStorageUpgrade',
          expansionSpeedMultiplier: 10,
          cost: {
            colony: {
              metal: 10_000_000_000,
              components: 10_000_000_000,
              electronics: 10_000_000_000
            }
          }
        },
        deepWarp: {
          label: '',
          requiresProjectFlag: 'deepWarpStorageUpgrade',
          expansionSpeedMultiplier: 100,
          cost: {
            colony: {
              metal: 10_000_000_000,
              components: 10_000_000_000,
              electronics: 10_000_000_000,
              superalloys: 10_000_000_000,
              superconductors: 10_000_000_000
            }
          }
        }
      }
    }
  },
  particleAccelerator: {
    type: 'ParticleAcceleratorProject',
    name: '',
    category: 'mega',
    cost: {
      colony: {
        superalloys: 50,
        superconductors: 50
      }
    },
    duration: 600000,
    description: '',
    repeatable: true,
    maxRepeatCount: Infinity,
    unlocked: false,
    attributes: {
      minimumRadiusMeters: 1,
      defaultRadiusMeters: 6_371_000,
      defaultStepMeters: 1,
      canUseSpaceStorage: true
    }
  },
  megaHeatSink: {
    type: 'MegaHeatSinkProject',
    name: '',
    category: 'infrastructure',
    cost: {
      colony: {
        superalloys: 1_000_000_000,
        components: 10_000_000
      }
    },
    duration: 60000,
    description: '',
    repeatable: true,
    maxRepeatCount: Infinity,
    unlocked: false,
    attributes: {
      disableWhenHazard: ['kessler', 'pulsar', 'debrisDisk'],
      canUseSpaceStorage: true,
      megaHeatSink: true,
      workersPerCompletion: 1_000_000_000,
    }
  },
  spaceAntimatter: {
    type: 'SpaceAntimatterProject',
    name: '',
    category: 'mega',
    cost: {
      colony: {
        metal: 100_000,
        electronics: 1_000,
        superconductors: 500
      }
    },
    duration: 1,
    description: '',
    repeatable: true,
    maxRepeatCount: Infinity,
    unlocked: false,
    attributes: {
      canUseSpaceStorage: true,
      preserveProgressOnTravel: true
    }
  },
  overpopulationOneillCylinders: {
    type: 'OverpopulationOneillCylindersProject',
    name: '',
    category: 'mega',
    cost: {
      colony: {
        metal: 10_000_000_000_000,
        components: 1_000_000_000_000,
        electronics: 100_000_000_000
      }
    },
    duration: 1,
    description: '',
    repeatable: true,
    maxRepeatCount: Infinity,
    unlocked: false,
    attributes: {
      canUseSpaceStorage: true
    }
  },
  lifters: {
    type: 'LiftersProject',
    name: '',
    category: 'mega',
    cost: {
      colony: {
        superalloys: 1_000_000,
        electronics: 10_000_000,
        superconductors: 1_000_000_000,
        metal: 10_000_000_000,
        components: 500_000_000,
      }
    },
    duration: 300_000,
    description: '',
    repeatable: true,
    maxRepeatCount: Infinity,
    unlocked: false,
    attributes: {
      canUseSpaceStorage: true,
      lifterUnitRate: 500_000_000,
      lifterEnergyPerUnit: 5_000_000_000_000_000,
      spaceBuilding: true,
      spaceBuildingProductivity: true,
      lifterStripRecipe: {
        label: '',
        complexity: 10,
        displayOrder: 2
      },
      lifterStellarStripRecipe: {
        label: '',
        complexity: 100,
        displayOrder: 6,
        requiresProjectFlags: ['starLifting', 'stellarMassStripping']
      },
      lifterHarvestRecipes: {
        hydrogen: {
          label: '',
          storageKey: 'hydrogen',
          outputMultiplier: 1,
          complexity: 1,
          displayOrder: 1
        },
        methane: {
          label: '',
          storageKey: 'atmosphericMethane',
          outputMultiplier: 1,
          complexity: 100,
          displayOrder: 3,
          requiresProjectFlag: 'methaneAmmoniaLifting'
        },
        ammonia: {
          label: '',
          storageKey: 'atmosphericAmmonia',
          outputMultiplier: 1,
          complexity: 100,
          displayOrder: 4,
          requiresProjectFlag: 'methaneAmmoniaLifting'
        },
        starLifting: {
          label: '',
          storageKey: 'hydrogen',
          complexity: 100,
          displayOrder: 5,
          requiresProjectFlag: 'starLifting',
          outputs: {
            hydrogen: 1,
            oxygen: 0.01,
            graphite: 0.005,
            inertGas: 0.0015,
            silicon: 0.001,
            metal: 0.0008
          }
        }
      }
    }
  },
  bioworld: {
    type: 'BioworldProject',
    name: '',
    category: 'mega',
    cost: {},
    duration: 300000,
    description: '',
    repeatable: false,
    unlocked: false,
    attributes: {
      projectGroup: 'specializedWorlds',
      keepStartBarVisible: true,
      spaceBuilding: true,
      spaceBuildingProductivity: true
    }
  },
  foundryWorld: {
    type: 'FoundryWorldProject',
    name: '',
    category: 'mega',
    cost: {
      colony: {
        superalloys: 1e16,
        components: 1e15
      }
    },
    duration: 300000,
    description: '',
    repeatable: false,
    unlocked: false,
    attributes: {
      projectGroup: 'specializedWorlds',
      keepStartBarVisible: true
    }
  },
  manufacturingWorld: {
    type: 'ManufacturingWorldProject',
    name: '',
    category: 'mega',
    cost: {},
    duration: 300000,
    description: '',
    repeatable: false,
    unlocked: false,
    attributes: {
      projectGroup: 'specializedWorlds',
      keepStartBarVisible: true,
      spaceBuilding: true,
      spaceBuildingProductivity: true
    }
  },
  nanoworld: {
    type: 'NanoworldProject',
    name: '',
    category: 'mega',
    cost: {},
    duration: 300000,
    description: '',
    repeatable: false,
    unlocked: false,
    attributes: {
      projectGroup: 'specializedWorlds',
      keepStartBarVisible: true
    }
  },
  resortWorld: {
    type: 'ResortWorldProject',
    name: '',
    category: 'mega',
    cost: {},
    duration: 300000,
    description: '',
    repeatable: false,
    unlocked: false,
    attributes: {
      projectGroup: 'specializedWorlds',
      keepStartBarVisible: true
    }
  },
  disposeResources : {
    type: 'SpaceDisposalProject',
    name : '',
    category : "resources",
    cost: {},
    duration: 100000,
    description: '',
    repeatable: true,
    maxRepeatCount: Infinity,
    unlocked: false,
    kesslerDebrisSize: 'large',
    attributes: {
      spaceExport : true,
      continuousAsBuilding: true,
      costPerShip : {colony : {metal : 100000, energy : 10_000_000_000}},
      disposable : {
        colony: ['water', 'colonyHydrogen'],
        surface: [
          'liquidWater',
          'liquidHydrogen',
          'ice',
          'dryIce',
          'liquidCO2',
          'liquidMethane',
          'hydrocarbonIce',
          'liquidAmmonia',
          'ammoniaIce',
          'liquidOxygen',
          'oxygenIce',
          'liquidNitrogen',
          'nitrogenIce',
          'fineSand'
        ],
        atmospheric: [
          'atmosphericWater',
          'atmosphericAmmonia',
          'carbonDioxide',
          'oxygen',
          'inertGas',
          'greenhouseGas',
          'atmosphericMethane',
          'hydrogen',
          'sulfuricAcid',
          'calciteAerosol',
          'vanadiumAerosol'
        ]
      },
      massDriverShipEquivalency: 10,
      disposalAmount : 1000000
    }
  }
};



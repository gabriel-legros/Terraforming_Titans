const ZONES = ['tropical', 'temperate', 'polar'];
const DISK_ZONE_INDEX = {
  tropical: 0,
  temperate: 1,
  polar: 2
};

// Function to calculate the surface area of a spherical segment between two latitudes (in radians)
function sphericalSegmentArea(phi1, phi2) {
    return 2 * Math.PI * (Math.sin(phi2) - Math.sin(phi1));
  }
  
  // Function to calculate the area of a disk segment between two latitudes (in radians)
  function diskSegmentArea(phi1, phi2) {
    const y1 = Math.sin(phi1);
    const y2 = Math.sin(phi2);
  
    // Using numerical integration for the disk area
    function integrateDiskSegment(y1, y2, numSteps = terraformingParameters.gameplay.zones.diskIntegrationSteps) {
        const stepSize = (y2 - y1) / numSteps;
        let area = 0;
        for (let i = 0; i < numSteps; i++) {
            const y = y1 + i * stepSize;
            area += 2 * Math.sqrt(1 - Math.pow(y, 2)) * stepSize;
        }
        return area;
    }
  
    return integrateDiskSegment(y1, y2);
  }
    
  // Convert degrees to radians
  function degreesToRadians(degrees) {
      return degrees * Math.PI / 180;
  }
  
  // Latitudes in degrees for different regions
  const tropicalLatitude = terraformingParameters.gameplay.zones.tropicalBoundaryLatitudeDegrees;
  const polarLatitude = terraformingParameters.gameplay.zones.polarBoundaryLatitudeDegrees;
  
  // Convert latitudes to radians
  const phiTropic = degreesToRadians(tropicalLatitude);
  const phiPolar = degreesToRadians(polarLatitude);
  
  // Surface areas
  const tropicalSurfaceArea = sphericalSegmentArea(-phiTropic, phiTropic);
  const temperateSurfaceArea = 2 * sphericalSegmentArea(phiTropic, phiPolar);
  const polarSurfaceArea = 2 * sphericalSegmentArea(phiPolar, Math.PI / 2);

  const totalSurfaceArea = tropicalSurfaceArea + temperateSurfaceArea + polarSurfaceArea;
  const zoneSurfaceAreas = {
    tropical: tropicalSurfaceArea,
    temperate: temperateSurfaceArea,
    polar: polarSurfaceArea
  };
  
  // Disk areas
  const tropicalDiskArea = diskSegmentArea(-phiTropic, phiTropic);
  const temperateDiskArea = 2 * diskSegmentArea(phiTropic, phiPolar);
  const polarDiskArea = 2 * diskSegmentArea(phiPolar, Math.PI / 2);
  
  // Ratios
  const tropicalRatio = tropicalDiskArea / tropicalSurfaceArea;
  const temperateRatio = temperateDiskArea / temperateSurfaceArea;
  const polarRatio = polarDiskArea / polarSurfaceArea;

  function isRingWorld() {
    if (isEquilibrating) {
      return false;
    }
    return currentPlanetParameters?.classification?.type === 'ring';
  }

  function isAldersonDiskWorld() {
    if (isEquilibrating) {
      return false;
    }
    return currentPlanetParameters?.classification?.type === 'disk'
      || currentPlanetParameters?.specialAttributes?.zoneLayout === 'aldersonDisk';
  }

  function getZones(context) {
    const custom = currentPlanetParameters?.specialAttributes?.zoneKeys;
    if (isEquilibrating) {
      return ZONES;
    }
    return isRingWorld()
      ? ['tropical']
      : (Array.isArray(custom) && custom.length ? custom : ZONES);
  }

  function getZoneRatio(zone) {
    if (isRingWorld()) {
      const shadingStrength = projectManager?.projects?.ringworldTerraforming?.shadingStrength ?? 0.65;
      return 1 - shadingStrength;
    }
    switch (zone) {
      case 'tropical':
        return tropicalRatio;
      case 'temperate':
        return temperateRatio;
      case 'polar':
        return polarRatio;
      default:
        throw new Error(`Invalid zone: ${zone}`);
    }
  }

  function getDiskInnerRadiusAU() {
    return currentPlanetParameters?.specialAttributes?.diskInnerRadiusAU
      || currentPlanetParameters?.specialAttributes?.disk?.innerRadiusAU
      || 0;
  }

  function getDiskOuterRadiusAU() {
    return currentPlanetParameters?.specialAttributes?.diskRadiusAU
      || currentPlanetParameters?.specialAttributes?.disk?.radiusAU
      || currentPlanetParameters?.celestialParameters?.distanceFromSun
      || 1;
  }

  function getDiskZoneBoundsAU(zone) {
    const index = DISK_ZONE_INDEX[zone];
    if (index !== undefined) {
      const outerRadiusAU = Math.max(getDiskOuterRadiusAU(), 0.001);
      const innerRadiusAU = Math.min(Math.max(getDiskInnerRadiusAU(), 0), Math.max(outerRadiusAU - 0.001, 0));
      const widthAU = Math.max(outerRadiusAU - innerRadiusAU, 0.001);
      return {
        innerRadiusAU: innerRadiusAU + (widthAU * index / 3),
        outerRadiusAU: innerRadiusAU + (widthAU * (index + 1) / 3)
      };
    }
    throw new Error(`Invalid disk zone: ${zone}`);
  }

  function getDiskZoneRadiusRatio(zone) {
    const bounds = getDiskZoneBoundsAU(zone);
    const outerRadiusAU = Math.max(getDiskOuterRadiusAU(), 0.001);
    return ((bounds.innerRadiusAU + bounds.outerRadiusAU) / 2) / outerRadiusAU;
  }

  function getZonePercentage(zone) {
    if (zone === 'global') {
      return 1.0;
    }
    if (isAldersonDiskWorld()) {
      if (!ZONES.includes(zone)) {
        return 0;
      }
      const diskOuterRadiusAU = Math.max(getDiskOuterRadiusAU(), 0.001);
      const diskInnerRadiusAU = Math.min(Math.max(getDiskInnerRadiusAU(), 0), Math.max(diskOuterRadiusAU - 0.001, 0));
      const totalArea = Math.max((diskOuterRadiusAU * diskOuterRadiusAU) - (diskInnerRadiusAU * diskInnerRadiusAU), 0);
      if (totalArea <= 0) {
        return 0;
      }
      const bounds = getDiskZoneBoundsAU(zone);
      const zoneArea = Math.max((bounds.outerRadiusAU * bounds.outerRadiusAU) - (bounds.innerRadiusAU * bounds.innerRadiusAU), 0);
      return zoneArea / totalArea;
    }
    const area = zoneSurfaceAreas[zone];
    if (area === undefined) {
      console.warn(`Invalid zone requested for percentage: ${zone}. Returning 0.`);
      return 0;
    }
    const zones = getZones();
    const total = zones.reduce((sum, key) => sum + (zoneSurfaceAreas[key] || 0), 0);
    const normalizedTotal = total > 0 ? total : totalSurfaceArea;
    return zones.includes(zone) ? (area / normalizedTotal) : 0;
  }

const surfaceLiquidCoverageKeys = new Set(surfaceLiquidHeatCapacityConfigs.map(config => config.coverageKey));

function smallPoolCoverage(resourceRatio, parameters) {
  const { smallPoolOffset, smallPoolBreakpoint, linearSlope } = parameters;
  const q = Math.cbrt((resourceRatio + smallPoolOffset) / (smallPoolBreakpoint + smallPoolOffset));
  // At the breakpoint q = 1, so the multiplier is one and its derivative is zero.
  return linearSlope * resourceRatio * ((q + 1 / q) / 2);
}

function estimateCoverage(amount, zoneArea, scale = terraformingParameters.gameplay.coverage.defaultScale, resourceKey) {
  const resourceRatio = (scale * amount) / zoneArea;

  const coverageParameters = terraformingParameters.gameplay.coverage;
  const R0 = coverageParameters.curveBreakpoint;
  const LINEAR_SLOPE = coverageParameters.linearSlope;
  const LOG_A        = LINEAR_SLOPE * R0; // ≈ 0.146328864
  const LOG_B = coverageParameters.logarithmicIntercept;

  let coverage;
  if (resourceRatio <= 0) {
    coverage = 0;
  } else if (resourceRatio < coverageParameters.smallPoolBreakpoint && surfaceLiquidCoverageKeys.has(resourceKey)) {
    coverage = smallPoolCoverage(resourceRatio, coverageParameters);
  } else if (resourceRatio <= R0) {
    // Linear segment
    coverage = LINEAR_SLOPE * resourceRatio;
  } else if (resourceRatio < 1) {
    // Log segment
    coverage = LOG_A * Math.log(resourceRatio) + LOG_B;
  } else {
    coverage = 1;
  }

  return Math.max(0, Math.min(coverage, 1));
}

function estimateAmountForCoverage(coverage, zoneArea, scale = terraformingParameters.gameplay.coverage.defaultScale, resourceKey) {
  const clampedCoverage = Math.max(0, Math.min(coverage, 1));
  const coverageParameters = terraformingParameters.gameplay.coverage;
  const R0 = coverageParameters.curveBreakpoint;
  const LINEAR_SLOPE = coverageParameters.linearSlope;
  const LOG_A        = LINEAR_SLOPE * R0;
  const LOG_B = coverageParameters.logarithmicIntercept;
  const linearMax = LINEAR_SLOPE * R0;

  let resourceRatio;
  if (clampedCoverage <= 0) {
    resourceRatio = 0;
  } else if (clampedCoverage < LINEAR_SLOPE * coverageParameters.smallPoolBreakpoint && surfaceLiquidCoverageKeys.has(resourceKey)) {
    // Pool coverage is monotone and at least linear, so the linear inverse bounds the search.
    let low = 0;
    let high = clampedCoverage / LINEAR_SLOPE;
    for (let i = 0; i < 64; i++) {
      const mid = (low + high) / 2;
      if (mid === low || mid === high) break;
      if (smallPoolCoverage(mid, coverageParameters) < clampedCoverage) low = mid;
      else high = mid;
    }
    resourceRatio = (low + high) / 2;
  } else if (clampedCoverage <= linearMax) {
    resourceRatio = clampedCoverage / LINEAR_SLOPE;
  } else if (clampedCoverage < 1) {
    resourceRatio = Math.exp((clampedCoverage - LOG_B) / LOG_A);
  } else {
    resourceRatio = 1;
  }

  return (resourceRatio * zoneArea) / scale;
}


if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    ZONES,
    isRingWorld,
    isAldersonDiskWorld,
    getDiskZoneBoundsAU,
    getDiskZoneRadiusRatio,
    getZones,
    getZoneRatio,
    getZonePercentage,
    estimateCoverage,
    estimateAmountForCoverage,
  };
} else {
  window.ZONES             = ZONES;
  window.isRingWorld       = isRingWorld;
  window.isAldersonDiskWorld = isAldersonDiskWorld;
  window.getDiskZoneBoundsAU = getDiskZoneBoundsAU;
  window.getDiskZoneRadiusRatio = getDiskZoneRadiusRatio;
  window.getZones          = getZones;
  window.getZoneRatio      = getZoneRatio;
  window.getZonePercentage = getZonePercentage;
  window.estimateCoverage  = estimateCoverage;
}

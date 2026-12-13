import {
  CANDIDATE_STATIONS,
  DEMAND_POINTS,
  PRIORITY_PROFILES,
  ZONES,
} from '../data/urbanEvData.js';
import { formatCurrencyCompact } from './formatters.js';

const EARTH_RADIUS_KM = 6371;
// Calibrated to Chennai's ~24 km x 18 km urban grid so unserved demand penalties stay proportional
const UNSERVED_PENALTY_KM = 15.0;

/**
 * Computes great-circle distance in kilometers between two lat/lng pairs using the Haversine formula.
 */
export function haversineDistanceKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

/**
 * Builds a lookup matrix of Haversine distances [demandIndex][candidateIndex].
 */
export function buildDistanceMatrix(demandPoints, candidates) {
  return demandPoints.map((d) =>
    candidates.map((c) => haversineDistanceKm(d.lat, d.lng, c.lat, c.lng))
  );
}

/**
 * Evaluates spatial coverage, demand-weighted average distance, cost, and zone breakdowns
 * for a given array of selected candidate station IDs.
 */
export function evaluatePlacement(
  selectedIds,
  {
    demandPoints = DEMAND_POINTS,
    candidates = CANDIDATE_STATIONS,
    maxDistanceKm = 4.0,
    distanceMatrix = null,
  } = {}
) {
  const matrix = distanceMatrix || buildDistanceMatrix(demandPoints, candidates);
  const candidateIdxById = new Map(candidates.map((c, idx) => [c.id, idx]));
  const selectedIndices = selectedIds
    .map((id) => candidateIdxById.get(id))
    .filter((idx) => idx !== undefined);

  const selectedStations = selectedIndices.map((idx) => candidates[idx]);
  const totalCost = selectedStations.reduce((sum, s) => sum + s.cost, 0);
  const totalChargers = selectedStations.reduce((sum, s) => sum + s.chargers, 0);
  const totalCapacityKw = selectedStations.reduce((sum, s) => sum + s.capacityKw, 0);
  const totalDemandKwh = demandPoints.reduce((sum, d) => sum + d.demandKwh, 0);

  let coveredDemandKwh = 0;
  let coveredCount = 0;
  let weightedDistanceSum = 0;

  const distanceBands = [
    { band: '< 1.5 km', min: 0, max: 1.5, demandKwh: 0, count: 0 },
    { band: '1.5–3.0 km', min: 1.5, max: 3.0, demandKwh: 0, count: 0 },
    { band: '3.0–5.0 km', min: 3.0, max: 5.0, demandKwh: 0, count: 0 },
    { band: '> 5.0 km', min: 5.0, max: Infinity, demandKwh: 0, count: 0 },
  ];

  const zoneAccumulator = Object.fromEntries(
    ZONES.map((z) => [
      z.id,
      {
        zoneId: z.id,
        zoneLabel: z.label,
        totalDemandKwh: 0,
        coveredDemandKwh: 0,
        uncoveredDemandKwh: 0,
        pointCount: 0,
      },
    ])
  );

  const assignments = demandPoints.map((d, dIdx) => {
    const zoneStat = zoneAccumulator[d.zone];
    if (zoneStat) {
      zoneStat.totalDemandKwh += d.demandKwh;
      zoneStat.pointCount += 1;
    }

    if (selectedIndices.length === 0) {
      if (zoneStat) {
        zoneStat.uncoveredDemandKwh += d.demandKwh;
      }
      distanceBands[3].demandKwh += d.demandKwh;
      distanceBands[3].count += 1;
      return {
        demandId: d.id,
        nearestStationId: null,
        nearestStationName: null,
        distanceKm: null,
        covered: false,
      };
    }

    let bestDist = Infinity;
    let bestCandidateIdx = -1;
    for (const cIdx of selectedIndices) {
      const dist = matrix[dIdx][cIdx];
      if (dist < bestDist) {
        bestDist = dist;
        bestCandidateIdx = cIdx;
      }
    }

    const covered = bestDist <= maxDistanceKm;
    if (covered) {
      coveredDemandKwh += d.demandKwh;
      coveredCount += 1;
      if (zoneStat) zoneStat.coveredDemandKwh += d.demandKwh;
    } else if (zoneStat) {
      zoneStat.uncoveredDemandKwh += d.demandKwh;
    }

    weightedDistanceSum += d.demandKwh * bestDist;

    const band = distanceBands.find((b) => bestDist >= b.min && bestDist < b.max) || distanceBands[3];
    band.demandKwh += d.demandKwh;
    band.count += 1;

    return {
      demandId: d.id,
      nearestStationId: candidates[bestCandidateIdx].id,
      nearestStationName: candidates[bestCandidateIdx].name,
      distanceKm: Number(bestDist.toFixed(2)),
      covered,
    };
  });

  const coveragePct = totalDemandKwh > 0 ? (coveredDemandKwh / totalDemandKwh) * 100 : 0;
  const avgDistanceKm =
    selectedIndices.length > 0 && totalDemandKwh > 0
      ? weightedDistanceSum / totalDemandKwh
      : null;

  const zoneBreakdown = Object.values(zoneAccumulator).map((z) => ({
    ...z,
    coveragePct:
      z.totalDemandKwh > 0 ? Number(((z.coveredDemandKwh / z.totalDemandKwh) * 100).toFixed(1)) : 0,
  }));

  return {
    selectedIds: [...selectedIds],
    selectedCount: selectedStations.length,
    totalCost,
    totalChargers,
    totalCapacityKw,
    totalDemandKwh,
    coveredDemandKwh,
    uncoveredDemandKwh: totalDemandKwh - coveredDemandKwh,
    coveredPointsCount: coveredCount,
    totalPointsCount: demandPoints.length,
    coveragePct: Number(coveragePct.toFixed(1)),
    avgDistanceKm: avgDistanceKm !== null ? Number(avgDistanceKm.toFixed(2)) : null,
    assignments,
    distanceBands,
    zoneBreakdown,
  };
}

/**
 * Generates an illustrative Initial Baseline placement ("Legacy / Ad-hoc Rollout")
 * under the exact same station count and budget constraints.
 */
export function computeInitialBaseline({
  stationCount,
  budget,
  maxDistanceKm,
  demandPoints = DEMAND_POINTS,
  candidates = CANDIDATE_STATIONS,
  distanceMatrix = null,
}) {
  const ordered = [...candidates].sort((a, b) => a.legacyRank - b.legacyRank);
  const selectedIds = [];
  let remainingBudget = budget;

  for (const candidate of ordered) {
    if (selectedIds.length >= stationCount) break;
    if (candidate.cost <= remainingBudget) {
      selectedIds.push(candidate.id);
      remainingBudget -= candidate.cost;
    }
  }

  return evaluatePlacement(selectedIds, {
    demandPoints,
    candidates,
    maxDistanceKm,
    distanceMatrix,
  });
}

function selectNextBestCandidate({
  candidates,
  selectedSet,
  remainingBudget,
  demandPoints,
  matrix,
  currentNearestDist,
  currentlyCovered,
  validRadius,
  totalDemandKwh,
  meanCost,
  profile,
}) {
  const feasible = candidates
    .map((c, idx) => ({ candidate: c, idx }))
    .filter(({ candidate }) => !selectedSet.has(candidate.id) && candidate.cost <= remainingBudget);

  if (feasible.length === 0) return null;

  let bestChoice = null;

  for (const { candidate, idx } of feasible) {
    let incrementalDemandKwh = 0;
    let weightedDistReduction = 0;

    for (let dIdx = 0; dIdx < demandPoints.length; dIdx++) {
      const d = demandPoints[dIdx];
      const dist = matrix[dIdx][idx];

      if (!currentlyCovered[dIdx] && dist <= validRadius) {
        incrementalDemandKwh += d.demandKwh;
      }

      if (dist < currentNearestDist[dIdx]) {
        weightedDistReduction += d.demandKwh * (currentNearestDist[dIdx] - dist);
      }
    }

    const dCovNorm = totalDemandKwh > 0 ? incrementalDemandKwh / totalDemandKwh : 0;
    const dDistNorm =
      totalDemandKwh > 0
        ? weightedDistReduction / (totalDemandKwh * UNSERVED_PENALTY_KM)
        : 0;

    const rawGain =
      profile.alpha * dCovNorm +
      profile.beta * dDistNorm +
      profile.delta * candidate.accessibility;

    const costRatio = candidate.cost / meanCost;
    const costFactor = Math.pow(costRatio, profile.costExponent);
    const score = rawGain / Math.max(0.1, costFactor);

    if (
      !bestChoice ||
      score > bestChoice.score ||
      (Math.abs(score - bestChoice.score) < 1e-9 && candidate.cost < bestChoice.candidate.cost)
    ) {
      bestChoice = {
        candidate,
        idx,
        score,
        incrementalDemandKwh,
        dCovNorm,
        dDistNorm,
      };
    }
  }

  return bestChoice;
}

function applyCandidateSelection({
  bestIdx,
  demandPoints,
  matrix,
  currentNearestDist,
  currentlyCovered,
  validRadius,
}) {
  for (let dIdx = 0; dIdx < demandPoints.length; dIdx++) {
    const dist = matrix[dIdx][bestIdx];
    if (dist < currentNearestDist[dIdx]) {
      currentNearestDist[dIdx] = dist;
    }
    if (dist <= validRadius) {
      currentlyCovered[dIdx] = true;
    }
  }
}

/**
 * Transparent Greedy Spatial-Demand Heuristic for EV charging station placement.
 * Measures exact solver execution time via performance.now().
 */
export function runGreedyOptimization({
  stationCount,
  budget,
  maxDistanceKm,
  priorityProfile = 'balanced',
  demandPoints = DEMAND_POINTS,
  candidates = CANDIDATE_STATIONS,
}) {
  const startTime =
    typeof performance !== 'undefined' ? performance.now() : Date.now();

  const profile = PRIORITY_PROFILES[priorityProfile] || PRIORITY_PROFILES.balanced;
  const matrix = buildDistanceMatrix(demandPoints, candidates);

  const totalDemandKwh = demandPoints.reduce((sum, d) => sum + d.demandKwh, 0);
  const meanCost =
    candidates.reduce((sum, c) => sum + c.cost, 0) / Math.max(1, candidates.length);
  const minCandidateCost = Math.min(...candidates.map((c) => c.cost));

  const validStationCount = Math.max(0, Math.min(candidates.length, Math.floor(stationCount)));
  const validBudget = Math.max(0, Number(budget) || 0);
  const validRadius = Math.max(0.5, Number(maxDistanceKm) || 4.0);

  const selectedIds = [];
  const selectedSet = new Set();
  const trace = [];

  const currentNearestDist = new Array(demandPoints.length).fill(UNSERVED_PENALTY_KM);
  const currentlyCovered = new Array(demandPoints.length).fill(false);

  let remainingBudget = validBudget;
  let cumulativeCost = 0;

  for (let step = 1; step <= validStationCount; step++) {
    const bestChoice = selectNextBestCandidate({
      candidates,
      selectedSet,
      remainingBudget,
      demandPoints,
      matrix,
      currentNearestDist,
      currentlyCovered,
      validRadius,
      totalDemandKwh,
      meanCost,
      profile,
    });

    if (!bestChoice) break;

    selectedIds.push(bestChoice.candidate.id);
    selectedSet.add(bestChoice.candidate.id);
    remainingBudget -= bestChoice.candidate.cost;
    cumulativeCost += bestChoice.candidate.cost;

    applyCandidateSelection({
      bestIdx: bestChoice.idx,
      demandPoints,
      matrix,
      currentNearestDist,
      currentlyCovered,
      validRadius,
    });

    const stepEval = evaluatePlacement(selectedIds, {
      demandPoints,
      candidates,
      maxDistanceKm: validRadius,
      distanceMatrix: matrix,
    });

    trace.push({
      step,
      stationId: bestChoice.candidate.id,
      stationName: bestChoice.candidate.name,
      zone: bestChoice.candidate.zone,
      stationCost: bestChoice.candidate.cost,
      cumulativeCost,
      incrementalDemandKwh: bestChoice.incrementalDemandKwh,
      marginalCoveragePct: Number((bestChoice.dCovNorm * 100).toFixed(1)),
      cumulativeCoveragePct: stepEval.coveragePct,
      avgDistanceKm: stepEval.avgDistanceKm,
      compositeScore: Number((bestChoice.score * 100).toFixed(2)),
    });
  }

  const optimized = evaluatePlacement(selectedIds, {
    demandPoints,
    candidates,
    maxDistanceKm: validRadius,
    distanceMatrix: matrix,
  });

  const endTime =
    typeof performance !== 'undefined' ? performance.now() : Date.now();
  const executionTimeMs = Math.max(0.05, Number((endTime - startTime).toFixed(2)));

  const baseline = computeInitialBaseline({
    stationCount: validStationCount,
    budget: validBudget,
    maxDistanceKm: validRadius,
    demandPoints,
    candidates,
    distanceMatrix: matrix,
  });

  const diminishingCurve = computeDiminishingReturnsCurve({
    budget: validBudget,
    maxDistanceKm: validRadius,
    priorityProfile,
    demandPoints,
    candidates,
    matrix,
  });

  let status = 'optimal_greedy';
  let notice = null;

  if (validStationCount === 0) {
    status = 'zero_requested';
    notice = 'Requested station count is 0. Increase target stations to evaluate placement.';
  } else if (validBudget < minCandidateCost) {
    status = 'budget_insufficient';
    notice = `Budget (${formatCurrencyCompact(
      validBudget
    )}) is below the lowest candidate installation cost (${formatCurrencyCompact(
      minCandidateCost
    )}).`;
  } else if (selectedIds.length < validStationCount) {
    status = 'budget_capped';
    notice = `Budget ceiling reached: placed ${selectedIds.length} of ${validStationCount} requested stations (${formatCurrencyCompact(
      cumulativeCost
    )} of ${formatCurrencyCompact(validBudget)} allocated).`;
  }

  return {
    config: {
      stationCount: validStationCount,
      budget: validBudget,
      maxDistanceKm: validRadius,
      priorityProfile: profile.id,
    },
    profile,
    status,
    notice,
    executionTimeMs,
    minCandidateCost,
    totalCandidates: candidates.length,
    remainingBudget,
    optimized,
    baseline,
    trace,
    diminishingCurve,
    deltas: {
      coveragePctDelta: Number((optimized.coveragePct - baseline.coveragePct).toFixed(1)),
      costDelta: optimized.totalCost - baseline.totalCost,
      avgDistanceDelta:
        optimized.avgDistanceKm !== null && baseline.avgDistanceKm !== null
          ? Number((optimized.avgDistanceKm - baseline.avgDistanceKm).toFixed(2))
          : null,
      demandServedDelta: optimized.coveredDemandKwh - baseline.coveredDemandKwh,
    },
  };
}

function computeDiminishingReturnsCurve({
  budget,
  maxDistanceKm,
  priorityProfile,
  demandPoints,
  candidates,
  matrix,
}) {
  const profile = PRIORITY_PROFILES[priorityProfile] || PRIORITY_PROFILES.balanced;
  const totalDemandKwh = demandPoints.reduce((sum, d) => sum + d.demandKwh, 0);
  const meanCost =
    candidates.reduce((sum, c) => sum + c.cost, 0) / Math.max(1, candidates.length);

  const selectedIds = [];
  const selectedSet = new Set();
  const currentNearestDist = new Array(demandPoints.length).fill(UNSERVED_PENALTY_KM);
  const currentlyCovered = new Array(demandPoints.length).fill(false);

  const points = [];
  let cumulativeCost = 0;

  for (let step = 1; step <= Math.min(10, candidates.length); step++) {
    const bestChoice = selectNextBestCandidate({
      candidates,
      selectedSet,
      remainingBudget: Infinity,
      demandPoints,
      matrix,
      currentNearestDist,
      currentlyCovered,
      validRadius: maxDistanceKm,
      totalDemandKwh,
      meanCost,
      profile,
    });

    if (!bestChoice) break;

    selectedIds.push(bestChoice.candidate.id);
    selectedSet.add(bestChoice.candidate.id);
    cumulativeCost += bestChoice.candidate.cost;

    applyCandidateSelection({
      bestIdx: bestChoice.idx,
      demandPoints,
      matrix,
      currentNearestDist,
      currentlyCovered,
      validRadius: maxDistanceKm,
    });

    const evalStep = evaluatePlacement(selectedIds, {
      demandPoints,
      candidates,
      maxDistanceKm,
      distanceMatrix: matrix,
    });

    points.push({
      stations: step,
      coveragePct: evalStep.coveragePct,
      cumulativeCostLakhs: Number((cumulativeCost / 100000).toFixed(1)),
      cumulativeCostInr: cumulativeCost,
      avgDistanceKm: evalStep.avgDistanceKm,
      withinBudget: cumulativeCost <= budget,
    });
  }

  return points;
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { runGreedyOptimization, haversineDistanceKm } from '../src/utils/optimizer.js';
import { DEFAULT_CONFIG } from '../src/data/urbanEvData.js';
import { formatCurrency } from '../src/utils/formatters.js';

test('haversineDistanceKm computes realistic Chennai corridor distances', () => {
  // T. Nagar Panagal Park (13.0418, 80.2341) to Anna Nagar Roundtana (13.0850, 80.2101)
  const d = haversineDistanceKm(13.0418, 80.2341, 13.0850, 80.2101);
  assert.ok(d > 5.0 && d < 6.0, `Expected ~5.46 km across Chennai, got ${d}`);
});

test('formatCurrency uses Indian Rupee symbol and Indian numbering system', () => {
  assert.equal(formatCurrency(1250000), '₹12,50,000');
  assert.equal(formatCurrency(14500000), '₹1,45,00,000');
});

test('greedy optimization outperforms Chennai legacy baseline on default config', () => {
  const result = runGreedyOptimization(DEFAULT_CONFIG);
  assert.equal(result.optimized.selectedCount, DEFAULT_CONFIG.stationCount);
  assert.ok(result.optimized.totalCost <= DEFAULT_CONFIG.budget);
  assert.ok(result.executionTimeMs > 0);
  assert.ok(
    result.optimized.coveragePct > result.baseline.coveragePct,
    `Expected optimized (${result.optimized.coveragePct}%) > baseline (${result.baseline.coveragePct}%)`
  );
  assert.ok(
    result.optimized.avgDistanceKm < result.baseline.avgDistanceKm,
    `Expected optimized distance (${result.optimized.avgDistanceKm} km) < baseline (${result.baseline.avgDistanceKm} km)`
  );
  assert.equal(result.trace.length, DEFAULT_CONFIG.stationCount);
});

test('handles insufficient INR budget gracefully without crashing', () => {
  const result = runGreedyOptimization({
    stationCount: 5,
    budget: 500000,
    maxDistanceKm: 4.0,
  });
  assert.equal(result.status, 'budget_insufficient');
  assert.equal(result.optimized.selectedCount, 0);
  assert.equal(result.optimized.coveragePct, 0);
  assert.equal(result.optimized.avgDistanceKm, null);
});

test('handles partial INR budget cap cleanly', () => {
  const result = runGreedyOptimization({
    stationCount: 8,
    budget: 6500000,
    maxDistanceKm: 4.0,
  });
  assert.equal(result.status, 'budget_capped');
  assert.ok(result.optimized.selectedCount > 0 && result.optimized.selectedCount < 8);
  assert.ok(result.optimized.totalCost <= 6500000);
});

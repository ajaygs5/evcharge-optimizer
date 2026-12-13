import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, ListOrdered, Layers3 } from 'lucide-react';
import { CANDIDATE_STATIONS, ZONE_MAP } from '../data/urbanEvData.js';
import { formatCurrency, formatNumber } from '../utils/formatters.js';

export default function PlacementDetails({ result, focusedStationId, onSelectStation }) {
  const [subTab, setSubTab] = useState('trace');

  const { optimized, baseline, deltas, trace } = result;
  const optimizedSet = new Set(optimized.selectedIds);
  const baselineSet = new Set(baseline.selectedIds);

  const comparisonRows = [
    {
      metric: 'Stations Deployed',
      initial: `${baseline.selectedCount}`,
      optimized: `${optimized.selectedCount}`,
      delta: `${optimized.selectedCount - baseline.selectedCount >= 0 ? '+' : ''}${
        optimized.selectedCount - baseline.selectedCount
      }`,
      positiveIsGood: true,
      rawDelta: optimized.selectedCount - baseline.selectedCount,
    },
    {
      metric: 'Demand Coverage',
      initial: `${baseline.coveragePct}%`,
      optimized: `${optimized.coveragePct}%`,
      delta: `${deltas.coveragePctDelta >= 0 ? '+' : ''}${deltas.coveragePctDelta}%`,
      positiveIsGood: true,
      rawDelta: deltas.coveragePctDelta,
    },
    {
      metric: 'Daily Energy Served',
      initial: `${formatNumber(baseline.coveredDemandKwh)} kWh`,
      optimized: `${formatNumber(optimized.coveredDemandKwh)} kWh`,
      delta: `${deltas.demandServedDelta >= 0 ? '+' : ''}${formatNumber(
        deltas.demandServedDelta
      )} kWh`,
      positiveIsGood: true,
      rawDelta: deltas.demandServedDelta,
    },
    {
      metric: 'Avg Nearest Distance',
      initial: baseline.avgDistanceKm !== null ? `${baseline.avgDistanceKm} km` : '—',
      optimized: optimized.avgDistanceKm !== null ? `${optimized.avgDistanceKm} km` : '—',
      delta:
        deltas.avgDistanceDelta !== null
          ? `${deltas.avgDistanceDelta > 0 ? '+' : ''}${deltas.avgDistanceDelta} km`
          : '—',
      positiveIsGood: false,
      rawDelta: deltas.avgDistanceDelta,
    },
    {
      metric: 'Est. Investment (INR)',
      initial: formatCurrency(baseline.totalCost),
      optimized: formatCurrency(optimized.totalCost),
      delta:
        deltas.costDelta === 0
          ? '₹0'
          : `${deltas.costDelta > 0 ? '+' : '-'}${formatCurrency(Math.abs(deltas.costDelta))}`,
      neutral: true,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
      {/* Initial vs Optimized Side-by-Side Comparison */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.05 }}
        className="xl:col-span-5 rounded-2xl border border-[#101C35]/8 bg-white/88 p-5 shadow-[0_2px_12px_-4px_rgba(16,28,53,0.06)] backdrop-blur-md transition-colors duration-300 dark:border-white/10 dark:bg-[#101C35]/86"
      >
        <div className="flex items-center justify-between gap-2 border-b border-[#101C35]/8 pb-3 dark:border-white/10">
          <div>
            <h3 className="font-display text-[15px] font-semibold tracking-tight text-[#101C35] dark:text-white">
              Initial vs. Optimized Placement
            </h3>
            <p className="text-[11.5px] text-slate-500 dark:text-[#8fa3c8]">
              Apples-to-apples comparison under identical (k, ₹ Budget, Rₘₐₓ)
            </p>
          </div>
          <span className="rounded-lg bg-[#16B8A6]/12 px-2.5 py-1 text-[11px] font-semibold text-[#0d8b7d] dark:text-[#16B8A6]">
            Greedy Gain
          </span>
        </div>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#101C35]/8 text-[11px] font-medium text-slate-500 dark:border-white/10 dark:text-[#8fa3c8]">
                <th className="py-2 pr-2">Metric</th>
                <th className="py-2 px-2 text-right">Initial</th>
                <th className="py-2 px-2 text-right">Optimized</th>
                <th className="py-2 pl-2 text-right">Delta</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#101C35]/6 dark:divide-white/8">
              {comparisonRows.map((row) => {
                let deltaColor = 'text-slate-600 dark:text-[#a8b8d6]';
                if (!row.neutral && row.rawDelta !== null && row.rawDelta !== 0) {
                  const isGood = row.positiveIsGood ? row.rawDelta > 0 : row.rawDelta < 0;
                  deltaColor = isGood
                    ? 'text-[#0d8b7d] dark:text-[#16B8A6] font-semibold'
                    : 'text-rose-600 dark:text-rose-400 font-semibold';
                }

                return (
                  <tr key={row.metric}>
                    <td className="py-2.5 pr-2 font-medium text-[#101C35] dark:text-slate-200">
                      {row.metric}
                    </td>
                    <td className="font-mono-tabular py-2.5 px-2 text-right text-slate-500 dark:text-[#8fa3c8]">
                      {row.initial}
                    </td>
                    <td className="font-mono-tabular py-2.5 px-2 text-right font-semibold text-[#101C35] dark:text-white">
                      {row.optimized}
                    </td>
                    <td className={`font-mono-tabular py-2.5 pl-2 text-right ${deltaColor}`}>
                      {row.delta}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-4 rounded-xl bg-[#101C35]/4 p-3 text-[11.5px] leading-relaxed text-slate-600 dark:bg-white/6 dark:text-[#a8b8d6]">
          <strong className="font-semibold text-[#101C35] dark:text-white">
            Why Initial Baseline lags:
          </strong>{' '}
          Legacy ad-hoc planning clusters stations in central T. Nagar &amp; Anna Salai (
          <span className="font-mono-tabular">{baseline.selectedIds.join(', ') || 'None'}</span>
          ), causing spatial overlap while leaving OMR, Anna Nagar, Porur, and Tambaram underserved.
          The Greedy Heuristic deploys{' '}
          <span className="font-mono-tabular font-semibold text-[#0d8b7d] dark:text-[#16B8A6]">
            {optimized.selectedIds.join(', ') || 'None'}
          </span>{' '}
          for balanced metro coverage.
        </div>
      </motion.section>

      {/* Greedy Selection Trace & Full Candidate Explorer */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.1 }}
        className="xl:col-span-7 rounded-2xl border border-[#101C35]/8 bg-white/88 p-5 shadow-[0_2px_12px_-4px_rgba(16,28,53,0.06)] backdrop-blur-md transition-colors duration-300 dark:border-white/10 dark:bg-[#101C35]/86"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#101C35]/8 pb-3 dark:border-white/10">
          <div className="flex items-center gap-2">
            {subTab === 'trace' ? (
              <ListOrdered className="h-4 w-4 text-[#1677FF]" />
            ) : (
              <Layers3 className="h-4 w-4 text-[#1677FF]" />
            )}
            <h3 className="font-display text-[15px] font-semibold tracking-tight text-[#101C35] dark:text-white">
              {subTab === 'trace'
                ? 'Recommended Locations · Greedy Selection Trace'
                : 'All 16 Chennai Candidate Parcels (Illustrative)'}
            </h3>
          </div>

          <div className="flex rounded-xl bg-[#101C35]/6 p-1 dark:bg-white/7">
            <button
              type="button"
              onClick={() => setSubTab('trace')}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                subTab === 'trace'
                  ? 'bg-white text-[#101C35] shadow-2xs dark:bg-[#1677FF] dark:text-white'
                  : 'text-slate-600 dark:text-[#a8b8d6]'
              }`}
            >
              Recommended ({trace.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('candidates')}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                subTab === 'candidates'
                  ? 'bg-white text-[#101C35] shadow-2xs dark:bg-[#1677FF] dark:text-white'
                  : 'text-slate-600 dark:text-[#a8b8d6]'
              }`}
            >
              All Sites ({CANDIDATE_STATIONS.length})
            </button>
          </div>
        </div>

        {subTab === 'trace' ? (
          trace.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <p className="text-sm font-semibold text-[#101C35] dark:text-slate-100">
                No greedy recommendations available
              </p>
              <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-[#8fa3c8]">
                Ensure at least 1 station is requested and budget is at least{' '}
                {formatCurrency(result.minCandidateCost)}.
              </p>
            </div>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#101C35]/8 text-[11px] font-medium text-slate-500 dark:border-white/10 dark:text-[#8fa3c8]">
                    <th className="py-2 pr-2">Step</th>
                    <th className="py-2 px-2">Recommended Chennai Site</th>
                    <th className="py-2 px-2 text-right">+Cov</th>
                    <th className="py-2 px-2 text-right">Total Cov</th>
                    <th className="py-2 px-2 text-right">Avg Dist</th>
                    <th className="py-2 px-2 text-right">Est. CapEx</th>
                    <th className="py-2 pl-2 text-right">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#101C35]/6 dark:divide-white/8">
                  {trace.map((item) => {
                    const isFocused = focusedStationId === item.stationId;
                    return (
                      <tr
                        key={item.stationId}
                        onClick={() => onSelectStation(item.stationId)}
                        className={`cursor-pointer transition ${
                          isFocused
                            ? 'bg-[#16B8A6]/12 dark:bg-[#16B8A6]/18'
                            : 'hover:bg-[#1677FF]/5 dark:hover:bg-white/5'
                        }`}
                      >
                        <td className="font-mono-tabular py-2.5 pr-2 font-semibold text-[#1677FF] dark:text-[#16B8A6]">
                          #{item.step}
                        </td>
                        <td className="py-2.5 px-2">
                          <div className="flex items-center gap-1.5 font-semibold text-[#101C35] dark:text-white">
                            <span className="font-mono-tabular rounded bg-[#16B8A6]/14 px-1.5 py-0.5 text-[10.5px] text-[#0d8b7d] dark:text-[#16B8A6]">
                              {item.stationId}
                            </span>
                            <span>{item.stationName}</span>
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-[#8fa3c8]">
                            {ZONE_MAP[item.zone]?.label}
                          </div>
                        </td>
                        <td className="font-mono-tabular py-2.5 px-2 text-right font-semibold text-[#0d8b7d] dark:text-[#16B8A6]">
                          +{item.marginalCoveragePct}%
                        </td>
                        <td className="font-mono-tabular py-2.5 px-2 text-right font-semibold text-[#101C35] dark:text-white">
                          {item.cumulativeCoveragePct}%
                        </td>
                        <td className="font-mono-tabular py-2.5 px-2 text-right text-slate-600 dark:text-[#cbd5e1]">
                          {item.avgDistanceKm} km
                        </td>
                        <td className="font-mono-tabular py-2.5 px-2 text-right text-slate-700 dark:text-[#cbd5e1]">
                          {formatCurrency(item.stationCost)}
                        </td>
                        <td className="font-mono-tabular py-2.5 pl-2 text-right text-slate-500 dark:text-[#8fa3c8]">
                          {item.compositeScore}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p className="mt-2.5 text-[11px] text-slate-500 dark:text-[#8fa3c8]">
                Click any site to pan the Chennai map and inspect demand served. Cost values are
                illustrative INR estimates.
              </p>
            </div>
          )
        ) : (
          <div className="mt-3 max-h-[320px] overflow-auto">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-white dark:bg-[#101C35]">
                <tr className="border-b border-[#101C35]/8 text-[11px] font-medium text-slate-500 dark:border-white/10 dark:text-[#8fa3c8]">
                  <th className="py-2 pr-2">Site</th>
                  <th className="py-2 px-2">Corridor</th>
                  <th className="py-2 px-2 text-right">Est. CapEx</th>
                  <th className="py-2 px-2 text-right">Power</th>
                  <th className="py-2 px-2 text-right">Access</th>
                  <th className="py-2 pl-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#101C35]/6 dark:divide-white/8">
                {CANDIDATE_STATIONS.map((c) => {
                  const inOpt = optimizedSet.has(c.id);
                  const inBase = baselineSet.has(c.id);
                  return (
                    <tr
                      key={c.id}
                      onClick={() => onSelectStation(c.id)}
                      className={`cursor-pointer transition ${
                        focusedStationId === c.id
                          ? 'bg-[#16B8A6]/12'
                          : 'hover:bg-[#1677FF]/5 dark:hover:bg-white/5'
                      }`}
                    >
                      <td className="py-2 pr-2 font-medium text-[#101C35] dark:text-white">
                        <span className="font-mono-tabular mr-1.5 text-[11px] text-slate-500 dark:text-[#8fa3c8]">
                          {c.id}
                        </span>
                        {c.name}
                      </td>
                      <td className="py-2 px-2 text-slate-500 dark:text-[#8fa3c8]">
                        {ZONE_MAP[c.zone]?.label}
                      </td>
                      <td className="font-mono-tabular py-2 px-2 text-right text-[#101C35] dark:text-slate-200">
                        {formatCurrency(c.cost)}
                      </td>
                      <td className="font-mono-tabular py-2 px-2 text-right text-slate-600 dark:text-[#cbd5e1]">
                        {c.capacityKw} kW
                      </td>
                      <td className="font-mono-tabular py-2 px-2 text-right text-slate-600 dark:text-[#cbd5e1]">
                        {Math.round(c.accessibility * 100)}%
                      </td>
                      <td className="py-2 pl-2 text-right">
                        <div className="inline-flex items-center gap-1">
                          {inOpt && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-[#16B8A6]/14 px-2 py-0.5 text-[10.5px] font-semibold text-[#0d8b7d] dark:text-[#16B8A6]">
                              <CheckCircle2 className="h-2.5 w-2.5" />
                              Rec
                            </span>
                          )}
                          {inBase && (
                            <span className="rounded-full bg-[#1677FF]/12 px-2 py-0.5 text-[10.5px] font-semibold text-[#1677FF] dark:text-blue-300">
                              Init
                            </span>
                          )}
                          {!inOpt && !inBase && (
                            <span className="text-[11px] text-slate-400">Unselected</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </motion.section>
    </div>
  );
}

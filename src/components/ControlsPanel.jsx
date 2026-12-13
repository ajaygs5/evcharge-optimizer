import { motion } from 'framer-motion';
import {
  SlidersHorizontal,
  Play,
  AlertTriangle,
  CheckCircle2,
  Info,
  Loader2,
} from 'lucide-react';
import { BUDGET_PRESETS, PRIORITY_PROFILES } from '../data/urbanEvData.js';
import { formatCurrency, formatCurrencyCompact } from '../utils/formatters.js';

export default function ControlsPanel({
  draftConfig,
  onChangeDraft,
  onRunOptimization,
  hasPendingChanges,
  isOptimizing,
  result,
  viewMode,
  onChangeViewMode,
  maxCandidates,
  onApplyMinBudget,
}) {
  const minBudgetSlider = 1000000;
  const maxBudgetSlider = 35000000;
  const budgetSliderPct = Math.min(
    100,
    Math.max(
      0,
      ((draftConfig.budget - minBudgetSlider) / (maxBudgetSlider - minBudgetSlider)) * 100
    )
  );
  const stationSliderPct = ((draftConfig.stationCount - 1) / (maxCandidates - 1)) * 100;
  const radiusSliderPct = ((draftConfig.maxDistanceKm - 1.0) / (8.0 - 1.0)) * 100;

  const isBudgetBelowMin = draftConfig.budget < result.minCandidateCost;
  const activeProfile =
    PRIORITY_PROFILES[draftConfig.priorityProfile] || PRIORITY_PROFILES.balanced;

  const handleBudgetInput = (rawValue) => {
    const cleaned = Number(rawValue);
    if (Number.isNaN(cleaned)) return;
    const clamped = Math.max(0, Math.min(50000000, Math.round(cleaned)));
    onChangeDraft({ budget: clamped });
  };

  return (
    <aside className="flex flex-col gap-4">
      {/* Control Card */}
      <div className="rounded-2xl border border-[#101C35]/8 bg-white/88 p-5 shadow-[0_2px_12px_-4px_rgba(16,28,53,0.06)] backdrop-blur-md transition-colors duration-300 dark:border-white/10 dark:bg-[#101C35]/86">
        <div className="flex items-center justify-between gap-2 border-b border-[#101C35]/8 pb-4 dark:border-white/10">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-[#1677FF]" />
            <h2 className="font-display text-[15px] font-semibold tracking-tight text-[#101C35] dark:text-white">
              Optimization Controls
            </h2>
          </div>
          <span className="rounded-md bg-[#16B8A6]/12 px-2 py-0.5 text-[10.5px] font-semibold text-[#0d8b7d] dark:text-[#16B8A6]">
            Greedy Solver
          </span>
        </div>

        <div className="mt-4 space-y-5">
          {/* Number of charging stations */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="station-count-slider"
                className="font-medium text-slate-700 dark:text-[#cbd5e1]"
              >
                Charging Stations (k)
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Decrease stations"
                  onClick={() =>
                    onChangeDraft({
                      stationCount: Math.max(1, draftConfig.stationCount - 1),
                    })
                  }
                  className="flex h-6 w-6 items-center justify-center rounded-md border border-[#101C35]/12 bg-slate-50 text-xs font-semibold text-[#101C35] transition hover:border-[#1677FF]/40 hover:bg-slate-100 dark:border-white/12 dark:bg-white/6 dark:text-slate-100 dark:hover:bg-white/12"
                >
                  −
                </button>
                <span className="font-mono-tabular min-w-[2.2rem] text-center text-sm font-semibold text-[#101C35] dark:text-white">
                  {draftConfig.stationCount}
                </span>
                <button
                  type="button"
                  aria-label="Increase stations"
                  onClick={() =>
                    onChangeDraft({
                      stationCount: Math.min(maxCandidates, draftConfig.stationCount + 1),
                    })
                  }
                  className="flex h-6 w-6 items-center justify-center rounded-md border border-[#101C35]/12 bg-slate-50 text-xs font-semibold text-[#101C35] transition hover:border-[#1677FF]/40 hover:bg-slate-100 dark:border-white/12 dark:bg-white/6 dark:text-slate-100 dark:hover:bg-white/12"
                >
                  +
                </button>
              </div>
            </div>
            <input
              id="station-count-slider"
              type="range"
              min={1}
              max={maxCandidates}
              step={1}
              value={draftConfig.stationCount}
              onChange={(e) => onChangeDraft({ stationCount: Number(e.target.value) })}
              style={{
                background: `linear-gradient(to right, #1677FF ${stationSliderPct}%, rgba(148,163,184,0.28) ${stationSliderPct}%)`,
              }}
              className="apple-slider mt-2.5"
            />
            <div className="mt-1 flex justify-between text-[11px] text-slate-400 dark:text-[#7c90b4]">
              <span>1 site</span>
              <span>{maxCandidates} sites</span>
            </div>
          </div>

          {/* Installation budget in INR */}
          <div>
            <div className="flex items-center justify-between gap-2 text-xs">
              <label
                htmlFor="budget-input"
                className="font-medium text-slate-700 dark:text-[#cbd5e1]"
              >
                Budget CapEx (₹)
              </label>
              <div className="flex items-center gap-1 rounded-lg border border-[#101C35]/12 bg-slate-50 px-2 py-1 dark:border-white/12 dark:bg-white/6">
                <span className="text-[11px] font-semibold text-[#1677FF] dark:text-[#16B8A6]">
                  ₹
                </span>
                <input
                  id="budget-input"
                  type="number"
                  min={0}
                  max={50000000}
                  step={100000}
                  value={draftConfig.budget}
                  onChange={(e) => handleBudgetInput(e.target.value)}
                  className="font-mono-tabular w-24 bg-transparent text-right text-xs font-semibold text-[#101C35] outline-none dark:text-white"
                />
              </div>
            </div>
            <div className="tabular-nums mt-1 flex justify-end text-[11px] font-medium text-slate-500 dark:text-[#8fa3c8]">
              {formatCurrency(draftConfig.budget)} ({formatCurrencyCompact(draftConfig.budget)})
            </div>
            <input
              aria-label="Installation budget slider in INR"
              type="range"
              min={minBudgetSlider}
              max={maxBudgetSlider}
              step={250000}
              value={Math.min(maxBudgetSlider, Math.max(minBudgetSlider, draftConfig.budget))}
              onChange={(e) => onChangeDraft({ budget: Number(e.target.value) })}
              style={{
                background: `linear-gradient(to right, #1677FF ${budgetSliderPct}%, rgba(148,163,184,0.28) ${budgetSliderPct}%)`,
              }}
              className="apple-slider mt-2"
            />
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {BUDGET_PRESETS.map((preset) => {
                const isSelected = draftConfig.budget === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onChangeDraft({ budget: preset })}
                    className={`rounded-lg px-2 py-1 text-[11px] font-semibold tabular-nums transition ${
                      isSelected
                        ? 'bg-[#101C35] text-white dark:bg-[#1677FF]'
                        : 'bg-[#101C35]/6 text-slate-600 hover:bg-[#101C35]/12 dark:bg-white/8 dark:text-[#a8b8d6] dark:hover:bg-white/14'
                    }`}
                  >
                    {formatCurrencyCompact(preset)}
                  </button>
                );
              })}
            </div>
            {isBudgetBelowMin && (
              <div className="mt-2.5 flex items-start justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5 text-[11.5px] text-amber-800 dark:text-amber-200">
                <div className="flex items-start gap-1.5">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>
                    Minimum candidate cost is {formatCurrency(result.minCandidateCost)}.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onApplyMinBudget}
                  className="shrink-0 font-semibold underline decoration-amber-600/50 underline-offset-2 hover:opacity-80"
                >
                  Use min
                </button>
              </div>
            )}
          </div>

          {/* Max service distance */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="radius-slider"
                className="font-medium text-slate-700 dark:text-[#cbd5e1]"
              >
                Max Service Distance (Rₘₐₓ)
              </label>
              <span className="font-mono-tabular text-sm font-semibold text-[#101C35] dark:text-white">
                {draftConfig.maxDistanceKm.toFixed(2)} km
              </span>
            </div>
            <input
              id="radius-slider"
              type="range"
              min={1.0}
              max={8.0}
              step={0.25}
              value={draftConfig.maxDistanceKm}
              onChange={(e) => onChangeDraft({ maxDistanceKm: Number(e.target.value) })}
              style={{
                background: `linear-gradient(to right, #16B8A6 ${radiusSliderPct}%, rgba(148,163,184,0.28) ${radiusSliderPct}%)`,
              }}
              className="apple-slider mt-2.5"
            />
            <div className="mt-1 flex justify-between text-[11px] text-slate-400 dark:text-[#7c90b4]">
              <span>1.0 km (dense)</span>
              <span>8.0 km (metro)</span>
            </div>
          </div>

          {/* Heuristic Objective Weight Profile */}
          <div>
            <label
              htmlFor="priority-profile"
              className="block text-xs font-medium text-slate-700 dark:text-[#cbd5e1]"
            >
              Heuristic Objective Weighting
            </label>
            <select
              id="priority-profile"
              value={draftConfig.priorityProfile}
              onChange={(e) => onChangeDraft({ priorityProfile: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#101C35]/12 bg-slate-50 px-3 py-2 text-xs font-medium text-[#101C35] outline-none transition focus:border-[#1677FF] focus:ring-2 focus:ring-[#1677FF]/20 dark:border-white/12 dark:bg-[#162544] dark:text-slate-100"
            >
              {Object.values(PRIORITY_PROFILES).map((p) => (
                <option key={p.id} value={p.id} className="dark:bg-[#101C35]">
                  {p.label}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-500 dark:text-[#8fa3c8]">
              {activeProfile.description}
            </p>
          </div>

          {/* Primary CTA with subtle loading shimmer */}
          <motion.button
            type="button"
            disabled={isOptimizing}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.985 }}
            onClick={onRunOptimization}
            className={`relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-md transition ${
              hasPendingChanges
                ? 'bg-[#1677FF] hover:bg-[#0e66e5] shadow-[#1677FF]/25'
                : 'bg-gradient-to-r from-[#101C35] via-[#1677FF] to-[#16B8A6] hover:brightness-105 shadow-[#1677FF]/20'
            } disabled:cursor-wait disabled:opacity-90`}
          >
            {isOptimizing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Running Greedy Heuristic…</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4 fill-current" />
                <span>Optimize Locations</span>
                {hasPendingChanges && (
                  <span className="rounded-full bg-white/22 px-2 py-0.5 text-[10.5px] font-semibold">
                    Apply
                  </span>
                )}
              </>
            )}
          </motion.button>

          {/* Status Feedback Banner */}
          {result.notice ? (
            <div
              role="status"
              className={`flex items-start gap-2 rounded-xl border p-3 text-xs leading-relaxed ${
                result.status === 'budget_insufficient'
                  ? 'border-rose-500/25 bg-rose-500/10 text-rose-800 dark:text-rose-200'
                  : 'border-amber-500/25 bg-amber-500/10 text-amber-800 dark:text-amber-200'
              }`}
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{result.notice}</span>
            </div>
          ) : (
            <div className="flex items-start gap-2 rounded-xl border border-[#16B8A6]/25 bg-[#16B8A6]/10 p-3 text-xs leading-relaxed text-[#0d6e63] dark:border-[#16B8A6]/25 dark:bg-[#16B8A6]/12 dark:text-[#6ee7dc]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16B8A6]" />
              <span>
                Placed all {result.optimized.selectedCount} stations within budget (
                {formatCurrency(result.remainingBudget)} unallocated).
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Placement Mode Comparison Switcher */}
      <div className="rounded-2xl border border-[#101C35]/8 bg-white/88 p-4 shadow-[0_2px_10px_-4px_rgba(16,28,53,0.06)] backdrop-blur-md transition-colors duration-300 dark:border-white/10 dark:bg-[#101C35]/86">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="text-xs font-semibold text-[#101C35] dark:text-white">
            Map &amp; KPI Comparison Mode
          </span>
          <Info className="h-3.5 w-3.5 text-slate-400" />
        </div>
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#101C35]/6 p-1 dark:bg-white/7">
          {[
            { id: 'optimized', label: 'Optimized' },
            { id: 'baseline', label: 'Initial' },
            { id: 'compare', label: 'Overlay' },
          ].map((mode) => {
            const active = viewMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => onChangeViewMode(mode.id)}
                className={`rounded-lg px-2 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-white text-[#101C35] shadow-2xs dark:bg-[#1677FF] dark:text-white'
                    : 'text-slate-600 hover:text-[#101C35] dark:text-[#a8b8d6] dark:hover:text-white'
                }`}
              >
                {mode.label}
              </button>
            );
          })}
        </div>
        <p className="mt-2.5 text-[11.5px] leading-relaxed text-slate-500 dark:text-[#8fa3c8]">
          {viewMode === 'optimized' &&
            'Displays Greedy Heuristic Chennai placements (Teal) and demand coverage.'}
          {viewMode === 'baseline' &&
            'Displays the Initial Central-Biased Rollout (Midnight Navy) without overlap deduplication.'}
          {viewMode === 'compare' &&
            'Overlays Initial Baseline sites (Navy) against Greedy Optimized sites (Teal).'}
        </p>
      </div>
    </aside>
  );
}

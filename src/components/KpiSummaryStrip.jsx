import { motion } from 'framer-motion';
import {
  Zap,
  Target,
  IndianRupee,
  Navigation,
  BatteryCharging,
  Timer,
} from 'lucide-react';
import AnimatedNumber from './AnimatedNumber.jsx';
import { formatCurrency, formatNumber, formatSignedDelta } from '../utils/formatters.js';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.055 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function KpiSummaryStrip({ result, viewMode, isOptimizing }) {
  const isBaselineView = viewMode === 'baseline';
  const activeEval = isBaselineView ? result.baseline : result.optimized;
  const { deltas } = result;

  const budgetUsagePct =
    result.config.budget > 0
      ? Math.min(100, Math.round((activeEval.totalCost / result.config.budget) * 100))
      : 0;

  const cards = [
    {
      id: 'stations',
      label: isBaselineView ? 'Baseline Stations' : 'Selected Stations',
      icon: Zap,
      accent: 'navy',
      numericValue: activeEval.selectedCount,
      formatter: (v) => `${Math.round(v)} / ${result.config.stationCount}`,
      subtext: `Of ${result.totalCandidates} parcels · ${activeEval.totalChargers} stalls (${activeEval.totalCapacityKw} kW)`,
      delta:
        !isBaselineView && activeEval.selectedCount !== result.baseline.selectedCount
          ? {
              text: `${formatSignedDelta(
                activeEval.selectedCount - result.baseline.selectedCount
              )} vs initial`,
              positive: activeEval.selectedCount >= result.baseline.selectedCount,
            }
          : null,
    },
    {
      id: 'coverage',
      label: 'Estimated Coverage',
      icon: Target,
      accent: 'teal',
      numericValue: activeEval.coveragePct,
      formatter: (v) => `${v.toFixed(1)}%`,
      subtext: `${activeEval.coveredPointsCount} of ${activeEval.totalPointsCount} Chennai zones within ${result.config.maxDistanceKm} km`,
      delta: !isBaselineView
        ? {
            text: `${formatSignedDelta(deltas.coveragePctDelta, '%')} vs initial`,
            positive: deltas.coveragePctDelta >= 0,
          }
        : {
            text: 'Legacy baseline',
            neutral: true,
          },
    },
    {
      id: 'cost',
      label: 'Installation Cost',
      icon: IndianRupee,
      accent: 'blue',
      numericValue: activeEval.totalCost,
      formatter: (v) => formatCurrency(Math.round(v)),
      subtext: `${budgetUsagePct}% of ${formatCurrency(result.config.budget)} budget`,
      delta: !isBaselineView
        ? {
            text:
              deltas.costDelta === 0
                ? 'Same CapEx'
                : `${deltas.costDelta > 0 ? '+' : '-'}${formatCurrency(
                    Math.abs(deltas.costDelta)
                  )}`,
            neutral: true,
          }
        : null,
    },
    {
      id: 'distance',
      label: 'Average Distance',
      icon: Navigation,
      accent: 'blue',
      numericValue: activeEval.avgDistanceKm,
      formatter: (v) => (v !== null ? `${v.toFixed(2)} km` : '—'),
      subtext:
        activeEval.avgDistanceKm !== null
          ? `Demand-weighted across Chennai`
          : 'No active stations',
      delta:
        !isBaselineView && deltas.avgDistanceDelta !== null
          ? {
              text: `${formatSignedDelta(deltas.avgDistanceDelta, ' km')} vs initial`,
              positive: deltas.avgDistanceDelta <= 0,
            }
          : null,
    },
    {
      id: 'demand',
      label: 'Demand Served',
      icon: BatteryCharging,
      accent: 'teal',
      numericValue: activeEval.coveredDemandKwh,
      formatter: (v) => `${formatNumber(Math.round(v))} kWh`,
      subtext: `Of ${formatNumber(activeEval.totalDemandKwh)} kWh/day total demand`,
      delta: !isBaselineView
        ? {
            text: `${deltas.demandServedDelta >= 0 ? '+' : ''}${formatNumber(
              deltas.demandServedDelta
            )} kWh`,
            positive: deltas.demandServedDelta >= 0,
          }
        : null,
    },
    {
      id: 'runtime',
      label: 'Solver Execution Time',
      icon: Timer,
      accent: 'navy',
      numericValue: result.executionTimeMs,
      formatter: (v) => `${v.toFixed(2)} ms`,
      subtext: 'Live Greedy O(k · |C| · |D|) pass',
      delta: {
        text: 'Client real-time',
        neutral: true,
      },
    },
  ];

  const accentIconClasses = {
    navy: 'bg-[#101C35]/8 text-[#101C35] dark:bg-white/10 dark:text-slate-100',
    blue: 'bg-[#1677FF]/10 text-[#1677FF] dark:bg-[#1677FF]/20 dark:text-blue-300',
    teal: 'bg-[#16B8A6]/12 text-[#0f8f81] dark:bg-[#16B8A6]/20 dark:text-[#16B8A6]',
  };

  return (
    <motion.section
      aria-label="Key optimization metrics"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.id}
            variants={cardVariants}
            whileHover={{ y: -2 }}
            transition={{ duration: 0.18 }}
            className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#101C35]/8 bg-white/88 p-4 shadow-[0_2px_12px_-4px_rgba(16,28,53,0.06)] backdrop-blur-md transition-colors duration-300 dark:border-white/10 dark:bg-[#101C35]/86 ${
              isOptimizing ? 'ring-1 ring-[#1677FF]/35' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-medium text-slate-500 dark:text-[#a8b8d6]">
                {card.label}
              </span>
              <span
                className={`flex h-6.5 w-6.5 shrink-0 items-center justify-center rounded-lg ${
                  accentIconClasses[card.accent]
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
              </span>
            </div>

            <div className="mt-2.5">
              <div className="flex flex-wrap items-baseline justify-between gap-1.5">
                <div className="font-mono-tabular text-[20px] font-semibold tracking-tight text-[#101C35] dark:text-white">
                  <AnimatedNumber value={card.numericValue} formatter={card.formatter} />
                </div>
                {card.delta && (
                  <span
                    className={`font-mono-tabular inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2 py-0.5 text-[10.5px] font-medium ${
                      card.delta.neutral
                        ? 'bg-[#101C35]/6 text-slate-600 dark:bg-white/10 dark:text-[#a8b8d6]'
                        : card.delta.positive
                        ? 'bg-[#16B8A6]/12 text-[#0d8b7d] dark:bg-[#16B8A6]/18 dark:text-[#16B8A6]'
                        : 'bg-rose-500/12 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300'
                    }`}
                  >
                    {card.delta.text}
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-[11px] leading-snug text-slate-500 dark:text-[#8fa3c8]">
                {card.subtext}
              </p>
            </div>
          </motion.div>
        );
      })}
    </motion.section>
  );
}

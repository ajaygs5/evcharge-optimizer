import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import { BarChart3, AlertCircle } from 'lucide-react';
import { formatCurrency, formatNumber } from '../utils/formatters.js';

function ChartTooltip({ active, payload, label, isDark, unitSuffix = '' }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div
      className={`rounded-xl border px-3 py-2 text-xs shadow-lg backdrop-blur-md ${
        isDark
          ? 'border-white/14 bg-[#101C35]/95 text-slate-100'
          : 'border-[#101C35]/12 bg-white/95 text-[#101C35]'
      }`}
    >
      <div className="mb-1 font-semibold">{label}</div>
      <div className="space-y-0.5">
        {payload.map((entry) => {
          const isLakhs = entry.dataKey === 'cumulativeCostLakhs';
          const formattedVal = isLakhs
            ? formatCurrency(Math.round(entry.value * 100000))
            : `${typeof entry.value === 'number' ? formatNumber(entry.value) : entry.value}${
                entry.unit || unitSuffix
              }`;
          return (
            <div key={entry.dataKey + entry.name} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-slate-500 dark:text-[#a8b8d6]">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
                {entry.name}
              </span>
              <span className="font-mono-tabular font-semibold">{formattedVal}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const chartCardVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] },
  }),
};

export default function AnalyticsView({ result, isDark, onApplyMinBudget }) {
  const { optimized, baseline, diminishingCurve, config, deltas } = result;
  const axisTickColor = isDark ? '#9fb2d4' : '#52627d';
  const gridStroke = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(16,28,53,0.07)';
  const legendFormatter = (value) => (
    <span className={isDark ? 'text-slate-200' : 'text-[#101C35]'}>{value}</span>
  );

  // Three-tone chart palette: Midnight Navy (or steel navy in dark mode), Electric Blue, Teal
  const baselineBarColor = isDark ? '#5874a8' : '#101C35';
  const blueColor = '#1677FF';
  const tealColor = '#16B8A6';
  const totalZoneBarColor = isDark ? '#2d4370' : '#cbd5e1';

  if (optimized.selectedCount === 0 && baseline.selectedCount === 0) {
    return (
      <div className="rounded-2xl border border-[#101C35]/8 bg-white p-10 text-center shadow-2xs dark:border-white/10 dark:bg-[#101C35]">
        <AlertCircle className="mx-auto h-9 w-9 text-rose-500" />
        <h3 className="mt-3 font-display text-base font-semibold text-[#101C35] dark:text-white">
          No Placement Data to Chart
        </h3>
        <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-500 dark:text-[#a8b8d6]">
          {result.notice ||
            'Increase the INR budget above the minimum station cost to compare Initial vs. Optimized analytics.'}
        </p>
        <button
          type="button"
          onClick={onApplyMinBudget}
          className="mt-4 rounded-xl bg-[#1677FF] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0e66e5]"
        >
          Set Minimum Viable Budget ({formatCurrency(result.minCandidateCost)})
        </button>
      </div>
    );
  }

  const budgetDenom = Math.max(1, config.budget);
  const overallComparisonData = [
    {
      metric: 'Demand Coverage (%)',
      Initial: baseline.coveragePct,
      Optimized: optimized.coveragePct,
    },
    {
      metric: 'Zones Covered (%)',
      Initial: Number(
        ((baseline.coveredPointsCount / baseline.totalPointsCount) * 100).toFixed(1)
      ),
      Optimized: Number(
        ((optimized.coveredPointsCount / optimized.totalPointsCount) * 100).toFixed(1)
      ),
    },
    {
      metric: 'Budget Used (%)',
      Initial: Number(((baseline.totalCost / budgetDenom) * 100).toFixed(1)),
      Optimized: Number(((optimized.totalCost / budgetDenom) * 100).toFixed(1)),
    },
  ];

  const shortZoneNames = {
    central: 'Central / T.Nagar',
    omr: 'OMR IT',
    north_west: 'Anna Nagar',
    south_suburban: 'Adyar / Tambaram',
    west_arterial: 'Porur / Guindy',
  };

  const zoneComparisonData = optimized.zoneBreakdown.map((optZone, idx) => {
    const baseZone = baseline.zoneBreakdown[idx];
    return {
      zone: shortZoneNames[optZone.zoneId] || optZone.zoneLabel,
      InitialServed: baseZone ? baseZone.coveredDemandKwh : 0,
      OptimizedServed: optZone.coveredDemandKwh,
      TotalDemand: optZone.totalDemandKwh,
    };
  });

  const distanceDistData = optimized.distanceBands.map((band, idx) => ({
    band: band.band,
    Initial: baseline.distanceBands[idx]?.demandKwh || 0,
    Optimized: band.demandKwh,
  }));

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#101C35]/8 bg-white/88 px-5 py-4 shadow-[0_2px_12px_-4px_rgba(16,28,53,0.06)] backdrop-blur-md dark:border-white/10 dark:bg-[#101C35]/86"
      >
        <div className="flex items-center gap-2.5">
          <BarChart3 className="h-5 w-5 text-[#16B8A6]" />
          <div>
            <h2 className="font-display text-[16px] font-semibold text-[#101C35] dark:text-white">
              Chennai Spatial Coverage, Distance &amp; CapEx Analytics
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#a8b8d6]">
              Illustrative sample data · Initial Baseline vs. Greedy Heuristic (k ={' '}
              {config.stationCount}, Budget = {formatCurrency(config.budget)}, Rₘₐₓ ={' '}
              {config.maxDistanceKm} km)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-lg bg-[#16B8A6]/14 px-2.5 py-1 font-semibold text-[#0d8b7d] dark:text-[#16B8A6]">
            Coverage Gain: {deltas.coveragePctDelta >= 0 ? '+' : ''}
            {deltas.coveragePctDelta}%
          </span>
          {deltas.avgDistanceDelta !== null && (
            <span className="rounded-lg bg-[#1677FF]/12 px-2.5 py-1 font-semibold text-[#1677FF] dark:text-blue-300">
              Distance Shift: {deltas.avgDistanceDelta > 0 ? '+' : ''}
              {deltas.avgDistanceDelta} km
            </span>
          )}
        </div>
      </motion.div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Chart 1: Initial vs Optimized Percentage Benchmarks */}
        <motion.section
          custom={0}
          variants={chartCardVariants}
          initial="hidden"
          animate="visible"
          className="rounded-2xl border border-[#101C35]/8 bg-white/88 p-5 shadow-[0_2px_12px_-4px_rgba(16,28,53,0.06)] backdrop-blur-md dark:border-white/10 dark:bg-[#101C35]/86"
        >
          <div className="mb-4">
            <h3 className="font-display text-[15px] font-semibold text-[#101C35] dark:text-white">
              Initial vs. Optimized Network Efficiency
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#8fa3c8]">
              Demand coverage, zone capture, and INR capital budget utilization (%)
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={overallComparisonData}
                margin={{ top: 10, right: 12, left: -12, bottom: 5 }}
                barGap={8}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="metric"
                  tick={{ fill: axisTickColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: axisTickColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                />
                <Tooltip content={<ChartTooltip isDark={isDark} unitSuffix="%" />} />
                <Legend wrapperStyle={{ fontSize: '12px' }} formatter={legendFormatter} />
                <Bar
                  dataKey="Initial"
                  name="Initial Baseline"
                  fill={baselineBarColor}
                  radius={[6, 6, 0, 0]}
                  maxBarSize={40}
                  animationDuration={650}
                />
                <Bar
                  dataKey="Optimized"
                  name="Greedy Optimized"
                  fill={tealColor}
                  radius={[6, 6, 0, 0]}
                  maxBarSize={40}
                  animationDuration={650}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.section>

        {/* Chart 2: Marginal Coverage & Cumulative Cost Curve (₹ Lakhs) */}
        <motion.section
          custom={1}
          variants={chartCardVariants}
          initial="hidden"
          animate="visible"
          className="rounded-2xl border border-[#101C35]/8 bg-white/88 p-5 shadow-[0_2px_12px_-4px_rgba(16,28,53,0.06)] backdrop-blur-md dark:border-white/10 dark:bg-[#101C35]/86"
        >
          <div className="mb-4">
            <h3 className="font-display text-[15px] font-semibold text-[#101C35] dark:text-white">
              Marginal Returns (Stations vs. Coverage &amp; CapEx in ₹ Lakhs)
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#8fa3c8]">
              Greedy curve across 1–10 stations; dashed vertical marker shows target k ={' '}
              {config.stationCount}
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={diminishingCurve}
                margin={{ top: 10, right: 14, left: -12, bottom: 5 }}
              >
                <defs>
                  <linearGradient id="tealCovGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16B8A6" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#16B8A6" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="stations"
                  tick={{ fill: axisTickColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v} stn`}
                />
                <YAxis
                  yAxisId="left"
                  domain={[0, 100]}
                  tick={{ fill: axisTickColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fill: axisTickColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${v}L`}
                />
                <Tooltip content={<ChartTooltip isDark={isDark} />} />
                <Legend wrapperStyle={{ fontSize: '12px' }} formatter={legendFormatter} />
                {config.stationCount <= 10 && (
                  <ReferenceLine
                    yAxisId="left"
                    x={config.stationCount}
                    stroke={blueColor}
                    strokeDasharray="4 4"
                    label={{
                      value: `k=${config.stationCount}`,
                      fill: blueColor,
                      fontSize: 11,
                      position: 'top',
                    }}
                  />
                )}
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="coveragePct"
                  name="Coverage"
                  unit="%"
                  stroke={tealColor}
                  strokeWidth={2.4}
                  fill="url(#tealCovGradient)"
                  animationDuration={700}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="cumulativeCostLakhs"
                  name="Cumulative CapEx"
                  stroke={blueColor}
                  strokeWidth={2.2}
                  dot={{ r: 3.5, fill: blueColor }}
                  animationDuration={700}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </motion.section>

        {/* Chart 3: Demand Served by Chennai Corridor */}
        <motion.section
          custom={2}
          variants={chartCardVariants}
          initial="hidden"
          animate="visible"
          className="rounded-2xl border border-[#101C35]/8 bg-white/88 p-5 shadow-[0_2px_12px_-4px_rgba(16,28,53,0.06)] backdrop-blur-md dark:border-white/10 dark:bg-[#101C35]/86"
        >
          <div className="mb-4">
            <h3 className="font-display text-[15px] font-semibold text-[#101C35] dark:text-white">
              Daily Demand Served by Chennai Corridor (kWh/day)
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#8fa3c8]">
              Legacy central rollout misses OMR, Anna Nagar, Porur &amp; Tambaram corridors
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={zoneComparisonData}
                margin={{ top: 10, right: 12, left: -4, bottom: 5 }}
                barGap={4}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="zone"
                  interval={0}
                  tick={{ fill: axisTickColor, fontSize: 10.5 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: axisTickColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip isDark={isDark} unitSuffix=" kWh" />} />
                <Legend wrapperStyle={{ fontSize: '12px' }} formatter={legendFormatter} />
                <Bar
                  dataKey="TotalDemand"
                  name="Total Corridor Demand"
                  fill={totalZoneBarColor}
                  radius={[5, 5, 0, 0]}
                  maxBarSize={26}
                  animationDuration={650}
                />
                <Bar
                  dataKey="InitialServed"
                  name="Initial Served"
                  fill={baselineBarColor}
                  radius={[5, 5, 0, 0]}
                  maxBarSize={26}
                  animationDuration={650}
                />
                <Bar
                  dataKey="OptimizedServed"
                  name="Optimized Served"
                  fill={tealColor}
                  radius={[5, 5, 0, 0]}
                  maxBarSize={26}
                  animationDuration={650}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.section>

        {/* Chart 4: Distance Accessibility Distribution */}
        <motion.section
          custom={3}
          variants={chartCardVariants}
          initial="hidden"
          animate="visible"
          className="rounded-2xl border border-[#101C35]/8 bg-white/88 p-5 shadow-[0_2px_12px_-4px_rgba(16,28,53,0.06)] backdrop-blur-md dark:border-white/10 dark:bg-[#101C35]/86"
        >
          <div className="mb-4">
            <h3 className="font-display text-[15px] font-semibold text-[#101C35] dark:text-white">
              Travel Distance Accessibility Distribution
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#8fa3c8]">
              Volume of daily Chennai EV demand (kWh) grouped by distance to nearest station
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={distanceDistData}
                margin={{ top: 10, right: 12, left: -4, bottom: 5 }}
                barGap={8}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="band"
                  tick={{ fill: axisTickColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: axisTickColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip isDark={isDark} unitSuffix=" kWh" />} />
                <Legend wrapperStyle={{ fontSize: '12px' }} formatter={legendFormatter} />
                <Bar
                  dataKey="Initial"
                  name="Initial Baseline"
                  fill={baselineBarColor}
                  radius={[6, 6, 0, 0]}
                  maxBarSize={38}
                  animationDuration={650}
                />
                <Bar
                  dataKey="Optimized"
                  name="Greedy Optimized"
                  fill={blueColor}
                  radius={[6, 6, 0, 0]}
                  maxBarSize={38}
                  animationDuration={650}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.section>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig, AnimatePresence, motion } from 'framer-motion';
import { MapPin, Sparkles } from 'lucide-react';
import { CANDIDATE_STATIONS, DEFAULT_CONFIG } from './data/urbanEvData.js';
import { runGreedyOptimization } from './utils/optimizer.js';
import Navbar from './components/Navbar.jsx';
import InfrastructureBackground from './components/InfrastructureBackground.jsx';
import KpiSummaryStrip from './components/KpiSummaryStrip.jsx';
import ControlsPanel from './components/ControlsPanel.jsx';
import CityMap from './components/CityMap.jsx';
import PlacementDetails from './components/PlacementDetails.jsx';
import AnalyticsView from './components/AnalyticsView.jsx';
import AlgorithmsView from './components/AlgorithmsView.jsx';
import ResearchAboutView from './components/ResearchAboutView.jsx';

export default function App() {
  const [activeTab, setActiveTab] = useState('workspace');
  const [isDark, setIsDark] = useState(() => {
    if (typeof window === 'undefined') return false;
    const saved = window.localStorage.getItem('evcharge-theme');
    if (saved) return saved === 'dark';
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  });

  const [draftConfig, setDraftConfig] = useState(DEFAULT_CONFIG);
  const [committedConfig, setCommittedConfig] = useState(DEFAULT_CONFIG);
  const [viewMode, setViewMode] = useState('optimized');
  const [focusedStationId, setFocusedStationId] = useState(null);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      window.localStorage.setItem('evcharge-theme', 'dark');
    } else {
      root.classList.remove('dark');
      window.localStorage.setItem('evcharge-theme', 'light');
    }
  }, [isDark]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const result = useMemo(() => runGreedyOptimization(committedConfig), [committedConfig]);

  const hasPendingChanges =
    draftConfig.stationCount !== committedConfig.stationCount ||
    draftConfig.budget !== committedConfig.budget ||
    draftConfig.maxDistanceKm !== committedConfig.maxDistanceKm ||
    draftConfig.priorityProfile !== committedConfig.priorityProfile;

  const handleChangeDraft = (patch) => {
    setDraftConfig((prev) => ({ ...prev, ...patch }));
  };

  const handleRunOptimization = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsOptimizing(true);
    setCommittedConfig({ ...draftConfig });
    setFocusedStationId(null);
    timerRef.current = setTimeout(() => {
      setIsOptimizing(false);
    }, 260);
  };

  const handleResetDefaults = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsOptimizing(false);
    setDraftConfig(DEFAULT_CONFIG);
    setCommittedConfig(DEFAULT_CONFIG);
    setViewMode('optimized');
    setFocusedStationId(null);
  };

  const handleApplyMinBudget = () => {
    const minBudget = result.minCandidateCost;
    const next = { ...draftConfig, budget: minBudget };
    setDraftConfig(next);
    setCommittedConfig(next);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[#f3f6fb] text-[#101C35] transition-colors duration-300 dark:bg-[#081020] dark:text-[#f3f7ff]">
        {/* Smart-city mobility infrastructure & radial lighting background */}
        <InfrastructureBackground />

        <div className="relative z-10 flex min-h-screen flex-col">
          <Navbar
            activeTab={activeTab}
            onTabChange={setActiveTab}
            isDark={isDark}
            onToggleTheme={() => setIsDark((d) => !d)}
            onResetDefaults={handleResetDefaults}
            hasPendingChanges={hasPendingChanges}
          />

          <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-5 px-4 py-5 sm:px-6">
            {/* Architectural Research Hero Section */}
            <motion.section
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="relative overflow-hidden rounded-2xl border border-[#101C35]/10 bg-white/84 px-5 py-6 shadow-[0_8px_32px_-12px_rgba(16,28,53,0.10),inset_0_1px_0_rgba(255,255,255,0.75)] backdrop-blur-xl transition-colors duration-300 dark:border-white/12 dark:bg-[#101C35]/82 dark:shadow-[0_12px_36px_-14px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)] sm:px-7 sm:py-6.5"
            >
              {/* Delicate Hero Vector Contour & Mobility Mesh Accent */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden opacity-60 dark:opacity-75"
              >
                <div className="absolute -top-16 -right-12 h-64 w-64 rounded-full bg-gradient-to-br from-[#1677FF]/14 via-[#16B8A6]/12 to-transparent blur-2xl" />
                <svg
                  viewBox="0 0 420 200"
                  fill="none"
                  className="ml-auto h-full w-4/5 opacity-55 dark:opacity-45 sm:w-1/2"
                  preserveAspectRatio="xMaxYMid slice"
                >
                  <path
                    d="M40 165 C 120 110, 195 145, 275 82 C 330 40, 380 55, 420 24"
                    stroke="#1677FF"
                    strokeOpacity="0.24"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M80 190 C 160 135, 235 160, 315 105 C 365 72, 395 78, 425 56"
                    stroke="#16B8A6"
                    strokeOpacity="0.26"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                  />
                  <circle cx="275" cy="82" r="3" fill="#1677FF" fillOpacity="0.55" />
                  <circle cx="275" cy="82" r="9" fill="#1677FF" fillOpacity="0.12" />
                  <circle cx="315" cy="105" r="2.8" fill="#16B8A6" fillOpacity="0.6" />
                  <circle cx="315" cy="105" r="8" fill="#16B8A6" fillOpacity="0.12" />
                </svg>
              </div>

              <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
                <div className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#101C35] px-2.5 py-0.5 text-[11px] font-medium tracking-wide text-white dark:bg-[#1677FF]">
                      <MapPin className="h-3 w-3 text-[#16B8A6] dark:text-white" />
                      Chennai, Tamil Nadu, India
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#16B8A6]/30 bg-[#16B8A6]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#0d8b7d] dark:text-[#16B8A6]">
                      <Sparkles className="h-3 w-3" />
                      Greedy Spatial-Demand Heuristic (INR)
                    </span>
                  </div>

                  <h1 className="font-display mt-3 text-[24px] font-semibold tracking-[-0.03em] leading-[1.16] text-[#101C35] dark:text-white sm:text-[31px]">
                    Optimizing EV Charging Infrastructure{' '}
                    <span className="bg-gradient-to-r from-[#1677FF] to-[#16B8A6] bg-clip-text text-transparent">
                      Across Chennai
                    </span>
                  </h1>
                  <p className="mt-2 text-[14px] font-normal leading-[1.6] text-slate-600 dark:text-[#a8b8d6] sm:text-[15px]">
                    An intelligent approach to accessible, demand-driven charging station placement.
                  </p>
                </div>

                <div className="max-w-md rounded-xl border border-[#101C35]/10 bg-[#101C35]/[0.035] px-4 py-3 text-[11.5px] leading-relaxed text-slate-600 backdrop-blur-sm dark:border-white/12 dark:bg-[#081020]/55 dark:text-[#a8b8d6]">
                  <strong className="font-semibold text-[#101C35] dark:text-white">
                    Illustrative Research Notice:
                  </strong>{' '}
                  Chennai demand zones, candidate sites, and INR (₹) cost figures are illustrative
                  estimates for academic evaluation — not verified charging sites or commercial
                  quotations.
                </div>
              </div>
            </motion.section>

            {/* Top 6-metric KPI Dashboard Strip */}
            <KpiSummaryStrip result={result} viewMode={viewMode} isOptimizing={isOptimizing} />

            {/* Smooth Animated Section Transitions */}
            <AnimatePresence mode="wait">
              {activeTab === 'workspace' && (
                <motion.div
                  key="workspace"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                  className="space-y-5"
                >
                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                    <div className="lg:col-span-4 xl:col-span-3">
                      <ControlsPanel
                        draftConfig={draftConfig}
                        onChangeDraft={handleChangeDraft}
                        onRunOptimization={handleRunOptimization}
                        hasPendingChanges={hasPendingChanges}
                        isOptimizing={isOptimizing}
                        result={result}
                        viewMode={viewMode}
                        onChangeViewMode={setViewMode}
                        maxCandidates={CANDIDATE_STATIONS.length}
                        onApplyMinBudget={handleApplyMinBudget}
                      />
                    </div>

                    <div className="lg:col-span-8 xl:col-span-9">
                      <CityMap
                        result={result}
                        viewMode={viewMode}
                        isDark={isDark}
                        focusedStationId={focusedStationId}
                        onSelectStation={setFocusedStationId}
                        onApplyMinBudget={handleApplyMinBudget}
                      />
                    </div>
                  </div>

                  <PlacementDetails
                    result={result}
                    focusedStationId={focusedStationId}
                    onSelectStation={setFocusedStationId}
                  />
                </motion.div>
              )}

              {activeTab === 'analytics' && (
                <motion.div
                  key="analytics"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                >
                  <AnalyticsView
                    result={result}
                    isDark={isDark}
                    onApplyMinBudget={handleApplyMinBudget}
                  />
                </motion.div>
              )}

              {activeTab === 'algorithms' && (
                <motion.div
                  key="algorithms"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                >
                  <AlgorithmsView result={result} />
                </motion.div>
              )}

              {activeTab === 'research' && (
                <motion.div
                  key="research"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                >
                  <ResearchAboutView />
                </motion.div>
              )}
            </AnimatePresence>
          </main>

          <footer className="border-t border-[#101C35]/8 bg-white/70 py-4 text-[11.5px] text-slate-500 backdrop-blur-md dark:border-white/10 dark:bg-[#101C35]/70 dark:text-[#8fa3c8]">
            <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 sm:px-6">
              <span>
                EVCharge Optimizer · Research Olympics Prototype · Chennai, Tamil Nadu (INR ₹)
              </span>
              <span>
                Illustrative sample data &amp; cost estimates · GA, PSO &amp; SA documented as
                proposed future work
              </span>
            </div>
          </footer>
        </div>
      </div>
    </MotionConfig>
  );
}

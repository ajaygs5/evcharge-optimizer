import { motion } from 'framer-motion';
import { Moon, Sun, Zap, RotateCcw } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'workspace', label: 'Optimizer & Map' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'algorithms', label: 'Algorithms' },
  { id: 'research', label: 'About Research' },
];

export default function Navbar({
  activeTab,
  onTabChange,
  isDark,
  onToggleTheme,
  onResetDefaults,
  hasPendingChanges,
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#101C35]/8 bg-white/80 backdrop-blur-xl transition-colors duration-300 dark:border-white/10 dark:bg-[#101C35]/85">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand & Research Identity */}
        <div className="flex items-center gap-3">
          <motion.div
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            className="flex h-9.5 w-9.5 items-center justify-center rounded-xl bg-gradient-to-br from-[#101C35] via-[#1677FF] to-[#16B8A6] text-white shadow-sm shadow-[#1677FF]/25"
          >
            <Zap className="h-4.5 w-4.5 stroke-[2.2]" />
          </motion.div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-display text-[15.5px] font-semibold tracking-[-0.02em] text-[#101C35] dark:text-white">
                EVCharge Optimizer
              </span>
              <span className="inline-flex items-center rounded-full border border-[#1677FF]/20 bg-[#1677FF]/8 px-2.5 py-0.5 text-[11px] font-medium text-[#1677FF] dark:border-[#16B8A6]/30 dark:bg-[#16B8A6]/12 dark:text-[#16B8A6]">
                Illustrative sample data · Chennai
              </span>
            </div>
            <p className="hidden text-xs text-slate-500 dark:text-[#a8b8d6] sm:block">
              Research Olympics · Heuristic Station Placement Prototype (INR)
            </p>
          </div>
        </div>

        {/* Segmented Navigation with animated active pill */}
        <nav
          aria-label="Primary sections"
          className="order-3 flex w-full items-center gap-1 overflow-x-auto rounded-xl bg-[#101C35]/6 p-1 dark:bg-white/7 lg:order-2 lg:w-auto"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`relative flex-1 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-150 lg:flex-none ${
                  active
                    ? 'text-[#101C35] dark:text-white'
                    : 'text-slate-600 hover:text-[#101C35] dark:text-[#a8b8d6] dark:hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="activeNavPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-white shadow-xs dark:bg-[#1677FF]/25 dark:ring-1 dark:ring-[#1677FF]/45"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Actions: Pending indicator, Reset, Theme Toggle */}
        <div className="order-2 flex items-center gap-2 lg:order-3">
          {hasPendingChanges && (
            <motion.span
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              className="hidden items-center gap-1.5 rounded-full bg-[#1677FF]/12 px-2.5 py-1 text-[11px] font-semibold text-[#1677FF] dark:bg-[#1677FF]/20 dark:text-blue-300 xl:inline-flex"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#1677FF]" />
              Parameters modified
            </motion.span>
          )}

          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={onResetDefaults}
            title="Reset parameters to Chennai research defaults"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#101C35]/10 bg-white px-2.5 py-1.5 text-xs font-medium text-[#101C35] shadow-2xs transition hover:border-[#1677FF]/35 hover:bg-slate-50 dark:border-white/12 dark:bg-white/6 dark:text-slate-200 dark:hover:bg-white/12"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.95 }}
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-xl border border-[#101C35]/10 bg-white text-[#101C35] shadow-2xs transition hover:border-[#1677FF]/35 hover:bg-slate-50 dark:border-white/12 dark:bg-white/6 dark:text-slate-100 dark:hover:bg-white/12"
          >
            {isDark ? <Sun className="h-4 w-4 text-[#16B8A6]" /> : <Moon className="h-4 w-4 text-[#101C35]" />}
          </motion.button>
        </div>
      </div>
    </header>
  );
}

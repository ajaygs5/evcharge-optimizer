import { motion } from 'framer-motion';
import { BookOpen, Target, GitBranch, Compass, Rocket } from 'lucide-react';
import { RESEARCH_OVERVIEW } from '../data/researchContent.js';

export default function ResearchAboutView() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-5"
    >
      {/* Research Header */}
      <section className="rounded-2xl border border-[#101C35]/8 bg-white/88 p-6 shadow-[0_2px_12px_-4px_rgba(16,28,53,0.06)] backdrop-blur-md dark:border-white/10 dark:bg-[#101C35]/86">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#16B8A6]/14 px-2.5 py-0.5 text-[11px] font-semibold text-[#0d8b7d] dark:text-[#16B8A6]">
            College Research Olympics Prototype
          </span>
          <span className="rounded-full bg-[#1677FF]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#1677FF] dark:bg-[#1677FF]/20 dark:text-blue-300">
            Chennai Case Study · Illustrative sample data &amp; ₹ estimates
          </span>
        </div>
        <h2 className="mt-3 font-display text-xl font-semibold tracking-tight text-[#101C35] dark:text-white sm:text-2xl">
          {RESEARCH_OVERVIEW.title}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-[#cbd5e1]">
          EVCharge Optimizer demonstrates how spatial operations research and heuristic optimization
          guide EV charging infrastructure placement across Chennai by jointly accounting for
          geographic demand density, service accessibility, and capital installation cost (INR).
        </p>
      </section>

      {/* Problem & Objectives */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="lg:col-span-6 rounded-2xl border border-[#101C35]/8 bg-white/88 p-6 shadow-[0_2px_12px_-4px_rgba(16,28,53,0.06)] backdrop-blur-md dark:border-white/10 dark:bg-[#101C35]/86">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4.5 w-4.5 text-[#1677FF]" />
            <h3 className="font-display text-[15.5px] font-semibold text-[#101C35] dark:text-white">
              1. {RESEARCH_OVERVIEW.problem.heading}
            </h3>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-[#cbd5e1]">
            {RESEARCH_OVERVIEW.problem.summary}
          </p>
          <div className="mt-4 rounded-xl border border-[#101C35]/8 bg-[#101C35]/4 p-4 dark:border-white/10 dark:bg-white/6">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-[#8fa3c8]">
              Combinatorial Problem Formulation
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#101C35] dark:text-slate-100">
              {RESEARCH_OVERVIEW.problem.formalization}
            </p>
          </div>
        </section>

        <section className="lg:col-span-6 rounded-2xl border border-[#101C35]/8 bg-white/88 p-6 shadow-[0_2px_12px_-4px_rgba(16,28,53,0.06)] backdrop-blur-md dark:border-white/10 dark:bg-[#101C35]/86">
          <div className="flex items-center gap-2">
            <Target className="h-4.5 w-4.5 text-[#16B8A6]" />
            <h3 className="font-display text-[15.5px] font-semibold text-[#101C35] dark:text-white">
              2. Research Objectives
            </h3>
          </div>
          <div className="mt-3 space-y-3">
            {RESEARCH_OVERVIEW.objectives.map((obj, idx) => (
              <div
                key={obj.title}
                className="flex items-start gap-3 rounded-xl bg-[#101C35]/4 p-3 dark:bg-white/6"
              >
                <span className="font-mono-tabular flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#16B8A6]/15 text-[11px] font-semibold text-[#0d8b7d] dark:text-[#16B8A6]">
                  0{idx + 1}
                </span>
                <div>
                  <h4 className="text-xs font-semibold text-[#101C35] dark:text-white">
                    {obj.title}
                  </h4>
                  <p className="mt-0.5 text-[11.5px] leading-relaxed text-slate-600 dark:text-[#a8b8d6]">
                    {obj.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Proposed Methodology */}
      <section className="rounded-2xl border border-[#101C35]/8 bg-white/88 p-6 shadow-[0_2px_12px_-4px_rgba(16,28,53,0.06)] backdrop-blur-md dark:border-white/10 dark:bg-[#101C35]/86">
        <div className="flex items-center gap-2">
          <GitBranch className="h-4.5 w-4.5 text-[#1677FF]" />
          <h3 className="font-display text-[15.5px] font-semibold text-[#101C35] dark:text-white">
            3. Proposed Methodology Pipeline
          </h3>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {RESEARCH_OVERVIEW.methodology.map((item) => (
            <div
              key={item.phase}
              className="rounded-xl border border-[#101C35]/8 bg-[#101C35]/3 p-4 dark:border-white/10 dark:bg-white/5"
            >
              <span className="font-mono-tabular text-xs font-semibold text-[#16B8A6]">
                PHASE {item.phase}
              </span>
              <h4 className="mt-1 text-[13px] font-semibold text-[#101C35] dark:text-white">
                {item.title}
              </h4>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-600 dark:text-[#a8b8d6]">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Research Gap & Future Scope */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="lg:col-span-5 rounded-2xl border border-[#101C35]/8 bg-white/88 p-6 shadow-[0_2px_12px_-4px_rgba(16,28,53,0.06)] backdrop-blur-md dark:border-white/10 dark:bg-[#101C35]/86">
          <div className="flex items-center gap-2">
            <Compass className="h-4.5 w-4.5 text-[#1677FF]" />
            <h3 className="font-display text-[15.5px] font-semibold text-[#101C35] dark:text-white">
              4. Identified Research Gap
            </h3>
          </div>
          <ul className="mt-3 space-y-3">
            {RESEARCH_OVERVIEW.researchGap.map((gap) => (
              <li
                key={gap}
                className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-600 dark:text-[#cbd5e1]"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1677FF]" />
                <span>{gap}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="lg:col-span-7 rounded-2xl border border-[#101C35]/8 bg-white/88 p-6 shadow-[0_2px_12px_-4px_rgba(16,28,53,0.06)] backdrop-blur-md dark:border-white/10 dark:bg-[#101C35]/86">
          <div className="flex items-center gap-2">
            <Rocket className="h-4.5 w-4.5 text-[#16B8A6]" />
            <h3 className="font-display text-[15.5px] font-semibold text-[#101C35] dark:text-white">
              5. Future Scope &amp; Roadmap
            </h3>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {RESEARCH_OVERVIEW.futureScope.map((scope) => (
              <div
                key={scope.title}
                className="rounded-xl border border-[#101C35]/8 p-3.5 dark:border-white/10"
              >
                <h4 className="text-xs font-semibold text-[#101C35] dark:text-white">
                  {scope.title}
                </h4>
                <p className="mt-1 text-[11.5px] leading-relaxed text-slate-600 dark:text-[#a8b8d6]">
                  {scope.detail}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </motion.div>
  );
}

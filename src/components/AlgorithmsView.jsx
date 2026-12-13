import { motion } from 'framer-motion';
import { Cpu, ShieldAlert, CheckCircle2, Clock, Sigma } from 'lucide-react';
import { ALGORITHM_SPECIFICATIONS, COMPARISON_MATRIX } from '../data/researchContent.js';
import { formatCurrency } from '../utils/formatters.js';

export default function AlgorithmsView({ result }) {
  const { profile, config, optimized } = result;

  return (
    <div className="space-y-6">
      {/* Strict Implementation Transparency Banner */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
        className="rounded-2xl border border-[#1677FF]/25 bg-[#1677FF]/8 p-5 dark:border-[#1677FF]/35 dark:bg-[#1677FF]/12"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#1677FF] dark:text-blue-300" />
          <div className="space-y-1">
            <h2 className="font-display text-[15px] font-semibold text-[#101C35] dark:text-white">
              Implementation Scope &amp; Algorithmic Transparency
            </h2>
            <p className="text-xs leading-relaxed text-slate-700 dark:text-[#cbd5e1]">
              This interactive prototype{' '}
              <strong className="font-semibold text-[#101C35] dark:text-white">
                implements and executes only the deterministic Greedy Spatial-Demand Heuristic
              </strong>{' '}
              in real time.{' '}
              <strong className="font-semibold text-[#101C35] dark:text-white">
                Genetic Algorithm (GA), Particle Swarm Optimization (PSO), and Simulated Annealing
                (SA) are NOT implemented in the solver engine
              </strong>
              —they are formally analyzed below as comparative metaheuristic methodologies and
              planned Phase 2 research extensions.
            </p>
          </div>
        </div>
      </motion.section>

      {/* Active Greedy Formulation Card */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.05 }}
        className="rounded-2xl border border-[#101C35]/8 bg-white/88 p-5 shadow-[0_2px_12px_-4px_rgba(16,28,53,0.06)] backdrop-blur-md dark:border-white/10 dark:bg-[#101C35]/86"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#101C35]/8 pb-3 dark:border-white/10">
          <div className="flex items-center gap-2">
            <Sigma className="h-4.5 w-4.5 text-[#16B8A6]" />
            <h3 className="font-display text-[15px] font-semibold text-[#101C35] dark:text-white">
              Active Greedy Scoring Formulation
            </h3>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#16B8A6]/14 px-2.5 py-1 text-[11px] font-semibold text-[#0d8b7d] dark:text-[#16B8A6]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Live Profile: {profile.label}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-xl bg-[#101C35]/4 p-4 dark:bg-white/6">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-[#8fa3c8]">
              Marginal Selection Criterion at Step t
            </div>
            <div className="font-mono-tabular mt-2 overflow-x-auto text-[13px] font-medium text-[#101C35] dark:text-[#16B8A6]">
              Score(j | S) = [ α · ΔCovNorm(j | S) + β · ΔDistNorm(j | S) + δ · Access(j) ] / (cost_j / c̄)^λ
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-[#a8b8d6]">
              At each iteration, only unselected Chennai parcels fitting within remaining INR CapEx
              budget ({formatCurrency(config.budget)}) are evaluated. Coverage gains are strictly
              marginal over demand centroids not yet served within Rₘₐₓ = {config.maxDistanceKm} km.
            </p>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl border border-[#101C35]/8 p-3 dark:border-white/10">
              <div className="text-slate-500 dark:text-[#8fa3c8]">Coverage Weight (α)</div>
              <div className="font-mono-tabular mt-1 text-lg font-semibold text-[#101C35] dark:text-white">
                {profile.alpha.toFixed(2)}
              </div>
            </div>
            <div className="rounded-xl border border-[#101C35]/8 p-3 dark:border-white/10">
              <div className="text-slate-500 dark:text-[#8fa3c8]">Distance Weight (β)</div>
              <div className="font-mono-tabular mt-1 text-lg font-semibold text-[#101C35] dark:text-white">
                {profile.beta.toFixed(2)}
              </div>
            </div>
            <div className="rounded-xl border border-[#101C35]/8 p-3 dark:border-white/10">
              <div className="text-slate-500 dark:text-[#8fa3c8]">Access Weight (δ)</div>
              <div className="font-mono-tabular mt-1 text-lg font-semibold text-[#101C35] dark:text-white">
                {profile.delta.toFixed(2)}
              </div>
            </div>
            <div className="rounded-xl border border-[#101C35]/8 p-3 dark:border-white/10">
              <div className="text-slate-500 dark:text-[#8fa3c8]">Cost Exponent (λ)</div>
              <div className="font-mono-tabular mt-1 text-lg font-semibold text-[#101C35] dark:text-white">
                {profile.costExponent.toFixed(2)} ({optimized.coveragePct}% cov)
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Algorithm Deep-Dive Cards */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {ALGORITHM_SPECIFICATIONS.map((algo, idx) => {
          const isImplemented = algo.status === 'implemented';
          return (
            <motion.article
              key={algo.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: idx * 0.05 }}
              className={`flex flex-col justify-between rounded-2xl border p-5 shadow-[0_2px_12px_-4px_rgba(16,28,53,0.06)] backdrop-blur-md ${
                isImplemented
                  ? 'border-[#16B8A6]/40 bg-white/90 dark:border-[#16B8A6]/35 dark:bg-[#101C35]/88'
                  : 'border-[#101C35]/8 bg-white/88 dark:border-white/10 dark:bg-[#101C35]/86'
              }`}
            >
              <div>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <Cpu
                        className={`h-4 w-4 ${
                          isImplemented ? 'text-[#16B8A6]' : 'text-[#1677FF]'
                        }`}
                      />
                      <h3 className="font-display text-[15.5px] font-semibold text-[#101C35] dark:text-white">
                        {algo.name}
                      </h3>
                    </div>
                    <p className="mt-0.5 text-[11.5px] text-slate-500 dark:text-[#8fa3c8]">
                      {algo.paradigm} · Complexity:{' '}
                      <span className="font-mono-tabular">{algo.complexity}</span>
                    </p>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      isImplemented
                        ? 'bg-[#16B8A6]/14 text-[#0d8b7d] dark:text-[#16B8A6]'
                        : 'bg-[#101C35]/7 text-[#101C35] dark:bg-white/10 dark:text-[#a8b8d6]'
                    }`}
                  >
                    {isImplemented ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <Clock className="h-3 w-3" />
                    )}
                    {algo.badgeLabel}
                  </span>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-[#cbd5e1]">
                  {algo.summary}
                </p>

                <div className="mt-3 rounded-xl bg-[#101C35]/4 p-3 dark:bg-white/6">
                  <div className="text-[10.5px] font-semibold uppercase tracking-wide text-slate-500 dark:text-[#8fa3c8]">
                    Solution Representation
                  </div>
                  <p className="font-mono-tabular mt-1 text-[11.5px] text-[#101C35] dark:text-slate-100">
                    {algo.representation}
                  </p>
                </div>

                <div className="mt-3">
                  <div className="text-[11px] font-semibold text-[#101C35] dark:text-slate-200">
                    Mechanism
                  </div>
                  <ul className="mt-1.5 space-y-1 text-xs text-slate-600 dark:text-[#a8b8d6]">
                    {algo.mechanism.map((step) => (
                      <li key={step} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#1677FF]" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#101C35]/8 pt-3.5 text-[11.5px] sm:grid-cols-2 dark:border-white/10">
                <div>
                  <div className="font-semibold text-[#0d8b7d] dark:text-[#16B8A6]">
                    Strengths
                  </div>
                  <ul className="mt-1 space-y-1 text-slate-600 dark:text-[#a8b8d6]">
                    {algo.strengths.map((s) => (
                      <li key={s}>• {s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="font-semibold text-[#1677FF] dark:text-blue-300">
                    Limitations
                  </div>
                  <ul className="mt-1 space-y-1 text-slate-600 dark:text-[#a8b8d6]">
                    {algo.limitations.map((l) => (
                      <li key={l}>• {l}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.article>
          );
        })}
      </section>

      {/* Comparative Matrix Table */}
      <section className="rounded-2xl border border-[#101C35]/8 bg-white/88 p-5 shadow-[0_2px_12px_-4px_rgba(16,28,53,0.06)] backdrop-blur-md dark:border-white/10 dark:bg-[#101C35]/86">
        <h3 className="font-display text-[15px] font-semibold text-[#101C35] dark:text-white">
          Heuristic &amp; Metaheuristic Comparison Matrix
        </h3>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#101C35]/8 text-[11px] font-semibold text-slate-500 dark:border-white/10 dark:text-[#8fa3c8]">
                <th className="py-2.5 pr-3">Criterion</th>
                <th className="py-2.5 px-3 text-[#0d8b7d] dark:text-[#16B8A6]">
                  Greedy Heuristic
                </th>
                <th className="py-2.5 px-3">Genetic Algorithm (GA)</th>
                <th className="py-2.5 px-3">Particle Swarm (PSO)</th>
                <th className="py-2.5 pl-3">Simulated Annealing (SA)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#101C35]/6 dark:divide-white/8">
              {COMPARISON_MATRIX.map((row) => (
                <tr key={row.criterion}>
                  <td className="py-2.5 pr-3 font-medium text-[#101C35] dark:text-slate-100">
                    {row.criterion}
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-[#0d8b7d] dark:text-[#16B8A6]">
                    {row.greedy}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-[#cbd5e1]">{row.ga}</td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-[#cbd5e1]">{row.pso}</td>
                  <td className="py-2.5 pl-3 text-slate-600 dark:text-[#cbd5e1]">{row.sa}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

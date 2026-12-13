export const ALGORITHM_SPECIFICATIONS = [
  {
    id: 'greedy',
    name: 'Greedy Spatial-Demand Heuristic',
    shortName: 'Greedy Heuristic',
    status: 'implemented',
    badgeLabel: 'Implemented in Prototype',
    complexity: 'O(k · |C| · |D|)',
    paradigm: 'Constructive Submodular Approximation',
    summary:
      'Iteratively adds the highest-scoring feasible Chennai candidate parcel by balancing newly covered EV demand within R_max, demand-weighted nearest-station distance reduction, site accessibility, and normalized INR CapEx.',
    representation:
      'Incremental set S ⊆ C grown sequentially from t = 1 to k under remaining budget constraint B_rem.',
    mechanism: [
      'Evaluates marginal uncovered demand ΔCov(j | S) within service radius R_max.',
      'Computes demand-weighted travel distance reduction ΔDist(j | S) across all 38 Chennai demand centroids.',
      'Normalizes multi-criteria gain against relative INR installation cost (cost_j / mean_cost)^λ.',
      'Guarantees deterministic, reproducible placement with full per-iteration transparency.',
    ],
    strengths: [
      'Sub-millisecond runtime suitable for interactive metropolitan infrastructure planning.',
      'Explains exact marginal contribution of each station step-by-step.',
      'Provides a strong deterministic baseline (typically 1 − 1/e ≈ 63.2% theoretical worst-case bound on pure submodular coverage).',
    ],
    limitations: [
      'Myopic sequential choices cannot revise earlier placements if a downstream synergy changes.',
      'Non-uniform site CapEx across Chennai corridors can cause greedy lock-in without swap moves.',
    ],
  },
  {
    id: 'ga',
    name: 'Genetic Algorithm (GA)',
    shortName: 'GA',
    status: 'proposed',
    badgeLabel: 'Proposed Future Work',
    complexity: 'O(G · P · |C| · |D|)',
    paradigm: 'Population-Based Evolutionary Metaheuristic',
    summary:
      'Models candidate station configurations as binary chromosomes and evolves a population via selection, crossover, and mutation to escape myopic local optima.',
    representation:
      'Binary chromosome x ∈ {0, 1}^|C| where x_j = 1 indicates station j is built, constrained by ∑ x_j ≤ k and ∑ c_j x_j ≤ B.',
    mechanism: [
      'Initialize P feasible station-subset chromosomes (optionally seeded with the Greedy solution).',
      'Evaluate fitness combining demand coverage, average travel distance, and penalty for budget/cardinality violations.',
      'Apply tournament selection, k-preserving uniform crossover, and bit-swap mutation.',
      'Run repair operator when offspring exceed station limit k or CapEx budget B (₹).',
    ],
    strengths: [
      'Explores multiple non-adjacent combinations simultaneously, avoiding greedy lock-in.',
      'Handles discrete non-linear constraints (TANGEDCO feeder capacity, zoning quotas) cleanly via repair/penalties.',
    ],
    limitations: [
      'Higher computational runtime across G generations and population size P.',
      'Requires hyperparameter tuning (crossover rate, mutation probability, penalty weights).',
    ],
  },
  {
    id: 'pso',
    name: 'Particle Swarm Optimization (PSO)',
    shortName: 'PSO',
    status: 'proposed',
    badgeLabel: 'Proposed Future Work',
    complexity: 'O(T · M · |C| · |D|)',
    paradigm: 'Swarm Intelligence (Discrete / Binary PSO)',
    summary:
      'Maintains a swarm of candidate network layouts whose selection probabilities update iteratively toward personal best (p_best) and global best (g_best) placements.',
    representation:
      'Real-valued velocity vector v_i ∈ ℝ^|C| mapped through sigmoid transfer S(v_ij) = 1 / (1 + e^(-v_ij)) to sample discrete station subsets.',
    mechanism: [
      'Update particle velocity using inertia weight ω, cognitive attraction c1(p_best − x), and social attraction c2(g_best − x).',
      'Rank candidate probabilities and enforce top-k feasible selection under budget B.',
      'Track swarm diversity to prevent premature convergence on a single urban district.',
    ],
    strengths: [
      'Fast information sharing across swarm particles with fewer structural operators than GA.',
      'Smoothly extends to continuous variants (optimizing charger bay count or kW capacity per site).',
    ],
    limitations: [
      'Standard continuous PSO requires binary discretization/repair for site selection.',
      'Can converge prematurely without velocity clamping or adaptive inertia.',
    ],
  },
  {
    id: 'sa',
    name: 'Simulated Annealing (SA)',
    shortName: 'SA',
    status: 'proposed',
    badgeLabel: 'Proposed Future Work',
    complexity: 'O(I_max · |D|)',
    paradigm: 'Stochastic Trajectory Search',
    summary:
      'Refines an initial placement (such as the Greedy solution) through local swap, add, and drop perturbations while probabilistically accepting worse moves early to escape local traps.',
    representation:
      'Single active subset S ⊆ C perturbed via 1-swap (replace selected site j_out with unselected j_in) or 2-opt neighborhood moves.',
    mechanism: [
      'Start from initial solution S_0 and high virtual temperature T_0.',
      'Propose feasible neighbor S′ via station swap respecting budget B and count k.',
      'Accept S′ if objective ΔF ≥ 0, or with Metropolis probability exp(ΔF / T) when ΔF < 0.',
      'Decay temperature geometrically (T_{t+1} = α · T_t) until convergence.',
    ],
    strengths: [
      'Extremely memory-light and directly upgrades an existing Greedy placement via local swap refinement.',
      'Mathematically guaranteed asymptotic convergence under logarithmic cooling.',
    ],
    limitations: [
      'Single-trajectory search explores slower than population methods if cooling schedule is too steep.',
      'Sensitive to neighborhood operator design under tight INR CapEx budgets.',
    ],
  },
];

export const COMPARISON_MATRIX = [
  {
    criterion: 'Prototype Status',
    greedy: 'Implemented (Live)',
    ga: 'Proposed (Future)',
    pso: 'Proposed (Future)',
    sa: 'Proposed (Future)',
  },
  {
    criterion: 'Search Type',
    greedy: 'Constructive single-pass',
    ga: 'Population evolutionary',
    pso: 'Swarm velocity / probability',
    sa: 'Probabilistic trajectory',
  },
  {
    criterion: 'Global Optima Escape',
    greedy: 'None (myopic)',
    ga: 'High (crossover + mutation)',
    pso: 'Moderate–High (swarm social)',
    sa: 'Moderate–High (Metropolis)',
  },
  {
    criterion: 'Typical Runtime',
    greedy: '< 2 ms (Interactive)',
    ga: '150–800 ms (Batch)',
    pso: '100–600 ms (Batch)',
    sa: '50–300 ms (Batch)',
  },
  {
    criterion: 'Explainability',
    greedy: 'Full step-by-step trace',
    ga: 'Generation fitness curve',
    pso: 'Swarm convergence curve',
    sa: 'Annealing energy trace',
  },
];

export const RESEARCH_OVERVIEW = {
  title: 'EV Charging – Station Placement Optimization Using Heuristic Algorithms (Chennai Case Study)',
  problem: {
    heading: 'Research Problem',
    summary:
      'Rapid electric vehicle adoption across Indian metropolitan cities such as Chennai creates spatial mismatches between charging demand and grid-ready charging infrastructure. Placing stations arbitrarily in dense commercial pockets like T. Nagar or Anna Salai produces overlapping catchment areas, inflated CapEx, and charging deserts across high-growth corridors such as OMR, Porur, Anna Nagar, and Tambaram.',
    formalization:
      'Formally, selecting at most k stations from |C| candidate sites under an INR capital budget B to maximize covered EV demand within service radius R_max while minimizing demand-weighted travel distance is an NP-hard combinatorial facility location problem combining the Budgeted Maximal Covering Location Problem (BMCLP) and the p-Median objective.',
  },
  objectives: [
    {
      title: 'Maximize Spatial Demand Coverage',
      detail:
        'Cover the highest share of daily Chennai EV charging demand (kWh/day) within a configurable maximum travel threshold R_max.',
    },
    {
      title: 'Minimize Travel Distance & Range Anxiety',
      detail:
        'Reduce the demand-weighted average distance from commercial, IT corridor, transit, and residential centroids to their nearest active station.',
    },
    {
      title: 'Enforce INR Capital Budget & Site Constraints',
      detail:
        'Respect realistic Indian CapEx estimates in ₹ (civil works, chargers, transformer/grid tie-in) alongside station count limits k.',
    },
    {
      title: 'Benchmark Transparent Heuristic Tradeoffs',
      detail:
        'Compare an ad-hoc central rollout against a transparent multi-criteria Greedy Heuristic today, establishing a reproducible baseline for Phase 2 metaheuristics (GA, PSO, SA).',
    },
  ],
  methodology: [
    {
      phase: '01',
      title: 'Chennai Spatial Demand & Parcel Modeling',
      description:
        'Model 38 illustrative demand centroids across five Chennai planning corridors (Central/T. Nagar, OMR IT Corridor, Anna Nagar/NW, Adyar/Velachery/Tambaram, Porur/Guindy) and 16 candidate sites with illustrative ₹ CapEx, stalls, kW capacity, and accessibility.',
    },
    {
      phase: '02',
      title: 'Geodesic Distance Matrix (Haversine)',
      description:
        'Compute pairwise great-circle distances D[i][j] in kilometers between every Chennai demand centroid i and candidate parcel j to evaluate service coverage and nearest-station routing.',
    },
    {
      phase: '03',
      title: 'Phase 1 Solver — Budgeted Greedy Heuristic (Implemented)',
      description:
        'Iteratively select feasible sites maximizing marginal demand coverage, distance reduction, and site accessibility normalized by a tunable relative INR cost exponent.',
    },
    {
      phase: '04',
      title: 'Phase 2 Metaheuristic Extensions (Proposed Future Work)',
      description:
        'Implement Genetic Algorithm (GA), Discrete PSO, and Simulated Annealing (SA) using the Phase 1 Greedy placement as a warm-start benchmark to quantify global optimality gaps.',
    },
  ],
  researchGap: [
    'Conventional urban rollouts often cluster sites in high-visibility central areas or pursue lowest curb retrofit cost, causing severe spatial redundancy in the core while leaving IT corridors and outer suburban commuters underserved.',
    'Academic metaheuristic papers frequently benchmark GA, PSO, or SA on abstract Euclidean graphs without providing transparent, interactive decision-support tooling for planners to inspect INR budget-vs-coverage sensitivity.',
    'Pure coverage (MCLP) formulations ignore travel-distance equity inside and outside the radius threshold, whereas pure p-median formulations ignore hard CapEx budget limits.',
  ],
  futureScope: [
    {
      title: 'Metaheuristic Solver Suite (GA, PSO, SA)',
      detail:
        'Implement full population and annealing solvers in a controlled benchmark harness to measure percentage optimality gap over the current Greedy heuristic.',
    },
    {
      title: 'Chennai Road-Network Routing (OSRM)',
      detail:
        'Replace straight-line Haversine distances with shortest-path driving times across arterial corridors (OMR, GST Road, Inner Ring Road, Poonamallee High Road).',
    },
    {
      title: 'M/M/c Queuing & Substation Coupling',
      detail:
        'Model peak-hour charger bay utilization, waiting time delays, and local distribution transformer feeder headroom.',
    },
    {
      title: 'Real Municipal Telemetry Integration',
      detail:
        'Ingest anonymized OCPP charger utilization logs, MTC/CMRL transit park-and-ride data, and municipal land parcel availability.',
    },
  ],
};

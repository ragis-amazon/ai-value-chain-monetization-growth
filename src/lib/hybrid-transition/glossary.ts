export const HYBRID_GLOSSARY: Record<string, string> = {
  shadow_match:
    'Share of shadow-rated invoice totals that match live billing within tolerance. Demo gate: >99.95% before cutover.',
  asc_606:
    'ASC 606 revenue recognition for variable consideration: deferred prepaid credits, drawdown, breakage, and overage.',
  pepm_breakpoint:
    'Illustrative gross-margin floor (~48%) below which bundling AI into PEPM fails and metering becomes necessary.',
  dual_stack:
    'Running grandfathered seat contracts on legacy billing beside new hybrid/credit cohorts on the Workbench.',
  model_swap:
    'What-if: shift a share of agent calls to open-weight models and recalculate attributed COGS and credit weights.',
  bill_shock:
    'Accounts whose simulated bill rises >20% under a candidate packaging model.',
  readiness:
    'Illustrative transition readiness score from phase completion, shadow accuracy, and cohort coverage.',
};

export type HybridTipKey = keyof typeof HYBRID_GLOSSARY;

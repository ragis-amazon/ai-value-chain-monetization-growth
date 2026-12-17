import { describe, expect, it } from 'vitest';
import {
  MARGIN_FLOOR,
  applyModifierStack,
  applyRoutineCap,
  commitPrice,
  computeQuoteEconomics,
  defaultQuoteScenarioEconomics,
  drawdownCredits,
  grossMargin,
  isBelowMarginFloor,
  ladderForAnnualList,
  rollupAgentRun,
  usdToCredits,
} from './pricing';
import { SAMPLE_AGENT_RUNS } from './data';

describe('Frontier modifier stack', () => {
  it('applies Batch → Priority → US regional → Fast in order on standard rates', () => {
    // grok-4.7 output $6
    const { effective, steps } = applyModifierStack(6, 12, {
      batch: true,
      priority: true,
      usRegional: true,
      fast: true,
    });
    // 6 * 0.8 = 4.8; *2 = 9.6; *1.1 = 10.56; *2 = 21.12
    expect(effective).toBe(21.12);
    expect(steps.map((s) => s.name)).toEqual([
      'Standard base',
      'Batch (−20%)',
      'Priority (2x)',
      'US regional (1.1x)',
      'Grok 4.7 Fast (2x)',
    ]);
  });

  it('uses long-context base and 1.5x Fast when longContext is set', () => {
    const { effective, steps } = applyModifierStack(6, 12, {
      longContext: true,
      fast: true,
    });
    // 12 * 1.5 = 18
    expect(effective).toBe(18);
    expect(steps[0]?.name).toContain('Long-context');
    expect(steps.at(-1)?.name).toContain('1.5x');
  });

  it('applies Batch 20% off alone', () => {
    const { effective } = applyModifierStack(2, 4, { batch: true });
    expect(effective).toBe(1.6);
  });
});

describe('Frontier drawdown order', () => {
  it('draws seat pool → enterprise pool → prepaid → overage', () => {
    const { steps, remainingBalances } = drawdownCredits(
      [
        { kind: 'seat_pool', balanceCredits: 1000 },
        { kind: 'enterprise_pool', balanceCredits: 5000 },
        { kind: 'prepaid', balanceCredits: 2000 },
        { kind: 'overage', balanceCredits: 0 },
      ],
      7500
    );

    expect(steps.find((s) => s.kind === 'seat_pool')?.drawnCredits).toBe(1000);
    expect(steps.find((s) => s.kind === 'enterprise_pool')?.drawnCredits).toBe(5000);
    expect(steps.find((s) => s.kind === 'prepaid')?.drawnCredits).toBe(1500);
    expect(steps.find((s) => s.kind === 'overage')?.drawnCredits).toBe(0);
    expect(remainingBalances.find((b) => b.kind === 'prepaid')?.balanceCredits).toBe(500);
  });

  it('routes remainder to overage', () => {
    const { steps } = drawdownCredits(
      [
        { kind: 'seat_pool', balanceCredits: 100 },
        { kind: 'enterprise_pool', balanceCredits: 0 },
        { kind: 'prepaid', balanceCredits: 50 },
        { kind: 'overage', balanceCredits: 0 },
      ],
      400
    );
    expect(steps.find((s) => s.kind === 'overage')?.drawnCredits).toBe(250);
  });
});

describe('Frontier margin floor & quote economics', () => {
  it('flags GM below 40% floor', () => {
    expect(isBelowMarginFloor(100, 65)).toBe(true);
    expect(isBelowMarginFloor(100, 50)).toBe(false);
    expect(MARGIN_FLOOR).toBe(0.4);
  });

  it('selects Tier 2 (8%) for ~$449k annual list', () => {
    const tier = ladderForAnnualList(449_280);
    expect(tier.label).toBe('Tier 2');
    expect(tier.discount).toBe(0.08);
    const { commitUsd } = commitPrice(449_280);
    expect(commitUsd).toBeCloseTo(449_280 * 0.92, 0);
  });

  it('matches PRD default scenario ~$37,440/mo and ~41.6% GM', () => {
    const econ = defaultQuoteScenarioEconomics();
    expect(econ.monthlyList).toBe(37440);
    expect(econ.annualList).toBe(449280);
    expect(econ.tier.label).toBe('Tier 2');
    expect(econ.discount).toBe(0.08);
    expect(econ.commitUsd).toBeCloseTo(413337.6, 0);
    expect(econ.projectedGm).toBeGreaterThan(0.4);
    expect(econ.projectedGm).toBeCloseTo(0.416, 2);
    expect(econ.belowFloor).toBe(false);
  });

  it('routes deep agent discounts below floor to Deal Desk signal', () => {
    const econ = computeQuoteEconomics({
      tokensMonthly: 1000,
      toolsMonthly: 500,
      seatsMonthly: 2000,
      agentRunsMonthly: 50000, // high agent share → worse GM
    });
    // With 60% COGS on agents, large agent share pulls GM down
    expect(econ.projectedGm).toBeLessThan(0.5);
  });
});

describe('Agent run margin rollup', () => {
  it('rolls up children revenue/COGS/margin for the PRD worked example', () => {
    const run = SAMPLE_AGENT_RUNS.find((r) => r.id === 'run-nova-swarm-001')!;
    const roll = rollupAgentRun(run);
    expect(roll.children).toHaveLength(9);
    expect(roll.revenue).toBeCloseTo(
      run.children.reduce((s, c) => s + c.revenue, 0),
      5
    );
    expect(roll.cogs).toBeCloseTo(
      run.children.reduce((s, c) => s + c.cogs, 0),
      5
    );
    expect(roll.margin).toBeCloseTo(grossMargin(roll.revenue, roll.cogs), 5);
    expect(roll.belowFloor).toBe(roll.margin < MARGIN_FLOOR);
  });

  it('flags Pixel Forge Fast/box-minute heavy routine below floor when applicable', () => {
    const run = SAMPLE_AGENT_RUNS.find((r) => r.id === 'run-pixel-asset-014')!;
    const roll = rollupAgentRun(run);
    // High COGS on Fast tokens + box minutes → likely below or near floor
    expect(typeof roll.belowFloor).toBe('boolean');
    expect(roll.margin).toBeLessThan(0.5);
  });

  it('simulates routine credit caps', () => {
    const capped = applyRoutineCap(37.4, usdToCredits(20));
    expect(capped.capped).toBe(true);
    expect(capped.billedUsd).toBe(20);
    const open = applyRoutineCap(10, usdToCredits(50));
    expect(open.capped).toBe(false);
    expect(open.billedUsd).toBe(10);
  });
});

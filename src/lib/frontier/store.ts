'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  AgentRun,
  FrontierAccount,
  FrontierInvoice,
  FrontierQuote,
  ModelRateCard,
  QuoteApprovalStatus,
  ToolPrice,
} from './types';
import {
  MODEL_RATE_CARDS,
  SAMPLE_ACCOUNTS,
  SAMPLE_AGENT_RUNS,
  SAMPLE_INVOICES,
  SAMPLE_QUOTE,
  TOOL_PRICES,
  PRICE_BOOK_VERSIONS,
} from './data';
import { computeQuoteEconomics, type QuoteEconomics } from './pricing';

interface FrontierState {
  modelRates: ModelRateCard[];
  toolPrices: ToolPrice[];
  activePriceBookId: string;
  draftEffectiveDate: string;

  accounts: FrontierAccount[];
  selectedAccountId: string;
  agentRuns: AgentRun[];
  quote: FrontierQuote;
  invoices: FrontierInvoice[];

  /** Live quote builder inputs (monthly list $) */
  quoteTokensMonthly: number;
  quoteToolsMonthly: number;
  quoteSeatsMonthly: number;
  quoteAgentRunsMonthly: number;

  updateModelRate: (
    id: string,
    patch: Partial<ModelRateCard['rates']> & { cogsPatch?: Partial<ModelRateCard['cogs']> }
  ) => void;
  updateModelCogs: (id: string, patch: Partial<ModelRateCard['cogs']>) => void;
  updateToolPrice: (id: string, listPrice: number, cogs?: number) => void;
  setActivePriceBookId: (id: string) => void;
  setDraftEffectiveDate: (date: string) => void;

  selectAccount: (id: string) => void;
  updateAutoTopUp: (
    accountId: string,
    patch: Partial<FrontierAccount['autoTopUp']>
  ) => void;
  updateRoutineCap: (
    accountId: string,
    routineId: string,
    capCredits: number
  ) => void;

  setAgentRunCap: (runId: string, capCredits: number | null) => void;

  updateQuoteSeats: (seats: FrontierQuote['seats']) => void;
  setQuoteEconomicsInputs: (patch: {
    tokensMonthly?: number;
    toolsMonthly?: number;
    seatsMonthly?: number;
    agentRunsMonthly?: number;
  }) => void;
  setQuoteStatus: (status: QuoteApprovalStatus, routineCapCondition?: string | null) => void;
  getQuoteEconomics: () => QuoteEconomics;
}

function seatsMonthlyFromQuote(seats: FrontierQuote['seats']): number {
  return seats.reduce((s, line) => s + line.quantity * line.unitPrice, 0);
}

export const useFrontierStore = create<FrontierState>()(
  persist(
    (set, get) => ({
      modelRates: MODEL_RATE_CARDS.map((m) => ({
        ...m,
        rates: { ...m.rates },
        cogs: { ...m.cogs },
      })),
      toolPrices: TOOL_PRICES.map((t) => ({ ...t })),
      activePriceBookId: PRICE_BOOK_VERSIONS[0]!.id,
      draftEffectiveDate: PRICE_BOOK_VERSIONS[1]!.effectiveDate,

      accounts: SAMPLE_ACCOUNTS.map((a) => ({
        ...a,
        wallets: a.wallets.map((w) => ({ ...w })),
        seats: { ...a.seats },
        surfaces: [...a.surfaces],
        autoTopUp: { ...a.autoTopUp },
        routineCaps: a.routineCaps.map((r) => ({ ...r })),
      })),
      selectedAccountId: SAMPLE_ACCOUNTS[0]!.id,
      agentRuns: SAMPLE_AGENT_RUNS.map((r) => ({
        ...r,
        children: r.children.map((c) => ({ ...c })),
        simulatedCapCredits: null,
      })),
      quote: {
        ...SAMPLE_QUOTE,
        seats: SAMPLE_QUOTE.seats.map((s) => ({ ...s })),
      },
      invoices: SAMPLE_INVOICES,

      quoteTokensMonthly: 4940,
      quoteToolsMonthly: 1000,
      quoteSeatsMonthly: seatsMonthlyFromQuote(SAMPLE_QUOTE.seats),
      quoteAgentRunsMonthly: 21000,

      updateModelRate: (id, patch) =>
        set((state) => ({
          modelRates: state.modelRates.map((m) =>
            m.id === id
              ? {
                  ...m,
                  rates: { ...m.rates, ...patch },
                  cogs: patch.cogsPatch ? { ...m.cogs, ...patch.cogsPatch } : m.cogs,
                }
              : m
          ),
        })),

      updateModelCogs: (id, patch) =>
        set((state) => ({
          modelRates: state.modelRates.map((m) =>
            m.id === id ? { ...m, cogs: { ...m.cogs, ...patch } } : m
          ),
        })),

      updateToolPrice: (id, listPrice, cogs) =>
        set((state) => ({
          toolPrices: state.toolPrices.map((t) =>
            t.id === id
              ? { ...t, listPrice, cogs: cogs != null ? cogs : t.cogs }
              : t
          ),
        })),

      setActivePriceBookId: (id) => set({ activePriceBookId: id }),
      setDraftEffectiveDate: (date) => set({ draftEffectiveDate: date }),

      selectAccount: (id) => set({ selectedAccountId: id }),

      updateAutoTopUp: (accountId, patch) =>
        set((state) => ({
          accounts: state.accounts.map((a) =>
            a.id === accountId ? { ...a, autoTopUp: { ...a.autoTopUp, ...patch } } : a
          ),
        })),

      updateRoutineCap: (accountId, routineId, capCredits) =>
        set((state) => ({
          accounts: state.accounts.map((a) =>
            a.id === accountId
              ? {
                  ...a,
                  routineCaps: a.routineCaps.map((r) =>
                    r.routineId === routineId ? { ...r, capCredits } : r
                  ),
                }
              : a
          ),
        })),

      setAgentRunCap: (runId, capCredits) =>
        set((state) => ({
          agentRuns: state.agentRuns.map((r) =>
            r.id === runId ? { ...r, simulatedCapCredits: capCredits } : r
          ),
        })),

      updateQuoteSeats: (seats) =>
        set({
          quote: { ...get().quote, seats },
          quoteSeatsMonthly: seatsMonthlyFromQuote(seats),
        }),

      setQuoteEconomicsInputs: (patch) =>
        set((state) => ({
          quoteTokensMonthly: patch.tokensMonthly ?? state.quoteTokensMonthly,
          quoteToolsMonthly: patch.toolsMonthly ?? state.quoteToolsMonthly,
          quoteSeatsMonthly: patch.seatsMonthly ?? state.quoteSeatsMonthly,
          quoteAgentRunsMonthly: patch.agentRunsMonthly ?? state.quoteAgentRunsMonthly,
        })),

      setQuoteStatus: (status, routineCapCondition) =>
        set((state) => ({
          quote: {
            ...state.quote,
            status,
            routineCapCondition:
              routineCapCondition !== undefined
                ? routineCapCondition
                : state.quote.routineCapCondition,
          },
        })),

      getQuoteEconomics: () => {
        const s = get();
        return computeQuoteEconomics({
          tokensMonthly: s.quoteTokensMonthly,
          toolsMonthly: s.quoteToolsMonthly,
          seatsMonthly: s.quoteSeatsMonthly,
          agentRunsMonthly: s.quoteAgentRunsMonthly,
        });
      },
    }),
    {
      name: 'frontier-monetization-demo',
      partialize: (state) => ({
        modelRates: state.modelRates,
        toolPrices: state.toolPrices,
        activePriceBookId: state.activePriceBookId,
        draftEffectiveDate: state.draftEffectiveDate,
        selectedAccountId: state.selectedAccountId,
        quote: state.quote,
        quoteTokensMonthly: state.quoteTokensMonthly,
        quoteToolsMonthly: state.quoteToolsMonthly,
        quoteSeatsMonthly: state.quoteSeatsMonthly,
        quoteAgentRunsMonthly: state.quoteAgentRunsMonthly,
        agentRuns: state.agentRuns.map((r) => ({
          id: r.id,
          simulatedCapCredits: r.simulatedCapCredits,
        })),
      }),
      merge: (persisted, current) => {
        const p = persisted as Partial<FrontierState> | undefined;
        if (!p) return current;
        const mergedRuns = current.agentRuns.map((r) => {
          const saved = p.agentRuns?.find((x: { id: string }) => x.id === r.id) as
            | { simulatedCapCredits?: number | null }
            | undefined;
          return saved
            ? { ...r, simulatedCapCredits: saved.simulatedCapCredits ?? null }
            : r;
        });
        return {
          ...current,
          ...p,
          accounts: current.accounts,
          invoices: current.invoices,
          agentRuns: mergedRuns,
          modelRates: p.modelRates ?? current.modelRates,
          toolPrices: p.toolPrices ?? current.toolPrices,
          quote: p.quote ?? current.quote,
        };
      },
    }
  )
);

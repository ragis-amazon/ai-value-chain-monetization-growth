'use client';

import { create, type StoreApi, type UseBoundStore } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CompanyId, HybridQuote, ModelCogsRow, QuoteStatus, ToolMeter } from './types';
import { MODEL_COGS, SAMPLE_QUOTES, TOOL_METERS } from './data';
import { computeQuoteEconomics, type QuoteEconomics } from './pricing';

export interface AiAppsState {
  company: CompanyId;
  toolMeters: ToolMeter[];
  modelCogs: ModelCogsRow[];
  updateToolMeter: (id: string, listPrice: number, cogs?: number) => void;
  updateModelCogs: (id: string, patch: Partial<ModelCogsRow>) => void;
  quotes: HybridQuote[];
  activeQuoteId: string;
  setQuoteStatus: (id: string, status: QuoteStatus, condition?: string | null) => void;
  updateQuoteSeats: (
    id: string,
    seats: HybridQuote['seats'],
    overageEstimateMonthly?: number
  ) => void;
  getQuoteEconomics: (id: string) => QuoteEconomics;
  overageSimRequest: number;
  setOverageSimRequest: (n: number) => void;
}

export type AiAppsStore = UseBoundStore<StoreApi<AiAppsState>>;

function cloneQuotes(company: CompanyId): HybridQuote[] {
  return SAMPLE_QUOTES.filter((q) => q.company === company).map((q) => ({
    ...q,
    seats: q.seats.map((s) => ({ ...s })),
  }));
}

export function createAiAppsStore(company: CompanyId, persistName: string): AiAppsStore {
  const quotes = cloneQuotes(company);
  const usageCogsRatio = company === 'perplexity' ? 0.34 : 0.39;

  return create<AiAppsState>()(
    persist(
      (set, get) => ({
        company,
        toolMeters: TOOL_METERS.filter((t) => t.company === company).map((t) => ({ ...t })),
        modelCogs: MODEL_COGS.filter((m) => m.company === company).map((m) => ({ ...m })),

        updateToolMeter: (id, listPrice, cogs) =>
          set((s) => ({
            toolMeters: s.toolMeters.map((t) =>
              t.id === id ? { ...t, listPrice, cogs: cogs ?? t.cogs } : t
            ),
          })),

        updateModelCogs: (id, patch) =>
          set((s) => ({
            modelCogs: s.modelCogs.map((m) => (m.id === id ? { ...m, ...patch } : m)),
          })),

        quotes,
        activeQuoteId: quotes[0]?.id ?? '',

        setQuoteStatus: (id, status, condition) =>
          set((s) => ({
            quotes: s.quotes.map((q) =>
              q.id === id
                ? {
                    ...q,
                    status,
                    condition: condition !== undefined ? condition : q.condition,
                  }
                : q
            ),
          })),

        updateQuoteSeats: (id, seats, overageEstimateMonthly) =>
          set((s) => ({
            quotes: s.quotes.map((q) =>
              q.id === id
                ? {
                    ...q,
                    seats,
                    overageEstimateMonthly:
                      overageEstimateMonthly ?? q.overageEstimateMonthly,
                  }
                : q
            ),
          })),

        getQuoteEconomics: (id) => {
          const q = get().quotes.find((x) => x.id === id) ?? get().quotes[0]!;
          return computeQuoteEconomics({
            seatLines: q.seats,
            poolCommitMonthly: q.poolCommitMonthly,
            overageEstimateMonthly: q.overageEstimateMonthly,
            usageCogsRatio,
            seatCogsRatio: 0.3,
          });
        },

        overageSimRequest: 100,
        setOverageSimRequest: (n) => set({ overageSimRequest: n }),
      }),
      {
        name: persistName,
        partialize: (s) => ({
          toolMeters: s.toolMeters,
          modelCogs: s.modelCogs,
          quotes: s.quotes,
          activeQuoteId: s.activeQuoteId,
          overageSimRequest: s.overageSimRequest,
        }),
      }
    )
  );
}

export const usePerplexityStore = createAiAppsStore(
  'perplexity',
  'perplexity-monetization-demo'
);
export const useCognitionStore = createAiAppsStore('cognition', 'cognition-monetization-demo');

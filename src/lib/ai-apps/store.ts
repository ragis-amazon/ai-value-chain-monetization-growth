'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  CompanyId,
  HybridQuote,
  ModelCogsRow,
  QuoteStatus,
  ToolMeter,
} from './types';
import {
  MODEL_COGS,
  SAMPLE_QUOTES,
  TOOL_METERS,
} from './data';
import { computeQuoteEconomics, type QuoteEconomics } from './pricing';

interface AiAppsState {
  company: CompanyId;
  setCompany: (c: CompanyId) => void;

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

export const useAiAppsStore = create<AiAppsState>()(
  persist(
    (set, get) => ({
      company: 'perplexity',
      setCompany: (c) => {
        const quotes = get().quotes;
        const match = quotes.find((q) => q.company === c);
        set({
          company: c,
          activeQuoteId: match?.id ?? get().activeQuoteId,
        });
      },

      toolMeters: TOOL_METERS.map((t) => ({ ...t })),
      modelCogs: MODEL_COGS.map((m) => ({ ...m })),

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

      quotes: SAMPLE_QUOTES.map((q) => ({
        ...q,
        seats: q.seats.map((s) => ({ ...s })),
      })),
      activeQuoteId: SAMPLE_QUOTES[0]!.id,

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
          usageCogsRatio: q.company === 'perplexity' ? 0.34 : 0.39,
          seatCogsRatio: 0.3,
        });
      },

      overageSimRequest: 100,
      setOverageSimRequest: (n) => set({ overageSimRequest: n }),
    }),
    {
      name: 'ai-apps-monetization-demo',
      partialize: (s) => ({
        company: s.company,
        toolMeters: s.toolMeters,
        modelCogs: s.modelCogs,
        quotes: s.quotes,
        activeQuoteId: s.activeQuoteId,
        overageSimRequest: s.overageSimRequest,
      }),
    }
  )
);

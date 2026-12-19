'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { GpuSku, HybridQuote, QuoteStatus, TokenFactoryModel } from './types';
import { GPU_SKUS, SAMPLE_QUOTES, TOKEN_MODELS } from './data';
import {
  computeQuoteEconomics,
  onDemandRate,
  simulateBurst,
  type BurstSimResult,
  type QuoteEconomics,
} from './pricing';

interface NebiusState {
  gpuSkus: GpuSku[];
  tokenModels: TokenFactoryModel[];
  updateGpuSku: (
    id: string,
    patch: Partial<Pick<GpuSku, 'onDemand' | 'spotFloor' | 'cogsPerGpuHour'>>
  ) => void;
  updateTokenModel: (id: string, patch: Partial<TokenFactoryModel>) => void;

  quotes: HybridQuote[];
  activeQuoteId: string;
  setQuoteStatus: (id: string, status: QuoteStatus, condition?: string | null) => void;
  updateQuote: (id: string, patch: Partial<HybridQuote>) => void;
  getQuoteEconomics: (id?: string) => QuoteEconomics;

  burstSimHours: number;
  burstSimSpotShare: number;
  setBurstSimHours: (n: number) => void;
  setBurstSimSpotShare: (n: number) => void;
  getBurstSim: (quoteId?: string) => BurstSimResult;
}

function cloneQuotes(): HybridQuote[] {
  return SAMPLE_QUOTES.map((q) => ({
    ...q,
    gpuLines: q.gpuLines.map((l) => ({ ...l })),
  }));
}

function skuCogs(skus: GpuSku[], platform: HybridQuote['platform']): number {
  return skus.find((s) => s.platform === platform)?.cogsPerGpuHour ?? 2.4;
}

function skuOnDemand(skus: GpuSku[], platform: HybridQuote['platform']): number {
  const sku = skus.find((s) => s.platform === platform);
  if (sku?.onDemand != null) return sku.onDemand;
  try {
    return onDemandRate(platform);
  } catch {
    return 5.4;
  }
}

export const useNebiusStore = create<NebiusState>()(
  persist(
    (set, get) => ({
      gpuSkus: GPU_SKUS.map((s) => ({ ...s, regions: [...s.regions] })),
      tokenModels: TOKEN_MODELS.map((m) => ({ ...m })),

      updateGpuSku: (id, patch) =>
        set((s) => ({
          gpuSkus: s.gpuSkus.map((g) => (g.id === id ? { ...g, ...patch } : g)),
        })),

      updateTokenModel: (id, patch) =>
        set((s) => ({
          tokenModels: s.tokenModels.map((m) => (m.id === id ? { ...m, ...patch } : m)),
        })),

      quotes: cloneQuotes(),
      activeQuoteId: SAMPLE_QUOTES[0]?.id ?? '',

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

      updateQuote: (id, patch) =>
        set((s) => ({
          quotes: s.quotes.map((q) => (q.id === id ? { ...q, ...patch } : q)),
        })),

      getQuoteEconomics: (id) => {
        const s = get();
        const q = s.quotes.find((x) => x.id === (id ?? s.activeQuoteId)) ?? s.quotes[0]!;
        return computeQuoteEconomics({
          reservedGpus: q.reservedGpus,
          onDemandRate: skuOnDemand(s.gpuSkus, q.platform),
          commitDiscount: q.commitDiscount,
          reservationUtilization: q.reservationUtilization,
          burstHoursMonthly: q.burstHoursMonthly,
          spotShare: q.spotShare,
          spotPrice: q.spotPrice,
          burstDiscount: q.burstDiscount,
          storageListMonthly: q.storageListMonthly,
          tokenFactoryListMonthly: q.tokenFactoryListMonthly,
          crossProductDiscount: q.crossProductDiscount,
          prepaymentShare: q.prepaymentShare,
          termMonths: q.termMonths,
          gpuCogsPerHour: skuCogs(s.gpuSkus, q.platform),
        });
      },

      burstSimHours: 20_000,
      burstSimSpotShare: 0.6,
      setBurstSimHours: (n) => set({ burstSimHours: n }),
      setBurstSimSpotShare: (n) => set({ burstSimSpotShare: n }),

      getBurstSim: (quoteId) => {
        const s = get();
        const q = s.quotes.find((x) => x.id === (quoteId ?? s.activeQuoteId)) ?? s.quotes[0]!;
        const reservedGpuHours = q.reservedGpus * 730;
        const usedReservedHours = reservedGpuHours * q.reservationUtilization;
        return simulateBurst({
          reservedGpuHours,
          usedReservedHours,
          extraHours: s.burstSimHours,
          spotShare: s.burstSimSpotShare,
          spotPrice: q.spotPrice,
          onDemandRate: skuOnDemand(s.gpuSkus, q.platform),
          burstDiscount: q.burstDiscount,
        });
      },
    }),
    {
      name: 'nebius-monetization-demo',
      partialize: (s) => ({
        gpuSkus: s.gpuSkus,
        tokenModels: s.tokenModels,
        quotes: s.quotes,
        activeQuoteId: s.activeQuoteId,
        burstSimHours: s.burstSimHours,
        burstSimSpotShare: s.burstSimSpotShare,
      }),
    }
  )
);

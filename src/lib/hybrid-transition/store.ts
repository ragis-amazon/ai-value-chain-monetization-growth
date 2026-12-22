'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CompanyId, PackagingModelId } from './types';
import {
  asc606For,
  creditsFor,
  marginAccountsFor,
  quotesFor,
  shadowRowsFor,
  stackFor,
} from './data';
import { simulateModelSwap } from './pricing';

interface HybridTransitionState {
  companyId: CompanyId;
  setCompanyId: (id: CompanyId) => void;

  openWeightSharePct: number;
  setOpenWeightSharePct: (n: number) => void;

  packagingModelId: PackagingModelId;
  setPackagingModelId: (id: PackagingModelId) => void;

  softAlertPct: number;
  hardGraceMode: boolean;
  setSoftAlertPct: (n: number) => void;
  setHardGraceMode: (v: boolean) => void;

  creditExchangeUsd: number;
  workflowCredits: number;
  setCreditExchangeUsd: (n: number) => void;
  setWorkflowCredits: (n: number) => void;

  marginRows: () => ReturnType<typeof marginAccountsFor>;
  creditRows: () => ReturnType<typeof creditsFor>;
  quoteRows: () => ReturnType<typeof quotesFor>;
  shadowRows: () => ReturnType<typeof shadowRowsFor>;
  asc606Rows: () => ReturnType<typeof asc606For>;
  stackRows: () => ReturnType<typeof stackFor>;
  modelSwap: () => ReturnType<typeof simulateModelSwap>;
}

export const useHybridTransitionStore = create<HybridTransitionState>()(
  persist(
    (set, get) => ({
      companyId: 'atlassian',
      setCompanyId: (id) => set({ companyId: id }),

      openWeightSharePct: 40,
      setOpenWeightSharePct: (n) => set({ openWeightSharePct: n }),

      packagingModelId: 'seats_pooled',
      setPackagingModelId: (id) => set({ packagingModelId: id }),

      softAlertPct: 80,
      hardGraceMode: false,
      setSoftAlertPct: (n) => set({ softAlertPct: n }),
      setHardGraceMode: (v) => set({ hardGraceMode: v }),

      creditExchangeUsd: 0.01,
      workflowCredits: 20,
      setCreditExchangeUsd: (n) => set({ creditExchangeUsd: n }),
      setWorkflowCredits: (n) => set({ workflowCredits: n }),

      marginRows: () => marginAccountsFor(get().companyId),
      creditRows: () => creditsFor(get().companyId),
      quoteRows: () => quotesFor(get().companyId),
      shadowRows: () => shadowRowsFor(get().companyId),
      asc606Rows: () => asc606For(get().companyId),
      stackRows: () => stackFor(get().companyId),
      modelSwap: () => simulateModelSwap(marginAccountsFor(get().companyId), get().openWeightSharePct),
    }),
    {
      name: 'hybrid-transition-demo',
      partialize: (s) => ({
        companyId: s.companyId,
        openWeightSharePct: s.openWeightSharePct,
        packagingModelId: s.packagingModelId,
        softAlertPct: s.softAlertPct,
        hardGraceMode: s.hardGraceMode,
        creditExchangeUsd: s.creditExchangeUsd,
        workflowCredits: s.workflowCredits,
      }),
    }
  )
);

export function isCompanyId(value: string | null | undefined): value is CompanyId {
  return value === 'atlassian' || value === 'servicenow' || value === 'asana';
}

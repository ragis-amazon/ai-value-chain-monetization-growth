import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  Price,
  Plan,
  AddOn,
  Customer,
  Quote,
  Contract,
  UsageEvent,
  CreditLedgerEntry,
  Invoice,
  DemoStep,
  InvoiceLineItem,
  Promotion,
  Bundle,
  DiscountSchedule,
  SpendControl,
  CreditNote,
  RevenueRecognitionEntry,
  SalesforceOpportunity,
  PricingExperiment,
  MarginAnalytics,
  DiscountLeakage,
  Currency,
  PriceChangeLog,
  ApprovalThreshold,
  DiscountFloor,
  CostSettings,
  CustomerUsageRecord,
  DiscountAnalyticsData,
  ProductLaunch,
  OnboardingTrackId,
} from './types';
import {
  CATALOG_PRICES,
  PLANS,
  ADD_ONS,
  SAMPLE_CUSTOMERS,
  DEMO_STEPS,
  calculateEffectivePrice,
  applyCommitDrawdown,
  PROMOTIONS,
  BUNDLES,
  DISCOUNT_SCHEDULES,
  SAMPLE_SPEND_CONTROLS,
  SAMPLE_SF_OPPORTUNITIES,
  PRICING_EXPERIMENTS,
  SAMPLE_MARGIN_ANALYTICS,
  SAMPLE_DISCOUNT_LEAKAGE,
  convertCurrency,
  DEFAULT_APPROVAL_THRESHOLDS,
  DEFAULT_DISCOUNT_FLOORS,
  DEFAULT_COST_SETTINGS,
  SAMPLE_PRICE_CHANGE_LOG,
  SAMPLE_CUSTOMER_USAGE,
  SAMPLE_DISCOUNT_ANALYTICS,
} from './data';
import {
  PRODUCT_LAUNCH_PRESETS,
  createBlankLaunch,
  buildLaunchPrices,
} from './product-launches';
import { emptyOnboardingProgress } from './onboarding';

interface StoreState {
  // Onboarding
  onboardingProgress: Record<OnboardingTrackId, { completedItemIds: string[] }>;
  toggleOnboardingItem: (trackId: OnboardingTrackId, itemId: string) => void;
  resetOnboardingProgress: () => void;
  applyImportedPrices: (prices: Price[]) => void;
  applyImportedCustomers: (
    customers: Customer[],
    contracts: Contract[]
  ) => void;

  // Catalog
  prices: Price[];
  plans: Plan[];
  addOns: AddOn[];
  batchEnabled: boolean;

  // New Product Launch (GTM) workspace
  productLaunches: ProductLaunch[];
  activeLaunchId: string | null;
  
  // P1: Promotions, Bundles, Discount Schedules
  promotions: Promotion[];
  bundles: Bundle[];
  discountSchedules: DiscountSchedule[];
  
  // Customers
  customers: Customer[];
  selectedCustomerId: string | null;
  
  // P1: Spend controls
  spendControls: SpendControl[];
  
  // Quotes
  quotes: Quote[];
  currentQuote: Quote | null;
  
  // Contracts
  contracts: Contract[];
  
  // Usage & Billing
  usageEvents: UsageEvent[];
  creditLedger: CreditLedgerEntry[];
  invoices: Invoice[];
  
  // P1: Credit notes
  creditNotes: CreditNote[];
  
  // P1: Revenue recognition
  revRecEntries: RevenueRecognitionEntry[];
  
  // P1: Salesforce (simulated)
  salesforceOpportunities: SalesforceOpportunity[];
  
  // P1: Pricing experiments
  pricingExperiments: PricingExperiment[];
  
  // P1: Analytics
  marginAnalytics: MarginAnalytics;
  discountLeakage: DiscountLeakage;
  
  // Pricing Admin
  priceChangeLog: PriceChangeLog[];
  approvalThresholds: ApprovalThreshold[];
  discountFloors: DiscountFloor[];
  costSettings: CostSettings;
  customerUsageRecords: CustomerUsageRecord[];
  discountAnalytics: DiscountAnalyticsData;
  draftPrices: Map<string, Price>;
  
  // Demo
  demoSteps: DemoStep[];
  currentStepIndex: number;
  demoMode: boolean;
  
  // Actions - Catalog
  updatePrice: (priceId: string, newAmount: number) => void;
  addBatchPricing: () => void;

  // Actions - Product Launch
  setActiveLaunch: (launchId: string) => void;
  createProductLaunch: () => string;
  updateProductLaunch: (launchId: string, updates: Partial<ProductLaunch>) => void;
  toggleLaunchChecklistItem: (launchId: string, itemId: string) => void;
  publishLaunchToPriceBook: (launchId: string) => void;
  
  // Actions - Pricing Admin
  updatePriceWithLog: (priceId: string, newAmount: number, user: string, note?: string) => void;
  bulkUpdatePrices: (priceIds: string[], percentChange: number, user: string, note?: string) => void;
  saveDraftPrice: (priceId: string, draftPrice: Price) => void;
  publishDraftPrice: (priceId: string, user: string, note?: string) => void;
  discardDraftPrice: (priceId: string) => void;
  updateApprovalThreshold: (thresholdId: string, updates: Partial<ApprovalThreshold>) => void;
  updateDiscountFloor: (floorId: string, updates: Partial<DiscountFloor>) => void;
  addDiscountFloor: (floor: Omit<DiscountFloor, 'id'>) => void;
  updateCostSettings: (updates: Partial<CostSettings>) => void;
  updateGpuCost: (gpuType: string, costPerHour: number, utilization?: number) => void;
  updateTokenServingCost: (model: string, inputCost: number, outputCost: number) => void;
  
  // Actions - Promotions
  togglePromotion: (promoId: string) => void;
  
  // Actions - Customers
  selectCustomer: (customerId: string) => void;
  addCredits: (customerId: string, amount: number, type: 'purchase' | 'promo') => void;
  changePlan: (customerId: string, newPlanId: string) => void;
  
  // Actions - Spend Controls
  updateSpendControl: (controlId: string, updates: Partial<SpendControl>) => void;
  
  // Actions - Quotes
  createQuote: (customerId: string, customerName: string) => void;
  updateQuote: (quote: Quote) => void;
  submitQuoteForApproval: (quoteId: string) => void;
  approveQuote: (quoteId: string, comment?: string) => void;
  rejectQuote: (quoteId: string, comment: string) => void;
  signQuote: (quoteId: string) => void;
  
  // Actions - Credit Notes
  submitCreditNote: (invoiceId: string, amount: number, reason: string) => void;
  approveCreditNote: (creditNoteId: string) => void;
  
  // Actions - Usage & Billing
  addUsageEvent: (event: Omit<UsageEvent, 'id' | 'rated' | 'ratedAmount'>) => void;
  simulateUsage: (
    customerId: string,
    opts?: { inputTokensM?: number; outputTokensM?: number; gpuMinutes?: number }
  ) => void;
  generateInvoice: (customerId: string) => void;
  
  // Actions - Demo
  setDemoMode: (enabled: boolean) => void;
  nextStep: () => void;
  prevStep: () => void;
  goToStep: (index: number) => void;
  completeStep: (stepId: string) => void;
  resetDemo: () => void;
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

const INITIAL_CONTRACTS = [
  {
    id: 'contract-1',
    customerId: 'cust-3',
    quoteId: 'quote-0',
    status: 'active' as const,
    commitAmount: 500000,
    commitUsed: 185000,
    commitTermMonths: 24,
    startDate: '2026-01-01',
    endDate: '2027-12-31',
    discountPercent: 20,
    priceOverrides: [],
    entitlements: PLANS.find((p) => p.id === 'enterprise')?.entitlements ?? [],
    reservedCapacity: [
      {
        id: 'rc-1',
        customerId: 'cust-3',
        gpuType: 'H100',
        region: 'us-east',
        count: 8,
        termMonths: 24,
        monthlyFee: 4680 * 8,
        startDate: '2026-01-01',
        endDate: '2027-12-31',
        utilizationPercent: 77.5,
        burstUsage: 1200,
        priority: 'P1' as const,
      },
    ],
  },
  {
    id: 'contract-2',
    customerId: 'cust-2',
    quoteId: 'quote-df',
    status: 'active' as const,
    commitAmount: 10000,
    commitUsed: 8500,
    commitTermMonths: 12,
    startDate: '2026-06-01',
    endDate: '2027-05-31',
    discountPercent: 5,
    priceOverrides: [],
    entitlements: PLANS.find((p) => p.id === 'pro')?.entitlements ?? [],
    reservedCapacity: [],
  },
  {
    id: 'contract-3',
    customerId: 'cust-5',
    quoteId: 'quote-ts',
    status: 'active' as const,
    commitAmount: 50000,
    commitUsed: 12000,
    commitTermMonths: 12,
    startDate: '2026-09-01',
    endDate: '2027-03-31',
    discountPercent: 8,
    priceOverrides: [],
    entitlements: PLANS.find((p) => p.id === 'pro')?.entitlements ?? [],
    reservedCapacity: [],
  },
  {
    id: 'contract-4',
    customerId: 'cust-8',
    quoteId: 'quote-orbit',
    status: 'active' as const,
    commitAmount: 75000,
    commitUsed: 30000,
    commitTermMonths: 12,
    startDate: '2026-04-01',
    endDate: '2027-03-31',
    discountPercent: 10,
    priceOverrides: [],
    entitlements: [],
    reservedCapacity: [],
  },
  {
    id: 'contract-5',
    customerId: 'cust-9',
    quoteId: 'quote-helix',
    status: 'active' as const,
    commitAmount: 250000,
    commitUsed: 90000,
    commitTermMonths: 24,
    startDate: '2026-02-01',
    endDate: '2028-01-31',
    discountPercent: 15,
    priceOverrides: [],
    entitlements: [],
    reservedCapacity: [],
  },
  {
    id: 'contract-6',
    customerId: 'cust-11',
    quoteId: 'quote-nw',
    status: 'active' as const,
    commitAmount: 400000,
    commitUsed: 210000,
    commitTermMonths: 24,
    startDate: '2026-12-01',
    endDate: '2027-11-30',
    discountPercent: 18,
    priceOverrides: [],
    entitlements: [],
    reservedCapacity: [],
  },
  {
    id: 'contract-7',
    customerId: 'cust-13',
    quoteId: 'quote-summit',
    status: 'active' as const,
    commitAmount: 60000,
    commitUsed: 22000,
    commitTermMonths: 12,
    startDate: '2026-07-15',
    endDate: '2027-07-14',
    discountPercent: 8,
    priceOverrides: [],
    entitlements: [],
    reservedCapacity: [],
  },
  {
    id: 'contract-8',
    customerId: 'cust-14',
    quoteId: 'quote-atlas',
    status: 'active' as const,
    commitAmount: 1000000,
    commitUsed: 420000,
    commitTermMonths: 36,
    startDate: '2026-01-15',
    endDate: '2028-12-31',
    discountPercent: 22,
    priceOverrides: [],
    entitlements: [],
    reservedCapacity: [],
  },
];

const INITIAL_LEDGER: CreditLedgerEntry[] = [
  {
    id: 'led-1',
    customerId: 'cust-1',
    type: 'purchase',
    amount: 500,
    balance: 500,
    description: 'Initial credit purchase',
    // Noon UTC ISO; UI formats via formatDate() (UTC) for hydration-safe display
    timestamp: '2026-06-01T12:00:00Z',
    debitAccount: 'Cash',
    creditAccount: 'Customer Credits',
  },
  {
    id: 'led-2',
    customerId: 'cust-2',
    type: 'purchase',
    amount: 2500,
    balance: 2500,
    description: 'Pro plan credit pack',
    timestamp: '2026-03-15T12:00:00Z',
    debitAccount: 'Cash',
    creditAccount: 'Customer Credits',
  },
  {
    id: 'led-3',
    customerId: 'cust-3',
    type: 'grant',
    amount: 150000,
    balance: 150000,
    description: 'Enterprise commit prepayment',
    timestamp: '2026-01-01T12:00:00Z',
    debitAccount: 'Cash',
    creditAccount: 'Customer Credits',
  },
];

const SEEDED_MEGACORP_QUOTE: Quote = {
  id: 'quote-megacorp-seed',
  customerId: 'cust-3',
  customerName: 'MegaCorp Enterprise',
  status: 'pending_approval',
  lineItems: [
    {
      id: 'qli-seed-1',
      type: 'reserved',
      productFamily: 'reserved',
      priceId: 'gpu-h100',
      sku: 'gpu-h100',
      name: 'H100 Dedicated Inference (8× reserved)',
      quantity: 8,
      unit: '/min',
      termMonths: 24,
      listPrice: 4680,
      discountPercent: 25,
      netPrice: 3510,
      total: 280800,
      cogs: 1800,
      margin: 48.7,
    },
    {
      id: 'qli-seed-2',
      type: 'product',
      productFamily: 'model_apis',
      priceId: 'model-glm53-in',
      sku: 'model-glm53-in',
      name: 'GLM-5.3 Input Tokens',
      quantity: 100,
      unit: '/1M tokens',
      termMonths: 24,
      listPrice: 0.8,
      discountPercent: 25,
      netPrice: 0.6,
      total: 120000,
      cogs: 0.2,
      margin: 66.7,
    },
    {
      id: 'qli-seed-3',
      type: 'product',
      productFamily: 'model_apis',
      priceId: 'model-glm53-out',
      sku: 'model-glm53-out',
      name: 'GLM-5.3 Output Tokens',
      quantity: 40,
      unit: '/1M tokens',
      termMonths: 24,
      listPrice: 2.4,
      discountPercent: 25,
      netPrice: 1.8,
      total: 144000,
      cogs: 0.6,
      margin: 66.7,
    },
  ],
  commitAmount: 500000,
  commitTermMonths: 24,
  discountPercent: 25,
  reservedGPUs: [{ type: 'H100', count: 8, region: 'us-east' }],
  totalContractValue: 544800,
  marginPercent: 32,
  approvalRequired: true,
  approvalReason: 'Blended discount 25% exceeds manager threshold; estimated margin 32% is under the 35% floor',
  createdAt: '2026-12-01T10:00:00Z',
};

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      // Initial State
      onboardingProgress: emptyOnboardingProgress(),
      prices: [...CATALOG_PRICES],
      plans: [...PLANS],
      addOns: [...ADD_ONS],
      batchEnabled: false,
      productLaunches: PRODUCT_LAUNCH_PRESETS.map((l) => ({
        ...l,
        checklist: l.checklist.map((c) => ({ ...c })),
        packaging: {
          ...l.packaging,
          planIntegrations: l.packaging.planIntegrations.map((p) => ({ ...p })),
        },
        rollout: l.rollout.map((r) => ({ ...r })),
        gtm: { ...l.gtm, targetSegments: [...l.gtm.targetSegments] },
        metrics: { ...l.metrics },
        definition: { ...l.definition },
        pricing: { ...l.pricing },
      })),
      activeLaunchId: PRODUCT_LAUNCH_PRESETS[0]?.id ?? null,
      promotions: [...PROMOTIONS],
      bundles: [...BUNDLES],
      discountSchedules: [...DISCOUNT_SCHEDULES],
      customers: [...SAMPLE_CUSTOMERS],
      selectedCustomerId: SAMPLE_CUSTOMERS[0]?.id ?? null,
      spendControls: [...SAMPLE_SPEND_CONTROLS],
      quotes: [SEEDED_MEGACORP_QUOTE],
      currentQuote: null,
      contracts: [...INITIAL_CONTRACTS],
      usageEvents: [],
      creditLedger: [...INITIAL_LEDGER],
      invoices: [],
      creditNotes: [],
      revRecEntries: [],
      salesforceOpportunities: [...SAMPLE_SF_OPPORTUNITIES],
      pricingExperiments: [...PRICING_EXPERIMENTS],
      marginAnalytics: SAMPLE_MARGIN_ANALYTICS,
      discountLeakage: SAMPLE_DISCOUNT_LEAKAGE,
      
      // Pricing Admin initial state
      priceChangeLog: [...SAMPLE_PRICE_CHANGE_LOG],
      approvalThresholds: [...DEFAULT_APPROVAL_THRESHOLDS],
      discountFloors: [...DEFAULT_DISCOUNT_FLOORS],
      costSettings: { ...DEFAULT_COST_SETTINGS },
      customerUsageRecords: [...SAMPLE_CUSTOMER_USAGE],
      discountAnalytics: { ...SAMPLE_DISCOUNT_ANALYTICS },
      draftPrices: new Map(),
      
      demoSteps: [...DEMO_STEPS],
      currentStepIndex: 0,
      demoMode: true,

      toggleOnboardingItem: (trackId, itemId) => {
        set((state) => {
          const current = state.onboardingProgress[trackId]?.completedItemIds ?? [];
          const completedItemIds = current.includes(itemId)
            ? current.filter((id) => id !== itemId)
            : [...current, itemId];
          return {
            onboardingProgress: {
              ...state.onboardingProgress,
              [trackId]: { completedItemIds },
            },
          };
        });
      },

      resetOnboardingProgress: () => {
        set({ onboardingProgress: emptyOnboardingProgress() });
      },

      applyImportedPrices: (imported) => {
        set((state) => ({
          prices: [...imported, ...state.prices.filter((p) => !imported.some((i) => i.sku === p.sku))],
        }));
      },

      applyImportedCustomers: (customers, contracts) => {
        set((state) => {
          const ids = new Set(customers.map((c) => c.id));
          const emails = new Set(customers.map((c) => c.email.toLowerCase()));
          const keptCustomers = state.customers.filter(
            (c) => !ids.has(c.id) && !emails.has(c.email.toLowerCase())
          );
          const keptContracts = state.contracts.filter(
            (c) => !contracts.some((n) => n.id === c.id || n.customerId === c.customerId)
          );
          return {
            customers: [...keptCustomers, ...customers],
            contracts: [...keptContracts, ...contracts],
            selectedCustomerId: customers[0]?.id ?? state.selectedCustomerId,
          };
        });
      },

      // Catalog Actions
      updatePrice: (priceId, newAmount) => {
        set((state) => ({
          prices: state.prices.map((p) =>
            p.id === priceId ? { ...p, unitAmount: newAmount } : p
          ),
        }));
      },

      addBatchPricing: () => {
        const state = get();
        if (state.batchEnabled) return;
        
        const batchPrices: Price[] = state.prices
          .filter((p) => p.meterId === 'token_input' || p.meterId === 'token_output')
          .map((p) => ({
            ...p,
            id: `${p.id}-batch`,
            name: `${p.name} (Batch)`,
            unitAmount: p.unitAmount * 0.5,
            dimensions: { ...p.dimensions, mode: 'batch' },
            isBaseten: false,
            cogs: p.cogs ? { ...p.cogs, marginPercent: p.cogs.marginPercent + 5 } : undefined,
          }));
        
        const updatedPlans = state.plans.map((plan) => ({
          ...plan,
          entitlements: [
            ...plan.entitlements,
            {
              id: `ent-${plan.id}-batch`,
              featureKey: 'batch_enabled',
              name: 'Batch Inference',
              enabled: true,
            } as const,
            {
              id: `ent-${plan.id}-batch-limit`,
              featureKey: 'batch_queue_limit',
              name: 'Batch Queue Limit',
              limit: plan.id === 'payg' ? 1000000000 : plan.id === 'pro' ? 5000000000 : 50000000000,
              unit: 'tokens',
              enabled: true,
            } as const,
          ],
        }));
        
        set({
          prices: [...state.prices, ...batchPrices],
          plans: updatedPlans,
          batchEnabled: true,
        });
      },

      setActiveLaunch: (launchId) => {
        set({ activeLaunchId: launchId });
      },

      createProductLaunch: () => {
        const id = `launch-${generateId()}`;
        const launch = createBlankLaunch(id);
        set((state) => ({
          productLaunches: [...state.productLaunches, launch],
          activeLaunchId: id,
        }));
        return id;
      },

      updateProductLaunch: (launchId, updates) => {
        set((state) => ({
          productLaunches: state.productLaunches.map((l) =>
            l.id === launchId
              ? {
                  ...l,
                  ...updates,
                  definition: updates.definition ? { ...l.definition, ...updates.definition } : l.definition,
                  pricing: updates.pricing ? { ...l.pricing, ...updates.pricing } : l.pricing,
                  packaging: updates.packaging ? { ...l.packaging, ...updates.packaging } : l.packaging,
                  gtm: updates.gtm ? { ...l.gtm, ...updates.gtm } : l.gtm,
                  metrics: updates.metrics ? { ...l.metrics, ...updates.metrics } : l.metrics,
                }
              : l
          ),
        }));
      },

      toggleLaunchChecklistItem: (launchId, itemId) => {
        set((state) => ({
          productLaunches: state.productLaunches.map((l) =>
            l.id !== launchId
              ? l
              : {
                  ...l,
                  checklist: l.checklist.map((c) =>
                    c.id === itemId ? { ...c, done: !c.done } : c
                  ),
                }
          ),
        }));
      },

      publishLaunchToPriceBook: (launchId) => {
        const state = get();
        const launch = state.productLaunches.find((l) => l.id === launchId);
        if (!launch || launch.publishedToPriceBook) return;

        const isBatch = launch.presetKey === 'batch';
        if (isBatch) {
          get().addBatchPricing();
        } else {
          const newPrices = buildLaunchPrices(launch).filter(
            (p) => !state.prices.some((existing) => existing.id === p.id)
          );
          if (newPrices.length > 0) {
            set({ prices: [...state.prices, ...newPrices] });
          }
        }

        set((s) => ({
          productLaunches: s.productLaunches.map((l) =>
            l.id === launchId
              ? {
                  ...l,
                  publishedToPriceBook: true,
                  status: l.status === 'draft' ? 'alpha' : l.status,
                  // Batch demo polish: mark entire readiness checklist complete on publish
                  checklist: l.checklist.map((c) =>
                    isBatch || c.label.toLowerCase().includes('publish')
                      ? { ...c, done: true }
                      : c
                  ),
                }
              : l
          ),
        }));
        get().completeStep('step-4');
      },

      togglePromotion: (promoId) => {
        set((state) => ({
          promotions: state.promotions.map((p) =>
            p.id === promoId ? { ...p, isActive: !p.isActive } : p
          ),
        }));
      },

      // Pricing Admin Actions
      updatePriceWithLog: (priceId, newAmount, user, note) => {
        set((state) => {
          const price = state.prices.find((p) => p.id === priceId);
          if (!price) return state;
          
          const logEntry: PriceChangeLog = {
            id: generateId(),
            priceId,
            timestamp: new Date().toISOString(),
            user,
            action: 'update',
            field: 'unitAmount',
            oldValue: price.unitAmount,
            newValue: newAmount,
            note,
          };
          
          return {
            prices: state.prices.map((p) =>
              p.id === priceId ? { ...p, unitAmount: newAmount } : p
            ),
            priceChangeLog: [logEntry, ...state.priceChangeLog],
          };
        });
      },

      bulkUpdatePrices: (priceIds, percentChange, user, note) => {
        set((state) => {
          const logs: PriceChangeLog[] = [];
          const updatedPrices = state.prices.map((p) => {
            if (!priceIds.includes(p.id)) return p;
            const newAmount = p.unitAmount * (1 + percentChange / 100);
            logs.push({
              id: generateId(),
              priceId: p.id,
              timestamp: new Date().toISOString(),
              user,
              action: 'bulk_update',
              field: 'unitAmount',
              oldValue: p.unitAmount,
              newValue: newAmount,
              note: note ?? `Bulk ${percentChange > 0 ? '+' : ''}${percentChange}% adjustment`,
            });
            return { ...p, unitAmount: newAmount };
          });
          
          return {
            prices: updatedPrices,
            priceChangeLog: [...logs, ...state.priceChangeLog],
          };
        });
      },

      saveDraftPrice: (priceId, draftPrice) => {
        set((state) => {
          const newDrafts = new Map(state.draftPrices);
          newDrafts.set(priceId, draftPrice);
          return { draftPrices: newDrafts };
        });
      },

      publishDraftPrice: (priceId, user, note) => {
        set((state) => {
          const draft = state.draftPrices.get(priceId);
          if (!draft) return state;
          
          const originalPrice = state.prices.find((p) => p.id === priceId);
          const today = new Date().toISOString().split('T')[0];
          const published: Price = {
            ...draft,
            effectiveFrom: draft.effectiveFrom || today,
          };
          const logEntry: PriceChangeLog = {
            id: generateId(),
            priceId,
            timestamp: new Date().toISOString(),
            user,
            action: 'publish',
            oldValue: originalPrice?.unitAmount,
            newValue: published.unitAmount,
            note: note ?? `Published draft price effective ${today}`,
          };
          
          const newDrafts = new Map(state.draftPrices);
          newDrafts.delete(priceId);
          
          return {
            prices: state.prices.map((p) => (p.id === priceId ? published : p)),
            draftPrices: newDrafts,
            priceChangeLog: [logEntry, ...state.priceChangeLog],
          };
        });
      },

      discardDraftPrice: (priceId) => {
        set((state) => {
          const newDrafts = new Map(state.draftPrices);
          newDrafts.delete(priceId);
          return { draftPrices: newDrafts };
        });
      },

      updateApprovalThreshold: (thresholdId, updates) => {
        set((state) => ({
          approvalThresholds: state.approvalThresholds.map((t) =>
            t.id === thresholdId ? { ...t, ...updates } : t
          ),
        }));
      },

      updateDiscountFloor: (floorId, updates) => {
        set((state) => ({
          discountFloors: state.discountFloors.map((f) =>
            f.id === floorId ? { ...f, ...updates } : f
          ),
        }));
      },

      addDiscountFloor: (floor) => {
        set((state) => ({
          discountFloors: [...state.discountFloors, { ...floor, id: generateId() }],
        }));
      },

      updateCostSettings: (updates) => {
        set((state) => ({
          costSettings: { ...state.costSettings, ...updates },
        }));
      },

      updateGpuCost: (gpuType, costPerHour, utilization) => {
        set((state) => ({
          costSettings: {
            ...state.costSettings,
            gpuCosts: state.costSettings.gpuCosts.map((g) =>
              g.gpuType === gpuType
                ? { ...g, costPerHour, utilization: utilization ?? g.utilization }
                : g
            ),
          },
        }));
      },

      updateTokenServingCost: (model, inputCost, outputCost) => {
        set((state) => ({
          costSettings: {
            ...state.costSettings,
            tokenServingCosts: state.costSettings.tokenServingCosts.map((t) =>
              t.model === model ? { ...t, inputCostPer1M: inputCost, outputCostPer1M: outputCost } : t
            ),
          },
        }));
      },

      // Customer Actions
      selectCustomer: (customerId) => {
        set({ selectedCustomerId: customerId });
      },

      addCredits: (customerId, amount, type) => {
        set((state) => {
          const customer = state.customers.find((c) => c.id === customerId);
          if (!customer) return state;
          
          const newBalance = customer.creditBalance + amount;
          const entry: CreditLedgerEntry = {
            id: generateId(),
            customerId,
            type,
            amount,
            balance: newBalance,
            description: type === 'purchase' ? 'Credit purchase' : 'Promotional credit',
            timestamp: new Date().toISOString(),
            debitAccount: type === 'purchase' ? 'Cash' : 'Marketing Expense',
            creditAccount: 'Customer Credits',
          };
          
          return {
            customers: state.customers.map((c) =>
              c.id === customerId ? { ...c, creditBalance: newBalance } : c
            ),
            creditLedger: [...state.creditLedger, entry],
          };
        });
      },

      changePlan: (customerId, newPlanId) => {
        set((state) => {
          const customer = state.customers.find((c) => c.id === customerId);
          if (!customer) return state;
          
          const planHistory = customer.planHistory ?? [];
          planHistory.push({
            planId: customer.planId,
            changedAt: new Date().toISOString(),
            reason: `Changed to ${newPlanId}`,
          });
          
          return {
            customers: state.customers.map((c) =>
              c.id === customerId ? { ...c, planId: newPlanId, planHistory } : c
            ),
          };
        });
      },

      updateSpendControl: (controlId, updates) => {
        set((state) => ({
          spendControls: state.spendControls.map((sc) =>
            sc.id === controlId ? { ...sc, ...updates } : sc
          ),
        }));
      },

      // Quote Actions
      createQuote: (customerId, customerName) => {
        const quote: Quote = {
          id: generateId(),
          customerId,
          customerName,
          status: 'draft',
          lineItems: [],
          commitAmount: 0,
          commitTermMonths: 12,
          discountPercent: 0,
          totalContractValue: 0,
          marginPercent: 65,
          approvalRequired: false,
          createdAt: new Date().toISOString(),
          usageForecast: [
            { month: 1, amount: 25000 },
            { month: 2, amount: 30000 },
            { month: 3, amount: 35000 },
            { month: 6, amount: 50000 },
            { month: 12, amount: 75000 },
          ],
          dealGuidance: {
            suggestedDiscountMin: 15,
            suggestedDiscountMax: 22,
            comparableDeals: [
              { customerId: 'cust-a', discount: 18, tcv: 950000, won: true },
              { customerId: 'cust-b', discount: 22, tcv: 1100000, won: true },
              { customerId: 'cust-c', discount: 25, tcv: 800000, won: false },
            ],
            confidence: 78,
            priority: 'P2',
          },
        };
        set({ currentQuote: quote });
      },

      updateQuote: (quote) => {
        // Prefer fields already computed by the quote builder (driven by Pricing Admin settings).
        // Fall back to manager threshold from store when approval flags are missing.
        const managerMax = get().approvalThresholds.find((t) => t.tier === 'manager')?.maxDiscount ?? 20;
        const approvalRequired = quote.approvalRequired ?? quote.discountPercent > managerMax;
        const approvalReason = quote.approvalReason
          ?? (approvalRequired ? `Discount of ${quote.discountPercent}% exceeds ${managerMax}% threshold` : undefined);
        const marginPercent = quote.marginPercent ?? Math.round(65 - (quote.discountPercent * 0.5));
        
        set({
          currentQuote: {
            ...quote,
            approvalRequired,
            approvalReason,
            marginPercent,
          },
        });
      },

      submitQuoteForApproval: (quoteId) => {
        set((state) => {
          if (state.currentQuote?.id === quoteId) {
            const quote = {
              ...state.currentQuote,
              status: state.currentQuote.approvalRequired ? 'pending_approval' : 'approved',
            } as Quote;
            return {
              currentQuote: quote,
              quotes: [...state.quotes.filter((q) => q.id !== quoteId), quote],
            };
          }
          return state;
        });
      },

      approveQuote: (quoteId, comment) => {
        const approvedAt = new Date().toISOString();
        set((state) => ({
          quotes: state.quotes.map((q) =>
            q.id === quoteId
              ? {
                  ...q,
                  status: 'approved' as const,
                  approvedAt,
                  ...(comment !== undefined ? { approvalComment: comment } : {}),
                }
              : q
          ),
          currentQuote:
            state.currentQuote?.id === quoteId
              ? {
                  ...state.currentQuote,
                  status: 'approved' as const,
                  approvedAt,
                  ...(comment !== undefined ? { approvalComment: comment } : {}),
                }
              : state.currentQuote,
        }));
      },

      rejectQuote: (quoteId, comment) => {
        const rejectedAt = new Date().toISOString();
        set((state) => ({
          quotes: state.quotes.map((q) =>
            q.id === quoteId
              ? {
                  ...q,
                  status: 'rejected' as const,
                  rejectedAt,
                  approvalComment: comment,
                }
              : q
          ),
          currentQuote:
            state.currentQuote?.id === quoteId
              ? {
                  ...state.currentQuote,
                  status: 'rejected' as const,
                  rejectedAt,
                  approvalComment: comment,
                }
              : state.currentQuote,
        }));
      },

      signQuote: (quoteId) => {
        const state = get();
        const quote = state.quotes.find((q) => q.id === quoteId) || state.currentQuote;
        if (!quote || quote.status !== 'approved') return;
        
        const contract: Contract = {
          id: generateId(),
          customerId: quote.customerId,
          quoteId: quote.id,
          status: 'active',
          commitAmount: quote.commitAmount,
          commitUsed: 0,
          commitTermMonths: quote.commitTermMonths,
          startDate: new Date().toISOString().split('T')[0],
          endDate: new Date(Date.now() + quote.commitTermMonths * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          discountPercent: quote.discountPercent,
          priceOverrides: [],
          entitlements: state.plans.find((p) => p.id === 'enterprise')?.entitlements ?? [],
          reservedCapacity: quote.reservedGPUs?.map((rg, i) => ({
            id: generateId(),
            customerId: quote.customerId,
            gpuType: rg.type,
            region: rg.region || 'us-east',
            count: rg.count,
            termMonths: quote.commitTermMonths,
            monthlyFee: rg.count * 4680,
            startDate: new Date().toISOString().split('T')[0],
            endDate: new Date(Date.now() + quote.commitTermMonths * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            utilizationPercent: 0,
            burstUsage: 0,
            priority: 'P1' as const,
          })),
        };
        
        const creditEntry: CreditLedgerEntry = {
          id: generateId(),
          customerId: quote.customerId,
          type: 'grant',
          amount: quote.commitAmount,
          balance: (state.customers.find((c) => c.id === quote.customerId)?.creditBalance ?? 0) + quote.commitAmount,
          description: `Contract commit: ${quote.commitAmount.toLocaleString('en-US')}`,
          timestamp: new Date().toISOString(),
          recognitionSchedule: Array.from({ length: quote.commitTermMonths }, (_, i) => ({
            date: new Date(Date.now() + i * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            amount: quote.commitAmount / quote.commitTermMonths,
          })),
        };
        
        // Create rev rec entry
        const revRecEntry: RevenueRecognitionEntry = {
          id: generateId(),
          customerId: quote.customerId,
          contractId: contract.id,
          type: 'commit',
          amount: quote.commitAmount,
          recognitionDate: new Date().toISOString().split('T')[0],
          journalEntry: `DR: Deferred Revenue ${quote.commitAmount.toLocaleString('en-US')}\nCR: Contract Liability ${quote.commitAmount.toLocaleString('en-US')}`,
          asc606Schedule: Array.from({ length: quote.commitTermMonths }, (_, i) => ({
            period: `Month ${i + 1}`,
            amount: quote.commitAmount / quote.commitTermMonths,
          })),
          priority: 'P1',
        };
        
        set((state) => ({
          quotes: state.quotes.map((q) =>
            q.id === quoteId
              ? { ...q, status: 'signed' as const, signedAt: new Date().toISOString() }
              : q
          ),
          currentQuote:
            state.currentQuote?.id === quoteId
              ? { ...state.currentQuote, status: 'signed' as const, signedAt: new Date().toISOString() }
              : state.currentQuote,
          contracts: [...state.contracts, contract],
          customers: state.customers.map((c) =>
            c.id === quote.customerId
              ? { ...c, contractId: contract.id, planId: 'enterprise', creditBalance: c.creditBalance + quote.commitAmount }
              : c
          ),
          creditLedger: [...state.creditLedger, creditEntry],
          revRecEntries: [...state.revRecEntries, revRecEntry],
        }));
      },

      submitCreditNote: (invoiceId, amount, reason) => {
        const state = get();
        const invoice = state.invoices.find((i) => i.id === invoiceId);
        if (!invoice) return;
        
        const creditNote: CreditNote = {
          id: generateId(),
          customerId: invoice.customerId,
          invoiceId,
          amount,
          reason,
          status: 'pending',
          requestedAt: new Date().toISOString(),
          priority: 'P1',
        };
        
        set((state) => ({
          creditNotes: [...state.creditNotes, creditNote],
        }));
      },

      approveCreditNote: (creditNoteId) => {
        set((state) => {
          const cn = state.creditNotes.find((c) => c.id === creditNoteId);
          if (!cn) return state;
          
          const customer = state.customers.find((c) => c.id === cn.customerId);
          if (!customer) return state;
          
          const newBalance = customer.creditBalance + cn.amount;
          const ledgerEntry: CreditLedgerEntry = {
            id: generateId(),
            customerId: cn.customerId,
            type: 'credit_note',
            amount: cn.amount,
            balance: newBalance,
            description: `Credit note: ${cn.reason}`,
            timestamp: new Date().toISOString(),
            creditNoteId,
          };
          
          return {
            creditNotes: state.creditNotes.map((c) =>
              c.id === creditNoteId
                ? { ...c, status: 'approved' as const, resolvedAt: new Date().toISOString(), resolvedBy: 'Deal Desk' }
                : c
            ),
            customers: state.customers.map((c) =>
              c.id === cn.customerId ? { ...c, creditBalance: newBalance } : c
            ),
            creditLedger: [...state.creditLedger, ledgerEntry],
          };
        });
      },

      // Usage & Billing Actions
      addUsageEvent: (eventData) => {
        const state = get();
        const customer = state.customers.find((c) => c.id === eventData.customerId);
        if (!customer) return;
        
        const price = state.prices.find((p) => {
          if (p.meterId !== eventData.meterId) return false;
          if (eventData.dimensions) {
            for (const [key, value] of Object.entries(eventData.dimensions)) {
              if (p.dimensions?.[key] && p.dimensions[key] !== value) return false;
            }
          }
          return true;
        });
        
        if (!price) return;
        
        const plan = state.plans.find((p) => p.id === customer.planId);
        const contract = state.contracts.find((c) => c.id === customer.contractId);
        
        const planDiscount = plan?.discounts[0]?.discountPercent ?? 0;
        const contractDiscount = contract?.discountPercent ?? 0;
        const isBatch = eventData.dimensions?.mode === 'batch';
        const batchDiscount = isBatch ? 50 : 0;
        
        const { effectivePrice } = calculateEffectivePrice(
          price.unitAmount,
          planDiscount,
          0,
          contractDiscount,
          batchDiscount
        );
        
        const multiplier = price.unit.includes('1M') ? 1000000 : 1;
        const ratedAmount = (eventData.quantity / multiplier) * effectivePrice;
        
        const event: UsageEvent = {
          id: generateId(),
          ...eventData,
          rated: true,
          ratedAmount,
          aggregatedAt: new Date().toISOString(),
        };
        
        // Update spend control
        const spendControl = state.spendControls.find((sc) => sc.customerId === eventData.customerId);
        if (spendControl) {
          set((state) => ({
            usageEvents: [...state.usageEvents, event],
            spendControls: state.spendControls.map((sc) =>
              sc.customerId === eventData.customerId
                ? { ...sc, currentSpend: sc.currentSpend + ratedAmount }
                : sc
            ),
          }));
        } else {
          set((state) => ({
            usageEvents: [...state.usageEvents, event],
          }));
        }
      },

      simulateUsage: (customerId, opts) => {
        const state = get();
        const customer = state.customers.find((c) => c.id === customerId);
        if (!customer) return;

        const inputTokensM = opts?.inputTokensM ?? 2.5;
        const outputTokensM = opts?.outputTokensM ?? 0.5;
        const gpuMinutes = opts?.gpuMinutes ?? 120;
        const beforeCount = state.usageEvents.length;
        
        const events: Omit<UsageEvent, 'id' | 'rated' | 'ratedAmount'>[] = [
          {
            customerId,
            meterId: 'token_input',
            quantity: inputTokensM * 1e6,
            dimensions: { model: 'glm_5_3', mode: 'realtime' },
            timestamp: new Date().toISOString(),
            attribution: customer.attributionTags,
          },
          {
            customerId,
            meterId: 'token_output',
            quantity: outputTokensM * 1e6,
            dimensions: { model: 'glm_5_3', mode: 'realtime' },
            timestamp: new Date().toISOString(),
            attribution: customer.attributionTags,
          },
          {
            customerId,
            meterId: 'gpu_minute',
            quantity: gpuMinutes,
            dimensions: { gpu: 'H100', region: 'us-east' },
            timestamp: new Date().toISOString(),
            attribution: customer.attributionTags,
          },
        ];
        
        if (state.batchEnabled) {
          events.push({
            customerId,
            meterId: 'token_input',
            quantity: 10000000,
            dimensions: { model: 'glm_5_3', mode: 'batch' },
            timestamp: new Date().toISOString(),
            attribution: customer.attributionTags,
          });
          events.push({
            customerId,
            meterId: 'token_output',
            quantity: 2000000,
            dimensions: { model: 'glm_5_3', mode: 'batch' },
            timestamp: new Date().toISOString(),
            attribution: customer.attributionTags,
          });
        }
        
        events.forEach((event) => get().addUsageEvent(event));

        // Draw down commit against newly rated events
        const after = get();
        const newEvents = after.usageEvents.slice(beforeCount);
        const ratedTotal = newEvents.reduce((sum, e) => sum + (e.ratedAmount ?? 0), 0);
        const contract = after.contracts.find((c) => c.id === customer.contractId);
        if (contract && ratedTotal > 0) {
          const { applied, overage, newUsed } = applyCommitDrawdown(
            contract.commitAmount,
            contract.commitUsed,
            ratedTotal
          );
          const ledgerEntries: CreditLedgerEntry[] = [];
          const customerBalance =
            after.customers.find((c) => c.id === customerId)?.creditBalance ?? 0;

          if (overage > 0) {
            ledgerEntries.push({
              id: generateId(),
              customerId,
              type: 'overage',
              amount: overage,
              balance: customerBalance,
              description: `Commit overage from simulated usage ($${overage.toFixed(2)})`,
              timestamp: new Date().toISOString(),
              debitAccount: 'Accounts Receivable',
              creditAccount: 'Usage Revenue',
            });
          }

          set({
            contracts: after.contracts.map((c) =>
              c.id === contract.id ? { ...c, commitUsed: newUsed } : c
            ),
            creditLedger:
              ledgerEntries.length > 0
                ? [...after.creditLedger, ...ledgerEntries]
                : after.creditLedger,
          });
          void applied;
        }
      },

      generateInvoice: (customerId) => {
        const state = get();
        const customer = state.customers.find((c) => c.id === customerId);
        if (!customer) return;
        
        const plan = state.plans.find((p) => p.id === customer.planId);
        const contract = state.contracts.find((c) => c.id === customer.contractId);
        
        const customerEvents = state.usageEvents.filter(
          (e) => e.customerId === customerId && e.rated
        );
        
        const grouped = new Map<string, { events: UsageEvent[]; totalQty: number; totalAmount: number }>();
        customerEvents.forEach((event) => {
          const key = `${event.meterId}-${JSON.stringify(event.dimensions)}`;
          const existing = grouped.get(key) ?? { events: [], totalQty: 0, totalAmount: 0 };
          existing.events.push(event);
          existing.totalQty += event.quantity;
          existing.totalAmount += event.ratedAmount ?? 0;
          grouped.set(key, existing);
        });
        
        const lineItems: InvoiceLineItem[] = [];
        grouped.forEach((group) => {
          const firstEvent = group.events[0];
          const price = state.prices.find((p) => {
            if (p.meterId !== firstEvent.meterId) return false;
            if (firstEvent.dimensions) {
              for (const [k, v] of Object.entries(firstEvent.dimensions)) {
                if (p.dimensions?.[k] && p.dimensions[k] !== v) return false;
              }
            }
            return true;
          });
          
          if (!price) return;
          
          const isBatch = firstEvent.dimensions?.mode === 'batch';
          const multiplier = price.unit.includes('1M') ? 1000000 : 1;
          const displayQty = group.totalQty / multiplier;
          
          const planDiscount = plan?.discounts[0]?.discountPercent ?? 0;
          const contractDiscount = contract?.discountPercent ?? 0;
          const batchDiscount = isBatch ? 50 : 0;
          
          const { effectivePrice } = calculateEffectivePrice(
            price.unitAmount,
            planDiscount,
            0,
            contractDiscount,
            batchDiscount
          );
          
          const cogs = price.cogs ? (displayQty * price.cogs.cogsPerUnit) : undefined;
          const margin = cogs ? ((group.totalAmount - cogs) / group.totalAmount) * 100 : undefined;
          
          lineItems.push({
            id: generateId(),
            description: `${price.name}${isBatch ? ' (Batch - 50% off)' : ''}`,
            quantity: displayQty,
            unit: price.unit.replace('/', ''),
            unitPrice: effectivePrice,
            listPrice: price.unitAmount,
            planDiscount: planDiscount > 0 ? planDiscount : undefined,
            contractDiscount: contractDiscount > 0 ? contractDiscount : undefined,
            batchDiscount: batchDiscount > 0 ? batchDiscount : undefined,
            finalPrice: effectivePrice,
            total: group.totalAmount,
            usageEventIds: group.events.map((e) => e.id),
            cogs,
            margin,
            attribution: firstEvent.attribution,
          });
        });
        
        const subtotal = lineItems.reduce((sum, item) => sum + item.total, 0);

        // Commit coverage vs overage
        let overageAmount = 0;
        let updatedContracts = state.contracts;
        if (contract) {
          const drawdown = applyCommitDrawdown(contract.commitAmount, contract.commitUsed, subtotal);
          overageAmount = drawdown.overage;
          updatedContracts = state.contracts.map((c) =>
            c.id === contract.id ? { ...c, commitUsed: drawdown.newUsed } : c
          );
          if (overageAmount > 0) {
            lineItems.push({
              id: generateId(),
              description: `Commit overage ($${overageAmount.toFixed(2)} above remaining commit)`,
              quantity: 1,
              unit: 'fee',
              unitPrice: overageAmount,
              listPrice: overageAmount,
              finalPrice: overageAmount,
              total: overageAmount,
            });
          }
        }

        // Credits apply to amounts due after commit coverage (overage / uncovered)
        const amountBeforeCredits = contract ? overageAmount : subtotal;
        const creditsApplied = Math.min(customer.creditBalance, amountBeforeCredits);
        const tax = (amountBeforeCredits - creditsApplied) * 0.0875;
        const total = amountBeforeCredits - creditsApplied + tax;

        const invoiceId = generateId();
        const periodEnd = new Date().toISOString().split('T')[0];
        const periodStart = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        const dueDateObj = new Date(periodEnd);
        dueDateObj.setDate(dueDateObj.getDate() + 30);
        const dueDate = dueDateObj.toISOString().split('T')[0];
        
        const invoice: Invoice = {
          id: invoiceId,
          invoiceNumber: `INV-${invoiceId.slice(0, 8).toUpperCase()}`,
          customerId,
          customerName: customer.name,
          period: {
            start: periodStart,
            end: periodEnd,
          },
          dueDate,
          status: 'draft',
          lineItems,
          subtotal,
          creditsApplied,
          overageAmount: overageAmount > 0 ? overageAmount : undefined,
          tax,
          total,
          createdAt: new Date().toISOString(),
          currency: customer.currency,
          billingEntity: customer.currency === 'EUR' ? 'Baseten EU GmbH' : customer.currency === 'GBP' ? 'Baseten UK Ltd' : 'Baseten Inc.',
        };
        
        const newCreditBalance = customer.creditBalance - creditsApplied;
        const ledgerEntries: CreditLedgerEntry[] = [];

        if (creditsApplied > 0) {
          ledgerEntries.push({
            id: generateId(),
            customerId,
            type: 'drawdown',
            amount: -creditsApplied,
            balance: newCreditBalance,
            description: `Invoice ${invoice.invoiceNumber} payment`,
            timestamp: new Date().toISOString(),
            relatedInvoiceId: invoice.id,
            debitAccount: 'Customer Credits',
            creditAccount: 'Accounts Receivable',
          });
        }

        if (overageAmount > 0) {
          ledgerEntries.push({
            id: generateId(),
            customerId,
            type: 'overage',
            amount: overageAmount,
            balance: newCreditBalance,
            description: `Commit overage on ${invoice.invoiceNumber}`,
            timestamp: new Date().toISOString(),
            relatedInvoiceId: invoice.id,
            debitAccount: 'Accounts Receivable',
            creditAccount: 'Usage Revenue',
          });
        }
        
        set({
          invoices: [...state.invoices, invoice],
          customers: state.customers.map((c) =>
            c.id === customerId ? { ...c, creditBalance: newCreditBalance } : c
          ),
          creditLedger:
            ledgerEntries.length > 0
              ? [...state.creditLedger, ...ledgerEntries]
              : state.creditLedger,
          contracts: updatedContracts,
        });
      },

      // Demo Actions
      setDemoMode: (enabled) => {
        set({ demoMode: enabled });
      },

      nextStep: () => {
        set((state) => ({
          currentStepIndex: Math.min(state.currentStepIndex + 1, state.demoSteps.length - 1),
        }));
      },

      prevStep: () => {
        set((state) => ({
          currentStepIndex: Math.max(state.currentStepIndex - 1, 0),
        }));
      },

      goToStep: (index) => {
        set((state) => ({
          currentStepIndex: Math.max(0, Math.min(index, state.demoSteps.length - 1)),
        }));
      },

      completeStep: (stepId) => {
        set((state) => ({
          demoSteps: state.demoSteps.map((s) =>
            s.id === stepId ? { ...s, completed: true } : s
          ),
        }));
      },

      resetDemo: () => {
        set({
          onboardingProgress: emptyOnboardingProgress(),
          prices: [...CATALOG_PRICES],
          plans: [...PLANS],
          addOns: [...ADD_ONS],
          batchEnabled: false,
          productLaunches: PRODUCT_LAUNCH_PRESETS.map((l) => ({
            ...l,
            checklist: l.checklist.map((c) => ({ ...c })),
            packaging: {
              ...l.packaging,
              planIntegrations: l.packaging.planIntegrations.map((p) => ({ ...p })),
            },
            rollout: l.rollout.map((r) => ({ ...r })),
            gtm: { ...l.gtm, targetSegments: [...l.gtm.targetSegments] },
            metrics: { ...l.metrics },
            definition: { ...l.definition },
            pricing: { ...l.pricing },
          })),
          activeLaunchId: PRODUCT_LAUNCH_PRESETS[0]?.id ?? null,
          promotions: [...PROMOTIONS],
          bundles: [...BUNDLES],
          discountSchedules: [...DISCOUNT_SCHEDULES],
          customers: [...SAMPLE_CUSTOMERS],
          selectedCustomerId: SAMPLE_CUSTOMERS[0]?.id ?? null,
          spendControls: [...SAMPLE_SPEND_CONTROLS],
          quotes: [{ ...SEEDED_MEGACORP_QUOTE, lineItems: SEEDED_MEGACORP_QUOTE.lineItems.map((li) => ({ ...li })) }],
          currentQuote: null,
          contracts: [...INITIAL_CONTRACTS],
          usageEvents: [],
          creditLedger: [...INITIAL_LEDGER],
          invoices: [],
          creditNotes: [],
          revRecEntries: [],
          salesforceOpportunities: [...SAMPLE_SF_OPPORTUNITIES],
          pricingExperiments: [...PRICING_EXPERIMENTS],
          marginAnalytics: SAMPLE_MARGIN_ANALYTICS,
          discountLeakage: SAMPLE_DISCOUNT_LEAKAGE,
          // Reset pricing admin state
          priceChangeLog: [...SAMPLE_PRICE_CHANGE_LOG],
          approvalThresholds: [...DEFAULT_APPROVAL_THRESHOLDS],
          discountFloors: [...DEFAULT_DISCOUNT_FLOORS],
          costSettings: { ...DEFAULT_COST_SETTINGS },
          customerUsageRecords: [...SAMPLE_CUSTOMER_USAGE],
          discountAnalytics: { ...SAMPLE_DISCOUNT_ANALYTICS },
          draftPrices: new Map(),
          demoSteps: DEMO_STEPS.map((s) => ({ ...s, completed: false })),
          currentStepIndex: 0,
          demoMode: true,
        });
      },
    }),
    {
      name: 'baseten-monetization-demo',
      partialize: (state) => ({
        demoMode: state.demoMode,
        currentStepIndex: state.currentStepIndex,
      }),
    }
  )
);

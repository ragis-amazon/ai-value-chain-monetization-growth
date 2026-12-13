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
  QuoteLineItem,
  InvoiceLineItem,
} from './types';
import {
  ALL_PRICES,
  PLANS,
  ADD_ONS,
  SAMPLE_CUSTOMERS,
  DEMO_STEPS,
  calculateEffectivePrice,
  METERS,
} from './data';

interface StoreState {
  // Catalog
  prices: Price[];
  plans: Plan[];
  addOns: AddOn[];
  batchEnabled: boolean;
  
  // Customers
  customers: Customer[];
  selectedCustomerId: string | null;
  
  // Quotes
  quotes: Quote[];
  currentQuote: Quote | null;
  
  // Contracts
  contracts: Contract[];
  
  // Usage & Billing
  usageEvents: UsageEvent[];
  creditLedger: CreditLedgerEntry[];
  invoices: Invoice[];
  
  // Demo
  demoSteps: DemoStep[];
  currentStepIndex: number;
  demoMode: boolean;
  
  // Actions - Catalog
  updatePrice: (priceId: string, newAmount: number) => void;
  addBatchPricing: () => void;
  
  // Actions - Customers
  selectCustomer: (customerId: string) => void;
  addCredits: (customerId: string, amount: number, type: 'purchase' | 'promo') => void;
  
  // Actions - Quotes
  createQuote: (customerId: string, customerName: string) => void;
  updateQuote: (quote: Quote) => void;
  submitQuoteForApproval: (quoteId: string) => void;
  approveQuote: (quoteId: string) => void;
  signQuote: (quoteId: string) => void;
  
  // Actions - Usage & Billing
  addUsageEvent: (event: Omit<UsageEvent, 'id' | 'rated' | 'ratedAmount'>) => void;
  simulateUsage: (customerId: string) => void;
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

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      // Initial State
      prices: [...ALL_PRICES],
      plans: [...PLANS],
      addOns: [...ADD_ONS],
      batchEnabled: false,
      customers: [...SAMPLE_CUSTOMERS],
      selectedCustomerId: SAMPLE_CUSTOMERS[0]?.id ?? null,
      quotes: [],
      currentQuote: null,
      contracts: [
        {
          id: 'contract-1',
          customerId: 'cust-3',
          quoteId: 'quote-0',
          status: 'active',
          commitAmount: 500000,
          commitUsed: 150000,
          commitTermMonths: 24,
          startDate: '2024-01-01',
          endDate: '2025-12-31',
          discountPercent: 20,
          priceOverrides: [],
          entitlements: PLANS.find(p => p.id === 'enterprise')?.entitlements ?? [],
        },
      ],
      usageEvents: [],
      creditLedger: [
        { id: 'led-1', customerId: 'cust-1', type: 'purchase', amount: 500, balance: 500, description: 'Initial credit purchase', timestamp: '2024-06-01' },
        { id: 'led-2', customerId: 'cust-2', type: 'purchase', amount: 2500, balance: 2500, description: 'Pro plan credit pack', timestamp: '2024-03-15' },
        { id: 'led-3', customerId: 'cust-3', type: 'grant', amount: 150000, balance: 150000, description: 'Enterprise commit prepayment', timestamp: '2024-01-01' },
      ],
      invoices: [],
      demoSteps: [...DEMO_STEPS],
      currentStepIndex: 0,
      demoMode: true,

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
        
        // Add batch prices at 50% of real-time (proposed)
        const batchPrices: Price[] = state.prices
          .filter((p) => p.meterId === 'token_input' || p.meterId === 'token_output')
          .map((p) => ({
            ...p,
            id: `${p.id}-batch`,
            name: `${p.name} (Batch)`,
            unitAmount: p.unitAmount * 0.5,
            dimensions: { ...p.dimensions, mode: 'batch' },
            isBaseten: false, // batch prices are proposed
          }));
        
        // Add batch entitlements to all plans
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
          };
          
          return {
            customers: state.customers.map((c) =>
              c.id === customerId ? { ...c, creditBalance: newBalance } : c
            ),
            creditLedger: [...state.creditLedger, entry],
          };
        });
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
        };
        set({ currentQuote: quote });
      },

      updateQuote: (quote) => {
        // Check if approval is required (discount > 20%)
        const approvalRequired = quote.discountPercent > 20;
        const approvalReason = approvalRequired ? `Discount of ${quote.discountPercent}% exceeds 20% threshold` : undefined;
        
        // Calculate margin (illustrative: assume 35% COGS)
        const marginPercent = Math.round(65 - (quote.discountPercent * 0.5));
        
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

      approveQuote: (quoteId) => {
        set((state) => ({
          quotes: state.quotes.map((q) =>
            q.id === quoteId
              ? { ...q, status: 'approved' as const, approvedAt: new Date().toISOString() }
              : q
          ),
          currentQuote:
            state.currentQuote?.id === quoteId
              ? { ...state.currentQuote, status: 'approved' as const, approvedAt: new Date().toISOString() }
              : state.currentQuote,
        }));
      },

      signQuote: (quoteId) => {
        const state = get();
        const quote = state.quotes.find((q) => q.id === quoteId) || state.currentQuote;
        if (!quote || quote.status !== 'approved') return;
        
        // Create contract from quote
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
        };
        
        // Add credit from commit
        const creditEntry: CreditLedgerEntry = {
          id: generateId(),
          customerId: quote.customerId,
          type: 'grant',
          amount: quote.commitAmount,
          balance: (state.customers.find((c) => c.id === quote.customerId)?.creditBalance ?? 0) + quote.commitAmount,
          description: `Contract commit: ${quote.commitAmount.toLocaleString()}`,
          timestamp: new Date().toISOString(),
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
        }));
      },

      // Usage & Billing Actions
      addUsageEvent: (eventData) => {
        const state = get();
        const customer = state.customers.find((c) => c.id === eventData.customerId);
        if (!customer) return;
        
        // Find applicable price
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
        
        // Get plan and contract discounts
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
        
        // For tokens, quantity is in raw tokens, price is per 1M
        const multiplier = price.unit.includes('1M') ? 1000000 : 1;
        const ratedAmount = (eventData.quantity / multiplier) * effectivePrice;
        
        const event: UsageEvent = {
          id: generateId(),
          ...eventData,
          rated: true,
          ratedAmount,
        };
        
        set((state) => ({
          usageEvents: [...state.usageEvents, event],
        }));
      },

      simulateUsage: (customerId) => {
        const state = get();
        const customer = state.customers.find((c) => c.id === customerId);
        if (!customer) return;
        
        // Simulate a mix of usage for demo purposes
        const events: Omit<UsageEvent, 'id' | 'rated' | 'ratedAmount'>[] = [
          // GLM-5.3 usage
          {
            customerId,
            meterId: 'token_input',
            quantity: 2500000, // 2.5M tokens
            dimensions: { model: 'glm_5_3', mode: 'realtime' },
            timestamp: new Date().toISOString(),
          },
          {
            customerId,
            meterId: 'token_output',
            quantity: 500000, // 500K tokens
            dimensions: { model: 'glm_5_3', mode: 'realtime' },
            timestamp: new Date().toISOString(),
          },
          // GPU usage
          {
            customerId,
            meterId: 'gpu_minute',
            quantity: 120, // 2 hours
            dimensions: { gpu: 'H100', region: 'us-east' },
            timestamp: new Date().toISOString(),
          },
        ];
        
        // Add batch usage if enabled
        if (state.batchEnabled) {
          events.push({
            customerId,
            meterId: 'token_input',
            quantity: 10000000, // 10M tokens batch
            dimensions: { model: 'glm_5_3', mode: 'batch' },
            timestamp: new Date().toISOString(),
          });
          events.push({
            customerId,
            meterId: 'token_output',
            quantity: 2000000, // 2M tokens batch
            dimensions: { model: 'glm_5_3', mode: 'batch' },
            timestamp: new Date().toISOString(),
          });
        }
        
        events.forEach((event) => state.addUsageEvent(event));
      },

      generateInvoice: (customerId) => {
        const state = get();
        const customer = state.customers.find((c) => c.id === customerId);
        if (!customer) return;
        
        const plan = state.plans.find((p) => p.id === customer.planId);
        const contract = state.contracts.find((c) => c.id === customer.contractId);
        
        // Get unrated usage events for this customer
        const customerEvents = state.usageEvents.filter(
          (e) => e.customerId === customerId && e.rated
        );
        
        // Group by meter and dimensions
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
        grouped.forEach((group, key) => {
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
          
          const meter = METERS.find((m) => m.id === firstEvent.meterId);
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
          });
        });
        
        const subtotal = lineItems.reduce((sum, item) => sum + item.total, 0);
        const creditsApplied = Math.min(customer.creditBalance, subtotal);
        const tax = (subtotal - creditsApplied) * 0.0875; // 8.75% tax
        const total = subtotal - creditsApplied + tax;
        
        const invoice: Invoice = {
          id: generateId(),
          customerId,
          customerName: customer.name,
          period: {
            start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            end: new Date().toISOString().split('T')[0],
          },
          status: 'draft',
          lineItems,
          subtotal,
          creditsApplied,
          tax,
          total,
          createdAt: new Date().toISOString(),
        };
        
        // Update credit balance
        const newCreditBalance = customer.creditBalance - creditsApplied;
        
        // Add credit drawdown entry
        const creditEntry: CreditLedgerEntry = {
          id: generateId(),
          customerId,
          type: 'drawdown',
          amount: -creditsApplied,
          balance: newCreditBalance,
          description: `Invoice ${invoice.id} payment`,
          timestamp: new Date().toISOString(),
          relatedInvoiceId: invoice.id,
        };
        
        // Update contract commit used if applicable
        const updatedContracts = contract
          ? state.contracts.map((c) =>
              c.id === contract.id
                ? { ...c, commitUsed: c.commitUsed + subtotal }
                : c
            )
          : state.contracts;
        
        set({
          invoices: [...state.invoices, invoice],
          customers: state.customers.map((c) =>
            c.id === customerId ? { ...c, creditBalance: newCreditBalance } : c
          ),
          creditLedger: creditsApplied > 0 ? [...state.creditLedger, creditEntry] : state.creditLedger,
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
          prices: [...ALL_PRICES],
          plans: [...PLANS],
          addOns: [...ADD_ONS],
          batchEnabled: false,
          customers: [...SAMPLE_CUSTOMERS],
          selectedCustomerId: SAMPLE_CUSTOMERS[0]?.id ?? null,
          quotes: [],
          currentQuote: null,
          contracts: [
            {
              id: 'contract-1',
              customerId: 'cust-3',
              quoteId: 'quote-0',
              status: 'active',
              commitAmount: 500000,
              commitUsed: 150000,
              commitTermMonths: 24,
              startDate: '2024-01-01',
              endDate: '2025-12-31',
              discountPercent: 20,
              priceOverrides: [],
              entitlements: PLANS.find((p) => p.id === 'enterprise')?.entitlements ?? [],
            },
          ],
          usageEvents: [],
          creditLedger: [
            { id: 'led-1', customerId: 'cust-1', type: 'purchase', amount: 500, balance: 500, description: 'Initial credit purchase', timestamp: '2024-06-01' },
            { id: 'led-2', customerId: 'cust-2', type: 'purchase', amount: 2500, balance: 2500, description: 'Pro plan credit pack', timestamp: '2024-03-15' },
            { id: 'led-3', customerId: 'cust-3', type: 'grant', amount: 150000, balance: 150000, description: 'Enterprise commit prepayment', timestamp: '2024-01-01' },
          ],
          invoices: [],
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

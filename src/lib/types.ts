export type ProductLine = 'model_apis' | 'dedicated_inference' | 'training' | 'sandboxes' | 'serverless_loops' | 'grid';

export interface Meter {
  id: string;
  name: string;
  unit: string;
  productLine: ProductLine;
  dimensions?: string[];
}

export interface Price {
  id: string;
  meterId: string;
  sku: string;
  name: string;
  unitAmount: number;
  currency: string;
  unit: string;
  dimensions?: Record<string, string>;
  effectiveFrom: string;
  effectiveTo?: string;
  isBaseten: boolean; // true = real Baseten price, false = proposed
}

export interface PlanDiscount {
  productLine?: ProductLine;
  meterId?: string;
  discountPercent: number;
}

export interface Entitlement {
  id: string;
  featureKey: string;
  name: string;
  limit?: number;
  unit?: string;
  enabled: boolean;
}

export interface Plan {
  id: string;
  name: string;
  description: string;
  baseFee: number;
  baseFeeUnit: 'month' | 'year';
  discounts: PlanDiscount[];
  entitlements: Entitlement[];
  isProposed: boolean;
}

export interface AddOn {
  id: string;
  name: string;
  description: string;
  priceModifier?: number; // markup percentage
  entitlements: Entitlement[];
  isProposed: boolean;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  segment: 'self_serve' | 'startup' | 'enterprise';
  planId: string;
  addOnIds: string[];
  contractId?: string;
  creditBalance: number;
  createdAt: string;
}

export interface QuoteLineItem {
  id: string;
  type: 'product' | 'commit' | 'reserved' | 'discount' | 'credit';
  name: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  discountPercent?: number;
  total: number;
}

export interface Quote {
  id: string;
  customerId: string;
  customerName: string;
  status: 'draft' | 'pending_approval' | 'approved' | 'rejected' | 'signed';
  lineItems: QuoteLineItem[];
  commitAmount: number;
  commitTermMonths: number;
  rampSchedule?: { month: number; amount: number }[];
  discountPercent: number;
  reservedGPUs?: { type: string; count: number }[];
  totalContractValue: number;
  marginPercent: number;
  approvalRequired: boolean;
  approvalReason?: string;
  createdAt: string;
  approvedAt?: string;
  signedAt?: string;
}

export interface Contract {
  id: string;
  customerId: string;
  quoteId: string;
  status: 'active' | 'expired' | 'cancelled';
  commitAmount: number;
  commitUsed: number;
  commitTermMonths: number;
  startDate: string;
  endDate: string;
  discountPercent: number;
  priceOverrides: { priceId: string; overrideAmount: number }[];
  entitlements: Entitlement[];
}

export interface UsageEvent {
  id: string;
  customerId: string;
  meterId: string;
  quantity: number;
  dimensions: Record<string, string>;
  timestamp: string;
  rated?: boolean;
  ratedAmount?: number;
}

export interface CreditLedgerEntry {
  id: string;
  customerId: string;
  type: 'grant' | 'purchase' | 'drawdown' | 'expiry' | 'promo';
  amount: number;
  balance: number;
  description: string;
  timestamp: string;
  relatedInvoiceId?: string;
}

export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  listPrice: number;
  planDiscount?: number;
  contractDiscount?: number;
  batchDiscount?: number;
  finalPrice: number;
  total: number;
  usageEventIds?: string[];
}

export interface Invoice {
  id: string;
  customerId: string;
  customerName: string;
  period: { start: string; end: string };
  status: 'draft' | 'finalized' | 'paid';
  lineItems: InvoiceLineItem[];
  subtotal: number;
  creditsApplied: number;
  tax: number;
  total: number;
  createdAt: string;
  paidAt?: string;
}

export interface DemoStep {
  id: string;
  title: string;
  description: string;
  route: string;
  duration: string;
  completed: boolean;
}

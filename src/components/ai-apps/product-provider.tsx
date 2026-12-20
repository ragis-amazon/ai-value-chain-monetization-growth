'use client';

import { createContext, useContext, type ReactNode } from 'react';
import {
  COGNITION_PRODUCT,
  PERPLEXITY_PRODUCT,
  type ProductConfig,
  type ProductId,
} from '@/lib/ai-apps/product';
import {
  useCognitionStore,
  usePerplexityStore,
  type AiAppsState,
  type AiAppsStore,
} from '@/lib/ai-apps/store';

interface ProductContextValue {
  product: ProductConfig;
  store: AiAppsStore;
}

const ProductContext = createContext<ProductContextValue | null>(null);

export function ProductProvider({
  productId,
  children,
}: {
  productId: ProductId;
  children: ReactNode;
}) {
  const product = productId === 'perplexity' ? PERPLEXITY_PRODUCT : COGNITION_PRODUCT;
  const store = productId === 'perplexity' ? usePerplexityStore : useCognitionStore;
  return (
    <ProductContext.Provider value={{ product, store }}>{children}</ProductContext.Provider>
  );
}

export const AI_APPS_PAGE_DEFS = [
  { name: 'Dashboard', slug: 'dashboard' },
  { name: 'Price Book & Margin', slug: 'price-book' },
  { name: 'Plans & Entitlements', slug: 'plans' },
  { name: 'Credits & Budgets', slug: 'credits' },
  { name: 'Sessions & COGS', slug: 'sessions' },
  { name: 'CPQ & Deal Desk', slug: 'quotes' },
  { name: 'Invoices & Revenue', slug: 'billing' },
  { name: 'Products & Customer Insights', slug: 'insights' },
] as const;

export function useProduct(): ProductConfig {
  const ctx = useContext(ProductContext);
  if (!ctx) throw new Error('useProduct must be used within ProductProvider');
  return ctx.product;
}

export function useProductStore(): AiAppsState;
export function useProductStore<T>(selector: (s: AiAppsState) => T): T;
export function useProductStore<T>(selector?: (s: AiAppsState) => T): AiAppsState | T {
  const ctx = useContext(ProductContext);
  if (!ctx) throw new Error('useProductStore must be used within ProductProvider');
  // Store hook identity is stable for the lifetime of this ProductProvider tree.
  return selector ? ctx.store(selector) : ctx.store();
}

export function useProductNav() {
  const product = useProduct();
  return AI_APPS_PAGE_DEFS.map((p) => {
    const name =
      p.slug === 'credits'
        ? product.id === 'perplexity'
          ? 'Credits & Budgets'
          : 'ACUs & Budgets'
        : p.name;
    return {
      ...p,
      name,
      href: `${product.basePath}/${p.slug}`,
    };
  });
}

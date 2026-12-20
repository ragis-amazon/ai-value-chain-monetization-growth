# AI Pricing & Monetization Platform Demo

A polished, interactive demo of an end-to-end pricing and monetization platform concept for AI inference companies. Built as a portfolio piece by Sham.

**This is an independent concept demo, not affiliated with Baseten.**

## Overview

This demo showcases a complete monetization platform that handles:

1. **Price Book & Packaging** - Unified catalog of products and meters with real-time price editing
2. **Custom Quotes (CPQ)** - Enterprise deal builder with approval workflows and margin analysis
3. **Usage & Billing** - Simulate usage events, rate them against contracts, generate invoices
4. **New Feature Launch** - Add Batch Inference to the catalog and see it flow through all systems
5. **Revenue Dashboard** - KPIs including NRR, ARPU, quote cycle time, and discount leakage

## Demo Script (~6 minutes)

The app includes a guided demo mode that walks through:

| Step | Time | Screen | What You See |
|------|------|--------|--------------|
| 0:00 | The Problem | Price Book | Unified catalog with real GPU and token prices |
| 0:45 | Self-Serve | Billing | Developer buys credits, sees usage and budget alerts |
| 1:45 | Enterprise Quote | Quotes | Build $1.2M commit, 22% discount triggers approval |
| 3:00 | Contract to Bill | Billing | Signed quote → contract → usage → invoice |
| 4:00 | New Product Launch (GTM) | New Product Launch (GTM) | Monetize a new product, package plans, publish SKUs |
| 5:15 | Measure | Dashboard | Adoption, revenue, margin, A/B test results |

## Pricing Data

- **GPU rates**: Real prices from baseten.co/pricing (L4 through B200)
- **Model API rates**: Real prices (GPT OSS, DeepSeek, GLM-5.3, Kimi K3)
- **Plans**: Proposed/illustrative (Pay-as-you-go, Pro, Enterprise)
- **Batch pricing**: Proposed at 50% discount

All Baseten prices are marked with a badge. Proposed/illustrative items are clearly labeled.

## Price Modifier Stacking Order

The rating engine applies modifiers in this order:
1. List price
2. Plan discount (e.g., 10% for Pro)
3. Add-on markup/discount
4. Contract override discount
5. Batch discount (50% off)

This is unit-tested in `src/lib/data.test.ts`.

## Tech Stack

- **Framework**: Next.js 16 with App Router
- **Styling**: Tailwind CSS
- **State**: Zustand with persistence
- **UI Components**: Custom components with Radix UI primitives
- **Testing**: Vitest
- **Icons**: Lucide React

## Running Locally

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run tests
npm test

# Build for production
npm run build
```

The app runs at http://localhost:3000

## Project Structure

```
src/
├── app/
│   ├── (app)/           # Main app routes with sidebar layout
│   │   ├── dashboard/   # Revenue KPIs and metrics
│   │   ├── price-book/  # Catalog, prices, plans
│   │   ├── quotes/      # CPQ and deal desk
│   │   ├── billing/     # Usage simulation and invoicing
│   │   └── launch-batch/# New feature launch demo
│   ├── layout.tsx       # Root layout
│   └── page.tsx         # Redirects to /dashboard
├── components/
│   ├── demo-guide.tsx   # Bottom demo navigation bar
│   ├── sidebar.tsx      # Left navigation
│   └── ui/              # Reusable UI components
└── lib/
    ├── types.ts         # TypeScript types
    ├── data.ts          # Baseten prices and seed data
    ├── data.test.ts     # Unit tests for pricing math
    ├── store.ts         # Zustand store
    └── utils.ts         # Utility functions
```

## Features

- **Demo Mode**: Step-by-step guide with progress indicator
- **Reset Button**: Return to initial seed data
- **Live Price Editing**: Edit a price and see it flow through plans
- **Deal Desk Approval**: Discounts > 20% trigger approval workflow
- **Credit Ledger**: Double-entry accounting for credits
- **Invoice Generation**: Detailed line items with discount breakdown
- **Batch Launch**: Add new product and see it in all surfaces

## Disclaimer

This is an independent concept demo created by Sham. GPU and Model API prices are sourced from baseten.co/pricing (December 2026). Plans, packaging, and batch pricing are proposed/illustrative concepts. This demo is not affiliated with or endorsed by Baseten.

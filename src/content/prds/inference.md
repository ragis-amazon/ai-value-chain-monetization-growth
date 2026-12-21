# Baseten Monetization Platform — Inference Platforms PRD

*Ragi's Garage · Monetization for Inference Platforms · Updated Dec 17, 2026 (v2, reflects the live demo at commit c6e4b75)*

> **How to read this.** Baseten list prices below were read from baseten.co/pricing on Dec 12, 2026 and are unchanged from the original spec. Anything marked "proposed" or "illustrative" is Ragi's Garage design input, not Baseten data. Customer names, usage, COGS and insight figures are synthetic demo data. This is an independent concept by Sham and is not affiliated with Baseten.

> **One product. GTM → billing.** Pricing, packaging, quoting, and insights, straight through to metering and invoicing. The same platform is the template for the other four Ragi's Garage verticals: Hyperscalers (Nebius), Frontier Models (SpaceXAI + GrokBot), AI Applications (Perplexity, Cognition) and Personal Assistants, B2B and B2C (Instinct, Muse).

**What changed in v2 (Dec 17, 2026).** The Dec 12 spec described a demo to be built. That demo is now live at [ragisgarage.dev/dashboard](https://www.ragisgarage.dev/dashboard) under "Monetization for Inference Platforms". This version:

- places the platform in the Ragi's Garage "AI Value Chain" framing;
- renames the requirements to match the shipped screens: **Pricing & Margin Manager**, **Custom Quotes (CPQ)** with per-SKU margin-floor caps, and **Products & Customer Insights** split into Product Insights and Customer Insights;
- adds **Sales Opportunities** (cross-sell and share-of-wallet volume growth), **High revenue growth customers**, **Customer cohorts**, the dashboard **Sales Opportunities highlight**, and the **Moneti** monetization copilot;
- adds site-wide contextual help (InfoTip glossary), the client **Onboarding** workspace, and the New Product Launch (GTM) workspace;
- adds a shipped-status column to the requirements and replaces the demo plan with a tour of the shipped v2 demo.

The interactive Batch Inference calculator and the verified Dec 12 Baseten list prices are kept from the original spec.

---

## 1. Context: Baseten pricing and packaging today

Baseten sells through two motions on its pricing page. There are no named plan tiers. Everything is usage-based, and the capacity motion is negotiated.

| Motion | What the page says | Terms |
|---|---|---|
| Start building (self-serve) | Model APIs, Dedicated Inference, Training, Sandboxes | Usage-based, no contracts or capacity planning, scale anytime |
| Secure capacity (sales-led) | Production workloads at scale | Volume discounts, reserved and priority compute, capacity planning, custom regions, SLAs, support |

### 1.1 Price book as published

| Product line | Value metric | Published range |
|---|---|---|
| Model APIs | $ per 1M tokens: input, cached input, output | GPT OSS 120B $0.10 / $0.50 up to Kimi K3 $3.00 / $15.00 |
| Embedding-style models (bison, joey…) | $ per 1M input tokens | $0.01 to $0.10 |
| Dedicated Inference (GPU) | Per minute, by GPU type | L4 $0.01414/min up to B200 $0.16633/min |
| Dedicated Inference (CPU) | Per minute, by vCPU/RAM size | 1x2 $0.00058/min up to 16x64 $0.01382/min |
| Training Compute | Per minute, by GPU type | T4 $0.01052/min up to B200 $0.16633/min |
| Serverless Loops | $ per 1M prefill, cached prefill, sample, train tokens | 4 models; 20% off for a limited time |
| Runtime / Sandboxes | vCPU-hr, GiB-hr, GiB-month | $0.0655/vCPU/hr, $0.0211/GiB/hr, snapshots $0.20/GiB-mo |
| Dedicated Deployments (public preview) | Not on the pricing page | Not published |

### 1.2 Dedicated GPU rates (inference)

| GPU | VRAM | $/min | ≈ $/hr |
|---|---|---|---|
| L4 | 24 GiB | 0.01414 | 0.85 |
| A10G | 24 GiB | 0.02012 | 1.21 |
| H100 MIG | 40 GiB | 0.0625 | 3.75 |
| A100 | 80 GiB | 0.06667 | 4.00 |
| RTX PRO 6000 | 96 GiB | 0.06667 | 4.00 |
| H100 | 80 GiB | 0.10833 | 6.50 |
| B200 | 192 GiB | 0.16633 | 9.98 |

### 1.3 Selected Model API rates ($ per 1M tokens)

| Model | Input | Cached | Output |
|---|---|---|---|
| GPT OSS 120B | 0.10 | — | 0.50 |
| DeepSeek V4.1 Flash | 0.30 | 0.007 | 1.20 |
| DeepSeek V4.1 Flash Fast | 0.60 | 0.014 | 2.40 |
| NVIDIA Nemotron 3 Ultra | 0.60 | 0.12 | 2.40 |
| GLM-5.3 | 1.40 | 0.14 | 4.40 |
| GLM-5.3 Fast | 2.10 | 0.21 | 6.60 |
| Kimi K3.1 Pro | 2.00 | 0.20 | 10.00 |
| Kimi K3 | 3.00 | 0.30 | 15.00 |

"Fast" variants are priced 1.5–2x the standard SKU, which shows Baseten already prices a speed dimension. A slower, cheaper option does not exist yet.

### 1.4 Gaps and opportunities

| Gap | Why it matters |
|---|---|
| No packaging layer | There are no named plans, so it is unclear what a developer gets as they grow (rate limits, support, SSO, regions). A plan and entitlement layer would make the path from free usage to an enterprise contract clear. |
| Commit mechanics are hidden | Volume discounts and reserved compute sit behind "talk to us". A published commit ladder and self-serve prepaid credits would let mid-market buyers commit without a sales cycle. |
| No price below real-time on Model APIs | Async inference exists for dedicated deployments only. Docs say it "isn't available on Model APIs". Together sells batch at up to 50% off. |
| Products are priced separately | Tokens, GPU-minutes, sandbox hours and Loops tokens use different units. One commit that draws down across all of them reduces friction. |
| Spend visibility lives in dedicated deployments | Dedicated deployments' budgets and spend views could become platform-wide spend controls and alerts, which the role calls billing transparency. |
| Dedicated deployments have no public price | A new product needs a value metric (per seat, per routed token, or a share of savings), which is a good case for the platform's experiment tooling. |
| Expansion signals are scattered | Cross-sell, share of wallet, fast-growing accounts and cohort retention are not visible in one place, so sales and customer success find expansion late. The v2 demo answers this with Customer Insights. |

### 1.5 How this PRD maps to the role

| Role responsibility | Where the platform covers it |
|---|---|
| Own pricing and packaging across inference, training, sandboxes, dedicated deployments | Unified catalog, price book and plans (Modules A, B); Pricing & Margin Manager |
| Price token inference, dedicated, reserved capacity, new workloads | Multi-dimension meters and rate cards; reserved capacity contracts; New Product Launch (GTM) (A, C, E) |
| Understand costs, GPU utilization and margins with eng and finance | COGS per meter; Costs, Product Margin and Customer Margin tabs; margin guardrails in quotes (D, G) |
| Test pricing with research and usage data | Price simulator, pricing and packaging experiments, WTP research in Product Insights (G) |
| Credits, commitments, discounts, overages, billing transparency | Credit ledger, commits, discount settings and floors, real-time spend (C, F) |
| Bring pricing changes to market, manage transitions | Effective-dated price versions, change log, grandfathering, launch workspace (A, C) |
| Improve adoption, revenue growth, unit economics | Dashboard KPIs, Sales Opportunities, high-growth customers, cohorts (G) |

---

## 2. Vision, goals and personas

**Vision.** One system of record for how an inference platform makes money. A price change, a new SKU or a custom deal is set up once, and checkout, quotes, contracts, metering, invoices and insights all use it. In Ragi's Garage terms: **one product, GTM → billing**, reused across the AI Value Chain.

**GTM → billing flow**

1. Catalog and price book: products, meters, prices, COGS.
2. Pricing & Margin Manager: list prices, discount settings, costs, margin, discount analytics.
3. Packaging and plans: plans, add-ons, entitlements.
4. GTM motions: self-serve checkout and sales-led CPQ with margin guardrails.
5. Contracts and commits: credits, commits, ramps, reserved capacity.
6. Usage metering: GPU-seconds, tokens, sandboxes.
7. Rating engine: usage × contract price, commit drawdown.
8. Invoicing and payments: tax, dunning, revenue recognition.
9. Products & Customer Insights, the dashboard and Moneti, feeding expansion back into GTM.

### 2.1 Goals

1. Ship a price or packaging change in days, not quarters, with versions, effective dates and a preview of revenue impact.
2. Let a developer go from first token to an enterprise commit without changing systems or losing usage history.
3. Cut quote cycle time with templates and rule-based approvals, while keeping discounts within margin floors per SKU.
4. Make every invoice line traceable to the usage events and contract terms behind it.
5. Give the pricing team usage, margin and cohort data to make decisions and run price tests.
6. Raise net revenue retention by surfacing cross-sell, share-of-wallet and high-growth signals to sales, with a one-line pitch for each.

### 2.2 Personas

| Persona | Job to be done | Key surfaces |
|---|---|---|
| Self-serve developer | Try models, pay by card, see spend in real time | Pricing page, checkout, usage dashboard, budgets |
| Startup | Stretch credits, prepay for a discount, predictable bills | Credit wallet, prepaid packs, alerts |
| Enterprise buyer | Commit for price and capacity, procurement-friendly terms | Order form, commit drawdown view, invoices |
| Sales rep / AE | Build a winning quote fast; find expansion | Quote builder, deal economics, Sales Opportunities, Moneti |
| Deal desk | Approve non-standard terms, protect margin | Approval queue, discount settings, margin floors |
| Pricing team / admin | Own list prices, costs, floors and discount policy | Pricing & Margin Manager |
| Finance / RevOps | Accurate billing, rev rec, collections | Invoice runs, ledger, NetSuite sync, audit log |
| PM / pricing team | Design, simulate, launch and measure pricing | New Product Launch (GTM), Price Book, Product Insights |
| Customer success | Grow accounts and catch contraction | Customer cohorts, lifecycle view, high-growth list |
| Moneti user (any of the above) | Ask questions in plain language | "Who are our best cross-sell opportunities?", "What should I pitch to Helix Health?" |

---

## 3. Functional requirements

Priorities: P0 is the MVP and demo, P1 is needed for production, P2 is a later differentiator. The modules are grouped as pricing, packaging, monetization, quote-to-cash and billing, plus insights.

**Shipped status** reflects the live demo at commit c6e4b75 (Dec 17, 2026):

- **Live**: working in the demo with synthetic data.
- **Live (simulated)**: shown in the demo as a mock integration or illustrative view.
- **Not in demo**: production requirement not yet prototyped.

### A. Pricing: catalog, price book, rating

| Pri | Feature | Detail | Shipped status |
|---|---|---|---|
| P0 | Product and SKU catalog | Product line, SKU (model, GPU type, CPU size), meter, unit, region | Live: Price Book & Catalog |
| P0 | Multi-dimension rate cards | Input, cached and output tokens; per-minute GPU billed by the second; GiB-month storage | Live: Price Book |
| P0 | Versioned, effective-dated price books | Draft, review and publish; scheduled price changes; full history | Live: Price Book versions; Manage Pricing drafts; Change Log |
| P0 | Contract-aware rating engine | Applies list, plan, contract and promo price in a fixed order; explains each rated line | Live: rated usage events in Usage & Billing |
| P1 | Tiered and volume pricing | Graduated or volume tiers by monthly usage (e.g., tokens per month) | Live: GPU SKUs carry graduated tiers in the Price Book |
| P1 | Promotions | Time-boxed discounts such as the current 20% off Serverless Loops, with auto expiry | Live: Active Promotions in Price Book |
| P1 | Cost (COGS) per meter | GPU-hour cost and utilization assumptions so every price shows gross margin | Live: Costs tab (GPU cost/hour, utilization, effective cost; token serving costs; overhead allocation) |
| P1 | Multi-currency price lists | USD base; EUR/GBP lists or FX rules | Live: display currency switch in Price Book |
| P2 | Price simulator | Re-rate the last 90 days of real usage under a draft price book to see revenue and customer impact | Live: Price Simulator in Product Insights |

**Shipped surface: Pricing & Margin Manager (`/pricing-admin`).** The single source of truth for prices, discounts, costs and margin policy. Quotes read their approval threshold and margin floor from here.

| Tab | What it contains |
|---|---|
| Manage Pricing | Search and product-family filter, bulk adjust; Price Book table (SKU, name, family, list price, unit, tiers, COGS, margin, effective date); Change Log (timestamp, user, action, price ID, change, note) |
| Discount Settings | Approval Thresholds by tier (Sales Rep 10%, Sales Manager 20% with $50K TCV floor, Deal Desk 30% with $100K floor and secondary approval, CFO 50% with $500K floor and secondary approval); Discount Floors (global min margin 35%, Dedicated Inference 30%, Model APIs 45%, H100 min price $0.065/min, GLM-5.3 min margin 50%); Discount Schedules by Commit Level (0/5/10/15/20/25% at $0/$50K/$100K/$250K/$500K/$1M) |
| Costs | GPU Costs (cost/hour, utilization, effective cost), Token Serving Costs (input and output cost per 1M), Overhead Allocation by product family, Default Margin Floor (35%) |
| Product Margin | Margin Waterfall (list revenue → line discounts → overall discount → net revenue → COGS → gross margin); Margin by SKU (list revenue, realized, avg discount, COGS, gross margin, margin %, status) |
| Customer Margin | Total customers, total revenue, total gross margin, avg margin %; Customer Margin Analytics (segment, revenue, COGS, gross margin, margin %, effective discount, commit utilization) with per-customer Products Used drill-down |
| Discount Analytics | KPIs (avg enterprise discount, out-of-policy deals, total leakage, self-serve with no discount); Discount by Product with a **Distribution** column: five buckets (0%, 1–10%, 11–20%, 21–30%, >30%) drawn as small bars with deal counts and a legend; Leakage by Rep; Out-of-Policy Deals |

### B. Packaging: plans, add-ons, entitlements

| Pri | Feature | Detail | Shipped status |
|---|---|---|---|
| P0 | Plan builder | Proposed: Pay-as-you-go, Pro (prepaid), Enterprise (contract). Each plan has included features, limits and price modifiers | Live: Plans & Packaging in Price Book (illustrative plans) |
| P0 | Entitlement service | Runtime checks for model access, GPU types, rate limits, regions, concurrency, support SLA, SSO | Live (simulated): plan entitlements shown; runtime enforcement not prototyped |
| P0 | Add-ons | Priority compute, Batch, extra regions, premium support, attached to plans or contracts | Live: packaging step in New Product Launch (GTM) |
| P1 | Bundles | e.g., Dedicated Deployments + Model APIs pool, or Training + Dedicated fine-tune-to-serve bundle | Live: Product Bundles in Price Book |
| P1 | Plan change engine | Upgrades, downgrades and proration; usage history kept | Live: Plan Change in Usage & Billing |
| P2 | Packaging experiments | Show plan variants to cohorts; measure conversion and ARPU | Live: Packaging Experiments in Product Insights (bundle vs à la carte, freemium tier test) |

### C. Monetization: commercial constructs

| Pri | Feature | Detail | Shipped status |
|---|---|---|---|
| P0 | Prepaid credit ledger | Double-entry wallet: grants, purchases, promo credits, expiry, drawdown order | Live: Credit Ledger and Purchase Credits in Usage & Billing |
| P0 | Committed spend | Annual or multi-year commit spent across product lines, with overage rate and true-up | Live: commit remaining and overage in Usage & Billing; commit burn-down on Dashboard |
| P0 | Ramp deals | Commit that steps up by quarter or year, priced per period | Not in demo |
| P1 | Reserved capacity | N GPUs of a type and region per term, billed flat; burst above reservation billed at on-demand or contract rate; utilization reports | Live: Capacity & Controls; reserved utilization in Customer Insights |
| P1 | Discount schedules | By product family, by commit level, or by SKU, with floors | Live: Discount Settings and Price Book |
| P1 | Spend controls | Budgets, alerts at 50/80/100%, hard caps, per-team or per-project budgets (extends dedicated deployments' governance) | Live: Spend Controls in Capacity; 80% budget alert in Billing |
| P2 | Cloud marketplace offers | AWS/GCP/Azure private offers that draw down a cloud commit | Live (simulated): Integrations |
| P2 | Startup and partner programs | Credit grants with eligibility rules and graduation to a paid plan | Live (simulated): Integrations |
| P1 | Self-serve → commit breakeven | Where prepaid or committed pricing beats PAYG for a customer's monthly spend | Live: Self-Serve → Commit Breakeven calculator (Dashboard and Customer Insights) |

### D. Quote-to-cash (CPQ and deal desk)

| Pri | Feature | Detail | Shipped status |
|---|---|---|---|
| P0 | Quote builder | Pick SKUs from the price book, set commit, term, ramp, discounts and reserved GPUs | Live: Custom Quotes (CPQ) multi-line builder |
| P0 | Approval matrix | Rules by discount %, margin floor, term length, non-standard clauses; routed to deal desk, finance, CRO | Live: approval rules read from Pricing & Margin Manager; approval comments; reject requires a comment |
| P0 | Per-SKU margin-floor cap | Line discounts are capped so each SKU stays at or above its margin floor given COGS | Live: see worked example below |
| P0 | Deal economics panel | Effective rates, total contract value, gross margin at expected GPU utilization, versus list | Live: Deal Economics (subtotal at list, total discounts, blended discount, TCV, estimated margin vs floor) |
| P0 | Order form generation | Order form PDF from template; e-signature; signed quote becomes a contract automatically | Live (simulated): signing to contract |
| P1 | Usage-based forecast | Project spend from current usage trends to size the commit | Live: Usage Forecast on the quote |
| P1 | Salesforce sync | Opportunity, quote and contract objects synced both ways | Live (simulated): Integrations |
| P1 | Renewals and expansions | Amend mid-term, co-term add-ons, upsell from overage patterns | Live: Renewals & Expansions (upcoming renewals, expansion opportunities, co-term amendments) |
| P2 | Deal guidance | Suggested discount range from comparable won deals | Live: Deal Guidance on the quote |

**Per-SKU margin-floor cap (worked example, illustrative COGS).** The demo caps a line discount so the SKU's COGS-based margin stays at or above the floor:

- max discount = (1 − COGS ÷ (list × (1 − floor))) × 100
- L4 lists at $0.01414/min with illustrative COGS of $0.008/min and the 35% global floor. The lowest price that keeps a 35% margin is $0.008 ÷ 0.65 = $0.01231/min, so L4 can be discounted at most about **13.0%**.
- The $250K–$500K commit tier gives 15%. Applied to an L4 line, the quote builder caps the discount at about 13% instead, so the SKU never drops below its 35% margin floor.
- If the overall quote margin still lands below the floor, Deal Economics shows "Below floor — approval required" and the quote routes to approval with the reason listed.

### E. Usage metering

| Pri | Feature | Detail | Shipped status |
|---|---|---|---|
| P0 | Event ingestion API | Idempotency key per event, at-least-once intake, exactly-once rating | Live (simulated): usage simulation and event list |
| P0 | Meter definitions | GPU-seconds by type and region, tokens in/cached/out per model, requests, sandbox vCPU-hr and GiB-hr, storage GiB-mo, training GPU-minutes | Live: Meters in Price Book; Usage Events with meter, dimensions, quantity, rated amount |
| P0 | Late and corrected events | Reprocess windows; adjustment lines rather than silent changes | Not in demo |
| P1 | Real-time aggregates | Spend and usage visible within 5 minutes | Live: Real-time Usage Aggregates in Capacity |
| P1 | Attribution tags | Project, environment, team and API key for chargeback | Live: Attribution & Chargeback in Capacity |

### F. Billing, payments, revenue

| Pri | Feature | Detail | Shipped status |
|---|---|---|---|
| P0 | Invoice engine | Monthly in arrears for usage, in advance for commits and reserved; invoice lines trace to rated usage | Live: Generate Invoice; invoices with credits applied and tax |
| P0 | Payments | Stripe card for self-serve; ACH and wire for invoiced accounts | Live (simulated) |
| P0 | Tax | Sales tax and VAT calculation (e.g., Stripe Tax or Avalara) | Live: Tax (8.75%) line on invoices |
| P0 | Dunning and suspension | Retries, notices, grace periods, entitlement downgrade | Not in demo |
| P1 | Credit notes and disputes | Self-serve credit memo workflow with approvals | Live: Credit Notes & Disputes |
| P1 | Revenue recognition hooks | ASC 606 schedules for commits, breakage on expired credits, NetSuite journals | Live (simulated): Integrations |
| P1 | Multi-entity, multi-currency | Invoice from the right legal entity and currency | Documented in Docs; not a separate demo screen |
| P2 | Marketplace billing | Report usage to cloud marketplaces | Live (simulated): Integrations |

### G. Products & Customer Insights, and Moneti

Shipped as **Products & Customer Insights** (`/insights`, and `/analytics`, which serves the same page). A section switcher toggles **Product Insights** and **Customer Insights**. The page opens on Customer Insights by default, and deep links such as `?section=customer#sales-opportunities` open a section and scroll to it.

| Pri | Feature | Detail | Shipped status |
|---|---|---|---|
| P0 | Revenue dashboards | MRR, NRR, ARPU, revenue by product line and SKU, commit burn-down | Live: Dashboard |
| P1 | Margin analytics | Gross margin by SKU, customer and GPU type; utilization of reserved capacity | Live: Product Insights (Margin by SKU, GPU Utilization) and Customer Insights (Customer margin, Reserved utilization by customer); Pricing & Margin Manager |
| P1 | Discount leakage | Realized price versus list by rep, segment and SKU | Live: Discount Leakage in Product Insights; Discount Analytics |
| P1 | Pricing experiments | A/B or geo or cohort tests on price points and packaging, with guardrail metrics | Live: Pricing Experiments and Packaging Experiments in Product Insights |
| P2 | Willingness-to-pay research | Van Westendorp and Gabor-Granger survey results linked to customer segments | Live: Willingness-to-Pay Research (optimal price point, acceptable range) |
| P2 | Price simulator | Re-rate the last 90 days under a draft price book | Live: Price Simulator in Product Insights |
| P0 | Sales opportunities: cross-sell | Customers spending heavily on one product but not using others; what they use, what they don't, what to pitch, estimated incremental monthly revenue | Live: Customer Insights → Sales Opportunities |
| P0 | Sales opportunities: volume growth (share of wallet) | Customers with high overall inference spend where we serve under 50% of their volume | Live: Customer Insights → Sales Opportunities |
| P0 | High revenue growth customers | Accounts growing ≥ 25% quarter over quarter with ≥ $2,500 monthly revenue | Live: Customer Insights |
| P0 | Customer cohorts | Net revenue retention heatmap by signup month; spend-tier and use-case cohorts; lifecycle groups | Live: Customer Insights |
| P0 | Dashboard highlight | Sales Opportunities at the top of the dashboard body with "See more" to the insights page | Live: Dashboard |
| P1 | Moneti copilot | Plain-language answers on pricing, margin, cross-sell, share of wallet, growth, cohorts and pitches | Live: Dashboard (client-side, deterministic) |
| P1 | Contextual help | Hover explanation on every column, metric and form field | Live: InfoTip glossary (about 400 entries) across the app |

#### G.1 Product Insights (shipped)

| Card | Contents |
|---|---|
| Margin by SKU | Gross margin by product: SKU, revenue, COGS, margin |
| GPU Utilization | GPU utilization and margin by GPU type, plus reserved capacity utilization |
| Discount Leakage | Realized versus list by sales rep, segment and SKU |
| Pricing Experiments | A/B tests on pricing and packaging (illustrative) |
| Willingness-to-Pay Research | Optimal price point and acceptable range |
| Price Simulator | Re-rate the last 90 days under a draft price book: price change, lookback period, revenue before and after, revenue delta, customer impacts |
| Packaging Experiments | Bundle vs à la carte; freemium tier test |

#### G.2 Customer Insights (shipped, in page order)

**1. Sales Opportunities**

- **Cross-sell opportunities.** A **product adoption matrix** shows which customers use which of the five catalog products (Dedicated Inference (GPU), Model APIs, Training, Sandboxes, Dedicated Deployments). Below it, a table of the top 8 lists each customer's monthly spend, primary products, products not used, recommended products, a rationale with the pitch, and estimated incremental monthly revenue. Example (demo data): "Heavy Model APIs + Dedicated Inference (GPU) ($28,140/mo), no Training and Sandboxes → pitch Training for fine-tuning / continued pretrain; pitch Sandboxes for eval / agent loops."
- **Volume growth opportunities.** Customers where our share of their estimated total inference spend is under 50%. A stacked bar compares **our spend vs other (estimated)** for the top 6. The table shows estimated total inference spend, spend with us, share of wallet, where the rest likely goes (e.g., Azure OpenAI, Together AI, Fireworks, in-house GPUs), **headroom → 50%**, **headroom → 75%** and a suggested play (e.g., "Compete vs Azure OpenAI: commit + migration credits to capture $20,294/mo to 50% share"). A "Share of wallet < 50%" checkbox filters the list. Total inference spend is labeled as an estimate, not a live competitor feed.

**2. High revenue growth customers.** Accounts with quarter-over-quarter revenue growth of at least 25% and current monthly revenue of at least $2,500, sorted by QoQ growth. Columns: current MRR, 3 months ago, 6 months ago, MoM %, QoQ %, 6-month $ growth, driving products (top 3 by spend) and a trend sparkline of the last 6 months.

**3. Customer cohorts**

- **Signup-month NRR heatmap**: rows are signup months (Jan–Nov 2026), columns are months since start (0–5).
- **Segment & use-case cohorts**: spend tiers (Enterprise, Growth (Startup), Startup / Self-serve) and use cases (LLM inference, Dedicated GPU / image-video, Training / fine-tune, Speech & agent sandboxes), each with customer count, spend, growth and margin.
- **Lifecycle view**: New, Expanding, Steady, Contracting and At-risk, each with customer count and monthly revenue.

**4. Existing customer tools, at the bottom.** Customer margin, Reserved utilization by customer, and the Self-Serve → Commit Breakeven calculator.

Demo figures (synthetic, computed from the shipped data):

| Signal | Demo value |
|---|---|
| Cross-sell opportunities | 16 customers, about $72.0K/mo estimated incremental |
| Volume growth (<50% share of wallet) | 15 customers, about $72.3K/mo headroom to 50% |
| High revenue growth customers | 12 customers, about $120.2K combined 6-month $ growth |
| Lifecycle groups | New 3, Expanding 4, Steady 7, Contracting 0, At-risk 2 |

#### G.3 Dashboard (shipped)

Order on `/dashboard`:

1. **Coming up next banner** at the very top of every app page, dismissible for the session: "monetization across the AI value chain — AI applications, personal agents, and physical AI", with a Learn more link to Docs.
2. **Moneti**, the monetization copilot.
3. **Sales Opportunities highlight**: three tiles (Cross-sell: customers and estimated incremental $/mo; Volume growth (<50% SoW): customers and headroom to 50%; High revenue growth: customers and combined 6-month $ growth), then the **top 3 opportunities**, each with a type badge, a one-line pitch and estimated $/mo. **See more** links to `/insights?section=customer#sales-opportunities`.
4. **KPIs**: Net Revenue Retention (118%), ARPU, Quote Cycle Time (3.2 days), Billing Accuracy (99.94%), Discount Leakage, Self-Serve → Commit. Then the Self-Serve → Commit Breakeven calculator, Revenue by Product Line, Contract Summary with commit burn-down, the Batch Inference launch card (when published), and a "Coming up next: across the AI value chain" card.

#### G.4 Moneti, the monetization copilot (shipped)

Moneti greets users with "Hi, I'm Moneti, your monetization copilot". It runs client-side with deterministic keyword and synonym matching, with no LLM and no API keys. It answers:

- **How-to questions** about the app, with steps and a link to the page: building a quote, changing GPU prices and margins, browsing the Price Book, billing and metering, onboarding, launching a new product, capacity and spend controls, Products & Customer Insights, integrations, Docs, the walkthrough and the dashboard.
- **Insight questions**, answered from the same data as Customer Insights:
  - "Who are our best cross-sell opportunities?"
  - "Which customers are under 50% share of wallet?"
  - "Who's growing fastest?"
  - cohort questions
  - "What should I pitch to <customer>?", which combines that customer's cross-sell, share-of-wallet and growth signals.

Suggested question chips cover the first three insight questions plus "How do I build a quote?" and "Where do I change GPU prices and margins?".

### H. Onboarding, launch, docs and help (shipped)

| Area | What shipped |
|---|---|
| Client onboarding (`/onboarding`) | Readiness score, time to first invoice, remaining steps; inference pricing templates; price list CSV import with column mapping, validation and preview; customers and contracts CSV import with dedupe; shadow billing; sales readiness (quote playbook, sandbox quote exercise); self-serve to first invoice; usage sources, test event validator and live event stream |
| New Product Launch (GTM) (`/product-launch`) | Generic launch workspace with presets for Batch Inference, Fine-tuning Jobs and Dedicated Reserved Capacity: product definition and value metric, pricing model design with live margin, packaging integration and entitlements, rollout plan, grandfathering, GTM plan, success metrics and guardrails, readiness checklist. `/launch-batch` redirects here. |
| Walkthrough (`/walkthrough`) | Executive walkthrough (~3 min) covering the dashboard with opportunities and Moneti, the MegaCorp $500K deal, deal desk approval, contract → usage → commit drawdown, invoice, Pricing & Margin Manager, Products & Customer Insights, and next priorities including expansion from Customer Insights. A floating demo guide steps through the app. |
| Docs (`/docs`) | Concepts, formulas and how-tos for every screen, including Pricing & Margin Manager tabs, CPQ approval rules, billing, capacity, launch stages, the insights page and the AI value chain roadmap |
| Contextual help | InfoTip hover glossary on columns, metrics, tiles and form fields site-wide |
| Landing page (`/`) | Matrix-themed Ragi's Garage intro: "Welcome to Ragi's Garage", "Building the world's best monetization systems for builders across the AI Value Chain.", "One product. GTM → billing: pricing, packaging, quoting, and insights — straight through to metering and invoicing." Five rows: Hyperscalers, Inference Platforms (live → dashboard), Frontier Models, AI Applications, Personal Assistants (B2B and B2C) |

### Non-functional requirements

| Area | Requirement |
|---|---|
| Metering accuracy | Idempotent ingestion; zero lost events; daily reconciliation of metered usage against infra logs within 0.1% |
| Latency | Entitlement check p99 under 10 ms (in the request path); usage visible within 5 min; invoice run under 1 hr |
| Scale | Billions of usage events per day, aggregated at the edge before rating |
| Auditability | Immutable log of every price, quote, approval, contract and invoice change, with actor and timestamp |
| Financial correctness | Decimal arithmetic, defined rounding rules, double-entry credit ledger |
| Multi-currency and tax | Currency per account; tax engine integration; tax-compliant invoices |
| Security and compliance | SOC 2 Type II, SSO/SCIM, role-based access (rep, deal desk, finance, admin), PII minimization |
| Availability | Billing and rating degrade gracefully; inference never blocks on billing (fail open and reconcile later) |
| Explainability of insights | Every opportunity shows its inputs (spend by product, estimated total spend, growth window) and labels estimates as estimates |
| Integrations | Stripe (payments, tax), Salesforce (CRM/CPQ), NetSuite (GL, rev rec), DocuSign, Snowflake (analytics), Slack (approvals) |

---

## 4. Architecture and data model

**Flow**

- Baseten inference, training and sandboxes emit usage events → metering pipeline (dedupe, enrich, aggregate).
- Catalog and price book (versioned rates, COGS) → CPQ and contracts, and → rating engine. The Pricing & Margin Manager owns list prices, discount settings, costs and floors, and feeds the approval rules used by CPQ.
- The entitlement service allows or limits requests in the inference path.
- CPQ and contracts → credit and commit ledger.
- Metering pipeline → rating engine → ledger (drawdown, overage) → invoicing (Stripe, tax, dunning) → NetSuite, Salesforce, warehouse.
- Rated usage, contracts and margin data → Products & Customer Insights (product margin and experiments; cross-sell, share of wallet, high growth, cohorts) → dashboard highlight and Moneti → sales and customer success actions back into CPQ.

### 4.1 Core entities

| Entity | Key fields | Relates to |
|---|---|---|
| Product | id, line (Model APIs, Dedicated, Training, Sandboxes, Loops, Dedicated Deployments), status | has many SKUs and Meters |
| Meter | id, unit (token_in, token_out, gpu_second…), aggregation, dimensions (model, gpu, region) | Product; feeds Prices |
| Price | meter_id, price_book_version, model (flat, tiered, volume), unit_amount, currency, effective_from/to | Meter, PriceBook |
| Cost | SKU or GPU type, cost per unit, utilization assumption, overhead % | Price; margin calculations |
| Discount policy | approval thresholds by tier, discount floors by scope (global, family, SKU), commit-level schedules | Quote approvals, margin caps |
| Plan | id, name, base fee, included entitlements, price modifiers | Entitlements, Prices |
| Entitlement | feature key, limit, scope (account, project), source (plan, add-on, contract) | Plan, Contract |
| Quote | account, line items, discounts, term, ramp schedule, approvals, status | becomes a Contract |
| Contract | term, price overrides, commit, reserved capacity, renewal terms, signed doc | Commits, Subscriptions |
| Commit | amount, period schedule (ramp), eligible products, overage rate, true-up rule | Contract; Credit ledger |
| Subscription | account, plan, add-ons, billing cycle, status | Plan, Contract |
| UsageEvent | idempotency_key, account, meter, quantity, dimensions, timestamp | Meter; rated into lines |
| Invoice | period, lines (rated usage, commits, credits applied), tax, status | Subscription, Contract |
| Credit ledger | entry type (grant, purchase, drawdown, expiry), amount, balance, source | Account, Commit, Invoice |
| Customer product spend | customer, spend per product, total monthly spend, estimated total inference spend, share of wallet | Cross-sell and volume growth opportunities |
| Opportunity | customer, type (cross-sell, volume growth, high growth), rationale or pitch, estimated $/mo | Sales Opportunities, dashboard highlight, Moneti |
| Cohort | signup month, spend tier, use case or lifecycle stage, NRR by months since start | Customer cohorts |

---

## 5. Use case: launching Batch Inference for Model APIs

The feature: Model APIs Batch. Customers upload a JSONL file of requests to any supported Model API, results come back within a set completion window, and they pay a lower per-token rate. Baseten fills the load with its spare GPU capacity. In the demo this launch is one preset in the **New Product Launch (GTM)** workspace, alongside Fine-tuning Jobs and Dedicated Reserved Capacity.

### 5.1 Why this feature over the alternatives

| Candidate | Customer pull | Economics | Story strength |
|---|---|---|---|
| Batch for Model APIs (chosen) | Evals, synthetic data, backfills, RL rollouts; Together sells it | Uses idle and off-peak GPU capacity, so it improves margin | Fills a documented gap (async is not on Model APIs) and touches every module |
| Priority / guaranteed-latency tier | Strong for enterprise | Premium pricing, but needs reserved headroom | Overlaps with the existing "Fast" SKUs and reserved compute |
| New GPU tier (e.g., B300) | Real, but price is mostly cost-plus | Thin pricing story | Mostly a catalog entry |

Batch also tests the platform: a new value metric dimension (completion window), commit drawdown at a different rate, entitlements (queue limits), a quote template, and an experiment on the discount level.

### 5.2 Pricing research and willingness to pay

- Benchmark: Together sells batch at up to 50% off real-time with a 24-hour completion window. Fireworks sold batch at 50% off but has paused it and points customers to preemptible deployments, which suggests running batch is hard and Baseten could stand out on reliability.
- Usage mining: find Model API accounts with high-volume, non-streaming, high-latency-tolerant traffic (nightly spikes, very large prompts) and size the volume that would move to batch versus new volume.
- Interviews (15–20) across eval teams, data labeling, RL and agent shops: test acceptable completion windows (1 h, 24 h) and the discount needed to switch (Van Westendorp).
- Cost model with infra and finance: marginal cost of off-peak GPU capacity versus the real-time serving cost of each model, with a margin floor per model.

### 5.3 Value metric and proposed price points

Value metric: keep tokens (input, cached input, output) so customers compare directly with real-time. Add a completion window dimension. The discount is set per window as a single multiplier on list price, which keeps it easy to explain.

| Option (proposed) | Completion window | Price vs real-time list |
|---|---|---|
| Batch | Within 24 hours | 50% off (proposed, matches Together) |
| Flex (phase 2) | Within 1 hour, best effort | 25% off (proposed) |
| Cached input on batch | Same window | Cached rate × same multiplier (proposed) |

| Model | List in / out | Batch in / out (illustrative) |
|---|---|---|
| GPT OSS 120B | $0.10 / $0.50 | $0.05 / $0.25 |
| DeepSeek V4.1 Flash | $0.30 / $1.20 | $0.15 / $0.60 |
| GLM-5.3 | $1.40 / $4.40 | $0.70 / $2.20 |
| Kimi K3 | $3.00 / $15.00 | $1.50 / $7.50 |

List prices are Baseten's actual prices. Batch prices are my proposal at a 50% multiplier.

### 5.4 Batch savings calculator (illustrative)

The interactive version of this calculator lives on the Canvas version of this spec.

| Input | Example |
|---|---|
| Model | GLM-5.3 ($1.40 in / $4.40 out per 1M tokens) |
| Input tokens | 1,000M |
| Output tokens | 200M |
| Batch discount | 50% |

| Result | Amount |
|---|---|
| Real-time cost at list | $2,280.00 |
| Batch cost (proposed) | $1,140.00 |
| Customer saves | $1,140.00 |

### 5.5 Packaging into existing offerings

| Offering | Batch access (proposed) | Entitlement |
|---|---|---|
| Pay-as-you-go (self-serve) | Included, no add-on | Queued-token limit per model (e.g., 1B), 24 h window only |
| Pro / prepaid credits | Included | Higher queue limit; credits spend at the batch rate |
| Enterprise / committed | Included, with negotiable limits | Custom queue limits, Flex window, priority within the batch queue |
| Dedicated deployments | Existing async inference stays as is | Customer's own GPUs, so no token discount; marketed together as "offline inference" |
| Dedicated Deployments | Router can send non-urgent jobs to batch | Budget policy option: "route to batch when the deadline allows" |

Included rather than a paid add-on, because the discount is the incentive. Charging for access would reduce the volume that makes batch pay off.

### 5.6 Integration with existing contracts and credits

| Topic | Approach |
|---|---|
| Commits | Batch usage draws down existing committed spend at the batch rate. No contract amendment, because contracts already cover "new SKUs at then-current list price less the contract discount" (clause added if missing). |
| Discount stacking | Proposed: batch multiplier applies after contract discount, with a margin floor per model. Stacking beyond a set effective discount goes to deal desk. The per-SKU margin-floor cap in CPQ enforces this in the demo. |
| Prepaid credits and promos | Credits apply to batch the same way; promotional credits can be limited to real-time if margin requires. |
| Grandfathering | No existing price changes, so nothing needs grandfathering. Customers using workarounds (self-built queues on dedicated) get migration guidance and a cost comparison. |
| Cannibalization guardrail | Watch accounts whose real-time spend drops as batch rises; the target is mostly new volume. |
| Renewals | The quote tool flags accounts with batch-eligible traffic so AEs can include batch volume when sizing commits. |
| Expansion | After launch, Batch becomes a cross-sell target in Customer Insights for accounts with heavy real-time Model API spend. |

### 5.7 How the platform supports the launch, step by step

1. **Catalog.** Create SKU family Model APIs › Batch with a completion_window dimension, linked to each supported model.
2. **Meters.** Reuse token_in, token_cached, token_out meters with an added mode=batch dimension. No new pipeline.
3. **Rate card.** Price rule: batch price = list × 0.5, effective-dated for GA; private beta price book scoped to beta accounts.
4. **Simulate.** Re-rate 90 days of eligible traffic at 40%, 50% and 60% off to project revenue, margin and cannibalization.
5. **Entitlements.** Add batch.enabled and batch.queue_tokens limits to each plan; beta via feature flag.
6. **Quote templates.** Add Batch lines to Enterprise templates; approval rule triggers when effective discount exceeds the floor.
7. **Billing.** Invoices show batch lines separately with a "saved vs real-time" subtotal; credits and commits draw down automatically.
8. **Measure.** Launch dashboard: batch revenue, share of new versus migrated volume, GPU utilization lift, margin per model.

### 5.8 Go-to-market plan

| Phase | Timing (proposed) | Scope | Exit criteria |
|---|---|---|---|
| Private beta | Weeks 0–6 | 10–15 design partners, 3–5 models, 24 h window | ≥ 95% jobs within window; WTP validated; billing reconciles |
| Public beta | Weeks 6–12 | All self-serve accounts, discount experiment live | Conversion and cannibalization within guardrails |
| GA | Week 12+ | All popular models, Enterprise limits, dedicated deployments routing | SLA published; sales enablement done |
| Phase 2 | After GA | Flex 1 h window; batch for fine-tuned models | Demand from beta feedback |

**Messaging and launch assets**

- Message: "Same models, half the price, when you can wait."
- Pricing page: a Batch column in the token table plus a cost calculator
- Docs: quickstart, JSONL format, webhook and result retrieval
- Launch blog with a customer story (eval or synthetic data)

**Sales enablement**

- Battlecard versus Together batch and Fireworks' paused batch
- Talk track: use batch volume to grow commits
- Deal desk playbook for discount stacking
- CS outreach to accounts with batch-eligible traffic, prioritized from Customer Insights

### 5.9 Success metrics and experiment design

| Metric | Target (illustrative) |
|---|---|
| Batch adopters (accounts) | 20% of active Model API accounts in 90 days |
| Net-new token volume share | ≥ 60% of batch tokens are incremental |
| Gross margin on batch | At or above the real-time margin per model (off-peak capacity) |
| GPU utilization lift | +X points off-peak (baseline set with infra) |
| Jobs within window | ≥ 99% at GA |

Experiment: in public beta, randomize new self-serve accounts into 40% versus 50% off. Primary metric: batch revenue per account. Guardrails: real-time revenue per account and margin. Run 4–6 weeks or until a pre-registered sample size is reached. Enterprise accounts are excluded and priced through deal desk.

### 5.10 Risks and mitigations

| Risk | Mitigation |
|---|---|
| Cannibalizes real-time revenue | Window-based eligibility; track migrated volume; adjust discount |
| Capacity crunch causes missed windows | Preemptible scheduling, queue limits, credit back missed jobs |
| Discount stacking erodes margin | Margin floor rules, per-SKU caps and deal desk approval |
| Operational complexity (Fireworks paused its batch) | Phased beta, model allow-list, SLA only at GA |

---

## 6. Demo (shipped v2) and platform KPIs

The live demo is at [ragisgarage.dev](https://www.ragisgarage.dev). "Monetization for Inference Platforms" on the Ragi's Garage landing page opens the dashboard. All data is synthetic.

### 6.1 Shipped screens

| # | Screen | Route | What it shows |
|---|---|---|---|
| 1 | Ragi's Garage landing | `/` | Matrix-themed intro and the five AI Value Chain rows; Inference Platforms is live |
| 2 | Dashboard | `/dashboard` | Coming up next banner, Moneti, Sales Opportunities highlight (3 tiles + top 3 with "See more"), KPIs, breakeven calculator, revenue by product line, contract summary and commit burn-down, Batch launch card |
| 3 | Client onboarding | `/onboarding` | Readiness score, price list and customer CSV import, shadow billing, sales readiness, metering setup |
| 4 | Price Book & Catalog | `/price-book` | Real Baseten SKUs and rates, meters, Model APIs Batch, multi-currency display, plans, promotions, bundles, discount schedules, COGS and margin |
| 5 | Pricing & Margin Manager | `/pricing-admin` | Manage Pricing, Discount Settings, Costs, Product Margin, Customer Margin, Discount Analytics with the 5-bucket distribution |
| 6 | Custom Quotes (CPQ) | `/quotes` | Multi-line builder, per-SKU margin-floor cap, deal economics, approval routing and comments, usage forecast, deal guidance, renewals and expansions |
| 7 | Usage & Billing | `/billing` | Usage simulation, usage events, credit ledger, commit remaining and overage, plan change, invoices, credit notes, Batch savings |
| 8 | Capacity & Controls | `/capacity` | Reserved GPU capacity, utilization, burst billing, spend controls, attribution and chargeback, real-time aggregates |
| 9 | Products & Customer Insights | `/insights`, `/analytics` | Product Insights and Customer Insights (Sales Opportunities, High revenue growth customers, Customer cohorts, customer margin, reserved utilization, breakeven) |
| 10 | Integrations | `/integrations` | Salesforce opportunities, ASC 606 revenue recognition and NetSuite journal, marketplace offers and billing, partner and startup programs |
| 11 | New Product Launch (GTM) | `/product-launch` | Launch workspace with Batch, Fine-tuning and Reserved Capacity presets |
| 12 | Walkthrough and Docs | `/walkthrough`, `/docs` | Executive walkthrough, floating demo guide, documentation and glossary |

### 6.2 Demo script (about 6 minutes)

| Time | Step | Detail |
|---|---|---|
| 0:00 | Ragi's Garage | Landing page: one product, GTM → billing, across the AI Value Chain. Open Monetization for Inference Platforms. |
| 0:30 | Dashboard | Coming up next banner, then Moneti, then Sales Opportunities: cross-sell, volume growth and high-growth tiles, top 3 opportunities with pitches. Ask Moneti "Who are our best cross-sell opportunities?" |
| 1:15 | The problem | Tokens, GPU-minutes, sandboxes and dedicated deployments are priced separately. Show today's price book loaded into one catalog. |
| 1:45 | Pricing & Margin Manager | List prices and change log, approval thresholds and discount floors, costs, margin waterfall, discount distribution by SKU. |
| 2:30 | Enterprise quote | AE builds the MegaCorp $500K deal. A line discount is capped at the SKU's margin floor (L4: about 13% max at a 35% floor); a discount above threshold triggers deal desk; approve with a comment. |
| 3:30 | Contract to bill | Signed quote creates the contract; usage events stream in; commit draws down; invoice shows each line's source. |
| 4:15 | Launch a product | PM opens the Batch Inference preset in New Product Launch (GTM), sets price modifier and margin floor, packages into plans, publishes; dashboard shows launch metrics. |
| 5:00 | Customer Insights | See more → Sales Opportunities; cross-sell matrix, share-of-wallet headroom, high revenue growth with sparklines, NRR heatmap and lifecycle groups. |
| 5:45 | Close | One system: a change made once applies everywhere, from GTM to billing. |

### 6.3 Platform KPIs

| KPI | Why it matters | Target direction |
|---|---|---|
| Net revenue retention | Usage expansion and commit growth | Up |
| ARPU by segment | Packaging and upsell effectiveness | Up |
| Self-serve to commit conversion | Bridge from PLG to sales-led | Up |
| Quote cycle time | Days from quote to signature | Down (e.g., -50%) |
| Approval SLA | Deal desk turnaround | Under 24 h |
| Billing accuracy | Invoices with no disputes or corrections | ≥ 99.9% |
| Discount leakage | Realized versus list beyond guardrails | Down |
| Gross margin by SKU | Unit economics of GPU-backed products | At or above target |
| Time to launch a pricing change | Pricing agility | Days, not quarters |
| Cross-product attach | Products per customer; cross-sell conversion | Up |
| Share of wallet | Our share of each customer's inference spend | Up, toward 50% then 75% |
| Expansion pipeline from insights | $ value of surfaced cross-sell, volume and growth opportunities worked by sales | Up |

---

## 7. Sources

- Baseten pricing: https://www.baseten.co/pricing/
- Product Manager, Pricing & Monetization: https://jobs.ashbyhq.com/baseten/bed53da9-5d16-482a-94ed-12992dfe0cfe
- Async inference docs: https://docs.baseten.co/inference/async
- Baseten blog: https://www.baseten.co/blog/
- Together AI batch inference: https://www.together.ai/batch-inference
- Fireworks Batch API docs: https://docs.fireworks.ai/guides/batch-inference
- Modal pricing: https://modal.com/pricing
- Live demo: https://www.ragisgarage.dev/dashboard (commit c6e4b75)
- Original spec (Dec 12, 2026): Baseten Monetization Platform — Product Spec (Canvas)
- Sibling PRDs: Nebius (Hyperscalers), SpaceXAI + GrokBot (Frontier Models), Perplexity & Cognition (AI Applications), Instinct & Muse (Personal Assistants)


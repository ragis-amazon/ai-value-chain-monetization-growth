# Nebius Monetization Platform — Hyperscaler PRD

*Ragi's Garage · Monetization for Hyperscalers · Prepared Dec 17, 2026*

> **How to read this.** Nebius list prices and terms below were read on Dec 17, 2026 from nebius.com/prices, the Nebius docs, the Token Factory public model catalog and Nebius's Q3 2026 shareholder letter. Competitor prices were read from coreweave.com/pricing and lambda.com/pricing the same day. Anything marked "proposed" or "illustrative" is Ragi's Garage design input, not Nebius data. Customer names, usage and COGS in examples are synthetic.

**Thesis.** One unified monetization platform from GTM to billing: catalog, packaging, CPQ and quotes, commits and drawdowns, capacity reservations, COGS, utilization and margin, metering and invoicing, Product and Customer Insights (cross-sell, share-of-wallet volume growth, cohorts) and the Moneti copilot. For a hyperscaler or neocloud like Nebius, that platform has to handle realities a token-priced inference company never sees: multi-node InfiniBand clusters sold for years at a time, dynamic spot pricing on preemptible VMs, reservations that are paid whether used or not, commits that should draw down across compute, storage and Token Factory, and COGS that changes by region, power contract and GPU generation.

---

## 1. Context: Nebius pricing and packaging today

Nebius sells three ways at once:

- **Self-serve pay-as-you-go (PAYG).** Per-second GPU billing at published on-demand rates, card payments through Stripe, a $25 minimum first payment, PDF invoices by email.
- **Dynamic spot pricing on preemptible VMs.** Market-driven prices per GPU platform and region that can change every 15 minutes, with optional max-price "pricing policies".
- **Sales-led commitments and capacity reservations.** Companies contact sales for commitment discounts and capacity block groups. Since Q3 2026 Nebius has also run reserve auctions and sold 3–6 month clusters at a premium.

### 1.1 GPU instances (published, nebius.com/prices)

| GPU platform | vCPUs | RAM (GB) | Preemptible (spot), $/GPU-hr | On-demand, $/GPU-hr |
|---|---|---|---|---|
| NVIDIA GB300 NVL72 | 112 | 800 | — | Contact us |
| NVIDIA HGX B300 | 24 | 346 | from $0.99 | $9.50 |
| NVIDIA GB200 NVL72 | 112 | 800 | — | Contact us |
| NVIDIA HGX B200 | 20 | 224 | from $0.99 | $8.50 |
| NVIDIA HGX H200 | 16 | 200 | from $0.79 | $5.40 |
| NVIDIA HGX H100 | 16 | 200 | from $0.79 | $4.50 |
| NVIDIA RTX PRO 6000 | 24 | 218 | from $0.79 | $1.80 |
| NVIDIA L40S with Intel CPU | 8–40 | 32–160 | from $0.74 (flat rate) | from $1.55 |
| NVIDIA L40S with AMD CPU | 16–192 | 96–1152 | from $0.90 (flat rate) | from $1.82 |

Notes from the pages:

- Spot prices are dynamic and depend on available capacity, cluster utilization, customer demand and pricing preferences. They can change as often as every 15 minutes, are **not capped and can rise above on-demand**. A max price in a pricing policy stops the VM if the spot price exceeds it.
- L40S preemptible instances are excluded from spot pricing and billed at a flat rate. The compute docs list L40S at $1.35 per GPU-hour plus $0.012 (Intel) or $0.010 (AMD) per CPU-hour and $0.0032 per GiB-hour of RAM, with preemptible L40S GPU at $0.65.
- Billing unit for GPUs is 1 second; pricing unit is 1 hour. Stopped VMs are not charged for compute.
- Regional availability differs by platform (for example B300 in uk-south1, eu-west2 and us-north1; H100 only in eu-north1). Prices are in USD, except Israeli companies, which are priced in ILS.

**CPU-only instances:** AMD EPYC Genoa from $0.13 per CPU-hour (docs: $0.015 per CPU-hour + $0.0045 per GiB-hour RAM); Intel Ice Lake from $0.06 (docs: $0.012 + $0.0045).

### 1.2 Storage, Kubernetes, Slurm and networking (published)

| Item | Price | Unit |
|---|---|---|
| Shared Filesystem (by Nebius) | $0.0800 | GiB/month |
| WEKA filesystem | $0.1000 | GiB/month |
| Object storage — Standard (volume) | $0.0147 | GiB/month |
| Object storage — Standard (egress) | $0.0150 | GiB |
| Object storage — Intelligent, Warm tier | $0.030 | GiB/month |
| Object storage — Intelligent, Cold tier | $0.010 | GiB/month |
| Object storage — Intelligent (egress) | Free | — |
| Object storage — Enhanced (volume) | $0.1100 | GiB/month |
| Object storage — Enhanced (egress) | Free | — |
| Block volumes without data replication | $0.0530 | GiB/month |
| Block volumes with erasure coding | $0.0710 | GiB/month |
| Block volumes with 3x mirroring | $0.1180 | GiB/month |
| Block volumes — local SSD | $0.065 | GiB/month |
| Managed Service for Kubernetes | Free (pay for underlying compute and storage) | — |
| Managed Soperator (Slurm on Kubernetes) | Free software, consumption-based | — |
| Networking: egress/ingress, public IP | Free | — |

Object Storage also charges Standard class A requests at $0.0034 per 1,000 and class B at $0.00028 per 1,000. Serverless AI and Managed Kubernetes bill at Compute prices. InfiniBand is part of multi-node GPU clusters and has no separate published price.

### 1.3 Token Factory (formerly Nebius AI Studio), published per-token prices

Read from the public Token Factory model catalog (tokenfactory.nebius.com/model-catalog.md) on Dec 17, 2026. $ per 1M tokens.

| Model | Input | Cached input | Output |
|---|---|---|---|
| Nemotron-3-Nano-30B-A3B | 0.06 | 0.012 | 0.24 |
| gpt-oss-120b | 0.15 | 0.10 | 0.60 |
| GLM-5.3-Flash | 0.15 | 0.03 | 0.50 |
| DeepSeek V4.1 Flash 1017 | 0.30 | 0.006 | 1.20 |
| DeepSeek V4.1 Flash 1017 fast | 0.60 | 0.012 | 2.40 |
| DeepSeek-V4-Pro-0813 | 1.32 | 0.04 | 3.96 |
| GLM-5.3 / GLM-5.4 | 1.40 | 0.26 | 4.40 |
| Kimi-K3.1-Pro | 2.00 | 0.20 | 10.00 |
| Kimi-K3 | 3.00 | 0.30 | 15.00 |

Token Factory packaging, from the enterprise inference page:

| Capability | Starter | Enterprise Platform |
|---|---|---|
| Scale and rate limits | 400K TPM / 600 RPM baseline, burst on request | Unlimited throughput, autoscaling |
| Reliability | Best-effort 99% availability | 99.5% SLA with reserved capacity and fail-over |
| Deployment | Shared endpoints | Dedicated endpoints |
| Support | Docs and 24h email | Dedicated Slack, solution architect, POC credits |
| Pricing | Pay-as-you-go | Custom usage commits, post-paid billing, volume discounts |

Self-service dedicated endpoints are billed only while at least one replica runs, run on shared on-demand capacity, and do not hold GPUs across restarts. Guaranteed capacity requires sales.

### 1.4 Commercial constructs today

| Construct | What the docs say | Monetization implication |
|---|---|---|
| PAYG | Default model; real-time PAYG balance; card threshold charges; suspension if a charge fails | Works for self-serve; no plan tiers |
| Commitment discounts | Companies only; commit to GPUs, vCPUs, RAM, disks and shared filesystems for a set period; grouped in "orders" tied to an addendum; generally prepaid; changes go through sales | Resource-specific, not dollar-based; Object Storage and Token Factory are not listed as eligible |
| Capacity reservations | Capacity block groups reserve N GPUs; requested through a Nebius manager, who also prepares the commitment addendum; VMs fall back to PAYG when a reservation is exhausted or expires | Reservation and billing model are loosely coupled; utilization is visible per block but not priced or acted on |
| Spot / preemptible | Dynamic price per platform and region; pricing policy max price; 60-second SIGTERM before stop; invoice shows period totals, detail in FOCUS 1.2 export | Great price discovery, but spot spend sits outside commitments |
| Token Factory billing | Separate billing account, prepaid balance, promo codes, card or bank transfer | Separate wallet and account from AI Cloud |
| Programs | Startup credits up to $50,000 for AI Cloud or Token Factory (raised $5M+ from approved partners); promo codes | Credits are managed outside contracts |

### 1.5 Market signals from Nebius's Q3 2026 shareholder letter (Nov 12, 2026)

- Q3 2026 revenue $980.8M, up 571% year over year.
- Customers committed over $12B in contract value since the start of Q3.
- Annual contract value per MW exceeded $25M in Q3 (weighted average of 1–5 year deals), up from over $20M in Q2; prices rose on average more than 20% per GPU-hour versus Q2.
- Prepayments on Q3 deals covered over 100% of associated capex, up from 50–60% in Q2; over 90% of Q3 contract value carried a prepayment.
- New pricing mechanisms: reserve auctions cleared more than 15% above the reserve price; live spot prices at times exceeded the on-demand rate; short-term 3–6 month clusters priced at more than twice the reserved rate.
- Customers move from preemptible to reserved capacity, from one GPU generation to the next, and from Token Factory into dedicated infrastructure. Token Factory is approaching a multi-hundred-million-dollar run rate, with contract value up 17x quarter over quarter.
- Five-year AI Cloud agreements, all expansions by existing customers.

These signals say the monetization problem is no longer "publish a price". It is pricing scarce capacity across many mechanisms, terms and products, and turning each entry point into a larger, longer commitment.

### 1.6 Competitor list prices (read Dec 17, 2026)

| Provider | H100 | H200 | B200 | B300 | Notes |
|---|---|---|---|---|---|
| Nebius on-demand, $/GPU-hr | $4.50 | $5.40 | $8.50 | $9.50 | GB200/GB300 NVL72: contact us |
| CoreWeave on-demand, $/GPU-hr | $8.07 | $8.14 | $14.38 | $18.80 | 8-GPU instance price ÷ 8 ($64.56, $65.12, $115.04, $150.40); GB200 NVL72 $55.08 per 4-GPU instance |
| CoreWeave spot, $/GPU-hr | $2.78 | $2.96 | $5.01 | $5.40 | 8-GPU spot price ÷ 8 ($22.24, $23.68, $40.08, $43.20) |
| Lambda instances, $/GPU-hr (8x) | $4.59 | — | $7.69 | $9.50 | Reserved capacity "contact us"; 1-Click Clusters 2 weeks–1 year: H100 $5.54–$6.16, B200 $8.87–$9.86 per GPU-hr |

CoreWeave per-GPU figures are my division of published instance prices. AWS and GCP GPU pricing pages were not retrieved for this draft, so they are left out rather than estimated.

### 1.7 Gaps and opportunities

| Gap | Why it matters for Nebius |
|---|---|
| Commitments are resource-specific and sales-only | A commit to "64 VMs × 8 H100 + 128 TiB filesystem" cannot flex when a customer moves to B200, adds storage or starts using Token Factory. Dollar-denominated, cross-product commits would follow the customer. |
| Reservations, commitments and billing are loosely coupled | Docs say reservations and billing models "do not match directly". One contract object that ties reserved GPUs, commit dollars, prepayment schedule and fallback rules removes reconciliation work. |
| Spot spend sits outside commitments | Customers who burst on preemptible VMs get no commit credit, which weakens the incentive to consolidate on Nebius. |
| Token Factory and AI Cloud have separate billing | Customers moving "from Token Factory into dedicated infrastructure" cross a billing boundary. A shared wallet and commit make that expansion natural. |
| No packaging layer | No named plans between PAYG and enterprise addenda. A ladder (PAYG, Reserved self-serve, Enterprise commit) makes the path visible. |
| Utilization and stranded capacity are reported, not monetized | Idle reserved GPUs are paid by the customer but earn nothing extra; unsold capacity can be sold as spot. Utilization should drive renewal, repricing and resale decisions. |
| Many price mechanisms, no single price governance | On-demand, spot, reserve auctions, short-term premium clusters, 1–5 year commits. Pricing needs one catalog with floors, effective dates and margin by region. |
| Insights are split by product | Cross-sell (compute ↔ storage ↔ Token Factory) and share of wallet across clouds are not surfaced to sales in one place. |

---

## 2. Vision, goals and personas

**Vision.** One system of record for how Nebius sells and bills capacity and AI services. A price, a reservation, a commit or a custom deal is set up once, and quotes, contracts, capacity allocation, rating, invoices, revenue recognition and insights all use it, from the first self-serve GPU-hour to a five-year, multi-billion-dollar cluster agreement.

**GTM → billing flow**

1. Catalog and price book: GPU platforms, regions, storage, Token Factory models, spot rules, COGS.
2. Packaging: PAYG, reserved self-serve, enterprise commit, add-ons.
3. GTM motions: self-serve checkout, reserve auctions, short-term clusters, sales-led CPQ.
4. Contracts: commits, capacity reservations, prepayment schedules, ramps, SLAs.
5. Capacity and entitlements: capacity block groups, quotas, spot policies.
6. Metering: GPU-seconds, spot intervals, GiB-seconds, tokens.
7. Rating and drawdown: contract price × usage, commit and credit ledger.
8. Invoicing, payments, prepayments, revenue recognition.
9. Product and Customer Insights and Moneti, feeding back into GTM.

### 2.1 Goals

1. Launch or change a price mechanism (spot floor, commit ladder, short-term premium, Token Factory tier) in days, with versions, effective dates and simulated revenue and margin impact.
2. Let a customer start on spot or PAYG and grow into a reserved, cross-product commit without changing billing accounts or losing history.
3. Quote multi-year cluster deals with prepayment schedules, ramps and GPU-generation swaps in hours, within margin floors by region.
4. Make every invoice line traceable to usage events, spot intervals, reservation intervals and contract terms.
5. Raise net revenue retention by surfacing cross-sell, share-of-wallet and expansion signals to sales, with utilization and stranded-capacity views for capacity planning.

### 2.2 Personas

| Persona | Job to be done | Key surfaces |
|---|---|---|
| AI-native startup / researcher | Cheap experimentation, tolerate interruption, stretch credits | Spot prices and pricing policies, credit wallet, budgets |
| AI lab infrastructure lead | Secure large clusters for months or years, predictable cost, burst for peaks | Reservation and commit view, burst options, usage export (FOCUS) |
| Enterprise platform buyer (e.g., data and AI platforms) | Multi-year capacity, procurement terms, SLAs, prepayment | Order form, commit drawdown, invoices, SLA credits |
| Inference product team | Serve open models per token, then move to dedicated endpoints | Token Factory usage, dedicated endpoint pricing, shared commit |
| Nebius account executive | Build a winning cluster quote fast | CPQ quote builder, capacity availability, deal economics |
| Deal desk / pricing | Approve terms, protect margin by region and generation | Approval queue, floors, price book versions, auctions |
| Capacity planning / infrastructure | Allocate scarce GPUs across reserved, on-demand and spot | Reservation utilization, stranded capacity, spot price signals |
| Finance / RevOps | Prepayment accounting, deferred revenue, rev rec, collections | Invoice runs, ledger, prepayment schedules, ERP sync |
| Customer success | Drive utilization and expansion before renewal | Utilization alerts, cross-sell and share-of-wallet insights |
| Moneti user (any of the above) | Ask questions in plain language | "Which reserved customers are under 60% utilized?", "Who uses H100 but not Token Factory?" |

---

## 3. Functional requirements

Priorities: P0 is the MVP and prototype, P1 is needed for production, P2 is a later differentiator.

### A. Pricing: catalog, price book, rating

| Pri | Feature | Detail |
|---|---|---|
| P0 | Product and SKU catalog | GPU platform × region × consumption mode (reserved, on-demand, preemptible/spot, short-term cluster, auction); CPU platforms; storage classes; Token Factory models and dedicated endpoints |
| P0 | Multi-dimension rate cards | $/GPU-hr by the second; $/CPU-hr and $/GiB-hr RAM for L40S and CPU; GiB per 730 hours for storage; requests per 1,000; $ per 1M tokens (input, cached, output) |
| P0 | Spot price ingestion | 15-minute spot price intervals per platform and region, minimum price, customer max price; rating per interval |
| P0 | Versioned, effective-dated price books | Draft, review, publish; scheduled changes; history; grandfathering rules for existing addenda |
| P0 | Contract-aware rating engine | Applies reservation, commit, contract, list, spot and promo prices in a fixed order and explains each rated line |
| P1 | Price mechanisms as catalog objects | Commit ladder by term and size, short-term cluster premium, reserve auction results and clearing prices |
| P1 | COGS per meter | GPU-hour cost by region, site type (owned vs third-party), power cost, GPU generation and depreciation term; utilization assumptions |
| P1 | Multi-currency | USD base; ILS list for Israeli companies |
| P2 | Price simulator | Re-rate the last 90 days of usage under a draft price book; revenue, margin and customer impact |

### B. Packaging: plans, add-ons, entitlements

| Pri | Feature | Detail |
|---|---|---|
| P0 | Plan builder | Proposed: PAYG (self-serve), Reserved (self-serve commit and reservation), Enterprise (commit, reservation, SLA, custom terms). Token Factory Starter and Enterprise map onto the same plans |
| P0 | Entitlement service | GPU platforms and regions, quota and capacity block access, preemptible access, Token Factory rate limits, dedicated endpoints, SSO/RBAC, support tier |
| P0 | Add-ons | Premium support, SLA 99.5%, custom DPA and zero-retention, extra regions, WEKA |
| P1 | Bundles | Training cluster + shared filesystem + object storage; Token Factory dedicated endpoints on reserved GPUs |
| P1 | Plan change engine | Spot → PAYG → reserved → multi-year, keeping usage history and wallet |
| P2 | Packaging experiments | Test self-serve reservation offers by cohort |

### C. Monetization: commits, reservations, credits

| Pri | Feature | Detail |
|---|---|---|
| P0 | Prepaid credit ledger | Double-entry wallet shared by AI Cloud and Token Factory: purchases, startup credits, promo codes, expiry, drawdown order |
| P0 | Cross-product committed spend | Dollar commit that draws down across reserved GPU capacity, on-demand burst, storage, Kubernetes/Slurm nodes and Token Factory tokens at contract rates |
| P0 | Capacity reservations | N GPUs × platform × region × interval; linked to the contract; fallback rules (switch to PAYG or never); utilization per block |
| P0 | Prepayment schedules | Upfront, quarterly or milestone prepayments; deferred revenue schedule; prepayment as share of contract value |
| P1 | Ramp deals | GPU counts or commit dollars that step up by quarter, including GPU-generation swaps (H100 → B200) |
| P1 | Spot burst within commit | Proposed: preemptible usage draws down the commit at realized spot price, optionally capped or excluded |
| P1 | Idle reservation options | Proposed: allow idle reserved GPUs to be lent to the spot pool with a revenue share or credit, subject to recall |
| P1 | Spend controls | Budgets, alerts, hard caps, per-project budgets, spot max-price policies |
| P2 | Auction desk | Reserve auctions for short-term capacity with clearing price capture |
| P2 | Marketplace and partner offers | Sell through partners; startup program credit graduation to paid commits |

### D. Quote-to-cash (CPQ and deal desk)

| Pri | Feature | Detail |
|---|---|---|
| P0 | Quote builder | GPUs by platform and region, term (3–6 months, 1–5 years), commit dollars, reservation intervals, ramp, prepayment schedule, storage, Token Factory commit |
| P0 | Capacity check | Quote lines checked against available capacity block groups and planned delivery dates |
| P0 | Approval matrix | Discount versus ladder, margin floor by region and generation, term, prepayment %, non-standard clauses |
| P0 | Deal economics panel | Effective $/GPU-hr, ACV, ACV per MW (where power mapping exists), prepayment coverage of capex, gross margin at expected utilization, payback |
| P0 | Order form / addendum generation | Generates the addendum; e-signature; signed quote becomes contract, reservation and commit |
| P1 | Renewal and expansion | Recontracting capacity, expansions to new generations, co-terming Token Factory |
| P1 | CRM sync | Opportunity, quote and contract sync |
| P2 | Deal guidance | Suggested price from comparable deals, auction clearing prices and spot trends |

### E. Usage metering

| Pri | Feature | Detail |
|---|---|---|
| P0 | Event ingestion | Idempotent events from Compute, storage, Kubernetes, Slurm/Soperator, Serverless AI and Token Factory |
| P0 | Meter definitions | GPU-seconds by platform, region, project and mode (reserved, on-demand, preemptible); spot price interval ID; GiB-seconds by storage class; requests; tokens in/cached/out per model; dedicated endpoint replica-hours |
| P0 | Reservation interval tracking | Which GPU-hours were consumed inside a capacity block, which fell back to PAYG |
| P1 | Real-time aggregates | Spend visible within 5 minutes, including current spot interval |
| P1 | FOCUS export and labels | Keep FOCUS 1.2 conformance and cost allocation labels; add contract, commit and reservation IDs |

### F. Billing, payments, revenue

| Pri | Feature | Detail |
|---|---|---|
| P0 | Invoice engine | In arrears for usage; in advance for commits, reservations and prepayments; spot lines summarized by interval with drill-down |
| P0 | Unified invoice across AI Cloud and Token Factory | One invoice per organization with product sections and shared wallet |
| P0 | Payments | Stripe card, bank transfer, proforma invoices, threshold charges |
| P0 | Tax | VAT and sales tax rules by location (e.g., 21% VAT for Netherlands residents) |
| P1 | SLA credits and disputes | 99.5% SLA credits on enterprise Token Factory; maintenance-related credits |
| P1 | Revenue recognition | ASC 606 for prepaid commits, breakage on credits and unused commit, deferred revenue (Nebius reported $9.4B deferred revenue at Sep 30, 2026) |
| P1 | Multi-entity | Contract currency and legal entity |

### G. Product and Customer Insights, and Moneti

| Pri | Feature | Detail |
|---|---|---|
| P0 | Sales opportunities: cross-sell | Customers spending heavily on one product but not using others: e.g., large GPU training spend with little shared filesystem or object storage; GPU customers not using Token Factory; Token Factory serverless users not on dedicated endpoints |
| P0 | Sales opportunities: volume growth (share of wallet) | Customers with high overall AI compute spend where Nebius serves under 50% of volume (estimated from workload signals, egress, support tickets; labeled estimate) |
| P0 | High revenue growth customers | Accounts growing ≥ 25% quarter over quarter above a revenue floor, with growth drivers by product |
| P0 | Cohorts | By first-contract quarter (net revenue retention heatmap), spend tier, entry motion (spot, PAYG, short-term cluster, reserved, Token Factory), GPU generation, region |
| P0 | Dashboard highlight | Sales opportunities at the top of the dashboard with "See more" to the insights page |
| P1 | Reservation utilization and stranded capacity | Utilization per capacity block, idle reserved GPU-hours, unsold capacity by region and generation, spot absorption |
| P1 | Margin analytics | Gross margin by customer, platform, region and mode; spot versus reserved yield per GPU-hour |
| P1 | Discount leakage | Realized versus ladder price by rep, segment and term |
| P1 | Moneti copilot | Natural-language answers over catalog, contracts, usage, margin and insights |
| P2 | Pricing experiments and willingness to pay | Test commit ladder and short-term premiums; WTP research |

### Non-functional requirements

| Area | Requirement |
|---|---|
| Metering accuracy | Idempotent ingestion; zero lost events; daily reconciliation of GPU-seconds against infrastructure logs within 0.1% |
| Spot correctness | Every preemptible GPU-second rated at the spot interval in force; reproducible from the FOCUS export |
| Latency | Entitlement and quota checks p99 under 10 ms; usage visible within 5 minutes; monthly invoice run under 1 hour |
| Scale | Tens of thousands of GPUs per customer; billions of usage records per month, pre-aggregated before rating |
| Financial correctness | Decimal arithmetic, defined rounding, double-entry ledgers for credits, commits and prepayments |
| Auditability | Immutable log of price, auction, quote, approval, contract, reservation and invoice changes |
| Availability | Workload scheduling never blocks on billing; fail open and reconcile |
| Security | SOC 2 Type II, SSO/SCIM, role-based access, data residency options |
| Integrations | Stripe, CRM, ERP, e-signature, warehouse, capacity management systems, Slack approvals |

---

## 4. Architecture and data model

**Flow**

- Nebius control planes (Compute VMs, capacity block groups, Kubernetes, Soperator, storage, Serverless AI, Token Factory) emit usage, spot interval and reservation events → metering pipeline (dedupe, enrich with contract, reservation and price interval).
- Catalog and price book (versioned rates, spot rules, COGS by region) → CPQ and contracts, and → rating engine.
- CPQ and contracts → commit, reservation and prepayment ledger.
- Metering pipeline → rating engine → ledger (drawdown, overage, fallback to PAYG) → invoicing and revenue recognition → ERP, CRM, warehouse.
- Warehouse → Product and Customer Insights → Moneti → GTM actions.
- Entitlement and capacity service → control planes (allow, quota, reservation policy), dashed.

### 4.1 Core entities

| Entity | Key fields | Relates to |
|---|---|---|
| Organization / BillingAccount | org_id, legal entity, currency, payment method, payer type (individual, company) | Projects, Contracts, Wallet |
| Product | id, line (GPU compute, CPU compute, storage, Kubernetes, Soperator, Serverless AI, Token Factory) | SKUs, Meters |
| SKU | product, platform (H100, H200, B200, B300, GB200, GB300, RTX PRO 6000, L40S), region, mode (reserved, on_demand, spot, short_term, auction) | Prices |
| Meter | unit (gpu_second, cpu_hour, gib_hour, gib_730h, requests_1k, token_in, token_cached, token_out, replica_hour), dimensions | SKU, Prices |
| Price | meter, sku, price_book_version, model (flat, spot_interval, tiered), unit_amount, effective_from/to | PriceBook |
| SpotPriceInterval | platform, region, interval_start, spot_price, min_price | Rating |
| COGS | sku, region, site_type, power_cost, depreciation_term, cost_per_gpu_hour, utilization_assumption | Margin views |
| Plan | name, entitlements, price modifiers | Subscriptions |
| Quote | org, lines (GPUs, term, commit, reservations, storage, Token Factory), prepayment schedule, approvals, status | becomes Contract |
| Contract / Addendum | term, price overrides, commit, reservations, prepayment schedule, SLA, renewal terms | Commits, Reservations |
| Commit | amount, currency or GPU-hours, eligible products, drawdown rates, overage rate, true-up | Contract, Ledger |
| CapacityReservation | capacity_block_group_id, platform, region, intervals (start, end, GPU count), fallback policy | Contract, Usage |
| Prepayment | contract, amount, due date, applied amount, deferred revenue schedule | Contract, Invoice |
| Wallet / Credit ledger | entry type (purchase, startup credit, promo, drawdown, expiry), amount, balance | Organization |
| UsageEvent | idempotency_key, org, project, meter, quantity, mode, reservation_id, spot_interval_id, timestamp | Rating |
| Invoice | period, lines (reserved, on-demand, spot by interval, storage, tokens, prepayments, credits), tax, status | Contract |
| Insight | account, type (cross_sell, share_of_wallet, growth, cohort, utilization), score, evidence, suggested action | CRM task |

---

## 5. Use case: launching Unified Cross-Product Capacity Commits with Preemptible/Spot Bursting

**The offer (proposed).** A dollar-denominated annual or multi-year commit, prepaid in part, that a company can spend across reserved GPU clusters, on-demand burst, storage and Token Factory. The commit is tied to one or more capacity reservations. Above the reservation, the customer bursts on on-demand or on preemptible/spot VMs; spot burst can draw down the commit at the realized spot price. Token Factory usage draws down the same commit, so a customer moving from inference to dedicated infrastructure stays on one contract.

### 5.1 Why this offer over the alternatives

| Candidate | Customer pull | Economics | Story strength |
|---|---|---|---|
| Unified cross-product commit + spot bursting (chosen) | Customers already move from preemptible to reserved and from Token Factory to dedicated infrastructure | Larger commits and prepayments; spot absorbs idle capacity | Fixes the resource-specific commit gap and the separate Token Factory billing; touches every module |
| Token Factory Enterprise tier | Enterprise inference demand; contract value up 17x QoQ | High-margin managed inference | Narrower; mostly packaging of an existing Enterprise plan |
| Self-serve reservations for mid-market | Short-term clusters at a premium show demand | Faster sales cycle | Needs capacity allocation rules first; fits as phase 2 on top of the unified commit |

### 5.2 Pricing research

- Usage mining: share of customers with both commitment discounts and PAYG or spot usage; storage and Token Factory attach rates among GPU customers; reservation utilization distribution.
- Deal analysis: discount by term and size on recent addenda; prepayment share; auction clearing prices.
- Interviews with AI lab infrastructure leads and enterprise platform buyers on flexibility versus price, and on willingness to prepay for cross-product commits.
- Cost model with infrastructure and finance: cost per GPU-hour by region, site and generation; value of idle capacity sold as spot.

### 5.3 Proposed commit ladder (illustrative, not Nebius pricing)

| Term (proposed) | Commit discount vs on-demand | Prepayment (proposed) | Notes |
|---|---|---|---|
| 3–6 month short-term cluster | Premium to reserved rate | 100% upfront | Nebius says short-term clusters price at more than twice the reserved rate |
| 12 months | 20% off | 25–50% | Entry reserved commit |
| 36 months | 30% off | 50%+ | Core 1–3 year deals |
| 60 months | 35% off | 50%+ | Five-year expansions |

Drawdown rules (proposed):

- Reserved GPU-hours draw down at the committed rate, whether used or not.
- On-demand burst draws down at on-demand less a smaller burst discount (e.g., 10%).
- Spot burst draws down at the realized spot price (toggle in the calculator).
- Storage and Token Factory draw down at list less a cross-product discount (e.g., 10%).
- Above the commit, usage bills at contract rates; unused commit expires at term end unless rolled by agreement.

### 5.4 Worked example (illustrative)

Default inputs: 256 H200 GPUs reserved for 12 months at 25% off the $5.40 on-demand rate; 90% reservation utilization; 20,000 burst GPU-hours per month, 60% on spot at an assumed $1.50 average; 128 TiB Shared Filesystem ($10,485.76 per month at $0.08/GiB); $8,000 per month of Token Factory; 10% cross-product and burst discount; 50% prepayment.

| Monthly line | Amount |
|---|---|
| Reserved capacity: 256 × 730 h × $4.05 | $756,864 |
| Spot burst: 12,000 GPU-h × $1.50 | $18,000 |
| On-demand burst: 8,000 GPU-h × $5.40 × 0.90 | $38,880 |
| Storage: $10,485.76 × 0.90 | $9,437 |
| Token Factory: $8,000 × 0.90 | $7,200 |
| **Unified commit total** | **$830,381** |
| All on-demand baseline (used hours at $5.40 + storage + Token Factory at list) | $1,034,723 |
| Customer saves | $204,342 (19.7%) |

Other outputs: effective $4.41 per GPU-hour used; idle reserved capacity about 18,688 GPU-hours per month (about $75,686 at the committed rate); annual commit drawdown about $9.75M with about $4.87M prepaid. The break-even reservation utilization versus all on-demand is about 70%, which is why utilization belongs in the quote.

### 5.5 Unified commit calculator

The Canvas version of this PRD has an interactive calculator: choose GPU platform (published on-demand rate), reserved GPUs, commit discount, reservation utilization, monthly burst hours, spot share, assumed spot price, storage and Token Factory spend, and toggles for cross-product discounts and spot drawdown. It returns the monthly bill by line, the all-on-demand baseline, savings, effective $/GPU-hour, idle reserved value, annual commit, prepayment and break-even utilization.

Formulas:

- Reserved fee = GPUs × 730 × on-demand × (1 − commit discount)
- Burst = burst hours × spot share × spot price + burst hours × (1 − spot share) × on-demand × (1 − burst discount)
- Storage and Token Factory = spend × (1 − cross-product discount)
- Baseline = (GPUs × 730 × utilization + burst hours) × on-demand + storage + Token Factory at list
- Break-even utilization = (reserved fee + burst cost − burst hours × on-demand) ÷ (GPUs × 730 × on-demand)

### 5.6 Packaging and contract integration

| Offering | Unified commit access (proposed) | Entitlement |
|---|---|---|
| PAYG | Not included; upgrade prompt when monthly spend is steady | On-demand and spot |
| Reserved self-serve (phase 2) | Published ladder for 3–12 months, card or transfer | Reservation for listed platforms |
| Enterprise commit | Negotiated ladder, ramps, prepayment schedule, SLA | Reservations, custom regions, 99.5% SLA |
| Token Factory Starter | Wallet shared with AI Cloud | Standard rate limits |
| Token Factory Enterprise | Token commit counts toward the unified commit | Dedicated endpoints, unlimited throughput |

- Existing addenda: migrate at renewal; mid-term amendment optional if the customer adds products.
- Spot drawdown: opt-in per contract so finance can control commit consumption speed.
- Grandfathering: existing resource-specific commitments keep their terms until expiry.
- Cannibalization guardrail: watch reserved customers whose on-demand spend moves to spot beyond a threshold.

### 5.7 How the platform supports the launch

1. **Catalog:** add mode = reserved, short_term, auction and a commit ladder object by term and size.
2. **Commit model:** dollar commit with eligible product list and per-product drawdown rates.
3. **Reservations:** link capacity block groups to contracts; record fallback rules and utilization.
4. **Simulate:** re-rate 90 days of usage under 20/30/35% ladders and with and without spot drawdown.
5. **CPQ:** unified commit template with reservation, storage and Token Factory lines; approval rules on margin floor by region.
6. **Ledger:** one drawdown ledger across AI Cloud and Token Factory, prepayment schedule and deferred revenue.
7. **Billing:** invoice sections for reserved, burst on-demand, spot by interval, storage, tokens, commit applied and prepaid balance.
8. **Measure:** commit bookings, prepayment coverage, reservation utilization, spot absorption, cross-product attach, NRR by entry cohort.

### 5.8 Go-to-market plan (proposed)

| Phase | Timing | Scope | Exit criteria |
|---|---|---|---|
| Design partners | Weeks 0–6 | 5–8 existing committed customers renewing or expanding | Drawdown reconciles; customers accept cross-product rules |
| Sales-led launch | Weeks 6–14 | All new enterprise commits; CPQ template live | Quote cycle time down; prepayment share held |
| Self-serve reserved | After launch | Published ladder for 3–12 months | Conversion from PAYG and spot cohorts |
| Auction integration | Later | Auction winners offered unified commits on expansion | Expansion rate of auction winners |

### 5.9 Success metrics

| Metric | Target (illustrative) |
|---|---|
| Cross-product attach in new commits (storage or Token Factory) | +15 points in two quarters |
| Reservation utilization across committed customers | ≥ 85% |
| Share of burst on spot that draws down commits | Track; grow without lowering realized yield |
| Prepayment share of contract value | Hold or grow versus Q3 2026 |
| Net revenue retention by entry cohort | Up |
| Quote cycle time for cluster deals | −50% |

### 5.10 Risks and mitigations

| Risk | Mitigation |
|---|---|
| Spot drawdown lets customers consume commits with low-yield usage | Caps on spot share of drawdown; spot priced at realized price, not discounted |
| Cross-product discounts erode Token Factory margin | Per-product floors and deal desk approval |
| Idle reservations create customer dissatisfaction | Utilization alerts, idle-capacity lending option, right-sizing at renewal |
| Capacity promised beyond delivery | Capacity check in CPQ tied to delivery dates |
| Revenue recognition complexity for prepaid, cross-product commits | Dedicated deferred revenue schedules and ERP mapping |

---

## 6. Prototype / demo plan and KPIs

### 6.1 Screens to build for the Nebius Hyperscaler prototype

The prototype lives under "Monetization for Hyperscalers" on the Ragi's Garage landing page and reuses the Monetize shell (dashboard, Products & Customer Insights, Docs, walkthrough, Moneti). All customer data is synthetic.

| # | Screen | What it shows |
|---|---|---|
| 1 | Hyperscaler dashboard | Coming-soon banner, Moneti, Sales Opportunities highlight (cross-sell, volume growth, high growth) with "See more", KPIs: committed ARR, prepayment coverage, reservation utilization, spot yield, gross margin |
| 2 | Catalog & price book | Published Nebius GPU, storage and Token Factory rates by platform, region and mode; spot floors; draft version with effective date; COGS and margin per SKU by region |
| 3 | Packaging & entitlements | PAYG, Reserved self-serve, Enterprise commit; Token Factory Starter and Enterprise mapped; add-ons |
| 4 | Capacity & reservations | Capacity block groups by region and platform, intervals, utilization heatmap, idle reserved GPU-hours, stranded unsold capacity, spot absorption |
| 5 | CPQ quote builder & deal desk | Unified commit quote: GPUs, term, ladder discount, reservation intervals, ramp with generation swap, prepayment schedule, storage and Token Factory lines; capacity check; margin and ACV per MW panel; approval routing |
| 6 | Contract, commit drawdown & prepayments | Signed quote becomes contract; drawdown chart split by reserved, on-demand burst, spot burst, storage, Token Factory; prepaid balance and deferred revenue |
| 7 | Spot & burst monitor | Spot price history by platform and region, pricing policy max prices, burst mix, spot spend drawing down commits |
| 8 | Metering & invoice | Unified invoice across AI Cloud and Token Factory; lines traced to GPU-seconds, spot intervals, reservation intervals, storage and tokens; VAT |
| 9 | Products & Customer Insights | Product Insights (margin by platform and region, utilization, leakage, price simulator for the commit ladder); Customer Insights (cross-sell grid, share-of-wallet volume growth, high revenue growth customers, cohorts by entry motion, spend tier and first-contract quarter, lifecycle groups) |
| 10 | Unified commit calculator | The section 5 calculator as a self-serve page for AEs and customers |
| 11 | Moneti | Answers such as "which reserved customers are under 60% utilized?", "who spends on H200 but not storage?", "which Token Factory accounts should move to dedicated endpoints?", "what should we pitch to account X?" |
| 12 | Docs & walkthrough | Updated for the hyperscaler prototype |

### 6.2 Demo script (about 6 minutes)

| Time | Step | Detail |
|---|---|---|
| 0:00 | The problem | Resource-specific commitments, separate Token Factory billing, spot outside commits. Show the published Nebius price book in one catalog. |
| 0:45 | Dashboard | Sales opportunities at the top: a training customer with no storage, a Token Factory account ready for dedicated, a customer under 50% share of wallet. |
| 1:30 | Quote | AE builds a 256-H200, 12-month unified commit with 50% prepayment, storage and Token Factory; margin panel by region; approval triggered. |
| 2:45 | Contract to bill | Contract creates reservations and commit; usage streams in; drawdown by product; invoice traces each line. |
| 3:45 | Capacity | Reservation utilization and idle GPU-hours; stranded capacity absorbed by spot. |
| 4:30 | Launch unified commits | PM edits the ladder, simulates on 90 days of usage, publishes. |
| 5:15 | Insights and Moneti | Cohorts by entry motion; Moneti answers an expansion question. |
| 5:45 | Close | One product from GTM to billing for hyperscalers. |

### 6.3 Platform KPIs

| KPI | Why it matters | Target direction |
|---|---|---|
| Net revenue retention | Expansions and commit growth | Up |
| Committed share of revenue | Visibility and prepayment | Up |
| Prepayment coverage of capex | Capital efficiency | Hold or up |
| Reservation utilization | Customer value and renewal risk | Up |
| Stranded capacity | Unsold or idle GPUs | Down |
| Realized yield per GPU-hour by mode | Price mechanism effectiveness | At or above target |
| Gross margin by region and platform | Unit economics | At or above target |
| Cross-product attach | Storage and Token Factory adoption | Up |
| Quote cycle time | Sales speed on large deals | Down |
| Billing accuracy | Disputes and corrections | ≥ 99.9% |
| Time to launch a pricing change | Pricing agility | Days, not quarters |

---

## 7. Sources

- Nebius AI Cloud pricing: https://nebius.com/prices (and https://nebius.com/prices.md)
- Nebius live spot prices: https://nebius.com/spot-prices
- Compute pricing docs: https://docs.nebius.com/compute/resources/pricing/
- Object Storage pricing docs: https://docs.nebius.com/object-storage/resources/pricing/
- Billing models: https://docs.nebius.com/signup-billing/billing-models/overview
- Commitment discounts: https://docs.nebius.com/signup-billing/billing-models/committed-usage
- Spot pricing and pricing policies: https://docs.nebius.com/signup-billing/pricing-policy
- Preemptible VMs: https://docs.nebius.com/compute/virtual-machines/preemptible
- Capacity reservations: https://docs.nebius.com/compute/virtual-machines/reservations
- Capacity block groups: https://docs.nebius.com/overview/limits/capacity-block-groups
- Token Factory model catalog: https://tokenfactory.nebius.com/model-catalog.md
- Token Factory enterprise inference: https://nebius.com/services/token-factory/enterprise-grade-inference
- Token Factory dedicated endpoint capacity: https://docs.tokenfactory.nebius.com/ai-models-inference/dedicated-endpoints/capacity-and-scaling
- Token Factory billing: https://docs.tokenfactory.nebius.com/other-capabilities/billing-new
- Nebius for Startups: https://nebius.com/startup-program
- Nebius Q3 2026 results: https://assets.nebius.com/assets/508584f1-b73d-484f-b64f-f96a5bc3b515/Nebius%20Q3%202026%20Financial%20Results%20Press%20Release.pdf
- Nebius Q3 2026 shareholder letter: https://assets.nebius.com/assets/5bc733ff-bed7-415c-af10-74ce7881a764/Nebius-SHL-2026-Q3.pdf
- CoreWeave pricing: https://www.coreweave.com/pricing
- Lambda pricing: https://lambda.com/pricing
- Template: Baseten Monetization Platform — Product Spec (Canvas)


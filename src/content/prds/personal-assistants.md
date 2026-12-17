# Instinct & Muse Monetization Platform — Personal Assistants (B2B & B2C) PRD

> **One product. GTM → billing.** Pricing, packaging, quoting, and Product & Customer Insights straight through to real-time ambient metering, entitlements, and invoicing — tailored for AI Personal Assistants across B2C and B2B.

*Prepared: December 17, 2026 | Ragi's Garage*
*Note on data provenance:* Published product facts and prices for **Instinct** and **Meta's Muse** were verified from official sites and press coverage on Dec 17, 2026. Instinct has no published paid tiers today, and Meta does not publish a token-to-task definition or B2B plans for Muse. Every price point, Action Credit weight, COGS assumption, and conversion target marked **proposed** or **illustrative** is Ragi's Garage design input, not vendor data.

---

## 1. Context: Instinct & Muse landscape, pricing today, and gaps

Personal AI assistants crossed from passive chat into autonomous daily execution in 2026. Two category-defining products — **Instinct** (Spear Street Technology, Inc.) and **Muse** (Meta) — prove strong consumer demand for assistants that text, place phone calls, browse the web, manage calendars, and complete real-world errands. Yet both face an acute monetization problem: continuous multi-model, persistent virtual-machine, and telephony costs are colliding with immature consumer-only pricing.

### Published landscape as of Dec 17, 2026

| Dimension | Instinct (`instinct.com`) | Muse (`muse.ai`, Meta) |
| --- | --- | --- |
| **Operator & scale** | Spear Street Technology, Inc. (CEO Noah Shinn); raised $1B Series C at $10B valuation (Sep 2026); 500K+ Android downloads | Meta; available in US, Canada, UK, EU, Japan, Singapore, Australia, and India (Dec 2026); launched **$299 Muse Charm** pocket hardware (Dec 1, 2026) |
| **Channels & runtime** | Text or call via RCS, Telegram, Signal, native iOS/Android apps (launched Dec 2026 ahead of WhatsApp removal outside EU/Brazil/Turkey); operates phone & computer | Mobile app (iOS/Android), desktop, WhatsApp, voice mode, Muse Charm; dedicated persistent cloud Linux VM (**Muse Secure VM**) with full browser per user |
| **Published pricing** | **Free ($0).** Terms of Service (revised Nov 17, 2026, Section 4 "Fees") state Instinct is currently free while reserving the right to introduce USD fees at any time | **Free** (weekly limit, size unpublished by Meta; ~100M tokens cited by trackers); **Power: $20/mo** (500M Muse tokens/wk, 10 phone calls/day US); **Maximum: $100/mo** (3B Muse tokens/wk, 20 phone calls/day US) |
| **Billing options** | None live yet; Terms specify direct USD card billing when fees launch | Monthly auto-renew only (web, iOS, Android); no annual plan, no family plan, no top-up packs; managed only on the platform/device of purchase |
| **B2B / team offering** | None published | None published; requires personal 18+ Meta account; strictly consumer positioning |

### Six structural monetization gaps

1. **Opaque or absent value metrics:** Meta prices Muse in weekly "Muse tokens" without ever defining what a token buys in errands, browser VM minutes, or background checks. Instinct has not yet turned on paid tiers while absorbing heavy computer-use and telephony COGS.
2. **Cliff pricing with no PAYG bridge or household tier:** Muse jumps 5× from $20/mo (Power) to $100/mo (Max) with hard weekly resets, no annual discount, no family sharing, and no one-tap overage top-ups when a user hits a wall mid-task.
3. **Unmetered ambient and tail-cost exposure:** Persistent cloud VMs, always-on background routines, multi-step browser sessions, and outbound phone calls create extreme cost variance. Without granular COGS metering and soft guardrails, the top 5% of heavy users can turn flat $20/mo plans margin-negative.
4. **Zero B2B land-and-expand motion:** Executives and knowledge workers already use personal assistants for work email, scheduling, and travel, yet neither vendor offers team seats, shared org memory/connectors, SSO/SCIM, audit trails, or pooled departmental budgets.
5. **Unmonetized commerce and booking surface:** Both assistants order groceries, shop, and book reservations, but neither captures affiliate commissions, merchant take-rates, or checkout attribution inside a unified billing ledger.
6. **No GTM-to-billing intelligence:** Neither stack detects when 10+ users at `@acme.com` adopt on personal plans, flags heavy-user margin erosion, or guides reps and growth loops on cross-sell to voice, family, hardware, or team workspaces.

---

## 2. Vision, goals, and personas (B2C + B2B)

Following Ragi's Garage's core thesis — **one unified product from GTM to billing** — the Personal Assistants Monetization Platform replaces fragmented consumer subscriptions, ad-hoc app store entitlements, and missing B2B billing with a single system covering pricing, packaging, quoting, Product & Customer Insights, ambient metering, and invoicing.

> **Core design principle — Simple outside, granular inside:** Consumers and executives should never be terrified by raw token counters. Externally, plans speak in human-friendly **Action Credits**, daily calls, and active routines with painless top-ups. Internally, the platform meters every LLM token, VM minute, browser session, voice minute, and connector API call against real-time COGS so gross margin stays protected at scale.

### Platform goals (proposed / illustrative)

| Objective | Target (illustrative) | Why it matters |
| --- | --- | --- |
| **Dual-motion catalog velocity** | Launch a new tier, add-on, or regional price in < 1 week with zero billing code deploys | Lets Instinct launch paid tiers rapidly and Muse iterate past its $20/$100 cliff |
| **Margin protection on ambient usage** | ≥ 65% blended gross margin; 0% unmanaged negative-margin power cohorts | Prevents persistent VMs, routines, and calls from eroding unit economics |
| **Bottoms-up B2C → B2B conversion** | Convert ≥ 15% of qualified `@company.com` clusters (≥ 5 active users) into Team workspaces within 90 days | Unlocks 3×–5× ARPU expansion and annual enterprise contracts |
| **Multi-channel entitlement accuracy** | < 10 ms p99 entitlement check; < 5 s sync across Web (Stripe), Apple IAP, and Google Play | Stops cross-device billing friction and mid-task failures |
| **Commerce revenue capture** | Attribute and reconcile 100% of assisted shopping/booking GMV & affiliate take-rate | Adds a non-subscription revenue stream with zero user surcharge |

### Personas (B2C, B2B, and internal)

| Persona | Motion | Primary jobs to be done |
| --- | --- | --- |
| **Everyday consumer** | B2C | Understand what a plan buys in plain language, avoid surprise bills, top up instantly if an urgent errand hits a cap |
| **Household organizer** | B2C | Share one Family plan across 2–4 members with shared grocery/calendar routines and individual privacy boundaries |
| **Executive / knowledge worker** | B2C → B2B | Use the assistant across personal and work life, expense a Team/Executive seat, and keep personal memory isolated from corporate audit logs |
| **IT admin & procurement** | B2B | Claim `@company.com` workspaces, enforce SSO/SCIM and connector permissions, set pooled Action Credit budgets, and allocate departmental chargebacks |
| **Pricing & monetization PM** | Internal | Design Action Credit weights, run A/B price experiments, monitor margin by capability, and ship hardware/commerce bundles |
| **Growth, RevOps & AE** | Internal | Spot `@company.com` clusters in Customer Insights, trigger self-serve Team upgrades or build custom Enterprise CPQ quotes with margin-floor guardrails |
| **Finance & FinOps** | Internal | Reconcile Stripe, Apple IAP, Google Play, B2B invoices, and merchant affiliate payouts; automate ASC 606 rev rec and regional tax |

---

## 3. Functional requirements

### A. Product catalog and dual-motion price book
| Pri | Feature | Detail |
| --- | --- | --- |
| P0 | Dual-motion SKU & plan catalog | Model B2C plans (Free, Personal, Power, Family), B2B plans (Team, Executive Enterprise), and hardware bundles (e.g., Muse Charm + 3 months Power) |
| P0 | Action Credit translation table | Versioned mapping from underlying meters (LLM tokens, VM/browser min, voice min, routine ticks) to human-friendly Action Credits |
| P0 | Add-on packs & PAYG top-ups | One-time Action Credit top-ups, recurring Voice/Call packs, extra Ambient Routine slots, and Dedicated VM Boost add-ons |
| P0 | Regional & multi-channel price parity | Currency-aware price books (USD, EUR, GBP, JPY, INR) with configurable Web vs. Apple/Google IAP fee adjustments |
| P1 | Commerce & affiliate rate cards | Configurable merchant take-rates (% of GMV or flat bounty per booking) by category (travel, grocery, dining, retail) |
| P1 | Versioned effective dating | Schedule price or credit-weight changes in advance with automatic grandfathering for existing annual/enterprise cohorts |

### B. Real-time ambient metering and COGS attribution
| Pri | Feature | Detail |
| --- | --- | --- |
| P0 | Multi-dimensional usage ingestion | Idempotent event pipeline capturing multi-model tokens (in/out/cached), Secure VM/browser active & idle seconds, voice/telephony seconds, routine executions, and third-party API calls |
| P0 | Real-time COGS tagging | Attach unit infrastructure cost (model provider, cloud VM, Twilio/carrier voice, third-party API) to every event for live per-user and per-workspace margin |
| P0 | Ambient routine metering | Separate continuous background polling/monitors from user-initiated tasks so users see routine burn clearly and vendors can cap runaway monitors |
| P1 | Commerce & booking event ledger | Ingest checkout confirmation, GMV, merchant ID, and affiliate/referral attribution linked to the initiating assistant task |
| P1 | Personal vs. work attribution | Tag every event with personal or org workspace context so B2B employers only pay for and audit work-context usage |

### C. Entitlements, soft caps, and margin guardrails
| Pri | Feature | Detail |
| --- | --- | --- |
| P0 | Low-latency entitlement engine | Sub-10 ms checks on Action Credit balance, daily call quota, active routine count, VM concurrency, and B2B connector/SSO flags |
| P0 | Graceful soft caps & mid-task safety | Notify users at 75% and 90% usage; never abort an active checkout or phone call mid-flight (allow small overdraft and reconcile via top-up or next cycle) |
| P0 | Dynamic model-routing guardrail | Optional automatic fallback from frontier reasoning models to fast/efficient models when a Free or heavy flat-rate user crosses a COGS threshold |
| P1 | Pooled B2B credit budgets | Allow Team/Enterprise workspaces to pool Action Credits across seats with per-department caps and optional auto-top-up |
| P1 | Family & household sharing | Parent/organizer seat manages pooled credits and call limits across up to 4 household members with separate private threads |

### D. B2C self-serve checkout, app stores, and commerce
| Pri | Feature | Detail |
| --- | --- | --- |
| P0 | Unified Web + iOS + Android billing | Single subscription state machine syncing Stripe Web Checkout, Apple StoreKit 2, and Google Play Billing so users can manage plans across devices |
| P0 | Monthly, annual & instant top-ups | One-tap in-chat upgrade, annual toggle (e.g., 20% savings), and frictionless top-up purchase when an urgent errand exceeds monthly credits |
| P1 | Hardware-to-subscription activation | Claim bundled subscription credits via device serial/account pairing (e.g., Muse Charm) with automatic renewal handoff |
| P1 | Merchant affiliate reconciliation | Match completed assistant orders against affiliate network / merchant settlement reports to book net commerce revenue |

### E. B2B bottoms-up conversion, CPQ, and enterprise contracts
| Pri | Feature | Detail |
| --- | --- | --- |
| P0 | Domain-cluster detection | Automatically group personal users sharing a verified corporate email domain (`@company.com`) and score workspace readiness |
| P0 | Self-serve Team upgrade & workspace claim | Convert an organic cluster into a B2B Team workspace, prorating existing personal subscriptions and separating personal vs. work memory |
| P0 | Enterprise CPQ & deal desk | Configure seats, pooled Action Credit commits, SSO/SCIM/audit add-ons, dedicated VM priority, ramp schedules, and margin-floor approval workflows |
| P1 | Departmental chargebacks | Allocate seat fees and pooled credit consumption by cost center (Exec, Sales, Ops, Eng) with CSV/ERP export |
| P1 | Custom data & compliance add-ons | Zero-data-retention (ZDR), HIPAA/SOC 2 audit exports, and private connector gateways priced as modular enterprise SKUs |

### F. Invoicing, ledgering, and revenue recognition
| Pri | Feature | Detail |
| --- | --- | --- |
| P0 | Double-entry credit & budget ledger | Immutable ledger for plan grants, monthly/weekly resets, purchased top-ups, B2B pooled drawdowns, hardware promos, and expiry |
| P0 | B2B invoicing & dunning | Consolidated monthly/annual invoices with seat proration, pooled overages, PO numbers, tax calculation, retries, and graceful grace periods |
| P1 | ASC 606 revenue recognition | Deferred revenue schedules for annual B2C/B2B plans, multi-element hardware + subscription bundles, and breakage on expired top-ups |
| P1 | Multi-channel settlement reconciliation | Reconcile gross-to-net payouts across Stripe, Apple (15%/30% fee), Google Play, and commerce affiliate networks into NetSuite |

### G. Product & Customer Insights and Moneti copilot
| Pri | Feature | Detail |
| --- | --- | --- |
| P0 | Product Insights | Gross margin by plan, capability (LLM vs. VM vs. Voice vs. Routines), and channel; discount leakage; pricing & packaging A/B experiments; WTP studies |
| P0 | Customer Insights — Sales Opportunities | Bottoms-up B2C→B2B `@company.com` expansion queue; cross-sell opportunities (Personal → Family, Voice Pack, Team, Hardware); heavy-user margin alerts |
| P0 | High-growth accounts & cohorts | Fastest-growing B2B workspaces, B2C and B2B retention & NRR heatmaps by signup month, tier, and primary use case (errands, executive ops, commerce) |
| P1 | Moneti monetization copilot | Natural-language Q&A over live catalog, margin, and expansion data (e.g., "Which @company.com domains have >10 Power users?", "Which routines hurt margin?") |

### Non-functional requirements
| Area | Requirement |
| --- | --- |
| **Metering accuracy** | Idempotent ingestion; zero dropped events; daily reconciliation against LLM, VM, and telephony provider bills within 0.1% |
| **Latency** | Entitlement check p99 < 10 ms; usage & credit balance visible in-app within 30 s; App Store / Web sync < 5 s |
| **Availability & UX safety** | Fail-open mid-task (never hang up a live phone call or abandon an active checkout if billing degrades); reconcile asynchronously |
| **Privacy & data boundaries** | Strict isolation between personal and corporate workspace billing/audit logs; SOC 2 Type II, GDPR, PII minimization |
| **Financial correctness** | Exact decimal arithmetic, defined rounding rules, immutable audit log of every price, quote, credit grant, and invoice change |
| **Integrations** | Stripe, Apple StoreKit 2, Google Play Billing, Twilio/telephony cost feeds, Salesforce/HubSpot, NetSuite, Snowflake, Slack approvals |

---

## 4. Architecture and data model

```mermaid
flowchart TD
    runtime[Assistant Runtime: LLM router, Secure VM/browser, voice calls, ambient routines, commerce]
    meter[Ambient Metering & COGS Pipeline: Dedupe, enrich COGS, split personal vs. work]
    ent[Entitlement & Guardrail Service: Action Credits, call/routine caps, soft-cap prompts, model fallback]
    cat[Dual-Motion Catalog & Price Book: B2C/B2B plans, credit weights, regional prices, affiliate rates]
    cpq[B2C-to-B2B Workspace Claim & CPQ: Domain clustering, seat + pooled-budget quotes, approvals]
    rate[Rating & Commerce Engine: Usage -> Action Credits; GMV -> affiliate take-rate lines]
    ledger[Double-Entry Credit & Budget Ledger: Grants, top-ups, pooled drawdowns, overages, expiry]
    bill[Multi-Channel Billing: Stripe Web, Apple IAP, Google Play, B2B invoices, tax, dunning]
    insights[ERP, CRM & Insights / Moneti: NetSuite, Salesforce, Product & Customer Insights]

    runtime -->|usage & GMV events| meter
    ent -.->|allow / soft-cap / route| runtime
    cat --> ent
    cat --> cpq
    cat --> rate
    cpq -->|commits & pools| ledger
    meter --> rate
    rate --> ledger
    ledger --> bill
    bill --> insights
    meter -.->|COGS & domain signals| insights
```

### Core entities
| Entity | Key fields | Relates to |
| --- | --- | --- |
| **Capability / Product** | `id, category (Core Assistant, Secure VM, Voice, Ambient Routines, Commerce, Hardware), status` | has many Meters and SKUs |
| **Meter** | `id, unit (token_in, vm_sec, voice_sec, routine_run, api_call, gmv_usd), credit_weight, provider_cogs_rate` | Capability; feeds Rating |
| **Price** | `sku_id, version, currency, channel (web, ios, android, b2b), model (flat, per_seat, tiered, take_rate), unit_amount` | Catalog, Plan |
| **Plan** | `id, motion (b2c, b2b), base_fee, included_credits, included_voice_min, routine_cap, billing_period` | Entitlements, Subscriptions |
| **Entitlement** | `feature_key, limit, soft_cap_pct, fallback_policy, scope (user, family, workspace, department)` | Plan, Contract, BudgetPool |
| **Account / Workspace** | `id, type (personal, family, b2b_team, b2b_enterprise), domain, billing_channel, cost_centers` | Users, Subscriptions, Ledger |
| **DomainCluster** | `domain, active_b2c_users, power_user_count, work_connector_signals, conversion_score, status` | Account, CPQ Quote |
| **Quote / Contract** | `workspace_id, seats, pooled_credit_commit, add_ons (SSO, ZDR, VM priority), discount_pct, margin_floor_ok` | becomes Subscription + BudgetPool |
| **BudgetPool** | `workspace_id, department_id, allocated_credits, consumed_credits, auto_topup_rule, period` | Contract, CreditLedger |
| **Subscription** | `account_id, plan_id, channel (stripe, apple, google, invoice), cycle, status, hardware_bundle_id` | Plan, Invoice |
| **UsageEvent** | `idempotency_key, user_id, workspace_id, context (personal, work), meter_id, qty, cogs_usd, timestamp` | Meter; rated into Ledger |
| **CommerceEvent** | `order_id, user_id, merchant, category, gmv_usd, take_rate_pct, net_fee_usd, settlement_status` | Account, Invoice/ERP |
| **CreditLedger** | `entry_type (grant, topup, drawdown, pool_transfer, expiry), credits, amount_usd, balance, source_ref` | Account, BudgetPool, Invoice |

---

## 5. Worked use case: Dual-Motion Packaging & B2C-to-B2B Bottoms-Up Conversion

The highest-leverage monetization launch for both **Instinct** (moving from $0 to paid without killing viral growth) and **Muse** (fixing its opaque token cliff and unlocking enterprise revenue) is launching a unified **Action-Credit pricing architecture** paired with **automated B2C-to-B2B bottoms-up workspace conversion**.

### Proposed dual-motion price book (illustrative)

| Tier (proposed) | Motion | Price (illustrative) | Included allowance & key entitlements |
| --- | --- | --- | --- |
| **Free** | B2C | $0 | 40 Action Credits/mo, 1 active routine, web/mobile chat, fast model routing |
| **Personal** | B2C | $19/mo ($180/yr) | 250 Action Credits/mo, 30 voice call min, 3 active routines, standard Secure VM |
| **Power** | B2C | $49/mo ($468/yr) | 800 Action Credits/mo, 120 voice call min, 10 active routines, priority VM & frontier reasoning |
| **Family** | B2C | $39/mo ($372/yr) | Up to 4 household members, 700 pooled Action Credits/mo, 90 call min, shared lists & calendars |
| **PAYG Top-Up & Add-Ons** | B2C / B2B | $10 / 100 credits; $9/mo Voice (+120 min) | Instant in-chat top-ups (valid 12 mo), extra routine packs, hardware bundle credit redemption |
| **Team** | B2B | $35/seat/mo (5+ seats) | 500 pooled Action Credits/seat, shared work connectors (Slack, Gmail, Linear, CRM), admin console, personal/work split |
| **Executive Enterprise** | B2B | $75/seat/mo (custom commit) | 1,400 pooled credits/seat, 180 call min/seat, SSO/SCIM, audit log, ZDR, dedicated VM priority, departmental chargebacks |
| **Assisted Commerce** | B2C & B2B | 2.5%–4% merchant take-rate | Merchant-funded affiliate/booking fee on completed travel, dining, and retail orders ($0 user surcharge) |

### Worked unit-economics example (25-seat B2B Team conversion — illustrative)
- **Workload per seat/month:** 6 active ambient routines, 180 Secure VM/browser minutes, 45 voice call minutes, $250 assisted commerce GMV.
- **Action Credit translation:** 90 baseline + 90 (routines) + 270 (VM) + 90 (voice) = **540 Action Credits/seat** → 13,500 total vs. 12,500 pooled (10 top-up packs = $70).
- **Monthly revenue:** $875 base seats + $70 top-ups + $187.50 commerce take-rate (3% of $6,250 GMV) = **$1,132.50/mo ($13,590 ARR)**.
- **Monthly ambient COGS (illustrative):** $148.50 LLM + $38.25 VM + $47.25 voice + $97.50 routines = **$331.50/mo**.
- **Blended gross margin:** **70.7%** (above 65% target), and **+$657.50/mo (+$7,890/yr ARR)** expansion uplift over 25 Personal ($19) seats ($475/mo).

### End-to-end B2C-to-B2B conversion flow
1. **Organic adoption:** 12 employees at `@acme.com` sign up on Free/Personal plans and connect Google Calendar, Gmail, and Slack.
2. **Cluster detection:** Customer Insights detects ≥ 5 active `@acme.com` users with work-connector usage and surfaces Acme Corp in Sales Opportunities.
3. **Workspace claim & quote:** An IT admin or champion triggers Team upgrade (or AE generates a 25-seat Executive CPQ quote with pooled credits and SSO/SCIM).
4. **Memory split & proration:** Platform creates an Acme workspace, isolates personal threads/billing from corporate audit logs, and credits unused personal days.
5. **Pooled metering & expansion:** Departmental chargebacks track Exec vs. Sales usage; Moneti alerts CS when Acme hits 85% of pooled credits to expand commit.

### Phased rollout & experiment design
| Phase | Timing (proposed) | Scope | Exit criteria |
| --- | --- | --- | --- |
| **Private beta** | Weeks 0–6 | Shadow-meter real COGS across 1,000 B2C users + 10 design-partner teams; validate Action Credit weights | COGS reconciliation ≤ 0.1%; ≥ 80% user comprehension of Action Credits |
| **Public B2C launch** | Weeks 6–12 | Roll out Personal ($19), Power ($49), Family ($39), and PAYG top-ups on Web + iOS + Android | Free→Paid conversion ≥ 6%; blended B2C gross margin ≥ 65% |
| **B2B Team & CPQ GA** | Weeks 12–18 | Activate `@company.com` cluster alerts, self-serve Team workspace claim, and Enterprise CPQ | ≥ 15% of qualified clusters convert; zero personal/work data boundary incidents |
| **Commerce & Hardware Phase 2** | Week 18+ | Turn on merchant affiliate ledger and hardware-bundle credit activation (e.g., Muse Charm) | Commerce adds ≥ 8% incremental ARPU with zero user checkout friction |

**Experiment design:** Randomize new B2C cohorts in Public Beta between (A) $19 Personal / $49 Power with Action Credits + $10 top-ups versus (B) $20 / $100 weekly-reset framing (Muse's published baseline). Primary metric: 90-day net revenue per active user. Guardrails: 30-day retention, gross margin %, and support tickets about usage caps.

### Risks and mitigations
- **Apple/Google 15%–30% IAP fee compresses B2C gross margin** → Web-first annual & top-up checkout where allowed; channel-aware regional pricing and margin monitoring.
- **Runaway ambient routines or idle cloud VMs spike COGS overnight** → Auto-hibernate idle VMs after 5 min, routine tick caps, and dynamic model fallback above COGS threshold.
- **Employees resist B2B workspace claim over personal privacy fears** → Hard account/data split between Personal and Work memory spaces; employers never see personal threads.
- **Affiliate/commerce monetization creates perceived bias** → Rank recommendations strictly by user preference; disclose merchant partnerships transparently; $0 user surcharge.

---

## 6. Prototype plan and platform KPIs

To prove the end-to-end GTM-to-billing platform for Personal Assistants on Ragi's Garage (extending the live Inference Platforms prototype at `ragisgarage.dev`), we will build **seven interactive screens**:

1. **Dashboard (Moneti + Sales Opportunities):** Moneti copilot at top, followed by Sales Opportunities highlight (top `@company.com` B2C→B2B clusters, Voice/Family cross-sell, heavy-user margin alerts) with "See more" to Insights, then dual-motion KPIs (B2C MRR, B2B ARR, Blended Margin, Commerce Take-Rate).
2. **Dual-Motion Catalog & Price Book:** Inspect and version B2C (Free, Personal, Power, Family) and B2B (Team, Executive) plans, edit Action Credit weights per capability, configure regional prices (USD/EUR/INR), and set merchant commerce take-rates.
3. **Ambient Metering & Margin Simulator:** Interactive COGS vs. price simulator across LLM tokens, Secure VM minutes, voice calls, background routines, and commerce GMV — showing live margin impact and dynamic model-fallback thresholds.
4. **B2C→B2B Bottoms-Up Conversion & CPQ:** Live `@company.com` cluster detector with one-click Team workspace claim and an Enterprise CPQ quote builder (seats, pooled credit commits, SSO/ZDR add-ons, ramp schedule, automated 65% margin-floor approval).
5. **Usage, Entitlements & Credit Ledger:** User and workspace views of Action Credit burndown, soft-cap triggers, cross-channel Web/iOS/Android sync state, double-entry credit ledger, and assisted commerce GMV settlement log.
6. **Products & Customer Insights:** Two-section page — **Product Insights** (margin by tier & capability, ambient routine COGS, IAP vs. Web margin, pricing experiments) and **Customer Insights** (B2C→B2B expansion queue, cross-sell matrix, heavy-user margin watch, high-growth workspaces, retention & NRR cohorts).
7. **Walkthrough & Docs:** Guided interactive tour of the dual-motion flow from consumer signup to enterprise invoice, plus Moneti prompt library for RevOps, PM, and Finance personas.

### Platform KPIs
- **GTM velocity:** New tier, credit weight, or regional price live in < 1 week; Enterprise quote turnaround < 4 hours
- **B2C monetization:** Free → Paid conversion ≥ 6%; annual plan mix ≥ 35%; top-up attach rate ≥ 18% of active paid users
- **B2C → B2B expansion:** ≥ 15% of qualified `@company.com` clusters converted in 90 days; B2B NRR ≥ 125%
- **Unit economics:** Blended gross margin ≥ 65%; < 2% of paid accounts below 30% margin after guardrails
- **Billing & metering ops:** ≤ 0.1% COGS/usage reconciliation variance; p99 entitlement latency < 10 ms; < 5 s cross-platform sync

---

## 7. Sources

1. [Instinct — AI Personal Assistant You Can Text or Call](https://instinct.com/)
2. [Instinct Terms of Service (Section 4: Fees)](https://instinct.com/terms) (revised Nov 17, 2026)
3. [AI agent Instinct rolls out its own app ahead of WhatsApp removal — TechCrunch](https://techcrunch.com/2026/12/10/ai-agent-instinct-rolls-out-its-own-app-ahead-of-whatsapp-removal/) (Dec 10, 2026)
4. [Viral AI agent Instinct raises $1B Series C at a $10B valuation — TechCrunch](https://techcrunch.com/2026/09/28/viral-ai-agent-instinct-raises-1b-series-c-at-a-10b-valuation/) (Sep 28, 2026)
5. [Instinct AI pricing 2026: what it costs and what you really pay — eesel AI](https://www.eesel.ai/blog/instinct-ai-pricing)
6. [Muse — Your Personal AI Agent from Meta](https://muse.ai/)
7. [About Muse subscriptions — Meta Help Center](https://www.meta.com/help/subscriptions/1021145227643680/) (Dec 2026)
8. [Muse pricing: free, Power or Max, in a token Meta never defines — AI//COST](https://aicost.tools/agents/muse/pricing/) (Dec 12, 2026)
9. [Meta Muse Pricing (2026): Plans, Limits, and Muse Charm — GoSearch](https://www.gosearch.ai/blog/meta-muse-pricing/) (Dec 4, 2026)


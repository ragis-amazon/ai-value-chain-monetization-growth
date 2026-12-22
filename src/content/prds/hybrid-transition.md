# PRD: Incumbent Hybrid & Usage-Based Pricing Transition Platform

**Version:** v1.0 (Dec 21, 2026)
**Author:** Prepared for Sham (Ragi's Garage — https://www.ragisgarage.dev)
**Anchor Companies Modeled:** Atlassian, ServiceNow, Asana *(with Gusto & Rippling as "AI bundled into per-employee pricing" contrast cases)*
**Prerequisite Research:** [Incumbent SaaS → Hybrid & Usage-Based Pricing: Customer Research](https://cursor.com/canvas/store-be168d1e-995d-40a6-a818-dd09467e3cd1/d6c0b305-6e2e-4c86-a13f-c7eec6b0375e)

---

## 1. Executive Summary & Problem Statement

Incumbent seat-based SaaS companies are caught in a structural squeeze: **54%** of B2B software companies have already moved off pure flat-rate pricing, yet only **11.9%** of finance teams have the automation to support their current model and **82%** still close month-end on spreadsheets (2026 CFO Signal Report, Vayu/PwC/The SaaS CFO). Meanwhile, AI product gross margins average **31–56%** (with 29–53% of revenue going to inference/compute COGS) against the **77%** public SaaS median (AI Industry Reviews 2026), and **93%** of enterprises exceeded their AI budgets (McKinsey May 2026).

Modern usage-billing vendors (Metronome/Stripe, Orb, Lago, m3ter) solve post-decision metering and invoicing—largely for greenfield AI startups. They do **not** solve the upstream and transition problems facing multi-product incumbents like **Atlassian** (5 separate meters live Dec 3, 2026 atop unchanged seats + in-house Forge billing), **ServiceNow** (Foundation/Advanced/Prime seat tiers + prepaid Assist pools + margin pressure), or **Asana** (Sept 2026 multi-product re-bundling + AI Studio credits + Zuora co-development + pre-Sept 16, 2026 contract grandfathering).

**Product Thesis:** Build the **Hybrid Transition Workbench**—a pre-billing, unit-costing, packaging simulation, and dual-stack coexistence platform that sits *above* an incumbent's existing CRM/CPQ, billing, and ERP systems. It lets Pricing, Finance, RevOps, Sales, and Engineering design, simulate, quote, enforce, and migrate hybrid/usage pricing in weeks without an 18-month Salesforce CPQ or billing rip-and-replace.

---

## 2. Goals, Non-Goals & Success Metrics

### Goals
- **Eliminate blind AI unit economics:** Attribute live LLM/compute COGS to every customer, workflow, and feature against booked and variable revenue.
- **De-risk hybrid packaging before launch:** Replay real historical customer usage against candidate hybrid models (seats + pooled credits, multi-meter allowances, outcome tiers) to quantify ARR, NRR, gross margin, and customer bill-shock exposure.
- **Enable zero-disruption dual-stack coexistence:** Run grandfathered legacy seat contracts side-by-side with new hybrid/credit cohorts across Salesforce CPQ, Zuora/Stripe/in-house billing, and NetSuite without mid-year ASC 606 reconciliation blowups.
- **Close the GTM & customer predictability loop:** Equip sales reps with margin-aware hybrid quoting and consumption comp modeling, and give enterprise buyers pre-run credit simulation plus real-time hard/soft spend caps.

### Non-Goals (MVP)
- **Not a payment processor or merchant-of-record:** Integrates with Stripe, Adyen, or existing ERP AP/AR rails; never replaces payment clearing.
- **Not a full ERP or general ledger replacement:** Feeds clean, auditable ASC 606 revenue schedules into NetSuite, SAP, or Zuora Revenue.
- **Not a greenfield-only AI startup billing engine:** Purpose-built for incumbents with legacy multi-year contracts, existing CPQ/CRM workflows, and public-market margin targets.
- **Not forcing a single credit dogma:** Supports both pooled settlement currencies (Asana/HubSpot/Salesforce Flex Credits) and non-fungible multi-meter allowances (Atlassian), plus pure seat-bundled contrast models (Gusto/Rippling).

### Success Metrics (Directional / Target KPIs — *Inferences for PRD validation*)
- **Pricing Iteration Cycle Time:** Compress time from pricing concept to production rollout from 6–12 months (legacy CPQ + billing + ERP) to <4 weeks for rate-card and credit-recalibration updates.
- **Gross Margin Visibility:** 100% of AI-active accounts mapped to live customer-level gross margin (revenue minus attributed inference COGS) within 24 hours of usage.
- **Finance Close Automation:** Reduce manual month-end usage/rev-rec spreadsheet reconciliation hours (currently affecting 82% of finance teams) by >75% post-Phase 4 cutover.
- **Shadow-to-Live Rating Accuracy:** >99.95% match between shadow-rated usage invoices and production billing prior to Phase 4 cutover.
- **Bill-Shock Prevention:** 100% of hybrid enterprise cohorts protected by configurable soft alerts + hard/grace spend caps, targeting zero unexpected overage disputes.

---

## 3. Pain-Point → Requirement Traceability Matrix

Every capability in this PRD traces directly to a verified pain point from the [Customer Research Page](https://cursor.com/canvas/store-be168d1e-995d-40a6-a818-dd09467e3cd1/d6c0b305-6e2e-4c86-a13f-c7eec6b0375e):

| Pain ID | Researched Pain Point (Score) | Primary Evidence | Mapped PRD Capability | MVP / Phase 2 |
|---|---|---|---|---|
| **PP-1** | Gross margin erosion & blind AI unit costing (25/25) | AI margins 31–56% vs. 77% SaaS median; GitHub June 2026 PRU→token credit shift; ServiceNow Q2 2026 margin pressure | **REQ-1: AI Unit-Cost & Live Gross Margin Engine** (per-account, per-feature COGS attribution + model-swap recalibration) | **MVP** |
| **PP-2** | Legacy billing & ASC 606 rev-rec breakdown (25/25) | 54% off flat-rate vs. 11.9% automated; 82% manual Excel close (Vayu/PwC 2026); 71% UBP breakdowns (Zuora/PwC) | **REQ-5: Dual-Stack Billing & ASC 606 Bridge** (automated deferred/drawdown/breakage schedules to NetSuite/Zuora Revenue) | **MVP (Bridge) / P2 (Full SSP)** |
| **PP-3** | Packaging & seat cannibalization without double-dipping (20/25) | ServiceNow 30–60% uplift + Assists pushback; Atlassian 5 meters; HubSpot seat-vs-credit split | **REQ-2: Packaging & Cohort Cannibalization Simulator** (replay real tenant telemetry on candidate hybrid models) | **MVP** |
| **PP-4** | Customer bill shock & enterprise budget predictability (20/25) | 93% enterprises exceeded AI budgets (McKinsey May 2026); Asana pre-run workflow credit estimator | **REQ-3: Real-Time Credit Ledger, Spend Caps & Pre-Run Simulator** (sub-second balance checks, soft/hard caps, customer burn UI) | **MVP** |
| **PP-5** | CPQ paralysis & 12–18 mo Q2C migration trap (20/25) | Salesforce CPQ End-of-Sale Mar 2025; RCA migration 12–18 mos at $150–$200/user/mo (Kugamon 2026) | **REQ-4: Sidecar Hybrid Quoting & Rate-Card Overlay** (commit + drawdown quoting injected into existing Salesforce CPQ/CRM) | **MVP** |
| **PP-6** | Sales compensation mismatch: bookings vs. consumption (16/25) | Upfront booking comp breeds shelfware; pure drawdown stalls hunters (QuotaPath 2026) | **REQ-6: Consumption Pacing & Comp-Alignment Modeler** (split quota retirement vs. drawdown payout + CRM pacing alerts) | **Phase 2** |
| **PP-7** | Migrating thousands of legacy multi-year contracts (16/25) | Asana pre-Sept 16, 2026 AI Studio grandfathering; mid-year billing migration reconciliation chaos (Beancount 2026) | **REQ-7: Cohort Migration & Grandfathering Manager** (versioned contract policies, renewal-date auto-transition, parallel rating) | **MVP** |
| **PP-8** | Real-time metering vs. sub-second credit enforcement (16/25) | Stripe basic meters let customers spend past credits until invoice close (The Daily Brief 2026) | **REQ-3: Decoupled Sub-Second Credit Ledger & Entitlement API** (real-time enforcement independent of invoice cycle) | **MVP** |
| **PP-9** | Value metric whiplash & rapid pricing iteration cost (12/25) | Agentforce $2/conv → Flex Credits; Asana tokens → credits; HubSpot 5 credit iterations in 2 yrs | **REQ-8: Decoupled Rate-Card & Exchange-Rate Registry** (recalibrate credits/action on back end without contract renegotiation) | **MVP** |
| **PP-10** | Cross-functional ownership vacuum & forecast volatility (12/25) | Siloed Pricing, Product, Eng, Sales, Finance with no shared telemetry-to-revenue model (Zuora/PwC) | **REQ-9: Unified Monetization Data Model & Executive Forecast View** (shared single source of truth across telemetry, margin, ARR, burn) | **Phase 2** |

---

## 4. Current Incumbent Stack per Layer & Specific Challenges

| Layer | Typical Incumbent Tools (Verified Examples) | Challenges on Hybrid / Usage-Based Pricing |
|---|---|---|
| **CRM / GTM & Sales Comp** | Salesforce CRM, HubSpot, Gong, Clari; CaptivateIQ, Salesforce Spiff, QuotaPath | Pipeline tracks booked ACV, not consumption burn velocity. Comp plans pay 100% upfront at signature on guessed commits, incentivizing shelfware instead of adoption. CS lacks early warnings for Month-3 credit exhaustion or Month-10 under-burn. |
| **Quote-to-Cash (CPQ)** | Salesforce CPQ (End-of-Sale Mar 2025), Conga CPQ, DealHub, Revenue Cloud Advanced | Salesforce CPQ cannot natively quote dynamic usage rate cards, pooled credit drawdowns, or live AI margin guardrails. Migrating to Revenue Cloud Advanced costs $150–$200/user/mo and takes **12–18 months** in practice (Kugamon 2026). |
| **Billing & Payments** | **Zuora** (confirmed: Asana, GitLab), **Stripe Billing**, **In-house** (confirmed: Atlassian Forge Billing), Chargebee, NetSuite SuiteBilling | Basic meters (e.g., Stripe Billing) aggregate asynchronously and allow customers to spend past prepaid credits until invoice close. Custom hybrid rules require heavy vendor co-development (as Asana's Sid Sanghvi noted with Zuora) or multi-year internal engineering (Atlassian Forge). |
| **Entitlements & Gating** | LaunchDarkly, homegrown feature flags, hardcoded tier checks | Built for binary on/off plan access (Standard/Pro/Enterprise). Cannot enforce sub-second credit balances, multi-meter allowances (Atlassian's 5 meters), workspace vs. org pooling, or configurable soft/hard spend caps. |
| **ERP & Rev Rec (ASC 606)** | NetSuite, SAP, Workday, Zuora Revenue, Excel spreadsheets | Architected for straight-line ratable subscription recognition. Breaks on variable consideration, prepaid credit drawdown, breakage, tiered overages, and mid-cycle amendments—forcing **82%** of finance teams onto manual month-end spreadsheets. |
| **Data Warehouse & Costing** | Snowflake, Databricks, BigQuery; AWS/GCP bills; OpenAI/Anthropic provider invoices | Cost telemetry lives in monthly aggregate cloud/LLM bills disconnected from CRM accounts, SKUs, and billed revenue. Product and Pricing cannot see customer-level AI gross margin in real time or simulate model-routing cost savings. |

---

## 5. Proposed Stack & Where Our Product Sits

Our product—the **Hybrid Transition Workbench**—sits as the **pre-billing, unit-costing, and dual-stack orchestration layer** between product/AI telemetry and the incumbent's existing Q2C, billing, and ERP systems.

### Architecture Flow (Current vs. Proposed)
- **Telemetry & Cost Ingestion:** Streams raw product events (tokens, agent actions, workflow runs, resolutions) + live LLM/compute provider pricing from Product, AI Gateway, and Snowflake/Databricks.
- **Core Workbench (Our Product):**
  1. *AI Unit-Cost & Margin Engine* (maps live COGS to accounts, features, and plans).
  2. *Packaging & Cohort Simulator* (replays real tenant usage to test hybrid tiers, credit allowances, and cannibalization).
  3. *Rate-Card, Credit Ledger & Entitlement Designer* (manages credit exchange rates, sub-second balance enforcement, soft/hard caps, and pre-run customer workflow estimators).
  4. *Sidecar Hybrid Quoting & Comp Modeler* (injects commit + drawdown quotes, margin guardrails, and pacing alerts into Salesforce CRM/CPQ and comp tools).
  5. *Dual-Stack Coexistence Orchestrator* (routes grandfathered seat contracts to legacy billing/ERP while routing metered/hybrid events and ASC 606 schedules to modern or existing billing rails).

### Integrates With vs. Replaces

| Existing System | Posture | What Changes |
|---|---|---|
| **Salesforce CRM / HubSpot / Gong / Clari** | **Integrates With** | Pushes live account burn rate, credit-exhaustion alerts, and expansion triggers directly onto Account & Opportunity objects. |
| **Salesforce CPQ / Revenue Cloud** | **Sidecar Overlay (Integrates With)** | Avoids an 18-month CPQ rip-and-replace. Injects hybrid rate cards, commit-sizing calculators, and live margin guardrails into existing quote flows; supports eventual RCA migration cleanly. |
| **CaptivateIQ / Spiff / QuotaPath** | **Integrates With** | Feeds realized consumption drawdown and net-margin actuals so Finance can split upfront booking comp from realized consumption payouts. |
| **Zuora / Stripe Billing / In-House (Forge)** | **Integrates With (Orchestrates)** | Acts as the upstream rating, credit-ledger, and shadow-billing brain; pushes clean rated line items and invoice-ready summaries to Zuora, Stripe, or in-house billing. |
| **NetSuite / SAP / Zuora Revenue** | **Integrates With** | Exports auditable, event-backed ASC 606 deferred-revenue, drawdown, and breakage journal schedules—replacing manual Excel reconciliation. |
| **Ad-Hoc Excel Pricing Models, Manual Close Spreadsheets & Hardcoded Tier Flags** | **Replaces** | Retires disconnected pricing spreadsheets, brittle homegrown metering scripts, hardcoded feature limits, and manual month-end close workbooks. |

---

## 6. Phased Stack Transition Plan (6 Phases)

A zero-disruption migration blueprint engineered for incumbents with thousands of active multi-year contracts:

| Phase | Name & Typical Window *(Inference)* | Core Activities | Entry Criteria | Exit Criteria | Key Risks & Rollback | Owners |
|---|---|---|---|---|---|---|
| **Phase 0** | **Assessment & Baseline** (Weeks 1–4) | Audit active contract cohorts, legacy CPQ SKUs, billing/ERP touchpoints, and raw AI/LLM telemetry; establish baseline per-account gross margin. | Exec sponsor (CFO + CPO/Pricing); read-only access to warehouse, LLM bills, CRM/billing exports. | 100% of active ARR segmented by cohort; baseline AI COGS-to-revenue map approved by Finance & Pricing. | *Risk:* Incomplete telemetry attribution. *Rollback:* N/A (read-only phase; zero production impact). | Head of Pricing, Data/Platform Eng, Finance |
| **Phase 1** | **Shadow Metering & Parallel Rating** (Weeks 5–10) | Ingest live product usage events into Workbench; run candidate hybrid rate cards & credit ledgers in **shadow mode** beside existing billing; generate mock invoices & mock ASC 606 schedules. | Telemetry pipeline live; candidate hybrid packaging & credit exchange rates configured in Workbench. | ≥2 full billing cycles with >99.95% shadow-vs-actual reconciliation accuracy; Finance signs off on mock ASC 606 schedules; Pricing finalizes cannibalization & margin bounds. | *Risk:* Event duplication/loss or unexpected whale-account negative margins. *Rollback:* Shadow-only; toggle off ingestion stream with zero customer billing impact. | Billing/Platform Eng, Pricing, Controller |
| **Phase 2** | **Pilot Cohorts & GTM Enablement** (Weeks 11–16) | Launch hybrid/credit pricing to 1–2 controlled cohorts (e.g., net-new customers + opt-in AI beta accounts); enable sidecar quoting, customer burn dashboards, hard/soft caps, and pilot sales comp rules. | Phase 1 exit sign-off; live credit-ledger API integrated with product; sales/deal-desk trained on commit sizing. | ≥95% invoice accuracy on pilot cohorts; zero unresolved bill-shock escalations; sales quote-to-close time within target; CS pacing alerts live. | *Risk:* Customer bill shock or quote friction. *Rollback:* Enforce soft-cap grace mode (absorb overages temporarily) and revert pilot accounts to flat included allowance. | Pricing, RevOps, Sales Leadership, Product |
| **Phase 3** | **Contract Migration & Grandfathering** (Months 5–9) | Activate dual-stack coexistence: freeze legacy seat/old-credit order forms (e.g., Asana's pre-Sept 16, 2026 policy), migrate renewing cohorts on natural renewal dates, and offer value-matched credit bridges. | Pilot cohort sign-off; Legal approves standard hybrid order-form addendum & grandfathering policy. | 100% of net-new bookings on hybrid stack; automated renewal-cohort migration queue active; zero mid-year rev-rec breaks. | *Risk:* Renewal churn or procurement pushback on "double dipping." *Rollback:* Keep customer on grandfathered seat policy for one additional renewal term via versioned policy flag. | RevOps, Legal/Deal Desk, CS, Finance |
| **Phase 4** | **Production Cutover & Finance Automation** (Months 10–12) | Cut over full enterprise & PLG base (excluding explicit multi-year holdouts) to live credit-ledger enforcement, automated billing handoff (Zuora/Stripe/in-house), and automated NetSuite/ERP ASC 606 posting. | >80% of target ARR migrated or scheduled; external auditors review ASC 606 schedule automation. | Month-end close runs without manual usage spreadsheets; live real-time spend caps active for 100% of metered accounts. | *Risk:* ERP posting discrepancy at quarter-end. *Rollback:* Pause automated ERP journal posting and fall back to verified parallel shadow-ledger export for that close period. | CFO/Controller, Billing Ops, Platform Eng |
| **Phase 5** | **Legacy Decommission & Continuous Iteration** (Month 12+) | Retire legacy metering scripts, ad-hoc Excel calculators, and hardcoded entitlement checks; shift to continuous rate-card & model-cost recalibration (e.g., passing model efficiency gains through without renegotiation). | Zero active accounts remaining on retired legacy scripts; two consecutive clean automated closes. | Pricing & Product can launch or recalibrate a credit rate card in <2 weeks without engineering rewrites or CPQ overhauls. | *Risk:* Institutional drift back to custom off-book deals. *Rollback:* Enforce CPQ margin-guardrail approval gates. | Head of Pricing, RevOps, Platform Eng |

---

## 7. Anchor Company Scenarios (Atlassian, ServiceNow, Asana)

### 1. Atlassian *(PLG + Enterprise Multi-Meter Incumbent; In-House Forge Billing)*
- **Verified Context:** Expanded usage-based pricing went live **Dec 3, 2026** across 5 separate non-fungible meters atop unchanged seats (Rovo credits at $0.01/credit, Automation at $0.50/1k steps, CSM AI agent resolutions at $1.00/resolution with no allowance, Assets objects, Bitbucket). Uses in-house **Forge Billing** for distributed usage tracking and is hiring a **Principal PM, Usage Based Pricing**.
- **How Atlassian Uses the Workbench *(Inference)*:**
  - *Packaging & Multi-Meter Simulation:* Models whether consolidating non-fungible meters (Rovo vs. Automation vs. CSM resolutions) into a unified pooled credit currency reduces admin friction and increases expansion vs. keeping separate allowances.
  - *COGS & Margin Attribution:* Tracks live inference COGS per Rovo Chat / Jira Coding Agent session against the $0.01 credit price across Free, Standard, Premium, and Enterprise cohorts.
  - *Coexistence with Forge Billing:* Sits upstream of Atlassian's internal Forge commerce/billing engine to run shadow pricing experiments and enforce real-time org-level admin spend caps without rewriting core Forge ingestion pipelines.

### 2. ServiceNow *(Enterprise Sales-Led Two-Meter Incumbent)*
- **Verified Context:** Replaced editions in **April 2026** with Foundation / Advanced / Prime bundling AI into seats PLUS prepaid **Assist** consumption pools on top ("two meters still exist; they are just harder to see"). Flagged AI consumption margin pressure in Q2 2026, and is hiring a **Director, Packaging & Monetization Strategy** specifically owning the Assist rate card, Assist metering telemetry, and token-spend margin optimization. *(Billing vendor not publicly confirmed.)*
- **How ServiceNow Uses the Workbench *(Inference)*:**
  - *Token-Spend Margin Optimization:* Connects Assist metering telemetry directly to underlying LLM token spend per workflow (ITSM, HRSD, Employee Experience) so Pricing can tune Assist burn rates and protect enterprise gross margins.
  - *Procurement & Commit-Sizing Defense:* Replaces guesswork Assist-pool forecasts with cohort-backed usage estimators inside deal-desk quoting—helping sales reps justify tier uplifts + Assist commitments using the buyer's own historical ticket/workflow volume.
  - *Sales Comp & Renewal Pacing:* Feeds live Assist drawdown velocity into CRM so enterprise AEs and CS intervene in Month 4 (not Month 11) when a Fortune 500 buyer is under-burning or over-burning their prepaid pool.

### 3. Asana *(Multi-Product Re-Bundling Incumbent; Confirmed Zuora Billing)*
- **Verified Context:** In **September 2026**, Asana moved from one product to multiple bundles (Agentic Work Management, Service Management, Command, Client Management), priced **AI Teammates** per request and **AI Studio** on credits (Basic / Plus / Pro) after ditching raw token pricing that confused marketers, and explicitly grandfathered pre-Sept 16, 2026 AI Studio contracts. Finance leader Sid Sanghvi confirmed **Zuora** as Asana's billing partner and noted *"for the first time, the technology was the easy part and the process was the hard part."* Hiring **Pricing Strategy Director**.
- **How Asana Uses the Workbench *(Inference)*:**
  - *Back-End Credit Recalibration:* Automates Asana's stated model-efficiency loop—when Asana swaps to a cheaper or open-weight model, the Workbench automatically recalculates workflow credit weights (e.g., 7 credits → 4 credits) and simulates margin impact before pushing updated rate cards to Zuora with zero contract renegotiation.
  - *Grandfathering & Cohort Migration:* Manages pre-Sept 16, 2026 legacy AI Studio cohorts alongside post-Sept 2026 multi-product bundles in one versioned policy engine, automating renewal-date migrations into Zuora.
  - *Pre-Run Customer Cost Simulation:* Powers the customer-facing workflow credit estimator so non-technical buyers (marketers, ops leads) see exact credit cost before turning on a 50×/day automation.

### Contrast Cases: Gusto & Rippling *(AI Bundled into Per-Employee Pricing)*
- **Verified Context:** Both are actively hiring pricing/monetization leaders (Gusto: Principal PM Pricing & Packaging + 2 Pricing Eng roles; Rippling: Product Lead, AI Growth & Monetization), and Rippling saw internal AI spend grow 80% MoM across 1,200 engineers. Neither has public usage/credit pricing for AI today—AI is bundled into PEPM tiers.
- **Role in PRD *(Inference)*:** Even "bundled into seats" incumbents need **Module 1 (AI Unit-Cost & Gross Margin Engine)** and **Module 2 (Packaging Simulator)** to decide *when* bundling stops being margin-safe and whether an SMB buyer base (Gusto) should stay bundled with higher base fees (like Gusto's Dec 2026 Plus price increase from $80→$99/mo) rather than exposing usage meters.

---

## 8. Personas & Jobs-to-be-Done (Summary)

| Persona | Core Job-to-be-Done | Primary Workbench Modules Used |
|---|---|---|
| **Head of Pricing / Monetization** | Design hybrid packages, calibrate credit exchange rates, and prove margin/ARR impact across real cohorts before launch. | Unit-Cost & Margin Engine, Packaging Simulator, Rate-Card Registry |
| **CFO / Controller / RevOps** | Eliminate the 82% spreadsheet close, automate ASC 606 variable-consideration schedules, and forecast drawdown revenue accurately. | Dual-Stack Coexistence Bridge, Shadow Rating, ASC 606 Export |
| **VP Sales / CRO / Deal Desk** | Quote commit + drawdown deals with live margin guardrails, track account burn pacing, and align rep comp with realized adoption. | Sidecar Hybrid Quoting, CRM Pacing Alerts, Comp Modeler |
| **Billing / Platform Eng Lead** | Ingest telemetry once, enforce sub-second credit caps, and coexist legacy seat plans beside hybrid rate cards without brittle glue code. | Credit Ledger & Entitlement API, Telemetry Ingest, Cohort Versioning |
| **Enterprise Buyer / Procurement** | Preview workflow credit cost up front, lock in hard/soft spend caps, and avoid surprise overage bills. | Pre-Run Cost Simulator, Real-Time Burn Dashboard & Spend Caps |

---

## 9. MVP Scope vs. Phase 2 / Later

| Capability Area | MVP (v1 — First 90 Days) | Phase 2 / Later (Months 4–12) |
|---|---|---|
| **AI Unit Costing & Margin** | Ingest token/event telemetry + LLM provider rate tables; live per-account & per-feature gross margin dashboard; model-swap "what-if" cost calculator. | Automated multi-cloud GPU/compute allocation; real-time margin-anomaly alerts; automated model-routing recommendations. |
| **Packaging & Cohort Simulator** | Replay 90 days of tenant usage on up to 3 candidate hybrid models (seats + pooled credits, multi-meter, outcome); output ARR delta, margin delta, and % of accounts facing >20% bill increase. | Elastic demand / price-sensitivity modeling; automated A/B cohort experiments; multi-year NRR Monte Carlo forecasting. |
| **Rate Card & Credit Ledger** | Versioned rate-card registry; sub-second credit balance & entitlement check API; configurable org/workspace soft & hard spend caps; pre-run workflow credit estimator widget. | Hierarchical enterprise sub-org credit pooling, rollover/expiration rules, automated mid-cycle top-up checkout. |
| **Quoting, GTM & Comp** | Sidecar commit-sizing & margin-guardrail calculator embeddable in Salesforce Opportunity/CPQ; basic CRM burn-pacing webhook alerts. | Native CaptivateIQ / Spiff / QuotaPath comp connectors; automated split-payout (booking + drawdown) commission ledger; Gong/Clari forecast sync. |
| **Coexistence & Finance Bridge** | Shadow rating engine; dual-stack cohort router (grandfathered vs. hybrid); connector templates for Zuora, Stripe Billing, and CSV/API export to NetSuite ASC 606 schedules. | Direct bi-directional Salesforce RCA, SAP, and Zuora Revenue native connectors; automated SSP allocation & breakage accounting. |

---

## 10. Competitive Positioning

| Competitor | Primary Strength | Why It Is Insufficient Alone for Incumbents | Our Positioning |
|---|---|---|---|
| **Metronome (Stripe)** | Best-in-class enterprise usage billing & prepaid commits (acquired by Stripe Jan 2026). | Post-decision billing engine increasingly tied to Stripe; no AI COGS/margin workbench, no cohort packaging simulator, no legacy CPQ/Zuora coexistence bridge. | **Upstream partner / orchestrator:** Design, simulate, and cost in our Workbench; push rated commits to Metronome/Stripe if desired. |
| **Orb** | Flexible SQL billable metrics & clean plan versioning. | Billing/metering engine only; lacks enterprise CPQ sidecar, AI COGS attribution, and legacy contract migration orchestration. | **Upstream partner:** Workbench owns pre-billing margin, packaging simulation, and GTM quoting; Orb can run downstream invoicing. |
| **m3ter** | Metering & rating middleware tailored for legacy Salesforce/NetSuite B2B stacks. | Plumbing layer only; does not solve pricing strategy, AI unit costing, cannibalization simulation, or customer bill-shock guardrails. | **Higher-value control plane:** Unifies strategy, costing, simulation, and real-time credit enforcement above rating plumbing. |
| **Zuora** | Deep enterprise Q2C, multi-entity billing & ASC 606 (Zuora Revenue); proven at Asana & GitLab. | Heavy, slow to iterate; requires lengthy vendor co-development for novel AI hybrid rules; no live LLM COGS workbench. | **Complementary sidecar:** Accelerates Zuora incumbents (like Asana) by handling rapid AI rate-card iteration, COGS, and shadow simulation upstream. |
| **Salesforce Revenue Cloud Advanced (RCA)** | Native Salesforce Q2C successor to End-of-Sale Salesforce CPQ. | $150–$200/user/mo and **12–18 month** migration; weak on sub-second AI credit enforcement, LLM COGS, and rapid pricing experimentation. | **Bridge & accelerator:** Lets Salesforce CPQ incumbents launch hybrid pricing in weeks today without waiting 18 months for an RCA migration. |
| **Stigg / Schematic** | Developer-friendly entitlements, feature gating & live credit enforcement beside Stripe. | Gating layer only; no AI COGS/margin intelligence, no enterprise CPQ quoting, no ASC 606 finance bridge. | **End-to-end incumbent workbench:** Pairs credit enforcement with the costing, packaging simulation, quoting, and finance layers enterprises require. |
| **Paid.ai** | Purpose-built AI agent cost tracking & outcome billing (€10M seed). | Built for greenfield AI-native agent startups; lacks dual-stack legacy seat grandfathering, enterprise CPQ coexistence, and NetSuite/Zuora rev-rec workflows. | **Built for incumbents:** Brings Paid.ai-style AI COGS visibility into multi-product public/late-stage SaaS stacks with 10,000+ legacy contracts. |

---

## 11. Working Demo Screens Sketch (Next Build for Ragi's Garage)

To bring this PRD to life as an interactive Ragi's Garage demo (matching the existing orange `#FF6B1A` app suite alongside Baseten, Nebius, Frontier, Perplexity, and Cognition), we propose **6 core screens** with a top-bar **Company Switcher** (*Atlassian* / *ServiceNow* / *Asana*):

1. **AI Unit-Cost & Gross Margin Workbench:** Live customer-level & feature-level gross margin table (revenue vs. attributed LLM/compute COGS), highlighting negative-margin power users and a **Model-Swap Recalibration Slider** (e.g., shifting 40% of agent calls to open-weight models and seeing instant margin recovery + credit-weight recalibration).
2. **Packaging & Cohort Cannibalization Simulator:** Interactive sandbox comparing 3 packaging templates (Seats + Pooled Credits, Multi-Meter Allowances, Seat Uplift + Assist Pool) replayed against simulated historical tenant cohorts—showing ARR delta, NRR impact, gross margin delta, and a **Bill-Shock Distribution Histogram**.
3. **Rate-Card, Credit Ledger & Spend-Cap Designer:** Configure credit exchange rates (e.g., 1 credit = $0.01; workflow action = 20 credits), org vs. workspace pooling, soft-alert thresholds (80%/95%), hard-cap fallback behavior, plus a live **Customer Pre-Run Workflow Cost Estimator** widget.
4. **Margin-Aware Hybrid Deal Desk (CPQ Sidecar):** Enterprise quoting screen that sits beside Salesforce CPQ—reps input seat tier + expected workflow volume, get an auto-sized prepaid credit commit, live deal gross-margin guardrail badge, and a **Sales Comp Split Preview** (upfront booking credit vs. realized drawdown payout).
5. **Dual-Stack Coexistence & Migration Planner:** Cohort inventory showing grandfathered legacy seat contracts beside new hybrid contracts (e.g., pre-Sept 16, 2026 vs. post-Sept 2026), shadow-vs-live invoice reconciliation diff viewer, and automated **ASC 606 Revenue Schedule Export** preview (NetSuite/Zuora).
6. **Moneti Copilot Panel:** Embedded Moneti assistant pre-loaded with the active anchor company's telemetry and contracts to answer questions like *"Which top 20 Enterprise accounts go negative-margin if we include 50k Rovo credits per seat?"*

---

## 12. Open Questions for Sham Before Building the Demo

1. **Single flagship vs. 3-company switcher:** Should the working demo feature a 3-company switcher (*Atlassian* / *ServiceNow* / *Asana*) or go ultra-deep on one flagship (e.g., **Atlassian** or **Asana**)?
2. **Route & naming on Ragi's Garage:** What route and product name should this new row carry on `ragisgarage.dev` (e.g., `/hybrid-transition` or `/incumbent-ubp`)?
3. **Depth of the Finance / ASC 606 screen:** Should the demo include an interactive ASC 606 waterfall (deferred → drawdown → breakage → overage) or keep Finance focused on shadow-vs-live invoice reconciliation?
4. **Bundled-into-seats contrast toggle:** Should Screen 2 (Packaging Simulator) include a 4th "Bundled into PEPM (Gusto/Rippling style)" option so users can see the exact margin breakpoint where bundling fails and metering becomes mandatory?
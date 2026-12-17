# Perplexity & Cognition Monetization Platform — AI Applications PRD

> **Ragi's Garage Thesis:** One unified monetization platform from **GTM → billing** — pricing, packaging, quoting, and insights, straight through to metering, margin-aware routing, and invoicing — purpose-built for **AI Applications**.
>
> **Verification note:** Published Perplexity and Cognition (Devin + Windsurf) prices below were verified on **December 17, 2026** from official pricing pages, API documentation, release blogs, and Dec 2026 trackers. Every figure or SKU labeled **Proposed** or **Illustrative** is Ragi's Garage design input, not internal company data.

---

## 1. Context: Perplexity & Cognition Pricing and Packaging Today

AI Applications face the sharpest unit-economics tension in the AI value chain: upstream COGS is highly variable (frontier LLM tokens, web search invocations, isolated code sandboxes, and cloud VM runtime), while end users and enterprise buyers expect predictable SaaS seats or outcome-linked budgets. **Perplexity** (AI answer/research engine + developer API platform) and **Cognition** (Devin autonomous coding agents + Windsurf IDE, unified after the July 2025 acquisition) represent the two flagship archetypes of this vertical.

### 1.1 Perplexity Price Book (Verified Dec 17, 2026)

After pausing new advertising deals in October 2025 and publicly pivoting away from ads in February 2026, Perplexity doubled down on consumer subscriptions (with agent credits), mix-and-match enterprise seats, and a multi-product developer API platform migrating from legacy Sonar Chat Completions to the **Orchestrator API** and **Agent API**.

| Plan / Product | Published Price | Value Metric & Key Limits |
| --- | --- | --- |
| **Free** | $0 | Unlimited basic search; 3 Pro Searches/day; 1 Research query/month |
| **Education Pro** | $10/mo | Verified students & educators (SheerID) |
| **Pro** | $20/mo or $200/yr ($17/mo billed annually) | Daily search, frontier model choice, Deep Research; one-time 4,000 bonus credits |
| **Max** | $200/mo or $2,000/yr ($167/mo billed annually) | Heavy agent use (Computer, Comet browser agent, files/apps); 10,000 monthly credits; extra credits **$1 per 100** |
| **Enterprise Pro** | $40/seat/mo or $400/seat/yr (17% annual discount) | Admin controls, zero training on customer data; mixable with Enterprise Max seats |
| **Enterprise Max** | $325/seat/mo or $3,250/seat/yr | Heavy enterprise agent, file, and video workflows; mixable with Enterprise Pro seats |
| **Orchestrator & Agent API** | Per-model token rates + tool fees | Multi-provider catalog (OpenAI, Anthropic, Google, xAI, Z.AI, DeepSeek, Moonshot AI, NVIDIA, Perplexity); `perplexity/auto` bills at serving model's rate; `flex` 0.5x & `priority` 2x tiers; AWS Marketplace |
| **Agent API Tools** | $0.0005–$0.03 / unit | `web_search` $0.0025 ($2.50/1K); Fast Search $0.001 ($1/1K); `image_search` $0.0025; `fetch_url` $0.0005; `people_search` & `finance_search` $0.005; `sandbox` $0.03 per started 20-min block (+ $0.001/inv SDK search) |
| **Search / Context / Monitor APIs** | $1.00–$5.00 per 1K units | Search API $5.00/1K reqs (JSON snippets, no token billing); Context API $1.00/1K fetched URLs; Monitor API $1.00/1K Search runs or counted Page URLs (failed runs free) |
| **Embeddings & Decisions APIs** | $0.004–$0.12 / 1M tokens | Embeddings $0.004–$0.12/1M text ($0.40–$0.42/1M image); Decisions $0.01–$0.02/1M input (free output) + optional `web_grounding` ($0.001/Fast Search + $0.0005/URL fetch) |

### 1.2 Cognition (Devin + Windsurf) Price Book (Verified Dec 17, 2026)

Following its July 2025 acquisition of Windsurf, Cognition revamped Windsurf pricing on March 19, 2026 (replacing credits with daily/weekly quotas) and overhauled Devin's self-serve lineup on April 14, 2026 (retiring legacy Core PAYG at $2.25/ACU and the $500/mo Team plan at $2.00/ACU). Today, `windsurf.com/pricing` redirects directly to `devin.ai/pricing`, while Enterprise contracts remain billed in **Agent Compute Units (ACUs)** unified under hierarchical **Budgets**.

| Plan / Product | Published Price | Value Metric & Key Limits |
| --- | --- | --- |
| **Free** | $0 | Light agent quota, limited model availability, unlimited inline edits & Tab completions |
| **Pro** | $20/mo | Daily & weekly refreshing quotas, frontier models (OpenAI, Claude, Gemini, SpaceXAI), Free SWE model, Devin Cloud (up to 150 concurrent sessions, 2 in Free mode), extra usage at API pricing, BYO ChatGPT plan |
| **Max** | $200/mo | Significantly higher weekly quotas (~6x Pro on Windsurf benchmarks: e.g., 42–170 vs 7–27 Premium Plus msg/day), Devin Bots, 4 concurrent Free-mode sessions |
| **Teams (Devin / Windsurf)** | From $80/mo (Devin) / $40/seat/mo (Windsurf) | Shared on-demand credit pool for up to 100 members (no per-member allowance on Devin Teams), top-up/auto-reload, 3 cost-control usage tiers, SAML/OIDC SSO, multiplayer sessions, Devin Bots, Slack Connect, automated ZDR |
| **Enterprise** | Custom ACU order form | Billed in ACUs (normalized VM time + inference + network); hierarchical **Budgets** (account → team/project pools → per-user limits) + repo billing rules across Devin Cloud, Devin Review, Devin Desktop, Windsurf JetBrains, and Devin CLI; SCIM/RBAC, VPC deployment |
| **Ask Devin, Devin Review & DeepWiki** | Included in quota; overage at model cost | Metered since April 2026: Ask Devin Deep Mode; Devin Review with trigger policies (Manual, PR first opened, every commit); DeepWiki high-quality deep thinking mode |

### 1.3 Structural Gaps & Opportunities

1. **Power-user margin inversion on flat-rate plans:** A $20/mo Pro user running frontier reasoning models (Opus, GPT-5.4, Deep Research) or long sandbox/VM sessions can easily generate $40–$90+ in monthly upstream COGS, forcing blunt throttling that hurts retention.
2. **Split billing worlds inside one company:** Perplexity runs consumer seats, agent credits, mix-and-match enterprise seats, and 6 distinct API meters; Cognition runs daily/weekly self-serve quotas, shared dollar credits on Teams, and ACU-denominated Enterprise Budgets across 5 surfaces.
3. **Opaque quota UX erodes buyer trust:** Ranges like "7–27 messages/day" or unquantified "weekly limits" make engineering and IT leaders hesitant to commit budgets without hard spend caps and transparent overage math.
4. **Disconnected PLG-to-Enterprise expansion:** Shadow-IT Pro subscribers on a corporate domain rarely convert smoothly into mix-and-match Enterprise Pro/Max or shared Teams/ACU pools.
5. **Unit-economics & whitespace blind spots:** GTM and pricing teams lack unified visibility into per-cohort gross margin, cross-sell whitespace (IDE seats not using Devin Cloud; Pro seats not using Agent API), and share-of-wallet vs ChatGPT, Cursor, GitHub Copilot, and Claude Code.

---

## 2. Vision, Goals & Personas

**Vision:** One unified system of record from GTM to billing for AI Applications. Configure seats, rolling quotas, pooled credit/ACU packs, API/tool meters, and margin-aware routing policies once — and self-serve checkout, enterprise CPQ, runtime entitlements, COGS attribution, invoicing, and Products & Customer Insights all run on the same source of truth.

### Goals
1. Eliminate power-user margin inversion on flat-rate Pro/Max plans via real-time COGS tracking, margin-aware model routing, and transparent API-rate overages.
2. Unify seat subscriptions, pooled credits/ACUs, and developer API/tool meters in one catalog and one consolidated invoice.
3. Convert PLG usage signals (quota hits, shadow-IT corporate domains, IDE-only teams) into automated upgrade flows and sales-ready cross-sell opportunities.
4. Give enterprise admins hierarchical spend governance (Account → Team → User → Repository) so teams adopt autonomous agents without fear of runaway bills.
5. Ship pricing, quota, and packaging experiments in days with live margin simulation before production rollout.

### Personas
| Persona | Job to Be Done | Key Surfaces |
| --- | --- | --- |
| Individual Pro / Max user | See remaining quota, upgrade or buy overage cleanly without abrupt lockouts | In-app usage meter, checkout, credit top-up, model selector |
| Team Admin / Eng Manager | Pool credits across developers, cap PR review triggers, track ROI by repo | Team budget tree, 3-tier usage policies, trigger controls |
| Enterprise Buyer / Procurement | Mix Pro and Max seats, commit annual ACU/credit pools, buy via AWS Marketplace | Order form, commit drawdown portal, consolidated invoices |
| Sales Rep / AE | Convert Pro shadow-IT domains and quote custom seat + credit/ACU bundles fast | CPQ quote builder, cross-sell feed, Moneti copilot |
| Deal Desk | Protect gross margin on heavy-agent deals with automated floor checks | Approval queue, COGS/margin simulator, discount guardrails |
| Finance / RevOps | Reconcile seats, prepaid credits, API overages, and ASC 606 rev rec | Invoice runs, credit liability ledger, NetSuite sync |
| Pricing & Product Lead | Tune quotas, routing thresholds, and packaging without engineering bottlenecks | Catalog editor, margin-inversion cohorts, price experiment lab |

---

## 3. Functional Requirements

*Priorities: **P0** = AI Applications prototype & MVP, **P1** = production rollout, **P2** = later differentiator.*

### A. Pricing: Catalog, Price Book, Rating
- **P0 — Unified multi-metric catalog:** Flat seats, pooled credits/ACUs, per-token LLM rates, per-invocation tools (`web_search`, `fetch_url`), and started-block meters (20-min sandbox).
- **P0 — Upstream COGS rate card:** Live vendor cost tables (OpenAI, Anthropic, Google, xAI, search index, VM/sandbox) to compute real-time gross margin per request, session, and account.
- **P0 — Versioned price books:** Effective-dated versions with cohort grandfathering (e.g., migrating legacy Core/Team plans without breaking active contracts).
- **P1 — Service-tier multipliers:** `flex` (0.5x), `standard` (1x), `priority` (2x) plus prompt-cache read/write rates.
- **P2 — Outcome-based pricing meters:** Rate completed outcomes (merged PR, resolved ticket, completed Deep Research report) with compute fallback.

### B. Packaging: Plans, Add-ons, Entitlements
- **P0 — Mix-and-match enterprise seats:** Combine Enterprise Pro ($40) and Enterprise Max ($325) or IDE-only and Full-Agent seats on a single contract.
- **P0 — Rolling quota envelopes:** Daily and weekly refreshing allowances with graceful transition to on-demand API-rate overages or lightweight fallback models.
- **P0 — Product & trigger entitlements:** Gate features (Devin Bots, Deep Mode, DeepWiki deep thinking) and automation triggers (Devin Review: Manual vs PR opened vs every commit).
- **P1 — BYO-plan / BYOK entitlements:** Let users bring an external ChatGPT plan or API key while billing platform seats and sandbox/search tools.
- **P1 — Domain capture & shadow-IT merge:** Detect multiple Pro/Max accounts on a corporate domain and offer one-click consolidation into an Enterprise workspace with prorated credit.

### C. Monetization: Commercial Constructs
- **P0 — Shared team credit & ACU pools:** Central pool for up to 100+ members with 3-tier per-user cost caps and auto-reload.
- **P0 — Hierarchical Enterprise Budgets:** Account → Child org/team pool → Per-user limit, plus repository-level billing rules.
- **P0 — Margin-aware model routing:** Dynamically route routine queries/edits to high-margin models (Haiku, Flash, Free SWE) as a flat-rate user approaches their COGS envelope, preserving frontier models for complex reasoning.
- **P1 — Rollover & expiration rules:** Configurable credit rollover (e.g., 30-day or 25% annual cap) with expiry alerts.
- **P1 — Prepaid commit & true-up:** Annual ACU or API dollar commits with volume-tiered discounts, drawdown tracking, and automated overage true-ups.

### D. Quote-to-Cash (CPQ & Deal Desk)
- **P0 — Hybrid quote builder:** Configure seat mix + pooled ACU/credit commit + API rate overrides + ramp schedules in one quote.
- **P0 — COGS-aware margin guardrails:** Simulate expected gross margin using historical power-user COGS distribution before sending a quote.
- **P1 — Rule-based deal desk approvals:** Auto-approve within guardrails; route below-floor margin (<65% blended GM) or custom VPC/rollover terms to Deal Desk.
- **P1 — Marketplace & procurement sync:** Order forms and AWS Marketplace private offer metering.

### E. Usage Metering & COGS Attribution
- **P0 — Idempotent multi-surface ingestion:** Ingest events from Web/Comet, IDE plugins (Windsurf/JetBrains), CLI, Cloud Agents, PR Review bots, and APIs.
- **P0 — Real-time session & query cost trace:** Attribute tokens, tool calls, and started 20-min sandbox blocks to a session/query ID for live user/admin visibility.
- **P0 — Zero-bill failure filtering:** Automatically exclude failed searches, timed-out URL fetches, and aborted sandbox boots from billable usage.
- **P1 — Soft & hard budget enforcement:** Slack/webhook alerts at 50%/80%/100% and configurable block or downgrade at hard cap.

### F. Billing, Payments & Revenue
- **P0 — Consolidated hybrid invoicing:** Single invoice combining recurring seats, mid-cycle seat proration, credit top-ups, API/tool overages, and commit drawdowns.
- **P0 — Credit & ACU liability ledger:** Double-entry ledger for granted, purchased, consumed, rolled-over, and expired credits.
- **P1 — ASC 606 revenue recognition:** Ratable seat recognition, delivery-based usage/overages, prepaid credit breakage, NetSuite sync.
- **P1 — Tax, dunning & multi-currency:** Automated sales tax/VAT, smart card dunning, enterprise ACH/wire reconciliation.

### G. Products & Customer Insights + Moneti Copilot
- **P0 — Power-user profitability cohorts:** Segment accounts and seats by gross margin (healthy, compressed, margin-inverted).
- **P0 — Cross-sell opportunity engine:** Flag single-surface accounts (Enterprise Pro without Agent API; Windsurf IDE without Devin Cloud/Review).
- **P0 — Share-of-wallet & volume growth:** Estimate total AI search/coding spend vs ChatGPT, Cursor, GitHub Copilot, and Claude Code to flag accounts under 50% share of wallet.
- **P0 — Moneti conversational copilot:** Natural-language assistant for margin diagnostics, cross-sell pitches, and pricing simulation.
- **P1 — Pricing & routing experiment lab:** A/B test quota envelopes, overage pricing, and routing thresholds with live revenue and margin readouts.

### Non-Functional Requirements
- **Entitlement & quota latency:** p99 < 25 ms at the API/agent gateway.
- **Metering freshness:** Usage and COGS visible in Session Insights and Budgets within 5 seconds.
- **Availability:** 99.99% uptime for entitlement/budget checks with safe cached-quota fallback.
- **Auditability & accuracy:** Every invoice line traceable to raw events, contract version, and COGS snapshot; billing accuracy >= 99.9%.
- **Privacy & ZDR:** Metering pipeline stores counts, model IDs, and tool types only — never prompt text, code diffs, or search queries.

---

## 4. Architecture & Data Model

```
[AI App Surfaces: Web/Comet, IDE, Devin Cloud, PR Bots, Agent API]
        │ (request)
        ▼
[Entitlement & Routing Gateway (<25ms quota + budget + margin-aware router)] ◄── (policies) ── [Catalog, Packaging & CPQ]
        │ (completed run)                                                                              │ (contract terms)
        ▼                                                                                              ▼
[Metering & COGS Pipeline (idempotent, failure filter, vendor COGS tag)] ──► [Usage, Credit & COGS Ledger] ──► [Rating & Billing Engine]
                                                                                     │                                 │
                                                                                     └──────────► [Products & Customer Insights + Moneti] ◄─┘
```

### Core Entities
- **Account / Org / Teamspace:** Supports PLG individuals, multi-org enterprises, ZDR flags, and shadow-IT domain rollups.
- **Plan & Seat Assignment:** Enables mix-and-match Enterprise Pro + Max seats on one subscription.
- **Credit / ACU Pool & Budget:** Hierarchical limits (Account → Team → User) + repository billing rules.
- **Usage & COGS Event:** Atomic record linking billable usage (tokens, tool calls, 20-min sandbox blocks, ACUs) to exact upstream vendor COGS.
- **Routing Policy:** Tier COGS envelope threshold + primary/fallback model mapping.
- **Contract & Commit:** Source of truth for CPQ quotes, ramps, rollover rules, and enterprise order forms.
- **Invoice & Rev Rec Schedule:** Consolidated hybrid invoices + ASC 606 deferred revenue schedules.
- **Insight & Opportunity:** Margin cohort, cross-sell SKU, estimated share-of-wallet, and Moneti pitch.

---

## 5. Worked Use Case: Hybrid Seat + Pooled Credits with Margin-Aware Routing

### Proposed Hybrid Packaging (Illustrative)
| Archetype | Base Seat (Published Anchor) | Proposed Included Pool / Seat | Proposed Overage & Routing Guardrail |
| --- | --- | --- | --- |
| **Perplexity Enterprise Hybrid (Proposed)** | $40/seat/mo (Ent Pro anchor) | 1,500 pooled Agent Credits/seat/mo (15 × 100-credit packs) | $1.00 per 100 extra credits; route routine searches to Fast Search + lightweight synthesis once seat COGS hits 65% of seat price |
| **Cognition Teams / Ent Hybrid (Proposed)** | $40/seat/mo (Windsurf Teams anchor) | 10 pooled Devin ACUs/seat/mo (shared across IDE, Cloud, Review) | $2.00 per extra ACU (volume-tiered on commit); route inline edits & standard PR checks to Free SWE / mini models |

### Illustrative Worked Economics (50-Seat Team, 20% Power Users)
- **Perplexity Enterprise Hybrid** (10 power users @ 6,500 credits/mo, 40 standard users @ 800 credits/mo = 970 × 100-credit units; 750 included in pool → 220 overage units):
  - **Monthly Revenue:** $2,000 seats + $220 overage = **$2,220/mo**
  - **Without Margin-Aware Routing** ($0.72 COGS/unit): $698 COGS → **68.5% GM** (and each power user's $46.80 COGS would invert a flat $40 seat!)
  - **With Margin-Aware Routing** ($0.34 COGS/unit): $330 COGS → **85.1% GM** (+16.6 pts margin recovery, zero inverted seats)
- **Cognition IDE + Pooled Devin ACUs** (10 power users @ 45 ACUs/mo, 40 standard users @ 5 ACUs/mo = 650 ACUs; 500 included → 150 overage ACUs):
  - **Monthly Revenue:** $2,000 seats + $300 overage = **$2,300/mo**
  - **Without Margin-Aware Routing** ($1.48 COGS/ACU): $962 COGS → **58.2% GM** (each power user's $66.60 COGS inverts a flat $40 seat)
  - **With Margin-Aware Routing** ($0.78 COGS/ACU): $507 COGS → **78.0% GM** (+19.8 pts margin recovery)

---

## 6. Prototype Plan & Platform KPIs

Build the interactive **AI Applications Monetization Prototype** (linked from *Monetization for AI Applications* on `ragisgarage.dev`), featuring a live **Perplexity / Cognition** workspace switcher across 6 screens:

1. **Dashboard:** Moneti Copilot + Sales Opportunities highlight (Pro→Enterprise domain consolidation, IDE→Devin Cloud cross-sell, Power-User Max upgrades) + ARR, Blended Gross Margin, Margin-Inverted Seats, and Pool Utilization.
2. **Catalog & Hybrid Packaging:** Seat tiers, rolling quota envelopes, pooled credit/ACU packs, Agent API & tool meters (`web_search`, 20-min sandbox), and trigger policies (Devin Review Manual/PR/Commit).
3. **Margin-Aware Routing & COGS Guardrails:** Interactive routing policy editor, per-query/ACU COGS waterfall, and live margin-recovery simulator.
4. **CPQ & Deal Desk:** Mix-and-match Enterprise Pro/Max or IDE + Pooled ACU quote builder with real-time COGS-adjusted gross margin gauge, ramp schedule, and approval queue.
5. **Budgets, Metering & Consolidated Billing:** Hierarchical Enterprise Budget tree (Org → Team → User + Repo billing rules), live session/query cost trace, and consolidated hybrid invoice preview.
6. **Products & Customer Insights:** Product Insights (margin by plan/model/tool, routing savings, discount leakage, price simulator) and Customer Insights (Cross-Sell grid, Share-of-Wallet vs ChatGPT/Cursor/Copilot, High Revenue Growth Accounts, Power-User Profitability Cohorts & NRR heatmap).

### Platform KPIs
- **Blended gross margin by plan:** >= 70%
- **Margin-inverted seat share:** < 5% of flat-rate Pro/Max seats
- **Net revenue retention (NRR):** >= 130%
- **PLG-to-Enterprise conversion & Multi-product attach rate:** Up
- **Quote approval SLA:** < 24 hours
- **Billing accuracy:** >= 99.9%
- **Pricing launch velocity:** Days, not quarters

---

## 7. Sources

- [Perplexity API Pricing](https://docs.perplexity.ai/docs/getting-started/pricing)
- [Perplexity Pricing: Plans for Individuals and Enterprise](https://www.perplexity.ai/hub/pricing)
- [Perplexity Enterprise Pricing & Billing FAQ](https://www.perplexity.ai/help-center/en/articles/10352986-enterprise-pricing-and-billing-frequently-asked-questions)
- [Perplexity Pro vs Free vs Max: Pricing and Limits (Dec 15, 2026)](https://askgpu.com/perplexity-pricing/)
- [Devin Plans and Pricing](https://devin.ai/pricing)
- [New self-serve plans for Devin (Apr 14, 2026)](https://cognition.com/blog/new-self-serve-plans-for-devin)
- [Introducing our new Windsurf pricing plans (Mar 18, 2026)](https://devin.ai/blog/windsurf-pricing-plans)
- [Devin Enterprise Billing, ACUs & Budgets Docs](https://docs.devin.ai/admin/billing/enterprise)


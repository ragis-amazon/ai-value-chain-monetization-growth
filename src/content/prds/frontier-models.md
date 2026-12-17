# SpaceXAI + GrokBot Monetization Platform — Frontier Models PRD

*Ragi's Garage · Dec 17, 2026 · Canvas: https://cursor.com/canvas/store-be168d1e-995d-40a6-a818-dd09467e3cd1/4d980406-6521-4dcb-96c8-111db86bf3d5*

> **How to read this.** All published prices were read from docs.grok.com, grok.com/pricing and competitor pricing pages on Dec 17, 2026. Anything marked "proposed" or "illustrative" is my own design input, not company data. This is an independent product spec written as a portfolio exercise, not an official SpaceXSI document.
>
> **On the name.** SpaceX folded xAI into one company (AP), and the AI unit was known as SpaceXAI. On Oct 4, 2026 Musk said it would be renamed SpaceXSI (Reuters). Today's docs are titled "SpaceXSI Docs" and grok.com's footer reads "SpaceX Super Intelligence LLC".

## 1. Context: SpaceXAI + Grok Bot pricing and packaging today

Three motions, each with its own unit, ledger and buyer:

| Motion | What is sold | Unit and terms (published) |
|---|---|---|
| Grok API (self-serve developer) | Grok 4.x text, Imagine image/video, Voice, server-side tools, Batch, Priority, files/collections | Per 1M tokens, per image, per video second, per 1k tool calls; prepaid balance on Grok Console |
| The X Subscription (consumer + Teams) | Grok chat, Grok Build, Grok Bot (Premium+), X Premium benefits | Free / Plus $8 / Premium $30 / Super $100 / Ultra $200 per month; weekly usage pool per seat; prepaid Additional Usage top-ups |
| Enterprise (sales-led) | Grok Build + Grok Bot for orgs; custom rate limits, dedicated infra, SSO/SCIM, residency, volume pricing | Custom: one committed pool across the term, invoicing, billing groups for chargebacks |

### Grok API text rates ($ per 1M tokens)

| Model | Context | Input | Cached | Output | Long context ≥200k (in / cached / out) |
|---|---|---|---|---|---|
| grok-4.7 (flagship) | 500k | 2.00 | 0.50 | 6.00 | 4.00 / 1.00 / 12.00 |
| grok-4.6 | 500k | 2.00 | 0.50 | 6.00 | 4.00 / 1.00 / 12.00 |
| grok-4.5 | 500k | 2.00 | 0.30 | 6.00 | 4.00 / 0.60 / 12.00 |
| grok-4.3 | 1M | 1.25 | 0.20 | 2.50 | 2.50 / 0.40 / 5.00 |

Reasoning tokens are billed as a token type; reasoning effort is configurable on grok-4.7. Once a prompt reaches 200k tokens, all tokens bill at long-context rates.

### Price modifiers

| Modifier | Published rule |
|---|---|
| Batch API | 20% off all token types on grok-4.7/4.6/4.5/4.3 and grok-4.20 variants; most jobs within 24 h; outside rate limits; image/video at standard rates |
| Priority processing | 2x standard on all token types, billed only when response confirms service_tier priority |
| US regional endpoint | 1.1x global rates; grok-4.7 and 4.6 only |
| Grok 4.7 Fast (Grok Build only) | 2x standard ($4 / $1 / $12), 1.5x long context; billed through Grok Build plan |
| Long context | 2x once prompt ≥200k tokens |
| Usage guideline violation | $0.05 per request caught pre-generation |

### Tools, multimodal, voice, storage

| Item | Published price |
|---|---|
| Web Search | $5 / 1k calls |
| X Search | $5 / 1k posts, $10 / 1k profiles returned |
| Code Execution; File Attachments search | $5 / 1k calls each |
| Collections Search (RAG) | $2.50 / 1k calls |
| Remote MCP, image / X video understanding | Token-based only |
| grok-imagine-image-2.0 | $0.04–$0.08 / image; $0.01 / input image |
| grok-imagine-video-1.5 | $0.08 / $0.14 / $0.25 per sec (480p / 720p / 1080p) |
| grok-imagine-video-1.5-lite | $0.02 / $0.03 / $0.14 per sec |
| Voice speech-to-speech (grok-voice-3.0) | $0.08 / min |
| TTS / STT | $15 / 1M chars; $0.10 / hr REST, $0.20 / hr streaming |
| File / collection storage | $0.025 / $0.10 per GiB-day; downloads $0.20 / GiB |

### The X Subscription and Teams

| Plan | Monthly | Annual | Included usage | Grok Bot |
|---|---|---|---|---|
| Free | $0 | $0 | Limited | No |
| Plus | $8 | $80 | Base (1x) | No (has Grok API access) |
| Premium | $30 | $300 | 4x Plus | Yes |
| Super | $100 | $1,000 | 15x Plus | Yes |
| Ultra | $200 | $2,000 | 50x Plus | Yes |

- Each paid seat gets a weekly pool for first-party models, shared across Grok, Grok Build and Grok Bot; "usage rates vary by product".
- Teams: Premium / Super / Ultra seats at the same prices, mixable, monthly billing only; Free seats at $0. Seats don't share pools.
- Additional Usage (first-party past the pool + all third-party models in Grok Build) is paid from a prepaid team balance with Auto Top-up and a monthly limit; third-party models carry a $0.25 / 1M Grok Build Token Rate.
- Enterprise: pooled usage across the term, invoicing, billing groups, SCIM, admin controls; custom price.
- Legacy plans still live: SuperGrok tiers, X Premium, Grok Build Pro/Pro+/Ultra, legacy Teams seats ($40 / $120).
- Grok Bot picks the backend model per task (possibly third-party) and records it as Grok Bot usage, not by model. A spend cap doesn't stop a Bot mid-run.

**Not publicly priced:** absolute size of the weekly pools (only multiples), how much a Grok Bot routine / cloud computer minute / subagent draws, Enterprise pricing, dedicated capacity, API volume discounts, any standalone Grok Bot price.

### Frontier competitors ($ per 1M tokens, read Dec 17, 2026)

| Provider · model | Input | Cached | Output | Async discount |
|---|---|---|---|---|
| SpaceXSI · grok-4.7 | 2.00 | 0.50 | 6.00 | Batch 20% off |
| OpenAI · gpt-6.3-astra | 8.00 | 0.40 | 40.00 | Batch at half of Standard; background 30% off (2 h) / 40% off (8 h) |
| OpenAI · gpt-6.2-sol | 2.00 | 0.10 | 10.00 | Same |
| Anthropic · Claude Opus 5.5 | 4.00 | 0.20 | 20.00 | Batch 50% off |
| Anthropic · Claude Sonnet 5.5 | 2.00 | 0.10 | 10.00 | Batch 50% off |
| Google · Gemini 4 Carbon | 4.00 | 0.20 | 20.00 | Batch 50% off |
| Google · Gemini 4 Neon | 3.00 | 0.15 | 15.00 | Batch 50% off |

Grok has the cheapest frontier-class output token on list but the smallest async discount. All four charge ~1.1x for US-only processing.

### Gaps and opportunities

1. **Three ledgers, one customer** — API prepay, seat weekly pools + Additional Usage, Enterprise pools are separate; no single commit across API, Grok Bot and Grok Build.
2. **Pooling only at custom Enterprise** — Teams seats don't share pools; mid-market has no pooled option without sales.
3. **Opaque pool units** — 4x/15x/50x of an unpublished base; admins can't forecast routines or cloud agents.
4. **Agentic COGS not priced as its own dimension** — persistent cloud computer, routines, subagents and third-party routing all bill as flat Grok Bot usage; margin on Ultra/heavy users unmanaged.
5. **Weakest async discount** — 20% vs 50% at OpenAI, Anthropic, Google (OpenAI adds 2 h / 8 h tiers).
6. **Many live price books** — SuperGrok, X Premium, legacy Teams, Grok Build Pro tiers, The X Subscription; unification permanent, refunds across three app stores.
7. **No published commit ladder** — volume pricing and dedicated infra are "talk to sales"; no self-serve API prepay discount.
8. **Cross-sell unstructured** — Plus includes API access and API devs are natural seat buyers, but nothing measures or prices API → seats → Enterprise.

## 2. Vision, goals and personas

**Vision:** one monetization platform from GTM to billing for a frontier lab — a token, a seat, a tool call and a minute of agent compute are all products in one catalog, rated by one engine, drawn from one credit ledger, and measured on one margin view. The customer sees one balance across API, Grok, Grok Build and Grok Bot.

Flow: Unified catalog & price book → Packaging & entitlements → (Self-serve checkout | Enterprise CPQ) → Unified credit ledger → Rating & margin engine (← Metering) → Invoicing & payments → Product & Customer Insights + Moneti.

**Goals**
1. One balance that API, Grok, Grok Build and Grok Bot draw from in a fixed, explained order.
2. Price agentic work honestly: meter runs, subagents, tool calls and cloud computer time so every plan and contract shows gross margin.
3. Plus seat or API key → pooled Teams → Enterprise commit without changing systems or losing history.
4. Ship a price, pool or modifier change in days with versioning, simulation and grandfathering.
5. Every invoice line and pool drawdown traceable to events and contract terms.
6. One view of cross-sell, share of wallet vs OpenAI/Anthropic/Google, cohorts and margin.

**Personas**

| Persona | Job to be done | Key surfaces |
|---|---|---|
| API developer | Pick a model, estimate cost, pay as they go, control spend | Rate card, cost estimator, balance, budgets |
| AI-native startup | Stretch credits across API and agents | Prepaid credits, unified wallet, alerts |
| Consumer / prosumer | Pick the right tier; know what's left this week | Plan picker, pool meter, top-ups |
| Team admin | Mix seat tiers, pool usage, cap overage, per-member spend | Seat manager, team balance, analytics |
| Enterprise buyer | Commit once across API and seats, chargebacks, compliance | Order form, pool drawdown, billing groups |
| AE / deal desk | Hybrid quotes inside margin guardrails | Quote builder, ladder, margin panel, approvals |
| Finance / RevOps | Rev rec for seats vs usage vs breakage; app-store reconciliation | Ledger, invoice runs, ERP sync, audit |
| Pricing PM | Design pools, modifiers, commits; test them | Catalog editor, simulator, experiments, Moneti |

## 3. Functional requirements

P0 = MVP/prototype, P1 = production, P2 = later differentiator. A–G mirror the Baseten spec; H and I are new.

**A. Pricing: catalog, price book, rating**
- P0 Unified catalog — model SKUs, token types (input, cached, output, reasoning, image), tools, media, voice, storage, seats, agent compute
- P0 Multi-dimension rate cards — token type, long-context threshold, per-call tools, per-item X Search, per-second video, per-GiB-day storage
- P0 Modifier stack — Batch (−20%), Priority (2x), US regional (1.1x), Fast (2x/1.5x) in a fixed order; caching applied before multipliers
- P0 Versioned, effective-dated price books; model alias migration
- P0 Contract-aware rating (list → plan → contract → promo), explained per line
- P1 COGS per meter (GPU-second per model, third-party pass-through, box-minutes, search)
- P1 Multi-currency and app-store price tiers
- P2 Price simulator (re-rate 90 days under a draft book)

**B. Packaging: plans, seats, pools, entitlements**
- P0 Plan builder (Free…Ultra, Teams, Enterprise, legacy as read-only versions)
- P0 Usage pool definitions in a published unit (proposed: credits), cadence, eligible surfaces/models, rollover
- P0 Entitlement service (Grok Bot on Premium+, video, cloud agents, API access, Fast model, SCIM, residency, model allowlists)
- P0 Mixed-tier seat manager with proration
- P1 Pooled team plan (proposed tier between Teams and Enterprise)
- P1 Add-ons (priority access, US residency, extra cloud-computer capacity, premium support)
- P2 Packaging experiments (pool sizes, multiples, annual Teams billing)

**C. Monetization constructs**
- P0 Unified credit ledger with sub-wallets (seat pool, team balance, enterprise pool, API prepay, grants)
- P0 Drawdown order: seat pool → team/enterprise pool → prepaid → overage at contract rate
- P0 Spend controls: monthly limit, Auto Top-up, per-member and per-bot caps, soft stop for long agent runs
- P1 Commits and ramps; P1 promotions and grants; P2 breakage and rollover policy

**D. Quote-to-cash (CPQ)**
- P0 Hybrid quote builder (seats + pooled credits + API commit + add-ons)
- P0 Commit ladder and guardrails (margin floor, approval routing)
- P0 Margin panel by surface
- P1 Templates (startup, Teams→Enterprise, API-heavy, agent-heavy, public sector); P1 dedicated capacity quotes; P2 e-sign + CRM sync

**E. Usage metering**
- P0 Token events (model, token type, context bucket, endpoint, tier, cache hit)
- P0 Tool and media events (X posts vs profiles, image resolution, video seconds, voice minutes)
- P0 Idempotent real-time pipeline (<60 s to balance)
- P1 Surface tagging (API / Grok / Grok Build / Grok Bot / X); P1 third-party pass-through cost

**F. Billing, payments, revenue**
- P0 Invoice engine (seats in advance, usage in arrears, drawdowns, credits, tax)
- P0 Multi-channel payments (Stripe, invoices, Apple/Google receipts reconciled)
- P0 Plan unification and migration
- P1 Billing groups / chargebacks; P1 rev rec (seats ratable, usage as consumed, pools by drawdown + breakage); P2 ERP sync

**G. Analytics and experimentation**
- P0 Revenue and margin dashboards (ARR by motion, NRR, ARPU by tier, GM by model/tool/surface)
- P1 Pool health (utilization, exhaustion, top-up rate, breakage); P1 experiments; P2 WTP surveys

**H. Agentic monetization (new)**
- P0 Agent run meter (turn / routine run / cloud agent session with child subagents, tool calls, tokens, box-minutes)
- P0 Run cost and price; credits per run shown to customer
- P0 Cloud computer metering (active vs idle minutes, storage, browser sessions)
- P1 Routine budgets; P1 Team Bot billing to a team pool or billing group; P1 router margin control for third-party routes
- P2 Outcome pricing pilots (per merged PR, per report)

**I. Product & Customer Insights + Moneti (new)**
- P0 Cross-sell matrix (account × surface) with pitch and incremental MRR
- P0 Share of wallet vs total frontier spend; flag <50%
- P1 Cohorts (signup month, tier, first surface, lifecycle); P1 high-growth list (≥25% QoQ); P1 Moneti copilot

**Non-functional:** billions of events/day; rating p99 <5 s; balance freshness <60 s; exactly-once rating, double-entry ledger, audit; regional data handling; metering never blocks inference; every charge explainable.

## 4. Architecture and data model

Diagram (vertical): Grok API / Grok / Grok Build / Grok Bot → (events) Metering pipeline → Rating & margin engine ← Catalog, price book, COGS → CPQ & contracts → Unified credit ledger ← Rating; Ledger → (balance) Entitlement & pool service → (allow / limit) surfaces; Ledger → Invoicing & payments → ERP, CRM, warehouse, Insights.

| Entity | Key fields | Relates to |
|---|---|---|
| Product | line (API, Grok, Grok Build, Grok Bot, Imagine, Voice, X) | SKUs, Meters |
| Meter | unit (token_in, token_cached, token_out, token_reasoning, tool_call, x_post, video_sec, box_min, run); dims (model, context bucket, tier, region, surface) | Prices, CostRates |
| Price / Modifier | version, unit_amount, model; modifier type (batch, priority, regional, fast, long_context), factor, order | Meter, PriceBook |
| CostRate | cost per unit, source (GPU, pass-through, search vendor), dates | Meter |
| Plan / Seat | tier, price, cycle, pool size (credits), cadence, entitlements | Subscription, Pool |
| Pool | owner (seat/team/contract), size, period, eligible meters, rollover, balance | Credit ledger |
| AgentRun | run_id, parent_run, bot_id, routine_id, trigger, timing, children | UsageEvents, Pool |
| UsageEvent | idempotency_key, account, meter, qty, dims, surface, run_id, ts | Meter, AgentRun |
| Quote / Contract / Commit | seats, pool, API commit, ramp, discounts, margin floor, approvals, true-up | Pool, Subscription |
| LedgerEntry | type (grant, purchase, refresh, drawdown, expiry, refund), wallet, amount, balance | Pool, Invoice |
| Invoice | seat lines, rated usage, drawdowns, credits, tax, channel | Contract, Subscription |
| BillingGroup | cost center, members, bots, budgets | Invoice lines |

## 5. Use case: launching a Unified Enterprise Credit Pool

**Feature (proposed):** one annual commit in credits that every surface draws from — API tokens and tools, Grok Build and Grok Bot usage past seat pools, routines and cloud agent runs, Imagine media. Seats stay as the access fee.

**Why this over alternatives:** deeper batch discount (cheap, but one modifier; P1 experiment) and per-run Grok Bot pricing (needs the run meter first; phase 2). The pool fixes the three-ledger gap and touches every module.

**Research & WTP:** benchmark (Enterprise pooling today covers Grok Build only; competitors sell API commits and seats separately); usage mining (domains with API keys + Team plans, pool exhaustion, top-ups, idle pools); 15–20 interviews (commit size, rollover, chargebacks); cost model with infra/finance and a margin floor per surface.

**Value metric:** credits (proposed 1 credit = $0.01 at list); every meter converts at list; discount comes only from the ladder.

| Annual commit (proposed) | Discount | Extras (proposed) |
|---|---|---|
| < $250k | List | Pooled seats, one balance, chargebacks |
| $250k–$1M | 8% | + 10% rollover |
| $1M–$5M | 15% | + priority at peak, named team |
| $5M+ | 22% | + dedicated capacity, custom rate limits |

Margin guardrail: projected GM below the floor (proposed 40%) → deal desk.

**Calculator (in the Canvas, illustrative).** Inputs: API model (published rates), input/output tokens per month, cached share, batch share (20% off, published), web search calls ($5/1k, published), Premium/Super/Ultra seats ($30/$100/$200, published), agent runs past seat pools and cost per run (illustrative), margin floor. Outputs: monthly list consumption by bucket, annual at list, ladder tier, commit price, projected COGS (illustrative ratios: tokens 40%, tools 30%, seat usage 50%, agent runs 60%), gross margin and guardrail status.

Default scenario: grok-4.7, 2,000M in / 400M out, 40% cached, 25% batch, 200k searches, 150 Premium + 40 Super + 10 Ultra seats, 60,000 runs at $0.35 → tokens $4,940 + tools $1,000 + seats $10,500 + agent runs $21,000 = **$37,440/mo, $449k/yr at list → Tier 2 (8%) → $413k commit, ~41.6% projected GM** (just above the 40% floor). Agent runs are over half the spend and the main margin driver, which is why the run meter ships with the pool.

**Packaging:** Free/Plus — no pool (Plus API users get savings nudges); individual Premium/Super/Ultra — keep top-ups, pool shown in credits; Teams — optional Pooled Teams add-on at Tier 1 with annual billing option; Enterprise — default; legacy — on unification, balances convert at face value.

**Integration:** drawdown order seat pool → enterprise pool → prepaid → overage; existing Grok Build Enterprise pools become a sub-wallet; API prepay converts at face value; third-party models in Grok Build draw at list + $0.25/1M Token Rate, tagged pass-through; mid-term upgrades prorated at current tier discount.

**Platform steps:** catalog (credit unit, run and box-minute meters) → packaging (Enterprise Pool plan, Pooled Teams add-on) → simulate 90 days → CPQ template, ladder, 40% floor, Slack approvals → ledger/billing (wallet, conversions, billing groups, migration) → beta with 20 design partners then all renewals → measure.

**GTM:** target from Insights (API spend + 20+ seats, pool exhausters, <50% share of wallet); design partners (m1) → Enterprise renewals (m2–3) → Pooled Teams self-serve (m4); pricing page "one balance for everything Grok" block.

**Messaging:** "One commit. Every Grok surface." Proof: per-line list transparency, chargebacks per team or bot, rollover at Tier 2+.

**Enablement:** quote template with suggested pool size; battlecard vs OpenAI/Anthropic/Google (lowest flagship output price + one pool across API and agents); objection handling (batch gap, pool units, residency premium).

| Success metric | Target (proposed) |
|---|---|
| Accounts on a unified pool | 60% of Enterprise renewals in two quarters |
| Average commit size vs prior | +25% |
| Accounts using ≥3 surfaces | +30% |
| GM on pool accounts | ≥ 40% floor |
| Top-up tickets and billing disputes | −50% |

Experiment: randomize Pooled Teams offers (rollover 0% vs 10%; ladder entry $100k vs $250k); measure conversion, ARPU, margin with churn guardrail.

| Risk | Mitigation |
|---|---|
| Heavy agent users consume pools below cost | Run meter and per-routine caps before GA |
| Deep discounts on low-margin surfaces | Margin floor + deal desk routing |
| Breakage drives churn | Rollover capped at 10%, Tier 2+ |
| Credits feel opaque | Credits priced at list; every line checkable |
| Router shifts to costly third-party models | Pass-through tagging, per-tier margin floor |

## 6. Prototype plan and platform KPIs

Extends ragisgarage.dev: "Monetization for Frontier Models" opens a SpaceXAI-style dashboard on published rates and synthetic accounts.

**Screens to build**
1. **Frontier price book** — Grok 4.x rate cards, token types, long-context threshold, modifier stack; tools, media, voice, storage; draft version with effective date.
2. **Plans, seats and pools** — X Subscription tiers in credits, mixed-tier Teams, Pooled Teams add-on, Enterprise pool; entitlement matrix.
3. **Unified credit wallet** — one balance, sub-wallets, drawdown order, burn-down by surface, Auto Top-up and caps.
4. **Agent run explorer** — one Grok Bot routine run expanded into subagents, tool calls, tokens, box-minutes with price/cost/margin per child.
5. **Enterprise quote builder** — seats + pool + API commit, ladder, margin panel, guardrail, approval.
6. **Invoice and chargebacks** — seat lines, rated usage, drawdowns, billing groups per team or bot, app-store reconciliation.
7. **Products & Customer Insights** — cross-sell API → Grok Build / Grok Bot / Enterprise, share of wallet vs OpenAI/Anthropic/Google, cohorts, high-growth list, pool health.
8. **Moneti copilot** — "Which teams should move to a pool?", "Which routines run below margin?", "Draft a quote for this account".

**Demo script (~6 min):** 0:00 problem (separate ledgers; load published price book) → 0:45 self-serve (Plus API dev upgrades to Premium for Grok Bot; one wallet) → 1:45 agent run (6 subagents, 40 searches, 18 box-minutes; price vs cost vs margin) → 2:45 enterprise quote (150/40/10 seats + API commit into Tier 2; floor breach; deal desk approves with routine cap) → 3:45 contract to bill (drawdown, billing groups) → 4:30 Insights + Moneti pitch → 5:30 close.

| KPI | Why | Target |
|---|---|---|
| Net revenue retention | Expansion across surfaces and pools | Up |
| Surfaces per account | API → seats → agents cross-sell | Up |
| Self-serve → commit conversion | Plus/Teams to Enterprise | Up |
| GM by surface and tier | Agent and Ultra economics | ≥ floor |
| Pool utilization and breakage | Right-sized pools | 70–90% utilization |
| Quote cycle time | Days to signature | −50% |
| Billing accuracy | No disputes | ≥ 99.9% |
| Time to launch a pricing change | Agility | Days |

## 7. Sources (read Dec 17, 2026)

- API Pricing — https://docs.grok.com/developers/pricing
- Grok models — https://docs.grok.com/developers/models
- The X Subscription pricing — https://docs.grok.com/x-subscription/pricing
- Grok pricing — https://grok.com/pricing
- Team pricing — https://docs.grok.com/build/agents-window/account/teams/pricing
- Teams vs Enterprise — https://docs.grok.com/build/agents-window/enterprise/teams-vs-enterprise
- Grok Bot on The X Subscription — https://docs.grok.com/x-subscription/grok-bot
- Usage limits — https://docs.grok.com/x-subscription/usage-limits
- Grok Bot FAQ — https://docs.grok.com/grok-bot/faq
- Reuters via Investing.com: Musk says he will rename SpaceXAI to SpaceXSI — https://www.investing.com/news/stock-market-news/musk-says-he-will-rename-spacexai-to-spacexsi-4930944
- AP: Musk joins his rocket and AI businesses — https://apnews.com/article/spacex-xai-musk-space-2079f03fa888652b7fe836afe8b670a1
- OpenAI API pricing — https://developers.openai.com/api/docs/pricing
- Claude pricing — https://platform.claude.com/docs/en/about-claude/pricing
- Gemini Developer API pricing — https://aistudio.google.com/docs/pricing


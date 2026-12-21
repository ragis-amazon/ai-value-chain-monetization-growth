'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { HeaderWithTip } from '@/components/info-tip';
import type { GlossaryKey } from '@/lib/glossary';
import {
  Search,
  BookOpen,
  Zap,
  LayoutDashboard,
  Receipt,
  FileText,
  Server,
  Rocket,
  TrendingUp,
  Link2,
  Calculator,
  HelpCircle,
  ChevronRight,
  ExternalLink,
  ArrowRight,
  Settings,
  UserPlus,
  Sparkles,
} from 'lucide-react';

const GLOSSARY_TERM_TIPS: Record<string, GlossaryKey> = {
  Meter: 'doc_meter',
  'Rate Card': 'doc_rate_card',
  'Price Modifier': 'doc_price_modifier',
  'Stacking Order': 'doc_stacking_order',
  Entitlement: 'doc_entitlement',
  Commit: 'doc_commit',
  'Prepaid Credits': 'doc_prepaid_credits',
  'Reserved Capacity': 'doc_reserved_capacity',
  Burst: 'doc_burst',
  Proration: 'doc_proration',
  Breakage: 'doc_breakage',
  'GiB-month': 'doc_gib_month',
  'Blended Discount': 'doc_blended_discount',
  'Margin Floor': 'doc_margin_floor',
  'Graduated Tiers': 'doc_graduated_tiers',
  'Volume Tiers': 'doc_volume_tiers',
};

interface DocSection {
  id: string;
  title: string;
  icon: React.ElementType;
  priority?: 'P0' | 'P1' | 'P2';
  subsections?: { id: string; title: string }[];
}

const DOC_SECTIONS: DocSection[] = [
  { id: 'overview', title: 'Overview', icon: BookOpen, subsections: [
    { id: 'what-is', title: 'What is Monetize?' },
    { id: 'architecture', title: 'Architecture & Flow' },
    { id: 'glossary', title: 'Key Concepts Glossary' },
  ]},
  { id: 'quickstart', title: 'Quick Start', icon: Zap, subsections: [
    { id: 'demo-mode', title: 'Demo Mode' },
    { id: 'guided-tour', title: '6-Minute Guided Demo' },
    { id: 'reset', title: 'Reset & Replay' },
  ]},
  { id: 'dashboard', title: 'Dashboard', icon: LayoutDashboard, priority: 'P0' },
  { id: 'price-book', title: 'Price Book', icon: BookOpen, priority: 'P0', subsections: [
    { id: 'meters-rates', title: 'Meters & Rates' },
    { id: 'tiers', title: 'Tiered Pricing' },
    { id: 'promotions', title: 'Promotions' },
    { id: 'bundles', title: 'Bundles' },
    { id: 'discount-schedules', title: 'Discount Schedules' },
    { id: 'cogs-margin', title: 'COGS & Margin' },
    { id: 'multi-currency', title: 'Multi-Currency' },
  ]},
  { id: 'pricing-admin', title: 'Pricing & Margin Manager', icon: Settings, priority: 'P1', subsections: [
    { id: 'manage-pricing', title: 'Manage Pricing' },
    { id: 'discount-settings', title: 'Discount Settings' },
    { id: 'cost-settings', title: 'Costs' },
    { id: 'product-margin-docs', title: 'Product Margin Analytics' },
    { id: 'customer-margin-docs', title: 'Customer Margin Analytics' },
    { id: 'discount-analytics-docs', title: 'Discount Analytics' },
    { id: 'margin-formulas', title: 'Formulas' },
  ]},
  { id: 'quotes', title: 'Quotes (CPQ)', icon: FileText, priority: 'P0', subsections: [
    { id: 'multi-line', title: 'Multi-Line Builder' },
    { id: 'discounts', title: 'Line & Overall Discounts' },
    { id: 'approval', title: 'Approval Rules' },
    { id: 'forecast', title: 'Usage Forecast' },
    { id: 'deal-guidance', title: 'Deal Guidance' },
    { id: 'renewals', title: 'Renewals & Expansions' },
    { id: 'signing', title: 'Signing to Contract' },
  ]},
  { id: 'billing', title: 'Usage & Billing', icon: Receipt, priority: 'P0', subsections: [
    { id: 'usage-sim', title: 'Usage Simulation' },
    { id: 'credit-ledger', title: 'Credit Ledger' },
    { id: 'plan-changes', title: 'Plan Changes & Proration' },
    { id: 'invoices', title: 'Invoices' },
    { id: 'multi-entity', title: 'Multi-Entity & Currency' },
    { id: 'credit-notes', title: 'Credit Notes & Disputes' },
  ]},
  { id: 'capacity', title: 'Capacity & Controls', icon: Server, priority: 'P1', subsections: [
    { id: 'reserved', title: 'Reserved Capacity' },
    { id: 'burst', title: 'Burst Billing' },
    { id: 'spend-controls', title: 'Spend Controls' },
    { id: 'attribution', title: 'Attribution & Chargeback' },
  ]},
  { id: 'product-launch', title: 'New Product Launch (GTM)', icon: Rocket, priority: 'P0', subsections: [
    { id: 'launch-stages', title: 'Launch Stages' },
    { id: 'launch-presets', title: 'Presets & Publish' },
  ]},
  { id: 'analytics', title: 'Products & Customer Insights', icon: TrendingUp, priority: 'P1', subsections: [
    { id: 'product-insights-docs', title: 'Product Insights' },
    { id: 'customer-insights-docs', title: 'Customer Insights' },
    { id: 'margin-analytics', title: 'Margin Analytics' },
    { id: 'utilization', title: 'GPU Utilization' },
    { id: 'discount-leakage', title: 'Discount Leakage' },
    { id: 'experiments', title: 'Pricing Experiments' },
    { id: 'simulator', title: 'Price Simulator' },
    { id: 'wtp', title: 'WTP Research' },
  ]},
  { id: 'integrations', title: 'Integrations', icon: Link2, priority: 'P1', subsections: [
    { id: 'salesforce', title: 'Salesforce' },
    { id: 'netsuite', title: 'NetSuite Rev Rec' },
    { id: 'marketplace', title: 'Cloud Marketplaces' },
    { id: 'partners', title: 'Partner Programs' },
  ]},
  { id: 'pricing-math', title: 'Pricing Math Reference', icon: Calculator, subsections: [
    { id: 'stacking', title: 'Modifier Stacking' },
    { id: 'tier-formulas', title: 'Tier Formulas' },
    { id: 'proration-calc', title: 'Proration' },
    { id: 'reserved-burst', title: 'Reserved + Burst' },
    { id: 'discount-floors', title: 'Discount Floors' },
    { id: 'fx', title: 'Currency Conversion' },
    { id: 'breakage', title: 'Credit Breakage' },
    { id: 'approval-logic', title: 'Approval Logic' },
  ]},
  { id: 'onboarding', title: 'Client Onboarding', icon: UserPlus, priority: 'P0', subsections: [
    { id: 'onboarding-practices', title: 'Best practices' },
    { id: 'onboarding-tracks', title: 'Five tracks' },
    { id: 'onboarding-shadow', title: 'Shadow billing & cutover' },
  ]},
  { id: 'coming-up-value-chain', title: 'Coming up next', icon: Sparkles },
  { id: 'faq', title: 'FAQ', icon: HelpCircle },
];

export default function DocsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeSection, setActiveSection] = useState('overview');
  const contentRef = useRef<HTMLDivElement>(null);

  // Filter sections based on search
  const filteredSections = DOC_SECTIONS.filter(section => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return section.title.toLowerCase().includes(term) ||
      section.subsections?.some(sub => sub.title.toLowerCase().includes(term));
  });

  // Track scroll position for active section
  useEffect(() => {
    const handleScroll = () => {
      if (!contentRef.current) return;
      const sections = contentRef.current.querySelectorAll('[data-section]');
      let current = 'overview';
      
      sections.forEach((section) => {
        const rect = section.getBoundingClientRect();
        if (rect.top <= 150) {
          current = section.getAttribute('data-section') || current;
        }
      });
      
      setActiveSection(current);
    };

    const container = contentRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll);
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="flex h-[calc(100vh-64px)]">
      {/* Left Sidebar - Table of Contents */}
      <aside className="w-72 border-r bg-gray-50 overflow-y-auto flex-shrink-0">
        <div className="p-4 border-b bg-white sticky top-0 z-10">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search docs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        
        <nav className="p-4 space-y-1">
          {filteredSections.map((section) => (
            <div key={section.id}>
              <button
                onClick={() => scrollToSection(section.id)}
                className={`w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors ${
                  activeSection === section.id || section.subsections?.some(s => activeSection === s.id)
                    ? 'bg-indigo-100 text-indigo-700 font-medium'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <section.icon className="w-4 h-4" />
                {section.title}
                {section.priority && (
                  <Badge variant="outline" className="text-xs ml-auto">{section.priority}</Badge>
                )}
              </button>
              {section.subsections && (
                <div className="ml-6 mt-1 space-y-1">
                  {section.subsections.map((sub) => (
                    <button
                      key={sub.id}
                      onClick={() => scrollToSection(sub.id)}
                      className={`w-full text-left px-3 py-1.5 text-sm rounded-lg transition-colors ${
                        activeSection === sub.id
                          ? 'text-indigo-700 font-medium'
                          : 'text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      {sub.title}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main ref={contentRef} className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto p-8">
          {/* Header */}
          <div className="mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Documentation</h1>
            <p className="text-lg text-gray-600">
              Complete guide to the Monetize AI Pricing Platform — from core concepts to advanced pricing math.
            </p>
          </div>

          {/* Overview */}
          <section id="overview" data-section="overview" className="mb-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <BookOpen className="w-6 h-6" />
              Overview
            </h2>

            <div id="what-is" data-section="what-is" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">What is Monetize?</h3>
              <p className="text-gray-600 mb-4">
                Monetize is an end-to-end pricing and monetization platform for AI inference providers. 
                It connects the full lifecycle from rate cards to revenue recognition:
              </p>
              <p className="text-sm text-gray-600 mb-3 rounded-lg border border-gray-100 bg-gray-50 px-3 py-2">
                <strong>Priority legend:</strong> P0 = core demo path · P1 = next phase · P2 = later / exploratory
              </p>
              <p className="text-sm text-gray-500 mb-4 rounded-lg border border-gray-100 bg-gray-50 px-3 py-2">
                Hover the gray info icons across the app to see what each field, formula, and unit means — same definitions as this glossary.
              </p>
              <ul className="list-disc list-inside text-gray-600 space-y-2 ml-4">
                <li><strong>Price Book</strong> — Unified catalog of meters, SKUs, and rates</li>
                <li><strong>Plans & Packaging</strong> — Tiered pricing, bundles, and entitlements</li>
                <li><strong>Quotes (CPQ)</strong> — Multi-line enterprise deal builder with approval workflows</li>
                <li><strong>Contracts</strong> — Signed deals with commits, reserved capacity, and price overrides</li>
                <li><strong>Metering & Rating</strong> — Usage collection with real-time aggregation</li>
                <li><strong>Billing</strong> — Credit ledger, invoicing, and payment application</li>
                <li><strong>Revenue Recognition</strong> — ASC 606 schedules and journal entries</li>
                <li><strong>Products & Customer Insights</strong> — Product margin/experiments plus customer opportunities, growth, and cohorts (<code className="text-xs">/analytics</code> or <code className="text-xs">/insights</code>)</li>
              </ul>
            </div>

            <div id="architecture" data-section="architecture" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Architecture & Flow</h3>
              <Card className="mb-4">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between flex-wrap gap-4 text-sm">
                    {['Price Book', 'Plans', 'Quotes', 'Contracts', 'Usage', 'Rating', 'Billing', 'Rev Rec'].map((step, i, arr) => (
                      <div key={step} className="flex items-center gap-2">
                        <div className="px-3 py-2 bg-indigo-100 text-indigo-700 rounded-lg font-medium">
                          {step}
                        </div>
                        {i < arr.length - 1 && <ArrowRight className="w-4 h-4 text-gray-400" />}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
              <p className="text-gray-600">
                The platform flows left to right: prices defined in the Price Book inform Plans, 
                which feed into Quotes. Signed quotes become Contracts. Usage events are rated 
                against contracts, generate Billing, and flow into Revenue Recognition.
              </p>
            </div>

            <div id="glossary" data-section="glossary" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Key Concepts Glossary</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { term: 'Meter', def: 'A countable unit of value (GPU-minutes, tokens, GiB-hours)' },
                  { term: 'Rate Card', def: 'List prices per meter, by SKU and dimensions' },
                  { term: 'Price Modifier', def: 'Discount or markup applied in sequence (plan, add-on, contract, batch)' },
                  { term: 'Stacking Order', def: 'List → Plan → Promo → Bundle → Add-on → Contract/Commit → Batch' },
                  { term: 'Entitlement', def: 'Feature access or limit included in a plan (rate limits, regions, support tier)' },
                  { term: 'Commit', def: 'Prepaid spend obligation over a contract term (annual, multi-year)' },
                  { term: 'Prepaid Credits', def: 'Balance deposited upfront, drawn down by usage' },
                  { term: 'Reserved Capacity', def: 'Dedicated GPU allocation at a discounted monthly rate' },
                  { term: 'Burst', def: 'Usage above reserved capacity, billed at on-demand rates' },
                  { term: 'Proration', def: 'Partial-period billing when plans change mid-cycle' },
                  { term: 'Breakage', def: 'Credits that expire unused (recognized as revenue)' },
                  { term: 'GiB-month', def: 'Storage unit: 1 GiB for 1 month' },
                  { term: 'Blended Discount', def: 'Weighted average discount across all line items' },
                  { term: 'Margin Floor', def: 'Minimum acceptable gross margin that limits discounts' },
                  { term: 'Graduated Tiers', def: 'Each tier rate applies only to units in that tier' },
                  { term: 'Volume Tiers', def: 'Single rate based on total quantity applies to all units' },
                ].map(({ term, def }) => (
                  <div key={term} className="p-3 bg-gray-50 rounded-lg">
                    <p className="font-semibold text-gray-900">
                      {GLOSSARY_TERM_TIPS[term] ? (
                        <HeaderWithTip label={term} tipKey={GLOSSARY_TERM_TIPS[term]} />
                      ) : (
                        term
                      )}
                    </p>
                    <p className="text-sm text-gray-600">{def}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Quick Start */}
          <section id="quickstart" data-section="quickstart" className="mb-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Zap className="w-6 h-6" />
              Quick Start
            </h2>

            <div id="demo-mode" data-section="demo-mode" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Demo Mode</h3>
              <p className="text-gray-600 mb-4">
                The app launches in Demo Mode by default, with a guided step indicator at the bottom 
                of the screen. Use the arrow buttons to navigate between demo steps, or click any 
                step number to jump directly.
              </p>
            </div>

            <div id="guided-tour" data-section="guided-tour" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">6-Minute Guided Demo</h3>
              <div className="space-y-4">
                {[
                  { step: 1, title: 'The Problem', time: '0:45', desc: 'See the unified price book with GPU and Model API rates' },
                  { step: 2, title: 'Self-Serve Flow', time: '1:00', desc: 'Developer buys credits, generates usage, sees budget alerts' },
                  { step: 3, title: 'Enterprise Quote', time: '1:15', desc: 'Build a multi-line $1.2M deal with reserved H100s' },
                  { step: 4, title: 'Contract to Bill', time: '1:00', desc: 'Sign the quote, draw down commit, generate invoice' },
                  { step: 5, title: 'New Product Launch (GTM)', time: '1:15', desc: 'Monetize a new product (Batch Inference preset) and publish SKUs' },
                  { step: 6, title: 'Measure', time: '0:45', desc: 'Dashboard with adoption, revenue, and margin metrics' },
                ].map(({ step, title, time, desc }) => (
                  <div key={step} className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                    <div className="w-8 h-8 bg-indigo-500 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">
                      {step}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{title} <span className="text-gray-400 font-normal">({time})</span></p>
                      <p className="text-sm text-gray-600">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div id="reset" data-section="reset" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Reset & Replay</h3>
              <p className="text-gray-600">
                Click the <strong>Reset</strong> button (↻) in the demo bar to restore all data to 
                its initial state: quotes cleared, customers reset, product launches and published
                SKUs restored. This lets you replay the demo from scratch.
              </p>
            </div>
          </section>

          {/* Dashboard */}
          <section id="dashboard" data-section="dashboard" className="mb-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <LayoutDashboard className="w-6 h-6" />
              Dashboard
              <Badge variant="outline">P0</Badge>
            </h2>
            <p className="text-gray-600 mb-4">
              The Dashboard opens with a Sales Opportunities highlight (cross-sell, volume growth under
              50% share of wallet, high revenue growth) that matches Customer Insights numbers, then
              Moneti (monetization copilot), KPIs, product-line revenue, and contracts.
            </p>
            <div className="mb-4">
              <h4 className="font-semibold text-gray-900 mb-2">What it does</h4>
              <ul className="list-disc list-inside text-gray-600 space-y-1 ml-4">
                <li>Surfaces top sales opportunities with a See more link to{' '}
                  <code className="text-xs bg-gray-100 px-1 rounded">/insights?section=customer#sales-opportunities</code>
                </li>
                <li>Hosts Moneti — ask about cross-sell, share of wallet, growth, quotes, and pricing</li>
                <li>Displays NRR, ARPU, quote cycle time, billing accuracy, discount leakage, self-serve → commit</li>
                <li>Tracks batch inference adoption and revenue by product line</li>
              </ul>
            </div>
            <div className="mb-4">
              <h4 className="font-semibold text-gray-900 mb-2">Why it matters</h4>
              <p className="text-gray-600">
                Pricing leaders see expansion plays and platform health in one place, then drill into
                Products & Customer Insights or ask Moneti without leaving the demo.
              </p>
            </div>
            <Link href="/dashboard" className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium">
              Try it <ExternalLink className="w-4 h-4" />
            </Link>
          </section>

          {/* Price Book */}
          <section id="price-book" data-section="price-book" className="mb-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <BookOpen className="w-6 h-6" />
              Price Book
              <Badge variant="outline">P0</Badge>
            </h2>
            <p className="text-gray-600 mb-6">
              The unified catalog of all products, meters, and rates. Edit a price here and it 
              flows through to all plans, quotes, and invoices.
            </p>

            <div id="meters-rates" data-section="meters-rates" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Meters & Rates</h3>
              <p className="text-gray-600 mb-4">
                Meters are the value metrics: GPU-minutes, input/output tokens, training minutes, 
                vCPU-hours, storage GiB-months. Each SKU has a list price per unit.
              </p>
              <Card className="mb-4">
                <CardContent className="pt-4">
                  <p className="text-sm font-mono bg-gray-50 p-3 rounded">
                    Example: H100 GPU = $0.10833/min = $6.50/hr = $4,680/month
                  </p>
                </CardContent>
              </Card>
            </div>

            <div id="tiers" data-section="tiers" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Tiered Pricing <Badge variant="proposed" className="text-xs">P1</Badge></h3>
              <p className="text-gray-600 mb-4">
                Some SKUs support tiered pricing. The tier type determines how rates apply:
              </p>
              <ul className="list-disc list-inside text-gray-600 space-y-2 ml-4 mb-4">
                <li><strong>Graduated:</strong> Each tier's rate applies only to units in that range</li>
                <li><strong>Volume:</strong> A single rate based on total quantity applies to all units</li>
              </ul>
              <Card className="mb-4">
                <CardContent className="pt-4">
                  <p className="text-sm text-gray-700 mb-2"><strong>Graduated example (GLM-5.3):</strong></p>
                  <p className="text-sm font-mono bg-gray-50 p-3 rounded">
                    0-100M tokens: $1.40/M<br/>
                    100-500M tokens: $1.26/M<br/>
                    500M+ tokens: $1.12/M<br/><br/>
                    For 600M tokens:<br/>
                    = (100 × $1.40) + (400 × $1.26) + (100 × $1.12)<br/>
                    = $140 + $504 + $112 = $756
                  </p>
                </CardContent>
              </Card>
            </div>

            <div id="promotions" data-section="promotions" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Promotions <Badge variant="proposed" className="text-xs">P1</Badge></h3>
              <p className="text-gray-600 mb-4">
                Time-boxed discounts that auto-expire. Toggle them on/off in the Price Book.
              </p>
              <Card className="mb-4">
                <CardContent className="pt-4">
                  <p className="text-sm font-mono bg-gray-50 p-3 rounded">
                    "B200 Launch Special": 15% off B200 GPU, Oct 2026 - Jan 2027
                  </p>
                </CardContent>
              </Card>
            </div>

            <div id="bundles" data-section="bundles" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Bundles <Badge variant="proposed" className="text-xs">P1</Badge></h3>
              <p className="text-gray-600 mb-4">
                Cross-product bundles with unified spend pools. Purchasing both products in a bundle 
                unlocks a combined discount.
              </p>
              <Card className="mb-4">
                <CardContent className="pt-4">
                  <p className="text-sm font-mono bg-gray-50 p-3 rounded">
                    "Dedicated Deployments + Model APIs Pool": 10% discount when using both dedicated deployments routing and Model APIs
                  </p>
                </CardContent>
              </Card>
            </div>

            <div id="discount-schedules" data-section="discount-schedules" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Discount Schedules <Badge variant="proposed" className="text-xs">P1</Badge></h3>
              <p className="text-gray-600 mb-4">
                Volume-based discount ladders with margin floors. Higher commits unlock deeper discounts, 
                but the system enforces a minimum margin (e.g., 35%).
              </p>
              <Card className="mb-4">
                <CardContent className="pt-4">
                  <p className="text-sm font-mono bg-gray-50 p-3 rounded">
                    Up to $50K: 0%<br/>
                    Over $50K up to $100K: 5%<br/>
                    Over $100K up to $250K: 10%<br/>
                    Over $250K up to $500K: 15%<br/>
                    Over $500K up to $1M: 20%<br/>
                    Over $1M: 25%<br/>
                    Floor: 35% margin<br/>
                    (Non-overlapping tiers: each commit amount maps to exactly one band)
                  </p>
                </CardContent>
              </Card>
            </div>

            <div id="cogs-margin" data-section="cogs-margin" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">COGS & Margin <Badge variant="proposed" className="text-xs">P1</Badge></h3>
              <p className="text-gray-600 mb-4">
                Each SKU has associated cost data (illustrative) showing COGS per unit, assumed 
                utilization, and gross margin percentage. This enables margin visibility in 
                quotes and analytics.
              </p>
              <Card className="mb-4">
                <CardContent className="pt-4">
                  <p className="text-sm font-mono bg-gray-50 p-3 rounded">
                    H100: List $0.10833/min, COGS $0.065/min, Utilization 78%, Margin 40%
                  </p>
                </CardContent>
              </Card>
              <p className="text-xs text-gray-500 mt-2">* COGS data is illustrative sample data for demonstration</p>
            </div>

            <div id="multi-currency" data-section="multi-currency" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Multi-Currency <Badge variant="proposed" className="text-xs">P1</Badge></h3>
              <p className="text-gray-600 mb-4">
                View prices in USD, EUR, or GBP using the currency selector. FX rates are applied 
                for display (illustrative rates: 1 USD = 0.92 EUR = 0.79 GBP).
              </p>
            </div>

            <Link href="/price-book" className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium">
              Try it <ExternalLink className="w-4 h-4" />
            </Link>
          </section>

          {/* Pricing & Margin Manager */}
          <section id="pricing-admin" data-section="pricing-admin" className="mb-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Settings className="w-6 h-6" />
              Pricing &amp; Margin Manager
              <Badge variant="proposed" className="text-xs">P1</Badge>
            </h2>
            <p className="text-gray-600 mb-6">
              The single source of truth for list prices, discount policy, and costs. Changes made
              here flow live into the Price Book, Quotes (list prices, floors, approval rules),
              Billing, Capacity, New Product Launch (GTM), Dashboard, and Products & Customer Insights — they all read from the
              same Zustand store.
            </p>

            <div id="manage-pricing" data-section="manage-pricing" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Manage Pricing</h3>
              <p className="text-gray-600 mb-4">
                Editable table of every SKU and meter, grouped by product family. Edit list price
                inline, filter by family, and apply bulk adjustments (e.g. +5% on Dedicated Inference).
                A change log records who changed what, when, and old → new values.
              </p>
              <h4 className="font-semibold text-gray-900 mb-2">How to use:</h4>
              <ol className="list-decimal list-inside text-gray-600 space-y-1 ml-4">
                <li>Filter by product family or search by SKU/name</li>
                <li>Click the edit icon to change a list price; Save writes to the shared price book</li>
                <li>Use Bulk Adjust to apply a percent change across the filtered family</li>
                <li>Review the Change Log for audit history</li>
              </ol>
            </div>

            <div id="discount-settings" data-section="discount-settings" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Discount Settings</h3>
              <p className="text-gray-600 mb-4">
                Approval thresholds by tier (Rep → Manager → Deal Desk → CFO), global/family/SKU
                discount floors (min price or min margin %), and commit-level discount schedules.
                The Quotes CPQ builder reads the Manager max discount and the global margin floor
                to decide when approval is required.
              </p>
              <Card className="mb-4">
                <CardContent className="pt-4">
                  <p className="text-sm font-mono bg-gray-50 p-3 rounded">
                    Rep: up to 10%<br/>
                    Manager: up to 20% (TCV ≥ $50k)<br/>
                    Deal Desk: up to 30% (TCV ≥ $100k, secondary approval)<br/>
                    CFO: up to 50% (TCV ≥ $500k)
                  </p>
                </CardContent>
              </Card>
            </div>

            <div id="cost-settings" data-section="cost-settings" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Costs</h3>
              <p className="text-gray-600 mb-4">
                Editable GPU cost/hour and utilization, token-serving cost per model, and overhead
                allocation by product family. Margins recalculate live from these inputs.
                All cost figures are illustrative.
              </p>
            </div>

            <div id="product-margin-docs" data-section="product-margin-docs" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Product Margin Analytics</h3>
              <p className="text-gray-600 mb-4">
                Per-SKU and family view of list vs realized revenue, COGS, gross margin $/%, volume,
                and average discount. A margin waterfall shows List → Discounts → Net → COGS → Gross Margin.
                SKUs under the margin floor are flagged.
              </p>
            </div>

            <div id="customer-margin-docs" data-section="customer-margin-docs" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Customer Margin Analytics</h3>
              <p className="text-gray-600 mb-4">
                Per-customer revenue, COGS, gross margin, effective discount, and commit utilization.
                Expand a row to drill into per-product margin and discount for that customer.
                Seeded with realistic sample customers and usage (illustrative).
              </p>
            </div>

            <div id="discount-analytics-docs" data-section="discount-analytics-docs" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Discount Analytics</h3>
              <p className="text-gray-600 mb-4">
                Product-level discount averages and distributions; customer-level effective discount
                vs deal size; out-of-policy deals; and leakage $ by rep and segment.
              </p>
            </div>

            <div id="margin-formulas" data-section="margin-formulas" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Formulas</h3>
              <p className="text-gray-600 mb-4">
                These match the code in <code className="text-sm bg-gray-100 px-1 rounded">src/lib/data.ts</code>:
              </p>
              <Card className="mb-4">
                <CardContent className="pt-4 space-y-3">
                  <div>
                    <p className="text-sm font-semibold text-gray-800">Effective Discount</p>
                    <p className="text-sm font-mono bg-gray-50 p-2 rounded">
                      (listRevenue − realizedRevenue) / listRevenue × 100
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">Gross Margin</p>
                    <p className="text-sm font-mono bg-gray-50 p-2 rounded">
                      margin$ = revenue − COGS<br/>
                      margin% = margin$ / revenue × 100
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">Discount Leakage</p>
                    <p className="text-sm font-mono bg-gray-50 p-2 rounded">
                      if actualDiscount ≤ policyMax → $0<br/>
                      else (actualDiscount − policyMax) / 100 × dealSize
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">Approval Tier</p>
                    <p className="text-sm font-mono bg-gray-50 p-2 rounded">
                      Find lowest tier where discount ≤ maxDiscount and TCV meets floor
                    </p>
                  </div>
                </CardContent>
              </Card>
              <p className="text-xs text-gray-500">* Costs and analytics are illustrative sample data for demonstration</p>
            </div>

            <Link href="/pricing-admin" className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium">
              Try it <ExternalLink className="w-4 h-4" />
            </Link>
          </section>

          {/* Quotes */}
          <section id="quotes" data-section="quotes" className="mb-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <FileText className="w-6 h-6" />
              Quotes (CPQ)
              <Badge variant="outline">P0</Badge>
            </h2>
            <p className="text-gray-600 mb-6">
              Build enterprise quotes with multiple line items, commits, reserved capacity, 
              and volume discounts. The CPQ system handles pricing, approval workflows, and 
              contract generation.
            </p>

            <div id="multi-line" data-section="multi-line" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Multi-Line Builder</h3>
              <p className="text-gray-600 mb-4">
                Search and add products from the entire price book. Each line item shows:
              </p>
              <ul className="list-disc list-inside text-gray-600 space-y-1 ml-4 mb-4">
                <li>Product name and SKU (grouped by product family)</li>
                <li>Quantity and unit (GPU-hours, M tokens, GPU/month, year)</li>
                <li>Term/months for commits and reserved capacity</li>
                <li>List price, per-line discount %, net price, line total</li>
                <li>Duplicate and remove actions</li>
              </ul>
              <h4 className="font-semibold text-gray-900 mb-2">Step-by-step:</h4>
              <ol className="list-decimal list-inside text-gray-600 space-y-1 ml-4">
                <li>Select a customer from the dropdown</li>
                <li>Search for products or use quick-add buttons</li>
                <li>Adjust quantity and per-line discount for each line</li>
                <li>Set contract term and overall discount</li>
                <li>Submit for approval or sign directly</li>
              </ol>
            </div>

            <div id="discounts" data-section="discounts" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Line & Overall Discounts</h3>
              <p className="text-gray-600 mb-4">
                Discounts apply in two layers:
              </p>
              <ol className="list-decimal list-inside text-gray-600 space-y-2 ml-4">
                <li><strong>Line-level discount:</strong> Applied to each line item individually</li>
                <li><strong>Overall discount:</strong> Applied after line discounts to the subtotal</li>
              </ol>
              <Card className="mt-4">
                <CardContent className="pt-4">
                  <p className="text-sm font-mono bg-gray-50 p-3 rounded">
                    Line 1: $1,000 list × (1 - 20% line) = $800<br/>
                    Line 2: $500 list × (1 - 10% line) = $450<br/>
                    Subtotal: $1,500 (list) → $1,250 (after line discounts)<br/>
                    Overall discount 5%: $1,250 × 0.95 = $1,187.50 TCV<br/>
                    Blended discount: (1,500 - 1,187.50) / 1,500 = 20.8%
                  </p>
                </CardContent>
              </Card>
            </div>

            <div id="approval" data-section="approval" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Approval Rules</h3>
              <p className="text-gray-600 mb-4">
                Quotes require Deal Desk approval when any threshold is exceeded:
              </p>
              <ul className="list-disc list-inside text-gray-600 space-y-1 ml-4">
                <li>Any line-level discount &gt; 20%</li>
                <li>Overall discount &gt; 20%</li>
                <li>Blended discount &gt; 20%</li>
                <li>Estimated margin &lt; 35%</li>
              </ul>
              <p className="text-gray-600 mt-4">
                All triggered reasons are shown in the Approval Required panel.
              </p>
            </div>

            <div id="forecast" data-section="forecast" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Usage Forecast <Badge variant="proposed" className="text-xs">P1</Badge></h3>
              <p className="text-gray-600">
                Month-by-month projected usage based on similar customer ramps. Helps size 
                commits appropriately (illustrative data).
              </p>
            </div>

            <div id="deal-guidance" data-section="deal-guidance" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Deal Guidance <Badge variant="proposed" className="text-xs">P2</Badge></h3>
              <p className="text-gray-600">
                AI-suggested discount range based on comparable won/lost deals, with 
                confidence score (illustrative data).
              </p>
            </div>

            <div id="renewals" data-section="renewals" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Renewals & Expansions <Badge variant="proposed" className="text-xs">P1</Badge></h3>
              <p className="text-gray-600">
                Track upcoming renewals, expansion opportunities (customers near commit limits), 
                and co-term amendments. Sample data for demonstration.
              </p>
            </div>

            <div id="signing" data-section="signing" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Signing to Contract</h3>
              <p className="text-gray-600 mb-4">
                When a quote is signed, the system:
              </p>
              <ol className="list-decimal list-inside text-gray-600 space-y-1 ml-4">
                <li>Creates a Contract with all line items, discounts, and reserved capacity</li>
                <li>Deposits the commit amount as prepaid credits</li>
                <li>Generates an ASC 606 revenue recognition schedule</li>
                <li>Associates the customer with the new contract</li>
              </ol>
            </div>

            <Link href="/quotes" className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium">
              Try it <ExternalLink className="w-4 h-4" />
            </Link>
          </section>

          {/* Billing */}
          <section id="billing" data-section="billing" className="mb-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Receipt className="w-6 h-6" />
              Usage & Billing
              <Badge variant="outline">P0</Badge>
            </h2>

            <div id="usage-sim" data-section="usage-sim" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Usage Simulation</h3>
              <p className="text-gray-600 mb-4">
                Generate sample usage events for the selected customer: GLM-5.3 tokens, H100 GPU 
                minutes, and batch inference (if enabled). Events are rated against the customer's 
                plan and contract discounts.
              </p>
            </div>

            <div id="credit-ledger" data-section="credit-ledger" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Credit Ledger</h3>
              <p className="text-gray-600 mb-4">
                Double-entry transaction history showing all credit movements: purchases, grants, 
                drawdowns, expirations, and credit notes. Each entry shows the running balance.
              </p>
            </div>

            <div id="plan-changes" data-section="plan-changes" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Plan Changes & Proration <Badge variant="proposed" className="text-xs">P1</Badge></h3>
              <p className="text-gray-600 mb-4">
                Change a customer's plan with automatic proration calculation. Upgrades credit 
                immediately; downgrades apply at cycle end.
              </p>
              <Card className="mb-4">
                <CardContent className="pt-4">
                  <p className="text-sm font-mono bg-gray-50 p-3 rounded">
                    Proration formula:<br/>
                    Credit = (old_plan_fee / total_days) × days_remaining<br/>
                    Charge = (new_plan_fee / total_days) × days_remaining<br/>
                    Net = Charge - Credit
                  </p>
                </CardContent>
              </Card>
            </div>

            <div id="invoices" data-section="invoices" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Invoices</h3>
              <p className="text-gray-600 mb-4">
                Generate invoices that rate usage, apply credits, and show line-item detail 
                including list price, all applicable discounts, and final amount.
              </p>
            </div>

            <div id="multi-entity" data-section="multi-entity" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Multi-Entity & Currency <Badge variant="proposed" className="text-xs">P1</Badge></h3>
              <p className="text-gray-600">
                Invoices show the billing entity (Baseten Inc., Baseten EU GmbH, Baseten UK Ltd) 
                and currency based on customer location.
              </p>
            </div>

            <div id="credit-notes" data-section="credit-notes" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Credit Notes & Disputes <Badge variant="proposed" className="text-xs">P1</Badge></h3>
              <p className="text-gray-600 mb-4">
                Submit credit note requests with a reason. Pending notes require approval; 
                approved notes add credits to the customer balance.
              </p>
            </div>

            <Link href="/billing" className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium">
              Try it <ExternalLink className="w-4 h-4" />
            </Link>
          </section>

          {/* Capacity */}
          <section id="capacity" data-section="capacity" className="mb-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Server className="w-6 h-6" />
              Capacity & Controls
              <Badge variant="proposed" className="text-xs">P1</Badge>
            </h2>

            <div id="reserved" data-section="reserved" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Reserved Capacity</h3>
              <p className="text-gray-600 mb-4">
                Enterprise customers can reserve dedicated GPU capacity at a discounted monthly 
                rate (typically 30% off on-demand). Shows utilization percentage and term details.
              </p>
            </div>

            <div id="burst" data-section="burst" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Burst Billing</h3>
              <p className="text-gray-600 mb-4">
                Usage above reserved capacity is "burst" and billed at on-demand rates. 
                The UI shows burst minutes and additional cost.
              </p>
              <Card className="mb-4">
                <CardContent className="pt-4">
                  <p className="text-sm font-mono bg-gray-50 p-3 rounded">
                    8× H100 reserved @ 77.5% utilization<br/>
                    Burst: 1,200 minutes × $0.10833/min = $130 additional
                  </p>
                </CardContent>
              </Card>
            </div>

            <div id="spend-controls" data-section="spend-controls" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Spend Controls</h3>
              <p className="text-gray-600 mb-4">
                Set budgets with 50/80/100% alerts and optional hard caps. Scope controls to 
                account, project, or team level. Visual progress bar shows current spend vs. limit.
              </p>
            </div>

            <div id="attribution" data-section="attribution" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Attribution & Chargeback</h3>
              <p className="text-gray-600 mb-4">
                Tag usage with project, environment, team, and API key dimensions. The chargeback 
                view breaks down spend by these tags for internal cost allocation.
              </p>
            </div>

            <Link href="/capacity" className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium">
              Try it <ExternalLink className="w-4 h-4" />
            </Link>
          </section>

          {/* New Product Launch (GTM) */}
          <section id="product-launch" data-section="product-launch" className="mb-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Rocket className="w-6 h-6" />
              New Product Launch (GTM)
              <Badge variant="outline">P0</Badge>
            </h2>
            <p className="text-gray-600 mb-4">
              A reusable launch workspace for monetizing any new product — not just batch inference.
              Switch among presets (Batch Inference, Fine-tuning Jobs, Dedicated Reserved Capacity)
              or create a blank launch from a template. Legacy URL <code className="text-sm bg-gray-100 px-1 rounded">/launch-batch</code> redirects here.
            </p>

            <div id="launch-stages" data-section="launch-stages" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Launch Stages</h3>
              <ol className="list-decimal list-inside text-gray-600 space-y-2 ml-4 mb-4">
                <li><strong>Product definition</strong> — value proposition, meter name/unit, product family, SKU prefix</li>
                <li><strong>Pricing model</strong> — usage / tiered / commit / seat / hybrid; list price, modifiers, COGS, live margin</li>
                <li><strong>Packaging</strong> — plan access (included / add-on / none), entitlements, maps to Price Book, Quotes, contracts, metering, billing</li>
                <li><strong>Rollout</strong> — alpha / beta / GA dates, eligibility, grandfathering</li>
                <li><strong>GTM</strong> — segments, positioning, sales enablement, pricing page, comms</li>
                <li><strong>Success metrics</strong> — adoption, attach rate, revenue, margin floor, cannibalization + readiness checklist</li>
              </ol>
            </div>

            <div id="launch-presets" data-section="launch-presets" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Presets & Publish</h3>
              <p className="text-gray-600 mb-4">
                <strong>Publish to Price Book</strong> writes SKUs into the live catalog (client-side store).
                The Batch Inference preset still enables batch Model API rates and plan entitlements;
                other presets add a launch-tagged SKU that appears in the Quotes product dropdown.
              </p>
              <Card className="mb-4">
                <CardContent className="pt-4">
                  <p className="text-sm font-mono bg-gray-50 p-3 rounded">
                    Live margin: Net = List × (1 − modifier%)<br/>
                    Margin % = (Net − COGS) ÷ Net × 100<br/>
                    Example (Batch GLM-5.3 input): List $1.40, 50% off → Net $0.70
                  </p>
                </CardContent>
              </Card>
            </div>
            <Link href="/product-launch" className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium">
              Try it <ExternalLink className="w-4 h-4" />
            </Link>
          </section>

          {/* Products & Customer Insights */}
          <section id="analytics" data-section="analytics" className="mb-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <TrendingUp className="w-6 h-6" />
              Products & Customer Insights
              <Badge variant="proposed" className="text-xs">P1</Badge>
            </h2>
            <p className="text-gray-600 mb-6">
              Formerly &quot;Analytics.&quot; Routes <code className="text-xs bg-gray-100 px-1 rounded">/analytics</code> and{' '}
              <code className="text-xs bg-gray-100 px-1 rounded">/insights</code> open the same page with a
              Product Insights / Customer Insights switcher.
            </p>

            <div id="product-insights-docs" data-section="product-insights-docs" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Product Insights</h3>
              <p className="text-gray-600">
                SKU and GPU margin, utilization cost model, discount leakage, pricing and packaging
                experiments, WTP research, and the price simulator.
              </p>
            </div>

            <div id="customer-insights-docs" data-section="customer-insights-docs" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Customer Insights</h3>
              <p className="text-gray-600">
                Sales opportunities (cross-sell adoption matrix + share-of-wallet volume growth),
                high revenue growth customers (≥25% QoQ with a revenue floor), cohorts (NRR heatmap,
                spend/use-case, lifecycle), customer margin, reserved utilization, and the
                self-serve → commit breakeven calculator. Share of wallet = spend with us ÷
                estimated total inference spend. The dashboard Sales Opportunities highlight and
                Moneti answers use the same deterministic data (
                <code className="text-xs bg-gray-100 px-1 rounded">src/lib/insights.ts</code>).
              </p>
            </div>

            <div id="margin-analytics" data-section="margin-analytics" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Margin Analytics</h3>
              <p className="text-gray-600">
                Revenue, COGS, and gross margin by SKU, customer, and GPU type. 
                Identify high-margin and low-margin products (illustrative data).
              </p>
            </div>

            <div id="utilization" data-section="utilization" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">GPU Utilization</h3>
              <p className="text-gray-600">
                Track reserved capacity utilization across GPU types. 
                Optimize fleet allocation based on actual usage (illustrative data).
              </p>
            </div>

            <div id="discount-leakage" data-section="discount-leakage" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Discount Leakage</h3>
              <p className="text-gray-600">
                Compare realized vs. list price by sales rep, segment, and SKU. 
                Surface reps or products with excessive discounting (illustrative data).
              </p>
            </div>

            <div id="experiments" data-section="experiments" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Pricing Experiments</h3>
              <p className="text-gray-600">
                A/B tests on pricing and packaging. Shows control vs. treatment, 
                sample sizes, and lift metrics (illustrative data).
              </p>
            </div>

            <div id="simulator" data-section="simulator" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Price Simulator <Badge variant="proposed" className="text-xs">P2</Badge></h3>
              <p className="text-gray-600">
                Re-rate historical usage under a draft price book. See revenue delta 
                and customer-level impact before publishing changes (illustrative data).
              </p>
            </div>

            <div id="wtp" data-section="wtp" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">WTP Research <Badge variant="proposed" className="text-xs">P2</Badge></h3>
              <p className="text-gray-600">
                Willingness-to-pay survey results using Van Westendorp and Gabor-Granger methods. 
                Shows optimal price points by segment (illustrative data).
              </p>
            </div>

            <Link href="/analytics" className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium">
              Try it <ExternalLink className="w-4 h-4" />
            </Link>
          </section>

          {/* Integrations */}
          <section id="integrations" data-section="integrations" className="mb-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Link2 className="w-6 h-6" />
              Integrations
              <Badge variant="proposed" className="text-xs">P1</Badge>
            </h2>
            <p className="text-gray-600 mb-6">
              <strong>Note:</strong> All integrations are simulated with sample data for demonstration. 
              Real implementation would connect to actual CRM, ERP, and marketplace APIs.
            </p>

            <div id="salesforce" data-section="salesforce" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Salesforce (Simulated)</h3>
              <p className="text-gray-600">
                Bi-directional sync of opportunities, quotes, and contracts. Shows sample 
                opportunities with stage, amount, and last sync timestamp.
              </p>
            </div>

            <div id="netsuite" data-section="netsuite" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">NetSuite Rev Rec (Simulated)</h3>
              <p className="text-gray-600">
                ASC 606 revenue recognition schedules. When contracts are signed, generates 
                sample journal entries for deferred revenue and recognition periods.
              </p>
            </div>

            <div id="marketplace" data-section="marketplace" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Cloud Marketplaces (Simulated) <Badge variant="proposed" className="text-xs">P2</Badge></h3>
              <p className="text-gray-600">
                AWS, GCP, and Azure marketplace private offers. Shows usage reporting 
                against cloud commits and remaining balances.
              </p>
            </div>

            <div id="partners" data-section="partners" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Partner Programs (Simulated) <Badge variant="proposed" className="text-xs">P2</Badge></h3>
              <p className="text-gray-600">
                Startup and accelerator programs with credit grants, eligibility rules, 
                and graduation criteria.
              </p>
            </div>

            <Link href="/integrations" className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium">
              Try it <ExternalLink className="w-4 h-4" />
            </Link>
          </section>

          {/* Pricing Math Reference */}
          <section id="pricing-math" data-section="pricing-math" className="mb-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Calculator className="w-6 h-6" />
              Pricing Math Reference
            </h2>
            <p className="text-gray-600 mb-6">
              All formulas below match the actual code implementation.
            </p>

            <div id="stacking" data-section="stacking" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                <HeaderWithTip label="Modifier Stacking Order" tipKey="doc_stacking_order" />
              </h3>
              <p className="text-gray-600 mb-4">
                Price modifiers apply in this sequence, each on the result of the previous:
              </p>
              <Card className="mb-4">
                <CardContent className="pt-4">
                  <p className="text-sm font-mono bg-gray-50 p-3 rounded">
                    1. List Price<br/>
                    2. × (1 - plan_discount%)<br/>
                    3. × (1 - promo_discount%)<br/>
                    4. × (1 - bundle_discount%)<br/>
                    5. × (1 + addon_modifier%)  // can be negative for discounts<br/>
                    6. × (1 - contract/commit_discount%)<br/>
                    7. × (1 - batch_discount%)<br/><br/>
                    Stacking order: List → Plan → Promo → Bundle → Add-on → Contract/Commit → Batch<br/><br/>
                    Example: $100 list, 10% plan, 5% promo, 10% bundle, 25% addon markup, 20% contract, 50% batch<br/>
                    = 100 × 0.90 × 0.95 × 0.90 × 1.25 × 0.80 × 0.50 = $38.48
                  </p>
                </CardContent>
              </Card>
            </div>

            <div id="tier-formulas" data-section="tier-formulas" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                <HeaderWithTip label="Tier Formulas" tipKey="doc_tier_formulas" />
              </h3>
              <Card className="mb-4">
                <CardContent className="pt-4">
                  <p className="text-sm font-mono bg-gray-50 p-3 rounded">
                    <strong>Graduated:</strong><br/>
                    Total = Σ (units_in_tier × tier_rate)<br/><br/>
                    <strong>Volume:</strong><br/>
                    Find tier where min ≤ quantity &lt; max<br/>
                    Total = quantity × tier_rate
                  </p>
                </CardContent>
              </Card>
            </div>

            <div id="proration-calc" data-section="proration-calc" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                <HeaderWithTip label="Proration" tipKey="doc_proration" />
              </h3>
              <Card className="mb-4">
                <CardContent className="pt-4">
                  <p className="text-sm font-mono bg-gray-50 p-3 rounded">
                    daily_old = old_plan_fee / total_days_in_period<br/>
                    daily_new = new_plan_fee / total_days_in_period<br/><br/>
                    credit = daily_old × days_remaining<br/>
                    charge = daily_new × days_remaining<br/>
                    net = charge - credit
                  </p>
                </CardContent>
              </Card>
            </div>

            <div id="reserved-burst" data-section="reserved-burst" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                <HeaderWithTip label="Reserved + Burst" tipKey="doc_reserved_burst" />
              </h3>
              <Card className="mb-4">
                <CardContent className="pt-4">
                  <p className="text-sm font-mono bg-gray-50 p-3 rounded">
                    reserved_minutes_available = gpu_count × 30 × 24 × 60<br/>
                    reserved_cost = gpu_count × monthly_reserved_rate<br/>
                    burst_cost = burst_minutes × on_demand_rate<br/>
                    total_cost = reserved_cost + burst_cost<br/>
                    utilization% = min(100, (used_minutes / reserved_minutes_available) × 100)
                  </p>
                </CardContent>
              </Card>
            </div>

            <div id="discount-floors" data-section="discount-floors" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                <HeaderWithTip label="Discount Floors" tipKey="discount_floors" />
              </h3>
              <Card className="mb-4">
                <CardContent className="pt-4">
                  <p className="text-sm font-mono bg-gray-50 p-3 rounded">
                    target_price = list_price × (1 - requested_discount%)<br/>
                    min_price = cogs / (1 - margin_floor%)  // e.g., 35%<br/><br/>
                    final_price = max(target_price, min_price)<br/>
                    actual_discount% = (list_price - final_price) / list_price × 100
                  </p>
                </CardContent>
              </Card>
            </div>

            <div id="fx" data-section="fx" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                <HeaderWithTip label="Currency Conversion" tipKey="doc_fx" />
              </h3>
              <Card className="mb-4">
                <CardContent className="pt-4">
                  <p className="text-sm font-mono bg-gray-50 p-3 rounded">
                    FX_RATES = {'{'} USD: 1.0, EUR: 0.92, GBP: 0.79 {'}'}<br/><br/>
                    convert(amount, from, to):<br/>
                    &nbsp;&nbsp;amount_in_usd = amount / FX_RATES[from]<br/>
                    &nbsp;&nbsp;return amount_in_usd × FX_RATES[to]
                  </p>
                </CardContent>
              </Card>
            </div>

            <div id="breakage" data-section="breakage" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                <HeaderWithTip label="Credit Breakage" tipKey="doc_breakage" />
              </h3>
              <Card className="mb-4">
                <CardContent className="pt-4">
                  <p className="text-sm font-mono bg-gray-50 p-3 rounded">
                    for each credit in credits:<br/>
                    &nbsp;&nbsp;if credit.expires_at &lt; as_of_date:<br/>
                    &nbsp;&nbsp;&nbsp;&nbsp;expired += credit.amount<br/>
                    &nbsp;&nbsp;else:<br/>
                    &nbsp;&nbsp;&nbsp;&nbsp;remaining += credit.amount<br/><br/>
                    breakage = expired  // recognized as revenue
                  </p>
                </CardContent>
              </Card>
            </div>

            <div id="approval-logic" data-section="approval-logic" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                <HeaderWithTip label="Approval Logic" tipKey="doc_approval_logic" />
              </h3>
              <Card className="mb-4">
                <CardContent className="pt-4">
                  <p className="text-sm font-mono bg-gray-50 p-3 rounded">
                    approval_required = false<br/>
                    reasons = []<br/><br/>
                    // Check blended discount<br/>
                    blended = total_discount / subtotal × 100<br/>
                    if blended &gt; threshold: reasons.push("Blended exceeds")<br/><br/>
                    // Check each line<br/>
                    for line in lines:<br/>
                    &nbsp;&nbsp;if line.discount% &gt; threshold:<br/>
                    &nbsp;&nbsp;&nbsp;&nbsp;reasons.push(f"Line {'{'}{'{'}i{'}'}{'}'} exceeds")<br/><br/>
                    // Check overall discount<br/>
                    if overall_discount &gt; threshold:<br/>
                    &nbsp;&nbsp;reasons.push("Overall exceeds")<br/><br/>
                    // Check margin floor<br/>
                    if margin% &lt; 35:<br/>
                    &nbsp;&nbsp;reasons.push("Below margin floor")<br/><br/>
                    approval_required = len(reasons) &gt; 0
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* FAQ */}
          <section id="faq" data-section="faq" className="mb-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <HelpCircle className="w-6 h-6" />
              FAQ
            </h2>

            <div className="space-y-6">
              {[
                {
                  q: 'Are the GPU and Model API prices real?',
                  a: 'Yes. GPU and Model API rates are from baseten.co/pricing (December 2026). They are marked with a "Baseten Prices" badge in the Price Book.',
                },
                {
                  q: 'Are the plans (Pay-as-you-go, Pro, Enterprise) real?',
                  a: 'No. Plans and packaging are proposed/illustrative, marked with "Proposed" badges. They demonstrate how a tiered pricing model could work.',
                },
                {
                  q: 'Is the COGS and margin data real?',
                  a: 'No. All COGS, margin, utilization, survey, and experiment data is illustrative sample data for demonstration purposes.',
                },
                {
                  q: 'Are the integrations functional?',
                  a: 'No. Salesforce, NetSuite, cloud marketplace, and partner program integrations are simulated with mock data. Real implementation would connect to actual APIs.',
                },
                {
                  q: 'How do I reset the demo?',
                  a: 'Click the Reset button (↻) in the demo bar at the bottom of the screen to restore all data to its initial state.',
                },
                {
                  q: 'Can I use this code?',
                  a: 'This is an independent concept demo. Contact the author for licensing inquiries.',
                },
              ].map(({ q, a }) => (
                <div key={q} className="border-b pb-4">
                  <p className="font-semibold text-gray-900 mb-2">{q}</p>
                  <p className="text-gray-600">{a}</p>
                </div>
              ))}
            </div>

            <Card className="mt-8 bg-gray-50">
              <CardContent className="pt-6">
                <p className="text-sm text-gray-600">
                  <strong>Disclaimer:</strong> This is an independent concept demo by Sham, using 
                  publicly listed Baseten prices with illustrative sample data. It is not affiliated 
                  with, endorsed by, or connected to Baseten Inc. in any way. Plans, packaging, COGS, 
                  margin data, and integrations are illustrative only.
                </p>
              </CardContent>
            </Card>
          </section>

          <section id="onboarding" data-section="onboarding" className="mb-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <UserPlus className="w-6 h-6" />
              Client Onboarding
              <Badge variant="proposed" className="text-xs">P0</Badge>
            </h2>
            <p className="text-gray-600 mb-6">
              Low-friction setup for an inference provider adopting the platform. The north-star
              metric is <HeaderWithTip label="time to first invoice" tipKey="time_to_first_invoice" />.
              Patterns follow usage-billing migrations (sandbox → parallel/shadow run → cutover) used
              by Stripe Billing + Metronome, Orb, and m3ter-style pricing platforms, plus progressive
              CPQ enablement.
            </p>

            <div id="onboarding-practices" data-section="onboarding-practices" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Best practices</h3>
              <ul className="list-disc list-inside text-gray-600 space-y-2 ml-2">
                <li>
                  <strong>Progressive setup</strong> — catalog and meters before customers; customers
                  before sales invites; metering validation before cutover.
                </li>
                <li>
                  <strong>Templates first</strong> — inference starter catalogs (dedicated GPU, Model
                  APIs, hybrid + commit) beat blank rate cards; CSV import with mapping when migrating
                  an existing price list.
                </li>
                <li>
                  <strong>Import with validation</strong> — show mapping and row-level errors inline;
                  dedupe accounts on id/email before writing contracts.
                </li>
                <li>
                  <strong>Shadow / parallel billing</strong> — compare legacy vs platform invoices on
                  the same period; recommend &lt;1% variance before production cutover (Stripe ↔
                  Metronome parallel-run guidance).
                </li>
                <li>
                  <strong>Idempotent metering</strong> — require <code className="text-sm bg-gray-100 px-1 rounded">transaction_id</code> so
                  retries never double-bill.
                </li>
              </ul>
            </div>

            <div id="onboarding-tracks" data-section="onboarding-tracks" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Five tracks</h3>
              <ol className="list-decimal list-inside text-gray-600 space-y-2 ml-2">
                <li>Pricing setup — templates or CSV → mapping → preview</li>
                <li>Existing customers — import, contracts, shadow billing, cutover</li>
                <li>Sales team — invites, approval limits, playbook, sandbox quote</li>
                <li>New customers — hosted pricing page → signup → first invoice</li>
                <li>Metering — sources, schema map, test validator, live stream</li>
              </ol>
            </div>

            <div id="onboarding-shadow" data-section="onboarding-shadow" className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Shadow billing &amp; cutover</h3>
              <p className="text-gray-600 mb-4">
                Run the platform in parallel against production usage. Automate checks for invoice
                totals, line quantities, credit application, and event aggregation parity. Only
                cancel legacy subscriptions end-of-period after parity holds.
              </p>
              <Link href="/onboarding" className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium">
                Open Onboarding <ExternalLink className="w-4 h-4" />
              </Link>
            </div>
          </section>

          <section id="coming-up-value-chain" data-section="coming-up-value-chain" className="mb-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Sparkles className="w-6 h-6" />
              Coming up next: across the AI value chain
            </h2>
            <p className="text-gray-600 mb-6">
              This demo is centered on inference platforms today. Next we&apos;ll explore how
              monetization changes at other layers of the AI stack (roadmap only — no live catalogs yet).
            </p>
            <ul className="space-y-4 text-gray-700">
              <li>
                <strong className="text-gray-900">AI applications</strong> (e.g. Sintra AI employees,
                Quivly, voice AI calling) — seat/plan subscriptions plus usage credits, per-minute
                voice, outcome/task pricing, with COGS passed through from underlying LLM/TTS/STT.
              </li>
              <li>
                <strong className="text-gray-900">Personal agents</strong> — consumer subscriptions with
                credit allowances, overage packs, and agent-action or task metering for free-to-paid
                conversion.
              </li>
              <li>
                <strong className="text-gray-900">Physical AI</strong> — robotics/autonomy: hardware plus
                software subscription, robot-as-a-service per unit per month, per-task or per-hour
                usage, fleet tiers, uptime SLAs, and maintenance add-ons.
              </li>
            </ul>
          </section>

          {/* Footer */}
          <div className="mt-16 pt-8 border-t text-center text-sm text-gray-500">
            <p>Documentation last updated December 2026</p>
            <p className="mt-2">
              <Link href="/dashboard" className="text-indigo-600 hover:text-indigo-700">
                Return to Dashboard
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

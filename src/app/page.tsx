'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import type { PrdSlug } from '@/lib/prds';
import { ValueChainDiagram } from '@/components/landing/value-chain-diagram';
import {
  trackDemoOpened,
  trackPrdOpened,
  trackValueChainOpened,
} from '@/lib/analytics/events';
import { demoOpenedPayload, prdOpenedPayload } from '@/lib/analytics/landing-tracking';
import '@fontsource/roboto-mono/400.css';
import './landing.css';

type DemoLink = {
  label: string;
  company: string;
  href: string;
};

type Tool = {
  id: string;
  title: string;
  status: 'live' | 'under_construction';
  /** When set, PRD is a live orange link; when omitted, PRD is a dim Under Construction pill. */
  prdSlug?: PrdSlug;
  /** Company label for prd_opened analytics */
  prdCompany?: string;
  demos: readonly DemoLink[];
};

const TOOLS: readonly Tool[] = [
  {
    id: 'hyperscalers',
    title: 'Monetization for Hyperscalers',
    status: 'live',
    prdSlug: 'hyperscalers',
    prdCompany: 'Nebius',
    demos: [{ label: 'Nebius Demo', company: 'Nebius', href: '/nebius/dashboard' }],
  },
  {
    id: 'inference',
    title: 'Monetization for Inference Platforms',
    status: 'live',
    prdSlug: 'inference',
    prdCompany: 'Baseten',
    demos: [{ label: 'Baseten Demo', company: 'Baseten', href: '/dashboard' }],
  },
  {
    id: 'frontier',
    title: 'Monetization for Frontier Models',
    status: 'live',
    prdSlug: 'frontier-models',
    prdCompany: 'SpaceXAI + GrokBot',
    demos: [
      {
        label: 'SpaceXAI + GrokBot Demo',
        company: 'SpaceXAI + GrokBot',
        href: '/frontier/dashboard',
      },
    ],
  },
  {
    id: 'applications',
    title: 'Monetization for AI Applications',
    status: 'live',
    prdSlug: 'ai-applications',
    prdCompany: 'Perplexity & Cognition',
    demos: [
      { label: 'Perplexity Demo', company: 'Perplexity', href: '/perplexity/dashboard' },
      { label: 'Cognition Demo', company: 'Cognition', href: '/cognition/dashboard' },
    ],
  },
  {
    id: 'agents',
    title: 'Monetization for Personal Assistants (B2B and B2C)',
    status: 'under_construction',
    prdSlug: 'personal-assistants',
    prdCompany: 'Instinct & Muse',
    demos: [],
  },
  {
    id: 'physical-ai',
    title: 'Monetization for Physical AI',
    status: 'under_construction',
    demos: [],
  },
  {
    id: 'hybrid-transition',
    title: 'Monetization for Incumbent SaaS → Hybrid Pricing',
    status: 'live',
    prdSlug: 'hybrid-transition',
    prdCompany: 'Atlassian · ServiceNow · Asana',
    demos: [
      {
        label: 'Atlassian Demo',
        company: 'Atlassian',
        href: '/hybrid-transition/dashboard?company=atlassian',
      },
      {
        label: 'ServiceNow Demo',
        company: 'ServiceNow',
        href: '/hybrid-transition/dashboard?company=servicenow',
      },
      {
        label: 'Asana Demo',
        company: 'Asana',
        href: '/hybrid-transition/dashboard?company=asana',
      },
    ],
  },
];

const NAV_LINKS = [
  { label: 'Value Chain', href: '/value-chain' },
  { label: 'Nebius', href: '/nebius/dashboard' },
  { label: 'Inference Platforms', href: '/dashboard' },
  { label: 'Frontier Models', href: '/frontier/dashboard' },
  { label: 'Perplexity', href: '/perplexity/dashboard' },
  { label: 'Cognition', href: '/cognition/dashboard' },
  { label: 'Hybrid Transition', href: '/hybrid-transition/dashboard' },
  { label: 'PRDs', href: '/prds/inference' },
  { label: 'Docs', href: '/docs' },
] as const;

function ActionPill({
  href,
  children,
  onNavigate,
}: {
  href: string;
  children: ReactNode;
  onNavigate?: () => void;
}) {
  return (
    <Link href={href} className="sx-pill" onClick={onNavigate}>
      {children}
      <span aria-hidden>↗</span>
    </Link>
  );
}

function DimPill({ children }: { children: ReactNode }) {
  return (
    <span className="sx-pill sx-pill-dim" aria-disabled="true">
      {children}
    </span>
  );
}

export default function Home() {
  return (
    <div className="landing-sx flex min-h-[100dvh] flex-col">
      <header className="sx-nav">
        <Link href="/" className="sx-wordmark">
          Ragi&apos;s Garage
        </Link>
        <nav className="sx-nav-links" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={
                link.href === '/value-chain'
                  ? () => trackValueChainOpened({ href: '/value-chain' })
                  : undefined
              }
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <Link href="/dashboard" className="sx-nav-box">
          Open Live Demo
          <span aria-hidden>▾</span>
        </Link>
      </header>

      <main className="sx-main flex-1" role="region" aria-label="Ragi's Garage">
        <p className="sx-eyebrow">ragis-garage.dev</p>

        <h1 className="sx-title">Welcome to Ragi&apos;s Garage</h1>

        <p className="sx-lead">Price it. Sell it. Meter it. Grow it.</p>

        <p className="sx-sub">
          The monetization and growth engine for AI builders, from GPU to app.
        </p>

        <section className="sx-section" aria-labelledby="sx-chain-heading">
          <div className="sx-section-bar" role="presentation">
            <span id="sx-chain-heading" className="sx-section-title sx-section-title-long">
              How companies monetize across AI value chain
            </span>
          </div>
          <p className="sx-section-sub">
            What each layer sells, the unit it charges for, and the average public list price per
            unit.
          </p>
          <ValueChainDiagram />
        </section>

        <div className="sx-section-break" aria-hidden />

        <section className="sx-section sx-section-tools" aria-labelledby="sx-tools-heading">
          <div className="sx-section-bar" role="presentation">
            <span id="sx-tools-heading" className="sx-section-title sx-section-title-long">
              Deep dive into the Pricing, Monetization and GTM Tool
            </span>
            <span className="sx-section-meta">{TOOLS.length} modules</span>
          </div>
          <p className="sx-section-sub">
            A PRD and a working demo for each layer of the value chain.
          </p>

          <ol className="sx-list" aria-label="Pricing, monetization and GTM tools">
            {TOOLS.map((tool) => {
              const isLive = tool.status === 'live';
              return (
                <li
                  key={tool.id}
                  data-row={tool.id}
                  className={`sx-row${isLive ? '' : ' sx-row-disabled'}`}
                >
                  <div className="sx-row-main">
                    <span className="sx-row-title">{tool.title}</span>
                    <span className="sx-row-actions">
                      {tool.prdSlug ? (
                        <ActionPill
                          href={`/prds/${tool.prdSlug}`}
                          onNavigate={() =>
                            trackPrdOpened(
                              prdOpenedPayload({
                                id: tool.id,
                                title: tool.title,
                                prdSlug: tool.prdSlug!,
                                prdCompany: tool.prdCompany,
                              })
                            )
                          }
                        >
                          PRD
                        </ActionPill>
                      ) : (
                        <DimPill>Under Construction</DimPill>
                      )}
                      {isLive
                        ? tool.demos.map((demo) => (
                            <ActionPill
                              key={demo.href}
                              href={demo.href}
                              onNavigate={() =>
                                trackDemoOpened(demoOpenedPayload(tool.id, demo))
                              }
                            >
                              {demo.label}
                            </ActionPill>
                          ))
                        : (
                            <DimPill>Under Construction</DimPill>
                          )}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <p className="sx-hint">Select a demo or PRD to continue</p>
      </main>

      <footer className="sx-footer">
        <nav className="sx-footer-links" aria-label="Footer">
          <Link
            href="/value-chain"
            onClick={() => trackValueChainOpened({ href: '/value-chain' })}
          >
            Value Chain
          </Link>
          <Link href="/nebius/dashboard">Nebius</Link>
          <Link href="/dashboard">Dashboard</Link>
          <Link href="/frontier/dashboard">Frontier</Link>
          <Link href="/perplexity/dashboard">Perplexity</Link>
          <Link href="/cognition/dashboard">Cognition</Link>
          <Link href="/hybrid-transition/dashboard">Hybrid Transition</Link>
          <Link href="/docs">Docs</Link>
          <Link href="/prds/inference">PRDs</Link>
        </nav>
        <p className="sx-copy">© 2026 Ragi&apos;s Garage</p>
      </footer>
    </div>
  );
}

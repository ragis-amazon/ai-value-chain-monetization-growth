'use client';

import Link from 'next/link';
import { PRDS, type PrdSlug } from '@/lib/prds';
import { ValueChainDiagram } from '@/components/landing/value-chain-diagram';
import '@fontsource/roboto-mono/400.css';
import './landing.css';

type ToolChild = {
  title: string;
  href: string;
};

type Tool = {
  id: string;
  title: string;
  status: 'live' | 'under_construction';
  prdSlug: PrdSlug;
  href?: string;
  children?: readonly ToolChild[];
};

const TOOLS: readonly Tool[] = [
  {
    id: 'hyperscalers',
    title: 'Monetization for Hyperscalers',
    status: 'live',
    prdSlug: 'hyperscalers',
    children: [{ title: 'Nebius', href: '/nebius/dashboard' }],
  },
  {
    id: 'inference',
    title: 'Monetization for Inference Platforms',
    status: 'live',
    href: '/dashboard',
    prdSlug: 'inference',
  },
  {
    id: 'frontier',
    title: 'Monetization for Frontier Models',
    status: 'live',
    href: '/frontier/dashboard',
    prdSlug: 'frontier-models',
  },
  {
    id: 'applications',
    title: 'Monetization for AI Applications',
    status: 'live',
    prdSlug: 'ai-applications',
    children: [
      { title: 'Perplexity', href: '/perplexity/dashboard' },
      { title: 'Cognition', href: '/cognition/dashboard' },
    ],
  },
  {
    id: 'agents',
    title: 'Monetization for Personal Assistants (B2B and B2C)',
    status: 'under_construction',
    prdSlug: 'personal-assistants',
  },
];

const NAV_LINKS = [
  { label: 'Nebius', href: '/nebius/dashboard' },
  { label: 'Inference Platforms', href: '/dashboard' },
  { label: 'Frontier Models', href: '/frontier/dashboard' },
  { label: 'Perplexity', href: '/perplexity/dashboard' },
  { label: 'Cognition', href: '/cognition/dashboard' },
  { label: 'PRDs', href: '/prds/inference' },
  { label: 'Docs', href: '/docs' },
] as const;

function PrdSubLink({ slug }: { slug: PrdSlug }) {
  const prd = PRDS.find((p) => p.slug === slug)!;
  return (
    <Link href={`/prds/${slug}`} className="sx-prd">
      PRD · {prd.landingLabel}
    </Link>
  );
}

function StatusLabel({ live }: { live: boolean }) {
  return (
    <span className={`sx-status ${live ? 'sx-status-live' : 'sx-status-wip'}`}>
      {live ? 'LIVE' : 'UNDER CONSTRUCTION'}
    </span>
  );
}

function ArrowIcon() {
  return (
    <span className="sx-arrow" aria-hidden>
      ↗
    </span>
  );
}

export default function Home() {
  return (
    <div className="landing-sx flex min-h-full flex-col md:h-[100dvh] md:max-h-[100dvh] md:overflow-hidden">
      <header className="sx-nav">
        <Link href="/" className="sx-wordmark">
          Ragi&apos;s Garage
        </Link>
        <nav className="sx-nav-links" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href}>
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

        <p className="sx-sub">
          Building the world&apos;s best monetization systems for builders across the AI Value
          Chain.
        </p>

        <p className="sx-lead">
          One product. GTM → billing: pricing, packaging, quoting, and insights — straight through
          to metering and invoicing.
        </p>

        <div className="sx-section-bar" role="presentation">
          <span>AI Value Chain</span>
          <span>{TOOLS.length} modules</span>
        </div>

        <ValueChainDiagram />

        <ol className="sx-list" aria-label="Monetization tools across the AI Value Chain">
          {TOOLS.map((tool) => {
            const isLive = tool.status === 'live';
            const hasChildren = Boolean(tool.children && tool.children.length > 0);

            if (hasChildren && isLive) {
              return (
                <li key={tool.id} className="sx-row sx-row-group">
                  <div className="sx-row-main sx-row-group-head">
                    <span className="sx-row-title">{tool.title}</span>
                  </div>
                  <ul className="sx-sublist" aria-label={`${tool.title} demos`}>
                    {tool.children!.map((child) => (
                      <li key={child.href} className="sx-subrow">
                        <Link href={child.href} className="sx-row-main">
                          <span className="sx-row-title">{child.title}</span>
                          <span className="sx-row-meta">
                            <StatusLabel live />
                            <ArrowIcon />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <PrdSubLink slug={tool.prdSlug} />
                </li>
              );
            }

            if (isLive && tool.href) {
              return (
                <li key={tool.id} className="sx-row">
                  <Link href={tool.href} className="sx-row-main">
                    <span className="sx-row-title">{tool.title}</span>
                    <span className="sx-row-meta">
                      <StatusLabel live />
                      <ArrowIcon />
                    </span>
                  </Link>
                  <PrdSubLink slug={tool.prdSlug} />
                </li>
              );
            }

            return (
              <li key={tool.id} className="sx-row sx-row-disabled">
                <div className="sx-row-main" aria-disabled="true">
                  <span className="sx-row-title">{tool.title}</span>
                  <span className="sx-row-meta">
                    <StatusLabel live={false} />
                    <ArrowIcon />
                  </span>
                </div>
                <PrdSubLink slug={tool.prdSlug} />
              </li>
            );
          })}
        </ol>

        <p className="sx-hint">Select a LIVE module to continue</p>
      </main>

      <footer className="sx-footer">
        <nav className="sx-footer-links" aria-label="Footer">
          <Link href="/nebius/dashboard">Nebius</Link>
          <Link href="/dashboard">Dashboard</Link>
          <Link href="/frontier/dashboard">Frontier</Link>
          <Link href="/perplexity/dashboard">Perplexity</Link>
          <Link href="/cognition/dashboard">Cognition</Link>
          <Link href="/docs">Docs</Link>
          <Link href="/prds/inference">PRDs</Link>
        </nav>
        <p className="sx-copy">© 2026 Ragi&apos;s Garage</p>
      </footer>
    </div>
  );
}

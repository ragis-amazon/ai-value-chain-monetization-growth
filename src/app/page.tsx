'use client';

import Link from 'next/link';
import { PRDS, type PrdSlug } from '@/lib/prds';
import '@fontsource/roboto-mono/400.css';
import './landing.css';

const TOOLS = [
  {
    id: 'hyperscalers',
    title: 'Monetization for Hyperscalers',
    status: 'under_construction' as const,
    prdSlug: 'hyperscalers' as PrdSlug,
  },
  {
    id: 'inference',
    title: 'Monetization for Inference Platforms',
    status: 'live' as const,
    href: '/dashboard',
    prdSlug: 'inference' as PrdSlug,
  },
  {
    id: 'frontier',
    title: 'Monetization for Frontier Models',
    status: 'live' as const,
    href: '/frontier/dashboard',
    prdSlug: 'frontier-models' as PrdSlug,
  },
  {
    id: 'applications',
    title: 'Monetization for AI Applications',
    status: 'live' as const,
    href: '/ai-apps/dashboard',
    prdSlug: 'ai-applications' as PrdSlug,
  },
  {
    id: 'agents',
    title: 'Monetization for Personal Assistants (B2B and B2C)',
    status: 'under_construction' as const,
    prdSlug: 'personal-assistants' as PrdSlug,
  },
] as const;

const NAV_LINKS = [
  { label: 'Inference Platforms', href: '/dashboard' },
  { label: 'Frontier Models', href: '/frontier/dashboard' },
  { label: 'AI Applications', href: '/ai-apps/dashboard' },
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
    <div className="landing-sx flex min-h-full flex-col">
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

        <ol className="sx-list" aria-label="Monetization tools across the AI Value Chain">
          {TOOLS.map((tool) => {
            const isLive = tool.status === 'live';

            if (isLive && 'href' in tool && tool.href) {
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
          <Link href="/dashboard">Dashboard</Link>
          <Link href="/frontier/dashboard">Frontier</Link>
          <Link href="/docs">Docs</Link>
          <Link href="/prds/inference">PRDs</Link>
        </nav>
        <p className="sx-copy">© 2026 Ragi&apos;s Garage</p>
      </footer>
    </div>
  );
}

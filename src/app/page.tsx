'use client';

import Link from 'next/link';
import { MatrixRain } from '@/components/matrix-rain';
import './landing-matrix.css';

const TOOLS = [
  {
    id: 'hyperscalers',
    title: 'Monetization for Hyperscalers',
    status: 'under_construction' as const,
  },
  {
    id: 'inference',
    title: 'Monetization for Inference Platforms',
    status: 'live' as const,
    href: '/dashboard',
  },
  {
    id: 'frontier',
    title: 'Monetization for Frontier Models',
    status: 'under_construction' as const,
  },
  {
    id: 'applications',
    title: 'Monetization for AI Applications',
    status: 'under_construction' as const,
  },
  {
    id: 'agents',
    title: 'Monetization for Personal Assistants (B2B and B2C)',
    status: 'under_construction' as const,
  },
] as const;

export default function Home() {
  return (
    <div className="matrix-landing relative min-h-full overflow-x-hidden bg-[#030806] text-[#00ff41]">
      <MatrixRain />

      <div
        className="scanlines pointer-events-none absolute inset-0 z-[1] opacity-40"
        aria-hidden
      />

      <div
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 0%, rgba(3, 8, 6, 0.4) 60%, rgba(3, 8, 6, 0.9) 100%)',
        }}
        aria-hidden
      />

      <main
        className="relative z-10 mx-auto flex min-h-full max-w-4xl flex-col justify-center px-8 py-24 sm:px-12 sm:py-32"
        role="region"
        aria-label="Ragi's Garage terminal"
      >
        {/* Slide block — floats in black space */}
        <div className="w-full max-w-3xl">
          <p className="mb-5 text-xs tracking-wide text-[#00ff41]/50">
            <span className="text-[#00ff41]/70">&gt;</span> ragis-garage.dev
            <span className="cursor-blink ml-0.5 inline-block h-3 w-1.5 translate-y-0.5 bg-[#00ff41]/75 align-middle" />
          </p>

          <h1
            className="text-2xl font-semibold tracking-tight text-[#00ff41] sm:text-3xl"
            style={{ textShadow: '0 0 18px rgba(0, 255, 65, 0.3)' }}
          >
            Welcome to Ragi&apos;s Garage
          </h1>

          <p className="mt-4 text-sm font-normal leading-relaxed text-[#7CFFA8]/85 sm:text-base md:whitespace-nowrap">
            Building the world&apos;s best monetization systems for builders across the AI Value
            Chain.
          </p>

          <div className="mt-10">
            <p className="text-[13px] font-bold leading-snug text-[#00ff41] sm:text-sm">
              One product. GTM → billing: pricing, packaging, quoting, and insights — straight
              through to metering and invoicing.
            </p>

            {/* Tab-indented product list with faint left guide */}
            <ol
              className="relative mt-5 space-y-1.5 border-l border-[#00ff41]/15 pl-6 font-mono text-[11px] leading-relaxed sm:pl-8 sm:text-xs"
              aria-label="Monetization tools across the AI Value Chain"
            >
              {TOOLS.map((tool, index) => {
                const isLive = tool.status === 'live';
                const n = String(index + 1).padStart(2, '0');

                if (isLive && 'href' in tool && tool.href) {
                  return (
                    <li key={tool.id}>
                      <Link
                        href={tool.href}
                        className="group -ml-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 rounded-sm py-1 pl-1 text-[#00ff41] outline-none transition hover:bg-[rgba(0,255,65,0.08)] focus-visible:bg-[rgba(0,255,65,0.1)] focus-visible:ring-1 focus-visible:ring-[#00ff41]/55"
                      >
                        <span className="shrink-0 tabular-nums text-[#00ff41]/45">{n}</span>
                        <span
                          className="min-w-0 font-medium"
                          style={{ textShadow: '0 0 10px rgba(0, 255, 65, 0.35)' }}
                        >
                          {tool.title}
                        </span>
                        <span className="shrink-0 font-semibold tracking-wider text-[#39ff14]">
                          [LIVE]
                        </span>
                        <span className="text-[#7CFFA8]/75 group-hover:text-[#7CFFA8]">
                          → /dashboard
                        </span>
                      </Link>
                    </li>
                  );
                }

                return (
                  <li key={tool.id}>
                    <div
                      aria-disabled="true"
                      className="-ml-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 py-1 pl-1 text-[#00ff41]/32"
                    >
                      <span className="shrink-0 tabular-nums opacity-80">{n}</span>
                      <span className="min-w-0">{tool.title}</span>
                      <span className="shrink-0 tracking-wider text-[#00ff41]/28">
                        [UNDER CONSTRUCTION]
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <p className="mt-10 text-xs text-[#00ff41]/40">
            <span className="text-[#00ff41]/60">$</span> select a [LIVE] module to continue
            <span className="cursor-blink ml-0.5 inline-block h-2.5 w-1 translate-y-0.5 bg-[#00ff41]/65 align-middle" />
          </p>
        </div>
      </main>
    </div>
  );
}

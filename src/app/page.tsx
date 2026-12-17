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

      {/* Soft vignette so text stays readable over rain */}
      <div
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 0%, rgba(3, 8, 6, 0.45) 65%, rgba(3, 8, 6, 0.88) 100%)',
        }}
        aria-hidden
      />

      <main
        className="relative z-10 mx-auto flex min-h-full max-w-xl flex-col justify-center px-6 py-20 sm:px-8 sm:py-28"
        role="region"
        aria-label="Ragi's Garage terminal"
      >
        <p className="mb-8 text-[11px] tracking-wide text-[#00ff41]/55 sm:text-xs">
          <span className="text-[#00ff41]/70">&gt;</span> ragis-garage.dev
          <span className="cursor-blink ml-0.5 inline-block h-2.5 w-1.5 translate-y-0.5 bg-[#00ff41]/80 align-middle" />
        </p>

        <div className="space-y-8">
          <div>
            <p className="mb-2 text-[11px] text-[#00ff41]/45 sm:text-xs">
              <span className="text-[#00ff41]/65">$</span> cat ./welcome.txt
            </p>
            <h1
              className="text-lg font-semibold tracking-tight text-[#00ff41] sm:text-xl"
              style={{ textShadow: '0 0 14px rgba(0, 255, 65, 0.28)' }}
            >
              Welcome to Ragi&apos;s Garage
            </h1>
            <div className="mt-3 max-w-md space-y-1.5 text-xs leading-relaxed text-[#7CFFA8]/90 sm:text-[13px]">
              <p>
                Building the world&apos;s best monetization systems for builders across the AI Value
                Chain.
              </p>
              <p>
                One product. GTM → billing. Pricing, packaging, quoting, and insights — straight
                through to metering and invoicing.
              </p>
            </div>
          </div>

          <div>
            <p className="mb-2 text-[11px] text-[#00ff41]/45 sm:text-xs">
              <span className="text-[#00ff41]/65">$</span> ls ./ai-value-chain/
            </p>
            <ol
              className="divide-y divide-[#00ff41]/10 font-mono text-xs sm:text-[13px]"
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
                        className="group -mx-2 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 px-2 py-2 text-[#00ff41] outline-none transition hover:bg-[rgba(0,255,65,0.07)] focus-visible:bg-[rgba(0,255,65,0.1)] focus-visible:ring-1 focus-visible:ring-[#00ff41]/60"
                      >
                        <span className="shrink-0 text-[#00ff41]/40 tabular-nums">{n}.</span>
                        <span
                          className="min-w-0 flex-1 font-medium"
                          style={{ textShadow: '0 0 10px rgba(0, 255, 65, 0.35)' }}
                        >
                          {tool.title}
                        </span>
                        <span className="shrink-0 text-[10px] font-semibold tracking-wider text-[#39ff14] sm:text-[11px]">
                          [LIVE]
                        </span>
                        <span className="basis-full pl-7 text-[10px] text-[#7CFFA8]/70 group-hover:text-[#7CFFA8] sm:basis-auto sm:pl-0 sm:text-[11px]">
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
                      className="-mx-2 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 px-2 py-2 text-[#00ff41]/32"
                    >
                      <span className="shrink-0 tabular-nums opacity-70">{n}.</span>
                      <span className="min-w-0 flex-1">{tool.title}</span>
                      <span className="shrink-0 text-[10px] tracking-wider text-[#00ff41]/28 sm:text-[11px]">
                        [UNDER CONSTRUCTION]
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <p className="text-[11px] text-[#00ff41]/40 sm:text-xs">
            <span className="text-[#00ff41]/65">$</span> select a [LIVE] module to continue
            <span className="cursor-blink ml-0.5 inline-block h-2.5 w-1 translate-y-0.5 bg-[#00ff41]/70 align-middle" />
          </p>
        </div>
      </main>
    </div>
  );
}

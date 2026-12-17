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
    title: 'Monetization for Personal Agents',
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
            'radial-gradient(ellipse at center, transparent 0%, rgba(3, 8, 6, 0.55) 70%, rgba(3, 8, 6, 0.85) 100%)',
        }}
        aria-hidden
      />

      <main className="relative z-10 mx-auto flex min-h-full max-w-3xl flex-col justify-center px-4 py-12 sm:px-6 sm:py-20">
        <div
          className="overflow-hidden rounded-lg border border-[#00ff41]/35 bg-[#030806]/88 shadow-[0_0_40px_rgba(0,255,65,0.12)] backdrop-blur-[2px]"
          role="region"
          aria-label="Ragi's Garage terminal"
        >
          {/* Terminal chrome */}
          <div className="flex items-center gap-2 border-b border-[#00ff41]/25 bg-[#00ff41]/5 px-4 py-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#00ff41]/35" aria-hidden />
            <span className="h-2.5 w-2.5 rounded-full bg-[#00ff41]/25" aria-hidden />
            <span className="h-2.5 w-2.5 rounded-full bg-[#00ff41]/15" aria-hidden />
            <p className="ml-2 truncate text-xs tracking-wide text-[#00ff41]/80 sm:text-sm">
              <span className="text-[#00ff41]/55">&gt;</span> ragis-garage.dev
              <span className="cursor-blink ml-0.5 inline-block h-3.5 w-2 translate-y-0.5 bg-[#00ff41] align-middle" />
            </p>
          </div>

          <div className="space-y-6 p-5 sm:p-8">
            <div>
              <p className="mb-3 text-xs text-[#00ff41]/55 sm:text-sm">
                <span className="text-[#00ff41]/70">$</span> cat ./welcome.txt
              </p>
              <h1
                className="text-2xl font-semibold tracking-tight text-[#00ff41] sm:text-3xl"
                style={{ textShadow: '0 0 18px rgba(0, 255, 65, 0.35)' }}
              >
                Welcome to Ragi&apos;s Garage
              </h1>
              <div className="mt-4 max-w-2xl space-y-2 text-sm leading-relaxed text-[#7CFFA8] sm:text-base">
                <p>
                  Building the world&apos;s best monetization systems for builders across the AI
                  Value Chain.
                </p>
                <p>
                  One product. GTM → billing. Pricing, packaging, quoting, and insights — straight
                  through to metering and invoicing.
                </p>
              </div>
            </div>

            <div>
              <p className="mb-3 text-xs text-[#00ff41]/55 sm:text-sm">
                <span className="text-[#00ff41]/70">$</span> ls ./ai-value-chain/
              </p>
              <ol
                className="space-y-1.5 font-mono text-sm sm:text-base"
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
                          className="group flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded border border-transparent px-2 py-2.5 text-[#00ff41] outline-none transition hover:border-[#00ff41]/50 hover:bg-[#00ff41]/10 hover:shadow-[0_0_20px_rgba(0,255,65,0.15)] focus-visible:border-[#00ff41] focus-visible:bg-[#00ff41]/12 focus-visible:ring-1 focus-visible:ring-[#00ff41]"
                        >
                          <span className="shrink-0 text-[#00ff41]/45 tabular-nums">{n}.</span>
                          <span
                            className="min-w-0 flex-1 font-medium"
                            style={{ textShadow: '0 0 12px rgba(0, 255, 65, 0.4)' }}
                          >
                            {tool.title}
                          </span>
                          <span className="shrink-0 text-xs font-semibold tracking-wider text-[#39ff14] sm:text-sm">
                            [LIVE]
                          </span>
                          <span className="basis-full pl-8 text-xs text-[#7CFFA8]/80 group-hover:text-[#7CFFA8] sm:basis-auto sm:pl-0">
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
                        className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-2 py-2.5 text-[#00ff41]/35"
                      >
                        <span className="shrink-0 tabular-nums opacity-70">{n}.</span>
                        <span className="min-w-0 flex-1">{tool.title}</span>
                        <span className="shrink-0 text-xs tracking-wider text-[#00ff41]/30 sm:text-sm">
                          [UNDER CONSTRUCTION]
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>

            <p className="border-t border-[#00ff41]/15 pt-4 text-xs text-[#00ff41]/45 sm:text-sm">
              <span className="text-[#00ff41]/70">$</span> select a [LIVE] module to continue
              <span className="cursor-blink ml-0.5 inline-block h-3 w-1.5 translate-y-0.5 bg-[#00ff41]/80 align-middle" />
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

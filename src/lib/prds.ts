export type PrdSlug =
  | 'hyperscalers'
  | 'inference'
  | 'frontier-models'
  | 'ai-applications'
  | 'personal-assistants';

export type PrdDemoLink = {
  label: string;
  href: string;
};

export type PrdMeta = {
  slug: PrdSlug;
  vertical: string;
  company: string;
  badge: string;
  landingLabel: string;
  title: string;
  liveDemo?: boolean;
  /** Dashboard href when liveDemo is true (single demo) */
  demoHref?: string;
  /** Multiple live demos (e.g. Perplexity + Cognition) */
  demoLinks?: readonly PrdDemoLink[];
};

export const PRDS: readonly PrdMeta[] = [
  {
    slug: 'hyperscalers',
    vertical: 'Hyperscalers',
    company: 'Nebius',
    badge: 'Hyperscalers · Nebius',
    landingLabel: 'Nebius — Hyperscaler Monetization',
    title: 'Nebius — Hyperscaler Monetization PRD',
    liveDemo: true,
    demoLinks: [{ label: 'Open Nebius Demo', href: '/nebius/dashboard' }],
  },
  {
    slug: 'inference',
    vertical: 'Inference Platforms',
    company: 'Baseten',
    badge: 'Inference Platforms · Baseten',
    landingLabel: 'Baseten — Inference Platform Monetization',
    title: 'Baseten — Inference Platform Monetization PRD',
    liveDemo: true,
    demoHref: '/dashboard',
  },
  {
    slug: 'frontier-models',
    vertical: 'Frontier Models',
    company: 'SpaceXAI + GrokBot',
    badge: 'Frontier Models · SpaceXAI + GrokBot',
    landingLabel: 'SpaceXAI + GrokBot — Frontier Models Monetization',
    title: 'SpaceXAI + GrokBot — Frontier Models Monetization PRD',
    liveDemo: true,
    demoHref: '/frontier/dashboard',
  },
  {
    slug: 'ai-applications',
    vertical: 'AI Applications',
    company: 'Perplexity & Cognition',
    badge: 'AI Applications · Perplexity & Cognition',
    landingLabel: 'Perplexity & Cognition — AI Applications Monetization',
    title: 'Perplexity & Cognition — AI Applications Monetization PRD',
    liveDemo: true,
    demoLinks: [
      { label: 'Open Perplexity Demo', href: '/perplexity/dashboard' },
      { label: 'Open Cognition Demo', href: '/cognition/dashboard' },
    ],
  },
  {
    slug: 'personal-assistants',
    vertical: 'Personal Assistants',
    company: 'Instinct & Muse',
    badge: 'Personal Assistants · Instinct & Muse',
    landingLabel: 'Instinct & Muse — Personal Assistants Monetization',
    title: 'Instinct & Muse — Personal Assistants Monetization PRD',
  },
] as const;

export function getPrd(slug: string): PrdMeta | undefined {
  return PRDS.find((p) => p.slug === slug);
}

export function isPrdSlug(slug: string): slug is PrdSlug {
  return PRDS.some((p) => p.slug === slug);
}

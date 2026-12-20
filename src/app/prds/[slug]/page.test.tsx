import { describe, expect, it } from 'vitest';
import { generateStaticParams } from './page';
import { PRDS } from '@/lib/prds';

describe('PRD pages', () => {
  it('generateStaticParams covers every PRD slug', async () => {
    const params = await generateStaticParams();
    expect(params).toEqual([
      { slug: 'hyperscalers' },
      { slug: 'inference' },
      { slug: 'frontier-models' },
      { slug: 'ai-applications' },
      { slug: 'personal-assistants' },
    ]);
  });

  it('marks hyperscalers, inference, frontier-models, and ai-applications as live demo PRDs', () => {
    const hyperscalers = PRDS.find((p) => p.slug === 'hyperscalers');
    const inference = PRDS.find((p) => p.slug === 'inference');
    const frontier = PRDS.find((p) => p.slug === 'frontier-models');
    const apps = PRDS.find((p) => p.slug === 'ai-applications');
    expect(hyperscalers?.liveDemo).toBe(true);
    expect(hyperscalers?.demoLinks).toEqual([
      { label: 'Open Nebius Demo', href: '/nebius/dashboard' },
    ]);
    expect(inference?.liveDemo).toBe(true);
    expect(inference?.demoHref).toBe('/dashboard');
    expect(frontier?.liveDemo).toBe(true);
    expect(frontier?.demoHref).toBe('/frontier/dashboard');
    expect(apps?.liveDemo).toBe(true);
    expect(apps?.demoHref).toBeUndefined();
    expect(apps?.demoLinks).toEqual([
      { label: 'Open Perplexity Demo', href: '/perplexity/dashboard' },
      { label: 'Open Cognition Demo', href: '/cognition/dashboard' },
    ]);
  });
});

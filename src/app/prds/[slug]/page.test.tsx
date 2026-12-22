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
      { slug: 'hybrid-transition' },
    ]);
  });

  it('marks hyperscalers, inference, frontier-models, ai-applications, and hybrid-transition as live demo PRDs', () => {
    const hyperscalers = PRDS.find((p) => p.slug === 'hyperscalers');
    const inference = PRDS.find((p) => p.slug === 'inference');
    const frontier = PRDS.find((p) => p.slug === 'frontier-models');
    const apps = PRDS.find((p) => p.slug === 'ai-applications');
    const hybrid = PRDS.find((p) => p.slug === 'hybrid-transition');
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
    expect(hybrid?.liveDemo).toBe(true);
    expect(hybrid?.demoLinks).toEqual([
      { label: 'Open Atlassian Demo', href: '/hybrid-transition/dashboard?company=atlassian' },
      { label: 'Open ServiceNow Demo', href: '/hybrid-transition/dashboard?company=servicenow' },
      { label: 'Open Asana Demo', href: '/hybrid-transition/dashboard?company=asana' },
    ]);
  });
});

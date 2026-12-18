import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { PRDS } from '@/lib/prds';
import { extractToc, readPrdMarkdown } from '@/lib/prd-markdown';
import { PrdMarkdown } from '@/components/prd-markdown';
import { generateStaticParams } from './page';

describe('PRD catalog', () => {
  it('defines five static PRD slugs', () => {
    const params = generateStaticParams();
    expect(params).toEqual([
      { slug: 'hyperscalers' },
      { slug: 'inference' },
      { slug: 'frontier-models' },
      { slug: 'ai-applications' },
      { slug: 'personal-assistants' },
    ]);
    expect(PRDS).toHaveLength(5);
  });

  it('loads full markdown and TOC for each PRD', () => {
    for (const prd of PRDS) {
      const markdown = readPrdMarkdown(prd.slug);
      expect(markdown.length).toBeGreaterThan(10000);
      expect(markdown).toContain('#');
      expect(markdown).not.toContain('Placeholder PRD');
      const toc = extractToc(markdown);
      expect(toc.length).toBeGreaterThan(0);
      expect(toc[0]?.level).toBe(2);
    }
  });

  it('renders markdown with heading anchors and readable prose', () => {
    const markdown = readPrdMarkdown('inference');
    const html = renderToStaticMarkup(<PrdMarkdown content={markdown} />);
    expect(html).toContain('Baseten');
    expect(html).toContain('id="1-context-baseten-pricing-and-packaging-today"');
    expect(html).toContain('id="2-vision-goals-and-personas"');
    expect(html).toContain('Moneti');
  });

  it('marks inference, frontier-models, and ai-applications as live demo PRDs', () => {
    const inference = PRDS.find((p) => p.slug === 'inference');
    const frontier = PRDS.find((p) => p.slug === 'frontier-models');
    const apps = PRDS.find((p) => p.slug === 'ai-applications');
    expect(inference?.liveDemo).toBe(true);
    expect(inference?.demoHref).toBe('/dashboard');
    expect(frontier?.liveDemo).toBe(true);
    expect(frontier?.demoHref).toBe('/frontier/dashboard');
    expect(apps?.liveDemo).toBe(true);
    expect(apps?.demoHref).toBe('/ai-apps/dashboard');
    expect(PRDS.filter((p) => p.liveDemo)).toHaveLength(3);
  });
});

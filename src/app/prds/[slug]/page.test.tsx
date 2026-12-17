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

  it('loads placeholder markdown and TOC for each PRD', () => {
    for (const prd of PRDS) {
      const markdown = readPrdMarkdown(prd.slug);
      expect(markdown.length).toBeGreaterThan(40);
      expect(markdown).toContain('#');
      const toc = extractToc(markdown);
      expect(toc.length).toBeGreaterThan(0);
      expect(toc[0]?.level).toBe(2);
    }
  });

  it('renders markdown with heading anchors and readable prose', () => {
    const markdown = readPrdMarkdown('inference');
    const html = renderToStaticMarkup(<PrdMarkdown content={markdown} />);
    expect(html).toContain('Baseten');
    expect(html).toContain('id="overview"');
    expect(html).toContain('id="goals"');
  });

  it('marks inference as the live demo PRD', () => {
    const inference = PRDS.find((p) => p.slug === 'inference');
    expect(inference?.liveDemo).toBe(true);
    expect(PRDS.filter((p) => p.liveDemo)).toHaveLength(1);
  });
});

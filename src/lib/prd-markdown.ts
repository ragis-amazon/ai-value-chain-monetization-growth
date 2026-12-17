import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { PrdSlug } from '@/lib/prds';

export type TocHeading = {
  id: string;
  text: string;
  level: 2 | 3;
};

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function readPrdMarkdown(slug: PrdSlug): string {
  const filePath = path.join(process.cwd(), 'src', 'content', 'prds', `${slug}.md`);
  return readFileSync(filePath, 'utf8');
}

/** Extract h2/h3 headings for the sticky TOC. */
export function extractToc(markdown: string): TocHeading[] {
  const headings: TocHeading[] = [];
  const seen = new Map<string, number>();

  for (const line of markdown.split('\n')) {
    const match = /^(#{2,3})\s+(.+)$/.exec(line);
    if (!match) continue;
    const level = match[1]!.length as 2 | 3;
    const text = match[2]!.replace(/#+\s*$/, '').trim();
    if (!text) continue;

    let id = slugify(text);
    const count = seen.get(id) ?? 0;
    seen.set(id, count + 1);
    if (count > 0) id = `${id}-${count}`;

    headings.push({ id, text, level });
  }

  return headings;
}

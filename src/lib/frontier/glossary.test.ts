import { readFileSync, readdirSync, statSync } from 'fs';
import { join } from 'path';
import { describe, expect, it } from 'vitest';
import { FRONTIER_GLOSSARY, getFrontierTip, type FrontierGlossaryKey } from './glossary';

function walkTsx(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walkTsx(full, out);
    else if (name.endsWith('.tsx')) out.push(full);
  }
  return out;
}

describe('frontier glossary', () => {
  it('has a non-empty string for every key', () => {
    const keys = Object.keys(FRONTIER_GLOSSARY) as FrontierGlossaryKey[];
    expect(keys.length).toBeGreaterThan(20);
    for (const key of keys) {
      expect(FRONTIER_GLOSSARY[key].trim().length).toBeGreaterThan(20);
      expect(getFrontierTip(key)).toBe(FRONTIER_GLOSSARY[key]);
    }
  });

  it('covers tipKeys used under /frontier and frontier components', () => {
    const roots = [
      join(process.cwd(), 'src/app/frontier'),
      join(process.cwd(), 'src/components/frontier'),
    ];
    const files = roots.flatMap((r) => walkTsx(r));
    const used = new Set<string>();
    const tipKeyRe = /tipKey=["']([a-z0-9_]+)["']/g;
    for (const file of files) {
      const text = readFileSync(file, 'utf8');
      for (const match of text.matchAll(tipKeyRe)) {
        used.add(match[1]!);
      }
    }
    expect(used.size).toBeGreaterThan(10);
    const missing = [...used].filter((k) => !(k in FRONTIER_GLOSSARY)).sort();
    expect(missing).toEqual([]);
  });
});

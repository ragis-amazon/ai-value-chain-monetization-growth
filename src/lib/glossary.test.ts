import { readFileSync, readdirSync, statSync } from 'fs';
import { join } from 'path';
import { describe, expect, it } from 'vitest';
import { GLOSSARY, getGlossaryTip, type GlossaryKey } from './glossary';

function walkTsx(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walkTsx(full, out);
    else if (name.endsWith('.tsx')) out.push(full);
  }
  return out;
}

describe('glossary', () => {
  it('has a non-empty string for every key', () => {
    const keys = Object.keys(GLOSSARY) as GlossaryKey[];
    expect(keys.length).toBeGreaterThan(50);
    for (const key of keys) {
      const tip = GLOSSARY[key];
      expect(typeof tip).toBe('string');
      expect(tip.trim().length).toBeGreaterThan(20);
      expect(getGlossaryTip(key)).toBe(tip);
    }
  });

  it('has an entry for every tipKey referenced in app pages', () => {
    // Frontier / Perplexity / Cognition / AI Apps pages use their own glossaries.
    const files = walkTsx(join(process.cwd(), 'src/app')).filter(
      (f) =>
        !f.includes(`${join('src', 'app', 'frontier')}`) &&
        !f.includes(`${join('src', 'app', 'ai-apps')}`) &&
        !f.includes(`${join('src', 'app', 'perplexity')}`) &&
        !f.includes(`${join('src', 'app', 'cognition')}`) &&
        !f.includes(`${join('src', 'app', 'nebius')}`)
    );
    const used = new Set<string>();
    const tipKeyRe = /tipKey=["']([a-z0-9_]+)["']/g;

    for (const file of files) {
      const text = readFileSync(file, 'utf8');
      for (const match of text.matchAll(tipKeyRe)) {
        used.add(match[1]);
      }
      // Docs maps term -> tipKey
      const mapMatch = text.match(/GLOSSARY_TERM_TIPS[^=]*=\s*\{([^}]+)\}/);
      if (mapMatch) {
        for (const m of mapMatch[1].matchAll(/:\s*['"]([a-z0-9_]+)['"]/g)) {
          used.add(m[1]);
        }
      }
      // Waterfall label -> tipKey map
      const wfMatch = text.match(/WATERFALL_TIP_KEYS[^=]*=\s*\{([^}]+)\}/);
      if (wfMatch) {
        for (const m of wfMatch[1].matchAll(/:\s*['"]([a-z0-9_]+)['"]/g)) {
          used.add(m[1]);
        }
      }
    }

    expect(used.size).toBeGreaterThan(50);
    const missing = [...used].filter((k) => !(k in GLOSSARY)).sort();
    expect(missing).toEqual([]);
  });
});

import { readFileSync, readdirSync, statSync } from 'fs';
import { join } from 'path';
import { describe, expect, it } from 'vitest';
import { AI_APPS_GLOSSARY, getAiAppsTip, type AiAppsGlossaryKey } from './glossary';

function walkTsx(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walkTsx(full, out);
    else if (name.endsWith('.tsx')) out.push(full);
  }
  return out;
}

describe('ai-apps glossary', () => {
  it('has non-empty tips', () => {
    const keys = Object.keys(AI_APPS_GLOSSARY) as AiAppsGlossaryKey[];
    expect(keys.length).toBeGreaterThan(15);
    for (const key of keys) {
      expect(getAiAppsTip(key).trim().length).toBeGreaterThan(20);
    }
  });

  it('covers tipKeys under /ai-apps and components', () => {
    const files = [
      ...walkTsx(join(process.cwd(), 'src/app/ai-apps')),
      ...walkTsx(join(process.cwd(), 'src/components/ai-apps')),
    ];
    const used = new Set<string>();
    const tipKeyRe = /tipKey=["']([a-z0-9_]+)["']/g;
    for (const file of files) {
      const text = readFileSync(file, 'utf8');
      for (const match of text.matchAll(tipKeyRe)) used.add(match[1]!);
    }
    expect(used.size).toBeGreaterThan(8);
    expect([...used].filter((k) => !(k in AI_APPS_GLOSSARY)).sort()).toEqual([]);
  });
});

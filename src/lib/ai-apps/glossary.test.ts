import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'fs';
import { join } from 'path';
import { AI_APPS_GLOSSARY } from './glossary';

function walkTsx(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walkTsx(p));
    else if (p.endsWith('.tsx') || p.endsWith('.ts')) out.push(p);
  }
  return out;
}

describe('ai-apps glossary', () => {
  it('covers tipKeys under product screens and components', () => {
    const files = [
      ...walkTsx(join(process.cwd(), 'src/components/ai-apps')),
      ...walkTsx(join(process.cwd(), 'src/app/perplexity')),
      ...walkTsx(join(process.cwd(), 'src/app/cognition')),
    ];
    const tipKeys = new Set<string>();
    const re = /tipKey=["']([a-z0-9_]+)["']/g;
    for (const f of files) {
      const src = readFileSync(f, 'utf8');
      let m: RegExpExecArray | null;
      while ((m = re.exec(src))) tipKeys.add(m[1]!);
    }
    for (const key of tipKeys) {
      expect(AI_APPS_GLOSSARY).toHaveProperty(key);
    }
  });
});

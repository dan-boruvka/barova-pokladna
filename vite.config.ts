import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import preact from '@preact/preset-vite';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

function commit(): string {
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return 'bez commitu';
  }
}

/** Seznam souborů verze a její otisk; podle něj si stránka stáhne pokladnu do tabletu. */
function seznamVerze(): Plugin {
  let slozka = 'dist';
  return {
    name: 'seznam-verze',
    apply: 'build',
    configResolved: (c) => void (slozka = c.build.outDir),
    closeBundle() {
      const soubory = readdirSync(slozka, { recursive: true, withFileTypes: true })
        .filter((f) => f.isFile() && !['verze.json', 'sw.js'].includes(f.name))
        .map((f) => relative(slozka, join(f.parentPath, f.name)).replaceAll('\\', '/'))
        .sort();
      const otisk = (data: string | Buffer) => createHash('sha256').update(data).digest('hex');
      const otisky = Object.fromEntries(soubory.map((s) => ['./' + s, otisk(readFileSync(join(slozka, s)))]));
      writeFileSync(join(slozka, 'verze.json'), JSON.stringify({ verze: otisk(JSON.stringify(otisky)).slice(0, 16), soubory: otisky }));
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [preact(), seznamVerze()],
  define: { __VERZE__: JSON.stringify(`${new Date().toISOString().slice(0, 10)} (${commit()})`) },
  build: { target: 'es2022', assetsInlineLimit: 0 },
  test: { include: ['testy/**/*.test.ts'] },
});

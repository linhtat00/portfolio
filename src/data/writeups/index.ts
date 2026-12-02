/// <reference types="vite/client" />
import { sortByNewest, type Writeup } from '../../types';

export type {
  Writeup
};

const writeupModules = import.meta.glob<{ [key: string]: any; default?: Writeup }>('./*.ts', { eager: true });

function loadAllWriteups(): Writeup[] {
  const writeupsList: Writeup[] = [];
  const seenSlugs = new Set<string>();

  for (const filePath in writeupModules) {
    if (filePath === './index.ts' || filePath.endsWith('/index.ts')) {
      continue;
    }

    const mod = writeupModules[filePath];
    if (!mod) continue;

    // Check default export
    if (
      mod.default &&
      typeof mod.default === 'object' &&
      'title' in mod.default &&
      ('category' in mod.default || 'categories' in mod.default || 'content' in mod.default)
    ) {
      const item = mod.default as Writeup;
      const key = item.slug || item.id || filePath;
      if (!seenSlugs.has(key)) {
        seenSlugs.add(key);
        writeupsList.push(item);
      }
      continue;
    }

    // Check named exports (e.g. export const xxxWriteup: Writeup = { ... })
    for (const exportKey in mod) {
      if (exportKey === 'default') continue;
      const val = mod[exportKey];
      if (
        val &&
        typeof val === 'object' &&
        'title' in val &&
        ('category' in val || 'categories' in val || 'content' in val)
      ) {
        const item = val as Writeup;
        const key = item.slug || item.id || filePath;
        if (!seenSlugs.has(key)) {
          seenSlugs.add(key);
          writeupsList.push(item);
        }
      }
    }
  }

  if (writeupsList.length === 0) {
    return [];
  }

  return sortByNewest(writeupsList);
}

export const INITIAL_WRITEUPS: Writeup[] = loadAllWriteups();

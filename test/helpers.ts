import { loadContent } from '../src/content/load.js';
import type { Content } from '../src/content/schema.js';
import type { Rng } from '../src/engine/rng.js';

export const content: Content = loadContent('content');

/** A random source that returns the given numbers in order, then repeats the last one. */
export function scripted(...values: number[]): Rng {
  let i = 0;
  return () => values[Math.min(i++, values.length - 1)]!;
}

export function withConstants(patch: Partial<Content['constants']>): Content {
  return { ...content, constants: { ...content.constants, ...patch } };
}

/** Content where every bait has Allure `value` and no gear adds any, so the encounter weights read as the plain bait weights (value 1). */
export function withAllure(value: number): Content {
  const items = {
    ...content.items,
    baits: content.items.baits.map((b) => ({ ...b, allure: value })),
    traps: content.items.traps.map((t) => ({ ...t, allure: undefined })),
    bases: content.items.bases.map((b) => ({ ...b, allure: undefined })),
    charms: content.items.charms.map((c) => ({ ...c, allure: undefined })),
  };
  return { ...content, constants: { ...content.constants, allureCap: Math.max(value, content.constants.allureCap) }, items };
}

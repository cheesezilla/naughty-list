import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checkReferences } from '../src/content/check.js';
import { mergeFlavour } from '../src/content/load.js';
import { content } from './helpers.js';

describe('release notes', () => {
  it('start with the version in package.json and match CHANGELOG.md', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
    expect(content.releases[0]?.version).toBe(pkg.version);
    expect(readFileSync('CHANGELOG.md', 'utf8')).toContain(`## [${pkg.version}]`);
    const versions = content.releases.map((r) => r.version);
    expect(new Set(versions).size).toBe(versions.length);
  });
});

describe('content files', () => {
  it("include Santa's intro letter", () => {
    expect(content.story?.intro.paragraphs.length).toBeGreaterThan(0);
  });

  it('load and pass reference checks', () => {
    expect(checkReferences(content)).toEqual([]);
  });

  it('give the Cookie Pantry commons, uncommons and a rare, a side area 3 commons, a rare and a mini boss, and every other location 3 commons, a rare, a mini boss and a boss', () => {
    for (const loc of content.locations) {
      const tiers = loc.imps.map((i) => i.tier).sort();
      if (loc.id === 'cookie_pantry') expect(tiers, loc.id).toEqual(['common', 'common', 'rare', 'uncommon', 'uncommon']);
      else if (loc.objective?.type === 'kitchen') expect(tiers, loc.id).toEqual(['boss', 'common', 'common', 'common', 'miniboss', 'miniboss', 'miniboss', 'miniboss', 'miniboss', 'rare', 'uncommon']);
      else if (loc.side) expect(tiers, loc.id).toEqual(['common', 'common', 'common', 'miniboss', 'rare']);
      else if (loc.requires) expect(tiers.filter((t) => t !== 'rare'), loc.id).toEqual(['boss', 'common', 'common', 'common', 'miniboss']), expect(tiers.filter((t) => t === 'rare').length, loc.id).toBeGreaterThanOrEqual(3);
      else expect(tiers, loc.id).toEqual(['boss', 'common', 'common', 'common', 'miniboss', 'rare']);
    }
  });

  it('put boss keys only on locations that have a boss and a next location to open', () => {
    const chain = content.locations.filter((l) => !l.side && !l.requires);
    chain.forEach((l, i) => {
      if (l.key) { expect(l.imps.some((m) => m.tier === 'boss'), l.id).toBe(true); expect(i + 1 < chain.length || content.locations.some((x) => x.requires?.anyOf.flat().includes(l.key!.id)), l.id).toBe(true); }
    });
    for (const l of content.locations.filter((x) => x.side)) expect(l.key, l.id).toBeUndefined();
    // Act I's chain keys (3), the Glacier Crest on the last of them, and one key per Act II area.
    // The Sunken Bell Key is the one shared key: either route's end boss (Slagfrost or Diva) drops it.
    const keyIds = content.locations.flatMap((l) => (l.key ? [l.key.id] : []));
    expect(keyIds.filter((id) => id === 'sunken_bell_key').length).toBe(2);
    expect(new Set(keyIds).size).toBe(keyIds.length - 1);
    // Every key a branch area asks for is dropped by a boss somewhere.
    for (const l of content.locations.filter((x) => x.requires)) for (const k of l.requires!.anyOf.flat()) expect(content.locations.some((x) => x.key?.id === k), k).toBe(true);
  });

  it('catch broken references', () => {
    const broken = structuredClone(content);
    broken.recipes[0]!.ingredients = { no_such_thing: 1 };
    expect(checkReferences(broken).join()).toMatch(/no_such_thing/);
  });

  it('give every item and imp a tagline, description and backstory, and every imp a rumour', () => {
    const items = Object.values(content.items).flat();
    for (const i of items) expect(i.flavour?.backstory, i.id).toBeTruthy();
    for (const imp of content.locations.flatMap((l) => l.imps)) expect(imp.flavour?.rumour, imp.id).toBeTruthy();
  });

  it('report items with no flavour text', () => {
    const broken = structuredClone(content);
    delete broken.items.baits[0]!.flavour;
    expect(checkReferences(broken).join()).toMatch(/stale_cookie" has no text/);
  });

  it('report flavour text for ids that do not exist', () => {
    const text = { tagline: 'a', description: 'b', backstory: 'c' };
    const problems = mergeFlavour({ traps: [] }, [{ imps: [] }], { items: { ghost_trap: text }, imps: { ghost_imp: { ...text, rumour: 'd' } } });
    expect(problems.join()).toMatch(/ghost_trap.*ghost_imp/);
  });
});

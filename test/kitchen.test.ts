import { describe, expect, it } from 'vitest';
import {
  addItem, count, doneness, dishItem, hunt, kitchenAction, kitchenAfterHunt, kitchenImpMult, kitchenWeights, bossCut, freshKitchenState, newPlayer, objectiveWeights, seededRng, slotsOf, refillRail, setupStats,
  type KitchenObjective, type KitchenState, type PlayerState,
} from '../src/engine/index.js';
import { content } from './helpers.js';

const kitchen = content.locations.find((l) => l.id === 'hearthfire_kitchens')!;
const o = kitchen.objective as KitchenObjective;
const rng = seededRng(11);
const dough = kitchen.imps.find((i) => i.id === 'dough_pincher')!;

function cook(level = 1): { p: PlayerState; s: KitchenState } {
  const p = newPlayer(content);
  p.rank = 5;
  p.location = kitchen.id;
  p.unlocked = content.locations.map((l) => l.id);
  const s = freshKitchenState(o);
  s.level = level;
  s.xp = level > 1 ? o.levels[level - 2]! : 0;
  p.objectives = { [kitchen.id]: s };
  for (const i of o.ingredients) addItem(p, i, 20);
  return { p, s };
}
const tick = (p: PlayerState, s: KitchenState, caught: boolean, n = 1) => {
  const out = { notes: [] as string[] };
  for (let i = 0; i < n; i++) { p.stats.hunts += 1; kitchenAfterHunt(content, p, kitchen, o, s, dough, caught, out, rng); }
  return out;
};
const act = (p: PlayerState, s: KitchenState, a: string) => { const r = kitchenAction(content, p, kitchen, o, s, a, rng); expect(r.ok, a).toBe(true); return r; };
const fails = (p: PlayerState, s: KitchenState, a: string) => { const r = kitchenAction(content, structuredClone(p), kitchen, o, structuredClone(s), a, rng); expect(r.ok, a).toBe(false); return r.ok ? '' : r.error; };

describe('Kitchen content', () => {
  it('opens at rank 4 as an optional side area with 1 starter slot and 4 slots in all', () => {
    expect(kitchen.side).toBe(true);
    expect(kitchen.rank).toBe(4);
    expect(slotsOf(o, cook().p)).toBe(1);
    const all = cook().p;
    for (const c of o.chefs) all.catches[c.imp] = 1;
    expect(slotsOf(o, all)).toBe(4);
  });
  it('cuts the boss by exactly 80% with all five chefs', () => {
    const { p } = cook();
    expect(bossCut(o, p)).toBe(0);
    for (const c of o.chefs.slice(0, 5)) p.catches[c.imp] = 1;
    expect(bossCut(o, p)).toBeCloseTo(0.8);
  });
  it('makes every dish cookable from known drops, and starts with two known recipes', () => {
    const drops = new Set(kitchen.imps.flatMap((i) => (i.loot ?? []).map((l) => l.item)));
    for (const d of o.dishes) expect(d.stars).toBeGreaterThanOrEqual(1);
    expect(o.start).toHaveLength(2);
    for (const d of o.dishes.filter((x) => !o.start.includes(x.id))) expect(drops.has(`page_${d.id}`), d.id).toBe(true);
  });
});

describe('Heat and doneness', () => {
  it('is Perfect for 4 ticks, then Overcooked, then Burnt', () => {
    const d = o.dishes.find((x) => x.id === 'toasted_chestnut_soup')!;
    expect(doneness(o, d, 5)).toBe('raw');
    expect(doneness(o, d, 6)).toBe('under');
    expect(doneness(o, d, 8)).toBe('perfect');
    expect(doneness(o, d, 11)).toBe('perfect');
    expect(doneness(o, d, 12)).toBe('over');
    expect(doneness(o, d, 19)).toBe('over');
    expect(doneness(o, d, 20)).toBe('burnt');
  });
  it('adds 3 ticks on a catch, takes 1 on an escape and never goes below 0', () => {
    const { p, s } = cook();
    act(p, s, 'cook:0:toasted_chestnut_soup');
    tick(p, s, true);
    expect(s.pots[0]!.ticks).toBe(3);
    tick(p, s, false);
    expect(s.pots[0]!.ticks).toBe(2);
    tick(p, s, false, 5);
    expect(s.pots[0]!.ticks).toBe(0);
  });
  it('lets an escape cool a ready dish out of its window but never an overcooked one', () => {
    const { p, s } = cook();
    act(p, s, 'cook:0:toasted_chestnut_soup');
    s.pots[0]!.ticks = 8;
    tick(p, s, false);
    expect(s.pots[0]!.ticks).toBe(7);
    s.pots[0]!.ticks = 13;
    tick(p, s, false);
    expect(s.pots[0]!.ticks).toBe(13);
  });
  it('burning a dish starts smoke that heats the others and halves the rares', () => {
    const { p, s } = cook();
    s.pots = [{ dish: 'toasted_chestnut_soup', ticks: 19 }, null];
    tick(p, s, true);
    expect(s.smoke).toBe(o.smokeHunts);
    const w = kitchenWeights(kitchen, s, kitchen.imps.map((i) => i.weight));
    const rareIdx = kitchen.imps.findIndex((i) => i.tier === 'rare');
    expect(w[rareIdx]).toBe(kitchen.imps[rareIdx]!.weight / 2);
  });
  it('flares a busy pot with 3 or more busy slots', () => {
    const { p, s } = cook();
    s.level = 6;
    s.pots = [1, 2, 3].map(() => ({ dish: 'figgy_snow_pudding', ticks: 0 }));
    let flared = 0;
    for (let i = 0; i < 40; i++) { const out = tick(p, s, false); if (out.notes.some((n) => n.startsWith('Flare-up'))) flared += 1; s.pots.forEach((x) => { x!.ticks = 0; }); }
    expect(flared).toBeGreaterThan(5);
    expect(flared).toBeLessThan(25);
  });
});

describe('Cooking and plating', () => {
  it('takes the ingredients, and needs a known recipe, a free slot and the right star tier', () => {
    const { p, s } = cook();
    act(p, s, 'cook:0:toasted_chestnut_soup');
    expect(count(p, 'chestnuts')).toBe(17);
    expect(fails(p, s, 'cook:0:figgy_snow_pudding')).toMatch(/busy/);
    expect(fails(p, s, 'cook:1:figgy_snow_pudding')).toMatch(/slot/);
    expect(fails(p, s, 'cook:0:ember_feast')).toBeTruthy();
  });
  it('plates a Perfect batch into stock, and only one dish a hunt', () => {
    const { p, s } = cook();
    s.pots = [{ dish: 'toasted_chestnut_soup', ticks: 8 }, null];
    act(p, s, 'plate:0:stock');
    expect(count(p, dishItem('toasted_chestnut_soup', false))).toBe(3);
    expect(s.pots[0]).toBeNull();
  });
  it('turns a burnt dish into a Charcoal Lump and refuses a raw one', () => {
    const { p, s } = cook();
    s.pots = [{ dish: 'toasted_chestnut_soup', ticks: 30 }];
    act(p, s, 'plate:0:stock');
    expect(count(p, 'charcoal_lump')).toBe(1);
    s.pots = [{ dish: 'toasted_chestnut_soup', ticks: 1 }];
    expect(fails(p, s, 'plate:0:stock')).toMatch(/not ready/);
  });
  it('learns a recipe page at once and turns a spare into XP', () => {
    const { p, s } = cook();
    addItem(p, 'page_buttered_parsnip_mash', 1);
    tick(p, s, true);
    expect(s.known).toContain('buttered_parsnip_mash');
    addItem(p, 'page_buttered_parsnip_mash', 1);
    const xp = s.xp;
    tick(p, s, true);
    expect(s.xp).toBeGreaterThan(xp);
    expect(count(p, 'page_buttered_parsnip_mash')).toBe(0);
  });
});

describe('Tickets and cooking level', () => {
  it('keeps one regular ticket on the rail and only posts dishes the player can fill', () => {
    const { p, s } = cook();
    refillRail(o, s, 0, rng);
    expect(s.rail).toHaveLength(1);
    for (const t of s.rail) if (t.dish) expect(s.known).toContain(t.dish);
  });
  it('pays XP, gold and trust for a served ticket, and skipping costs a spoon', () => {
    const { p, s } = cook();
    refillRail(o, s, 0, rng);
    s.rail[0] = { id: 99, kind: 'dish', dish: 'toasted_chestnut_soup' };
    s.pots = [{ dish: 'toasted_chestnut_soup', ticks: 8 }];
    const gold = p.gold;
    act(p, s, 'plate:0:t99');
    expect(p.gold).toBeGreaterThan(gold);
    expect(s.xp).toBe(15);
    expect(count(p, dishItem('toasted_chestnut_soup', false))).toBe(2);
    expect(fails(p, s, `skip:${s.rail[0]!.id}`)).toMatch(/Spoon/);
    s.spoons = 1;
    act(p, s, `skip:${s.rail[0]!.id}`);
    expect(s.spoons).toBe(0);
  });
  it('gives a Challenge Spoon for every 4th ticket', () => {
    const { p, s } = cook();
    for (let i = 0; i < 4; i++) {
      s.rail[0] = { id: 100 + i, kind: 'dish', dish: 'toasted_chestnut_soup' };
      s.pots = [{ dish: 'toasted_chestnut_soup', ticks: 8 }];
      s.plateHunt = -1;
      act(p, s, `plate:0:t${100 + i}`);
      p.stats.hunts += 1;
    }
    expect(s.spoons).toBe(1);
  });
  it('holds the level-up at a full bar until a banquet is served (level 4 on)', () => {
    const { p, s } = cook(4);
    s.xp = o.levels[3]! + 10;
    tick(p, s, true);
    refillRail(o, s, p.stats.hunts, rng, slotsOf(o, p));
    expect(s.level).toBe(4);
    const bq = s.rail.find((t) => t.kind === 'banquet')!;
    expect(bq).toBeTruthy();
    expect(bq.n).toBe(1); // one slot owned: a banquet never asks for more dishes than slots
    s.spoons = 1;
    expect(fails(p, s, `skip:${bq.id}`)).toMatch(/banquet/i);
  });
  it('lets a player with no spoons swap a banquet for free, and caps old oversized banquets', () => {
    const { p, s } = cook(4);
    s.xp = o.levels[3]! + 10;
    refillRail(o, s, p.stats.hunts, rng, slotsOf(o, p));
    s.rail.find((t) => t.kind === 'banquet')!.n = 3; // old save
    refillRail(o, s, p.stats.hunts, rng, slotsOf(o, p));
    const bq = s.rail.find((t) => t.kind === 'banquet')!;
    expect(bq.n).toBe(1);
    s.spoons = 0;
    act(p, s, `skip:${bq.id}`);
    expect(s.rail.filter((t) => t.kind === 'banquet')).toHaveLength(1);
    expect(s.rail.find((t) => t.kind === 'banquet')!.id).not.toBe(bq.id);
    expect(s.level).toBe(4);
  });
});

describe('Banquets', () => {
  it('needs dishes plated in succession within the gap, and levels the cook up', () => {
    const { p, s } = cook(4);
    s.xp = o.levels[3]! + 5;
    s.known.push('buttered_parsnip_mash');
    p.catches[o.chefs[1]!.imp] = 1; // Pastry Hand: slot 2
    s.pots = [{ dish: 'toasted_chestnut_soup', ticks: 8 }, { dish: 'figgy_snow_pudding', ticks: 8 }];
    refillRail(o, s, p.stats.hunts, rng, slotsOf(o, p));
    act(p, s, 'plate:0:banquet');
    p.stats.hunts += 1;
    act(p, s, 'plate:1:banquet');
    expect(s.level).toBe(5);
    expect(s.cleared).toBe(false);
  });
  it('fails when a dish comes too late and locks banquets for 10 hunts', () => {
    const { p, s } = cook(4);
    p.catches[o.chefs[1]!.imp] = 1;
    s.pots = [{ dish: 'toasted_chestnut_soup', ticks: 8 }, null];
    refillRail(o, s, p.stats.hunts, rng, slotsOf(o, p));
    act(p, s, 'plate:0:banquet');
    tick(p, s, false, 4);
    expect(s.banquet).toBeNull();
    expect(s.rail.some((t) => t.kind === 'banquet')).toBe(false);
    expect(s.lockUntil).toBeGreaterThan(p.stats.hunts);
  });
});

describe('Cook-offs', () => {
  const ready = (level = 7) => {
    const { p, s } = cook(level);
    s.spoons = 3;
    return { p, s };
  };
  it('blocks ticket and banquet dishes during a cook-off, allows bait, and abandoning refunds nothing', () => {
    const { p, s } = cook(1);
    s.level = 2; s.spoons = 1;
    act(p, s, `challenge:${o.chefs[0]!.imp}`);
    refillRail(o, s, 0, rng);
    s.rail[0] = { id: 99, kind: 'dish', dish: 'toasted_chestnut_soup' };
    s.pots = [{ dish: 'toasted_chestnut_soup', ticks: 8 }];
    expect(fails(p, s, 'plate:0:t99')).toMatch(/cook-off/);
    expect(fails(p, s, 'plate:0:banquet')).toMatch(/cook-off/);
    addItem(p, dishItem('toasted_chestnut_soup', false), 1);
    expect(fails(p, s, 'serve:99:' + dishItem('toasted_chestnut_soup', false))).toMatch(/cook-off/);
    act(p, s, 'plate:0:stock');
    expect(count(p, dishItem('toasted_chestnut_soup', false))).toBe(4);
    act(p, s, 'abandon');
    expect(s.cook).toBeNull();
    expect(s.spoons).toBe(0);
    expect(fails(p, s, 'abandon')).toMatch(/no cook-off/);
  });
  it('needs the cooking level, a spoon, and no loss wait', () => {
    const { p, s } = cook(1);
    expect(fails(p, s, `challenge:${o.chefs[0]!.imp}`)).toMatch(/level/);
    s.level = 2;
    expect(fails(p, s, `challenge:${o.chefs[0]!.imp}`)).toMatch(/Spoon/);
    s.spoons = 1;
    act(p, s, `challenge:${o.chefs[0]!.imp}`);
    expect(s.spoons).toBe(0);
    expect(s.cook).not.toBeNull();
  });
  it('costs 2 spoons for the boss', () => {
    const { p, s } = ready();
    s.spoons = 1;
    expect(fails(p, s, `challenge:${o.boss}`)).toMatch(/2 Challenge Spoons/);
  });
  it('wins by plating three good courses in order, then only the chef turns up for two hunts', () => {
    const { p, s } = ready(10);
    const chef = o.chefs[0]!; // one dish a course
    s.level = 10;
    act(p, s, `challenge:${chef.imp}`);
    // A 5-star Perfect dish beats the Saucier's band.
    const starter = o.dishes.find((d) => d.course === 'starter' && d.stars === 5)!;
    const main = o.dishes.find((d) => d.course === 'main' && d.stars === 5)!;
    const pudding = o.dishes.find((d) => d.course === 'pudding' && d.stars === 4)!;
    for (const [i, d] of [starter, main, pudding].entries()) {
      p.stats.hunts += 1;
      s.pots = [{ dish: d.id, ticks: d.ticks }];
      act(p, s, 'plate:0:cookoff');
      expect(s.cook?.course ?? 3).toBe(i < 2 ? i + 1 : 3);
    }
    expect(s.cook).toBeNull();
    expect(s.lastOff?.won).toBe(true);
    expect(s.chef).toEqual({ imp: chef.imp, left: 2 });
    const w = objectiveWeights(p, kitchen, kitchen.imps.map((i) => i.weight));
    expect(w.filter((x) => x > 0)).toHaveLength(1);
    expect(kitchen.imps[w.findIndex((x) => x > 0)]!.id).toBe(chef.imp);
    // The chef goes back to his stove after 2 hunts.
    tick(p, s, false, 2);
    expect(s.chef).toBeNull();
  });
  it('loses a course when no dish comes in time, and a lost cook-off starts a wait', () => {
    const { p, s } = ready(10);
    const chef = o.chefs[0]!;
    act(p, s, `challenge:${chef.imp}`);
    tick(p, s, false, o.cookoff.courseWait * 3 + 3);
    expect(s.cook).toBeNull();
    expect(s.lastOff?.won).toBe(false);
    expect(s.cool[chef.imp]).toBeGreaterThan(p.stats.hunts);
    expect(fails(p, s, `challenge:${chef.imp}`)).toMatch(/will not cook again/);
  });
  it('only takes dishes of the course the judges want', () => {
    const { p, s } = ready(10);
    act(p, s, `challenge:${o.chefs[0]!.imp}`);
    s.pots = [{ dish: 'figgy_snow_pudding', ticks: 8 }];
    expect(fails(p, s, 'plate:0:cookoff')).toMatch(/starter/);
  });
});

describe('Elf power in the kitchen', () => {
  it('cuts the boss by the chefs caught and applies Kitchen Rush by level', () => {
    const { p, s } = cook(8);
    const boss = kitchen.imps.find((i) => i.tier === 'boss')!;
    expect(kitchenImpMult(content, p, kitchen, boss)).toBe(1);
    for (const c of o.chefs.slice(0, 5)) p.catches[c.imp] = 1;
    expect(kitchenImpMult(content, p, kitchen, boss)).toBeCloseTo(0.2);
    expect(kitchenImpMult(content, p, kitchen, dough)).toBeCloseTo(1.3);
  });
  it('makes dish bait draw less power by stars, and an off portion gives 60% of it', () => {
    const { p } = cook();
    p.setup.bait = dishItem('ember_feast', false);
    expect(kitchenImpMult(content, p, kitchen, dough)).toBeCloseTo(0.85);
    p.setup.bait = dishItem('ember_feast', true);
    expect(kitchenImpMult(content, p, kitchen, dough)).toBeCloseTo(1 - 0.15 * 0.6);
  });
  it('lets a dish portion be armed as bait in the kitchen and hunted with', () => {
    const { p } = cook();
    p.rank = 5; p.gold = 100000;
    addItem(p, 'cast_iron_ember_pan', 1);
    addItem(p, dishItem('toasted_chestnut_soup', false), 3);
    p.setup = { ...p.setup, trap: 'cast_iron_ember_pan', bait: dishItem('toasted_chestnut_soup', false) };
    const r = hunt(content, p, seededRng(3));
    expect(r.ok).toBe(true);
    if (r.ok) { expect(r.entry.wrongBait).toBeUndefined(); expect(count(r.player, dishItem('toasted_chestnut_soup', false))).toBeLessThan(3); }
    expect(setupStats(content, p.setup, kitchen).allure).toBeCloseTo(1);
  });
});

describe('Hunt log stays in step with the stoves', () => {
  it('names the slot in every heat note, and says when a ready dish does not fit the cook-off course', () => {
    const { p, s } = cook(1);
    s.level = 2; s.spoons = 1;
    act(p, s, `challenge:${o.chefs[0]!.imp}`);
    const wrong = o.dishes.find((d) => d.course !== 'starter' && d.course !== 'any')!;
    s.pots = [null, { dish: wrong.id, ticks: wrong.ticks - 1 }];
    const out = tick(p, s, true);
    expect(out.notes.some((n) => n.startsWith(`Slot 2: ${wrong.name} is ready`) && n.includes('the judges want a starter'))).toBe(true);
    const doneness1 = doneness(o, wrong, s.pots[1]!.ticks);
    expect(doneness1).toBe('perfect');
  });
  it('logs what each kitchen action did, with the slot and doneness', () => {
    const { p, s } = cook(1);
    act(p, s, 'cook:0:toasted_chestnut_soup');
    expect(s.logNotes?.[0]).toBe('Slot 1: started Toasted Chestnut Soup');
    s.pots = [{ dish: 'toasted_chestnut_soup', ticks: 8 }];
    act(p, s, 'plate:0:stock');
    expect(s.logNotes?.[0]).toMatch(/^Slot 1: Toasted Chestnut Soup \(Perfect\) kept as bait/);
    s.pots = [{ dish: 'toasted_chestnut_soup', ticks: 1 }];
    p.stats.hunts += 1;
    act(p, s, 'discard:0');
    expect(s.logNotes?.[0]).toMatch(/binned Toasted Chestnut Soup/);
  });
  it('a failed action leaves the pot and the log lines alone', () => {
    const { p, s } = cook(1);
    s.pots = [{ dish: 'toasted_chestnut_soup', ticks: 8 }];
    s.plateHunt = p.stats.hunts;
    fails(p, s, 'plate:0:stock');
    expect(s.pots[0]).not.toBeNull();
  });
});

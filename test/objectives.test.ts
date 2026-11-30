import { describe, expect, it } from 'vitest';
import { hunt } from '../src/engine/hunt.js';
import { huntOdds } from '../src/engine/odds.js';
import { objectiveAction } from '../src/engine/objectives.js';
import { newPlayer, type PlayerState } from '../src/engine/player.js';
import { content, scripted, withAllure } from './helpers.js';

const at = (location: string, setup: Partial<PlayerState['setup']> = {}, inventory: Record<string, number> = {}): PlayerState => {
  const p = newPlayer(content);
  const here = content.locations.find((l) => l.id === location)!;
  // Each area only works with its own bait: arm it by default.
  const own = Object.fromEntries((here.baits ?? []).map((b) => [b, 100]));
  return {
    ...p, rank: 4, points: 50_000, gold: 10_000, location,
    unlocked: content.locations.map((l) => l.id),
    setup: { ...p.setup, bait: here.baits?.[0] ?? p.setup.bait, ...setup },
    inventory: { ...p.inventory, stale_cookie: 100, jack_in_the_box: 1, star_lantern: 1, icicle_jar: 1, ...own, ...inventory },
  };
};
const ok = (r: ReturnType<typeof hunt>) => {
  if (!r.ok) throw new Error(r.error);
  return r;
};
// Allure is made neutral (every bait rated 1, no gear bonus) so these read the plain bait weights.
const encounter = (p: PlayerState, bait: string) => {
  const setup = { ...p.setup, bait };
  return Object.fromEntries(huntOdds(withAllure(1), setup, p.location).imps.map((o) => [o.imp.id, o.encounter]));
};

describe('Wrapping Room bait ladder', () => {
  it('shop bait only draws the commons', () => {
    const e = encounter(at('wrapping_room'), 'glitter_gumdrop');
    expect(e.glitterbug).toBe(0);
    expect(e.spoolwick).toBe(0);
    expect(e.madame_shredwell).toBe(0);
  });
  it('Fruitcake cannot skip the ladder', () => {
    expect(encounter(at('wrapping_room'), 'fruitcake').madame_shredwell).toBe(0);
  });
  it('Ribbon Candy draws the rare and mini boss, and only Bonbons draw Madame Shredwell', () => {
    const candy = encounter(at('wrapping_room'), 'ribbon_candy');
    expect(candy.glitterbug).toBeCloseTo(0.3);
    expect(candy.spoolwick).toBeCloseTo(0.2);
    expect(candy.madame_shredwell).toBe(0);
    expect(encounter(at('wrapping_room'), 'golden_bow_bonbon').madame_shredwell).toBeCloseTo(0.5);
  });
});

describe('Toy Workshop order board', () => {
  // Rolls: pick, catch, [loot...]. 0 picks the first imp and catches it.
  it('fills the order of the armed trap\'s type with every catch, in any order', () => {
    const r = ok(hunt(content, at('toy_workshop', { trap: 'jack_in_the_box' }), scripted(0, 0, 0, 0, 0.99)));
    expect(r.player.objectives?.toy_workshop).toMatchObject({ type: 'order_board', progress: { clockwork: 1, starlight: 0, frost: 0 } });
    expect(r.entry.objective?.notes[0]).toMatch(/Clockwork order 1 of 3/);
    const other = ok(hunt(content, { ...r.player, setup: { ...r.player.setup, trap: 'star_lantern' } }, scripted(0, 0, 0, 0, 0.99)));
    expect(other.player.objectives?.toy_workshop).toMatchObject({ progress: { clockwork: 1 } });
    expect(other.entry.objective?.notes[0]).toMatch(/Starlight order 1 of 3/);
  });

  it('pays a Triple Crate when all three types have finished an order, and upgrades an old saved board', () => {
    let p = at('toy_workshop', { trap: 'jack_in_the_box' });
    for (const trap of ['jack_in_the_box', 'star_lantern', 'icicle_jar'] as const) {
      p = { ...p, setup: { ...p.setup, trap } };
      for (let i = 0; i < 3; i++) p = ok(hunt(content, p, scripted(0, 0, 0, 0, 0, 0, 0, 0))).player;
    }
    expect(p.objectives?.toy_workshop).toMatchObject({ ordersDone: 3, finished: [] });
    expect(p.gold).toBeGreaterThanOrEqual(3 * 400 + 800);
    const old = { ...p, objectives: { toy_workshop: { type: 'order_board', slots: ['frost'], filled: 0, rush: false, ordersDone: 4, rushReady: true } } } as unknown as typeof p;
    const r = ok(hunt(content, old, scripted(0, 0, 0, 0, 0.99)));
    expect(r.player.objectives?.toy_workshop).toMatchObject({ ordersDone: 4, rushReady: true, rushLeft: 0 });
  });

  it('pays a Toy Crate per order and sends the mini boss every third order, then a Rush order brings the boss', () => {
    let p = at('toy_workshop', { trap: 'jack_in_the_box', bait: 'peppermint_bark' });
    const gold0 = p.gold;
    for (let i = 0; i < 9; i++) p = ok(hunt(content, p, scripted(0, 0, 0, 0, 0, 0, 0, 0, 0, 0))).player;
    const s = p.objectives?.toy_workshop;
    expect(s).toMatchObject({ ordersDone: 3, rushReady: true, forced: 'hammerhand' });
    expect(p.gold).toBeGreaterThan(gold0 + 3 * 400);
    expect(p.inventory.peppermint_bark).toBe(100 - 9 + 15); // 100 owned, 9 hunts used, 3 crates of 5

    // The next attracted imp is Hammerhand, whatever the pick roll says.
    const inspect = ok(hunt(content, p, scripted(0, 0.5, 0.99, 0.99)));
    expect(inspect.entry.imp).toBe('hammerhand');
    expect(inspect.player.objectives?.toy_workshop?.forced).toBeUndefined();

    const rush = objectiveAction(content, inspect.player, 'rush_order', scripted(0));
    if (!rush.ok) throw new Error(rush.error);
    expect(rush.player.objectives?.toy_workshop).toMatchObject({ rushLeft: 5, rushReady: false });
    let q = rush.player;
    for (let i = 0; i < 5; i++) q = ok(hunt(content, q, scripted(0, 0, 0, 0, 0, 0, 0))).player;
    expect(q.objectives?.toy_workshop).toMatchObject({ forced: 'general_grimbolt', rushLeft: 0 });
    expect(ok(hunt(content, q, scripted(0, 0.1, 0.99, 0.99))).entry.imp).toBe('general_grimbolt');
  });

  it('never draws Hammerhand or General Grimbolt on their own', () => {
    const e = encounter(at('toy_workshop'), 'peppermint_bark');
    expect(e.hammerhand).toBe(0);
    expect(e.general_grimbolt).toBe(0);
  });
});

describe('Reindeer Stables sleigh run', () => {
  const start = (p: PlayerState) => {
    const r = objectiveAction(content, p, 'start_run', scripted(0));
    if (!r.ok) throw new Error(r.error);
    return r.player;
  };

  it('counts every hunt, quiet ones included, and pays for the work done when time runs out', () => {
    let p = start({ ...at('reindeer_stables', {}, { hot_cocoa: 100 }), gold: 1_000_000 });
    expect(objectiveAction(content, p, 'start_run', scripted(0)).ok).toBe(false);
    for (let i = 0; i < 39; i++) p = ok(hunt(content, p, scripted(0.999))).player;
    expect(p.objectives?.reindeer_stables).toMatchObject({ active: true, left: 1, readiness: 0 });
    // a common catch adds 5, then the run ends at 5 Readiness: 50 gold
    const gold = p.gold;
    const last = ok(hunt(content, p, scripted(0, 0, 0, 0.99)));
    expect(last.player.objectives?.reindeer_stables).toMatchObject({ active: false, readiness: 5 });
    // the catch pays its full 1,643 gold while the run is on, plus 150 for the work done
    expect(last.player.gold - gold).toBe(1643 + 150);
  });

  it('a budget bait on a run draws the thief on every escape, premium bait does not, and a run can be abandoned', () => {
    let p = start({ ...at('reindeer_stables'), gold: 5000 });
    const gold = p.gold;
    const r = ok(hunt(content, p, scripted(0.999)));
    expect(r.entry.thief).toBe(4000);
    expect(r.entry.pillage?.gold).toBe(4000);
    expect(r.player.gold).toBe(gold - 4000);
    // a catch is never robbed, and neither is a run hunted with premium bait
    expect(ok(hunt(content, p, scripted(0, 0, 0, 0.99))).entry.thief).toBeUndefined();
    const hot = start({ ...at('reindeer_stables', { bait: 'hot_cocoa' }, { hot_cocoa: 10 }), gold: 5000 });
    expect(ok(hunt(content, hot, scripted(0.999))).entry.thief).toBeUndefined();
    p = r.player;
    p.objectives!.reindeer_stables = { type: 'sleigh_run', active: true, left: 20, readiness: 60, launches: 1 };
    const after = objectiveAction(content, p, 'abandon_run', scripted(0));
    if (!after.ok) throw new Error(after.error);
    expect(after.player.objectives?.reindeer_stables).toMatchObject({ active: false, readiness: 0, launches: 1 });
    expect(objectiveAction(content, after.player, 'abandon_run', scripted(0)).ok).toBe(false);
    expect(objectiveAction(content, after.player, 'start_run', scripted(0)).ok).toBe(true);
  });

  it('escaped thieves take Readiness', () => {
    const p = start(at('reindeer_stables'));
    p.objectives!.reindeer_stables = { type: 'sleigh_run', active: true, left: 30, readiness: 20, launches: 0 };
    // Bell Thief is the second imp: weights 36 + 30 of 91
    const r = ok(hunt(content, p, scripted(0.5, 0.999, 0.999)));
    expect(r.entry.imp).toBe('bell_thief');
    expect(r.player.objectives?.reindeer_stables).toMatchObject({ readiness: 12 });
    expect(r.entry.objective?.notes).toContain('Readiness 20 → 12');
  });

  it('the first launch pays out but Cinderhoof only comes after the second', () => {
    const p = start(at('reindeer_stables'));
    p.objectives!.reindeer_stables = { type: 'sleigh_run', active: true, left: 10, readiness: 98, launches: 0 };
    const r = ok(hunt(content, p, scripted(0, 0, 0, 0.99)));
    expect(r.player.objectives?.reindeer_stables).toMatchObject({ active: false, launches: 1 });
    expect(r.player.objectives?.reindeer_stables?.forced).toBeUndefined();
    expect(r.entry.objective?.gold).toBe(8000);
  });

  it('launches at 100 Readiness, pays out and sends Cinderhoof', () => {
    const p = start(at('reindeer_stables'));
    p.objectives!.reindeer_stables = { type: 'sleigh_run', active: true, left: 10, readiness: 98, launches: 1 };
    const r = ok(hunt(content, p, scripted(0, 0, 0, 0.99)));
    expect(r.player.objectives?.reindeer_stables).toMatchObject({ active: false, launches: 2, forced: 'cinderhoof' });
    expect(r.player.inventory.silver_sleighbell).toBe(1);
    expect(r.entry.objective?.gold).toBe(8000);
    expect(r.entry.objective?.sleigh).toMatchObject({ result: 'launch', launches: 2, boss: 'Cinderhoof', gold: 8000 });
    expect(r.entry.objective?.notes.join(' ')).not.toMatch(/launches/i);
    expect(objectiveAction(content, r.player, 'start_run', scripted(0)).ok).toBe(false);
    const boss = ok(hunt(content, r.player, scripted(0, 0, 0.999, 0.999)));
    expect(boss.entry.imp).toBe('cinderhoof');
    expect(boss.player.objectives?.reindeer_stables?.forced).toBeUndefined();
  });

  it('draws Antler Ripper only during a run from 50 Readiness, and never Cinderhoof on its own', () => {
    const p = start(at('reindeer_stables'));
    expect(encounter(p, 'hot_cocoa').antler_ripper).toBe(0);
    expect(encounter(p, 'hot_cocoa').cinderhoof).toBe(0);
    p.objectives!.reindeer_stables = { type: 'sleigh_run', active: true, left: 10, readiness: 50, launches: 0 };
    // huntOdds shows plain weights; the hunt applies the run's weights, so roll into the mini boss slot
    const r = ok(hunt(content, p, scripted(0.99, 0.999, 0.999)));
    expect(r.entry.imp).toBe('antler_ripper');
  });
});

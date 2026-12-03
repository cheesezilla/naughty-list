import { describe, expect, it } from 'vitest';
import {
  addItem, rollOffers, attunementOf, tankLevel, startAir, missCost, moduleLoot, count, depthCap, diveAction, diveAfterHunt, freshPhaseState, grantKeys, hunt, newPlayer, phaseWeights, phaseFx, seededRng, stowLoot,
  type DiveObjective, type DiveState, type PlayerState,
} from '../src/engine/index.js';
import { content } from './helpers.js';

const vault = content.locations.find((l) => l.id === 'sunken_bell_vault')!;
const o = vault.objective as DiveObjective;
const rng = seededRng(7);

function diver(routes: ('tide' | 'carol')[] = ['tide']): { p: PlayerState; s: DiveState } {
  const p = newPlayer(content);
  p.rank = 7;
  p.location = vault.id;
  p.unlocked = content.locations.map((l) => l.id);
  for (const r of routes) p.catches[o.routes[r][0]!] = 1;
  const s = freshPhaseState(o) as DiveState;
  s.tank = o.tank.length - 1; // full tank unless a test says otherwise
  p.objectives = { ...p.objectives, [vault.id]: s };
  return { p, s };
}
const notes = () => ({ notes: [] as string[] });
const hunts = (p: PlayerState, s: DiveState, n: number) => { const out = notes(); for (let i = 0; i < n; i++) diveAfterHunt(content, p, vault, o, s, out, rng); return out; };

describe('Dive attunement', () => {
  it('is set by the route boss you caught, and both routes give the most', () => {
    const none = newPlayer(content);
    expect(attunementOf(o, none)).toBeNull();
    expect(attunementOf(o, diver(['tide']).p)).toBe('tide');
    expect(attunementOf(o, diver(['carol']).p)).toBe('carol');
    const both = diver(['tide', 'carol']).p;
    expect(attunementOf(o, both)).toBe('both');
    expect(o.attune.both.air).toBeGreaterThanOrEqual(o.attune.tide.air);
    expect(o.attune.both.air).toBeGreaterThan(o.attune.carol.air);
    expect(o.attune.both.keep).toBeGreaterThan(o.attune.tide.keep);
    expect(depthCap(o, both)).toBe(o.attune.both.maxDepth);
    expect(depthCap(o, both)).toBeGreaterThan(depthCap(o, diver(['tide']).p));
  });
  it('lets either route boss drop the Sunken Bell Key', () => {
    const p = newPlayer(content);
    p.catches.chief_scaldwick = 1;
    grantKeys(content, p);
    expect(p.keys).toContain('sunken_bell_key');
  });
  it('gives the routes different perks', () => {
    const tide = diver(['tide']);
    expect(diveAction(content, tide.p, o, tide.s, 'dive_1', rng).ok).toBe(true);
    tide.s.run!.node = 'wreck';
    expect(phaseFx(tide.p, vault, 'tide').power).toBeCloseTo(1.15);
    expect(phaseFx(tide.p, vault, 'carol').luck).toBe(1);
    const carol = diver(['carol']);
    diveAction(content, carol.p, o, carol.s, 'dive_1', rng);
    expect(carol.s.run!.air).toBe(o.attune.carol.air);
    expect(phaseFx(carol.p, vault, 'carol').luck).toBeCloseTo(1.25);
  });
});

describe('Dive runs', () => {
  it('needs an attunement and a depth you have reached, and rests after surfacing', () => {
    const blank = newPlayer(content);
    blank.location = vault.id;
    const s0 = freshPhaseState(o) as DiveState;
    expect(diveAction(content, blank, o, s0, 'dive_1', rng).ok).toBe(false);
    const { p, s } = diver();
    expect(diveAction(content, p, o, s, 'dive_2', rng).ok).toBe(false);
    expect(diveAction(content, p, o, s, 'dive_1', rng).ok).toBe(true);
    expect(s.run!.air).toBe(o.attune.tide.air);
    expect(s.run!.offer.length).toBe(o.offers);
    expect(diveAction(content, p, o, s, 'surface', rng).ok).toBe(true);
    expect(s.rest).toBe(o.rest.surface);
    expect(diveAction(content, p, o, s, 'dive_1', rng).ok).toBe(false);
    hunts(p, s, o.rest.surface);
    expect(diveAction(content, p, o, s, 'dive_1', rng).ok).toBe(true);
  });
  it('uses one air a hunt and goes a depth down every leg, unlocking depths for good', () => {
    const { p, s } = diver();
    diveAction(content, p, o, s, 'dive_1', rng);
    hunts(p, s, o.legHunts);
    expect(s.run!.depth).toBe(2);
    expect(s.run!.air).toBe(o.attune.tide.air - o.legHunts);
    expect(s.deepest).toBe(2);
    expect(s.run!.hunts).toBe(0);
    diveAction(content, p, o, s, 'surface', rng);
    s.rest = 0;
    diveAction(content, p, o, s, 'dive_2', rng);
    expect(s.run!.depth).toBe(2);
  });
  it('costs 1 air for a catch and the route\'s miss cost for an escape, less for Carol', () => {
    for (const [k, routes] of [['tide', ['tide']], ['carol', ['carol']]] as const) {
      const { p, s } = diver([...routes]);
      diveAction(content, p, o, s, 'dive_1', rng);
      const out = notes();
      diveAfterHunt(content, p, vault, o, s, out, rng, true);
      expect(s.run!.air).toBe(o.attune[k].air - 1);
      diveAfterHunt(content, p, vault, o, s, out, rng, false);
      expect(s.run!.air).toBe(o.attune[k].air - 1 - o.attune[k].missAir);
    }
    expect(o.attune.tide.missAir).toBeGreaterThan(1);
    expect(o.attune.carol.missAir).toBeLessThan(o.attune.tide.missAir);
  });
  it('upgrades the air tank with Air Modules at the Landing, each level costing more', () => {
    const { p, s } = diver(['tide']);
    s.tank = 0;
    const a = o.attune.tide;
    expect(startAir(o, a, s)).toBeLessThan(a.air / 2);
    const costs = o.tank.slice(1).map((l) => l.modules);
    expect(costs).toEqual([...costs].sort((x, y) => x - y));
    expect(diveAction(content, p, o, s, 'upgrade', rng).ok).toBe(false);
    addItem(p, o.modules.item, costs[0]! - 1);
    expect(diveAction(content, p, o, s, 'upgrade', rng).ok).toBe(false);
    addItem(p, o.modules.item, 1);
    expect(diveAction(content, p, o, s, 'upgrade', rng).ok).toBe(true);
    expect(tankLevel(s)).toBe(1);
    expect(count(p, o.modules.item)).toBe(0);
    expect(startAir(o, a, s)).toBeGreaterThan(Math.round(a.air * o.tank[0]!.share));
    diveAction(content, p, o, s, 'dive_1', rng);
    addItem(p, o.modules.item, 99);
    expect(diveAction(content, p, o, s, 'upgrade', rng).ok).toBe(false); // not mid-dive
    s.run = null;
    s.tank = o.tank.length - 1;
    expect(startAir(o, a, s)).toBe(a.air);
    expect(diveAction(content, p, o, s, 'upgrade', rng).ok).toBe(false); // already full
  });
  it('drops more Air Modules deeper down and from rarer elves, and only on a dive', () => {
    const { s } = diver(['tide']);
    expect(moduleLoot(o, s, 'common')).toBeNull();
    s.run = { depth: 1, air: 10, hunts: 0, legs: 0, node: null, charted: false, offer: [], ahead: [], salvage: {} };
    const shallow = moduleLoot(o, s, 'common')!.chance;
    s.run.depth = 5;
    expect(moduleLoot(o, s, 'common')!.chance).toBeGreaterThan(shallow);
    expect(moduleLoot(o, s, 'rare')!.chance).toBeGreaterThan(moduleLoot(o, s, 'common')!.chance);
  });
  it('makes an escape cost more air the deeper the dive', () => {
    const a = o.attune.tide;
    expect(missCost(o, a, 1)).toBe(a.missAir);
    expect(missCost(o, a, 5)).toBeGreaterThan(missCost(o, a, 2));
    expect(missCost(o, a, 6)).toBeGreaterThanOrEqual(missCost(o, a, 5));
  });
  it('picks a node before a leg and not in the middle of one', () => {
    const { p, s } = diver();
    diveAction(content, p, o, s, 'dive_1', rng);
    s.run!.offer = [{ id: 'reef' }, { id: 'wreck' }, { id: 'pocket' }];
    expect(diveAction(content, p, o, s, 'node_3', rng).ok).toBe(false);
    expect(diveAction(content, p, o, s, 'node_2', rng).ok).toBe(true);
    expect(s.run!.air).toBe(o.attune.tide.air + o.attune.tide.pocketAir);
    expect(diveAction(content, p, o, s, 'node_0', rng).ok).toBe(false);
    hunts(p, s, 1);
    expect(diveAction(content, p, o, s, 'surface', rng).ok).toBe(false);
  });
  it('rides a Current: free for Tide, three air for Carol', () => {
    const t = diver(['tide']);
    diveAction(content, t.p, o, t.s, 'dive_1', rng);
    t.s.run!.offer = [{ id: 'current' }, { id: 'reef' }];
    diveAction(content, t.p, o, t.s, 'node_0', rng);
    expect(t.s.run!.depth).toBe(2);
    expect(t.s.run!.air).toBe(o.attune.tide.air - o.attune.tide.currentCost);
    const c = diver(['carol']);
    diveAction(content, c.p, o, c.s, 'dive_1', rng);
    c.s.run!.offer = [{ id: 'current' }];
    diveAction(content, c.p, o, c.s, 'node_0', rng);
    expect(c.s.run!.air).toBe(o.attune.carol.air - 3);
  });
  it('pays a charted wreck its find at the end of the leg, into the salvage', () => {
    const { p, s } = diver();
    s.deepest = 3;
    p.inventory.brass_ships_whistle = 1;
    diveAction(content, p, o, s, 'dive_3', rng);
    s.run!.offer = [{ id: 'wreck', charted: true }];
    diveAction(content, p, o, s, 'node_0', rng);
    hunts(p, s, o.legHunts);
    expect(s.run!.salvage.tideline_chart).toBe(1);
    expect(count(p, 'tideline_chart')).toBe(0);
    diveAction(content, p, o, s, 'surface', rng);
    expect(count(p, 'tideline_chart')).toBe(1);
  });
  it('charts Bell Chambers more often than Wrecks, and only from the depth of the first find', () => {
    const both = diver(['tide', 'carol']).p;
    const rate = (id: string) => {
      let n = 0, hit = 0;
      for (let i = 0; i < 4000; i++) for (const x of rollOffers(o, both, 4, seededRng(i))) if (x.id === id) { n++; if (x.charted) hit++; }
      return hit / n;
    };
    expect(rate('chamber')).toBeGreaterThan(0.15);
    expect(rate('chamber')).toBeLessThan(0.25);
    expect(rate('chamber')).toBeGreaterThan(rate('wreck') * 1.5);
    expect(rollOffers(o, both, 4, seededRng(1)).some((x) => x.id !== 'wreck' && x.id !== 'chamber' && x.charted)).toBe(false);
  });
  it('holds loot as salvage on a dive and in the inventory at the Landing', () => {
    const { p, s } = diver();
    expect(stowLoot(content, p, vault, 'sunken_bronze', 2)).toBe(false);
    diveAction(content, p, o, s, 'dive_1', rng);
    expect(stowLoot(content, p, vault, 'sunken_bronze', 2)).toBe(true);
    expect(count(p, 'sunken_bronze')).toBe(0);
    diveAction(content, p, o, s, 'surface', rng);
    expect(count(p, 'sunken_bronze')).toBe(2);
  });
  it('blacks out when the air runs out and loses part of the salvage (less with both routes)', () => {
    const lose = (routes: ('tide' | 'carol')[]) => {
      const { p, s } = diver(routes);
      diveAction(content, p, o, s, 'dive_1', rng);
      s.run!.salvage = { sunken_bronze: 40 };
      s.run!.air = 1;
      const out = hunts(p, s, 1);
      expect(s.run).toBeNull();
      expect(s.rest).toBe(o.rest.blackout);
      expect(out.notes.join(' ')).toContain('Out of air');
      return count(p, 'sunken_bronze');
    };
    expect(lose(['tide'])).toBe(20);
    expect(lose(['tide', 'carol'])).toBe(30);
  });
  it('only meets dive-only elves in their node, and the Admirals only with their lures', () => {
    const { p, s } = diver();
    const w = () => phaseWeights(p, vault, vault.imps.map((i) => i.weight));
    const at = (id: string) => vault.imps.findIndex((i) => i.id === id);
    expect(w()[at('whirlpool_kelpie_imp')]).toBe(0);
    diveAction(content, p, o, s, 'dive_1', rng);
    s.run!.offer = [{ id: 'reef' }];
    diveAction(content, p, o, s, 'node_0', rng);
    expect(w()[at('whirlpool_kelpie_imp')]).toBeGreaterThan(0);
    expect(w()[at('abyssal_crown_crab')]).toBe(0);
    expect(vault.imps.find((i) => i.id === 'admiral_brimwake')!.weight).toBe(0);
  });
  it('draws Gleamtusk only with his flare armed in the Admiral\'s Lair, offered at depth 5 and nowhere else', () => {
    for (const depth of [1, 2, 3, 4, 6]) {
      for (let i = 0; i < 40; i++) expect(rollOffers(o, diver(['tide', 'carol']).p, depth, seededRng(i)).some((n) => n.id === 'lair')).toBe(false);
    }
    expect([...Array(60).keys()].some((i) => rollOffers(o, diver().p, 5, seededRng(i)).some((n) => n.id === 'lair'))).toBe(true);
    const fight = (node: string | null, flare: boolean, seed: number) => {
      const { p, s } = diver();
      s.deepest = 5;
      diveAction(content, p, o, s, 'dive_5', rng);
      s.run!.offer = [{ id: node ?? 'reef' }];
      if (node) diveAction(content, p, o, s, 'node_0', rng);
      p.inventory.admirals_signal_flare = 2;
      p.setup.bait = flare ? 'admirals_signal_flare' : 'bell_rope_biscuit';
      p.inventory.bell_rope_biscuit = 10;
      const r = hunt(content, p, seededRng(seed));
      return r.ok ? r.entry.imp : null;
    };
    for (let seed = 1; seed <= 10; seed++) {
      expect(fight('lair', true, seed)).toBe('admiral_brimwake');
      expect(fight('lair', false, seed)).not.toBe('admiral_brimwake');
      expect(fight('reef', true, seed)).not.toBe('admiral_brimwake');
      expect(fight(null, true, seed)).not.toBe('admiral_brimwake');
    }
  });
  it('banks hunt loot into the dive bag through hunt()', () => {
    const { p, s } = diver();
    diveAction(content, p, o, s, 'dive_1', rng);
    p.inventory.bell_rope_biscuit = 50;
    p.setup.bait = 'bell_rope_biscuit';
    let q = p;
    for (let i = 0; i < 4; i++) {
      const r = hunt(content, q, seededRng(i + 3), 0, { reward: 1, odds: true });
      if (!r.ok) throw new Error('hunt');
      q = r.player;
    }
    const run = (q.objectives![vault.id] as DiveState).run!;
    expect(Object.values(run.salvage).reduce((a, b) => a + b, 0)).toBeGreaterThan(0);
    expect(count(q, 'abyssal_pearl_dust') + count(q, 'sunken_bronze') + count(q, 'echoing_conch')).toBe(0);
  });
});

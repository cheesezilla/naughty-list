import type { Content, Fx, Location, Objective } from '../content/schema.js';
import { addItem, bump, count, type ActionResult, type PlayerState } from './player.js';
import { itemOfKind, gameData } from './data.js';
import type { Rng } from './rng.js';

/** The Sunken Bell-Vault's loop: dives with air, legs, nodes, salvage and a Dive Attunement set by the route you finished. */
export type DiveObjective = Extract<Objective, { type: 'dive' }>;
export type Attune = DiveObjective['attune']['tide'];
export type AttuneKey = 'tide' | 'carol' | 'both';

/** A node on offer before a leg; a wreck can be Charted (it holds a find at the end of its leg). */
export interface DiveOffer { id: string; charted?: boolean }

/** A dive in progress. */
export interface DiveRun {
  depth: number;
  air: number;
  /** Hunts done in the current leg. */
  hunts: number;
  /** Legs done this dive. */
  legs: number;
  /** The chosen node for the current leg; null while the diver is still choosing (hunts then drift). */
  node: string | null;
  charted: boolean;
  offer: DiveOffer[];
  /** The next leg's offers, already rolled (shown to a diver who can scout). */
  ahead: DiveOffer[];
  /** Loot found on this dive. It is only safe once the diver surfaces. */
  salvage: Record<string, number>;
}

export interface DiveState {
  type: 'dive';
  /** Deepest depth reached, for good. */
  deepest: number;
  run: DiveRun | null;
  /** Hunts at the Landing before the next dive. */
  rest: number;
  dives: number;
  /** Air-tank level (0-based), bought with Air Modules at the Landing. */
  tank?: number;
  blackouts: number;
  forced?: string;
}

export const freshDiveState = (): DiveState => ({ type: 'dive', deepest: 1, run: null, rest: 0, dives: 0, blackouts: 0 });

/** Which route(s) the player has finished: a Tide route boss or a Carol route boss caught. Null when neither. */
export function attunementOf(o: DiveObjective, p: PlayerState): AttuneKey | null {
  const caught = (ids: string[]) => ids.some((b) => (p.catches[b] ?? 0) > 0);
  const tide = caught(o.routes.tide);
  const carol = caught(o.routes.carol);
  return tide && carol ? 'both' : tide ? 'tide' : carol ? 'carol' : null;
}
/** Air-tank level (0-based). */
export const tankLevel = (s: DiveState): number => s.tank ?? 0;
/** Air a dive starts with: the route's tank times the tank level's share. */
export const startAir = (o: DiveObjective, a: Attune, s: DiveState): number => Math.max(1, Math.round(a.air * o.tank[Math.min(tankLevel(s), o.tank.length - 1)]!.share));
/** Air Modules the next tank level costs, or null at the top. */
export const nextTankCost = (o: DiveObjective, s: DiveState): number | null => o.tank[tankLevel(s) + 1]?.modules ?? null;
/**
 * The Air Module drop of a caught elf on a dive, as a loot entry for the normal loot roll (so Wreck, Bell Chamber and charm loot boosts count).
 * Null at the Landing or when the tier never drops one.
 */
export function moduleLoot(o: DiveObjective, s: DiveState, tier: string): { item: string; chance: number; amount?: number; phases?: string[] } | null {
  if (!s.run) return null;
  const mult = o.modules.tierMult[tier] ?? 0;
  const base = o.modules.chance[Math.min(s.run.depth, o.modules.chance.length) - 1] ?? 0;
  return mult > 0 && base > 0 ? { item: o.modules.item, chance: Math.min(1, base * mult) } : null;
}
/** Air an escape costs at a depth: the route's miss cost plus the depth's extra. */
export const missCost = (o: DiveObjective, a: Attune, depth: number): number => a.missAir + (o.missDepth[Math.min(depth, o.missDepth.length) - 1] ?? 0);

export const attuneFor = (o: DiveObjective, p: PlayerState): Attune | null => {
  const k = attunementOf(o, p);
  return k ? o.attune[k] : null;
}

/** Depth cap for the diver: the route sets how deep it goes. */
export const depthCap = (o: DiveObjective, p: PlayerState): number => attuneFor(o, p)?.maxDepth ?? o.maxDepth;

export function divePhases(s: DiveState): string[] {
  const r = s.run;
  if (!r) return ['landing'];
  return ['diving', `d${r.depth}`, r.node ?? 'drift', ...(r.charted ? ['charted'] : [])];
}

/** The fx entries in play this hunt: the phase table, then the route's own perks, then a Grotto's rare weight. */
export function diveFxList(o: DiveObjective, s: DiveState, p: PlayerState): Fx[] {
  const list: Fx[] = divePhases(s).map((k) => o.fx[k]).filter((f): f is Fx => !!f);
  const a = attuneFor(o, p);
  if (a && s.run) {
    list.push(...a.fx);
    if (s.run.node === 'grotto') list.push({ rare: a.grottoRare });
  }
  return list;
}

/** Rolls the nodes on offer for a leg at `depth`: distinct, weighted, a Wreck or Bell Chamber sometimes charted. */
export function rollOffers(o: DiveObjective, p: PlayerState, depth: number, rng: Rng): DiveOffer[] {
  const att = attunementOf(o, p);
  const cap = depthCap(o, p);
  const pool = o.nodes.filter((n) => n.from <= depth && (n.to === undefined || depth <= n.to) && (!n.needs || n.needs === att) && !(n.id === 'current' && depth >= cap));
  const out: DiveOffer[] = [];
  const left = [...pool];
  while (out.length < o.offers && left.length) {
    const total = left.reduce((n, x) => n + x.weight, 0);
    let r = rng() * total;
    let i = 0;
    for (; i < left.length - 1; i++) { r -= left[i]!.weight; if (r < 0) break; }
    const n = left.splice(i, 1)[0]!;
    const chance = n.id === 'wreck' ? o.chartChance : n.id === 'chamber' ? o.chamberChartChance : 0;
    const charted = chance > 0 && o.charts.some((c) => c.depth <= depth) && rng() < chance;
    out.push(charted ? { id: n.id, charted: true } : { id: n.id });
  }
  return out;
}

/** True while the player is on a dive in this location (loot is then held as salvage). */
export function isDiving(p: PlayerState, location: Location): boolean {
  const s = p.objectives?.[location.id];
  return location.objective?.type === 'dive' && s?.type === 'dive' && !!s.run;
}

/** Puts a drop into the diver's salvage instead of the inventory. Returns false when the player is not diving. */
export function stowLoot(content: Content, p: PlayerState, location: Location, item: string, amount: number): boolean {
  const s = p.objectives?.[location.id];
  if (location.objective?.type !== 'dive' || s?.type !== 'dive' || !s.run) return false;
  s.run.salvage[item] = (s.run.salvage[item] ?? 0) + amount;
  void content;
  return true;
}

/** Banks a share of the salvage into the inventory (carry caps respected). Returns what was banked and what was lost. */
function bank(content: Content, p: PlayerState, run: DiveRun, keep: number, rng?: Rng): { kept: Record<string, number>; lost: number } {
  const data = gameData(content);
  const kept: Record<string, number> = {};
  let lost = 0;
  for (const [item, amount] of Object.entries(run.salvage)) {
    let n = amount;
    if (keep < 1) {
      const exact = amount * keep;
      n = Math.floor(exact) + (rng && rng() < exact - Math.floor(exact) ? 1 : 0);
    }
    const cap = itemOfKind(data, item, 'material')?.carryCap;
    if (cap !== undefined) n = Math.min(n, Math.max(0, cap - count(p, item)));
    lost += amount - n;
    if (n > 0) { addItem(p, item, n); kept[item] = n; }
  }
  return { kept, lost };
}

const stamp = (n: Record<string, number>) => Object.values(n).reduce((a, b) => a + b, 0);

export interface DiveNotes { notes: string[]; items?: { item: string; amount: number }[] }

/**
 * Moves the dive on after a hunt: one air for a catch (the route's miss cost for an escape), one hunt of the leg; a finished leg pays a Charted Wreck find and goes a depth down;
 * no air left is a blackout, which loses part of the salvage.
 */
export function diveAfterHunt(content: Content, p: PlayerState, location: Location, o: DiveObjective, s: DiveState, out: DiveNotes, rng: Rng, caught = true): void {
  const name = (id: string) => itemOfKind(gameData(content), id, 'material')?.name ?? itemOfKind(gameData(content), id, 'bait')?.name ?? id;
  const r = s.run;
  if (!r) { if (s.rest > 0) s.rest -= 1; return; }
  const a = attuneFor(o, p)!;
  // A catch costs 1 air; an escape costs the attunement's miss cost, because the diver kicks hard after a slippery elf.
  const cost = caught ? 1 : missCost(o, a, r.depth);
  r.air -= cost;
  r.hunts += 1;
  if (!caught) out.notes.push(`The elf slips away and the chase costs ${cost} air.`);
  if (r.hunts >= o.legHunts) {
    if (r.charted) {
      // A charted wreck holds the find the diver has the fewest of, among those at this depth or shallower (the shallowest on a tie).
      const held = (item: string) => count(p, item) + (r.salvage[item] ?? 0);
      const find = o.charts.filter((c) => c.depth <= r.depth).sort((x, y) => held(x.item) - held(y.item) || x.depth - y.depth)[0];
      if (find) {
        r.salvage[find.item] = (r.salvage[find.item] ?? 0) + find.amount;
        out.notes.push(`The charted wreck gives up ${find.amount} ${name(find.item)}. It is in your salvage until you surface.`);
      }
    }
    descend(o, p, s, r, a, rng, out);
  }
  if (r.air <= 0) {
    const { kept, lost } = bank(content, p, r, a.keep, rng);
    s.run = null;
    s.rest = o.rest.blackout;
    s.blackouts += 1;
    bump(p, 'blackouts');
    const total = stamp(kept) + lost;
    out.notes.push(total > 0
      ? `Out of air! You black out and wash up at the Landing with ${stamp(kept)} of ${total} salvage.`
      : 'Out of air! You black out and wash up at the Landing.');
    if (stamp(kept) > 0) out.items = Object.entries(kept).map(([item, amount]) => ({ item, amount }));
  }
}

/** A leg is over (or a Current carried the diver): one depth down, new nodes on offer. */
function descend(o: DiveObjective, p: PlayerState, s: DiveState, r: DiveRun, a: Attune, rng: Rng, out: DiveNotes): void {
  r.legs += 1;
  r.hunts = 0;
  r.node = null;
  r.charted = false;
  const cap = depthCap(o, p);
  if (r.depth < cap) {
    r.depth += 1;
    if (r.depth > s.deepest) {
      s.deepest = r.depth;
      out.notes.push(`Depth ${r.depth} reached. You can start a dive from here from now on.`);
    }
  }
  r.offer = r.ahead.length ? r.ahead : rollOffers(o, p, r.depth, rng);
  r.ahead = rollOffers(o, p, Math.min(cap, r.depth + 1), rng);
  void a;
}

export type DiveAction = `dive_${number}` | `node_${number}` | 'surface' | 'upgrade';
export const isDiveAction = (action: string): boolean => /^dive_[1-9]$/.test(action) || /^node_[0-9]$/.test(action) || action === 'surface' || action === 'upgrade';

/** Player actions on a dive: start from an unlocked depth, pick a node before a leg, surface between legs. */
export function diveAction(content: Content, p: PlayerState, o: DiveObjective, s: DiveState, action: string, rng: Rng): ActionResult {
  const fail = (error: string): ActionResult => ({ ok: false, error });
  const a = attuneFor(o, p);
  if (action.startsWith('dive_')) {
    const n = Number(action.slice(5));
    if (!a) return fail('Finish the Tide route or the Carol route to learn the dive.');
    if (s.run) return fail('You are already diving.');
    if (s.rest > 0) return fail(`You are still at the Landing: ${s.rest} more hunt${s.rest === 1 ? '' : 's'} before the next dive.`);
    if (n > Math.min(s.deepest, depthCap(o, p))) return fail(`You have not reached depth ${n} yet.`);
    const cap = depthCap(o, p);
    s.run = { depth: n, air: startAir(o, a, s), hunts: 0, legs: 0, node: null, charted: false, offer: rollOffers(o, p, n, rng), ahead: rollOffers(o, p, Math.min(cap, n + 1), rng), salvage: {} };
    s.dives += 1;
    bump(p, 'dives');
    return { ok: true, player: p };
  }
  if (action === 'upgrade') {
    if (s.run) return fail('Upgrade the air tank at the Landing, not mid-dive.');
    const cost = nextTankCost(o, s);
    if (cost === null) return fail('Your air tank is already full size.');
    if (count(p, o.modules.item) < cost) return fail(`You need ${cost} Air Modules for the next tank upgrade.`);
    addItem(p, o.modules.item, -cost);
    s.tank = tankLevel(s) + 1;
    bump(p, 'tankUpgrades');
    return { ok: true, player: p };
  }
  const r = s.run;
  if (action.startsWith('node_')) {
    if (!r) return fail('You are not diving.');
    if (r.hunts > 0 || r.node) return fail('You can only choose before a leg starts.');
    const pick = r.offer[Number(action.slice(5))];
    if (!pick) return fail('That node is not on offer.');
    if (pick.id === 'current') {
      const cost = a!.currentCost;
      if (r.air <= cost) return fail('Not enough air to ride the Current.');
      r.air -= cost;
      descend(o, p, s, r, a!, rng, { notes: [] });
      return { ok: true, player: p };
    }
    r.node = pick.id;
    r.charted = !!pick.charted;
    if (pick.id === 'pocket') r.air += a!.pocketAir;
    return { ok: true, player: p };
  }
  if (action === 'surface') {
    if (!r) return fail('You are not diving.');
    if (r.hunts > 0 || r.node) return fail('You can only surface between legs.');
    bank(content, p, r, 1);
    s.run = null;
    s.rest = o.rest.surface;
    bump(p, 'surfaced');
    return { ok: true, player: p };
  }
  return fail('You can\'t do that here.');
}

/** How much a Boss Duel would put at risk: a dive in progress (deeper is more), nothing at the Landing. */
export const diveStake = (s: DiveState): number => (s.run ? Math.min(1, 0.4 + 0.1 * s.run.depth) : 0);

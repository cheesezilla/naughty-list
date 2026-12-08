import { powerTypes, type Content, type Imp, type Location, type PowerType } from '../content/schema.js';
import { addItem, bump, type ActionResult, type PlayerState } from './player.js';
import { gameData, itemOfKind } from './data.js';
import type { Rng } from './rng.js';
import { freshKitchenState, isKitchen, kitchenAction, kitchenAfterHunt, kitchenWeights, isKitchenAction, type KitchenState } from './kitchen.js';
import { freshPhaseState, isPhaseAction, isPhaseObjective, phaseAction, phaseAfterHunt, phaseStake, phaseFx, phaseWeights, type PhaseAction, type PhaseState } from './phases.js';

/** Saved progress on a location's own loop. The bait ladder needs none: it lives in the inventory. */
export type ObjectiveState =
  | {
    type: 'order_board';
    /** Catches so far toward each core type's standing order (parallel orders: any catch fills the order of its trap's type). */
    progress: Record<CoreType, number>;
    /** Types whose order was finished since the last Triple Crate. */
    finished: CoreType[];
    /** Catches left on a Rush order (0 when none is active). While it runs, standing orders pause. */
    rushLeft: number;
    ordersDone: number;
    /** After an Inspection the player may take a Rush order. */
    rushReady: boolean;
    /** The next attracted imp here is this one. */
    forced?: string;
  }
  | {
    type: 'sleigh_run';
    active: boolean;
    left: number;
    readiness: number;
    launches: number;
    forced?: string;
  }
  | KitchenState
  | PhaseState;

/** What a hunt did to the location's loop, for the hunt log. */
export interface ObjectiveResult {
  notes: string[];
  gold?: number;
  items?: { item: string; amount: number }[];
  /** Order-board catches counted by this hunt (they add Cheer pips). */
  orders?: number;
  /** Cheer pips the area's loop adds (a tide turning, a catch that pays pips). */
  pips?: number;
  /** Gold the area took on a miss (a Blowout). */
  lost?: number;
  /** A sleigh run ended this hunt. The hunt log shows it as its own entry, so the note text stays out of the catch row. */
  sleigh?: SleighEnd;
}

/** How a sleigh run ended: a launch (with how many so far, and the boss when it comes next) or time running out. */
export interface SleighEnd {
  result: 'launch' | 'fail';
  readiness: number;
  launches: number;
  /** Launches needed before the boss comes. */
  of: number;
  /** The boss's name, set when it attacks next. */
  boss?: string;
  gold: number;
  items?: { item: string; amount: number }[];
}

export type CoreType = 'clockwork' | 'starlight' | 'frost';
export const coreTypes: CoreType[] = ['clockwork', 'starlight', 'frost'];

const TYPE_NAME: Record<PowerType, string> = { clockwork: 'Clockwork', starlight: 'Starlight', frost: 'Frost', carol: 'Carol', tide: 'Tide', hearthfire: 'Hearthfire' };

/** The saved state for a location's loop, created on first use. Bait ladders have none. */
export function objectiveState(p: PlayerState, location: Location, rng?: Rng): ObjectiveState | undefined {
  const o = location.objective;
  if (!o || o.type === 'bait_ladder') return undefined;
  const all = (p.objectives ??= {});
  let s = all[location.id];
  // Saves from the old ordered-slots board have no `progress`: keep the order count, start the new board fresh.
  if (s?.type === 'order_board' && !s.progress) {
    const old = s as unknown as { ordersDone?: number; rushReady?: boolean; forced?: string };
    s = { type: 'order_board', progress: { clockwork: 0, starlight: 0, frost: 0 }, finished: [], rushLeft: 0, ordersDone: old.ordersDone ?? 0, rushReady: old.rushReady ?? false, ...(old.forced ? { forced: old.forced } : {}) };
    all[location.id] = s;
  }
  if (!s || s.type !== o.type) {
    if (isKitchen(o)) {
      s = freshKitchenState(o);
    } else if (isPhaseObjective(o)) {
      s = freshPhaseState(o);
    } else if (o.type === 'order_board') {
      s = { type: 'order_board', progress: { clockwork: 0, starlight: 0, frost: 0 }, finished: [], rushLeft: 0, ordersDone: 0, rushReady: false };
    } else {
      s = { type: 'sleigh_run', active: false, left: 0, readiness: 0, launches: 0 };
    }
    all[location.id] = s;
  }
  return s;
}

/** Adjusts encounter weights for the location's loop: a forced imp, and imps that only come at certain moments. */
export function objectiveWeights(p: PlayerState, location: Location, weights: number[]): number[] {
  const o = location.objective;
  const s = p.objectives?.[location.id];
  if (!o || o.type === 'bait_ladder' || !s) return weights;
  if (isPhaseObjective(o)) weights = phaseWeights(p, location, weights);
  if (isKitchen(o) && s.type === 'kitchen') return kitchenWeights(location, s, weights);
  if (s.forced) {
    const i = location.imps.findIndex((imp) => imp.id === s.forced);
    if (i >= 0) return weights.map((_, j) => (j === i ? 1 : 0));
  }
  if (o.type === 'sleigh_run' && s.type === 'sleigh_run' && s.active && s.readiness >= o.minibossFrom) {
    return weights.map((w, j) => (location.imps[j]!.id === o.miniboss ? o.minibossWeight : w));
  }
  return weights;
}

/**
 * Updates the location's loop after a hunt. `imp` is undefined for a quiet hunt.
 * Pays any rewards straight into the player state and returns notes for the hunt log.
 */
export function afterHunt(
  content: Content, p: PlayerState, location: Location, imp: Imp | undefined, caught: boolean, trapType: string | null, rng: Rng,
): ObjectiveResult | undefined {
  const o = location.objective;
  const s = p.objectives?.[location.id];
  if (!o || o.type === 'bait_ladder' || !s) return undefined;
  const out: ObjectiveResult = { notes: [] };
  const name = (id: string) => location.imps.find((i) => i.id === id)?.name ?? id;
  const give = (item: string, amount: number) => {
    addItem(p, item, amount);
    (out.items ??= []).push({ item, amount });
  };
  if (isKitchen(o) && s.type === 'kitchen') {
    if (!imp) return undefined;
    kitchenAfterHunt(content, p, location, o, s, imp, caught, out, rng);
    return out.notes.length || out.gold || out.items ? out : undefined;
  }
  if (isPhaseObjective(o)) {
    if (!imp) return undefined;
    const fx = phaseFx(p, location, trapType);
    // The loop moves on after the hunt, judged by the phases the hunt was met in (fx was read before).
    phaseAfterHunt(content, p, location, o, s as PhaseState, imp, caught, fx, out, rng);
    return out.notes.length || out.pips || out.gold ? out : undefined;
  }
  if (imp && s.forced === imp.id) delete s.forced;

  if (o.type === 'order_board' && s.type === 'order_board') {
    if (!imp || !caught) return undefined;
    if (s.rushLeft > 0) {
      s.rushLeft -= 1;
      out.orders = 1;
      out.notes.push(`Rush order: ${s.rushLeft} part${s.rushLeft === 1 ? '' : 's'} to go`);
      if (s.rushLeft === 0) {
        s.forced = o.boss;
        bump(p, 'rushOrders');
        out.notes.push(`Rush order done! ${name(o.boss)} is coming to see it.`);
      }
      return out;
    }
    // A trap of the fourth type (Carol) is a joker: it fills the order that is furthest along.
    const t = coreTypes.includes(trapType as CoreType)
      ? (trapType as CoreType)
      : [...coreTypes].sort((a, b) => s.progress[b] - s.progress[a])[0]!;
    s.progress[t] += 1;
    out.orders = 1;
    out.notes.push(`${TYPE_NAME[t]} order ${s.progress[t]} of ${o.slots}`);
    if (s.progress[t] >= o.slots) {
      s.progress[t] = 0;
      s.ordersDone += 1;
      const extra = o.crateRewards[Math.floor(rng() * o.crateRewards.length)]!;
      p.gold += o.crateGold;
      out.gold = o.crateGold;
      give(extra.item, extra.amount);
      out.notes.push(`${TYPE_NAME[t]} order done: a Toy Crate`);
      if (!s.finished.includes(t)) s.finished.push(t);
      if (coreTypes.every((c) => s.finished.includes(c))) {
        s.finished = [];
        p.gold += o.tripleGold;
        out.gold = (out.gold ?? 0) + o.tripleGold;
        for (const r of o.crateRewards) give(r.item, r.amount);
        out.notes.push('All three orders done since the last time: a Triple Crate!');
      }
      if (s.ordersDone % o.inspectionEvery === 0) {
        s.forced = o.miniboss;
        s.rushReady = true;
        out.notes.push(`Inspection! ${name(o.miniboss)} is coming. A Rush order is now on offer.`);
      }
    }
    return out;
  }

  if (o.type === 'sleigh_run' && s.type === 'sleigh_run') {
    if (!s.active) return undefined;
    const before = s.readiness;
    s.left -= 1;
    // Budget bait (Hay Biscuit) only draws the small fry: a catch moves the sleigh only a share as far as on premium bait.
    if (imp && caught) {
      const base = o.gain[imp.tier] ?? 0;
      const budget = itemOfKind(gameData(content), p.setup.bait, 'bait')?.role !== 'push';
      s.readiness = Math.min(100, s.readiness + (base > 0 && budget ? Math.max(1, Math.round(base * o.budgetGainMult)) : base));
    }
    if (imp && !caught) s.readiness = Math.max(0, s.readiness - (o.loss[imp.id] ?? 0));
    if (s.readiness !== before) out.notes.push(`Readiness ${before} → ${s.readiness}`);
    if (s.readiness >= 100) {
      s.active = false;
      s.launches += 1;
      if (s.launches >= o.bossAfterLaunches) s.forced = o.boss;
      if (s.left >= 10) bump(p, 'expressLaunches');
      p.gold += o.launchGold;
      out.gold = o.launchGold;
      for (const [item, amount] of Object.entries(o.launchItems)) give(item, amount);
      out.sleigh = { result: 'launch', readiness: 100, launches: s.launches, of: o.bossAfterLaunches, boss: s.forced ? name(o.boss) : undefined, gold: o.launchGold, items: out.items };
    } else if (s.left <= 0) {
      s.active = false;
      bump(p, 'sleighFails');
      const gold = Math.round(s.readiness * o.failGoldPerReadiness);
      p.gold += gold;
      out.gold = gold;
      out.sleigh = { result: 'fail', readiness: s.readiness, launches: s.launches, of: o.bossAfterLaunches, gold };
    }
    return out.notes.length || out.sleigh ? out : undefined;
  }
  return undefined;
}

export type ObjectiveAction = 'start_run' | 'abandon_run' | 'rush_order' | PhaseAction | (string & {});
export const objectiveActions: string[] = ['start_run', 'abandon_run', 'rush_order'];
/** True for any action the objective endpoint accepts (dive and setlist actions carry an argument). */
export const isObjectiveAction = (action: string): boolean => objectiveActions.includes(action) || isPhaseAction(action) || isKitchenAction(action);

/** Player actions on a location's loop: start a sleigh run, or take a Rush order. */
export function objectiveAction(content: Content, player: PlayerState, action: ObjectiveAction, rng: Rng): ActionResult {
  const location = content.locations.find((l) => l.id === player.location);
  const o = location?.objective;
  if (!location || !o) return { ok: false, error: 'There is nothing to start here.' };
  const p = structuredClone(player);
  const s = objectiveState(p, location, rng);
  if (isKitchen(o) && s?.type === 'kitchen') return kitchenAction(content, p, location, o, s, action, rng);
  if (isPhaseObjective(o) && s && isPhaseState(s)) return phaseAction(content, p, o, s, action as PhaseAction, rng);
  if (action === 'start_run' && o.type === 'sleigh_run' && s?.type === 'sleigh_run') {
    if (s.active) return { ok: false, error: 'A sleigh run is already going.' };
    if (s.forced) return { ok: false, error: 'Deal with the attack on the sleigh first.' };
    Object.assign(s, { active: true, left: o.hunts, readiness: 0 });
    return { ok: true, player: p };
  }
  if (action === 'abandon_run' && o.type === 'sleigh_run' && s?.type === 'sleigh_run') {
    if (!s.active) return { ok: false, error: 'There is no sleigh run to abandon.' };
    // Walking away pays nothing and drops the Readiness; launches already made stay.
    Object.assign(s, { active: false, left: 0, readiness: 0 });
    return { ok: true, player: p };
  }
  if (action === 'rush_order' && o.type === 'order_board' && s?.type === 'order_board') {
    if (!s.rushReady) return { ok: false, error: 'No Rush order is on offer right now.' };
    Object.assign(s, { rushReady: false, rushLeft: o.rushSlots });
    return { ok: true, player: p };
  }
  return { ok: false, error: 'You can\'t do that here.' };
}

/** Sends the location's loop back to the start (a lost Boss Duel). Returns whether there was progress to wipe; bait ladders have none. */
export function resetObjective(p: PlayerState, location: Location): boolean {
  const o = location.objective;
  const s = p.objectives?.[location.id];
  if (!o || o.type === 'bait_ladder' || !s) return false;
  const all = p.objectives!;
  if (o.type === 'dive' && s.type === 'dive') {
    // Depths reached are permanent: a lost Boss Duel only ends the dive (the salvage is lost with it).
    const had = !!s.run;
    s.run = null;
    return had;
  }
  if (isKitchen(o)) return false;
  if (isPhaseObjective(o)) { all[location.id] = freshPhaseState(o); return true; }
  all[location.id] = s.type === 'order_board'
    ? { type: 'order_board', progress: { clockwork: 0, starlight: 0, frost: 0 }, finished: [], rushLeft: 0, ordersDone: 0, rushReady: false }
    : { type: 'sleigh_run', active: false, left: 0, readiness: 0, launches: 0 };
  return true;
}

/**
 * How much of the location's boss chain the player has built and would lose to a Boss Duel, from 0 to 1.
 * Each objective type describes its own chain; one that does not is 0, so a Duel is off there until it does.
 *  - Order board: catches since the last Inspection over a full cycle; 1 once a Rush order is on offer or running.
 *  - Sleigh run: launches (plus the Readiness of a run in progress) over the launches the boss needs; 1 while the boss is due.
 *  - Bait ladder: 1 while the armed bait is one of the ladder's crafted tiers (the bait at risk), otherwise 0.
 */
export function duelStake(content: Content, p: PlayerState, location: Location): number {
  const o = location.objective;
  if (!o) return 0;
  if (o.type === 'bait_ladder') {
    const crafted = o.tiers.slice(1).flatMap((t) => t.baits);
    return p.setup.bait && crafted.includes(p.setup.bait) ? 1 : 0;
  }
  const s = p.objectives?.[location.id];
  if (!s) return 0;
  if (isPhaseObjective(o) && isPhaseState(s)) return phaseStake(o, s);
  if (o.type === 'order_board' && s.type === 'order_board') {
    if (s.rushLeft > 0 || s.rushReady || s.forced === o.boss) return 1;
    const caught = (s.ordersDone % o.inspectionEvery) * o.slots + coreTypes.reduce((n, t) => n + s.progress[t], 0);
    return Math.min(1, caught / (o.inspectionEvery * o.slots));
  }
  if (o.type === 'sleigh_run' && s.type === 'sleigh_run') {
    if (s.forced === o.boss) return 1;
    return Math.min(1, (s.launches + (s.active ? Math.min(1, s.readiness / 100) : 0)) / o.bossAfterLaunches);
  }
  return 0;
}

const phaseTypes = ['tidal_cycle', 'pressure_boiler', 'choir_board', 'setlist', 'dive'];
function isPhaseState(s: ObjectiveState): s is PhaseState { return phaseTypes.includes(s.type); }

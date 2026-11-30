import type { Content, Imp, PillageKind } from '../content/schema.js';
import { baitGoldValue, gameData, itemOfKind } from './data.js';
import { baitWorksHere, catchChance, effectiveness, impWeights, luckFactor, setupStats } from './odds.js';
import { addItem, bump, count, rankFor, type PlayerState } from './player.js';
import { pickWeighted, type Rng } from './rng.js';
import { afterHunt, objectiveState, duelStake, objectiveWeights, resetObjective, type ObjectiveResult } from './objectives.js';
import { modsOf } from './mods.js';
import { cheerAddPips, cheerAfterHunt, tickBoons, type CheerNote } from './cheer.js';
import { trustAfterCatch } from './trust.js';
import { eventsAfterHunt, tickBuffs, useBuff, type EventNote } from './events.js';

export interface JournalEntry {
  outcome: 'quiet' | 'catch' | 'escape';
  location: string;
  imp?: string;
  catchChance?: number;
  /** The armed bait does not work in this location, so the catch could not happen. */
  wrongBait?: boolean;
  /** Gold the sleigh run cost this hunt on top of bait. */
  /** Gold lost on an escape to the sleigh-run thief (budget bait during a run); also counted in `pillage.gold`. */
  thief?: number;
  /** Gold value of the bait this hunt used (shop price, or recipe gold per crafted bait). */
  baitCost?: number;
  /** The free fallback bait was armed because the player ran out. */
  floorBait?: boolean;
  gold: number;
  points: number;
  loot: { item: string; amount: number }[];
  baitUsed: number;
  /** The armed bait and how many are left after this hunt. Missing on old entries. */
  baitLeft?: { item: string; amount: number };
  charmUsed: boolean;
  rankUp?: number;
  rescued?: boolean;
  /** True on the first ever catch of this imp: the Naughty List portrait unlocks. */
  firstCatch?: boolean;
  /** Id of the boss key this catch dropped (first catch of a local boss). */
  key?: string;
  /** Set when an escaped imp pillaged the player. */
  pillage?: Pillage;
  /** What the hunt did to the location's own loop (order board, sleigh run). */
  objective?: ObjectiveResult;
  /** What the Cheer Meter did on this hunt. Missing when the meter is off or the save is from before it. */
  cheer?: CheerNote;
  /** Events this hunt set off or ended: boon cards and Grand Gifts. */
  events?: EventNote[];
  /** A Boss Duel hunt: the boss was enraged. `duelReset` is set when the duel reset the area's objective progress. */
  duel?: boolean;
  duelReset?: boolean;
  /** A Mulligan boon turned an escape into a catch. */
  mulligan?: boolean;
  /** Boons and event buffs that changed this hunt, by label. */
  boosted?: string[];
}

/** What an escaped imp took. `safe` lists kinds it went for that a safety rail stopped. */
export interface Pillage {
  gold: number;
  points: number;
  bait?: { item: string; amount: number };
  safe?: PillageKind[];
  /** The thief went for bait but fumbled it and came away empty-handed (the player still had bait). */
  fumbled?: boolean;
}

export type HuntResult =
  | { ok: true; player: PlayerState; entry: JournalEntry }
  | { ok: false; error: string };

/** Brings stamina up to date for the current time. No-op when stamina is switched off. */
export function refreshStamina(content: Content, player: PlayerState, now: number): void {
  const s = content.constants.stamina;
  if (!s.enabled) return;
  const minutes = Math.max(0, (now - player.stamina.updatedAt) / 60000);
  const gained = Math.floor(minutes * s.refillPerMinute);
  if (gained > 0) {
    player.stamina.value = Math.min(s.max, player.stamina.value + gained);
    player.stamina.updatedAt += (gained / s.refillPerMinute) * 60000;
  }
  if (player.stamina.value >= s.max) player.stamina.updatedAt = now;
}

function hasAnyBait(content: Content, p: PlayerState): boolean {
  return content.items.baits.some((b) => count(p, b.id) > 0);
}

/** Runs one hunt. Pure apart from the random source: returns a new player state and a journal entry. */
/** Admin speed-run settings: multiplies catch rewards, and/or makes every hunt attract and catch with full loot. */
export interface HuntBoost { reward: number; odds: boolean }

export function hunt(content: Content, player: PlayerState, rng: Rng, now = 0, boost?: HuntBoost): HuntResult {
  const data = gameData(content);
  const c = content.constants;
  const p = structuredClone(player);
  const location = data.locations.get(p.location);
  if (!location) return { ok: false, error: 'You are in an unknown location.' };

  let rescued = false;
  let floored = false;
  if (!p.setup.bait || count(p, p.setup.bait) < 1) {
    const floor = content.items.baits.find((b) => b.role === 'floor' && baitWorksHere(location, b.id));
    if (floor) {
      // Safety floor: a weak free bait that only works in the home area, so a broke player can always rebuild.
      const prev = p.setup.bait ? data.items.get(p.setup.bait) : undefined;
      if (prev?.kind === 'bait' && prev.price !== null) p.lastBait = prev.id;
      addItem(p, floor.id, 1);
      p.setup.bait = floor.id;
      floored = true;
    } else if (!hasAnyBait(content, p) && p.gold < c.rescue.maxGold) {
      // The rescue gives the cheapest bait that works here, so a stranded player is never stuck with bait that always fails.
      const fit = content.items.baits.filter((b) => b.price !== null && baitWorksHere(location, b.id)).sort((a, b) => (a.price ?? 0) - (b.price ?? 0))[0];
      const rescueItem = fit && !baitWorksHere(location, c.rescue.item) ? fit.id : c.rescue.item;
      addItem(p, rescueItem, c.rescue.amount);
      p.setup.bait = rescueItem;
      rescued = true;
    } else {
      return { ok: false, error: 'You are out of bait. Buy some or arm a different bait.' };
    }
  }

  refreshStamina(content, p, now);
  if (c.stamina.enabled) {
    if (p.stamina.value < c.stamina.costPerHunt) return { ok: false, error: `You're out of ${c.stamina.name}.` };
    p.stamina.value -= c.stamina.costPerHunt;
  }

  p.stats.hunts += 1;
  const mods = modsOf(content, p);
  // Boss Duel: this hunt meets the area's boss, enraged. No temporary power boons count (Cheer boons, event buffs, a
  // Snow Globe), only gear, hexes and permanent effects. It has a cooldown, so it cannot chain, and a miss resets the
  // area's objective progress.
  const bossOf = location.imps.find((i) => i.tier === 'boss');
  const last = p.tally?.bossDuelHunt;
  const duel = !!(mods.bossDuel && bossOf && (last === undefined || p.stats.hunts - last > mods.bossDuel.cooldown) && duelStake(content, p, location) >= c.cheer.duelMinStake);
  if (duel) {
    (p.tally ??= {}).bossDuelHunt = p.stats.hunts;
    mods.powerMult = mods.hex;
    mods.luckAdd = 0;
    mods.luckMult = 1;
    mods.bossShield = 0;
  }
  const baseStats = setupStats(content, p.setup, location, mods.allureBonus);
  const stats = { ...baseStats, power: baseStats.power * mods.powerMult, luck: (baseStats.luck + mods.luckAdd) * mods.luckMult };
  const entry: JournalEntry = { outcome: 'quiet', location: location.id, gold: 0, points: 0, loot: [], baitUsed: 0, charmUsed: false };
  if (rescued) entry.rescued = true;
  if (floored) entry.floorBait = true;

  objectiveState(p, location, rng);
  const track = (imp: Imp | undefined, caught: boolean) => {
    const o = afterHunt(content, p, location, imp, caught, stats.type, rng);
    if (o) entry.objective = o;
  };

  const streak = (kind: 'Catch' | 'Escape' | 'Quiet') => {
    const t = (p.tally ??= {});
    for (const k of ['Catch', 'Escape', 'Quiet'] as const) {
      // Quiet hunts don't break a catch or escape run; any attracted imp breaks a quiet run.
      if (k === kind) t[`streak${k}`] = (t[`streak${k}`] ?? 0) + 1;
      else if (kind !== 'Quiet') t[`streak${k}`] = 0;
      t[`best${k}Streak`] = Math.max(t[`best${k}Streak`] ?? 0, t[`streak${k}`] ?? 0);
    }
  };

  p.stats.attracted += 1;
  const idx = pickWeighted(objectiveWeights(p, location, impWeights(data, location, p.setup.bait, boost?.odds ? 1 : stats.allure * mods.allureMult)), rng);
  const imp = (duel ? bossOf : undefined) ?? location.imps[Math.max(0, idx)]!;
  const isBoss = imp.tier === 'miniboss' || imp.tier === 'boss';
  entry.imp = imp.id;
  if (location.objective?.type === 'bait_ladder' && imp.id === location.objective.boss) bump(p, 'ladderBoss');
  p.seen = { ...(p.seen ?? {}), [imp.id]: (p.seen?.[imp.id] ?? 0) + 1 };

  // A sleigh run in progress pays only a share of catch gold, and a budget bait draws a thief that robs every escape.
  const sleighOb = location.objective?.type === 'sleigh_run' ? location.objective : undefined;
  const sleighState = sleighOb ? p.objectives?.[location.id] : undefined;
  const runOn = !!sleighOb && sleighState?.type === 'sleigh_run' && sleighState.active;
  const runGoldMult = runOn ? sleighOb!.catchGoldMult : 1;
  const bait = p.setup.bait!;
  const baitTaken = mods.freeBait ? 0 : Math.min(mods.baitCost, count(p, bait));
  addItem(p, bait, -baitTaken);
  entry.baitUsed = baitTaken;
  entry.baitCost = baitTaken * baitGoldValue(data, bait);
  if (p.setup.charm && count(p, p.setup.charm) > 0 && itemOfKind(data, p.setup.charm, 'charm')) {
    addItem(p, p.setup.charm, -1);
    entry.charmUsed = true;
    if (count(p, p.setup.charm) < 1) p.setup.charm = null;
  }

  const wrongBait = !baitWorksHere(location, bait);
  const fought = duel ? { ...imp, power: imp.power * mods.bossDuel!.power } : imp;
  if (duel) entry.duel = true;
  let chance = boost?.odds ? 1 : wrongBait ? 0 : catchChance(stats, fought, c.catchCap, luckFactor(c, imp));
  if (wrongBait) entry.wrongBait = true;
  const shielded = isBoss && mods.bossShield > 0;
  if (shielded && chance > 0) chance = Math.min(c.catchCap, chance + mods.bossShield);
  const mult = boost?.reward ?? 1;
  entry.catchChance = chance;
  let won = rng() < chance;
  // Mulligan: an escape is rolled again once.
  if (!won && mods.mulligan) { won = rng() < chance; if (won) entry.mulligan = true; }
  if (won) {
    entry.outcome = 'catch';
    const ticket = mods.ticket > 1;
    entry.gold = Math.round(imp.gold * mult * mods.goldMult * mods.ticket * runGoldMult);
    entry.points = Math.round(imp.points * mult * mods.pointsMult * mods.ticket);
    if (ticket) useBuff(p, 'goldPointsMult');
    p.gold += entry.gold;
    p.points += entry.points;
    p.stats.caught += 1;
    p.stats.goldEarned = (p.stats.goldEarned ?? 0) + entry.gold;
    if (!p.catches[imp.id]) entry.firstCatch = true;
    streak('Catch');
    if (stats.type) bump(p, `catches_${stats.type}`);
    if (effectiveness(imp, stats.type) > 1) bump(p, 'weaknessCatches');
    if ((imp.tier === 'miniboss' || imp.tier === 'boss') && p.setup.trap === c.startingSetup.trap) bump(p, 'starterBoss');
    p.catches[imp.id] = (p.catches[imp.id] ?? 0) + 1;
    if (imp.tier === 'boss' && location.key && !(p.keys ?? []).includes(location.key.id)) {
      p.keys = [...(p.keys ?? []), location.key.id];
      entry.key = location.key.id;
    }
    for (const l of imp.loot ?? []) {
      if (boost?.odds || rng() < l.chance) {
        const amount = (l.amount ?? 1) * mods.lootMult;
        addItem(p, l.item, amount);
        entry.loot.push({ item: l.item, amount });
      }
    }
    // Full Sack: every catch drops at least one material.
    if (mods.minLoot > 0 && entry.loot.length === 0 && imp.loot?.length) {
      const l = imp.loot[Math.floor(rng() * imp.loot.length)]!;
      const amount = mods.minLoot * mods.lootMult;
      addItem(p, l.item, amount);
      entry.loot.push({ item: l.item, amount });
    }
    track(imp, true);
    const newRank = rankFor(content, p.points);
    if (newRank > p.rank) {
      p.rank = newRank;
      entry.rankUp = newRank;
    }
  } else {
    entry.outcome = 'escape';
    streak('Escape');
    // Cosy Mittens, a hunt shield and a Snow Globe (on a mini boss or boss) each stop the pillage.
    const hunted = mods.noPillage || mods.shield || shielded;
    if (!hunted) {
      const pillage = rollPillage(content, p, imp, bait, rng);
      if (pillage) entry.pillage = pillage;
      // Hunting a run on a budget bait: the sleigh thief takes gold on every escape (never below the gold floor).
      if (runOn && sleighOb!.thiefGold > 0 && itemOfKind(data, bait, 'bait')?.role !== 'push') {
        const take = Math.max(0, Math.min(sleighOb!.thiefGold, p.gold - c.pillage.goldFloor));
        if (take > 0) {
          p.gold -= take;
          entry.thief = take;
          if (entry.pillage) entry.pillage.gold += take;
          else { entry.pillage = { gold: take, points: 0 }; p.stats.pillaged = (p.stats.pillaged ?? 0) + 1; }
        }
      }
    } else if (mods.shield && !mods.noPillage && !shielded) useBuff(p, 'noPillage');
    track(imp, false);
  }
  // Win or lose, a Boss Duel wipes the area's own loop (orders, sleigh run) back to the start.
  if (duel && resetObjective(p, location)) entry.duelReset = true;
  if (shielded) useBuff(p, 'bossShield');

  // Cheer Meter and events: after the hunt, boons and buffs count down, then the meter moves and events roll.
  const caught = entry.outcome === 'catch';
  const cheer = cheerAfterHunt(content, p, imp, caught, mods, rng);
  if (cheer) entry.cheer = cheer;
  if (entry.objective?.orders && content.constants.cheer.enabled) {
    const extra = cheerAddPips(content, p, content.constants.cheer.orderPips * entry.objective.orders);
    if (extra > 0) {
      const c = p.cheer!;
      entry.cheer = { gained: (cheer?.gained ?? 0) + extra, lost: cheer?.lost ?? 0, pips: c.pips, ...(c.pips >= content.constants.cheer.full ? { full: true } : {}) };
    }
  }
  tickBoons(p);
  tickBuffs(p);
  const notes = [...(caught ? trustAfterCatch(content, p, imp, rng) : []), ...eventsAfterHunt(content, p, { imp, caught, trapType: stats.type }, rng)];
  if (notes.length) entry.events = notes;
  if (p.setup.bait) entry.baitLeft = { item: p.setup.bait, amount: count(p, p.setup.bait) };
  return { ok: true, player: p, entry };
}

/**
 * Rolls whether an escaped imp pillages, and applies it. Safety rails: gold never drops below
 * `goldFloor`, points never drop below the current rank's threshold, and only the armed bait is taken.
 */
export function rollPillage(content: Content, p: PlayerState, imp: Imp, bait: string, rng: Rng): Pillage | undefined {
  const cfg = content.constants.pillage;
  const rule = imp.pillage ?? cfg.tiers[imp.tier];
  if (rng() >= rule.chance) return undefined;

  const pool = [...rule.takes];
  const kinds: PillageKind[] = [];
  while (kinds.length < rule.kinds && pool.length) kinds.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]!);

  const out: Pillage = { gold: 0, points: 0 };
  const safe: PillageKind[] = [];
  for (const kind of kinds) {
    if (kind === 'gold') {
      const want = rule.goldPct !== undefined
        ? Math.min(Math.round(p.gold * rule.goldPct), Math.round(imp.gold * (rule.goldCap ?? Infinity)))
        : Math.round(imp.gold * (rule.goldCap ?? 1));
      const take = Math.max(0, Math.min(want, p.gold - cfg.goldFloor));
      p.gold -= take;
      out.gold = take;
      if (take === 0 && want > 0) safe.push('gold');
    } else if (kind === 'points') {
      const want = Math.min(Math.round(p.points * (rule.pointsPct ?? 0)), Math.round(imp.points * (rule.pointsCap ?? Infinity)));
      // Never below the current rank's threshold, and rank 1 players keep all their points.
      const floor = p.rank <= 1 ? p.points : (content.ranks.find((r) => r.rank === p.rank)?.points ?? 0);
      const take = Math.max(0, Math.min(want, p.points - floor));
      p.points -= take;
      out.points = take;
      if (take === 0) safe.push('points');
    } else {
      const [min, max] = rule.bait ?? [1, 1];
      const want = min + Math.floor(rng() * (max - min + 1));
      // Bait the player crafted is hardest to steal; thieves often come away empty-handed.
      const crafted = content.recipes.some((r) => r.output.item === bait);
      const saved = rng() < (crafted ? cfg.baitSave.crafted : cfg.baitSave.bought);
      const take = saved ? 0 : Math.min(want, count(p, bait));
      if (take > 0) {
        addItem(p, bait, -take);
        out.bait = { item: bait, amount: take };
      } else {
        safe.push('bait');
        if (saved && count(p, bait) > 0) out.fumbled = true;
      }
    }
  }
  if (safe.length) out.safe = safe;
  p.stats.pillaged = (p.stats.pillaged ?? 0) + 1;
  return out;
}

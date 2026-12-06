import type { Content, Imp, PillageKind } from '../content/schema.js';
import { baitGoldValue, gameData, itemOfKind } from './data.js';
import { baitWorksHere, catchChance, effectiveness, impWeights, luckFactor, setupStats } from './odds.js';
import { addItem, bump, count, rankFor, type PlayerState } from './player.js';
import { pickWeighted, type Rng } from './rng.js';
import { currentPhases, phaseFx } from './phases.js';
import { moduleLoot, stowLoot } from './dive.js';
import { kitchenImpMult } from './kitchen.js';
import { afterHunt, objectiveState, duelStake, objectiveWeights, resetObjective, type ObjectiveResult } from './objectives.js';
import { isPushing, modsOf } from './mods.js';
import { cheerAddPips, cheerAfterHunt, tickBoons, type CheerNote } from './cheer.js';
import { trustAfterCatch } from './trust.js';
import { eventsAfterHunt, tickBuffs, useBuff, type EventNote } from './events.js';
import { fightMods, guildAfterHunt, guildCounters, guildPerks, guildWeights, signature, type GuildNote } from './guilds.js';

export interface JournalEntry {
  outcome: 'quiet' | 'catch' | 'escape';
  location: string;
  imp?: string;
  catchChance?: number;
  /** The armed bait does not work in this location, so the catch could not happen. */
  wrongBait?: boolean;
  /** The armed boss lure could not draw its boss right now (wrong phase), so it was used up for nothing. */
  lureFizzled?: boolean;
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
  /** What the Elf Guilds did on this hunt: contracts, trials, levels and kept bait. */
  guild?: GuildNote[];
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
  const perks = guildPerks(content, p);
  const sig = signature(content, p);
  const hadBoon = (p.cheer?.active.length ?? 0) > 0;
  const guildNotes: GuildNote[] = [];
  // Boss Duel: this hunt meets the area's boss, enraged. No temporary power boons count (Cheer boons, event buffs, a
  // Snow Globe), only gear, hexes and permanent effects. It has a cooldown, so it cannot chain, and a miss resets the
  // area's objective progress.
  const bossOf = location.imps.find((i) => i.tier === 'boss');
  const last = p.tally?.bossDuelHunt;
  // A boss that only comes to its lure (Slagfrost, Featherfrost) can only be duelled with that lure armed, in its phase.
  const lureOnly = !!bossOf && bossOf.weight === 0 && !!bossOf.baitWeights;
  const lured = !lureOnly || (!!p.setup.bait && (bossOf!.baitWeights![p.setup.bait] ?? 0) > 0 && (!bossOf!.phases || bossOf!.phases.some((ph) => currentPhases(p, location).includes(ph))));
  const duel = !!(mods.bossDuel && bossOf && lured && (last === undefined || p.stats.hunts - last > mods.bossDuel.cooldown) && duelStake(content, p, location) >= c.cheer.duelMinStake);
  if (duel) {
    (p.tally ??= {}).bossDuelHunt = p.stats.hunts;
    mods.powerMult = mods.hex;
    mods.luckAdd = 0;
    mods.luckMult = 1;
    mods.bossShield = 0;
  }
  objectiveState(p, location, rng);
  const baseStats = setupStats(content, p.setup, location, mods.allureBonus);
  // The area's own loop (a tide, a pressure band, lit Voices, a pipe...) changes the hunt while it is in that phase.
  const fx = phaseFx(p, location, baseStats.type);
  const stats = { ...baseStats, power: baseStats.power * mods.powerMult * fx.power, luck: (baseStats.luck + mods.luckAdd) * mods.luckMult * fx.luck, allure: baseStats.allure + fx.allure };
  const entry: JournalEntry = { outcome: 'quiet', location: location.id, gold: 0, points: 0, loot: [], baitUsed: 0, charmUsed: false };
  if (rescued) entry.rescued = true;
  if (floored) entry.floorBait = true;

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
  const weigh = (baitId: string | null) => guildWeights(content, p, location.imps, objectiveWeights(p, location, impWeights(data, location, baitId, boost?.odds ? 1 : stats.allure * mods.allureMult)));
  let weights = weigh(p.setup.bait);
  // A boss lure whose boss cannot come right now (wrong phase) fizzles: an ordinary elf turns up and the catch fails.
  const lureFizzled = !!itemOfKind(data, p.setup.bait, 'bait')?.lure && !duel && weights.every((w) => w <= 0);
  if (lureFizzled) weights = weigh(null);
  const idx = pickWeighted(weights, rng);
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

  const wrongBait = !baitWorksHere(location, bait) || lureFizzled;
  // The Tinkers' benches and tuning change the fight; they are permanent, so they count in a Boss Duel too.
  const fm = fightMods(content, p, imp);
  const fought = { ...(duel ? { ...fm.imp, power: imp.power * mods.bossDuel!.power } : fm.imp), power: (duel ? imp.power * mods.bossDuel!.power : fm.imp.power) * fx.impPower * kitchenImpMult(content, p, location, imp) };
  if (duel) entry.duel = true;
  let chance = boost?.odds ? 1 : wrongBait ? 0 : catchChance({ ...stats, power: stats.power * fm.power }, fought, c.catchCap, luckFactor(c, imp) * fm.luck);
  if (wrongBait) entry.wrongBait = true;
  if (lureFizzled) entry.lureFizzled = true;
  const shielded = isBoss && mods.bossShield > 0;
  if (shielded && chance > 0) chance = Math.min(c.catchCap, chance + mods.bossShield);
  const mult = boost?.reward ?? 1;
  entry.catchChance = chance;
  let won = rng() < chance;
  // Mulligan: an escape is rolled again once.
  if (!won && mods.mulligan) { won = rng() < chance; if (won) entry.mulligan = true; }
  // Second Light (Starlight bench 10): an escape may get a free second roll.
  // Banked Coals (Hearthfire bench 10): an escape banks heat for the next hunt.
  if (sig === 'hearthfire') (p.tally ??= {}).bankedCoals = 0;
  if (!won && sig === 'starlight' && rng() < 0.25) { won = rng() < chance; if (won) entry.mulligan = true; }
  if (won) {
    entry.outcome = 'catch';
    const ticket = mods.ticket > 1;
    entry.gold = Math.round(imp.gold * mult * mods.goldMult * mods.ticket * runGoldMult * fx.gold);
    entry.points = Math.round(imp.points * mult * mods.pointsMult * mods.ticket * fx.points);
    if (ticket) useBuff(p, 'goldPointsMult');
    p.gold += entry.gold;
    p.points += entry.points;
    p.stats.caught += 1;
    p.stats.goldEarned = (p.stats.goldEarned ?? 0) + entry.gold;
    if (!p.catches[imp.id]) entry.firstCatch = true;
    streak('Catch');
    if (p.guilds?.chill?.imp === imp.id) delete p.guilds.chill;
    if (stats.type) bump(p, `catches_${stats.type}`);
    if (effectiveness(imp, stats.type) > 1) bump(p, 'weaknessCatches');
    if ((imp.tier === 'miniboss' || imp.tier === 'boss') && p.setup.trap === c.startingSetup.trap) bump(p, 'starterBoss');
    p.catches[imp.id] = (p.catches[imp.id] ?? 0) + 1;
    if (imp.tier === 'boss' && location.key && !(p.keys ?? []).includes(location.key.id)) {
      p.keys = [...(p.keys ?? []), location.key.id];
      entry.key = location.key.id;
    }
    const phasesNow = currentPhases(p, location);
    const dive = location.objective?.type === 'dive' ? p.objectives?.[location.id] : undefined;
    const mod = dive?.type === 'dive' && location.objective?.type === 'dive' ? moduleLoot(location.objective, dive, imp.tier) : null;
    for (const l of mod ? [...(imp.loot ?? []), mod] : imp.loot ?? []) {
      if (l.phases && !l.phases.some((ph) => phasesNow.includes(ph))) continue;
      const ch = Math.min(1, l.chance * perks.loot * fx.loot);
      // Appraiser (Curio Society 10): rare drops roll twice.
      const twice = perks.appraiser && ch < 1 && imp.tier !== 'common' && imp.tier !== 'uncommon';
      if (boost?.odds || rng() < ch || (twice && rng() < ch)) {
        let amount = (l.amount ?? 1) * mods.lootMult * (fx.loot >= 2 ? 2 : 1);
        // A fractional haul (a loot bonus on a single card) rounds up or down by chance, so the pack only ever holds whole items.
        if (!Number.isInteger(amount)) amount = rng() < amount % 1 ? Math.ceil(amount) : Math.floor(amount);
        const cap = itemOfKind(data, l.item, 'material')?.carryCap;
        if (cap !== undefined) amount = Math.min(amount, cap - count(p, l.item));
        if (amount > 0) {
          // On a dive the drop is salvage: held in the dive bag until the diver surfaces.
          if (!stowLoot(content, p, location, l.item, amount)) addItem(p, l.item, amount);
          entry.loot.push({ item: l.item, amount });
        }
      }
    }
    // Curio Society: spare shards from commons, and a second part from bosses.
    if (perks.shard && imp.tier === 'common' && rng() < 0.3) {
      const shard = content.guilds?.shards[location.id];
      if (shard) { addItem(p, shard, 1); entry.loot.push({ item: shard, amount: 1 }); }
    }
    if (perks.secondPart && imp.tier === 'boss' && imp.loot?.length && rng() < 0.25) {
      const l = imp.loot[Math.floor(rng() * imp.loot.length)]!;
      addItem(p, l.item, 1);
      entry.loot.push({ item: l.item, amount: 1 });
    }
    // Full Sack: every catch drops at least one material.
    if (mods.minLoot > 0 && entry.loot.length === 0 && imp.loot?.length) {
      const l = imp.loot[Math.floor(rng() * imp.loot.length)]!;
      const amount = Math.max(1, Math.round(mods.minLoot * mods.lootMult));
      addItem(p, l.item, amount);
      entry.loot.push({ item: l.item, amount });
    }
    // Sleigh-Bell Carillon: a catch may keep its bait.
    const keepBait = itemOfKind(data, p.setup.trap, 'trap')?.keepBait;
    if (keepBait && baitTaken > 0 && rng() < keepBait) {
      addItem(p, bait, baitTaken);
      entry.baitUsed = 0;
      entry.baitCost = 0;
      guildNotes.push({ type: 'keep', text: `The Carillon rang and kept your bait (${data.items.get(bait)?.name ?? bait})` });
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
    if (sig === 'hearthfire') p.tally!.bankedCoals = 1;
    // Cosy Mittens, a hunt shield and a Snow Globe (on a mini boss or boss) each stop the pillage.
    const hunted = mods.noPillage || mods.shield || shielded || fx.noPillage;
    if (!hunted) {
      const pillage = rollPillage(content, p, imp, bait, rng, { chance: perks.pillageChance, take: perks.pillageTake });
      if (pillage) entry.pillage = pillage;
      // Undertow (Tide bench 10): half the gold lost to pillage washes back.
      if (pillage && sig === 'tide' && pillage.gold > 0) { const back = Math.floor(pillage.gold / 2); p.gold += back; pillage.gold -= back; }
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
    // Provisioners: a miss on push bait may keep the bait. Every 5th boss escape always does at level 10.
    if (itemOfKind(data, bait, 'bait')?.role === 'push' && baitTaken > 0) {
      let keep = false;
      if (perks.secondHelping && imp.tier === 'boss') { bump(p, 'bossEscape'); keep = (p.tally!.bossEscape ?? 0) % 5 === 0; }
      if (!keep && perks.keepPush > 0 && rng() < perks.keepPush) keep = true;
      if (keep) {
        addItem(p, bait, baitTaken);
        entry.baitUsed = 0;
        entry.baitCost = 0;
        bump(p, 'kept');
        guildNotes.push({ type: 'keep', text: `Your push bait was kept (${data.items.get(bait)?.name ?? bait})` });
      }
    }
    // Deep Freeze (Frost bench 10): an escaped boss is chilled for the next attempt.
    if (sig === 'frost' && imp.tier === 'boss') {
      const g = (p.guilds ??= { xp: {}, donated: {}, contracts: {}, cbase: {}, done: [], trials: [], tuned: [] });
      g.chill = { imp: imp.id, n: Math.min(2, (g.chill?.imp === imp.id ? g.chill.n : 0) + 1) };
    }
    track(imp, false);
  }
  // Win or lose, a Boss Duel wipes the area's own loop (orders, sleigh run) back to the start.
  if (duel && resetObjective(p, location)) entry.duelReset = true;
  if (shielded) useBuff(p, 'bossShield');

  // Cheer Meter and events: after the hunt, boons and buffs count down, then the meter moves and events roll.
  const caught = entry.outcome === 'catch';
  const cheer = cheerAfterHunt(content, p, imp, caught, mods, rng);
  if (cheer) entry.cheer = cheer;
  const loopPips = (entry.objective?.orders ? content.constants.cheer.orderPips * entry.objective.orders : 0) + (entry.objective?.pips ?? 0);
  if (loopPips > 0 && content.constants.cheer.enabled) {
    const extra = cheerAddPips(content, p, loopPips);
    if (extra > 0) {
      const c = p.cheer!;
      entry.cheer = { gained: (cheer?.gained ?? 0) + extra, lost: cheer?.lost ?? 0, pips: c.pips, ...(c.pips >= content.constants.cheer.full ? { full: true } : {}) };
    }
  }
  tickBoons(p);
  tickBuffs(p);
  const notes = [...(caught ? trustAfterCatch(content, p, imp, rng) : []), ...eventsAfterHunt(content, p, { imp, caught, trapType: stats.type }, rng)];
  if (notes.length) entry.events = notes;
  guildCounters(content, p, imp, caught, stats.type);
  guildNotes.push(...guildAfterHunt(content, p, {
    imp, caught, first: !!entry.firstCatch, pushing: isPushing(content, p), charmUsed: entry.charmUsed, gold: entry.gold, loot: entry.loot,
    boon: hadBoon, allured: baseStats.allure > 1, trapType: stats.type,
  }));
  if (guildNotes.length) entry.guild = guildNotes;
  if (p.setup.bait) entry.baitLeft = { item: p.setup.bait, amount: count(p, p.setup.bait) };
  return { ok: true, player: p, entry };
}

/**
 * Rolls whether an escaped imp pillages, and applies it. Safety rails: gold never drops below
 * `goldFloor`, points never drop below the current rank's threshold, and only the armed bait is taken.
 */
/** For a boss lure: true when it would draw its boss here right now, false when it would fizzle. Null for any other bait. */
export function lureReady(content: Content, p: PlayerState, locationId: string, baitId: string | null): boolean | null {
  const data = gameData(content);
  const location = data.locations.get(locationId);
  if (!location || !itemOfKind(data, baitId, 'bait')?.lure) return null;
  if (!baitWorksHere(location, baitId)) return false;
  return objectiveWeights(p, location, impWeights(data, location, baitId)).some((w) => w > 0);
}

export function rollPillage(content: Content, p: PlayerState, imp: Imp, bait: string, rng: Rng, cut = { chance: 1, take: 1 }): Pillage | undefined {
  const cfg = content.constants.pillage;
  const rule = imp.pillage ?? cfg.tiers[imp.tier];
  if (rng() >= rule.chance * cut.chance) return undefined;

  const pool = [...rule.takes];
  const kinds: PillageKind[] = [];
  while (kinds.length < rule.kinds && pool.length) kinds.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]!);

  const out: Pillage = { gold: 0, points: 0 };
  const safe: PillageKind[] = [];
  for (const kind of kinds) {
    if (kind === 'gold') {
      const want = rule.goldPct !== undefined
        ? Math.min(Math.round(p.gold * rule.goldPct * cut.take), Math.round(imp.gold * (rule.goldCap ?? Infinity) * cut.take))
        : Math.round(imp.gold * (rule.goldCap ?? 1) * cut.take);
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
      const want = Math.max(1, Math.round((min + Math.floor(rng() * (max - min + 1))) * cut.take));
      // Bait the player crafted is hardest to steal; thieves often come away empty-handed.
      const crafted = content.recipes.some((r) => r.output.item === bait);
      const isLure = rule.lureChance !== undefined && !!itemOfKind(gameData(content), bait, 'bait')?.lure;
      const saved = isLure ? rng() >= rule.lureChance! : rng() < (crafted ? cfg.baitSave.crafted : cfg.baitSave.bought);
      const take = saved ? 0 : Math.min(isLure ? 1 : want, count(p, bait));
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

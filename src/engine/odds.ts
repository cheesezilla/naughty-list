import type { Imp, Location } from '../content/schema.js';
import { gameData, itemOfKind, type GameData } from './data.js';
import type { Content } from '../content/schema.js';
import type { PlayerState, Setup } from './player.js';
import { fightMods } from './guilds.js';

export interface SetupStats {
  power: number;
  luck: number;
  /** Allure rating: the multiplier on rare, mini boss and boss weights (1 is neutral). */
  allure: number;
  type: string | null;
}

/** Total power, luck and Allure rating for a setup in a location. */
export function setupStats(content: Content, setup: Setup, location: Location, extraAllureBonus = 0): SetupStats {
  const data = gameData(content);
  const trap = itemOfKind(data, setup.trap, 'trap');
  const base = itemOfKind(data, setup.base, 'base');
  const bait = itemOfKind(data, setup.bait, 'bait');
  const charm = itemOfKind(data, setup.charm, 'charm');

  const rawPower = (trap?.power ?? 0) + (base?.power ?? 0) + (charm?.power ?? 0);
  const affinity = base?.affinity && trap && base.affinity.types.includes(trap.type) ? base.affinity.powerBonus : 0;
  const charmAffinity = charm?.affinity && trap && charm.affinity.types.includes(trap.type) ? charm.affinity.powerBonus : 0;
  const power = rawPower * (1 + (charm?.powerBonus ?? 0) + affinity + charmAffinity);
  const luck = (trap?.luck ?? 0) + (base?.luck ?? 0) + (charm?.luck ?? 0);

  let allure = 0;
  if (bait) {
    // Trap, base and boon bonuses stack up to the cap; a bait rated above the cap keeps its own rating. The charm lifts any setup past it.
    const standard = bait.allure + (trap?.allure ?? 0) + (base?.allure ?? 0) + extraAllureBonus;
    allure = Math.min(Math.max(content.constants.allureCap, bait.allure), standard) + (charm?.allure ?? 0);
  }
  return { power, luck, allure, type: trap?.type ?? null };
}

/** Type multiplier of the trap against an imp: 0 immune, 0.5 resists, 1 normal, 1.5 weak. */
export function effectiveness(imp: Imp, type: string | null): number {
  if (!type) return 0;
  const e = imp.effectiveness as Record<string, number | undefined> | undefined;
  return e?.[type] ?? 1;
}

/**
 * Luck's multiplier for an elf: `scale` x the weight of its tier. Luck is strongest against common
 * elves and weakest against bosses, so power is what beats a boss. Defaults to 1 (plain L^2).
 */
export function luckFactor(constants: Content['constants'] | undefined, imp: Imp): number {
  const l = constants?.luck;
  return l ? l.scale * l.tierWeight[imp.tier] : 1;
}

/** C = clamp((P*E + f*L^2) / (P*E + M), 0, cap), f = luckFactor; luck only counts when E > 0. */
export function catchChance(stats: SetupStats, imp: Imp, cap: number, luckMult = 1): number {
  const e = effectiveness(imp, stats.type);
  if (e <= 0) return 0;
  const pe = stats.power * e;
  const c = (pe + luckMult * stats.luck * stats.luck) / (pe + imp.power);
  return Math.max(0, Math.min(cap, c));
}

/** True when the armed bait works in this location (every bait works where the location lists none). */
export function baitWorksHere(location: Location, baitId: string | null): boolean {
  // A cooked dish (its portion) is bait in the kitchen, whatever the area lists.
  return !location.baits || (baitId !== null && (location.baits.includes(baitId) || (baitId.startsWith('dish_') && location.objective?.type === 'kitchen')));
}

/** Highest Allure rating the hunt bars scale to (a top non-standard bait plus the Jingle Bell Charm). */
export const ALLURE_BAR_MAX = 2;
/** Allure rating as a 0 to 1 rate for the tier bars. */
export function allureRate(allure: number): number {
  return Math.min(1, allure / ALLURE_BAR_MAX);
}

/** Encounter weights for every imp in a location with a given bait. */
export function impWeights(data: GameData, location: Location, baitId: string | null, allure = 1): number[] {
  const bait = itemOfKind(data, baitId, 'bait');
  const rare = bait?.rareMultiplier ?? 1;
  return location.imps.map((imp) => {
    // A boss lure draws only the elves that name it; everything else stays away.
    const w = (baitId ? imp.baitWeights?.[baitId] : undefined) ?? (bait?.lure ? 0 : imp.weight);
    if (imp.tier === 'common') return w;
    const a = imp.tier === 'uncommon' ? 1 : allure;
    return w * rare * a;
  });
}

export interface ImpOdds {
  imp: Imp;
  encounter: number;
  catchChance: number;
}

export interface HuntOdds {
  stats: SetupStats;
  imps: ImpOdds[];
  /** Chance per hunt of a catch (encounter x catch, summed; every hunt meets an elf). */
  catchPerHunt: number;
  expectedGold: number;
  expectedPoints: number;
}

/** Exact expected outcome of one hunt with this setup, used by the UI and the simulator. */
export function huntOdds(content: Content, setup: Setup, locationId: string, player?: PlayerState): HuntOdds {
  const data = gameData(content);
  const location = data.locations.get(locationId);
  if (!location) throw new Error(`unknown location ${locationId}`);
  const stats = setupStats(content, setup, location);
  const weights = impWeights(data, location, setup.bait, stats.allure);
  const total = weights.reduce((s, w) => s + w, 0) || 1;
  // With a player, the Tinkers' benches and tuning count (the setup is the one being previewed, so it stands in for the player's).
  const who = player ? { ...player, setup } : undefined;
  const imps = location.imps.map((imp, i) => {
    const fm = who ? fightMods(content, who, imp, true) : undefined;
    const s = fm ? { ...stats, power: stats.power * fm.power } : stats;
    return {
      imp,
      encounter: weights[i]! / total,
      catchChance: baitWorksHere(location, setup.bait) ? catchChance(s, fm?.imp ?? imp, content.constants.catchCap, luckFactor(content.constants, imp) * (fm?.luck ?? 1)) : 0,
    };
  });
  let catchPerHunt = 0;
  let expectedGold = 0;
  let expectedPoints = 0;
  for (const o of imps) {
    const p = o.encounter * o.catchChance;
    catchPerHunt += p;
    expectedGold += p * o.imp.gold;
    expectedPoints += p * o.imp.points;
  }
  return { stats, imps, catchPerHunt, expectedGold, expectedPoints };
}

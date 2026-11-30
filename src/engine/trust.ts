import type { Content, Imp } from '../content/schema.js';
import { grantGrandGift, type EventNote } from './events.js';
import type { PlayerState } from './player.js';
import type { Rng } from './rng.js';
import { guildPerks, guildsOf } from './guilds.js';

/** Santa's trust, saved per player: points earned in each area, by location id. Missing in older saves. */
export type TrustState = Record<string, number>;

/** What the trust levels reached in one area add up to. */
export interface TrustPerks {
  startPips: number; escapeChance: number; steady: number; longer: number; bigPips: number;
  /** Merrymakers: boon draws show one more card. */
  wide: boolean;
  /** Merrymakers level 10 at trust 5: a free Overcharge menu each visit. */
  encore: boolean;
  /** Merrymakers level 10: Cheer Master's extra pip also counts on uncommon catches. */
  bigUncommon: boolean;
}

export const noPerks = (): TrustPerks => ({ startPips: 0, escapeChance: 0, steady: 0, longer: 0, bigPips: 0, wide: false, encore: false, bigUncommon: false });

export const trustPoints = (p: PlayerState, locationId: string): number => p.trust?.[locationId] ?? 0;

/** The level (0 to the last) for some points, and the points where the next level starts (undefined at the top). */
export function trustLevel(content: Content, points: number): { level: number; next?: number; from: number } {
  const levels = content.constants.trust.levels;
  let level = 0;
  for (const l of levels) if (points >= l.at) level += 1;
  return { level, next: levels[level]?.at, from: level ? levels[level - 1]!.at : 0 };
}

/** The Cheer perks from every level the player has reached in this area. They stack; Steady Cheer takes the longest. */
export function trustPerks(content: Content, p: PlayerState, locationId: string): TrustPerks {
  const out = noPerks();
  const t = content.constants.trust;
  if (!t.enabled) return out;
  const { level } = trustLevel(content, trustPoints(p, locationId));
  for (const l of t.levels.slice(0, level)) {
    out.startPips += l.startPips; out.escapeChance = Math.min(1, out.escapeChance + l.escapeChance); out.longer += l.longer; out.bigPips += l.bigPips;
    out.steady = Math.max(out.steady, l.steady);
  }
  // Merrymakers amplify the perks already earned in this area. They never add trust to another area.
  const m = guildPerks(content, p).merry;
  if (m > 0) {
    if (m >= 2 && out.startPips > 0) out.startPips += 1;
    if (m >= 4 && level >= 2) out.escapeChance = Math.min(1, out.escapeChance + 0.25);
    if (m >= 6 && level >= 3) out.wide = true;
    if (m >= 7 && level >= 3) out.steady += 5;
    if (m >= 8 && level >= 4) out.longer += 0.15;
    if (m >= 10 && level >= 5) { out.encore = true; out.bigUncommon = true; }
  }
  return out;
}

/** Arriving in an area: the fresh Cheer Meter starts with the pips its trust perk gives. Never reaches a full meter. */
export function applyTrustOnArrival(content: Content, p: PlayerState, locationId: string): void {
  const n = trustPerks(content, p, locationId).startPips;
  if (n <= 0 || !content.constants.cheer.enabled) return;
  const s = (p.cheer ??= { pips: 0, held: false, carry: 0, active: [], sinceRare: 0, sinceLegendary: 0 });
  s.pips = Math.max(s.pips, Math.min(content.constants.cheer.full - 1, n));
}

/** A catch earns trust in the area it was made in. Returns a log note for each level reached and each Grand Gift it paid. */
export function trustAfterCatch(content: Content, p: PlayerState, imp: Imp, rng: Rng): EventNote[] {
  const t = content.constants.trust;
  if (!t.enabled) return [];
  let gain = t.points[imp.tier as keyof typeof t.points] ?? 0;
  if (gain <= 0) return [];
  const area = p.location;
  const trust = (p.trust ??= {});
  const before = trust[area] ?? 0;
  // Merrymakers: +4% a level, the first 200 points of an area count double, and Carol of Thanks pays out here.
  const merry = guildPerks(content, p).merry;
  gain *= 1 + 0.04 * merry;
  if (merry >= 3) gain += Math.min(gain, Math.max(0, 200 - before));
  const bonus = p.guilds?.bonusTrust?.[area];
  if (bonus) { gain += bonus; delete guildsOf(p).bonusTrust![area]; }
  const after = Math.round((before + gain) * 100) / 100;
  trust[area] = after;
  const notes: EventNote[] = [];
  const lb = trustLevel(content, before).level;
  const la = trustLevel(content, after).level;
  for (let i = lb; i < la; i++) {
    const l = t.levels[i]!;
    notes.push({ type: 'trust', id: `trust_${area}_${i + 1}`, name: `Santa's trust: level ${i + 1}`, text: `${l.name}. ${l.text}` });
    if (l.grand) { const g = grantGrandGift(content, p, rng); if (g) notes.push(g); }
  }
  const top = t.levels[t.levels.length - 1]!.at;
  const every = merry >= 9 ? Math.round(t.overflowEvery * 0.75) : t.overflowEvery;
  const done = (x: number) => (x > top ? Math.floor((x - top) / every) : 0);
  for (let i = done(before); i < done(after); i++) {
    const g = grantGrandGift(content, p, rng);
    if (g) notes.push(g);
  }
  return notes;
}

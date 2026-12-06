import type { Content, GuildRule, Imp, PowerType } from '../content/schema.js';
import { gameData, itemOfKind } from './data.js';
import { statValue } from './achievements.js';
import { addItem, bump, count, type ActionResult, type PlayerState } from './player.js';
import { trustLevel, trustPoints } from './trust.js';

/** Elf Guilds, saved per player. Created on first use; missing in older saves. */
export interface GuildState {
  /** The guilds opened (the first Shredwell catch). */
  open?: boolean;
  /** The badge being worn, or none yet. */
  active?: string | null;
  /** Hunt number of the last guild switch. */
  switchedAt?: number;
  /** Guilds whose welcome story was shown (the first visit to each guild's screen). */
  visited?: string[];
  /** The Tinkers' focus bench, and the hunt of the last focus change. */
  focus?: PowerType | null;
  focusAt?: number;
  /** XP by guild id, and by bench (`tinkers:<type>`) for the Tinkers. */
  xp: Record<string, number>;
  /** XP bought with gold, by the same keys. */
  donated: Record<string, number>;
  /** Progress on contracts that count up (catches, gold, loot), by contract id. */
  contracts: Record<string, number>;
  /** Trust level when a trust contract started. */
  cbase: Record<string, number>;
  /** Contracts finished (repeats included) and trials passed at least once (these earned their title). */
  done: string[];
  trials: string[];
  /** Traps tuned at a bench. */
  tuned: string[];
  /** Contract slots (`guild:location`): how many were finished, the last one, and the hunt of the last finish (it starts the cooldown). */
  slots?: Record<string, SlotState>;
  /** The same for trials, by guild id. */
  tslots?: Record<string, SlotState>;
  /** A trial posted again counts from the totals when it was posted. */
  tbase?: Record<string, number>;
  /** Trust from Carol of Thanks, paid out on the next catch in that area. */
  bonusTrust?: Record<string, number>;
  /** Deep Freeze: the boss that escaped and how many chills it carries. */
  chill?: { imp: string; n: number };
}

export interface SlotState { n: number; last: string; at: number }

export const guildsOf = (p: PlayerState): GuildState =>
  (p.guilds ??= { xp: {}, donated: {}, contracts: {}, cbase: {}, done: [], trials: [], tuned: [] });

/** A line about guilds for the hunt log and popups. */
export interface GuildNote {
  type: 'open' | 'contract' | 'trial' | 'level' | 'keep' | 'second' | 'forged';
  text: string;
  id?: string;
  guild?: string;
  xp?: number;
  level?: number;
}

export const benchKey = (type: string) => `tinkers:${type}`;

export function levelFor(content: Content, xp: number): number {
  let level = 0;
  let sum = 0;
  for (const need of content.guilds?.xpTable ?? []) { sum += need; if (xp >= sum) level += 1; }
  return level;
}

/** Level, XP into the next level and what it needs (undefined at the top). */
export function levelProgress(content: Content, xp: number): { level: number; into: number; need?: number } {
  const t = content.guilds?.xpTable ?? [];
  const level = levelFor(content, xp);
  const before = t.slice(0, level).reduce((a, b) => a + b, 0);
  return { level, into: xp - before, need: t[level] };
}

export const benchLevel = (content: Content, p: PlayerState, type: string): number => levelFor(content, p.guilds?.xp[benchKey(type)] ?? 0);

/** A guild's level. The Tinkers show their highest bench. */
export function guildLevel(content: Content, p: PlayerState, id: string): number {
  if (id === 'tinkers') return Math.max(0, ...(content.guilds?.benches ?? []).map((b) => benchLevel(content, p, b.type)));
  return levelFor(content, p.guilds?.xp[id] ?? 0);
}

/** XP shown for a guild: the best bench for the Tinkers. */
export function guildXp(p: PlayerState, id: string, benches: string[] = []): number {
  if (id === 'tinkers') return Math.max(0, ...benches.map((b) => p.guilds?.xp[benchKey(b)] ?? 0));
  return p.guilds?.xp[id] ?? 0;
}

/** What the worn badge gives right now. */
export interface GuildPerks {
  id: string | null;
  level: number;
  keepPush: number;
  pillageChance: number;
  pillageTake: number;
  secondHelping: boolean;
  allure: number;
  unseen: number;
  watchfire: boolean;
  loot: number;
  shard: boolean;
  secondPart: boolean;
  appraiser: boolean;
  merry: number;
  bench: PowerType | null;
  benchLevel: number;
}

const none = (): GuildPerks => ({
  id: null, level: 0, keepPush: 0, pillageChance: 1, pillageTake: 1, secondHelping: false, allure: 1, unseen: 1, watchfire: false,
  loot: 1, shard: false, secondPart: false, appraiser: false, merry: 0, bench: null, benchLevel: 0,
});

export function guildPerks(content: Content, p: PlayerState): GuildPerks {
  const out = none();
  const g = p.guilds;
  if (!content.guilds || !g?.open || !g.active) return out;
  out.id = g.active;
  if (g.active === 'tinkers') {
    if (g.focus) { out.bench = g.focus; out.benchLevel = benchLevel(content, p, g.focus); out.level = out.benchLevel; }
    return out;
  }
  const L = levelFor(content, g.xp[g.active] ?? 0);
  out.level = L;
  switch (g.active) {
    case 'provisioners':
      out.keepPush = 0.025 * L;
      if (L >= 3) out.pillageChance = 0.8;
      if (L >= 6) out.pillageTake = 0.7;
      out.secondHelping = L >= 10;
      break;
    case 'lantern':
      out.allure = 1 + 0.015 * L;
      if (L >= 3) out.unseen = 1.25;
      out.watchfire = L >= 10;
      break;
    case 'curio':
      out.loot = 1 + 0.03 * L;
      out.shard = L >= 3;
      out.secondPart = L >= 6;
      out.appraiser = L >= 10;
      break;
    case 'merrymakers':
      out.merry = L;
      break;
  }
  return out;
}

/** The bench signature in play: needs the focused bench at level 10 and a master variant of its type on the setup. */
export function signature(content: Content, p: PlayerState): PowerType | null {
  const perks = guildPerks(content, p);
  if (!perks.bench || perks.benchLevel < 10) return null;
  const trap = itemOfKind(gameData(content), p.setup.trap, 'trap');
  return trap?.masterOf && trap.type === perks.bench ? perks.bench : null;
}

export interface Fight {
  /** Multiplies the setup's power. */
  power: number;
  /** Multiplies luck's weight. */
  luck: number;
  /** The imp with any eased resistance applied. */
  imp: Imp;
}

/** What the Tinkers' benches and tuning change about a fight against `imp`. `expected` averages the randomness (odds screens). */
export function fightMods(content: Content, p: PlayerState, imp: Imp, expected = false): Fight {
  const out: Fight = { power: 1, luck: 1, imp };
  const g = content.guilds;
  if (!g) return out;
  const trap = itemOfKind(gameData(content), p.setup.trap, 'trap');
  if (!trap) return out;
  if (p.guilds?.tuned.includes(trap.id)) out.power *= 1 + g.tuneBonus;
  const perks = guildPerks(content, p);
  if (!perks.bench || perks.bench !== trap.type) return out;
  const L = perks.benchLevel;
  out.power *= 1 + 0.015 * L;
  if (imp.tier === 'miniboss' && L >= 3) out.power *= 1.1;
  if (imp.tier === 'boss' && L >= 8) out.power *= 1.05;
  const e = (imp.effectiveness as Record<string, number | undefined> | undefined)?.[trap.type];
  if (imp.tier === 'boss' && L >= 6 && e !== undefined && e > 0 && e < 1) out.imp = { ...imp, effectiveness: { ...imp.effectiveness, [trap.type]: Math.min(1, e + 0.15) } };
  const sig = signature(content, p);
  if (sig === 'clockwork') out.power *= expected ? 1.2 : p.stats.hunts % 5 === 0 ? 2 : 1;
  if (sig === 'frost' && !expected && p.guilds?.chill?.imp === imp.id) out.power *= 1 + 0.2 * p.guilds.chill.n;
  if (sig === 'hearthfire') out.power *= expected ? 1.1 : p.tally?.bankedCoals ? 1.25 : 1;
  if (sig === 'carol' && (imp.tier === 'common' || imp.tier === 'uncommon')) out.luck = 2;
  return out;
}

/** Lantern Watch: multiplies the weights of elves the player has no portrait of. */
export function guildWeights(content: Content, p: PlayerState, imps: Imp[], weights: number[]): number[] {
  const perks = guildPerks(content, p);
  let w = weights;
  if (perks.unseen > 1) w = w.map((x, i) => ((p.catches[imps[i]!.id] ?? 0) === 0 ? x * perks.unseen : x));
  // Watchfire: a rare, mini boss or boss at least once every 12 hunts.
  if (perks.watchfire && (p.tally?.sinceBig ?? 0) >= 11) {
    const big = w.map((x, i) => (imps[i]!.tier === 'rare' || imps[i]!.tier === 'miniboss' || imps[i]!.tier === 'boss' ? x : 0));
    if (big.some((x) => x > 0)) w = big;
  }
  return w;
}

// ---------- XP, contracts and trials ----------

const nameOf = (content: Content, id: string) => content.guilds?.guilds.find((x) => x.id === id)?.short ?? id;
const benchName = (content: Content, type: string) => content.guilds?.benches.find((b) => b.type === type)?.name ?? type;

/** Adds XP to a guild or bench key. The Tinkers' second and later benches level 20% faster. */
function gain(content: Content, s: GuildState, key: string, amount: number, notes: GuildNote[]): void {
  const g = content.guilds!;
  let n = amount;
  if (key.startsWith('tinkers:') && g.benches.some((b) => benchKey(b.type) !== key && levelFor(content, s.xp[benchKey(b.type)] ?? 0) >= 3)) n *= g.xp.secondBench;
  const before = levelFor(content, s.xp[key] ?? 0);
  s.xp[key] = Math.round(((s.xp[key] ?? 0) + n) * 100) / 100;
  const after = levelFor(content, s.xp[key]);
  if (after > before) {
    const label = key.startsWith('tinkers:') ? benchName(content, key.slice(8)) : nameOf(content, key);
    notes.push({ type: 'level', text: `${label} reached level ${after}`, guild: key.startsWith('tinkers:') ? 'tinkers' : key, level: after });
  }
}

const keyOf = (guild: string, bench?: string) => (guild === 'tinkers' ? benchKey(bench ?? 'clockwork') : guild);

export interface GuildHuntContext {
  imp: Imp;
  caught: boolean;
  /** First ever catch of this imp. */
  first: boolean;
  pushing: boolean;
  charmUsed: boolean;
  /** Gold the catch paid. */
  gold: number;
  loot: { item: string; amount: number }[];
  /** A Cheer boon was in play. */
  boon: boolean;
  /** The bait's Allure rating was above 1. */
  allured: boolean;
  trapType: string | null;
}

/** A stable pseudo-random number from a key and a count, so a posting never changes between screens and hunts. */
function roll(key: string, n: number): number {
  let h = 2166136261 ^ n;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

const contractSlot = (guild: string, location: string) => `${guild}:${location}`;

/** Hunts until a guild posts its next contract in an area (0 when one is posted). */
export function contractWait(content: Content, p: PlayerState, guild: string, location: string): number {
  const sl = p.guilds?.slots?.[contractSlot(guild, location)];
  if (!sl || !content.guilds) return 0;
  return Math.max(0, sl.at + content.guilds.contractCooldown - p.stats.hunts);
}

/** The contract a guild has posted in a location: a random one from its pool, a new one after each finish and a cooldown. */
export function currentContract(content: Content, p: PlayerState, guild: string, location: string) {
  if (contractWait(content, p, guild, location) > 0) return undefined;
  const pool = content.guilds?.contracts.filter((c) => c.guild === guild && c.location === location) ?? [];
  const key = contractSlot(guild, location);
  const sl = p.guilds?.slots?.[key];
  const from = pool.length > 1 ? pool.filter((c) => c.id !== sl?.last) : pool;
  return from[Math.floor(roll(key, sl?.n ?? 0) * from.length)];
}

type Trial = NonNullable<Content['guilds']>['trials'][number];

/** A trial that was passed can be posted again only if it counts a stretch of play, not a one-off milestone. */
const repeatable = (t: Trial) => t.repeat ?? (t.rule.type === 'stat' || t.rule.type === 'catch_with');

/** Hunts until a guild posts its next trial (0 when one is posted). */
export function trialWait(content: Content, p: PlayerState, guild: string): number {
  const sl = p.guilds?.tslots?.[guild];
  if (!sl || !content.guilds) return 0;
  return Math.max(0, sl.at + content.guilds.trialCooldown - p.stats.hunts);
}

/** The trial a guild has posted: random among those not passed yet and the repeatable ones, never the same twice in a row. */
export function currentTrial(content: Content, p: PlayerState, guild: string): Trial | undefined {
  if (trialWait(content, p, guild) > 0) return undefined;
  const sl = p.guilds?.tslots?.[guild];
  const all = content.guilds?.trials.filter((t) => t.guild === guild && (!p.guilds?.trials.includes(t.id) || repeatable(t))) ?? [];
  const from = all.length > 1 ? all.filter((t) => t.id !== sl?.last) : all;
  return from[Math.floor(roll(`trial:${guild}`, sl?.n ?? 0) * from.length)];
}

function ruleMet(rule: GuildRule, ctx: GuildHuntContext): boolean {
  if (rule.type !== 'catch' || !ctx.caught) return false;
  return (!rule.imp || rule.imp === ctx.imp.id) && (!rule.tier || rule.tier === ctx.imp.tier) && (!rule.trapType || rule.trapType === ctx.trapType)
    && (!rule.push || ctx.pushing) && (!rule.noCharm || !ctx.charmUsed) && (!rule.boon || ctx.boon);
}

/** Progress on a contract: counters for catches, gold and loot, live values for trust and boons. */
export function contractProgress(content: Content, p: PlayerState, c: NonNullable<Content['guilds']>['contracts'][number]): { have: number; need: number } {
  const s = p.guilds;
  const r = c.rule;
  switch (r.type) {
    case 'trust_up': {
      const level = trustLevel(content, trustPoints(p, c.location)).level;
      return { have: Math.max(0, Math.min(1, level - (s?.cbase[c.id] ?? level))), need: 1 };
    }
    case 'boons': return { have: Math.min(r.n, p.cheer?.active.length ?? 0), need: r.n };
    case 'catch': case 'gold': case 'loot': return { have: Math.min(r.n, Math.floor(s?.contracts[c.id] ?? 0)), need: r.n };
    default: return { have: 0, need: 1 };
  }
}

/** The lifetime total a counting trial reads (0 for the others). */
function trialTotal(content: Content, p: PlayerState, t: Trial): number {
  const r = t.rule;
  if (r.type === 'catch_with') return (p.tally ?? {})[`cw:${r.imp}:${r.trapType}`] ?? 0;
  if (r.type === 'stat') return r.stat === 'grands' ? (p.events?.grands ?? 0) : statValue(content, p, r.stat as never);
  return 0;
}

/** Progress on a trial: lifetime counters and live values. A trial passed before counts from when it was posted again. */
export function trialProgress(content: Content, p: PlayerState, t: Trial): { have: number; need: number } {
  const r = t.rule;
  const base = p.guilds?.trials.includes(t.id) ? p.guilds.tbase?.[t.id] ?? trialTotal(content, p, t) : 0;
  const data = gameData(content);
  const tl = p.tally ?? {};
  const cap = (have: number, need: number) => ({ have: Math.min(need, have), need });
  switch (r.type) {
    case 'hold_gold': return cap(p.gold, r.n);
    case 'portraits': {
      const all = [...data.imps.keys()];
      return { have: all.filter((id) => (p.catches[id] ?? 0) > 0).length, need: all.length };
    }
    case 'craft_all_traps': {
      const traps = content.recipes.map((x) => data.items.get(x.output.item)).filter((i) => i?.kind === 'trap' && !(i as { sealed?: boolean }).sealed);
      return { have: traps.filter((i) => (tl[`craft:${i!.id}`] ?? 0) > 0).length, need: traps.length };
    }
    case 'trust_areas': return cap(content.locations.filter((l) => trustLevel(content, trustPoints(p, l.id)).level >= r.level).length, r.n);
    case 'catch_with': return cap(trialTotal(content, p, t) - base, r.n);
    case 'stat': return cap(trialTotal(content, p, t) - base, r.n);
    default: return { have: 0, need: 1 };
  }
}

/**
 * Runs after every hunt: opens the guilds, awards XP to the worn badge, advances contracts, and finishes trials.
 * Returns the log lines. Does nothing before the guilds exist in the content.
 */
export function guildAfterHunt(content: Content, p: PlayerState, ctx: GuildHuntContext): GuildNote[] {
  const g = content.guilds;
  if (!g) return [];
  const s = guildsOf(p);
  const notes: GuildNote[] = [];
  if (!s.open) {
    if ((p.catches[g.opensOn] ?? 0) === 0) return notes;
    s.open = true;
    notes.push({ type: 'open', text: 'The Elf Guilds are open. The elves you freed have gone home to their trade guilds and will take you in.' });
  }
  const loc = p.location;
  // XP for the worn badge: a little for every catch, a lot for freed elves from a repeat boss catch.
  if (ctx.caught && s.active) {
    const perks = guildPerks(content, p);
    const key = s.active === 'tinkers' ? (perks.bench && perks.bench === ctx.trapType ? benchKey(perks.bench) : null) : s.active;
    if (key) {
      const fits = s.active === 'provisioners' ? ctx.pushing
        : s.active === 'lantern' ? ctx.allured
        : s.active === 'curio' ? ctx.loot.length > 0
        : s.active === 'merrymakers' ? ctx.boon : true;
      const freed = (ctx.imp.tier === 'miniboss' || ctx.imp.tier === 'boss') && !ctx.first;
      gain(content, s, key, g.xp.catch + (freed ? g.xp.freedBoss * (fits ? g.xp.fitMult : 1) : 0), notes);
    }
  }
  // Contracts: one open contract per guild in this area.
  for (const guild of g.guilds) {
    const c = currentContract(content, p, guild.id, loc);
    if (!c) continue;
    let done = false;
    switch (c.rule.type) {
      case 'catch': if (ruleMet(c.rule, ctx)) { s.contracts[c.id] = (s.contracts[c.id] ?? 0) + 1; done = s.contracts[c.id]! >= c.rule.n; } break;
      case 'gold': if (ctx.caught) { s.contracts[c.id] = (s.contracts[c.id] ?? 0) + ctx.gold; done = s.contracts[c.id]! >= c.rule.n; } break;
      case 'loot': {
        const rule = c.rule;
        const got = ctx.loot.filter((l) => l.item === rule.item).reduce((a, l) => a + l.amount, 0);
        if (got) { s.contracts[c.id] = (s.contracts[c.id] ?? 0) + got; done = s.contracts[c.id]! >= rule.n; }
        break;
      }
      case 'trust_up': {
        const level = trustLevel(content, trustPoints(p, c.location)).level;
        s.cbase[c.id] ??= level;
        done = level > s.cbase[c.id]!;
        break;
      }
      case 'boons': done = (p.cheer?.active.length ?? 0) >= c.rule.n; break;
    }
    if (done) {
      s.done.push(c.id);
      delete s.contracts[c.id];
      delete s.cbase[c.id];
      const slot = contractSlot(c.guild, c.location);
      (s.slots ??= {})[slot] = { n: (s.slots[slot]?.n ?? 0) + 1, last: c.id, at: p.stats.hunts };
      gain(content, s, keyOf(c.guild, c.bench), c.xp, notes);
      notes.push({ type: 'contract', id: c.id, guild: c.guild, xp: c.xp, text: `${nameOf(content, c.guild)} contract done: ${c.name}` });
    }
  }
  // Trials: one posted per guild, a new random one after a long cooldown.
  for (const guild of g.guilds) {
    const t = currentTrial(content, p, guild.id);
    if (!t) continue;
    const again = s.trials.includes(t.id);
    if (again) (s.tbase ??= {})[t.id] ??= trialTotal(content, p, t);
    const { have, need } = trialProgress(content, p, t);
    if (have < need) continue;
    if (!again) s.trials.push(t.id);
    if (s.tbase) delete s.tbase[t.id];
    (s.tslots ??= {})[guild.id] = { n: (s.tslots[guild.id]?.n ?? 0) + 1, last: t.id, at: p.stats.hunts };
    gain(content, s, keyOf(t.guild, t.bench), t.xp, notes);
    notes.push({ type: 'trial', id: t.id, guild: t.guild, xp: t.xp, text: `${nameOf(content, t.guild)} trial passed: ${t.name}.${again ? '' : ` Title earned: ${t.title}`}` });
  }
  return notes;
}

/** Counters the hunt keeps for contracts and trials that no other code tracks. */
export function guildCounters(content: Content, p: PlayerState, imp: Imp, caught: boolean, trapType: string | null): void {
  if (!content.guilds) return;
  if (caught) {
    if (imp.tier === 'rare') bump(p, 'rares');
    if (trapType) bump(p, `cw:${imp.id}:${trapType}`);
  }
  const big = imp.tier === 'rare' || imp.tier === 'miniboss' || imp.tier === 'boss';
  (p.tally ??= {}).sinceBig = big ? 0 : (p.tally.sinceBig ?? 0) + 1;
}

// ---------- actions ----------

const fail = (error: string): ActionResult => ({ ok: false, error });

function ready(content: Content, p: PlayerState): string | null {
  if (!content.guilds) return 'There are no guilds yet.';
  if (!p.guilds?.open) return 'The guilds open once you catch Madame Shredwell.';
  return null;
}

/** Hunts until the badge can be switched again (0 when it can). */
export function switchWait(content: Content, p: PlayerState): number {
  const s = p.guilds;
  if (!content.guilds || !s || s.switchedAt === undefined || s.active == null) return 0;
  return Math.max(0, s.switchedAt + content.guilds.switchCooldown - p.stats.hunts);
}

/** Hunts until the Tinkers' focus can change again (0 when it can). */
export function focusWait(content: Content, p: PlayerState): number {
  const s = p.guilds;
  if (!content.guilds || !s || s.focusAt === undefined || !s.focus) return 0;
  return Math.max(0, s.focusAt + content.guilds.switchCooldown - p.stats.hunts);
}

/** Wears a guild's badge. The first badge is free to pick; after a switch there is a hunt cooldown. The Tinkers also need a focus bench. */
export function guildSwitch(content: Content, player: PlayerState, guild: string, focus?: PowerType): ActionResult {
  const bad = ready(content, player);
  if (bad) return fail(bad);
  const g = content.guilds!;
  if (!g.guilds.some((x) => x.id === guild)) return fail('No such guild.');
  const p = structuredClone(player);
  const s = guildsOf(p);
  if (s.active === guild) return fail(`You already wear the ${nameOf(content, guild)} badge.`);
  const wait = switchWait(content, p);
  if (wait > 0) return fail(`You can switch badges again in ${wait} hunt${wait === 1 ? '' : 's'}.`);
  if (guild === 'tinkers') {
    const pick = focus ?? s.focus ?? g.benches.find((b) => !b.locked)?.type;
    const bench = g.benches.find((b) => b.type === pick);
    if (!bench || bench.locked) return fail('Pick a bench to focus on.');
    if (pick !== s.focus) s.focusAt = p.stats.hunts;
    s.focus = pick;
  }
  s.active = guild;
  s.switchedAt = p.stats.hunts;
  return { ok: true, player: p };
}

/** Changes the Tinkers' focus bench. Free the first time, then a hunt cooldown like a guild switch. */
export function guildFocus(content: Content, player: PlayerState, type: PowerType): ActionResult {
  const bad = ready(content, player);
  if (bad) return fail(bad);
  const g = content.guilds!;
  const bench = g.benches.find((b) => b.type === type);
  if (!bench || bench.locked) return fail('That bench is not open yet.');
  const p = structuredClone(player);
  const s = guildsOf(p);
  if (s.focus === type) return fail('That bench is already your focus.');
  const wait = focusWait(content, p);
  if (wait > 0) return fail(`You can change focus again in ${wait} hunt${wait === 1 ? '' : 's'}.`);
  s.focus = type;
  s.focusAt = p.stats.hunts;
  return { ok: true, player: p };
}

/** Gold per XP for a donation: set by the highest main area reached. */
export function donationPrice(content: Content, p: PlayerState): number {
  const prices = content.guilds?.donate.pricePerXp ?? {};
  const reached = content.locations.filter((l) => !l.side && p.unlocked.includes(l.id)).map((l) => prices[l.id]).filter((x): x is number => x !== undefined);
  return reached.at(-1) ?? Object.values(prices)[0] ?? 0;
}

/** Most XP a key can still buy: donated XP stays at most `maxShare` of the total. */
export function donationRoom(content: Content, p: PlayerState, key: string): number {
  const g = content.guilds!;
  const xp = p.guilds?.xp[key] ?? 0;
  const d = p.guilds?.donated[key] ?? 0;
  const top = g.xpTable.reduce((a, b) => a + b, 0);
  const share = Math.floor((g.donate.maxShare * xp - d) / (1 - g.donate.maxShare));
  return Math.max(0, Math.min(top - xp, share));
}

/** Buys one chunk of XP for a guild or bench. */
export function guildDonate(content: Content, player: PlayerState, key: string): ActionResult {
  const bad = ready(content, player);
  if (bad) return fail(bad);
  const g = content.guilds!;
  const valid = g.guilds.some((x) => x.id === key && x.id !== 'tinkers') || g.benches.some((b) => !b.locked && benchKey(b.type) === key);
  if (!valid) return fail('No such guild.');
  const chunk = g.donate.chunk;
  if (donationRoom(content, player, key) < chunk) return fail('Donations can pay at most half of a guild\'s XP. Earn some through contracts and hunts first.');
  const cost = chunk * donationPrice(content, player);
  if (player.gold < cost) return fail(`A donation costs ${cost} gold.`);
  const p = structuredClone(player);
  const s = guildsOf(p);
  p.gold -= cost;
  s.donated[key] = (s.donated[key] ?? 0) + chunk;
  gain(content, s, key, chunk, []);
  return { ok: true, player: p };
}

/** The master variant forged from a trap. */
export const masterOf = (content: Content, trapId: string) => content.guilds?.masters.find((m) => m.of === trapId);

/** Tuning cost: a share of the master's gold, and one of its parts. */
export function tuneCost(content: Content, trapId: string): { gold: number; parts: Record<string, number> } | null {
  const m = content.guilds?.masters.find((x) => x.of === trapId || x.id === trapId);
  if (!m) return null;
  const part = Object.keys(m.parts)[0];
  return { gold: Math.round(m.gold * content.guilds!.tuneShare), parts: part ? { [part]: 1 } : {} };
}

/** Tunes a trap at its bench (bench level 3): +8% power for good. */
export function guildTune(content: Content, player: PlayerState, trapId: string): ActionResult {
  const bad = ready(content, player);
  if (bad) return fail(bad);
  const item = itemOfKind(gameData(content), trapId, 'trap');
  if (!item || count(player, trapId) < 1) return fail("You don't have that trap.");
  const cost = tuneCost(content, trapId);
  if (!cost) return fail('That trap cannot be tuned.');
  if (benchLevel(content, player, item.type) < 3) return fail(`Tuning needs the ${benchName(content, item.type)} at level 3.`);
  if (player.guilds?.tuned.includes(trapId)) return fail('That trap is already tuned.');
  if (player.gold < cost.gold) return fail(`Tuning costs ${cost.gold} gold.`);
  for (const [id, n] of Object.entries(cost.parts)) if (count(player, id) < n) return fail(`Tuning needs ${n} ${gameData(content).items.get(id)?.name ?? id}.`);
  const p = structuredClone(player);
  p.gold -= cost.gold;
  for (const [id, n] of Object.entries(cost.parts)) addItem(p, id, -n);
  guildsOf(p).tuned.push(trapId);
  return { ok: true, player: p };
}

/** Forges a master variant: uses up the trap, gold and the area's parts. A trap on the setup is swapped for its master. */
export function forgeMaster(content: Content, player: PlayerState, masterId: string): ActionResult {
  const bad = ready(content, player);
  if (bad) return fail(bad);
  const m = content.guilds!.masters.find((x) => x.id === masterId);
  if (!m) return fail('No such master trap.');
  const data = gameData(content);
  if (benchLevel(content, player, m.type) < m.level) return fail(`The ${benchName(content, m.type)} needs level ${m.level} to forge ${m.name}.`);
  if (count(player, masterId) > 0) return fail(`You already own ${m.name}.`);
  if (count(player, m.of) < 1) return fail(`Forging ${m.name} uses up ${data.items.get(m.of)?.name}. You don't have one.`);
  if (player.gold < m.gold) return fail(`Forging costs ${m.gold} gold.`);
  for (const [id, n] of Object.entries(m.parts)) if (count(player, id) < n) return fail(`Missing parts: need ${n} ${data.items.get(id)?.name ?? id}.`);
  const p = structuredClone(player);
  p.gold -= m.gold;
  for (const [id, n] of Object.entries(m.parts)) addItem(p, id, -n);
  addItem(p, m.of, -1);
  addItem(p, masterId, 1);
  if (p.setup.trap === m.of) p.setup.trap = masterId;
  const s = guildsOf(p);
  s.tuned = s.tuned.filter((x) => x !== m.of);
  bump(p, 'forged');
  return { ok: true, player: p };
}

/** Admin testing tool: sets a guild (or one Tinkers bench) to an exact level by setting its XP to that level's threshold. */
export function adminGuildLevel(content: Content, player: PlayerState, key: string, level: number): ActionResult {
  const g = content.guilds;
  if (!g) return fail('There are no guilds yet.');
  const valid = g.guilds.some((x) => x.id === key && x.id !== 'tinkers') || g.benches.some((b) => !b.locked && benchKey(b.type) === key);
  if (!valid) return fail('No such guild.');
  if (!Number.isInteger(level) || level < 0 || level > g.xpTable.length) return fail(`Pick a level from 0 to ${g.xpTable.length}.`);
  const p = structuredClone(player);
  const s = guildsOf(p);
  if (!s.open) { s.open = true; }
  s.xp[key] = g.xpTable.slice(0, level).reduce((a, b) => a + b, 0);
  s.donated[key] = 0;
  return { ok: true, player: p };
}

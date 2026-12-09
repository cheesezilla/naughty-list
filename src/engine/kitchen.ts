import type { Content, Imp, Location, Objective } from '../content/schema.js';
import { addItem, bump, count, type ActionResult, type PlayerState } from './player.js';
import type { AnyItem } from './data.js';
import type { ObjectiveResult } from './objectives.js';
import type { Rng } from './rng.js';
import { guildsOf } from './guilds.js';

/** The Hearthfire Kitchens: slots, heat ticks, plating, tickets, cooking level, banquets and cook-offs. Counted in hunts, never in time. */
export type KitchenObjective = Extract<Objective, { type: 'kitchen' }>;
export type Dish = KitchenObjective['dishes'][number];
export type Chef = KitchenObjective['chefs'][number];

/** How done a dish is: raw (too early to plate), undercooked, perfect, overcooked or burnt. */
export type Doneness = 'raw' | 'under' | 'perfect' | 'over' | 'burnt';
export type Course = 'starter' | 'main' | 'pudding';
export const COURSES: Course[] = ['starter', 'main', 'pudding'];

export interface Pot { dish: string; ticks: number }
export type Quality = 'perfect' | 'under' | 'over';
export interface Plated { dish: string; q: Quality; hunt: number }
export interface Ticket {
  id: number;
  kind: 'dish' | 'course' | 'stars' | 'banquet';
  dish?: string; course?: Course; stars?: number;
  /** Wishes for a Perfect dish. */
  perfect?: boolean;
  /** Banquet: dishes needed, hunts allowed between plates, and what each dish must be (set when it is posted). */
  n?: number; gap?: number; rule?: KitchenObjective['ramp'][number]['rule'];
}
export interface CourseResult { course: Course; you: number; chef: number; won: boolean; why?: string }
export interface CookOff {
  chef: string;
  /** Hunt number of the last plate, or of the challenge / the end of the last course. */
  last: number;
  course: number;
  /** The judges' wished tag for each course. */
  wished: string[];
  plated: Plated[];
  results: CourseResult[];
}

export interface KitchenState {
  type: 'kitchen';
  known: string[];
  /** One entry per slot the player has (null = empty). */
  pots: (Pot | null)[];
  xp: number;
  level: number;
  /** A banquet was served since the last level-up from banquetFrom on, so the next level may be reached. */
  cleared: boolean;
  spoons: number;
  served: number;
  rail: Ticket[];
  nextTicket: number;
  /** Hunt number of the last plate (one plate per hunt). */
  plateHunt: number;
  /** Hunts of smoke left. */
  smoke: number;
  /** The banquet in progress. */
  banquet: { ticket: number; plated: Plated[]; last: number } | null;
  /** Banquets are locked until this hunt (after a failed one). */
  lockUntil: number;
  cook: CookOff | null;
  /** A chef who stepped away from his stove: only he turns up for `left` more hunts. */
  chef: { imp: string; left: number } | null;
  /** The hunt number a chef can be challenged again, by imp id. */
  cool: Record<string, number>;
  /** The last cook-off, for the Kitchen screen. */
  lastOff?: { hunt: number; chef: string; wins: number; results: CourseResult[]; won: boolean };
  /** Cooking-level-up notes etc. are in the hunt log; this is the last thing that happened in an action. */
  forced?: string;
  /** What the last kitchen action did, for the hunt log (replaced by the next action). */
  logNotes?: string[];
}

export const freshKitchenState = (o: KitchenObjective): KitchenState => ({
  type: 'kitchen', known: [...o.start], pots: [], xp: 0, level: 1, cleared: false, spoons: 0, served: 0, rail: [], nextTicket: 1,
  plateHunt: -1, smoke: 0, banquet: null, lockUntil: 0, cook: null, chef: null, cool: {},
});

export const isKitchen = (o: Objective | undefined): o is KitchenObjective => o?.type === 'kitchen';
export const kitchenOf = (p: PlayerState, location: Location): KitchenState | undefined => {
  const s = p.objectives?.[location.id];
  return location.objective?.type === 'kitchen' && s?.type === 'kitchen' ? s : undefined;
};

export const dishOf = (o: KitchenObjective, id: string): Dish | undefined => o.dishes.find((d) => d.id === id);
export const rampAt = (o: KitchenObjective, level: number) => o.ramp[Math.min(o.ramp.length, Math.max(1, level)) - 1]!;
export const tierAt = (o: KitchenObjective, level: number) => o.tiers[Math.min(o.tiers.length, Math.max(1, level)) - 1]!;
export const chefOf = (o: KitchenObjective, imp: string) => o.chefs.find((c) => c.imp === imp);
/** Cooking slots: one, plus the slot each chef's first catch opens. */
export function slotsOf(o: KitchenObjective, p: PlayerState): number {
  let n = 1;
  for (const c of o.chefs) if (c.slot && (p.catches[c.imp] ?? 0) > 0) n = Math.max(n, c.slot);
  return n;
}
/** True when the level-up bar is full and the next level is waiting on a banquet. */
export const waitingForBanquet = (o: KitchenObjective, s: KitchenState): boolean =>
  s.level < 10 && s.level >= o.banquetFrom && !s.cleared && s.xp >= (o.levels[s.level - 1] ?? Infinity);

/** How done a pot is. Ready at the dish's ticks; Perfect for a window; Overcooked for `overWindows` more windows; then Burnt. */
export function doneness(o: KitchenObjective, dish: Dish, ticks: number): Doneness {
  if (ticks < Math.ceil(dish.ticks * o.earlyShare)) return 'raw';
  if (ticks < dish.ticks) return 'under';
  if (ticks < dish.ticks + o.window) return 'perfect';
  if (ticks < dish.ticks + o.window * (1 + o.overWindows)) return 'over';
  return 'burnt';
}

/** Perfect ticks left, for the pot's bar. */
export const perfectLeft = (o: KitchenObjective, dish: Dish, ticks: number) => Math.max(0, dish.ticks + o.window - ticks);

export const dishItem = (id: string, off: boolean) => `dish_${id}${off ? '_off' : ''}`;
/** The dish a bait item is a portion of, or undefined for any other item. */
export function dishOfItem(o: KitchenObjective, itemId: string | null): { dish: Dish; off: boolean } | undefined {
  if (!itemId?.startsWith('dish_')) return undefined;
  const off = itemId.endsWith('_off');
  const dish = dishOf(o, itemId.slice(5, off ? -4 : undefined));
  return dish ? { dish, off } : undefined;
}

/** Portion items for every dish, as push baits: stars set the Allure, and an off portion keeps `offShare` of the bonus. */
export function dishBaits(content: Content): AnyItem[] {
  const out: AnyItem[] = [];
  for (const l of content.locations) {
    const o = l.objective;
    if (o?.type !== 'kitchen') continue;
    for (const d of o.dishes) {
      const b = o.bait[d.stars - 1]!;
      for (const off of [false, true]) {
        const allure = off ? 1 + (b.allure - 1) * o.offShare : b.allure;
        out.push({ id: dishItem(d.id, off), name: off ? `${d.name} (off)` : d.name, allure, rank: 4, price: null, role: 'push', kind: 'bait' });
      }
    }
  }
  return out;
}

/** Elf power multiplier from the kitchen: Kitchen Rush on the small fry, a dish's smell on any elf, and the chefs' cut on the boss. */
export function kitchenImpMult(content: Content, p: PlayerState, location: Location, imp: Imp): number {
  const o = location.objective;
  if (o?.type !== 'kitchen') return 1;
  const s = kitchenOf(p, location);
  let m = 1;
  if (s && (imp.tier === 'common' || imp.tier === 'uncommon' || imp.tier === 'rare')) m *= rampAt(o, s.level).rush;
  if (imp.tier === 'boss') m *= 1 - bossCut(o, p);
  const d = dishOfItem(o, p.setup.bait);
  if (d) {
    const power = o.bait[d.dish.stars - 1]!.power;
    m *= d.off ? 1 - (1 - power) * o.offShare : power;
  }
  return m;
}

/** Share cut from the boss's power by the chefs caught so far. */
export function bossCut(o: KitchenObjective, p: PlayerState): number {
  return o.chefs.reduce((n, c) => n + (c.cut && (p.catches[c.imp] ?? 0) > 0 ? c.cut : 0), 0);
}

/** Encounter weights: the chefs come only after a cook-off win, and smoke halves the uncommon and the rare. */
export function kitchenWeights(location: Location, s: KitchenState, weights: number[]): number[] {
  if (s.chef) {
    const i = location.imps.findIndex((x) => x.id === s.chef!.imp);
    if (i >= 0) return weights.map((_, j) => (j === i ? 1 : 0));
  }
  if (s.smoke > 0) return weights.map((w, i) => (location.imps[i]!.tier === 'uncommon' || location.imps[i]!.tier === 'rare' ? w / 2 : w));
  return weights;
}

// ---- cooking level and rewards

function addXp(o: KitchenObjective, s: KitchenState, n: number, notes: string[]): void {
  s.xp += n;
  while (s.level < 10 && s.xp >= o.levels[s.level - 1]!) {
    if (s.level >= o.banquetFrom && !s.cleared) {
      if (!waitingNoted.has(s)) { notes.push(`Cooking level ${s.level + 1} is waiting: serve a banquet`); waitingNoted.add(s); }
      return;
    }
    if (s.level >= o.banquetFrom) s.cleared = false;
    s.level += 1;
    waitingNoted.delete(s);
    notes.push(`Cooking level ${s.level}!`);
  }
}
const waitingNoted = new WeakSet<KitchenState>();

const factor = (q: Quality) => (q === 'perfect' ? 1.5 : 0.5);

/** Pays one served dish: cooking XP, gold, Santa's trust, a spoon every few tickets, and sometimes an ingredient or a page. */
function payServe(content: Content, p: PlayerState, location: Location, o: KitchenObjective, s: KitchenState, dish: Dish, q: Quality, rng: Rng, out: ObjectiveResult, count1 = true): void {
  const f = factor(q);
  addXp(o, s, Math.round(dish.stars * o.tickets.xpPerStar * f), out.notes);
  const gold = Math.round(dish.stars * o.tickets.goldPerStar * f);
  p.gold += gold;
  out.gold = (out.gold ?? 0) + gold;
  const b = (guildsOf(p).bonusTrust ??= {});
  b[location.id] = (b[location.id] ?? 0) + o.tickets.trust;
  bump(p, 'dishesServed');
  if (q === 'perfect') bump(p, 'perfectPlates');
  if (rng() < o.tickets.extra) {
    const unknown = o.tickets.pages.filter((pg) => !s.known.includes(pg.replace(/^page_/, '')));
    if (unknown.length && rng() < 0.5) {
      const page = unknown[Math.floor(rng() * unknown.length)]!;
      addItem(p, page, 1);
      (out.items ??= []).push({ item: page, amount: 1 });
    } else {
      const item = o.ingredients[Math.floor(rng() * o.ingredients.length)]!;
      addItem(p, item, 2);
      (out.items ??= []).push({ item, amount: 2 });
    }
  }
  if (count1) {
    s.served += 1;
    bump(p, 'ticketsServed');
    if (s.served % o.tickets.spoonEvery === 0 && s.spoons < o.tickets.spoonCap) {
      s.spoons += 1;
      out.notes.push('A Challenge Spoon! Enough tickets served.');
    }
  }
}

// ---- tickets

const fillable = (o: KitchenObjective, d: Dish) => Object.keys(d.ingredients).every((i) => o.ingredients.includes(i));

function newTicket(o: KitchenObjective, s: KitchenState, rng: Rng, banquet: boolean, slots = 1): Ticket {
  const r = rampAt(o, s.level);
  const id = s.nextTicket++;
  if (banquet) return { id, kind: 'banquet', n: Math.max(1, Math.min(r.banquet, slots)), gap: r.gap, rule: r.rule };
  const tier = tierAt(o, s.level);
  const pool = s.known.map((k) => dishOf(o, k)!).filter((d) => d && d.stars <= tier && fillable(o, d));
  const pref = pool.filter((d) => d.stars >= r.minStars);
  const from = pref.length ? pref : pool;
  const perfect = rng() < r.perfectWish;
  const pick = rng();
  const d = from[Math.floor(rng() * from.length)]!;
  if (pick < 0.5) return { id, kind: 'dish', dish: d.id, perfect };
  if (pick < 0.8 && d.course !== 'any') return { id, kind: 'course', course: d.course as Course, stars: undefined, perfect };
  return { id, kind: 'stars', stars: d.stars, perfect };
}

/** Keeps the rail full: one regular ticket (eddy, 6 Dec), and from the banquet level a banquet beside it (unless one just failed). */
export function refillRail(o: KitchenObjective, s: KitchenState, hunts: number, rng: Rng, slots = 1): void {
  const r = rampAt(o, s.level);
  // Never stuck: a banquet never asks for more dishes than cooking slots owned (also fixes saves holding a bigger one).
  for (const t of s.rail) if (t.kind === 'banquet' && t.n && t.n > slots) t.n = Math.max(1, slots);
  s.rail = s.rail.filter((t) => t.kind !== 'banquet' || r.banquet > 0);
  while (s.rail.filter((t) => t.kind !== 'banquet').length < o.tickets.rail) s.rail.push(newTicket(o, s, rng, false));
  if (r.banquet > 0 && !s.rail.some((t) => t.kind === 'banquet') && hunts >= s.lockUntil && !s.banquet) s.rail.push(newTicket(o, s, rng, true, slots));
}

const ticketMatches = (o: KitchenObjective, t: Ticket, d: Dish): boolean => {
  if (t.kind === 'dish') return t.dish === d.id;
  if (t.kind === 'course') return d.course === t.course || d.course === 'any';
  if (t.kind === 'stars') return d.stars >= (t.stars ?? 1);
  return true;
};

// ---- hunt

/** Learns a recipe page straight away; a spare page becomes cooking XP. */
function learnPages(o: KitchenObjective, p: PlayerState, s: KitchenState, out: ObjectiveResult): void {
  for (const d of o.dishes) {
    const page = `page_${d.id}`;
    const n = count(p, page);
    if (n <= 0) continue;
    addItem(p, page, -n);
    if (!s.known.includes(d.id)) {
      s.known.push(d.id);
      out.notes.push(`New recipe: ${d.name} (${d.stars}-star)`);
      bump(p, 'recipesLearned');
      if (n > 1) addXp(o, s, (n - 1) * d.stars * 20, out.notes);
    } else {
      addXp(o, s, n * d.stars * 20, out.notes);
      out.notes.push(`A spare ${d.name} card: ${n * d.stars * 20} cooking XP`);
    }
  }
}

/** Moves the kitchen on after a hunt: pages are learned, the pots heat or cool, a broken succession is lost, a chef's visit ends. */
export function kitchenAfterHunt(content: Content, p: PlayerState, location: Location, o: KitchenObjective, s: KitchenState, imp: Imp, caught: boolean, out: ObjectiveResult, rng: Rng): void {
  const hunts = p.stats.hunts;
  delete s.logNotes;
  while (s.pots.length < slotsOf(o, p)) s.pots.push(null);
  learnPages(o, p, s, out);

  // Chefs: a first catch opens his slot, and any new chef cuts the boss's power.
  if (caught) {
    const c = chefOf(o, imp.id);
    if (c && (p.catches[imp.id] ?? 0) === 1) {
      if (c.slot) out.notes.push(`Slot ${c.slot} opens: ${imp.name} leaves you a pot to cook in`);
      if (c.cut) out.notes.push(`${imp.name} steps away from the stove: the Head Chef is ${Math.round(c.cut * 100)}% weaker (${Math.round(bossCut(o, p) * 100)}% in all)`);
      bump(p, 'chefsCaught');
    }
    while (s.pots.length < slotsOf(o, p)) s.pots.push(null);
  }
  if (s.chef) {
    s.chef.left -= 1;
    if (caught && imp.id === s.chef.imp) { s.chef = null; delete s.forced; }
    else if (s.chef.left <= 0) { out.notes.push(`${chefName(o, location, s.chef.imp)} goes back to the stove`); s.chef = null; delete s.forced; }
    else s.forced = s.chef.imp;
  }

  heat(o, s, caught, rng, out);

  // A broken succession loses its course (or the banquet).
  if (s.cook) checkCookoff(content, p, location, o, s, hunts, rng, out);
  if (s.banquet && hunts - s.banquet.last > (s.rail.find((t) => t.id === s.banquet!.ticket)?.gap ?? rampAt(o, s.level).gap)) {
    out.notes.push('The banquet went cold: a dish came too late. The dishes are spent');
    failBanquet(o, s, hunts);
  }
  refillRail(o, s, hunts, rng, slotsOf(o, p));
}

const chefName = (o: KitchenObjective, location: Location, imp: string) => location.imps.find((i) => i.id === imp)?.name ?? imp;

/** One hunt of heat: a catch heats every busy pot, an escape cools them (or flares one), and smoke heats the rest. */
function heat(o: KitchenObjective, s: KitchenState, caught: boolean, rng: Rng, out: ObjectiveResult): void {
  const want = s.cook ? COURSES[s.cook.course] : undefined;
  const before = s.pots.map((pt) => (pt ? doneness(o, dishOf(o, pt.dish)!, pt.ticks) : null));
  const busy = s.pots.flatMap((pt, i) => (pt ? [i] : []));
  if (caught) for (const i of busy) s.pots[i]!.ticks += o.catchTicks;
  else if (busy.length >= o.flareFrom && rng() < rampAt(o, s.level).flare) {
    const i = busy[Math.floor(rng() * busy.length)]!;
    s.pots[i]!.ticks += o.flareTicks;
    out.notes.push(`Flare-up! Slot ${i + 1}: ${dishOf(o, s.pots[i]!.dish)!.name} jumps ${o.flareTicks} ticks`);
  } else {
    for (const i of busy) {
      const pt = s.pots[i]!;
      const d = dishOf(o, pt.dish)!;
      // An escape never uncooks a dish that is already overcooked.
      if (pt.ticks < d.ticks + o.window) pt.ticks = Math.max(0, pt.ticks - o.missTicks);
    }
  }
  if (s.smoke > 0) {
    for (const i of busy) if (before[i] !== 'burnt') s.pots[i]!.ticks += o.smokeTicks;
    s.smoke -= 1;
  }
  s.pots.forEach((pt, i) => {
    if (!pt) return;
    const d = dishOf(o, pt.dish)!;
    const now = doneness(o, d, pt.ticks);
    if (now === before[i]) return;
    const at = `Slot ${i + 1}: ${d.name}`;
    // In a cook-off a ready dish only goes to the judges if it fits the course they want now.
    const fit = want && d.course !== want && d.course !== 'any' ? ` (the judges want a ${want}, not a ${d.course})` : '';
    if (now === 'under') out.notes.push(`${at} is nearly ready: plate it soon${fit}`);
    else if (now === 'perfect') out.notes.push(`${at} is ready: perfect for ${perfectLeft(o, d, pt.ticks)} more ticks${fit}`);
    else if (now === 'over') out.notes.push(`${at} is overcooked!`);
    else if (now === 'burnt') {
      out.notes.push(`${at} has burnt! Smoke fills the kitchen`);
      s.smoke = o.smokeHunts;
    }
  });
}

// ---- actions

export type KitchenAction = string;
const destText = (dest: string, course: number | undefined): string =>
  dest === 'stock' ? 'kept as bait' : dest === 'banquet' ? 'plated for the banquet' : dest === 'cookoff' ? `plated for the cook-off ${COURSES[course ?? 0] ?? 'course'}` : 'served to a ticket';

/** Player actions in the kitchen. The hunt log gets one line for what happened (dish, slot, doneness, where it went). */
export function kitchenAction(content: Content, p: PlayerState, location: Location, o: KitchenObjective, s: KitchenState, action: string, rng: Rng): ActionResult {
  const [verb, a, b] = action.split(':');
  const slot = Number(a);
  const pt = verb === 'plate' || verb === 'discard' ? s.pots[slot] : null;
  const dish = pt ? dishOf(o, pt.dish) : undefined;
  const dn = pt && dish ? doneness(o, dish, pt.ticks) : undefined;
  const courseBefore = s.cook?.course;
  delete s.logNotes;
  const r = kitchenActionInner(content, p, location, o, s, action, rng);
  if (!r.ok) { return r; }
  let line = '';
  if (verb === 'cook') line = `Slot ${slot + 1}: started ${dishOf(o, b!)?.name ?? b}`;
  else if (verb === 'discard' && dish) line = `Slot ${slot + 1}: binned ${dish.name} (${dn === 'raw' ? 'still cooking' : dn})`;
  else if (verb === 'plate' && dish) {
    line = dn === 'burnt' ? `Slot ${slot + 1}: scraped the burnt ${dish.name} into a Charcoal Lump`
      : `Slot ${slot + 1}: ${dish.name} (${dn === 'perfect' ? 'Perfect' : dn === 'under' ? 'Undercooked' : 'Overcooked'}) ${destText(b!, courseBefore)}`;
  } else if (verb === 'abandon') line = 'Abandoned the cook-off (spoon not refunded)';
  else if (verb === 'challenge') line = `Challenged ${chefName(o, location, a!)} to a cook-off`;
  else if (verb === 'skip') line = 'Skipped a ticket';
  else if (verb === 'serve') line = 'Served a portion from stock to a ticket';
  const s2 = r.player.objectives?.[location.id];
  if (s2?.type === 'kitchen') {
    const rest = s2.logNotes ?? [];
    s2.logNotes = line ? [line, ...rest] : rest.length ? rest : undefined;
    if (!s2.logNotes) delete s2.logNotes;
  }
  return r;
}

const ACTION = /^(cook:\d+:[a-z0-9_]+|plate:\d+:(stock|banquet|cookoff|t\d+)|serve:\d+:[a-z0-9_]+|skip:\d+|challenge:[a-z0-9_]+|abandon|discard:\d+)$/;
/** A cooked dish keeps at most this many portions as bait. */
export const PORTION_CAP = 3;
export const portionsOf = (d: Dish): number => Math.min(d.portions, PORTION_CAP);
export const isKitchenAction = (a: string): boolean => ACTION.test(a);

const fail = (error: string): ActionResult => ({ ok: false, error });

/** Player actions in the kitchen: cook a dish, plate a pot, serve a portion, skip a ticket, challenge a chef. */
function kitchenActionInner(content: Content, p: PlayerState, location: Location, o: KitchenObjective, s: KitchenState, action: string, rng: Rng): ActionResult {
  const hunts = p.stats.hunts;
  const out: ObjectiveResult = { notes: [] };
  while (s.pots.length < slotsOf(o, p)) s.pots.push(null);
  refillRail(o, s, hunts, rng, slotsOf(o, p));
  const [verb, a, b] = action.split(':');

  if (verb === 'cook') {
    const slot = Number(a);
    const d = dishOf(o, b!);
    if (slot >= slotsOf(o, p)) return fail('You do not have that slot yet.');
    if (s.pots[slot]) return fail('That slot is busy.');
    if (!d || !s.known.includes(d.id)) return fail('You do not know that recipe.');
    if (d.stars > tierAt(o, s.level)) return fail(`That dish needs a higher Cooking level (it is a ${d.stars}-star dish).`);
    for (const [i, n] of Object.entries(d.ingredients)) if (count(p, i) < n) return fail(`You are short of ${content.items.materials.find((m) => m.id === i)?.name ?? i}.`);
    for (const [i, n] of Object.entries(d.ingredients)) addItem(p, i, -n);
    s.pots[slot] = { dish: d.id, ticks: 0 };
    bump(p, 'dishesCooked');
    return finish(o, p, s);
  }

  if (verb === 'discard') {
    const pt = s.pots[Number(a)];
    if (!pt) return fail('There is nothing in that slot.');
    s.pots[Number(a)] = null;
    return { ok: true, player: p };
  }

  if (verb === 'skip') {
    const t = s.rail.find((x) => x.id === Number(a));
    if (!t) return fail('That ticket is gone.');
    // Out of spoons a banquet may be skipped for free (eddy, 7 Dec): a stuck player can swap it, but must still serve one to level up.
    if (t.kind === 'banquet' && s.spoons > 0) return fail('A banquet can only be skipped when you have no Challenge Spoons.');
    if (t.kind !== 'banquet') {
      if (s.spoons < 1) return fail('Skipping a ticket costs a Challenge Spoon, and you have none.');
      s.spoons -= 1;
    } else if (s.banquet?.ticket === t.id) s.banquet = null;
    s.rail = s.rail.filter((x) => x.id !== t.id);
    refillRail(o, s, hunts, rng, slotsOf(o, p));
    return { ok: true, player: p };
  }

  if (verb === 'abandon') {
    if (!s.cook) return fail('There is no cook-off going.');
    s.cook = null;
    return finish(o, p, s);
  }

  if (verb === 'serve') {
    if (s.cook) return fail('No ticket dishes during a cook-off: serve the cook-off dish or keep it as bait.');
    const t = s.rail.find((x) => x.id === Number(a));
    const dd = dishOfItem(o, b!);
    if (!t || t.kind === 'banquet') return fail('That ticket cannot take a portion from stock.');
    if (!dd || count(p, b!) < 1) return fail('You have no such portion.');
    if (!ticketMatches(o, t, dd.dish)) return fail('That is not what the ticket asks for.');
    if (t.perfect && dd.off) return fail('This ticket wishes for a Perfect dish.');
    addItem(p, b!, -1);
    s.rail = s.rail.filter((x) => x.id !== t.id);
    payServe(content, p, location, o, s, dd.dish, dd.off ? 'over' : 'perfect', rng, out);
    refillRail(o, s, hunts, rng, slotsOf(o, p));
    return finish(o, p, s);
  }

  if (verb === 'challenge') return challenge(content, p, location, o, s, a!, rng);

  if (verb === 'plate') return plate(content, p, location, o, s, Number(a), b!, rng);
  return fail('You can\'t do that here.');
}

function plate(content: Content, p: PlayerState, location: Location, o: KitchenObjective, s: KitchenState, slot: number, dest: string, rng: Rng): ActionResult {
  const hunts = p.stats.hunts;
  const out: ObjectiveResult = { notes: [] };
  const pt = s.pots[slot];
  if (!pt) return fail('There is nothing in that slot.');
  const d = dishOf(o, pt.dish)!;
  const dn = doneness(o, d, pt.ticks);
  if (dn === 'raw') return fail('It is not ready yet.');
  if (dn === 'burnt') {
    // A burnt dish is ruined: it becomes a Charcoal Lump.
    s.pots[slot] = null;
    addItem(p, o.charcoal, 1);
    bump(p, 'burnt');
    return finish(o, p, s, out);
  }
  if (s.plateHunt === hunts) return fail('You can plate only one dish a hunt.');
  const q: Quality = dn === 'perfect' ? 'perfect' : dn === 'under' ? 'under' : 'over';
  const give = (n: number) => { if (n > 0) addItem(p, dishItem(d.id, q !== 'perfect'), n); };

  if (dest === 'stock') {
    s.pots[slot] = null; s.plateHunt = hunts; give(portionsOf(d));
    if (q === 'perfect') bump(p, 'perfectPlates');
    return finish(o, p, s, out);
  }

  if ((dest.startsWith('t') || dest === 'banquet') && s.cook) return fail('No ticket or banquet dishes during a cook-off.');

  if (dest.startsWith('t')) {
    const t = s.rail.find((x) => x.id === Number(dest.slice(1)));
    if (!t || t.kind === 'banquet') return fail('That ticket is gone.');
    if (!ticketMatches(o, t, d)) return fail('That is not what the ticket asks for.');
    if (t.perfect && q !== 'perfect') return fail('This ticket wishes for a Perfect dish.');
    s.pots[slot] = null; s.plateHunt = hunts; give(portionsOf(d) - 1);
    s.rail = s.rail.filter((x) => x.id !== t.id);
    payServe(content, p, location, o, s, d, q, rng, out);
    refillRail(o, s, hunts, rng, slotsOf(o, p));
    return finish(o, p, s, out);
  }

  if (dest === 'banquet') {
    const t = s.rail.find((x) => x.kind === 'banquet');
    if (!t || !t.n) return fail('There is no banquet on the rail.');
    const bq = s.banquet ?? (s.banquet = { ticket: t.id, plated: [], last: hunts });
    if (bq.plated.length && hunts - bq.last > (t.gap ?? 2)) { failBanquet(o, s, hunts); return finish(o, p, s, out); }
    const ok = banquetRule(t.rule ?? 'none', d, q, bq.plated, t.n);
    if (ok) return fail(ok);
    s.pots[slot] = null; s.plateHunt = hunts; give(portionsOf(d) - 1);
    bq.plated.push({ dish: d.id, q, hunt: hunts }); bq.last = hunts;
    if (bq.plated.length >= t.n) {
      for (const pl of bq.plated) payServe(content, p, location, o, s, dishOf(o, pl.dish)!, pl.q, rng, out, false);
      s.served += 1; bump(p, 'banquets');
      if (s.served % o.tickets.spoonEvery === 0 && s.spoons < o.tickets.spoonCap) s.spoons += 1;
      s.rail = s.rail.filter((x) => x.id !== t.id);
      s.banquet = null;
      s.cleared = true;
      addXp(o, s, 0, out.notes);
      refillRail(o, s, hunts, rng, slotsOf(o, p));
    }
    return finish(o, p, s, out);
  }

  if (dest === 'cookoff') {
    const c = s.cook;
    if (!c) return fail('There is no cook-off going.');
    const chef = chefOf(o, c.chef)!;
    const want = COURSES[c.course]!;
    if (d.course !== want && d.course !== 'any') return fail(`The judges want a ${want} now.`);
    if (c.plated.length && hunts - c.last > o.cookoff.gap) return fail('The course went cold.');
    s.pots[slot] = null; s.plateHunt = hunts; give(portionsOf(d) - 1);
    c.plated.push({ dish: d.id, q, hunt: hunts }); c.last = hunts;
    if (c.plated.length >= chef.dishes) finishCourse(content, p, location, o, s, c, chef, hunts, rng, out);
    return finish(o, p, s, out);
  }
  return fail('You can\'t do that here.');
}

/** Why a dish can't go into a banquet (an error message), or '' when it can. */
function banquetRule(rule: NonNullable<Ticket['rule']>, d: Dish, q: Quality, plated: Plated[], n: number): string {
  if (rule === 'none') return '';
  if (q === 'under') return 'This banquet asks for dishes that are not Undercooked.';
  if (rule === 'perfect') return q === 'perfect' ? '' : 'This banquet asks for Perfect dishes only.';
  if (rule === 's2' && d.stars < 2) return 'Every dish must be 2 stars or more.';
  if ((rule === 's3' || rule === 'half') && d.stars < 3) return 'Every dish must be 3 stars or more.';
  if (rule === 'half') {
    const perfects = plated.filter((x) => x.q === 'perfect').length + (q === 'perfect' ? 1 : 0);
    if (perfects + (n - plated.length - 1) < Math.ceil(n / 2)) return 'This banquet needs at least half the dishes Perfect.';
  }
  return '';
}

/** Ends an action: learns any page a ticket paid. */
function finish(o: KitchenObjective, p: PlayerState, s: KitchenState, out?: ObjectiveResult): ActionResult {
  const learned: ObjectiveResult = { notes: [] };
  learnPages(o, p, s, learned);
  const notes = [...(out?.notes ?? []), ...learned.notes];
  if (notes.length) s.logNotes = notes;
  return { ok: true, player: p };
}

function failBanquet(o: KitchenObjective, s: KitchenState, hunts: number): void {
  s.banquet = null;
  s.rail = s.rail.filter((t) => t.kind !== 'banquet');
  s.lockUntil = hunts + o.tickets.banquetLock;
}

// ---- cook-offs

function challenge(content: Content, p: PlayerState, location: Location, o: KitchenObjective, s: KitchenState, impId: string, rng: Rng): ActionResult {
  const hunts = p.stats.hunts;
  const chef = chefOf(o, impId);
  if (!chef) return fail('That is not a chef.');
  if (s.cook) return fail('A cook-off is already going.');
  if (s.chef) return fail('A chef is already out of his kitchen: hunt him first.');
  if (s.level < chef.level) return fail(`You need Cooking level ${chef.level} to challenge ${chefName(o, location, impId)}.`);
  if (hunts < (s.cool[impId] ?? 0)) return fail(`${chefName(o, location, impId)} will not cook again for ${(s.cool[impId] ?? 0) - hunts} more hunts.`);
  const cost = impId === o.boss ? o.cookoff.bossSpoons : 1;
  if (s.spoons < cost) return fail(`A challenge costs ${cost} Challenge Spoon${cost === 1 ? '' : 's'}.`);
  s.spoons -= cost;
  const tags = ['sweet', 'spicy', 'hearty', 'tangy', 'savoury'];
  s.cook = { chef: impId, last: hunts, course: 0, wished: COURSES.map(() => tags[Math.floor(rng() * tags.length)]!), plated: [], results: [] };
  bump(p, 'cookoffs');
  return { ok: true, player: p };
}

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

/** Scores one dish for a judge: stars, Perfect, the wished tag, Cooking level and a roll. */
export function dishScore(o: KitchenObjective, s: KitchenState, pl: Plated, wished: string, rng: Rng): number {
  const d = dishOf(o, pl.dish)!;
  const c = o.cookoff;
  return d.stars * c.perStar + (pl.q === 'perfect' ? c.perfect : 0) + (d.tags.includes(wished as never) ? c.tag : 0) + s.level * c.perLevel + Math.floor(rng() * (c.roll + 1));
}

function chefScore(o: KitchenObjective, chef: Chef, course: number, wished: string, rng: Rng): number {
  const [lo, hi] = chef.band;
  const strong = chef.strong === 'all' || chef.strong === COURSES[course] || chef.strong === wished;
  return lo + Math.floor(rng() * (hi - lo + 1)) + (strong ? o.cookoff.strong : 0);
}

function finishCourse(content: Content, p: PlayerState, location: Location, o: KitchenObjective, s: KitchenState, c: CookOff, chef: Chef, hunts: number, rng: Rng, out: ObjectiveResult, lost?: string): void {
  const wished = c.wished[c.course]!;
  // Hidden (eddy, 7 Dec): in the boss cook-off a repeated dish within a course scores less.
  const seen = new Set<string>();
  const you = lost ? 0 : Math.round(mean(c.plated.map((pl) => {
    const dup = c.chef === o.boss && seen.has(pl.dish);
    seen.add(pl.dish);
    return dishScore(o, s, pl, wished, rng) - (dup ? o.cookoff.dupPenalty : 0);
  })));
  const them = chefScore(o, chef, c.course, wished, rng);
  const won = !lost && you >= them;
  c.results.push({ course: COURSES[c.course]!, you, chef: them, won, ...(lost ? { why: lost } : {}) });
  out.notes.push(`${COURSES[c.course]![0]!.toUpperCase()}${COURSES[c.course]!.slice(1)}: ${lost ? lost : `you ${you}, ${chefName(o, location, c.chef)} ${them}: ${won ? 'won' : 'lost'}`}`);
  c.plated = [];
  c.last = hunts;
  c.course += 1;
  if (c.course < COURSES.length) return;
  const wins = c.results.filter((r) => r.won).length;
  const name = chefName(o, location, c.chef);
  s.lastOff = { hunt: hunts, chef: c.chef, wins, results: c.results, won: wins >= 2 };
  if (wins >= 2) {
    s.chef = { imp: c.chef, left: o.cookoff.huntsAfterWin };
    s.forced = c.chef;
    bump(p, 'cookoffWins');
    if (wins === 3) bump(p, 'cleanSweeps');
    out.notes.push(`You win the cook-off ${wins} to ${3 - wins}! ${name} steps out for ${o.cookoff.huntsAfterWin} hunts`);
  } else {
    s.cool[c.chef] = hunts + o.cookoff.lossWait;
    out.notes.push(`${name} wins the cook-off. He will not cook again for ${o.cookoff.lossWait} hunts`);
  }
  s.cook = null;
}

/** A course whose succession broke (a gap, or no first dish in time) is lost. */
function checkCookoff(content: Content, p: PlayerState, location: Location, o: KitchenObjective, s: KitchenState, hunts: number, rng: Rng, out: ObjectiveResult): void {
  while (s.cook) {
    const c = s.cook;
    const chef = chefOf(o, c.chef)!;
    const started = c.plated.length > 0;
    const late = started ? hunts - c.last > o.cookoff.gap : hunts - c.last > o.cookoff.courseWait;
    if (!late) return;
    finishCourse(content, p, location, o, s, c, chef, hunts, rng, out, started ? 'a dish came too late' : 'no dish plated in time');
  }
}

import type { Content, Fx, Imp, Location, Objective } from '../content/schema.js';
import { addItem, bump, count, type ActionResult, type PlayerState } from './player.js';
import { guildPerks, guildsOf, signature } from './guilds.js';
import type { ObjectiveResult } from './objectives.js';

/** The Act II loops: each keeps a small saved state and exposes its current "phases", which gate elves and switch effects on. */
export type PhaseObjective = Extract<Objective, { type: 'tidal_cycle' | 'pressure_boiler' | 'choir_board' | 'setlist' | 'resonator' }>;

/** A show in progress: the verses still to play, the one playing, and what the show has earned. */
export interface Show {
  queue: string[];
  /** The verse playing now (empty between verses). */
  cur: string;
  left: number;
  /** Hunts into the current verse (Crescendo). */
  step: number;
  /** An escape has spoiled the show: no lures at the end. */
  marred: boolean;
  /** An Overture is waiting: the next verse lasts twice as long. */
  double: boolean;
  /** The last verse that played (a Round repeats it). */
  last: string;
  /** Every verse played so far (an Encore replays them). */
  played: string[];
  encored: boolean;
  /** Applause earned by this show. */
  earned: number;
  /** Verses played to the end with no escape. */
  flawless: number;
}
export type PhaseState =
  | { type: 'tidal_cycle'; step: number; anchor: number; cycles: number; forced?: string }
  | { type: 'pressure_boiler'; pressure: number; ventWait: number; blowouts: number; forced?: string }
  | { type: 'choir_board'; lit: string[]; carols: number; grands: number; forced?: string }
  | { type: 'setlist'; applause: number; shows: number; clean: number; /** The planned setlist: verse card ids, in play order. */ slots: string[]; show: Show | null; forced?: string }
  | { type: 'resonator'; stance: string; lock: number; forced?: string };

export const VOICES = ['strings', 'bell', 'brass', 'vocal'] as const;
export const STANCES = ['sluice', 'chime'] as const;

export const isPhaseObjective = (o: Objective | undefined): o is PhaseObjective =>
  !!o && (o.type === 'tidal_cycle' || o.type === 'pressure_boiler' || o.type === 'choir_board' || o.type === 'setlist' || o.type === 'resonator');

/** A fresh state for an Act II loop. */
export function freshPhaseState(o: PhaseObjective): PhaseState {
  switch (o.type) {
    case 'tidal_cycle': return { type: 'tidal_cycle', step: 0, anchor: 0, cycles: 0 };
    case 'pressure_boiler': return { type: 'pressure_boiler', pressure: 0, ventWait: 0, blowouts: 0 };
    case 'choir_board': return { type: 'choir_board', lit: [], carols: 0, grands: 0 };
    case 'setlist': return { type: 'setlist', applause: 0, shows: 0, clean: 0, slots: [], show: null };
    case 'resonator': return { type: 'resonator', stance: 'sluice', lock: 0 };
  }
}

/** Id of the entry (phase, band) that `n` falls in: the last whose `from` is at most n. */
function entryAt(list: { id: string; from: number }[], n: number): string {
  let id = list[0]!.id;
  for (const e of list) if (n >= e.from) id = e.id;
  return id;
}

/** The billing the player has reached, by Applause. */
export const billingOf = (o: Extract<PhaseObjective, { type: 'setlist' }>, s: Extract<PhaseState, { type: 'setlist' }>) =>
  [...o.billings].reverse().find((b) => s.applause >= b.from) ?? o.billings[0]!;

/** The phases in play right now, for gating elves and picking effects. */
export function activePhases(o: PhaseObjective, s: PhaseState): string[] {
  if (o.type === 'tidal_cycle' && s.type === 'tidal_cycle') return [entryAt(o.phases, s.step)];
  if (o.type === 'pressure_boiler' && s.type === 'pressure_boiler') return [entryAt(o.bands, s.pressure)];
  if (o.type === 'choir_board' && s.type === 'choir_board') return [s.lit.length >= o.finaleAt ? 'finale' : 'opening'];
  if (o.type === 'setlist' && s.type === 'setlist') return [billingOf(o, s).id, ...(s.show?.cur ? [s.show.cur] : [])];
  if (o.type === 'resonator' && s.type === 'resonator') return [s.stance, ...(s.lock >= o.lockedAt ? ['locked'] : [])];
  return [];
}

/** The phases the player's loop in this area is in right now (none outside an Act II loop). */
export function currentPhases(p: PlayerState, location: Location): string[] {
  const o = location.objective;
  const s = p.objectives?.[location.id] as PhaseState | undefined;
  return isPhaseObjective(o) && s && s.type === o.type ? activePhases(o, s) : [];
}

/** Keys of the fx table that apply now: the active phases or lit Voices. */
function fxKeys(o: PhaseObjective, s: PhaseState): string[] {
  if (o.type === 'choir_board' && s.type === 'choir_board') return s.lit;
  return activePhases(o, s);
}

export interface FxTotals {
  impPower: number; gold: number; points: number; rare: number; allure: number; luck: number; power: number; loot: number; trust: number; noPillage: boolean;
}
export const noFx = (): FxTotals => ({ impPower: 1, gold: 1, points: 1, rare: 1, allure: 0, luck: 1, power: 1, loot: 1, trust: 0, noPillage: false });

/** What the area's loop changes about this hunt, for a trap of `trapType`. */
export function phaseFx(p: PlayerState, location: Location, trapType: string | null): FxTotals {
  const t = noFx();
  const o = location.objective;
  const s = p.objectives?.[location.id] as PhaseState | undefined;
  if (!isPhaseObjective(o) || !s) return t;
  for (const k of fxKeys(o, s)) {
    const f: Fx | undefined = o.fx[k];
    if (!f) continue;
    t.impPower *= f.impPower ?? 1; t.gold *= f.gold ?? 1; t.points *= f.points ?? 1; t.rare *= f.rare ?? 1;
    t.allure += f.allure ?? 0; t.loot *= f.loot ?? 1; t.trust += f.trust ?? 0;
    if (f.noPillage) t.noPillage = true;
    if (!f.onlyType || f.onlyType === trapType) { t.power *= f.power ?? 1; t.luck *= f.luck ?? 1; }
  }
  // Crescendo: the power of a verse grows with every hunt it plays.
  if (o.type === 'setlist' && s.type === 'setlist' && s.show?.cur) {
    const cr = o.verses.find((v) => v.id === s.show!.cur)?.crescendo;
    if (cr) t.power *= 1 + cr * s.show.step;
  }
  return t;
}

/** Encounter weights: elves outside the current phase never come, and `fx.rare` lifts rare, mini boss and boss weights. */
export function phaseWeights(p: PlayerState, location: Location, weights: number[]): number[] {
  const o = location.objective;
  const s = p.objectives?.[location.id] as PhaseState | undefined;
  if (!isPhaseObjective(o) || !s) return weights;
  const now = activePhases(o, s);
  const rare = phaseFx(p, location, null).rare;
  return weights.map((w, i) => {
    const imp = location.imps[i]!;
    if (imp.phases && !imp.phases.some((ph) => now.includes(ph))) return 0;
    return imp.tier === 'common' || imp.tier === 'uncommon' ? w : w * rare;
  });
}

/** How much of the area's loop a Boss Duel would wipe, 0 to 1. */
export function phaseStake(o: PhaseObjective, s: PhaseState): number {
  if (s.forced === o.boss) return 1;
  if (o.type === 'tidal_cycle' && s.type === 'tidal_cycle') return activePhases(o, s)[0] === o.phases.at(-1)!.id ? 1 : 0.4;
  if (o.type === 'pressure_boiler' && s.type === 'pressure_boiler') return Math.min(1, s.pressure / 100);
  if (o.type === 'choir_board' && s.type === 'choir_board') return Math.min(1, (s.carols + s.lit.length / VOICES.length) / o.grandAfter);
  if (o.type === 'setlist' && s.type === 'setlist') return Math.min(1, s.applause / o.billings.at(-1)!.from);
  if (o.type === 'resonator' && s.type === 'resonator') return Math.min(1, s.lock / 100);
  return 0;
}

const addTrust = (p: PlayerState, n: number) => {
  if (n <= 0) return;
  const b = (guildsOf(p).bonusTrust ??= {});
  b[p.location] = (b[p.location] ?? 0) + n;
};

/** Gold a Blowout takes from the player's purse (kept above the pillage floor). Provisioners cut it; Undertow washes half back. */
function blowoutLoss(content: Content, p: PlayerState, imp: Imp, cap: number): number {
  const want = Math.round(imp.gold * cap * guildPerks(content, p).pillageTake);
  let take = Math.max(0, Math.min(want, p.gold - content.constants.pillage.goldFloor));
  if (signature(content, p) === 'tide') take -= Math.floor(take / 2);
  p.gold -= take;
  return take;
}

/**
 * Moves the loop on after a hunt. `fx` is what the hunt was met under.
 * Notes go to the hunt log; Cheer pips go through `out.pips` and trust through the guild bonus.
 */
export function phaseAfterHunt(
  content: Content, p: PlayerState, location: Location, o: PhaseObjective, s: PhaseState, imp: Imp, caught: boolean, fx: FxTotals, out: ObjectiveResult,
): void {
  const name = (id: string) => location.imps.find((i) => i.id === id)?.name ?? id;
  const big = imp.tier === 'rare' || imp.tier === 'miniboss' || imp.tier === 'boss';
  if (caught) {
    if (imp.bonus?.pips) out.pips = (out.pips ?? 0) + imp.bonus.pips;
    if (imp.bonus?.trust) addTrust(p, imp.bonus.trust);
    addTrust(p, fx.trust);
  }

  if (o.type === 'tidal_cycle' && s.type === 'tidal_cycle') {
    const before = entryAt(o.phases, s.step);
    if (s.anchor > 0) { s.anchor -= 1; if (s.anchor === 0) out.notes.push('The Ice-Anchor melts. The tide moves again.'); }
    else {
      s.step = (s.step + 1) % o.length;
      if (s.step === 0) s.cycles += 1;
    }
    const after = entryAt(o.phases, s.step);
    if (after !== before) {
      out.notes.push(`The tide turns: ${o.phases.find((x) => x.id === after)!.name}`);
      out.pips = (out.pips ?? 0) + o.shiftPips;
    }
    return;
  }

  if (o.type === 'pressure_boiler' && s.type === 'pressure_boiler') {
    if (s.ventWait > 0) s.ventWait -= 1;
    const before = s.pressure;
    const trap = content.items.traps.find((t) => t.id === p.setup.trap);
    const next = before + (caught ? o.rise.catch : Math.round(o.rise.escape * (trap?.escapePressure ?? 1)));
    if (!caught && next > 100) {
      const lost = blowoutLoss(content, p, imp, o.blowout.goldCap);
      s.pressure = o.blowout.reset;
      s.blowouts += 1;
      bump(p, 'blowouts');
      out.lost = lost;
      out.notes.push(`BLOWOUT! Pressure falls to ${s.pressure}${lost > 0 ? ` and the grotto takes ${lost} gold` : ''}`);
    } else {
      s.pressure = Math.min(100, next);
      const band = (n: number) => entryAt(o.bands, n);
      if (band(before) !== band(s.pressure)) out.notes.push(`Pressure ${before} → ${s.pressure}: ${o.bands.find((b) => b.id === band(s.pressure))!.name}`);
    }
    return;
  }

  if (o.type === 'choir_board' && s.type === 'choir_board') {
    if (!caught) return;
    if (imp.lights) {
      const dark = VOICES.filter((v) => !s.lit.includes(v));
      const voice = imp.lights === 'any' ? (dark.includes('vocal') ? 'vocal' : dark[0]) : imp.lights;
      if (voice && !s.lit.includes(voice)) {
        s.lit.push(voice);
        out.notes.push(`${voice[0]!.toUpperCase()}${voice.slice(1)} Voice lit (${s.lit.length} of ${VOICES.length})`);
      }
    }
    // `progress` bonuses (Prima's Sheet Music) count as a whole extra Full Carol.
    let carols = imp.bonus?.progress ?? 0;
    if (s.lit.length >= VOICES.length) {
      carols += 1;
      s.lit = [];
      p.gold += o.gift.gold;
      out.gold = (out.gold ?? 0) + o.gift.gold;
      addTrust(p, o.gift.trust);
      addItem(p, o.gift.item, o.gift.amount);
      (out.items ??= []).push({ item: o.gift.item, amount: o.gift.amount });
      out.notes.push(`Full Carol! A Choir Gift: ${o.gift.gold} gold and ${o.gift.trust} trust`);
      bump(p, 'fullCarols');
    }
    if (carols > 0) {
      s.carols += carols;
      if (s.carols >= o.grandAfter) {
        s.carols -= o.grandAfter;
        s.grands += 1;
        addItem(p, o.grand.item, o.grand.amount);
        (out.items ??= []).push({ item: o.grand.item, amount: o.grand.amount });
        bump(p, 'grandPerformances');
        out.notes.push(`The Grand Performance is complete! The Choir hands you ${o.grand.amount} ${name(o.grand.item)}: the bait that draws ${name(o.boss)}.`);
      } else out.notes.push(`Grand Performance ${s.carols} of ${o.grandAfter} Full Carols.`);
    }
    return;
  }

  if (o.type === 'setlist' && s.type === 'setlist') {
    // The mini boss and the boss come on a lure, off stage: they never move the show along.
    if (imp.tier === 'miniboss' || imp.tier === 'boss') return;
    const show = s.show;
    if (!show) return;
    const verseName = (id: string) => o.verses.find((v) => v.id === id)?.name ?? id;
    if (caught) {
      const gain = o.applause[imp.tier] ?? 0;
      const before = billingOf(o, s);
      s.applause += gain;
      show.earned += gain;
      const after = billingOf(o, s);
      if (after.id !== before.id) out.notes.push(`Top of the bill! You are now the ${after.name}: ${after.slots} verses a show`);
      show.left -= 1;
      show.step += 1;
      if (show.left <= 0) show.flawless += 1;
    } else {
      show.marred = true;
      show.left = 0;
      out.notes.push(`The ${verseName(show.cur)} falls flat: the show is spoiled`);
    }
    if (show.left <= 0) startNextVerse(content, p, location, o, s, out);
    return;
  }

  if (o.type === 'resonator' && s.type === 'resonator') {
    if (s.forced === imp.id) { delete s.forced; s.lock = 0; return; }
    const st = s.stance as 'sluice' | 'chime';
    const before = s.lock;
    // After the Admiral has been caught once the Lock fills at half speed.
    const pace = (p.catches[o.boss] ?? 0) > 0 ? 0.5 : 1;
    if (caught) s.lock = Math.min(100, s.lock + Math.round((o.gain[st] + (imp.bonus?.progress ?? 0)) * pace));
    else s.lock = Math.max(0, s.lock - o.loss[st]);
    if (s.lock !== before) out.notes.push(`Vault Lock ${before}% → ${s.lock}%`);
    if (s.lock >= 100 && !s.forced) { s.forced = o.boss; out.notes.push(`The Vault Lock is full. ${name(o.boss)} rises.`); }
  }
}

/** Seals: a Seal is the set of keys of one branch. */
export const hasKeys = (p: PlayerState, keys: string[]) => keys.every((k) => (p.keys ?? []).includes(k));

export type PhaseAction = 'anchor' | 'vent' | 'stance_sluice' | 'stance_chime' | 'perform' | 'cancel_show' | 'clear_setlist' | `slot:${string}` | `unslot:${number}`;
export const phaseActions: string[] = ['anchor', 'vent', 'stance_sluice', 'stance_chime', 'perform', 'cancel_show', 'clear_setlist'];
/** True for an action name the loops understand, including the setlist's `slot:<verse>` and `unslot:<n>`. */
export const isPhaseAction = (a: string) => phaseActions.includes(a) || /^slot:[a-z0-9_]+$/.test(a) || /^unslot:\d+$/.test(a);

/** Player actions on an Act II loop: drop the Ice-Anchor, vent steam, plan and perform a setlist, or pick a vault stance. */
export function phaseAction(content: Content, p: PlayerState, o: PhaseObjective, s: PhaseState, action: PhaseAction): ActionResult {
  const fail = (error: string): ActionResult => ({ ok: false, error });
  if (action === 'anchor' && o.type === 'tidal_cycle' && s.type === 'tidal_cycle') {
    if (s.anchor > 0) return fail('The Ice-Anchor is already down.');
    if (count(p, o.anchorItem) < 1) return fail(`You need a ${content.items.materials.find((m) => m.id === o.anchorItem)?.name ?? o.anchorItem} to drop the Ice-Anchor.`);
    addItem(p, o.anchorItem, -1);
    s.anchor = o.anchorHunts;
    bump(p, 'anchors');
    return { ok: true, player: p };
  }
  if (action === 'vent' && o.type === 'pressure_boiler' && s.type === 'pressure_boiler') {
    if (s.ventWait > 0) return fail(`The vent is still cooling: ${s.ventWait} more hunt${s.ventWait === 1 ? '' : 's'}.`);
    if (s.pressure <= 0) return fail('There is no Pressure to vent.');
    s.pressure = Math.max(0, s.pressure - o.vent.amount);
    s.ventWait = o.vent.cooldown;
    return { ok: true, player: p };
  }
  if (action.startsWith('stance_') && o.type === 'resonator' && s.type === 'resonator') {
    const st = action.slice(7) as 'sluice' | 'chime';
    if (!hasKeys(p, o.seals[st])) return fail(st === 'sluice' ? 'The Tide Seal opens the Sluice.' : 'The Carol Seal opens the Sunken Chime.');
    s.stance = st;
    return { ok: true, player: p };
  }
  if (o.type === 'setlist' && s.type === 'setlist') return setlistAction(content, p, o, s, action);
  return fail('You can\'t do that here.');
}

/** The stance the vault starts in: the one a held Seal allows. */
export function defaultStance(o: Extract<PhaseObjective, { type: 'resonator' }>, p: PlayerState): string {
  return hasKeys(p, o.seals.sluice) || !hasKeys(p, o.seals.chime) ? 'sluice' : 'chime';
}

type SetlistObjective = Extract<PhaseObjective, { type: 'setlist' }>;
type SetlistState = Extract<PhaseState, { type: 'setlist' }>;

/** Starts the next verse of a show, working through the verses that play no hunts (Overture, Round, Encore). Ends the show when none is left. */
function startNextVerse(content: Content, p: PlayerState, location: Location, o: SetlistObjective, s: SetlistState, out: ObjectiveResult): void {
  const show = s.show!;
  show.cur = ''; show.left = 0; show.step = 0;
  while (show.queue.length) {
    const qid = show.queue.shift();
    let v = o.verses.find((x) => x.id === qid);
    if (!v) continue;
    if (v.kind === 'overture') { show.double = true; out.notes.push('Overture: the next verse lasts twice as long'); continue; }
    if (v.kind === 'encore') {
      if (!show.marred && !show.encored && show.played.length) { show.queue.push(...show.played); show.encored = true; out.notes.push('Encore! The whole show plays again'); }
      else out.notes.push('The Encore falls silent');
      continue;
    }
    if (v.kind === 'round') {
      const prev = o.verses.find((x) => x.id === show.last);
      if (!prev) { out.notes.push('The Round has nothing to repeat'); continue; }
      v = prev;
    }
    show.cur = v.id; show.left = v.hunts * (show.double ? 2 : 1); show.double = false; show.last = v.id; show.played.push(v.id);
    out.notes.push(`Now playing: ${v.name} (${show.left} hunts)`);
    return;
  }
  // The curtain falls.
  const name = (id: string) => content.items.baits.find((b) => b.id === id)?.name ?? id;
  s.shows += 1;
  s.show = null;
  bump(p, 'shows');
  const give = (item: string) => { addItem(p, item, 1); (out.items ??= []).push({ item, amount: 1 }); };
  if (show.earned < o.cueApplause || show.flawless < o.cueFlawless) out.notes.push(`The curtain falls: ${show.flawless} flawless verse${show.flawless === 1 ? '' : 's'}, not enough for a lure (${o.cueFlawless} needed)`);
  else {
    s.clean += 1;
    bump(p, 'cleanShows');
    give(o.cue);
    const top = billingOf(o, s).id === o.billings.at(-1)!.id && show.flawless >= o.inviteFlawless;
    if (top) give(o.invite);
    out.notes.push(`A fine show! The prompter hands you a ${name(o.cue)}${top ? ` and the house sends a ${name(o.invite)}` : ''}`);
  }
}

/** Plan or perform the Setlist. */
function setlistAction(content: Content, p: PlayerState, o: SetlistObjective, s: SetlistState, action: string): ActionResult {
  const fail = (error: string): ActionResult => ({ ok: false, error });
  const verse = (id: string) => o.verses.find((v) => v.id === id);
  const itemName = (id: string) => content.items.materials.find((m) => m.id === id)?.name ?? id;
  if (action.startsWith('slot:')) {
    const id = action.slice(5);
    if (!verse(id)) return fail('That is not a verse.');
    if (s.slots.length >= billingOf(o, s).slots) return fail('Your setlist is full. Raise your billing for more slots.');
    if (count(p, id) <= s.slots.filter((x) => x === id).length) return fail(`You have no more ${itemName(id)} cards to add.`);
    s.slots.push(id);
    return { ok: true, player: p };
  }
  if (action.startsWith('unslot:')) {
    const i = Number(action.slice(7));
    if (!Number.isInteger(i) || i < 0 || i >= s.slots.length) return fail('There is no verse in that slot.');
    s.slots.splice(i, 1);
    return { ok: true, player: p };
  }
  if (action === 'clear_setlist') { s.slots = []; return { ok: true, player: p }; }
  if (action === 'cancel_show') {
    if (!s.show) return fail('There is no show to cancel.');
    s.show = null;
    return { ok: true, player: p };
  }
  if (action === 'perform') {
    if (s.show) return fail('A show is already on.');
    if (!s.slots.length) return fail('Your setlist is empty.');
    for (const id of new Set(s.slots)) if (count(p, id) < s.slots.filter((x) => x === id).length) return fail(`You are short of ${itemName(id)} cards.`);
    for (const id of s.slots) addItem(p, id, -1);
    s.show = { queue: [...s.slots], cur: '', left: 0, step: 0, marred: false, double: false, last: '', played: [], encored: false, earned: 0, flawless: 0 };
    s.slots = [];
    bump(p, 'showsStarted');
    // Verses that play no hunts (Overture first) are worked through now; an all-silent setlist ends at once.
    startNextVerse(content, p, content.locations.find((l) => l.id === p.location)!, o, s, { notes: [] });
    return { ok: true, player: p };
  }
  return fail('You can\'t do that here.');
}

/**
 * Kitchen simulator: a rank 4 hunter with the Ember Pan on the Yule Log Base works the Hearthfire Kitchens.
 *
 *   npm run simulate:kitchen                  # 200 players
 *   npm run simulate:kitchen -- --players 500 --seed 3 --trap hearthfire_range
 *
 * The bot cooks the best dish it can for what is due (a cook-off course, a banquet, or an open ticket), plates on the
 * first Perfect tick (one plate a hunt), challenges the hardest chef it can, and keeps spare portions as bait.
 * Reports hunts to each cooking level, to each chef and to the Head Chef, burns, and cook-off win rate per chef.
 */
import { loadContent } from '../src/content/load.js';
import { hunt } from '../src/engine/hunt.js';
import { objectiveState, objectiveAction } from '../src/engine/objectives.js';
import { COURSES, dishItem, dishOf, doneness, kitchenOf, rampAt, slotsOf, tierAt, type KitchenObjective, type KitchenState } from '../src/engine/kitchen.js';
import { addItem, count, newPlayer, type PlayerState } from '../src/engine/player.js';
import { seededRng, type Rng } from '../src/engine/rng.js';

const args = process.argv.slice(2);
const opt = (n: string, d: number) => { const i = args.indexOf(`--${n}`); return i >= 0 ? Number(args[i + 1]) : d; };
const str = (n: string, d: string) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1]! : d; };
const PLAYERS = opt('players', 200);
const SEED = opt('seed', 1);
const MAX = opt('max-hunts', 6000);
const TRAP = str('trap', 'cast_iron_ember_pan');

const content = loadContent('content');
const loc = content.locations.find((l) => l.id === 'hearthfire_kitchens')!;
const o = loc.objective as KitchenObjective;
const chefIds = o.chefs.map((c) => c.imp);

interface Run {
  levelAt: Record<number, number>; chefAt: Record<string, number>; boss: number | null;
  burnt: number; plates: number; perfect: number; offs: number; spoons: number;
  tries: Record<string, [number, number]>; hunts: number; failedBanquets: number; banquets: number; gold: number;
}

function start(): PlayerState {
  const p = newPlayer(content);
  p.rank = 4; p.gold = 200000; p.points = content.ranks.find((r) => r.rank === 4)!.points;
  p.unlocked = content.locations.map((l) => l.id);
  p.location = loc.id;
  addItem(p, TRAP, 1); addItem(p, 'yule_log_base', 1);
  p.setup = { trap: TRAP, base: 'yule_log_base', bait: 'burnt_crust', charm: null };
  objectiveState(p, loc);
  return p;
}

const act = (p: PlayerState, a: string, rng: Rng): PlayerState | null => { const r = objectiveAction(content, p, a as never, rng); return r.ok ? r.player : null; };

/** The best known dish for a course (any course when null) the player can afford and cook, at most `maxStars`. */
function pickDish(p: PlayerState, s: KitchenState, course: string | null, maxStars = 5, wish?: string) {
  const tier = Math.min(tierAt(o, s.level), maxStars);
  return s.known.map((k) => dishOf(o, k)!)
    .filter((d) => d.stars <= tier && (!course || d.course === course || d.course === 'any') && Object.entries(d.ingredients).every(([i, n]) => count(p, i) >= n))
    .sort((a, b) => (wish ? Number(b.tags.includes(wish as never)) - Number(a.tags.includes(wish as never)) : 0) || b.stars - a.stars || a.ticks - b.ticks)[0];
}

function pickExact(p: PlayerState, s: KitchenState, id: string) {
  const d = dishOf(o, id);
  return d && s.known.includes(id) && d.stars <= tierAt(o, s.level) && Object.entries(d.ingredients).every(([i, n]) => count(p, i) >= n) ? d : undefined;
}

function play(rng: Rng): Run {
  let p = start();
  let lastOffHunt = -1;
  const run: Run = { levelAt: {}, chefAt: {}, boss: null, burnt: 0, plates: 0, perfect: 0, offs: 0, spoons: 0, tries: {}, hunts: 0, failedBanquets: 0, banquets: 0, gold: 0 };
  for (let n = 0; n < MAX; n++) {
    const s = kitchenOf(p, loc)!;
    const slots = slotsOf(o, p);
    const hunts = p.stats.hunts;
    const r = rampAt(o, s.level);
    // --- plating: one dish a hunt, on the first Perfect tick
    const ready = s.pots.map((pt, i) => (pt ? { i, d: dishOf(o, pt.dish)!, dn: doneness(o, dishOf(o, pt.dish)!, pt.ticks) } : null)).filter((x): x is NonNullable<typeof x> => !!x);
    const burnt = ready.find((x) => x.dn === 'burnt');
    if (burnt) { const q = act(p, `plate:${burnt.i}:stock`, rng); if (q) { p = q; run.burnt += 1; } }
    const bq = s.rail.find((t) => t.kind === 'banquet');
    const need = s.cook ? o.chefs.find((c) => c.imp === s.cook!.chef)!.dishes : bq?.n ?? 0;
    const platable = ready.filter((x) => x.dn === 'perfect' || x.dn === 'over' || (x.dn === 'under' && x.d.ticks - (s.pots[x.i]?.ticks ?? 0) <= 1 && false));
    const good = ready.filter((x) => x.dn === 'perfect');
    let plated = false;
    const course = s.cook ? COURSES[s.cook.course] : undefined;
    const tryPlate = (i: number, dest: string) => { const q = act(p, `plate:${i}:${dest}`, rng); if (q) { p = q; plated = true; run.plates += 1; return true; } return false; };
    if (s.cook) {
      const inRun = s.cook.plated.length > 0;
      const matches = platable.filter((x) => x.d.course === course || x.d.course === 'any');
      // start a course only when enough dishes are ready to plate one after another
      if (matches.length && (inRun || matches.length >= Math.min(need, slots))) tryPlate(matches.sort((a, b) => b.d.stars - a.d.stars)[0]!.i, 'cookoff');
    } else if (bq && !s.banquet && good.length >= (bq.n ?? 2)) tryPlate(good.sort((a, b) => b.d.stars - a.d.stars)[0]!.i, 'banquet');
    else if (bq && s.banquet && good.length) tryPlate(good[0]!.i, 'banquet');
    if (!plated) {
      const live = kitchenOf(p, loc)!;
      for (const x of platable) {
        const t = live.rail.find((tk) => tk.kind !== 'banquet' && (tk.kind === 'dish' ? tk.dish === x.d.id : tk.kind === 'course' ? tk.course === x.d.course || x.d.course === 'any' : x.d.stars >= (tk.stars ?? 1)) && (!tk.perfect || x.dn === 'perfect'));
        if (t && tryPlate(x.i, `t${t.id}`)) break;
      }
    }
    if (!plated) {
      // spare ready dishes go to stock rather than burning, unless a cook-off or banquet is waiting for them
      const waiting = !!s.cook || (!!bq && (s.banquet || good.length < (bq.n ?? 2)));
      for (const x of platable) {
        const pt = kitchenOf(p, loc)!.pots[x.i]!;
        if (!waiting || pt.ticks >= x.d.ticks + o.window - 1) { if (tryPlate(x.i, 'stock')) { if (x.dn !== 'perfect') run.offs += 1; break; } }
      }
    }
    const s1 = kitchenOf(p, loc)!;
    const target = [...o.chefs].reverse().find((c) => !(p.catches[c.imp] ?? 0) && s1.level >= c.level && slots >= c.dishes && (s1.cool[c.imp] ?? 0) <= hunts && s1.spoons >= (c.imp === o.boss ? o.cookoff.bossSpoons : 1));
    if (!s1.cook && !s1.chef && target) {
      const starters = s1.pots.filter((pt) => pt && ['starter', 'any'].includes(dishOf(o, pt.dish)!.course)).length;
      const courses = new Set(s1.known.map((k) => dishOf(o, k)!).filter((d) => d.stars <= tierAt(o, s1.level)).flatMap((d) => (d.course === 'any' ? COURSES : [d.course])));
      if (starters >= target.dishes && courses.size >= 2) {
        const q = act(p, `challenge:${target.imp}`, rng);
        if (q) { p = q; (run.tries[target.imp] ??= [0, 0])[0] += 1; lastOffHunt = kitchenOf(p, loc)!.lastOff?.hunt ?? -1; }
      }
    }
    // --- cooking: fill empty slots with what is due
    const s2 = kitchenOf(p, loc)!;
    for (let i = 0; i < slots; i++) {
      if (s2.pots[i]) continue;
      const bq2 = s2.rail.find((t) => t.kind === 'banquet');
      const forTickets = () => {
        for (const t of s2.rail) {
          if (t.kind === 'banquet') continue;
          const d0 = t.kind === 'dish' ? pickExact(p, s2, t.dish!) : t.kind === 'course' ? pickDish(p, s2, t.course!) : pickDish(p, s2, null, 5);
          if (d0 && (t.kind !== 'stars' || d0.stars >= (t.stars ?? 1))) return d0;
        }
        return undefined;
      };
      const busyFor = new Set(s2.pots.filter((x) => x).map((x) => x!.dish));
      const d = s2.cook ? pickDish(p, s2, COURSES[s2.cook.course]!, 5, s2.cook.wished[s2.cook.course])
        : target ? pickDish(p, s2, 'starter')
        : bq2 && slots >= (bq2.n ?? 2) ? pickDish(p, s2, null, 5)
        : forTickets();
      void busyFor;
      if (!d && process.env.TRACE_OFF && s2.cook) console.log('nodish', p.stats.hunts, s2.cook.course, JSON.stringify(Object.fromEntries(o.ingredients.map((x) => [x, count(p, x)]))));
      if (!d) continue;
      const q = act(p, `cook:${i}:${d.id}`, rng);
      if (q) p = q;
    }
    // --- bait: a spare dish for the commons, else Burnt Crust
    if (count(p, 'burnt_crust') < 3) { p.gold -= 450 * 20; addItem(p, 'burnt_crust', 20); }
    const dishBait = o.dishes.flatMap((d) => [dishItem(d.id, false), dishItem(d.id, true)]).filter((id) => count(p, id) > 3).at(-1);
    p.setup.bait = dishBait ?? 'burnt_crust';
    const goldBefore = p.gold;
    const res = hunt(content, p, rng);
    if (!res.ok) break;
    const before = kitchenOf(p, loc)!;
    p = res.player;
    run.gold += p.gold - goldBefore;
    const after = kitchenOf(p, loc)!;
    run.hunts = p.stats.hunts;
    for (let l = 2; l <= 10; l++) if (after.level >= l && run.levelAt[l] === undefined) run.levelAt[l] = p.stats.hunts;
    for (const c of chefIds) if ((p.catches[c] ?? 0) > 0 && run.chefAt[c] === undefined) run.chefAt[c] = p.stats.hunts;
    void before;
    if (after.lastOff && after.lastOff.hunt !== lastOffHunt) {
      lastOffHunt = after.lastOff.hunt;
      const t = (run.tries[after.lastOff.chef] ??= [0, 0]);
      if (after.lastOff.won) t[1] += 1; if (process.env.TRACE_OFF) console.log(p.stats.hunts, after.level, after.lastOff.chef, JSON.stringify(after.lastOff.results));
    }
    if (before.banquet && !after.banquet && !after.rail.some((t) => t.kind === 'banquet') && after.lockUntil > p.stats.hunts) run.failedBanquets += 1;
    if (p.catches[o.boss]) { run.boss = p.stats.hunts; break; }
    if (after.level >= 10 && after.pots.every((x) => !x) && p.stats.hunts > MAX) break;
  }
  if (process.env.DUMP) { const k = kitchenOf(p, loc)!; console.log(JSON.stringify({ h: p.stats.hunts, lvl: k.level, xp: k.xp, spoons: k.spoons, pots: k.pots, rail: k.rail, cook: k.cook, chef: k.chef, cool: k.cool, banq: k.banquet, lock: k.lockUntil, slots: slotsOf(o, p), known: k.known.length, ing: Object.fromEntries(o.ingredients.map((x) => [x, count(p, x)])) })); }
  run.spoons = kitchenOf(p, loc)!.served;
  return run;
}

const q = (xs: number[], f: number) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(f * s.length))]! : NaN; };
const runs: Run[] = [];
for (let i = 0; i < PLAYERS; i++) runs.push(play(seededRng(SEED * 100000 + i)));
const fmt = (xs: (number | undefined)[]) => { const ok = xs.filter((x): x is number => x !== undefined); return ok.length ? `${Math.round(q(ok, 0.5))} (P10 ${Math.round(q(ok, 0.1))}, P90 ${Math.round(q(ok, 0.9))}; ${ok.length}/${xs.length} reached)` : 'never'; };
console.log(`Kitchen simulation: ${PLAYERS} players, ${TRAP} on the Yule Log Base, max ${MAX} hunts, seed ${SEED}`);
console.log('');
console.log('| Milestone | Hunts, median (P10, P90) |');
console.log('| --- | --- |');
for (let l = 2; l <= 10; l++) console.log(`| Cooking level ${l} | ${fmt(runs.map((r) => r.levelAt[l]))} |`);
for (const c of o.chefs) console.log(`| ${loc.imps.find((i) => i.id === c.imp)!.name} caught | ${fmt(runs.map((r) => r.chefAt[c.imp]))} |`);
console.log('');
console.log('| Chef | Cook-offs per player | Win rate |');
console.log('| --- | --- | --- |');
for (const c of o.chefs) {
  const t = runs.map((r): [number, number] => r.tries[c.imp] ?? [0, 0]);
  const total = t.reduce((a, b) => a + b[0]!, 0);
  console.log(`| ${loc.imps.find((i) => i.id === c.imp)!.name} | ${(total / PLAYERS).toFixed(1)} | ${total ? Math.round((t.reduce((a, b) => a + b[1]!, 0) / total) * 100) : 0}% |`);
}
const hunts = runs.reduce((a, r) => a + r.hunts, 0);
const per = (f: (r: Run) => number) => ((runs.reduce((a, r) => a + f(r), 0) / Math.max(1, hunts)) * 100).toFixed(1);
console.log('');
console.log(`Per 100 hunts: plates ${per((r) => r.plates)}, plated off (not Perfect) to stock ${per((r) => r.offs)}, burnt dishes ${per((r) => r.burnt)}, failed banquets ${per((r) => r.failedBanquets)}, gold ${Math.round(Number(per((r) => r.gold)) )}, tickets served ${per((r) => r.spoons)}.`);
console.log(`Head Chef caught by ${runs.filter((r) => r.boss !== null).length} of ${PLAYERS}; hunts to the Head Chef: ${fmt(runs.map((r) => r.boss ?? undefined))}.`);

import { useState } from 'preact/hooks';
import type { Location } from '../../content/schema.js';
import {
  bossCut, count, portionsOf, dishItem, dishOf, doneness, perfectLeft, rampAt, slotsOf, tierAt, waitingForBanquet,
  type Dish, type KitchenObjective, type KitchenState, type Ticket,
} from '../../engine/index.js';
import { useGame } from '../game.js';
import { Art } from '../lib/art.js';
import { num } from '../lib/format.js';
import { Sheet } from '../ui.js';

const COURSE_NAME = { starter: 'starter', main: 'main', pudding: 'pudding', any: 'any course' } as const;
const DONE_TEXT = { raw: 'Cooking', under: 'Nearly ready', perfect: 'Perfect!', over: 'Overcooked', burnt: 'Burnt' } as const;
const RULE_TEXT = {
  none: '', fresh: 'no Undercooked dishes', s2: '2 stars or more, no Undercooked', s3: '3 stars or more, no Undercooked', half: '3 stars or more, half Perfect', perfect: 'all Perfect',
} as const;
const stars = (n: number) => '★'.repeat(n);

function ticketText(o: KitchenObjective, t: Ticket): string {
  const wish = t.perfect ? ', Perfect only' : '';
  if (t.kind === 'banquet') return `Banquet: ${t.n} dishes in a row, plated within ${t.gap} hunt${t.gap === 1 ? '' : 's'} of each other${t.rule && t.rule !== 'none' ? ` (${RULE_TEXT[t.rule]})` : ''}`;
  if (t.kind === 'dish') return `${dishOf(o, t.dish!)?.name ?? t.dish}${wish}`;
  if (t.kind === 'course') return `Any ${COURSE_NAME[t.course!]}${wish}`;
  return `Any ${t.stars}-star dish or better${wish}`;
}

/** The Hearthfire Kitchens: cooking slots, the ticket rail, cooking level and cook-offs. */
export function KitchenPanel({ o, s, location }: { o: KitchenObjective; s?: KitchenState; location: Location }) {
  const { player, act } = useGame();
  const [sheet, setSheet] = useState<'cook' | 'chefs' | 'recipes' | 'how' | null>(null);
  const [cookSlot, setCookSlot] = useState(0);
  const [plating, setPlating] = useState<number | null>(null);
  const [confirmBin, setConfirmBin] = useState<number | null>(null);
  const run = (action: string, msg?: string) => act('/api/objective', { action }, msg);
  if (!s) return <><h3><Art slot="trap_types" id="hearthfire" class="panel-icon" alt="" />Hearthfire Kitchen</h3><p class="panel-line">Hunt here to light the stoves.</p></>;
  const slots = slotsOf(o, player);
  const r = rampAt(o, s.level);
  const need = o.levels[s.level - 1];
  const waiting = waitingForBanquet(o, s);
  const hunts = player.stats.hunts;
  const cut = Math.round(bossCut(o, player) * 100);
  const name = (id: string) => location.imps.find((i) => i.id === id)?.name ?? id;
  const goal = s.cook ? 'Win the cook-off: cook each course on a free stove and plate it for the judges.'
    : s.chef ? 'Hunt on: the chef is out of the kitchen and only they turn up.'
    : waiting ? `Serve a banquet to reach Cooking level ${s.level + 1}.`
    : 'Cook dishes on your stoves, serve the order tickets for XP and gold, then challenge a chef.';

  return (
    <>
      <h3><Art slot="trap_types" id="hearthfire" class="panel-icon" alt="" />Hearthfire Kitchen <small>Cooking Lv {s.level}</small></h3>
      {s.level < 10 && need !== undefined && (
        <div class="readiness" role="img" aria-label={`Cooking XP ${s.xp} of ${need}`}><div class="fill" style={{ width: `${Math.min(100, (s.xp / need) * 100)}%` }} /></div>
      )}
      <div class="k-legend">
        <span class="k-chip spoon" title="Challenge Spoons pay for skipping a ticket and for challenging a chef. Every 4th ticket served earns one.">🥄 {s.spoons} Challenge Spoon{s.spoons === 1 ? '' : 's'}</span>
        <span class="k-chip">Next spoon: {o.tickets.spoonEvery - (s.served % o.tickets.spoonEvery)} ticket{o.tickets.spoonEvery - (s.served % o.tickets.spoonEvery) === 1 ? '' : 's'}</span>
      </div>
      <p class="k-goal"><b>Your goal:</b> {goal}</p>
      {waiting && <p class="panel-line strong">Serve a banquet to reach Cooking level {s.level + 1}.</p>}
      {s.smoke > 0 && <p class="panel-line small">Smoke fills the kitchen for {s.smoke} more hunt{s.smoke === 1 ? '' : 's'}: the pots run hot and rare elves keep away.</p>}
      {s.chef && <p class="panel-line strong">{name(s.chef.imp)} stepped out of the kitchen: only they turn up for {s.chef.left} more hunt{s.chef.left === 1 ? '' : 's'}!</p>}

      <div class="k-head stoves"><b>🔥 Cooking slots</b><small>{s.pots.filter(Boolean).length} of {slots} stoves in use · cook here</small></div>
      <ul class="pots">
        {Array.from({ length: slots }, (_, i) => {
          const pt = s.pots[i];
          if (!pt) return <li class="pot empty"><span><i class="slot-no">{i + 1}</i> Empty stove</span><button class="small-btn" onClick={() => { setCookSlot(i); setSheet('cook'); }}>Cook</button></li>;
          const d = dishOf(o, pt.dish)!;
          const dn = doneness(o, d, pt.ticks);
          const total = d.ticks + o.window * (1 + o.overWindows);
          return (
            <li class={`pot ${dn}`}>
              <span><i class="slot-no">{i + 1}</i><Art slot="dishes" id={d.id} class="dish-thumb" alt="" /><b>{d.name}</b> <small>{stars(d.stars)} · {DONE_TEXT[dn]}{dn === 'perfect' ? ` (${perfectLeft(o, d, pt.ticks)} ticks)` : ''}</small></span>
              <div class="heat" role="img" aria-label={`${pt.ticks} of ${d.ticks} ticks`}>
                <div class="heat-fill" style={{ width: `${Math.min(100, (pt.ticks / total) * 100)}%` }} />
                <div class="heat-perfect" style={{ left: `${(d.ticks / total) * 100}%`, width: `${(o.window / total) * 100}%` }} />
              </div>
              {dn === 'raw' ? <button class="small-btn" onClick={() => { if (confirmBin !== i) { setConfirmBin(i); return; } setConfirmBin(null); run(`discard:${i}`); }}>{confirmBin === i ? `Tap again: bin ${d.name}` : 'Bin'}</button> : <button class="small-btn" onClick={() => setPlating(plating === i ? null : i)}>{dn === 'burnt' ? 'Clear' : 'Plate'}</button>}
              {plating === i && (
                <div class="plate-menu">
                  {dn === 'burnt' ? <button class="outline-btn dark" onClick={() => { setPlating(null); run(`plate:${i}:stock`); }}>Scrape into a Charcoal Lump</button> : <PlateMenu o={o} s={s} slot={i} dish={d} perfect={dn === 'perfect'} hunts={hunts} done={() => setPlating(null)} />}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {(s.cook || s.chef) ? null : <div class="k-head tickets"><b>🎫 Order tickets</b><small>hand a finished dish in for XP and gold</small></div>}
      {(s.cook || s.chef) ? null : <ol class="rail">
        {s.rail.map((t) => (
          <li class={t.kind === 'banquet' ? 'banquet' : ''}>
            <span class="t-kind">{t.kind === 'banquet' ? '🍽 Banquet ticket' : '🎫 Order ticket'}</span>
            <span class="t-text">{ticketText(o, t)}</span>
            {t.kind === 'banquet' && <span class="t-dots" aria-label={`${s.banquet?.plated.length ?? 0} of ${t.n} plated`}>{Array.from({ length: t.n ?? 0 }, (_, k) => <i class={k < (s.banquet?.plated.length ?? 0) ? 'on' : ''} />)}</span>}
            {t.kind === 'banquet' && s.banquet && <small>{s.banquet.plated.length} of {t.n} plated; next within {Math.max(0, (t.gap ?? 2) - (hunts - s.banquet.last))} hunts</small>}
            {t.kind === 'banquet' && !s.banquet && <small>Plate a finished dish from a stove to start it.</small>}
            <TicketServe o={o} s={s} t={t} />
          </li>
        ))}
        {r.banquet > 0 && !s.rail.some((t) => t.kind === 'banquet') && <li class="banquet locked"><span>Banquets are locked for {Math.max(0, s.lockUntil - hunts)} more hunts.</span></li>}
      </ol>}

      {s.cook && <CookoffStatus o={o} s={s} location={location} />}
      {cut > 0 && <p class="panel-line small">Head Chef weakened {cut}%.</p>}
      <div class="kitchen-buttons">
        <button class="outline-btn dark" onClick={() => setSheet('chefs')}>Chefs{s.cook ? ' (cook-off on)' : ''}</button>
        <button class="outline-btn dark" onClick={() => setSheet('recipes')}>Recipes</button>
        <button class="outline-btn dark" onClick={() => setSheet('how')}>How does this work?</button>
      </div>

      {sheet === 'cook' && <CookSheet o={o} s={s} slot={cookSlot} onClose={() => setSheet(null)} />}
      {sheet === 'chefs' && <ChefSheet o={o} s={s} location={location} onClose={() => setSheet(null)} />}
      {sheet === 'how' && (
        <Sheet title="How does this work?" onClose={() => setSheet(null)}>
          <div class="how-kitchen">
            <p><b>Cooking slots</b> are your stoves. Put a dish on one and it cooks while you hunt.</p>
            <p><b>Order tickets</b> are requests on the rail. Cook the dish on a stove, then plate it to serve the ticket for XP and gold.</p>
            <p><b>Heat:</b> a catch adds {o.catchTicks} ticks, an escape takes {o.missTicks} away. Plate inside the Perfect window: too early is undercooked, too late is overcooked, and a burn fills the kitchen with smoke for {o.smokeHunts} hunts.</p>
          </div>
        </Sheet>
      )}
      {sheet === 'recipes' && <RecipeSheet o={o} s={s} onClose={() => setSheet(null)} />}
    </>
  );
}

/** Where a ready pot can go: stock, a ticket it fits, the banquet, or the cook-off course. Every choice asks to confirm, because the dish leaves the stove. */
function PlateMenu({ o, s, slot, dish, perfect, hunts, done }: { o: KitchenObjective; s: KitchenState; slot: number; dish: Dish; perfect: boolean; hunts: number; done: () => void }) {
  const { act } = useGame();
  const [pending, setPending] = useState<{ dest: string; label: string } | null>(null);
  const go = (dest: string) => { done(); void act('/api/objective', { action: `plate:${slot}:${dest}` }); };
  const fits = (t: Ticket) => t.kind !== 'banquet' && (t.kind === 'dish' ? t.dish === dish.id : t.kind === 'course' ? t.course === dish.course || dish.course === 'any' : dish.stars >= (t.stars ?? 1)) && (!t.perfect || perfect);
  const bq = s.rail.find((t) => t.kind === 'banquet');
  const course = s.cook ? (['starter', 'main', 'pudding'] as const)[s.cook.course] : undefined;
  const fitsCourse = !!course && (dish.course === course || dish.course === 'any');
  const choose = (dest: string, label: string) => <button class="small-btn" onClick={() => setPending({ dest, label })}>{label}</button>;
  if (s.plateHunt === hunts) return <div class="plate-options"><small>You can plate only one dish a hunt: hunt again first.</small></div>;
  if (pending) {
    return (
      <div class="plate-options">
        <small><b>{dish.name}</b> leaves the stove and cannot come back. {pending.label}?</small>
        <button class="small-btn" onClick={() => go(pending.dest)}>Yes: {pending.label}</button>
        <button class="small-btn" onClick={() => setPending(null)}>Cancel</button>
      </div>
    );
  }
  return (
    <div class="plate-options">
      <small>{perfect ? 'Perfect: full marks.' : 'Not perfect: lower pay and score.'} One plate a hunt.</small>
      {!s.cook && s.rail.filter(fits).map((t) => choose(`t${t.id}`, `Serve: ${ticketText(o, t)}`))}
      {!s.cook && bq && choose('banquet', `Banquet (${s.banquet?.plated.length ?? 0} of ${bq.n})`)}
      {s.cook && fitsCourse && choose('cookoff', `Cook-off: ${course}`)}
      {s.cook && !fitsCourse && <small class="red-text">The judges want a {course} now, and this is a {dish.course === 'any' ? 'any-course dish' : dish.course}: it can only be kept as bait.</small>}
      {choose('stock', `Keep ${portionsOf(dish)} portions as bait`)}
    </div>
  );
}

function TicketServe({ o, s, t }: { o: KitchenObjective; s: KitchenState; t: Ticket }) {
  const { player, act } = useGame();
  if (t.kind === 'banquet') return s.spoons === 0 ? <span class="ticket-actions"><button class="small-btn" onClick={() => act('/api/objective', { action: `skip:${t.id}` })}>Skip (free, no spoons)</button></span> : null;
  const stock = o.dishes.flatMap((d) => [false, true].map((off) => ({ d, off, item: dishItem(d.id, off) }))).filter((x) => count(player, x.item) > 0 && (t.kind === 'dish' ? t.dish === x.d.id : t.kind === 'course' ? t.course === x.d.course || x.d.course === 'any' : x.d.stars >= (t.stars ?? 1)) && (!t.perfect || !x.off));
  return (
    <span class="ticket-actions">
      {stock.slice(0, 2).map((x) => <button class="small-btn" onClick={() => act('/api/objective', { action: `serve:${t.id}:${x.item}` })}>Serve {x.d.name}{x.off ? ' (off)' : ''} ×{count(player, x.item)}</button>)}
      <button class="small-btn" disabled={s.spoons < 1} onClick={() => act('/api/objective', { action: `skip:${t.id}` })}>Skip (1 spoon)</button>
    </span>
  );
}

function CookSheet({ o, s, slot, onClose }: { o: KitchenObjective; s: KitchenState; slot: number; onClose: () => void }) {
  const { content, player, act } = useGame();
  const tier = tierAt(o, s.level);
  const ing = (id: string) => content.items.materials.find((m) => m.id === id)?.name ?? id;
  return (
    <Sheet title={`Cook in slot ${slot + 1}`} onClose={onClose}>
      <ul class="recipe-list">
        {s.known.map((id) => dishOf(o, id)!).sort((a, b) => a.stars - b.stars).map((d) => {
          const have = Object.entries(d.ingredients).every(([i, n]) => count(player, i) >= n);
          const locked = d.stars > tier;
          return (
            <li class={locked ? 'locked' : ''}>
              <div><Art slot="dishes" id={d.id} class="dish-thumb" alt="" /><b>{d.name}</b> <span class="pill">{stars(d.stars)}</span> <span class="pill">{COURSE_NAME[d.course]}</span></div>
              <small>{d.ticks} ticks · {portionsOf(d)} portions · {d.tags.join(', ')}</small>
              <small>{Object.entries(d.ingredients).map(([i, n]) => `${n} ${ing(i)} (${num(count(player, i))})`).join(', ')}</small>
              <button class="primary-btn" disabled={locked || !have} onClick={async () => { if (await act('/api/objective', { action: `cook:${slot}:${d.id}` })) onClose(); }}>
                {locked ? `Needs a ${d.stars}-star cook` : have ? 'Cook' : 'Missing ingredients'}
              </button>
            </li>
          );
        })}
      </ul>
    </Sheet>
  );
}

function RecipeSheet({ o, s, onClose }: { o: KitchenObjective; s: KitchenState; onClose: () => void }) {
  const { content } = useGame();
  const ing = (id: string) => content.items.materials.find((m) => m.id === id)?.name ?? id;
  return (
    <Sheet title="Recipes" onClose={onClose}>
      <ul class="recipe-list">
        {[...o.dishes].sort((a, b) => a.stars - b.stars).map((d) => {
          const known = s.known.includes(d.id);
          return (
            <li class={known ? '' : 'locked'}>
              <div>{known && <Art slot="dishes" id={d.id} class="dish-thumb" alt="" />}<b>{known ? d.name : '???'}</b> <span class="pill">{stars(d.stars)}</span> {known && <span class="pill">{COURSE_NAME[d.course]}</span>}</div>
              {known ? <small>{d.ticks} ticks · {portionsOf(d)} portions · {d.tags.join(', ')} · {Object.entries(d.ingredients).map(([i, n]) => `${n} ${ing(i)}`).join(', ')}</small> : <small>Not found yet: recipe pages drop from the Pot Scraper, the Truffle Sniffer and the chefs.</small>}
            </li>
          );
        })}
      </ul>
    </Sheet>
  );
}

function CookoffStatus({ o, s, location }: { o: KitchenObjective; s: KitchenState; location: Location }) {
  const { player, act } = useGame();
  const [sure, setSure] = useState(false);
  const c = s.cook!;
  const chef = o.chefs.find((x) => x.imp === c.chef)!;
  const course = (['starter', 'main', 'pudding'] as const)[c.course];
  const hunts = player.stats.hunts;
  const wait = c.plated.length ? o.cookoff.gap - (hunts - c.last) : o.cookoff.courseWait - (hunts - c.last);
  return (
    <div class="cookoff">
      <b>Cook-off vs {location.imps.find((i) => i.id === c.chef)?.name}</b>
      <span>Course {c.course + 1} of 3: a <b>{course}</b>, judges wish for <b>{c.wished[c.course]}</b>. <span class="red-text">{c.plated.length} of {chef.dishes} plated; {Math.max(0, wait)} hunt{wait === 1 ? '' : 's'} to {c.plated.length ? 'plate the next' : 'plate the first'}.</span></span>
      <span class="strong">Cook a <b>{course}</b> in a free slot, then plate it for the cook-off. Ticket and banquet dishes are off the menu until it ends. A finished dish can also be kept as bait.</span>
      {c.results.map((r) => <small class="red-text">{r.course}: {r.why ?? `you ${r.you}, chef ${r.chef}`} ({r.won ? 'won' : 'lost'})</small>)}
      <button class="small-btn" onClick={() => { if (!sure) { setSure(true); return; } setSure(false); void act('/api/objective', { action: 'abandon' }, 'Cook-off abandoned.'); }}>{sure ? 'Tap again: abandon (spoon not refunded)' : 'Abandon cook-off'}</button>
    </div>
  );
}

function ChefSheet({ o, s, location, onClose }: { o: KitchenObjective; s: KitchenState; location: Location; onClose: () => void }) {
  const { player, act } = useGame();
  const hunts = player.stats.hunts;
  return (
    <Sheet title="The chefs" onClose={onClose}>
      <p class="panel-line small">Each chef only comes after you win a cook-off: three courses served live, plated in succession as you hunt. Win 2 of 3 and they step out for {o.cookoff.huntsAfterWin} hunts. Every different chef you catch cuts the Head Chef's power.</p>
      <ul class="recipe-list">
        {o.chefs.map((c) => {
          const imp = location.imps.find((i) => i.id === c.imp)!;
          const caught = (player.catches[c.imp] ?? 0) > 0;
          const cost = c.imp === o.boss ? o.cookoff.bossSpoons : 1;
          const wait = (s.cool[c.imp] ?? 0) - hunts;
          const why = s.cook ? 'A cook-off is on' : s.chef ? 'A chef is out' : s.level < c.level ? `Cooking Lv ${c.level}` : wait > 0 ? `Wait ${wait} hunts` : s.spoons < cost ? `${cost} spoon${cost === 1 ? '' : 's'} needed` : '';
          return (
            <li class={caught ? '' : ''}>
              <div><b>{imp.name}</b> {caught && <span class="pill green">caught</span>} {c.cut ? <span class="pill">cuts the Head Chef {Math.round(c.cut * 100)}%</span> : null}</div>
              <small>{c.dishes} dish{c.dishes === 1 ? '' : 'es'} a course · needs {c.dishes} slot{c.dishes === 1 ? '' : 's'}{c.slot ? ` · opens slot ${c.slot}` : ''} · strongest at {c.strong}</small>
              <button class="primary-btn" disabled={!!why} onClick={async () => { if (await act('/api/objective', { action: `challenge:${c.imp}` }, `Cook-off started against ${imp.name}.`)) onClose(); }}>{why || `Challenge (${cost} spoon${cost === 1 ? '' : 's'})`}</button>
            </li>
          );
        })}
      </ul>
    </Sheet>
  );
}

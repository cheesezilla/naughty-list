import { useRef, useState } from 'preact/hooks';
import { trustLevel, trustPoints, type EventNote, type JournalEntry } from '../../engine/index.js';
import type { Boon } from '../../content/schema.js';
import { useGame } from '../game.js';
import { num } from '../lib/format.js';
import { Sheet } from '../ui.js';
import { GuildNotes } from './guilds.js';

const RARITY: Record<Boon['rarity'], string> = { common: 'Common', rare: 'Rare', legendary: 'Legendary' };

/** Remembers the value before the latest change so the UI can animate a move forward or back. */
function useDelta(value: number) {
  const r = useRef({ prev: value, cur: value });
  if (r.current.cur !== value) r.current = { prev: r.current.cur, cur: value };
  return r.current.prev;
}

/** Santa's trust in the details sheet: the area's slow track, its next level, and the Cheer perks reached. Self-contained so the display can be swapped without touching the dock. */
function TrustRow() {
  const { content, player } = useGame();
  const t = content.constants.trust;
  const points = trustPoints(player, player.location);
  const prev = useDelta(points);
  const move = points > prev ? 'up' : '';
  const { level, next, from } = trustLevel(content, points);
  const area = content.locations.find((l) => l.id === player.location)?.name ?? 'this area';
  const pct = next ? Math.round(((points - from) / (next - from)) * 100) : 100;
  return (
    <div class="trust">
      <div class="favour" title="Catches in this area slowly earn Santa's trust. Each level adds a Cheer perk that works only here.">
        <span>Santa's trust · {area} · level {level}/{t.levels.length}</span>
        <span class={`favour-bar ${move}`}><i style={{ width: `${pct}%` }} /></span>
        <b>{next ? `${Math.floor(points)}/${next}` : 'Max'}</b>
      </div>
      <ul class="trust-perks">
        {t.levels.map((l, i) => (
          <li class={i < level ? 'on' : i === level ? 'next' : ''}><b>{i < level ? '✓' : `${l.at}`}</b> <strong>Level {i + 1}: {l.name}</strong>{i === level && <span class="trust-next">NEXT</span>} {l.text}</li>
        ))}
      </ul>
    </div>
  );
}

/** A slim strip under the pinned header: the area's trust level and a slow bar toward the next level. Tap it for the Cheer and trust sheet. */
export function TrustStrip() {
  const { content, player, act } = useGame();
  const [open, setOpen] = useState(false);
  const t = content.constants.trust;
  if (!t.enabled) return null;
  const points = trustPoints(player, player.location);
  const { level, next, from } = trustLevel(content, points);
  const pct = next ? Math.round(((points - from) / (next - from)) * 100) : 100;
  const area = content.locations.find((l) => l.id === player.location)?.name ?? '';
  const label = `Santa's trust in ${area}: level ${level} of ${t.levels.length}${next ? `, ${next - points} more to level ${level + 1}` : ', top level'}`;
  return (
    <>
      <button class="trust-strip" onClick={() => setOpen(true)} aria-label={`${label}. Open details`}>
        <span class="trust-strip-name">Santa's trust · {area}</span>
        <span class="trust-strip-lv">Lv {level}</span>
        <span class="favour-bar trust-strip-bar"><i style={{ width: `${pct}%` }} /></span>
      </button>
      {open && <CheerDetails onClose={() => setOpen(false)} onCashIn={() => { setOpen(false); act('/api/cheer', { action: 'draw' }); }} />}
    </>
  );
}

/** The pinned bottom dock: the Hunt button is also the Cheer Meter. Segments sit along its bottom edge, active boons perch on top, and a full meter splits it into Hunt and Cash in. */
export function HuntDock({ busy, onHunt }: { busy: boolean; onHunt: () => void }) {
  const { content, player, act } = useGame();
  const c = content.constants.cheer;
  const [details, setDetails] = useState(false);
  const [picking, setPicking] = useState(false);
  const s = player.cheer;
  const pips = c.enabled ? s?.pips ?? 0 : 0;
  const prevPips = useDelta(pips);
  const full = c.enabled && pips >= c.full;
  const held = !!s?.held;
  const draw = s?.draw;
  const segments = held ? c.max : c.full;
  const chips = buffChips(content, player, c.enabled);
  const label = !c.enabled ? '' : draw ? 'Boon ready' : held ? `Overcharged ${pips}/${c.max}` : `Cheer ${pips}/${c.full}`;
  const cashIn = async () => { if (draw || (await act('/api/cheer', { action: 'draw' }))) setPicking(true); };
  const showDetails = c.enabled || chips.length > 0;
  return (
    <div class="dock">
      <BoonCard />
      {chips.length > 0 && (
        <div class="dock-chips" aria-label="Active effects">
          {chips.map((ch) => <button class={`dock-chip ${ch.kind}`} onClick={() => setDetails(true)}>{ch.text}<b>{ch.left}</b></button>)}
        </div>
      )}
      <div class="dock-row">
        <div class={`hunt-wrap ${c.enabled ? 'metered' : ''}`}>
          <button class="hunt-btn" disabled={busy} onClick={onHunt}>Hunt</button>
          {c.enabled && (
            <div class={`meter-tap ${full ? 'full' : ''} ${held ? 'held' : ''}`}>
              <button class="meter-label" onClick={() => setDetails(true)} aria-label={`${label}. Open Cheer details`}>{label} <span aria-hidden="true">ⓘ</span></button>
              <span class="segs" role="img" aria-label={`Cheer ${pips} of ${c.full}`}>
                {Array.from({ length: segments }, (_, i) => (
                  <i class={`seg ${i < pips ? 'on' : ''} ${i >= c.full ? 'over' : ''} ${i >= prevPips && i < pips ? 'pop' : ''} ${i >= pips && i < prevPips ? 'drop' : ''}`} />
                ))}
              </span>
            </div>
          )}
        </div>
        {full && <button class="cash-btn" onClick={cashIn}>{draw ? <>Pick a<br />boon</> : <>Cash in</>}</button>}
      </div>
      {details && showDetails && <CheerDetails onClose={() => setDetails(false)} onCashIn={() => { setDetails(false); cashIn(); }} />}
      {picking && (draw ?? player.cheer?.draw) && <CheerSheet onClose={() => setPicking(false)} />}
    </div>
  );
}

const left = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'} left`;
type Chip = { kind: string; text: string; left: string };
/** Everything in play with a countdown: boons, Santa's gifts, and event effects, as dock chips. */
function buffChips(content: ReturnType<typeof useGame>['content'], player: ReturnType<typeof useGame>['player'], cheerOn: boolean): Chip[] {
  const out: Chip[] = [];
  for (const a of cheerOn ? player.cheer?.active ?? [] : []) {
    const b = content.boons.find((x) => x.id === a.id);
    out.push({ kind: b?.rarity ?? 'common', text: `${b?.name}${a.surge ? ' ✦' : ''}`, left: String(a.hunts) });
  }
  for (const b of player.events?.buffs ?? []) out.push({ kind: 'gift', text: b.label, left: String(b.hunts ?? b.uses ?? '') });
  return out;
}

/** Tap the meter or a chip: the full Cheer text, every effect in play, Santa's mood, and Hold / Cash in. */
function CheerDetails({ onClose, onCashIn }: { onClose: () => void; onCashIn: () => void }) {
  const { content, player, act } = useGame();
  const c = content.constants.cheer;
  const s = player.cheer;
  const pips = s?.pips ?? 0;
  const full = c.enabled && pips >= c.full;
  const draw = s?.draw;
  const boons = c.enabled ? s?.active ?? [] : [];
  const buffs = player.events?.buffs ?? [];
  return (
    <Sheet title="Cheer and boons" onClose={onClose}>
      {c.enabled && (
        <>
          <div class="pips" role="img" aria-label={`Cheer ${pips} of ${c.full}`}>
            {Array.from({ length: s?.held ? c.max : c.full }, (_, i) => <i class={`pip ${i < pips ? 'on' : ''} ${i >= c.full ? 'over' : ''}`} />)}
          </div>
          <p class="hint cheer-hint">
            {pips}/{c.full}. Catch elves to fill it. Rares count double. An escape costs {s?.held ? c.heldEscapePips : c.escapePips}.
            {s?.held ? ` Overcharged: better boons at ${c.max}.` : ` At ${c.full} you can Cash in, or Hold the charge up to ${c.max} for better boons (an escape then costs ${c.heldEscapePips}).`}
          </p>
        </>
      )}
      {(boons.length > 0 || buffs.length > 0) && (
        <div class="boon-chips" aria-label="Active effects">
          {boons.map((a) => {
            const b = content.boons.find((x) => x.id === a.id);
            return <span class={`boon-chip boon-effect ${b?.rarity}`}><b>{b?.name}{a.surge ? ' · Surge!' : ''} · {left(a.hunts, 'hunt')}</b><small style={{ whiteSpace: 'pre-line' }}>{b?.text}</small></span>;
          })}
          {buffs.map((b) => (
            <span class="boon-chip gift">
              {b.label} · {[b.hunts !== undefined && left(b.hunts, 'hunt'), b.uses !== undefined && left(b.uses, b.stat === 'noPillage' || b.stat === 'bossShield' ? 'try' : 'use')].filter(Boolean).join(', ')}
            </span>
          ))}
        </div>
      )}
      {content.constants.trust.enabled && <TrustRow />}
      {c.enabled && (
        <div class="cheer-actions">
          <button class="outline-btn dark" disabled={!full || !!draw || !!s?.held} onClick={() => act('/api/cheer', { action: 'hold' })}>Hold the charge</button>
          <button class="primary-btn" disabled={!full} onClick={onCashIn}>{draw ? 'Pick a boon' : 'Cash in'}</button>
        </div>
      )}
    </Sheet>
  );
}

function CheerSheet({ onClose }: { onClose: () => void }) {
  const { content, player, act } = useGame();
  const draw = player.cheer!.draw!;
  const cc = content.constants.cheer;
  const cards = draw.cards.map((id) => content.boons.find((b) => b.id === id)!).filter(Boolean);
  return (
    <Sheet title={`Pick a boon · ${draw.tier}`} onClose={onClose}>
      <p class="muted">{(draw.picks ?? 1) > 1 ? `Overcharged: choose ${draw.picks} of these.` : 'Choose one.'} It lasts a number of hunts. Boons count {Math.round(cc.farmScale * 100)}% with budget bait and {Math.round(cc.pushScale * 100)}% with premium bait, where a pick has a {Math.round(cc.surgeChance * 100)}% chance to Surge and last {cc.surgeMult}x as long, and catches fill the meter {cc.pushPipMult}x as fast. Closing this keeps your draw.</p>
      <div class="boon-cards">
        {cards.map((b) => (
          <button class={`boon-card ${b.rarity}`} onClick={async () => { if (await act('/api/cheer', { action: 'pick', boon: b.id }) && (draw.picks ?? 1) <= 1) onClose(); }}>
            <small>{RARITY[b.rarity]}</small>
            <b>{b.name}</b>
            <span style={{ whiteSpace: 'pre-line' }}>{b.text}</span>
            <small>{b.hunts} {b.hunts === 1 ? 'hunt' : 'hunts'}</small>
          </button>
        ))}
      </div>
      {(draw.perks?.length ?? 0) > 0 && (
        <div class="boon-perks">
          <p class="muted">Overcharge perk (choose one, once):</p>
          {draw.perks!.includes('second_pick') && <button class="outline-btn" onClick={() => act('/api/cheer', { action: 'perk', boon: 'second_pick' })}>A second pick (and two more cards)</button>}
          {draw.perks!.includes('long') && <button class="outline-btn" onClick={() => act('/api/cheer', { action: 'perk', boon: 'long' })}>Boons last 50% longer</button>}
          {draw.perks!.includes('blessing') && <button class="outline-btn" onClick={() => act('/api/cheer', { action: 'perk', boon: 'blessing' })}>Two Santa's Blessings, guaranteed</button>}
        </div>
      )}
      {draw.rerolls > 0 && <button class="outline-btn" onClick={() => act('/api/cheer', { action: 'reroll' })}>Reroll the draw ({draw.rerolls})</button>}
    </Sheet>
  );
}

/** A boon card from Santa or Mrs. Claus: two gifts, or no thanks. Survives a reload. */
export function BoonCard() {
  const { content, player, act } = useGame();
  const pending = player.events?.pending;
  const def = pending && content.events.boons.find((b) => b.id === pending.id);
  if (!def) return null;
  const who = def.from === 'santa' ? 'Santa' : 'Mrs. Claus';
  return (
    <div class={`card event-card from-${def.from}`}>
      <b>{def.name}</b>
      <p class="muted">{who} drops by with a gift. Pick one:</p>
      <div class="gift-row">
        <button class="gift" onClick={() => act('/api/event', { action: 'a' })}>{def.a.label}</button>
        <button class="gift" onClick={() => act('/api/event', { action: 'b' })}>{def.b.label}</button>
      </div>
      <button class="text-btn" onClick={() => act('/api/event', { action: 'decline' })}>No thanks</button>
    </div>
  );
}

/** Cheer and event lines under a hunt in the log. */
export function HuntExtras({ e }: { e: JournalEntry }) {
  const notes: EventNote[] = e.events ?? [];
  return (
    <>
      {e.duel && <div class="event-note cheer">Boss Duel! The boss was enraged (2x power) and only gear counted.{e.duelReset ? ' This area\'s progress is back to 0, win or lose.' : ''}</div>}
      {e.mulligan && <div class="event-note cheer">Mulligan! The escape was rolled again and the elf is caught.</div>}
      {e.cheer && (e.cheer.gained > 0 || e.cheer.lost > 0 || e.cheer.full) && (
        <div class="event-note cheer">Cheer {e.cheer.gained > 0 ? `+${e.cheer.gained}` : e.cheer.lost > 0 ? `−${e.cheer.lost}` : ''} ({e.cheer.pips}){e.cheer.full ? ' · meter full, cash in!' : ''}</div>
      )}
      {notes.map((n) => <div class={`event-note ${n.type}`}><b>{n.name}</b> {n.text}</div>)}
      <GuildNotes notes={e.guild} />
    </>
  );
}

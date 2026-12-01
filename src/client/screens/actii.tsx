import type { Location, Objective } from '../../content/schema.js';
import { count, hasKeys, type ObjectiveState, type PhaseState } from '../../engine/index.js';
import { useGame } from '../game.js';
import { Art } from '../lib/art.js';
import { num } from '../lib/format.js';

type Act2 = Extract<Objective, { type: 'tidal_cycle' | 'pressure_boiler' | 'choir_board' | 'setlist' | 'resonator' }>;
export const isAct2 = (o: Objective | undefined): o is Act2 => !!o && ['tidal_cycle', 'pressure_boiler', 'choir_board', 'setlist', 'resonator'].includes(o.type);
export const isAct2State = (s: ObjectiveState | undefined): s is PhaseState => !!s && ['tidal_cycle', 'pressure_boiler', 'choir_board', 'setlist', 'resonator'].includes(s.type);

const FX_TEXT: Record<string, string> = {
  strings: '+15% gold', bell: '+2 Santa\'s trust a catch', brass: '+20% loot', vocal: '+0.25 Allure',
  bass: 'elves +15% power, +30% gold, 2 Notes', treble: 'elves -10% power, Luck x1.5, double loot', chime: 'Allure +0.4, rares x2',
  sluice: 'Tide traps +25% power, +20% gold, escapes lose no bait', chime_vault: 'Carol traps +25% power, rares x1.75',
  pressurized: 'elves +15% power, gold and points +30%, rares x2', critical: 'elves +30% power, gold and points +60%, rares x2',
};

/** The Act II loops: a tide, a boiler, a choir, a setlist and the Sunken Vault. One panel, a mechanic strip and its buttons. */
export function PhasePanel({ o, s, location }: { o: Act2; s?: PhaseState; location: Location }) {
  const { data, player, act } = useGame();
  const name = (id: string) => location.imps.find((i) => i.id === id)?.name ?? id;
  // After the boss is caught once, its chord or carol encore takes twice as long.
  const encore = o.type === 'choir_board' && (player.catches[o.boss] ?? 0) > 0 ? 2 : 1;
  const run = (action: string, msg: string) => act('/api/objective', { action }, msg);
  const phases = (() => {
    if (!s) return [] as string[];
    if (o.type === 'tidal_cycle' && s.type === 'tidal_cycle') return [[...o.phases].reverse().find((p) => s.step >= p.from)!.id];
    if (o.type === 'pressure_boiler' && s.type === 'pressure_boiler') return [[...o.bands].reverse().find((b) => s.pressure >= b.from)!.id];
    if (o.type === 'choir_board' && s.type === 'choir_board') return [s.lit.length >= o.finaleAt ? 'finale' : 'opening'];
    if (o.type === 'setlist' && s.type === 'setlist') return [[...o.billings].reverse().find((b) => s.applause >= b.from)!.id, ...(s.show?.cur ? [s.show.cur] : [])];
    if (o.type === 'resonator' && s.type === 'resonator') return [s.stance, ...(s.lock >= o.lockedAt ? ['locked'] : [])];
    return [];
  })();
  // The elves the current phase brings: gated elves whose phase is on now, with a tick once caught.
  const prowling = location.imps.filter((i) => i.phases?.some((p) => phases.includes(p)));
  const gated = location.imps.filter((i) => i.phases);
  const title = { tidal_cycle: 'Tidal Cycle', pressure_boiler: 'Pressure Boiler', choir_board: '4-Part Choir Board', setlist: 'The Setlist', resonator: 'Sunken Resonator' }[o.type];
  const icon = { tidal_cycle: ['materials', 'sea_salt_crystal'], pressure_boiler: ['materials', 'copper_scale'], choir_board: ['materials', 'silver_resin'], setlist: ['materials', 'verse_jig'], resonator: ['materials', 'abyssal_pearl_dust'] }[o.type];
  return (
    <>
      <h3><Art slot={icon[0]!} id={icon[1]!} class="panel-icon" alt="" />{title} <small>{headline(o, s)}</small></h3>
      {!s && <p class="panel-line">Hunt here to start the loop.</p>}
      {s && o.type === 'tidal_cycle' && s.type === 'tidal_cycle' && (
        <>
          <ol class="phase-strip">
            {o.phases.map((p, i) => {
              const end = o.phases[i + 1]?.from ?? o.length;
              const on = phases[0] === p.id;
              return <li class={on ? 'on' : ''}><b>{p.name}</b><span>hunts {p.from + 1} to {end}</span></li>;
            })}
          </ol>
          <p class="panel-line">Hunt {s.step + 1} of {o.length}.{s.anchor > 0 ? ` The Ice-Anchor holds this tide for ${s.anchor} more hunt${s.anchor === 1 ? '' : 's'}.` : ' The tide turns after every hunt.'} Cycles done: {s.cycles}.</p>
          <button class="primary-btn wide" disabled={s.anchor > 0 || count(player, o.anchorItem) < 1} onClick={() => run('anchor', `Ice-Anchor down: the tide holds for ${o.anchorHunts} hunts.`)}>
            Drop Ice-Anchor ({data.items.get(o.anchorItem)?.name}: {count(player, o.anchorItem)})
          </button>
        </>
      )}
      {s && o.type === 'pressure_boiler' && s.type === 'pressure_boiler' && (
        <>
          <div class="gauge" role="img" aria-label={`Pressure ${s.pressure} of 100`}>
            <div class="band simmering" style={{ width: `${o.bands[1]!.from}%` }} />
            <div class="band pressurized" style={{ width: `${o.bands[2]!.from - o.bands[1]!.from}%` }} />
            <div class="band critical" style={{ width: `${100 - o.bands[2]!.from}%` }} />
            <div class="needle" style={{ left: `${Math.min(99, s.pressure)}%` }} />
          </div>
          <p class="panel-line"><b>Pressure {s.pressure}</b> / 100 · {o.bands.find((b) => b.id === phases[0])?.name}. {FX_TEXT[phases[0]!] ? `Now: ${FX_TEXT[phases[0]!]}.` : 'Safe catch rates.'} A miss past 100 is a Blowout: Pressure falls to {o.blowout.reset} and the grotto takes gold.</p>
          <button class="primary-btn wide" disabled={s.ventWait > 0 || s.pressure <= 0} onClick={() => run('vent', `Vented steam: Pressure -${o.vent.amount}.`)}>
            {s.ventWait > 0 ? `Vent cooling (${s.ventWait} hunt${s.ventWait === 1 ? '' : 's'})` : `Vent steam (-${o.vent.amount})`}
          </button>
        </>
      )}
      {s && o.type === 'choir_board' && s.type === 'choir_board' && (
        <>
          <ol class="order-slots voices">
            {(['strings', 'bell', 'brass', 'vocal'] as const).map((v) => (
              <li class={s.lit.includes(v) ? 'done' : ''}><b>{v[0]!.toUpperCase() + v.slice(1)}</b><span>{FX_TEXT[v]}</span></li>
            ))}
          </ol>
          <p class="panel-line">Grand Performance: <b>{s.carols} of {o.grandAfter * encore}</b> Full Carols. Misses never put a Voice out. A Full Carol pays {num(o.gift.gold)} gold and {o.gift.trust} trust. {name(o.miniboss)} and {name(o.boss)} are drawn by better bait, not forced.</p>
        </>
      )}
      {s && o.type === 'setlist' && s.type === 'setlist' && <SetlistPanel o={o} s={s} location={location} run={run} />}
      {s && o.type === 'resonator' && s.type === 'resonator' && (
        <>
          <ol class="order-slots voices">
            {(['sluice', 'chime'] as const).map((st) => {
              const have = hasKeys(player, o.seals[st]);
              return (
                <li class={s.stance === st ? 'done' : ''}>
                  <button type="button" class="pipe-btn" disabled={!have} aria-pressed={s.stance === st} onClick={() => s.stance !== st && run(`stance_${st}`, st === 'sluice' ? 'Tide Sluice open.' : 'Sunken Chime ringing.')}>
                    <b>{st === 'sluice' ? 'Tide Sluice' : 'Sunken Chime'}{have ? '' : ' (sealed)'}</b><span>{st === 'sluice' ? FX_TEXT.sluice : FX_TEXT.chime_vault}</span>
                  </button>
                </li>
              );
            })}
          </ol>
          <div class="readiness" role="img" aria-label={`Vault Lock ${s.lock} percent`}><div class="fill" style={{ width: `${s.lock}%` }} /><div class="mark" style={{ left: `${o.lockedAt}%` }} /></div>
          <p class="panel-line"><b>Vault Lock {s.lock}%</b>{s.forced ? ` · ${name(s.forced)} rises!` : s.lock >= o.lockedAt ? ' · the Crown-Crab comes out' : ` · at ${o.lockedAt}% a rare crab appears, at 100% ${name(o.boss)}`}.</p>
        </>
      )}
      {prowling.length > 0 && (
        <p class="panel-line prowl">Now prowling: {prowling.map((i) => <span class={`pill ${(player.catches[i.id] ?? 0) > 0 ? 'green' : ''}`}>{i.name}{(player.catches[i.id] ?? 0) > 0 ? ' ✓' : ''}</span>)}</p>
      )}
      {gated.length > prowling.length && <p class="panel-line small">Also here, in other phases: {gated.filter((i) => !prowling.includes(i)).map((i) => i.name).join(', ')}.</p>}
    </>
  );
}

function headline(o: Act2, s?: PhaseState): string {
  if (!s) return '';
  if (o.type === 'tidal_cycle' && s.type === 'tidal_cycle') return o.phases.find((p, i) => s.step >= p.from && s.step < (o.phases[i + 1]?.from ?? o.length))?.name ?? '';
  if (o.type === 'pressure_boiler' && s.type === 'pressure_boiler') return `${s.pressure} / 100`;
  if (o.type === 'choir_board' && s.type === 'choir_board') return `${s.lit.length} of 4 Voices`;
  if (o.type === 'setlist' && s.type === 'setlist') return [...o.billings].reverse().find((b) => s.applause >= b.from)!.name;
  if (o.type === 'resonator' && s.type === 'resonator') return s.stance === 'sluice' ? 'Tide Sluice' : 'Sunken Chime';
  return '';
}

type SetlistObjective = Extract<Act2, { type: 'setlist' }>;
type SetlistState = Extract<PhaseState, { type: 'setlist' }>;

/** The Snowlight Playhouse: verse cards in the hand, a setlist to fill, and the show on stage. */
function SetlistPanel({ o, s, location, run }: { o: SetlistObjective; s: SetlistState; location: Location; run: (action: string, msg: string) => void }) {
  const { data, player } = useGame();
  const name = (id: string) => location.imps.find((i) => i.id === id)?.name ?? id;
  const bill = [...o.billings].reverse().find((b) => s.applause >= b.from)!;
  const next = o.billings.find((b) => b.from > s.applause);
  const verse = (id: string) => o.verses.find((v) => v.id === id)!;
  const queued = (id: string) => s.slots.filter((x) => x === id).length;
  const show = s.show;
  const cues = count(player, o.cue), invites = count(player, o.invite);
  return (
    <>
      <ol class="phase-strip">
        {o.billings.map((b) => (
          <li class={b.id === bill.id ? 'on' : ''}><b>{b.name}</b><span>{b.from} Applause · {b.slots} slots</span></li>
        ))}
      </ol>
      <p class="panel-line">
        <b>Applause {num(s.applause)}</b>{next ? ` · ${num(next.from - s.applause)} to the ${next.name}` : ' · top of the bill'}. Shows: {s.shows} ({s.clean} clean). Cue Cards: <b>{cues}</b>. Invitations: <b>{invites}</b>.
      </p>
      {show && (
        <div class="stage-card">
          <p class="panel-line">
            <b>{show.cur ? `Now playing: ${verse(show.cur).name}` : 'Show finished'}</b>
            {show.cur ? ` · ${show.left} hunt${show.left === 1 ? '' : 's'} left` : ''}
            {show.marred ? ' · no Encore' : ''} · {show.flawless} flawless verse{show.flawless === 1 ? '' : 's'} · {show.earned} Applause
          </p>
          {show.queue.length > 0 && <p class="panel-line small">Up next: {show.queue.map((id) => verse(id)?.name).join(', ')}.</p>}
          <button class="outline-btn dark" onClick={() => run('cancel_show', 'Show called off.')}>Call off the show</button>
        </div>
      )}
      <h4>Setlist ({s.slots.length} of {bill.slots} slots)</h4>
      <ol class="order-slots setlist-slots">
        {Array.from({ length: bill.slots }, (_, i) => {
          const id = s.slots[i];
          return (
            <li class={id ? 'done' : ''}>
              {id
                ? <button type="button" class="pipe-btn" onClick={() => run(`unslot:${i}`, '')}><b>{i + 1}. {verse(id).name}</b><span>tap to remove</span></button>
                : <span>{i + 1}. empty</span>}
            </li>
          );
        })}
      </ol>
      <div class="setlist-actions">
        <button class="primary-btn" disabled={!!show || s.slots.length === 0} onClick={() => run('perform', 'The curtain rises.')}>{show ? 'A show is on' : 'Perform the setlist'}</button>
        <button class="outline-btn dark" disabled={s.slots.length === 0} onClick={() => run('clear_setlist', '')}>Clear</button>
      </div>
      <h4>Your verse cards</h4>
      <ol class="order-slots voices verse-hand">
        {o.verses.map((v) => {
          const have = count(player, v.id);
          return (
            <li class={have > 0 ? 'done' : ''}>
              <button type="button" class="pipe-btn" disabled={have <= queued(v.id) || s.slots.length >= bill.slots} onClick={() => run(`slot:${v.id}`, '')}>
                <b>{v.name} x{have}</b><span>{data.items.get(v.id)?.flavour?.tagline ?? ''}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <p class="panel-line">Each verse plays for a few hunts and is used up. A catch earns Applause; an escape cuts the verse short. Verses played to the end with no escape are flawless: {o.cueFlawless} flawless verses (and {o.cueApplause}+ Applause) pay a Cue Card (draws {name(o.miniboss)}); at {o.billings.at(-1)!.name}, {o.inviteFlawless} also pay an Invitation (draws {name(o.boss)}).</p>
    </>
  );
}

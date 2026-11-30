import type { Location, Objective } from '../../content/schema.js';
import { count, hasKeys, type ObjectiveState, type PhaseState } from '../../engine/index.js';
import { useGame } from '../game.js';
import { Art } from '../lib/art.js';
import { num } from '../lib/format.js';

type Act2 = Extract<Objective, { type: 'tidal_cycle' | 'pressure_boiler' | 'choir_board' | 'pipe_board' | 'resonator' }>;
export const isAct2 = (o: Objective | undefined): o is Act2 => !!o && ['tidal_cycle', 'pressure_boiler', 'choir_board', 'pipe_board', 'resonator'].includes(o.type);
export const isAct2State = (s: ObjectiveState | undefined): s is PhaseState => !!s && ['tidal_cycle', 'pressure_boiler', 'choir_board', 'pipe_board', 'resonator'].includes(s.type);

const FX_TEXT: Record<string, string> = {
  strings: '+15% gold', bell: '+2 Santa\'s trust a catch', brass: '+20% loot', vocal: '+0.25 Allure',
  bass: 'elves +15% power, +30% gold, 2 Notes', treble: 'elves -10% power, Luck x1.5, double loot', chime: 'Allure +0.4, rares x2',
  sluice: 'Tide traps +25% power, +20% gold, escapes lose no bait', chime_vault: 'Carol traps +25% power, rares x1.75',
  pressurized: 'elves +15% power, gold and points +30%, rares x2', critical: 'elves +30% power, gold and points +60%, rares x2',
};

/** The Act II loops: a tide, a boiler, a choir, a pipe organ and the Sunken Vault. One panel, a mechanic strip and its buttons. */
export function PhasePanel({ o, s, location }: { o: Act2; s?: PhaseState; location: Location }) {
  const { data, player, act } = useGame();
  const name = (id: string) => location.imps.find((i) => i.id === id)?.name ?? id;
  // After the boss is caught once, its chord or carol encore takes twice as long.
  const encore = 'boss' in o && (player.catches[o.boss] ?? 0) > 0 ? 2 : 1;
  const need = o.type === 'pipe_board' ? o.need * encore : 0;
  const run = (action: string, msg: string) => act('/api/objective', { action }, msg);
  const phases = (() => {
    if (!s) return [] as string[];
    if (o.type === 'tidal_cycle' && s.type === 'tidal_cycle') return [[...o.phases].reverse().find((p) => s.step >= p.from)!.id];
    if (o.type === 'pressure_boiler' && s.type === 'pressure_boiler') return [[...o.bands].reverse().find((b) => s.pressure >= b.from)!.id];
    if (o.type === 'choir_board' && s.type === 'choir_board') return [s.lit.length >= o.finaleAt ? 'finale' : 'opening'];
    if (o.type === 'pipe_board' && s.type === 'pipe_board') return [s.pipe];
    if (o.type === 'resonator' && s.type === 'resonator') return [s.stance, ...(s.lock >= o.lockedAt ? ['locked'] : [])];
    return [];
  })();
  // The elves the current phase brings: gated elves whose phase is on now, with a tick once caught.
  const prowling = location.imps.filter((i) => i.phases?.some((p) => phases.includes(p)));
  const gated = location.imps.filter((i) => i.phases);
  const title = { tidal_cycle: 'Tidal Cycle', pressure_boiler: 'Pressure Boiler', choir_board: '4-Part Choir Board', pipe_board: '3-Pipe Tuning Board', resonator: 'Sunken Resonator' }[o.type];
  const icon = { tidal_cycle: ['materials', 'sea_salt_crystal'], pressure_boiler: ['materials', 'copper_scale'], choir_board: ['materials', 'silver_resin'], pipe_board: ['materials', 'organ_reed'], resonator: ['materials', 'abyssal_pearl_dust'] }[o.type];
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
      {s && o.type === 'pipe_board' && s.type === 'pipe_board' && (
        <>
          <ol class="order-slots voices">
            {(['bass', 'treble', 'chime'] as const).map((p) => (
              <li class={s.pipe === p ? 'done' : ''}>
                <b>{p[0]!.toUpperCase() + p.slice(1)} {s.notes[p] ?? 0} / {need}{s.used.includes(p) ? ' ✓' : ''}</b><span>{name(o.pipeBaits[p])} · {FX_TEXT[p]}</span>
                <div class="readiness" role="img" aria-label={`${p} Notes ${s.notes[p]} of ${need}`}><div class="fill" style={{ width: `${Math.min(100, ((s.notes[p] ?? 0) / need) * 100)}%` }} /></div>
              </li>
            ))}
          </ol>
          <p class="panel-line">Spire commons drop the three pipe baits. Arm one: it plays its pipe and earns that pipe's Harmony Notes. Fill all three for a Grand Score ({s.grands} so far). Catch on all three pipes in one cycle for a Grand Chord (+{o.chord.notes} Notes, Resonance {o.chord.hunts} hunts){s.resonance > 0 ? ` · Resonance: ${s.resonance} left` : ''}. {name(o.miniboss)} and {name(o.boss)} answer to better bait.</p>
        </>
      )}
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
  if (o.type === 'pipe_board' && s.type === 'pipe_board') return `${s.pipe} pipe`;
  if (o.type === 'resonator' && s.type === 'resonator') return s.stance === 'sluice' ? 'Tide Sluice' : 'Sunken Chime';
  return '';
}

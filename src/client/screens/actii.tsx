import type { Location, Objective } from '../../content/schema.js';
import { attunementOf, count, divePhases, tankLevel, nextTankCost, missCost, startAir, type DiveRun, type ObjectiveState, type PhaseState } from '../../engine/index.js';
import { useGame } from '../game.js';
import { Art } from '../lib/art.js';
import { num } from '../lib/format.js';

type Act2 = Extract<Objective, { type: 'tidal_cycle' | 'pressure_boiler' | 'choir_board' | 'setlist' | 'dive' }>;
export const isAct2 = (o: Objective | undefined): o is Act2 => !!o && ['tidal_cycle', 'pressure_boiler', 'choir_board', 'setlist', 'dive'].includes(o.type);
export const isAct2State = (s: ObjectiveState | undefined): s is PhaseState => !!s && ['tidal_cycle', 'pressure_boiler', 'choir_board', 'setlist', 'dive'].includes(s.type);

const FX_TEXT: Record<string, string> = {
  strings: '+15% gold', bell: '+2 Santa\'s trust a catch', brass: '+20% loot', vocal: '+0.25 Allure',
  bass: 'elves +15% power, +30% gold, 2 Notes', treble: 'elves -10% power, Luck x1.5, double loot', chime: 'Allure +0.4, rares x2',
  pressurized: 'elves +15% power, gold and points +30%, rares x2', critical: 'elves +30% power, gold and points +60%, rares x2',
};

/** Which phase ids are on now (drives which gated elves are prowling). */
function phasesOf(o: Act2, s?: PhaseState): string[] {
  if (!s) return [];
  if (o.type === 'tidal_cycle' && s.type === 'tidal_cycle') return [[...o.phases].reverse().find((p) => s.step >= p.from)!.id];
  if (o.type === 'pressure_boiler' && s.type === 'pressure_boiler') return [[...o.bands].reverse().find((b) => s.pressure >= b.from)!.id];
  if (o.type === 'choir_board' && s.type === 'choir_board') return [s.lit.length >= o.finaleAt ? 'finale' : 'opening'];
  if (o.type === 'setlist' && s.type === 'setlist') return [[...o.billings].reverse().find((b) => s.applause >= b.from)!.id, ...(s.show?.cur ? [s.show.cur] : [])];
  if (o.type === 'dive' && s.type === 'dive') return divePhases(s);
  return [];
}

/** The descriptive text for an Act II box, shown in its "How does this work?" sheet so the box itself stays a compact tracker. */
export function PhaseInfo({ o, s, location }: { o: Act2; s?: PhaseState; location: Location }) {
  const { data, player } = useGame();
  const name = (id: string) => location.imps.find((i) => i.id === id)?.name ?? id;
  const phases = phasesOf(o, s);
  const prowling = location.imps.filter((i) => i.phases?.some((p) => phases.includes(p)));
  const gated = location.imps.filter((i) => i.phases);
  return (
    <div class="hint-about phase-info">
      {prowling.length > 0 && (
        <p class="panel-line prowl">Now prowling: {prowling.map((i) => <span class={`pill ${(player.catches[i.id] ?? 0) > 0 ? 'green' : ''}`}>{i.name}{(player.catches[i.id] ?? 0) > 0 ? ' ✓' : ''}</span>)}</p>
      )}
      {gated.length > prowling.length && <p class="panel-line small">Also here, in other phases: {gated.filter((i) => !prowling.includes(i)).map((i) => i.name).join(', ')}.</p>}
      {o.type === 'setlist' && <p class="panel-line">Each verse plays for a few hunts and is used up. A catch earns Applause; an escape cuts the verse short. Verses played to the end with no escape are flawless: {o.cueFlawless} flawless verses (and {o.cueApplause}+ Applause) pay a Cue Card (draws {name(o.miniboss)}); at {o.billings.at(-1)!.name}, {o.inviteFlawless} also pay an Invitation (draws {name(o.boss)}).</p>}
      {o.type === 'dive' && <p class="panel-line small">{data.items.get(o.modules.item)?.name ?? o.modules.item}s drop from caught elves on a dive (about {Math.round(o.modules.chance[0]! * 100)}% at depth 1 up to {Math.round(o.modules.chance[o.modules.chance.length - 1]! * 100)}% at depth {o.modules.chance.length}; rares, mini bosses and bosses drop more). Wreck legs double the drops and Bell Chambers add half again. Modules stay in the dive bag until you surface.</p>}
      {o.type === 'dive' && <p class="panel-line small">Admiral Undertow and Commodore Gleamtusk come only to their lures: the Brass Ship's Whistle (a charted wreck at depth 2) and the Admiral's Signal Flare (made from the charts of depths 3, 4 and 5). Charted Wrecks (about 1 in 12) and Bell Chambers (1 in 5, both routes only) hold these finds. Gleamtusk can only be challenged with the flare armed on an Admiral's Lair leg, which shows up at depth 5.</p>}
    </div>
  );
}

/** The Act II loops: a tide, a boiler, a choir, a setlist and the Sunken Vault. One panel, a mechanic strip and its buttons. */
export function PhasePanel({ o, s, location }: { o: Act2; s?: PhaseState; location: Location }) {
  const { data, player, act } = useGame();
  const name = (id: string) => location.imps.find((i) => i.id === id)?.name ?? id;
  const run = (action: string, msg: string) => act('/api/objective', { action }, msg);
  const phases = phasesOf(o, s);
  const title = { tidal_cycle: 'Tidal Cycle', pressure_boiler: 'Pressure Boiler', choir_board: '4-Part Choir Board', setlist: 'The Setlist', dive: 'Sunken Dives' }[o.type];
  const icon = { tidal_cycle: ['materials', 'sea_salt_crystal'], pressure_boiler: ['materials', 'copper_scale'], choir_board: ['materials', 'silver_resin'], setlist: ['materials', 'verse_jig'], dive: ['materials', 'abyssal_pearl_dust'] }[o.type];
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
          <div class="tiles">
            <div class="tile"><b>{s.carols}/{o.grandAfter}</b><span>Full Carols for a Grand Performance</span></div>
            <div class="tile"><b>{num(count(player, o.gift.item))}</b><span>{data.items.get(o.gift.item)?.name ?? o.gift.item} owned</span></div>
            <div class="tile"><b>{num(count(player, o.grand.item))}</b><span>{data.items.get(o.grand.item)?.name ?? o.grand.item} owned</span></div>
          </div>
        </>
      )}
      {s && o.type === 'setlist' && s.type === 'setlist' && <SetlistPanel o={o} s={s} location={location} run={run} />}
      {s && o.type === 'dive' && s.type === 'dive' && <DivePanel o={o} s={s} run={run} />}
    </>
  );
}

function headline(o: Act2, s?: PhaseState): string {
  if (!s) return '';
  if (o.type === 'tidal_cycle' && s.type === 'tidal_cycle') return o.phases.find((p, i) => s.step >= p.from && s.step < (o.phases[i + 1]?.from ?? o.length))?.name ?? '';
  if (o.type === 'pressure_boiler' && s.type === 'pressure_boiler') return `${s.pressure} / 100`;
  if (o.type === 'choir_board' && s.type === 'choir_board') return `${s.lit.length} of 4 Voices`;
  if (o.type === 'setlist' && s.type === 'setlist') return [...o.billings].reverse().find((b) => s.applause >= b.from)!.name;
  if (o.type === 'dive' && s.type === 'dive') return s.run ? `depth ${s.run.depth} · air ${s.run.air}` : `deepest ${s.deepest}`;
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
      {!show && (
        <>
          <h4>Your verse cards</h4>
          <ol class="order-slots voices verse-hand">
            {o.verses.map((v) => {
              const have = count(player, v.id);
              const picked = queued(v.id);
              const full = s.slots.length >= bill.slots;
              // Each tap adds one more copy until the setlist is full or no copies remain; only Clear selection takes picks back.
              return (
                <li class={picked > 0 ? 'picked' : have > 0 ? 'have' : ''}>
                  <button type="button" class="pipe-btn" aria-pressed={picked > 0} disabled={have <= picked || full} onClick={() => run(`slot:${v.id}`, '')}>
                    <b>{v.name} x{have}{picked > 0 ? ` (${picked} picked)` : ''}</b><span>{data.items.get(v.id)?.flavour?.tagline ?? ''}</span>
                  </button>
                </li>
              );
            })}
          </ol>
          <p class="panel-line setlist-count"><b>Select cards to start a performance: {s.slots.length}/{bill.slots} selected</b></p>
          <div class="setlist-actions">
            <button class="primary-btn" disabled={s.slots.length === 0} onClick={() => run('perform', 'The curtain rises.')}>Start performance</button>
            <button class="outline-btn dark" disabled={s.slots.length === 0} onClick={() => run('clear_setlist', '')}>Clear selection</button>
          </div>
        </>
      )}
    </>
  );
}

type DiveO = Extract<Act2, { type: 'dive' }>;
type DiveS = Extract<PhaseState, { type: 'dive' }>;

const ROUTE_NAME = { tide: 'Tide route', carol: 'Carol route', both: 'both routes' } as const;

/** The Sunken Bell-Vault: attunement, depth, air, the salvage in the bag and the nodes before each leg. */
function DivePanel({ o, s, run }: { o: DiveO; s: DiveS; run: (action: string, msg: string) => void }) {
  const { data, player } = useGame();
  const att = attunementOf(o, player);
  const a = att ? o.attune[att] : undefined;
  const item = (id: string) => data.items.get(id)?.name ?? id;
  const node = (id: string) => o.nodes.find((n) => n.id === id);
  const r: DiveRun | null = s.run;
  const cap = a?.maxDepth ?? o.maxDepth;
  const bag = r ? Object.entries(r.salvage) : [];
  const offerText = (n: { id: string; charted?: boolean }) => `${node(n.id)?.name ?? n.id}${n.charted ? ' (charted)' : ''}`;
  return (
    <>
      <p class="panel-line"><b>Attunement: {att ? ROUTE_NAME[att] : 'none yet'}.</b> {a ? a.text : 'Beat Baron Slagfrost (Tide route) or the Carol route boss to learn to dive. The other route upgrades every dive.'}</p>
      {a && att !== 'both' && <p class="panel-line small">Finish the {att === 'tide' ? 'Carol' : 'Tide'} route as well: Tide and Carol together give a 40 air tank, every perk, a secret depth 6, Bell Chamber nodes and a 75% salvage keep.</p>}
      {a && !r && (
        <>
          <p class="panel-line">At the Landing. Deepest depth reached: <b>{s.deepest}</b> of {cap}. Dives so far: {s.dives}. Blackouts: {s.blackouts}.</p>
          {s.rest > 0 && <p class="panel-line rest-warn">Rest {s.rest} more hunt{s.rest === 1 ? '' : 's'} before the next dive.</p>}
          <div class="panel-line">
            <b>Air tank: level {tankLevel(s) + 1} of {o.tank.length}, {Math.round(o.tank[tankLevel(s)]!.share * 100)}% of the {a.air} air ({startAir(o, a, s)} air a dive).</b>
            {nextTankCost(o, s) !== null
              ? <> Next level: {Math.round(o.tank[tankLevel(s) + 1]!.share * 100)}% ({Math.round(a.air * o.tank[tankLevel(s) + 1]!.share)} air) for {nextTankCost(o, s)} {item(o.modules.item)}s. You have {count(player, o.modules.item)}.</>
              : ' Full tank.'}
            <div class="tank-row">
            <ol class="small">
              {o.tank.map((l, i) => (
                <li style={i === tankLevel(s) ? 'font-weight:800' : i < tankLevel(s) ? 'opacity:.6' : ''}>Level {i + 1}: {Math.round(l.share * 100)}% · {Math.round(a.air * l.share)} air · {i === 0 ? 'start' : `${l.modules} modules`}{i < tankLevel(s) ? ' ✓' : i === tankLevel(s) ? ' (now)' : ''}</li>
              ))}
            </ol>
              {(() => { const cost = nextTankCost(o, s); const can = cost !== null && count(player, o.modules.item) >= cost; return (
                <button type="button" class={`tank-upgrade${can ? ' can' : ''}`} disabled={!can} onClick={() => run('upgrade', 'Air tank upgraded.')}><b>{cost === null ? 'Full tank' : 'Upgrade air tank'}</b>{cost !== null && <span>{cost} {item(o.modules.item)}s</span>}</button>
              ); })()}
            </div>
          </div>
          {s.rest === 0 && <p class="choose-warn">Choose a depth to dive from.</p>}
          {s.rest === 0 && <ol class="order-slots voices dive-picks">
            {Array.from({ length: Math.min(s.deepest, cap) }, (_, i) => i + 1).map((d) => (
              <li>
                <button type="button" class="pipe-btn" onClick={() => run(`dive_${d}`, `Diving from depth ${d}: ${startAir(o, a, s)} air.`)}>
                  <b>Dive from depth {d}</b><span>{startAir(o, a, s)} air (full tank {a.air}), a miss costs {missCost(o, a, d)}, {o.legHunts} hunts a leg</span>
                </button>
              </li>
            ))}
          </ol>}
        </>
      )}
      {r && (
        <>
          <div class="readiness" role="img" aria-label={`Air ${r.air}`}><div class="fill" style={{ width: `${Math.min(100, (r.air / Math.max(1, a!.air)) * 100)}%` }} /></div>
          <p class="panel-line"><b>Depth {r.depth}</b> · air {r.air} · leg {r.legs + 1}, hunt {r.hunts} of {o.legHunts}{r.node ? ` · ${node(r.node)?.name}${r.charted ? ' (charted)' : ''}` : r.hunts > 0 ? ' · drifting' : ''}.</p>
          <p class="panel-line">Salvage in the bag (lost in part if the air runs out; {Math.round(a!.keep * 100)}% kept): {bag.length ? bag.map(([id, n]) => `${n} ${item(id)}`).join(', ') : 'nothing yet'}.</p>
          {r.hunts === 0 && !r.node && (
            <>
              <p class="choose-warn">Choose a leg for the next stretch (or surface).</p>
              <ol class="order-slots voices dive-picks">
                {r.offer.map((n, i) => (
                  <li>
                    <button type="button" class="pipe-btn" onClick={() => run(`node_${i}`, `${node(n.id)?.name}.`)}>
                      <b>{offerText(n)}</b><span>{n.id === 'current' ? `${node(n.id)?.text} Costs ${a!.currentCost} air.` : n.id === 'pocket' ? `${node(n.id)?.text} +${a!.pocketAir} air.` : n.id === 'grotto' ? `${node(n.id)?.text} Rares x${a!.grottoRare}.` : node(n.id)?.text}</span>
                    </button>
                  </li>
                ))}
              </ol>
              {a!.scout > 0 && r.ahead.length > 0 && <p class="panel-line small">Next leg you will see: {r.ahead.map(offerText).join(', ')}.</p>}
              <button class="primary-btn wide" onClick={() => run('surface', 'Surfaced with the salvage.')}>Surface and bank the salvage</button>
            </>
          )}
          {(r.hunts > 0 || r.node) && <p class="panel-line small">You can pick a node or surface between legs.</p>}
        </>
      )}
    </>
  );
}

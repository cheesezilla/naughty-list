import { useState } from 'preact/hooks';
import { api } from '../api.js';
import {
  benchKey, benchLevel, contractProgress, contractWait, count, currentContract, currentTrial, trialWait, donationPrice, donationRoom, focusWait, guildLevel, guildPerks, levelProgress, switchWait,
  trialProgress, tuneCost, type GuildNote,
} from '../../engine/index.js';
import type { Content, PowerType } from '../../content/schema.js';
import type { PlayerState } from '../../engine/index.js';
import { useGame } from '../game.js';
import { Art } from '../lib/art.js';
import { num } from '../lib/format.js';
import { TypeMedal, GoldCoin } from '../lib/medal.js';
import { go } from '../lib/route.js';
import { BackRow, FullScreen, MainScreen, Tabs } from '../ui.js';
import { ItemThumb } from './gear.js';

type GuildDef = NonNullable<Content['guilds']>['guilds'][number];

/** HQ's two tabs: recipes and the Guild Hall. */
export function WorkshopTabs({ value }: { value: 'recipes' | 'guilds' }) {
  const { player } = useGame();
  return (
    <Tabs label="HQ" value={value} onChange={(t) => go(t === 'guilds' ? 'guilds' : 'workshop', true)}
      tabs={[{ id: 'recipes', label: 'Recipes' }, { id: 'guilds', label: <>Guild Hall{player.guilds?.open ? '' : ' 🔒'}</> }]} />
  );
}

function XpBar({ xp, guild, bench }: { xp: number; guild?: string; bench?: boolean }) {
  const { content } = useGame();
  const lp = levelProgress(content, xp);
  const pct = lp.need ? Math.round((lp.into / lp.need) * 100) : 100;
  return (
    <div class="guild-xp" title={bench ? 'Bench XP' : `${guild ?? 'Guild'} XP`}>
      <b>Lv {lp.level}</b>
      <span class="favour-bar"><i style={{ width: `${pct}%` }} /></span>
      <small>{lp.need ? `${num(lp.into)}/${num(lp.need)} XP` : 'Max level'}</small>
    </div>
  );
}

function Waiting({ n, what }: { n: number; what: string }) {
  return <small class="muted">{what} in {n} hunt{n === 1 ? '' : 's'}</small>;
}

/** The Guild Hall: the five guilds, the worn badge and the Master Collection shelf. */
export function GuildHallScreen() {
  const { content, data, player } = useGame();
  const g = content.guilds;
  const wait = switchWait(content, player);
  return (
    <MainScreen tab="workshop">
      <div class="pad stack">
        <div>
          <h1 class="screen-title">HQ</h1>
          <p class="sub">Join a guild and wear its badge to level it up.</p>
        </div>
        <WorkshopTabs value="guilds" />
        {!g ? <p class="muted center-pad">There are no guilds yet.</p> : !player.guilds?.open ? (
          <div class="card guild-locked">
            <h2>The guilds are closed</h2>
            <p>The elves you free will return to their trade guilds. Catch <b>{data.imps.get(g.opensOn)?.name ?? g.opensOn}</b> and the guilds open their doors.</p>
          </div>
        ) : (
          <>
            <div class="card">
              <p><b>One badge at a time.</b> Every guild levels up from its contracts, but you only get the perks of the guild you wear. Earn guild exp for the badge you're wearing when hunting {wait > 0 ? <>Next switch in <b>{wait}</b> hunt{wait === 1 ? '' : 's'}.</> : 'You can switch now (then a 25-hunt cooldown).'}</p>
            </div>
            {g.guilds.map((def) => <GuildCard def={def} />)}
          </>
        )}
      </div>
    </MainScreen>
  );
}

function GuildCard({ def }: { def: GuildDef }) {
  const { content, player } = useGame();
  const s = player.guilds!;
  const active = s.active === def.id;
  const loc = player.location;
  const c = currentContract(content, player, def.id, loc);
  const xp = def.id === 'tinkers' ? Math.max(0, ...content.guilds!.benches.map((b) => s.xp[benchKey(b.type)] ?? 0)) : s.xp[def.id] ?? 0;
  const prog = c ? contractProgress(content, player, c) : null;
  return (
    <button class={`card guild-card ${active ? 'worn' : ''}`} onClick={() => go(`guild/${def.id}`)}>
      <div class="guild-head">
        <GuildBadge id={def.id} />
        <span><b>{def.name}</b><br /><small class="muted">{def.build} · {def.tagline}</small></span>
        {active && <span class="pill gold">Worn</span>}
      </div>
      <XpBar xp={xp} />
      {c && prog ? <small>Contract here: <b>{c.name}</b> {prog.have}/{prog.need} · +{c.xp} XP</small> : <small class="muted">{waitText(contractWait(content, player, def.id, loc), 'New contract')}</small>}
    </button>
  );
}

const GUILD_ICON: Record<string, string> = { provisioners: '🍪', lantern: '🏮', tinkers: '🔧', curio: '🔍', merrymakers: '🎶' };
export function GuildBadge({ id, size = 40 }: { id: string; size?: number }) {
  return <span class="guild-badge" style={{ width: `${size}px`, height: `${size}px`, fontSize: `${size * 0.55}px` }} aria-hidden="true">{GUILD_ICON[id] ?? '★'}</span>;
}

/** Master traps: owned ones shine, the rest show what unlocks them. */
function MasterShelf({ onPick }: { onPick: (type: string) => void }) {
  const { content, data, player } = useGame();
  const ms = content.guilds!.masters;
  return (
    <>
      <div class="section-head"><h2>Master collection</h2><span>{ms.filter((m) => count(player, m.id) > 0).length}/{ms.length}</span></div>
      <div class="master-shelf">
        {ms.map((m) => {
          const owned = count(player, m.id) > 0;
          const item = data.items.get(m.id)!;
          return (
            <button class={`master-tile ${owned ? 'owned' : ''}`} onClick={() => onPick(m.type)}>
              <span class="master-frame"><ItemThumb item={item} class="thumb" /></span>
              <b>{owned ? m.name : '???'}</b>
              <small class="muted">{owned ? 'Master trap' : `${content.guilds!.benches.find((b) => b.type === m.type)?.name} Lv ${m.level}`}</small>
            </button>
          );
        })}
      </div>
    </>
  );
}

/** One guild: the badge, perks, contracts, trials and donations. The Tinkers add their benches. */
export function GuildScreen({ id }: { id: string }) {
  const { content, player, act, setPlayer } = useGame();
  const g = content.guilds;
  const def = g?.guilds.find((x) => x.id === id);
  if (!g || !def) return <FullScreen><div class="pad"><BackRow to="guilds" title="Guild" /><p class="muted">No such guild.</p></div></FullScreen>;
  const s = player.guilds;
  const open = !!s?.open;
  const active = s?.active === id;
  const wait = switchWait(content, player);
  const level = guildLevel(content, player, id);
  const key = id === 'tinkers' ? null : id;
  const xp = id === 'tinkers' ? Math.max(0, ...g.benches.map((b) => s?.xp[benchKey(b.type)] ?? 0)) : s?.xp[id] ?? 0;
  const areas = [...new Set(g.contracts.filter((c) => c.guild === id).map((c) => c.location))];
  const trials = g.trials.filter((t) => t.guild === id);
  const [benchTab, setBenchTab] = useState<string | null>(null);
  const cur = currentTrial(content, player, id);
  const curProg = cur ? trialProgress(content, player, cur) : null;
  const welcome = open && !s?.visited?.includes(id);
  return (
    <FullScreen>
      <div class="pad stack">
        {welcome && <GuildWelcomePopup def={def} onClose={() => api<{ player: PlayerState }>('POST', '/api/guild-visited', { guild: id }).then((r) => setPlayer(r.player)).catch(() => {})} />}
        <BackRow to="guilds" title={def.name} sub={`${def.build} · ${def.tagline}`} />
        <div class="card stack">
          <div class="guild-head"><GuildBadge id={id} size={52} /><p>{def.blurb}</p></div>
          <p class="small muted">{def.story}</p>
          {open && <XpBar xp={xp} />}
          {!open ? <p class="muted">Opens when you catch the first boss.</p> : active ? (
            <p><span class="pill gold">Badge worn</span> Its perks are active now.</p>
          ) : (
            <>
              <button class="primary-btn wide" disabled={wait > 0} onClick={() => act('/api/guild', { action: 'switch', guild: id }, `Now wearing the ${def.short} badge.`)}>
                {wait > 0 ? `Switch badge in ${wait} hunt${wait === 1 ? '' : 's'}` : `Wear the ${def.short} badge`}
              </button>
              {wait === 0 && s?.active && <small class="muted">After a switch you wait 25 hunts before the next one. Levels are always kept.</small>}
            </>
          )}
        </div>

        {open && key && <Donate keyName={key} label={def.short} />}

        <div class="section-head"><h2>Perks</h2><span>{def.perLevel}</span></div>
        <div class="card stack">
          {id === 'tinkers' ? g.mastery.map((m) => (
            <div class={`perk ${benchesAtLeast(content, player, m.level) ? 'on' : ''}`}><b>{m.level === 0 ? 'Every level' : `Bench level ${m.level}`}</b> {m.text}</div>
          )) : def.perks.map((p) => (
            <div class={`perk ${level >= p.level && !p.locked ? 'on' : ''}`}>
              <b>Level {p.level}: {p.name}</b> {p.text}{p.locked && <small class="muted"> · {p.locked}</small>}
            </div>
          ))}
        </div>

        {id === 'tinkers' && open && <Benches tab={benchTab} setTab={setBenchTab} />}

        {open && (
          <>
            <div class="section-head"><h2>Contracts</h2><span>small XP, a new random one after {g.contractCooldown} hunts</span></div>
            {areas.map((loc) => <ContractList guild={id} location={loc} />)}
            <div class="section-head"><h2>Trials</h2><span>big XP, a new random one after {g.trialCooldown} hunts</span></div>
            <div class="card stack">
              {cur ? (
                <div class="trial open">
                  <b>{cur.name}</b> <small class="muted">+{cur.xp} XP{s!.trials.includes(cur.id) ? '' : ` · title: ${cur.title}`}</small>
                  <div><small>{trialText(content, cur)} ({num(curProg!.have)}/{num(curProg!.need)})</small></div>
                </div>
              ) : <small class="muted">{waitText(trialWait(content, player, id), 'New trial')}</small>}
              <b>Passed</b>
              {trials.filter((t) => s!.trials.includes(t.id)).map((t) => (
                <div class="trial done"><b>✓ {t.name}</b> <small class="muted">title: {t.title}</small></div>
              ))}
              {!trials.some((t) => s!.trials.includes(t.id)) && <small class="muted">No titles yet.</small>}
            </div>
          </>
        )}
      </div>
    </FullScreen>
  );
}

const benchesAtLeast = (content: Content, p: Parameters<typeof benchLevel>[1], n: number) => content.guilds!.benches.some((b) => benchLevel(content, p, b.type) >= Math.max(1, n));

export function trialText(content: Content, t: NonNullable<Content['guilds']>['trials'][number]): string {
  if (t.text) return t.text;
  const r = t.rule;
  const imp = (id: string) => content.locations.flatMap((l) => l.imps).find((i) => i.id === id)?.name ?? id;
  switch (r.type) {
    case 'hold_gold': return `Hold ${num(r.n)} gold at once`;
    case 'portraits': return 'Catch every elf and complete the Naughty List';
    case 'craft_all_traps': return 'Craft every trap that can be crafted';
    case 'trust_areas': return `Reach Santa's trust level ${r.level} in ${r.n} areas`;
    case 'catch_with': return `Catch ${imp(r.imp)} ${r.n} times with ${r.trapType} traps`;
    case 'stat': return r.stat === 'goldEarned' ? `Earn ${num(r.n)} gold from catches` : r.stat === 'bossesCaught' ? `Catch ${r.n} mini bosses and bosses` : `${r.stat} ${num(r.n)}`;
    default: return t.name;
  }
}

export function contractText(content: Content, c: NonNullable<Content['guilds']>['contracts'][number]): string {
  const r = c.rule;
  const imp = (id: string) => content.locations.flatMap((l) => l.imps).find((i) => i.id === id)?.name ?? id;
  const item = (id: string) => content.items.materials.find((m) => m.id === id)?.name ?? id;
  switch (r.type) {
    case 'catch': {
      const what = r.imp ? imp(r.imp) : r.tier ? `${r.tier.replace('miniboss', 'mini boss')} elves` : 'elves';
      return `Catch ${r.n === 1 && r.imp ? '' : `${r.n} `}${what}${r.trapType ? ` with a ${r.trapType} trap` : ''}${r.push ? ' on push bait' : ''}${r.noCharm ? ', no charm' : ''}${r.boon ? ' with a boon active' : ''}`;
    }
    case 'gold': return `Earn ${num(r.n)} gold from catches here`;
    case 'loot': return `Collect ${r.n} ${item(r.item)}`;
    case 'trust_up': return "Raise Santa's trust here by one level";
    case 'boons': return `Hold ${r.n} boons at once`;
    default: return c.name;
  }
}

const waitText = (hunts: number, what: string) => (hunts > 0 ? `${what} in ${num(hunts)} hunt${hunts === 1 ? '' : 's'}.` : 'No contracts posted in this area.');

function ContractList({ guild, location }: { guild: string; location: string }) {
  const { content, data, player } = useGame();
  const s = player.guilds!;
  const cur = currentContract(content, player, guild, location);
  const pr = cur ? contractProgress(content, player, cur) : null;
  const finished = s.slots?.[`${guild}:${location}`]?.n ?? 0;
  return (
    <div class="card stack">
      <b>{data.locations.get(location)?.name}</b>
      {cur && pr ? (
        <div class="contract open">
          <div><b>{cur.name}</b> <small class="muted">+{cur.xp} XP{cur.bench ? ` · ${content.guilds!.benches.find((b) => b.type === cur.bench)?.name}` : ''}</small></div>
          <small>{contractText(content, cur)} ({num(pr.have)}/{num(pr.need)})</small>
        </div>
      ) : <small class="muted">{waitText(contractWait(content, player, guild, location), 'New contract')}</small>}
      {finished > 0 && <small class="muted">{finished} finished here</small>}
    </div>
  );
}

function Donate({ keyName, label }: { keyName: string; label: string }) {
  const { content, player, act } = useGame();
  const g = content.guilds!;
  const room = donationRoom(content, player, keyName);
  const cost = g.donate.chunk * donationPrice(content, player);
  return (
    <div class="card stack">
      <b>Donate to the {label}</b>
      <small class="muted">{g.donate.chunk} XP for {num(cost)} gold. At most half of a guild's XP can be bought.</small>
      <button class="outline-btn" disabled={room < g.donate.chunk || player.gold < cost} onClick={() => act('/api/guild', { action: 'donate', key: keyName }, `Donated ${num(cost)} gold.`)}>
        <GoldCoin size={20} /> Donate {num(cost)} gold{room < g.donate.chunk ? ' (earn some XP first)' : ''}
      </button>
    </div>
  );
}

/** The Tinkers' five benches: focus, mastery, tuning and master forging. */
function Benches({ tab, setTab }: { tab: string | null; setTab: (t: string) => void }) {
  const { content, data, player, act } = useGame();
  const g = content.guilds!;
  const s = player.guilds!;
  const wait = focusWait(content, player);
  const [forged, setForged] = useState<string | null>(null);
  const shown = g.benches.find((b) => b.type === tab) ?? g.benches.find((b) => b.type === s.focus) ?? g.benches[0]!;
  return (
    <>
      <MasterShelf onPick={setTab} />
      <div class="section-head"><h2>Benches</h2><span>pick one to focus</span></div>
      <Tabs label="Benches" value={shown.type} onChange={setTab}
        tabs={g.benches.map((b) => ({ id: b.type, label: <><TypeMedal type={b.type as PowerType} size={18} /> {b.name.replace(' Bench', '')}{s.focus === b.type ? ' ★' : ''}</> }))} />
      {[shown].map((b) => {
        const xp = s.xp[benchKey(b.type)] ?? 0;
        const L = benchLevel(content, player, b.type);
        const focused = s.focus === b.type;
        const traps = content.items.traps.filter((t) => t.type === b.type && !t.sealed);
        const masters = g.masters.filter((m) => m.type === b.type);
        const trapsOwned = traps.filter((t) => count(player, t.id) > 0);
        return (
          <div class={`card stack bench ${focused ? 'worn' : ''}`}>
            <div class="guild-head"><TypeMedal type={b.type as PowerType} size={38} /><span><b>{b.name}</b>{focused && <> <span class="pill gold">Focus</span></>}</span></div>
            {b.locked ? <p class="muted">{b.locked}</p> : (
              <>
                <XpBar xp={xp} bench />
                <small><b>{b.sig}</b> (level 10, on master traps): {b.sigText}</small>
                {!focused && s.active === 'tinkers' && (
                  <button class="outline-btn" disabled={wait > 0} onClick={() => act('/api/guild', { action: 'focus', focus: b.type }, `Focus: ${b.name}.`)}>
                    {wait > 0 ? `Change focus in ${wait} hunt${wait === 1 ? '' : 's'}` : 'Focus this bench'}
                  </button>
                )}
                {!focused && s.active !== 'tinkers' && <small class="muted">Wear the Tinkers' badge to focus a bench. Contracts and trials still level it.</small>}
                {masters.map((m) => {
                  const owned = count(player, m.id) > 0;
                  const baseOwned = count(player, m.of) > 0;
                  const lacking = Object.entries(m.parts).filter(([id, n]) => count(player, id) < n);
                  const reason = owned ? 'Owned' : L < m.level ? `Bench level ${m.level}` : !baseOwned ? `Needs ${data.items.get(m.of)?.name}` : lacking.length ? 'Missing parts' : player.gold < m.gold ? `Needs ${num(m.gold)} gold` : null;
                  return (
                    <div class={`forge ${owned ? 'owned' : ''}`}>
                      <ItemThumb item={data.items.get(m.id)!} class="thumb small" />
                      <div>
                        <b>{owned || L >= m.level ? m.name : '???'}</b> <small class="muted">from {data.items.get(m.of)?.name} · +35% power, +2 luck · bench Lv {m.level}</small><br />
                        <small>{num(m.gold)} gold + {Object.entries(m.parts).map(([id, n]) => `${n} ${data.items.get(id)?.name}`).join(', ')}</small>
                      </div>
                      {!owned && <button class="small-btn" disabled={!!reason} onClick={async () => { if (await act('/api/guild', { action: 'forge', master: m.id })) setForged(m.id); }}>{reason ?? 'Forge'}</button>}
                    </div>
                  );
                })}
                {L >= 3 && trapsOwned.map((t) => {
                  const cost = tuneCost(content, t.id);
                  const tuned = s.tuned.includes(t.id);
                  if (!cost) return null;
                  const part = Object.entries(cost.parts)[0];
                  const reason = tuned ? 'Tuned' : player.gold < cost.gold ? `Needs ${num(cost.gold)} gold` : part && count(player, part[0]) < part[1] ? 'Missing part' : null;
                  return (
                    <div class="forge">
                      <ItemThumb item={data.items.get(t.id)!} class="thumb small" />
                      <div><b>Tune {t.name}</b> <small class="muted">+8% power for good · {num(cost.gold)} gold{part ? ` + ${part[1]} ${data.items.get(part[0])?.name}` : ''}</small></div>
                      <button class="small-btn" disabled={!!reason} onClick={() => act('/api/guild', { action: 'tune', trap: t.id }, `${t.name} tuned.`)}>{reason ?? 'Tune'}</button>
                    </div>
                  );
                })}
              </>
            )}
          </div>
        );
      })}
      {forged && <MasterForgedPopup id={forged} onClose={() => setForged(null)} />}
    </>
  );
}

/** The moment a master trap is forged. */
export function MasterForgedPopup({ id, onClose }: { id: string; onClose: () => void }) {
  const { data, content } = useGame();
  const item = data.items.get(id);
  const m = content.guilds?.masters.find((x) => x.id === id);
  if (!item || !m) return null;
  return (
    <div class="popup-backdrop" onClick={onClose}>
      <div class="popup master-popup" role="dialog" aria-modal="true" aria-label="Master trap forged" onClick={(e) => e.stopPropagation()}>
        <div class="master-glow"><span class="master-frame big"><ItemThumb item={item} class="thumb xl" /></span></div>
        <h2>Master forged!</h2>
        <p><b>{item.name}</b> rises from the bench, forged from the {data.items.get(m.of)?.name}.</p>
        <p class="muted">{item.kind === 'trap' ? `Power ${num(item.power)}, luck ${item.luck}. A permanent trap that works under any badge.` : ''}</p>
        <button class="hunt-btn wide" onClick={onClose}>Hang it on the shelf</button>
      </div>
    </div>
  );
}

/** Shown once, when the first boss falls and the guilds open. */
/** Shown the first time a player enters a guild: its story and why to wear its badge. */
export function GuildWelcomePopup({ def, onClose }: { def: GuildDef; onClose: () => void }) {
  return (
    <div class="popup-backdrop" onClick={onClose}>
      <div class="popup guilds-popup" role="dialog" aria-modal="true" aria-label={`Welcome to ${def.name}`} onClick={(e) => e.stopPropagation()}>
        <GuildBadge id={def.id} size={64} />
        <h2>{def.name}</h2>
        <p><i>{def.tagline}</i></p>
        <p>{def.story}</p>
        <p><b>Why wear the badge?</b> {def.why}</p>
        <button class="hunt-btn wide" onClick={onClose}>Enter the guild</button>
      </div>
    </div>
  );
}

export function GuildsOpenPopup({ onClose }: { onClose: () => void }) {
  const { content } = useGame();
  return (
    <div class="popup-backdrop" onClick={onClose}>
      <div class="popup guilds-popup" role="dialog" aria-modal="true" aria-label="The Elf Guilds are open" onClick={(e) => e.stopPropagation()}>
        <div class="guild-badges">{content.guilds?.guilds.map((d) => <GuildBadge id={d.id} size={44} />)}</div>
        <h2>The Elf Guilds are open!</h2>
        <p>The elves you freed have gone home to their trade guilds, and each one will take you in. Wear one badge at a time. Every guild posts contracts in the area you are in, and all of them level up as you finish them.</p>
        <button class="hunt-btn wide" onClick={() => { onClose(); go('guilds'); }}>Visit the Guild Hall</button>
        <button class="text-btn underline" onClick={onClose}>Later</button>
      </div>
    </div>
  );
}

/** Hunt screen: the badge chip and this area's open contracts. */
export function GuildCard_Hunt() {
  const { content, data, player } = useGame();
  const g = content.guilds;
  if (!g || !player.guilds?.open) return null;
  const s = player.guilds;
  const loc = player.location;
  const rows = g.guilds.map((d) => ({ d, c: currentContract(content, player, d.id, loc) })).filter((r) => r.c);
  const act = s.active ? g.guilds.find((d) => d.id === s.active) : undefined;
  const perks = guildPerks(content, player);
  return (
    <div class="card guild-hunt">
      <div class="section-head">
        <h2>Guilds</h2>
        <button class="chip-btn" onClick={() => go(act ? `guild/${act.id}` : 'guilds')}>
          {act ? <><GuildBadge id={act.id} size={22} /> {act.short} Lv {perks.id === 'tinkers' ? perks.benchLevel : guildLevel(content, player, act.id)}{perks.bench ? ` · ${perks.bench}` : ''}</> : 'Choose a badge'}
        </button>
      </div>
      {rows.length === 0 && <small class="muted">No contracts posted in the {data.locations.get(loc)?.name}.</small>}
      {rows.map(({ d, c }) => {
        const pr = contractProgress(content, player, c!);
        return (
          <button class="contract-row" onClick={() => go(`guild/${d.id}`)}>
            <GuildBadge id={d.id} size={24} />
            <span><b>{c!.name}</b><br /><small class="muted">{contractText(content, c!)}</small></span>
            <span class="contract-prog"><span class="favour-bar"><i style={{ width: `${Math.round((pr.have / pr.need) * 100)}%` }} /></span><small>{num(pr.have)}/{num(pr.need)}</small></span>
          </button>
        );
      })}
    </div>
  );
}

/** Log lines for what the guilds did on a hunt. */
export function GuildNotes({ notes }: { notes?: GuildNote[] }) {
  if (!notes?.length) return null;
  return <>{notes.map((n) => <div class={`event-note guild ${n.type}`}><b>{n.type === 'level' ? 'Level up!' : n.type === 'open' ? 'Guilds' : n.type === 'contract' || n.type === 'trial' ? 'Guild' : 'Provisioners'}</b> {n.text}{n.xp ? ` (+${n.xp} XP)` : ''}</div>)}</>;
}

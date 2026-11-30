import { describe, expect, it } from 'vitest';
import {
  adminGuildLevel, benchKey, cheerAction, contractWait, count, currentContract, currentTrial, trialProgress, trialWait, donationRoom, fightMods, forgeMaster, gameData, guildAfterHunt, guildDonate, guildFocus, guildPerks,
  guildsOf, guildSwitch, guildTune, hunt, levelFor, newPlayer, rollPillage, seededRng, travel, trustAfterCatch, trustPerks, type PlayerState,
} from '../src/engine/index.js';
import { content, scripted } from './helpers.js';

const g = content.guilds!;
const data = gameData(content);
const imp = (id: string) => data.imps.get(id)!;
const xpFor = (level: number) => g.xpTable.slice(0, level).reduce((a, b) => a + b, 0);

/** A player in the Wrapping Room with the guilds open. */
function opened(): PlayerState {
  const p = newPlayer(content);
  p.location = 'wrapping_room';
  p.unlocked = ['cookie_pantry', 'wrapping_room'];
  p.catches = { madame_shredwell: 1 };
  guildsOf(p).open = true;
  return p;
}
function wear(p: PlayerState, id: string, level: number, focus?: 'frost' | 'clockwork' | 'starlight' | 'carol') {
  const s = guildsOf(p);
  s.active = id;
  if (id === 'tinkers') { s.focus = focus ?? 'frost'; s.xp[benchKey(s.focus)] = xpFor(level); } else s.xp[id] = xpFor(level);
}
const ctx = (over: Partial<Parameters<typeof guildAfterHunt>[2]> = {}) => ({
  imp: imp('ribbon_tangler'), caught: true, first: false, pushing: false, charmUsed: false, gold: 10, loot: [], boon: false, allured: false, trapType: 'starlight', ...over,
});

describe('Elf Guilds', () => {
  it('content: every trap has a master variant, five guilds, three contracts per guild per area', () => {
    expect(g.guilds).toHaveLength(5);
    expect(g.masters.length).toBe(content.items.traps.filter((t) => !t.sealed).length);
    for (const m of g.masters) {
      const base = data.items.get(m.of)!;
      expect(data.items.get(m.id)).toMatchObject({ kind: 'trap', masterOf: m.of });
      expect(m.power / (base as { power: number }).power).toBeCloseTo(1.35, 1);
    }
  });

  it('opens at the first Shredwell catch and only once', () => {
    const p = newPlayer(content);
    p.location = 'wrapping_room';
    expect(guildAfterHunt(content, p, ctx())).toEqual([]);
    expect(p.guilds?.open).toBeFalsy();
    p.catches.madame_shredwell = 1;
    expect(guildAfterHunt(content, p, ctx()).map((n) => n.type)).toContain('open');
    expect(guildAfterHunt(content, p, ctx()).map((n) => n.type)).not.toContain('open');
  });

  it('level table: 12,500 XP is level 10', () => {
    expect(levelFor(content, 99)).toBe(0);
    expect(levelFor(content, 100)).toBe(1);
    expect(levelFor(content, 12499)).toBe(9);
    expect(levelFor(content, 12500)).toBe(10);
  });

  /** Finishes the lantern contract that is posted in the Wrapping Room. */
  const finishLantern = (p: PlayerState) => {
    const c = currentContract(content, p, 'lantern', 'wrapping_room')!;
    const r = c.rule as { n: number; imp?: string; tier?: string };
    const target = r.imp ? imp(r.imp) : [...data.imps.values()].find((i) => i.tier === r.tier && content.locations.find((l) => l.id === 'wrapping_room')!.imps.some((m) => m.id === i.id))!;
    let notes: ReturnType<typeof guildAfterHunt> = [];
    for (let i = 0; i < r.n; i++) { p.stats.hunts += 1; notes = notes.concat(guildAfterHunt(content, p, ctx({ imp: target }))); }
    return { c, notes };
  };

  it('contracts pay a little XP to their own guild even when it is not worn, one posted at a time', () => {
    const p = opened();
    wear(p, 'curio', 0);
    const { c, notes } = finishLantern(p);
    expect(notes.some((n) => n.type === 'contract' && n.guild === 'lantern')).toBe(true);
    expect(p.guilds!.xp.lantern).toBeGreaterThanOrEqual(c.xp);
    expect(c.xp).toBeLessThanOrEqual(11);
    expect(p.guilds!.contracts[c.id]).toBeUndefined();
  });

  it('a finished contract waits out the cooldown, then a different random one is posted', () => {
    const p = opened();
    wear(p, 'curio', 0);
    const { c } = finishLantern(p);
    expect(currentContract(content, p, 'lantern', 'wrapping_room')).toBeUndefined();
    expect(contractWait(content, p, 'lantern', 'wrapping_room')).toBe(g.contractCooldown);
    p.stats.hunts += g.contractCooldown - 1;
    expect(currentContract(content, p, 'lantern', 'wrapping_room')).toBeUndefined();
    p.stats.hunts += 1;
    const next = currentContract(content, p, 'lantern', 'wrapping_room')!;
    expect(next.id).not.toBe(c.id);
    expect(currentContract(content, p, 'lantern', 'wrapping_room')!.id).toBe(next.id);
  });

  it('a trial pays big XP once, waits a long cooldown, then posts a random trial; repeats count from when they were posted', () => {
    const p = opened();
    wear(p, 'merrymakers', 0);
    const s = guildsOf(p);
    p.stats.hunts = 1000;
    s.trials = ['tr_mm1'];
    s.tslots = { merrymakers: { n: 0, last: 'x', at: 0 } };
    const t = currentTrial(content, p, 'merrymakers')!;
    expect(t.xp).toBeGreaterThanOrEqual(420);
    expect(t.id).not.toBe('tr_mm1'); // a passed milestone does not come back
    // Repeatable trial that was passed before: counts from the totals when it is posted.
    s.trials.push(t.id);
    p.stats.hunts = 2000;
    p.tally = { boonsPicked: 100, grands: 100 };
    s.tslots = { merrymakers: { n: 4, last: 'x', at: 0 } };
    const posted = currentTrial(content, p, 'merrymakers')!;
    if (s.trials.includes(posted.id) && posted.rule.type === 'stat') {
      guildAfterHunt(content, p, ctx());
      expect(trialProgress(content, p, posted).have).toBe(0);
    }
    s.xp.merrymakers = 0;
  });

  it('after a trial the guild waits the trial cooldown', () => {
    const p = opened();
    const s = guildsOf(p);
    p.stats.hunts = 50;
    s.tslots = { provisioners: { n: 1, last: 'tr_pv1', at: 50 } };
    expect(trialWait(content, p, 'provisioners')).toBe(g.trialCooldown);
    expect(currentTrial(content, p, 'provisioners')).toBeUndefined();
    p.stats.hunts = 50 + g.trialCooldown;
    expect(currentTrial(content, p, 'provisioners')).toBeDefined();
  });

  it('admin guild level sets the exact level, up or down', () => {
    const p = newPlayer(content);
    const up = adminGuildLevel(content, p, 'curio', 7);
    expect(up.ok).toBe(true);
    if (up.ok) {
      expect(levelFor(content, up.player.guilds!.xp.curio!)).toBe(7);
      expect(up.player.guilds!.open).toBe(true);
      const down = adminGuildLevel(content, up.player, 'curio', 0);
      expect(down.ok && down.player.guilds!.xp.curio).toBe(0);
    }
    expect(adminGuildLevel(content, p, 'curio', 11).ok).toBe(false);
    expect(adminGuildLevel(content, p, 'tinkers', 3).ok).toBe(false);
    const bench = adminGuildLevel(content, p, 'tinkers:frost', 10);
    expect(bench.ok && levelFor(content, bench.player.guilds!.xp['tinkers:frost']!)).toBe(10);
  });

  it('the worn guild earns 0.7 XP a catch and 17.5 (x2 when it fits) for a repeat boss catch', () => {
    const p = opened();
    wear(p, 'provisioners', 0);
    guildAfterHunt(content, p, ctx());
    expect(p.guilds!.xp.provisioners).toBeCloseTo(0.7);
    guildAfterHunt(content, p, ctx({ imp: imp('spoolwick') }));
    expect(p.guilds!.xp.provisioners).toBeCloseTo(0.7 + 0.7 + 17.5);
    guildAfterHunt(content, p, ctx({ imp: imp('spoolwick'), pushing: true }));
    expect(p.guilds!.xp.provisioners).toBeCloseTo(18.9 + 0.7 + 35);
  });

  it('Tinkers earn bench XP only for catches with the focus type', () => {
    const p = opened();
    wear(p, 'tinkers', 0, 'frost');
    guildAfterHunt(content, p, ctx({ trapType: 'starlight' }));
    expect(p.guilds!.xp[benchKey('frost')]).toBe(0);
    guildAfterHunt(content, p, ctx({ trapType: 'frost' }));
    expect(p.guilds!.xp[benchKey('frost')]).toBeCloseTo(0.7);
  });

  it('switching is free with a 25-hunt cooldown; levels are kept', () => {
    const p = opened();
    const a = guildSwitch(content, p, 'provisioners');
    expect(a.ok).toBe(true);
    const q = (a as { player: PlayerState }).player;
    q.stats.hunts = 10;
    const early = guildSwitch(content, q, 'curio');
    expect(early.ok).toBe(false);
    q.stats.hunts = 25;
    const later = guildSwitch(content, q, 'curio');
    expect(later.ok).toBe(true);
    expect(guildSwitch(content, opened(), 'tinkers').ok).toBe(true);
    expect(guildFocus(content, opened(), 'tide').ok).toBe(false);
  });

  it('donations buy at most half of a guild XP', () => {
    const p = opened();
    p.gold = 1e9;
    expect(guildDonate(content, p, 'curio').ok).toBe(false);
    guildsOf(p).xp.curio = 100;
    expect(donationRoom(content, p, 'curio')).toBe(100);
    const r = guildDonate(content, p, 'curio');
    expect(r.ok).toBe(true);
    const q = (r as { player: PlayerState }).player;
    expect(q.guilds!.xp.curio).toBe(100 + g.donate.chunk);
    expect(q.guilds!.donated.curio).toBe(g.donate.chunk);
    expect(donationRoom(content, q, 'curio')).toBeLessThanOrEqual(donationRoom(content, p, 'curio'));
  });

  it('Provisioners keep push bait with a chance and cut pillage, never giving gold', () => {
    const p = opened();
    wear(p, 'provisioners', 10);
    const perks = guildPerks(content, p);
    expect(perks.keepPush).toBeCloseTo(0.25);
    expect(perks.pillageChance).toBe(0.8);
    expect(perks.pillageTake).toBe(0.7);
    p.gold = 100000;
    const plain = rollPillage(content, p, imp('madame_shredwell'), 'stale_cookie', scripted(0, 0, 0, 0, 0.99));
    const cut = rollPillage(content, p, imp('madame_shredwell'), 'stale_cookie', scripted(0, 0, 0, 0, 0.99), { chance: 0.8, take: 0.7 });
    expect(plain && cut && cut.gold).toBeLessThanOrEqual(plain!.gold);
    expect(rollPillage(content, p, imp('madame_shredwell'), 'stale_cookie', scripted(0), { chance: 0, take: 1 })).toBeUndefined();
    expect(rollPillage(content, p, imp('madame_shredwell'), 'stale_cookie', scripted(0), { chance: 1, take: 1 })).toBeDefined();
  });

  it('a kept push bait is refunded on about a quarter of escapes at level 10', () => {
    const push = content.items.baits.find((b) => b.role === 'push' && content.locations.find((l) => l.id === 'wrapping_room')!.baits?.includes(b.id));
    expect(push).toBeDefined();
    const rng = seededRng(7);
    let escapes = 0, kept = 0;
    for (let i = 0; i < 600; i++) {
      const p = opened();
      wear(p, 'provisioners', 10);
      p.setup.bait = push!.id;
      p.inventory[push!.id] = 5;
      const r = hunt(content, p, rng, 0);
      if (!r.ok || r.entry.outcome !== 'escape') continue;
      escapes += 1;
      if (r.entry.baitUsed === 0) { kept += 1; expect(r.entry.baitCost).toBe(0); }
    }
    expect(escapes).toBeGreaterThan(100);
    expect(kept / escapes).toBeGreaterThan(0.15);
    expect(kept / escapes).toBeLessThan(0.4);
  });

  it('forging a master uses up the trap, needs the bench level, and swaps it on the setup', () => {
    const p = opened();
    const m = g.masters.find((x) => x.of === 'starlit_stocking')!;
    p.gold = 100000;
    for (const [id, n] of Object.entries(m.parts)) p.inventory[id] = n;
    expect(forgeMaster(content, p, m.id).ok).toBe(false);
    guildsOf(p).xp[benchKey(m.type)] = xpFor(m.level);
    const r = forgeMaster(content, p, m.id);
    expect(r.ok).toBe(true);
    const q = (r as { player: PlayerState }).player;
    expect(count(q, m.id)).toBe(1);
    expect(count(q, m.of)).toBe(0);
    expect(q.setup.trap).toBe(m.id);
    expect(q.gold).toBe(100000 - m.gold);
    expect(forgeMaster(content, q, m.id).ok).toBe(false);
  });

  it('Tinkers bench: +1.5% power a level, mini boss and boss edges, eased resistance, tuning', () => {
    const p = opened();
    p.setup.trap = 'icicle_jar';
    p.inventory.icicle_jar = 1;
    wear(p, 'tinkers', 10, 'frost');
    expect(fightMods(content, p, imp('ribbon_tangler')).power).toBeCloseTo(1.15);
    expect(fightMods(content, p, imp('spoolwick')).power).toBeCloseTo(1.15 * 1.1);
    expect(fightMods(content, p, imp('cinderhoof')).power).toBeCloseTo(1.15 * 1.05);
    const other = { ...p, setup: { ...p.setup, trap: 'starlit_stocking' } };
    expect(fightMods(content, other, imp('ribbon_tangler')).power).toBe(1);
    wear(p, 'curio', 0);
    expect(fightMods(content, p, imp('ribbon_tangler')).power).toBe(1);
    // Tuning works under any badge once the bench is level 3.
    p.gold = 100000;
    guildsOf(p).xp[benchKey('frost')] = xpFor(3);
    p.inventory.enchanted_wrapping = 5;
    const t = guildTune(content, p, 'icicle_jar');
    expect(t.ok).toBe(true);
    expect(fightMods(content, (t as { player: PlayerState }).player, imp('ribbon_tangler')).power).toBeCloseTo(1.08);
  });

  it('bench level 10 signatures need a master variant on the setup', () => {
    const p = opened();
    wear(p, 'tinkers', 10, 'clockwork');
    p.setup.trap = 'jack_in_the_box';
    p.inventory.jack_in_the_box = 1;
    p.stats.hunts = 5;
    expect(fightMods(content, p, imp('ribbon_tangler')).power).toBeCloseTo(1.15);
    p.setup.trap = 'grand_jack_automaton';
    p.inventory.grand_jack_automaton = 1;
    expect(fightMods(content, p, imp('ribbon_tangler')).power).toBeCloseTo(2.3);
    p.stats.hunts = 6;
    expect(fightMods(content, p, imp('ribbon_tangler')).power).toBeCloseTo(1.15);
  });

  it('Lantern Watch: more Allure, unseen elves met more often, Watchfire pity', () => {
    const p = opened();
    wear(p, 'lantern', 10);
    const perks = guildPerks(content, p);
    expect(perks.allure).toBeCloseTo(1.15);
    expect(perks.unseen).toBe(1.25);
    expect(perks.watchfire).toBe(true);
  });

  it('Curio Society: loot chance and extras by level', () => {
    const p = opened();
    wear(p, 'curio', 10);
    const perks = guildPerks(content, p);
    expect(perks).toMatchObject({ shard: true, secondPart: true, appraiser: true });
    expect(perks.loot).toBeCloseTo(1.3);
  });
});

describe('Merrymakers and Santa\'s trust', () => {
  const area = 'wrapping_room';
  const at = (level: number) => content.constants.trust.levels[level - 1]!.at;
  const merry = (level: number, trust: number) => { const p = opened(); wear(p, 'merrymakers', level); p.trust = { [area]: trust }; return p; };

  it('amplifies earned perks only in the area where they were earned', () => {
    const p = merry(10, at(5));
    const perks = trustPerks(content, p, area);
    expect(perks.startPips).toBe(2);
    expect(perks.escapeChance).toBeCloseTo(0.75);
    expect(perks.steady).toBe(content.constants.trust.levels[4]!.steady + 5);
    expect(perks.longer).toBeCloseTo(0.4);
    expect(perks).toMatchObject({ wide: true, encore: true, bigUncommon: true });
    // Never carries trust across areas: another area with no trust gets nothing.
    expect(trustPerks(content, p, 'toy_workshop')).toMatchObject({ startPips: 0, escapeChance: 0, steady: 0, longer: 0, wide: false, encore: false });
    // Nothing without the badge.
    const q = merry(10, at(5));
    guildsOf(q).active = 'curio';
    expect(trustPerks(content, q, area)).toMatchObject({ startPips: 1, escapeChance: 0.5, wide: false });
  });

  it('earns trust faster: +4% a level, and the first points of an area count double', () => {
    const p = merry(10, 0);
    trustAfterCatch(content, p, imp('ribbon_tangler'), seededRng(1));
    expect(p.trust![area]).toBeCloseTo(2.8);
    const q = merry(2, 500);
    trustAfterCatch(content, q, imp('ribbon_tangler'), seededRng(1));
    expect(q.trust![area]).toBeCloseTo(501.08);
  });

  it('Carol of Thanks pays trust on the next catch, so levels and gifts are never skipped', () => {
    const p = merry(5, at(1) - 5);
    p.cheer = { pips: 10, held: false, carry: 0, active: [], sinceRare: 0, sinceLegendary: 0 };
    const d = cheerAction(content, p, 'draw', seededRng(3));
    expect(d.ok).toBe(true);
    const drawn = (d as { player: PlayerState }).player;
    const pick = cheerAction(content, drawn, 'pick', seededRng(3), drawn.cheer!.draw!.cards[0]);
    const q = (pick as { player: PlayerState }).player;
    expect(q.guilds!.bonusTrust![area]).toBe(9);
    const notes = trustAfterCatch(content, q, imp('ribbon_tangler'), seededRng(1));
    expect(notes.some((n) => n.type === 'trust')).toBe(true);
    expect(q.guilds!.bonusTrust![area]).toBeUndefined();
  });

  it('Boss Duel stays about gear: Merrymakers perks add no power', () => {
    const p = merry(10, at(5));
    expect(fightMods(content, p, imp('madame_shredwell')).power).toBe(1);
  });

  it('travelling does not move trust between areas', () => {
    const p = merry(10, at(3));
    const r = travel(content, p, 'cookie_pantry');
    expect(r.ok).toBe(true);
    expect((r as { player: PlayerState }).player.trust!.cookie_pantry).toBeUndefined();
  });
});

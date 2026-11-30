import { describe, expect, it } from 'vitest';
import { cheerAction, cheerAfterHunt, cheerOf, modsOf, newPlayer, seededRng, tickBoons, travel, trustAfterCatch, trustLevel, trustPerks, type PlayerState } from '../src/engine/index.js';
import { content } from './helpers.js';

const pantry = content.locations.find((l) => l.id === 'cookie_pantry')!;
const common = pantry.imps.find((i) => i.tier === 'common')!;
const boss = content.locations.flatMap((l) => l.imps).find((i) => i.tier === 'boss')!;
const t = content.constants.trust;

const player = (trust: number): PlayerState => { const p = newPlayer(content); p.trust = { [p.location]: trust }; return p; };

describe("Santa's trust", () => {
  it('earns points by tier in the area of the catch and reports each level reached', () => {
    const p = newPlayer(content);
    expect(trustAfterCatch(content, p, common, seededRng(1))).toEqual([]);
    expect(p.trust![p.location]).toBe(t.points.common);
    p.trust![p.location] = t.levels[0]!.at - 1;
    const notes = trustAfterCatch(content, p, common, seededRng(1));
    expect(notes.map((n) => n.type)).toEqual(['trust']);
    expect(trustLevel(content, p.trust![p.location]!).level).toBe(1);
    trustAfterCatch(content, p, boss, seededRng(1));
    expect(p.trust![p.location]).toBe(t.levels[0]!.at + t.points.boss);
  });

  it('the top level pays a Grand Gift, then one per overflow step', () => {
    const top = t.levels[t.levels.length - 1]!.at;
    const p = player(top - 1);
    const notes = trustAfterCatch(content, p, common, seededRng(2));
    expect(notes.map((n) => n.type)).toEqual(['trust', 'grand']);
    expect(p.events!.grands).toBe(1);
    p.trust![p.location] = top + t.overflowEvery - 1;
    expect(trustAfterCatch(content, p, common, seededRng(2)).map((n) => n.type)).toEqual(['grand']);
  });

  it('perks work only in the area where the trust was earned, and stack by level', () => {
    const p = player(t.levels[3]!.at);
    const here = trustPerks(content, p, p.location);
    expect(here.startPips).toBe(1);
    expect(here.escapeChance).toBe(0.5);
    expect(here.steady).toBe(10);
    expect(here.longer).toBeCloseTo(0.25);
    expect(trustPerks(content, p, 'wrapping_room')).toMatchObject({ startPips: 0, escapeChance: 0, steady: 0, longer: 0, bigPips: 0 });
  });

  it('a miss may cost less Cheer and Steady Cheer waives it for some hunts after a pick', () => {
    const p = player(t.levels[2]!.at);
    cheerOf(p).pips = 5;
    cheerAfterHunt(content, p, common, false, modsOf(content, p), () => 0.1);
    expect(p.cheer!.pips).toBe(5 - (content.constants.cheer.escapePips - 1));
    cheerOf(p).pips = 5;
    cheerAfterHunt(content, p, common, false, modsOf(content, p), () => 0.9);
    expect(p.cheer!.pips).toBe(5 - content.constants.cheer.escapePips);
    const q = player(t.levels[2]!.at);
    const s = cheerOf(q);
    s.pips = 10;
    const draw = cheerAction(content, q, 'draw', seededRng(3));
    if (!draw.ok) throw new Error(draw.error);
    const pick = cheerAction(content, draw.player, 'pick', seededRng(3), draw.player.cheer!.draw!.cards[0]);
    if (!pick.ok) throw new Error(pick.error);
    const r = pick.player;
    expect(r.cheer!.steady).toBe(10);
    r.cheer!.pips = 5;
    expect(modsOf(content, r).freeEscape).toBe(true);
    cheerAfterHunt(content, r, common, false, modsOf(content, r));
    expect(r.cheer!.pips).toBe(5);
    for (let i = 0; i < 10; i++) tickBoons(r);
    expect(modsOf(content, r).freeEscape).toBe(false);
  });

  it('big catches add a pip at the top level, and arriving with Warm Welcome starts the meter at 1', () => {
    const p = player(t.levels[4]!.at);
    cheerAfterHunt(content, p, boss, true, modsOf(content, p));
    expect(p.cheer!.pips).toBe(content.constants.cheer.bigCatchPips + 1);
    const q = newPlayer(content);
    q.trust = { wrapping_room: t.levels[0]!.at };
    q.unlocked.push('wrapping_room');
    q.rank = 2; q.gold = 9999;
    const r = travel(content, q, 'wrapping_room');
    expect(r.ok && r.player.cheer?.pips).toBe(1);
  });
});

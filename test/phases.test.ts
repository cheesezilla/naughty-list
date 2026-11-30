import { describe, expect, it } from 'vitest';
import {
  count, freshPhaseState, hasKeys, isPhaseObjective, newPlayer, phaseAction, phaseAfterHunt, phaseWeights, travel, type PlayerState,
} from '../src/engine/index.js';
import { content } from './helpers.js';

const loc = (id: string) => content.locations.find((l) => l.id === id)!;
const objective = (id: string) => {
  const o = loc(id).objective;
  if (!isPhaseObjective(o)) throw new Error(`${id} has no Act II loop`);
  return o;
};
const imp = (area: string, id: string) => loc(area).imps.find((i) => i.id === id)!;
const result = () => ({ notes: [] as string[] }) as Parameters<typeof phaseAfterHunt>[8];
const fx = { impPower: 1, gold: 1, points: 1, rare: 1, allure: 0, luck: 1, power: 1, loot: 1, trust: 0, noPillage: false };

function at(id: string): PlayerState {
  const p = newPlayer(content);
  p.rank = 7;
  p.location = id;
  p.unlocked = content.locations.map((l) => l.id);
  return p;
}

describe('Act II seals and travel', () => {
  it('opens the Vault with either Seal and not with half of one', () => {
    const p = at('cookie_pantry');
    p.unlocked = p.unlocked.filter((id) => id !== 'sunken_bell_vault');
    p.gold = 1e9;
    p.keys = ['glacier_rudder_key'];
    expect(travel(content, p, 'sunken_bell_vault').ok).toBe(false);
    p.keys = ['glacier_rudder_key', 'boiler_valve_key'];
    expect(hasKeys(p, ['glacier_rudder_key', 'boiler_valve_key'])).toBe(true);
    expect(travel(content, p, 'sunken_bell_vault').ok).toBe(true);
    const q = at('cookie_pantry');
    q.gold = 1e9;
    q.keys = ['chime_masters_key', 'grand_organ_key'];
    q.unlocked = q.unlocked.filter((id) => id !== 'sunken_bell_vault');
    expect(travel(content, q, 'sunken_bell_vault').ok).toBe(true);
  });
});

describe('Tidal cycle', () => {
  const o = objective('brine_shelf') as Extract<ReturnType<typeof objective>, { type: 'tidal_cycle' }>;
  it('turns the tide every hunt, and the Ice-Anchor holds it and costs a crystal', () => {
    const p = at('brine_shelf');
    const s = freshPhaseState(o);
    if (s.type !== 'tidal_cycle') throw new Error('state');
    phaseAfterHunt(content, p, loc('brine_shelf'), o, s, imp('brine_shelf', 'slush_skimmer'), true, fx, result());
    expect(s.step).toBe(1);
    expect(phaseAction(content, p, o, s, 'anchor').ok).toBe(false);
    p.inventory[o.anchorItem] = 1;
    expect(phaseAction(content, p, o, s, 'anchor').ok).toBe(true);
    expect(count(p, o.anchorItem)).toBe(0);
    expect(s.anchor).toBe(o.anchorHunts);
    const before = s.step;
    phaseAfterHunt(content, p, loc('brine_shelf'), o, s, imp('brine_shelf', 'slush_skimmer'), true, fx, result());
    expect(s.step).toBe(before);
  });
  it('only lets a gated elf come in its own phase', () => {
    const p = at('brine_shelf');
    const s = freshPhaseState(o);
    p.objectives = { brine_shelf: s };
    const weights = loc('brine_shelf').imps.map((i) => i.weight);
    const w = phaseWeights(p, loc('brine_shelf'), weights);
    const idx = (id: string) => loc('brine_shelf').imps.findIndex((i) => i.id === id);
    expect(w[idx('tidepool_mimic')]).toBeGreaterThan(0);
    expect(w[idx('rime_shark_skiff')]).toBe(0);
  });
});

describe('Pressure boiler', () => {
  const o = objective('thermal_vents') as Extract<ReturnType<typeof objective>, { type: 'pressure_boiler' }>;
  it('rises, vents with a cooldown and blows out on an escape past 100', () => {
    const p = at('thermal_vents');
    const s = freshPhaseState(o);
    if (s.type !== 'pressure_boiler') throw new Error('state');
    const valve = imp('thermal_vents', 'valve_hisser');
    phaseAfterHunt(content, p, loc('thermal_vents'), o, s, valve, true, fx, result());
    expect(s.pressure).toBe(o.rise.catch);
    expect(phaseAction(content, p, o, s, 'vent').ok).toBe(true);
    expect(s.pressure).toBe(0);
    expect(phaseAction(content, p, o, s, 'vent').ok).toBe(false);
    s.pressure = 98;
    p.gold = 10000;
    phaseAfterHunt(content, p, loc('thermal_vents'), o, s, valve, false, fx, result());
    expect(s.pressure).toBe(o.blowout.reset);
    expect(s.blowouts).toBe(1);
  });
});

describe('Choir, organ and vault', () => {
  it('lights the four Voices into a Full Carol that pays a gift', () => {
    const o = objective('chime_gallery') as Extract<ReturnType<typeof objective>, { type: 'choir_board' }>;
    const p = at('chime_gallery');
    const s = freshPhaseState(o);
    if (s.type !== 'choir_board') throw new Error('state');
    const gold = p.gold;
    for (const id of ['flat_note_fiddler', 'chime_tapper', 'muffled_bell_boy', 'gilded_songbird_elf']) {
      phaseAfterHunt(content, p, loc('chime_gallery'), o, s, imp('chime_gallery', id), true, fx, result());
    }
    expect(s.carols).toBe(1);
    expect(s.lit).toEqual([]);
    expect(p.gold).toBe(gold + o.gift.gold);
  });
  it('rings a Grand Chord when all three pipes catch in a cycle', () => {
    const o = objective('great_organ_spire') as Extract<ReturnType<typeof objective>, { type: 'pipe_board' }>;
    const p = at('great_organ_spire');
    const s = freshPhaseState(o);
    if (s.type !== 'pipe_board') throw new Error('state');
    for (const pipe of ['bass', 'treble', 'chime']) {
      expect(phaseAction(content, p, o, s, `pipe_${pipe}` as never).ok).toBe(true);
      phaseAfterHunt(content, p, loc('great_organ_spire'), o, s, imp('great_organ_spire', 'pedal_stomper'), true, fx, result());
    }
    expect(s.chords).toBe(1);
    expect(s.resonance).toBeGreaterThan(0);
  });
  it('lets a stance in only for the Seal that opens it', () => {
    const o = objective('sunken_bell_vault') as Extract<ReturnType<typeof objective>, { type: 'resonator' }>;
    const p = at('sunken_bell_vault');
    const s = freshPhaseState(o);
    if (s.type !== 'resonator') throw new Error('state');
    p.keys = o.seals.chime;
    expect(phaseAction(content, p, o, s, 'stance_sluice').ok).toBe(false);
    expect(phaseAction(content, p, o, s, 'stance_chime').ok).toBe(true);
  });
});

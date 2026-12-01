import { describe, expect, it } from 'vitest';
import {
  count, freshPhaseState, hasKeys, hunt, isPhaseObjective, lureReady, newPlayer, phaseAction, phaseAfterHunt, phaseFx, phaseWeights, seededRng, travel, type PlayerState,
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
    q.keys = ['chime_masters_key', 'sunken_bell_key'];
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

describe('Choir, setlist and vault', () => {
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
  describe('Snowlight Playhouse setlist', () => {
    type Setlist = Extract<ReturnType<typeof objective>, { type: 'setlist' }>;
    const stage = () => {
      const o = objective('snowlight_playhouse') as Setlist;
      const p = at('snowlight_playhouse');
      const s = freshPhaseState(o);
      if (s.type !== 'setlist') throw new Error('state');
      return { o, p, s };
    };
    const play = (p: PlayerState, o: Setlist, s: ReturnType<typeof stage>['s'], caught: boolean, id = 'curtain_climber') => {
      const out = result();
      phaseAfterHunt(content, p, loc('snowlight_playhouse'), o, s, imp('snowlight_playhouse', id), caught, fx, out);
      return out;
    };
    const perform = (p: PlayerState, o: Setlist, s: ReturnType<typeof stage>['s'], verses: string[]) => {
      for (const v of verses) { p.inventory[v] = (p.inventory[v] ?? 0) + 1; expect(phaseAction(content, p, o, s, `slot:${v}` as 'perform').ok).toBe(true); }
      return phaseAction(content, p, o, s, 'perform');
    };

    it('limits the setlist to the slots of the billing and to the cards held', () => {
      const { o, p, s } = stage();
      p.inventory.verse_jig = 1;
      expect(phaseAction(content, p, o, s, 'slot:verse_jig').ok).toBe(true);
      expect(phaseAction(content, p, o, s, 'slot:verse_jig').ok).toBe(false);
      p.inventory.verse_jig = 9;
      for (let i = 0; i < 3; i++) phaseAction(content, p, o, s, 'slot:verse_jig');
      expect(s.slots).toHaveLength(4);
      expect(phaseAction(content, p, o, s, 'slot:verse_jig').ok).toBe(false);
      expect(phaseAction(content, p, o, s, 'unslot:0').ok).toBe(true);
      expect(s.slots).toHaveLength(3);
    });

    it('performs verses in order, using the cards up and gating elves by billing', () => {
      const { o, p, s } = stage();
      expect(perform(p, o, s, ['verse_jig', 'verse_lullaby']).ok).toBe(true);
      expect(s.show?.cur).toBe('verse_jig');
      expect(s.show?.left).toBe(2);
      expect(count(p, 'verse_jig')).toBe(0);
      expect(s.slots).toEqual([]);
      for (let i = 0; i < 2; i++) play(p, o, s, true);
      expect(s.show?.cur).toBe('verse_lullaby');
      expect(s.applause).toBe(2);
      // The Opening Act has no Cherub or Seraph yet.
      p.objectives = { snowlight_playhouse: s };
      const w = phaseWeights(p, loc('snowlight_playhouse'), loc('snowlight_playhouse').imps.map((i) => i.weight));
      const at_ = (id: string) => w[loc('snowlight_playhouse').imps.findIndex((i) => i.id === id)]!;
      expect(at_('trapdoor_tumbler')).toBeGreaterThan(0);
      expect(at_('curtain_call_cherub')).toBe(0);
      expect(at_('marquee_seraph')).toBe(0);
    });

    it('pays a Cue Card for enough flawless verses, and nothing for a poor show', () => {
      const { o, p, s } = stage();
      perform(p, o, s, ['verse_jig', 'verse_jig', 'verse_jig', 'verse_jig']);
      for (let i = 0; i < 12; i++) play(p, o, s, true);
      expect(s.show).toBeNull();
      expect(count(p, o.cue)).toBe(1);
      expect(count(p, o.invite)).toBe(0);
      expect(s.clean).toBe(1);
      // One escape in the first verse: three flawless verses are still enough.
      perform(p, o, s, ['verse_jig', 'verse_jig', 'verse_jig', 'verse_jig']);
      play(p, o, s, false);
      for (let i = 0; i < 9; i++) play(p, o, s, true);
      expect(s.show).toBeNull();
      expect(count(p, o.cue)).toBe(2);
      // Two escapes: only two flawless verses.
      perform(p, o, s, ['verse_jig', 'verse_jig', 'verse_jig', 'verse_jig']);
      play(p, o, s, false); play(p, o, s, false);
      for (let i = 0; i < 6; i++) play(p, o, s, true);
      expect(s.show).toBeNull();
      expect(count(p, o.cue)).toBe(2);
    });

    it('pays an Invitation only at the top billing with enough flawless verses', () => {
      const { o, p, s } = stage();
      s.applause = o.billings.at(-1)!.from;
      perform(p, o, s, ['verse_jig', 'verse_jig', 'verse_jig', 'verse_jig', 'verse_jig', 'verse_jig']);
      while (s.show) play(p, o, s, true);
      expect(count(p, o.cue)).toBe(1);
      expect(count(p, o.invite)).toBe(1);
    });

    it('lets Overture double the next verse, Round repeat it and Encore replay a clean show', () => {
      const { o, p, s } = stage();
      perform(p, o, s, ['verse_overture', 'verse_lullaby', 'verse_round', 'verse_encore']);
      expect(s.show?.cur).toBe('verse_lullaby');
      expect(s.show?.left).toBe(4);
      for (let i = 0; i < 4; i++) play(p, o, s, true);
      expect(s.show?.cur).toBe('verse_lullaby');
      expect(s.show?.left).toBe(2);
      for (let i = 0; i < 2; i++) play(p, o, s, true);
      // Encore: the whole show (Lullaby, Lullaby) plays once more.
      expect(s.show?.encored).toBe(true);
      expect(s.show?.cur).toBe('verse_lullaby');
      let hunts = 0;
      while (s.show) { play(p, o, s, true); hunts += 1; }
      expect(hunts).toBe(4);
    });

    it('does not move the show for the mini boss or the boss', () => {
      const { o, p, s } = stage();
      perform(p, o, s, ['verse_jig']);
      play(p, o, s, false, 'understudy_mumblesnow');
      expect(s.show?.marred).toBe(false);
      expect(s.show?.left).toBe(2);
    });

    it('raises power through a Crescendo and draws only its boss to the Invitation', () => {
      const { o, p, s } = stage();
      perform(p, o, s, ['verse_crescendo']);
      p.objectives = { snowlight_playhouse: s };
      play(p, o, s, true);
      play(p, o, s, true);
      expect(phaseFx(p, loc('snowlight_playhouse'), 'carol').power).toBeCloseTo(1.16);
      p.inventory[o.invite] = 1;
      p.setup.bait = o.invite;
      expect(lureReady(content, p, 'snowlight_playhouse', o.invite)).toBe(true);
      const w = phaseWeights(p, loc('snowlight_playhouse'), loc('snowlight_playhouse').imps.map((i) => i.id === o.boss ? 1 : 0));
      expect(w[loc('snowlight_playhouse').imps.findIndex((i) => i.id === o.boss)]).toBeGreaterThan(0);
    });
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

describe('Earned boss lures and the Ice-Anchor', () => {
  const vents = (pressure: number, bait: string, n = 5): PlayerState => {
    const p = at('thermal_vents');
    p.inventory[bait] = n;
    p.setup.bait = bait;
    p.objectives = { ...p.objectives, thermal_vents: { type: 'pressure_boiler', pressure, ventWait: 0, blowouts: 0 } };
    return p;
  };

  it('draws only Scaldwick with the Cinder-Lure at Critical Boil', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const r = hunt(content, vents(90, 'scalding_cinder_lure'), seededRng(seed));
      expect(r.ok && r.entry.imp).toBe('chief_scaldwick');
    }
  });

  it('fizzles the Cinder-Lure below Critical Boil: used up, an ordinary elf, no catch', () => {
    const p = vents(10, 'scalding_cinder_lure');
    expect(lureReady(content, p, 'thermal_vents', 'scalding_cinder_lure')).toBe(false);
    expect(lureReady(content, vents(90, 'scalding_cinder_lure'), 'thermal_vents', 'scalding_cinder_lure')).toBe(true);
    const r = hunt(content, p, seededRng(4));
    if (!r.ok) throw new Error('hunt');
    expect(r.entry.lureFizzled).toBe(true);
    expect(r.entry.outcome).not.toBe('catch');
    expect(r.entry.imp).not.toBe('chief_scaldwick');
    expect(count(r.player, 'scalding_cinder_lure')).toBe(4);
  });

  it('never meets Scaldwick without his lure', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const r = hunt(content, vents(90, 'spiced_kelp_chowder'), seededRng(seed));
      expect(r.ok && r.entry.imp).not.toBe('chief_scaldwick');
    }
  });

  it('drops the Cinder-Lure only from catches at Critical Boil', () => {
    const forced = (pressure: number) => {
      const p = vents(pressure, 'boiled_sea_biscuit', 50);
      p.objectives!.thermal_vents = { ...(p.objectives!.thermal_vents as object), forced: 'valve_hisser' } as never;
      const r = hunt(content, p, seededRng(2), 0, { reward: 1, odds: true });
      if (!r.ok) throw new Error('hunt');
      return r.entry.loot.some((l) => l.item === 'scalding_cinder_lure');
    };
    expect(forced(10)).toBe(false);
    expect(forced(90)).toBe(true);
  });

  it('draws only the right Chime Gallery elf with each lure', () => {
    for (const [bait, boss] of [['spiced_throat_drop', 'bell_ringer_bellows'], ['silver_tongue_lozenge', 'cantor_frostnote']] as const) {
      for (let seed = 1; seed <= 10; seed++) {
        const p = at('chime_gallery');
        p.inventory[bait] = 3;
        p.setup.bait = bait;
        const r = hunt(content, p, seededRng(seed));
        expect(r.ok && r.entry.imp).toBe(boss);
      }
    }
  });

  it('gives Ice-Anchors from Pip up to the carry cap of 5', () => {
    const p = at('brine_shelf');
    p.inventory.salted_minnow_drop = 10;
    p.setup.bait = 'salted_minnow_drop';
    p.inventory.ice_anchor = 4;
    p.objectives = { ...p.objectives, brine_shelf: { type: 'tidal_cycle', step: 9, anchor: 0, cycles: 0, forced: 'squall_caller_pip' } };
    const r = hunt(content, p, seededRng(1), 0, { reward: 1, odds: true });
    if (!r.ok) throw new Error('hunt');
    expect(r.entry.imp).toBe('squall_caller_pip');
    expect(count(r.player, 'ice_anchor')).toBe(5);
  });
});

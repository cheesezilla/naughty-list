import { z } from 'zod';

/** The three core types: the order board asks for these and "own every type" counts them. */
export const powerTypes = ['clockwork', 'starlight', 'frost'] as const;
/** Every type. Carol (the Carol Loft), Tide (the Cinderhoof reward trap) and Hearthfire (the Hearthfire Kitchens) are kept out of the core three. */
export const PowerType = z.enum([...powerTypes, 'carol', 'tide', 'hearthfire']);
export const ImpTier = z.enum(['common', 'uncommon', 'rare', 'miniboss', 'boss']);

const id = z.string().regex(/^[a-z0-9_]+$/, 'ids are lowercase letters, digits and underscores');
const chance = z.number().min(0).max(1);
const price = z.number().int().positive().nullable();

/** What an escaped imp can take. */
export const pillageKinds = ['gold', 'bait', 'points'] as const;
export const PillageKind = z.enum(pillageKinds);
/** How an escaped imp pillages: the chance, which kinds it can take and how much of each. */
export const PillageRule = z.object({
  /** Chance per escape. */
  chance,
  /** Kinds it picks from; it takes `kinds` of them at random. */
  takes: z.array(PillageKind).min(1),
  kinds: z.number().int().min(1).max(3),
  /** Gold taken: goldPct of the player's gold, capped at goldCap x the imp's gold reward. Without goldPct: goldCap x the imp's gold reward. */
  goldPct: chance.optional(),
  goldCap: z.number().nonnegative().optional(),
  /** Armed bait taken, a random whole number from min to max. */
  bait: z.tuple([z.number().int().nonnegative(), z.number().int().nonnegative()]).optional(),
  /** When the armed bait is a boss lure and this is set: the chance it takes 1 lure (never more); replaces the amount and bait-save rolls. Other bait is unaffected. */
  lureChance: chance.optional(),
  /** Points taken: pointsPct of the player's points, capped at pointsCap x the imp's points reward. */
  pointsPct: chance.optional(),
  pointsCap: z.number().nonnegative().optional(),
});

/** Text shown on item and imp detail screens. Limits match the UI layout's text slots. */
export const Flavour = z.object({
  tagline: z.string().min(1).max(60),
  description: z.string().min(1).max(160),
  backstory: z.string().min(1).max(400),
});
/** Imps also get a one-line rumour, shown before the first catch instead of the rest. */
export const ImpFlavour = Flavour.extend({ rumour: z.string().min(1).max(100) });
/** content/flavour.json: text keyed by item id and imp id, merged onto each entry at load. */
export const FlavourFile = z.object({
  items: z.record(id, Flavour),
  imps: z.record(id, ImpFlavour),
});

export const Imp = z.object({
  id,
  name: z.string(),
  tier: ImpTier,
  power: z.number().positive(),
  gold: z.number().int().nonnegative(),
  points: z.number().int().nonnegative(),
  weight: z.number().nonnegative(),
  /** A jackpot elf: a rare that is seldom met (low weight, more with push bait) and pays far more gold than its area's usual catch. */
  jackpot: z.boolean().optional(),
  baitWeights: z.record(id, z.number().nonnegative()).optional(),
  effectiveness: z.partialRecord(PowerType, z.number().nonnegative()).optional(),
  /** `phases`: the drop only rolls while the area's loop is in one of these phases (Thermal Vents' Critical Boil lure). */
  loot: z.array(z.object({ item: id, chance, amount: z.number().int().positive().optional(), phases: z.array(id).optional() })).optional(),
  /** Only met while the area's own loop is in one of these phases (a tide, a pressure band, a pipe...). Missing: always. */
  phases: z.array(id).optional(),
  /** Choir Gallery: the Voice this elf lights when caught (`any` lights Vocal, or whichever Voice is still dark). */
  lights: z.enum(['strings', 'bell', 'brass', 'vocal', 'any']).optional(),
  /** Extras a catch pays: Cheer pips, Santa's trust, and progress on the area's own loop (Full Carols, Harmony Notes, Vault Lock). */
  bonus: z.object({ pips: z.number().int().positive().optional(), trust: z.number().int().positive().optional(), progress: z.number().int().positive().optional() }).optional(),
  /** Replaces this imp's tier pillage rule, for example the bait thieves. */
  pillage: PillageRule.optional(),
  flavour: ImpFlavour.optional(),
});

/** What a phase of an area's own loop changes while it is active. Everything is optional; multipliers default to 1, additions to 0. */
export const Fx = z.object({
  /** Multiplies the elf's power (harder or easier catches). */
  impPower: z.number().positive().optional(),
  gold: z.number().positive().optional(), points: z.number().positive().optional(),
  /** Multiplies the rare, mini boss and boss encounter weights. */
  rare: z.number().positive().optional(),
  /** Added to the setup's Allure rating after the cap. */
  allure: z.number().optional(),
  luck: z.number().positive().optional(), power: z.number().positive().optional(),
  /** Multiplies loot chances and amounts. */
  loot: z.number().positive().optional(),
  /** Extra Santa's trust points per catch. */
  trust: z.number().int().nonnegative().optional(),
  noPillage: z.boolean().optional(),
  /** `power` and `luck` only count for a trap of this type. */
  onlyType: PowerType.optional(),
  /** Short text for the panel. */
  text: z.string().optional(),
}).strict();
export type Fx = z.infer<typeof Fx>;
/** What a route does to a dive. */
const Attunement = z.object({
  /** Air at the start of a dive. */
  air: z.number().int().positive(),
  /** Air an escape costs (a catch costs 1). */
  missAir: z.number().int().positive(),
  /** Air a Current costs, and the air an Air Pocket gives. */
  currentCost: z.number().int().nonnegative(), pocketAir: z.number().int().positive(),
  /** Rare weight multiplier in a Grotto. */
  grottoRare: z.number().positive(),
  /** Legs ahead the diver can see (0: only the legs on offer now). */
  scout: z.number().int().nonnegative(),
  /** Share of the unbanked salvage kept when the air runs out. */
  keep: chance,
  maxDepth: z.number().int().positive(),
  /** Extra fx for traps of a type (`onlyType`) or for everything. */
  fx: z.array(Fx),
  text: z.string(),
});

const fxMap = z.record(id, Fx);
const bossPair = { miniboss: id, boss: id };

/** A location's own loop. Counted in hunts, never in time. */
export const Objective = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('bait_ladder'),
    /** Bait tiers in order; each tier's imps drop what crafts the next tier's bait. */
    tiers: z.array(z.object({ name: z.string(), baits: z.array(id).min(1), recipe: id.optional() })).min(2),
    boss: id,
  }),
  z.object({
    type: z.literal('order_board'),
    slots: z.number().int().positive(),
    rushSlots: z.number().int().positive(),
    /** Every this many finished orders, the mini boss inspects. */
    inspectionEvery: z.number().int().positive(),
    crateGold: z.number().int().nonnegative(),
    /** Extra gold when all three type orders have been finished since the last Triple Crate (it also gives every crate reward). */
    tripleGold: z.number().int().nonnegative(),
    /** One of these is added to every Toy Crate. */
    crateRewards: z.array(z.object({ item: id, amount: z.number().int().positive() })).min(1),
    miniboss: id,
    boss: id,
  }),
  z.object({
    type: z.literal('sleigh_run'),
    hunts: z.number().int().positive(),
    /** Readiness added by a catch, by tier. */
    gain: z.partialRecord(ImpTier, z.number().int().nonnegative()),
    /** Readiness taken by these imps when they escape. */
    loss: z.record(id, z.number().int().nonnegative()),
    /** Sleigh launches needed before the boss attacks the sleigh (default 1). */
    bossAfterLaunches: z.number().int().positive().default(1),
    minibossFrom: z.number().int().nonnegative(),
    minibossWeight: z.number().nonnegative(),
    launchGold: z.number().int().nonnegative(),
    launchItems: z.record(id, z.number().int().positive()),
    failGoldPerReadiness: z.number().nonnegative(),
    /** While a run is going, catches pay this share of their gold (the rest goes into the sleigh). */
    catchGoldMult: z.number().min(0).max(1).default(1),
    /** While a run is on, a hunt with a budget (non-push) bait loses this much gold to the thief on every escape (taken from what the player has). */
    thiefGold: z.number().int().nonnegative().default(0),
    /** While a run is on, a catch hunted with budget (non-push) bait adds this share of its Readiness (budget bait only draws small fry). */
    budgetGainMult: z.number().min(0).max(1).default(1),
    miniboss: id,
    boss: id,
  }),
  /** Brine Shelf: a 12-hunt tide that ebbs, rises and floods; an Ice-Anchor holds it for a few hunts. */
  z.object({
    type: z.literal('tidal_cycle'),
    /** Phases in order; each lasts until the next `from` (hunt number in the cycle, from 0). */
    phases: z.array(z.object({ id, name: z.string(), from: z.number().int().nonnegative() })).min(2),
    length: z.number().int().positive(),
    anchorItem: id, anchorHunts: z.number().int().positive(),
    /** Cheer pips when the tide turns. */
    shiftPips: z.number().int().nonnegative(),
    fx: fxMap, ...bossPair,
  }),
  /** Thermal Vents: Pressure climbs with every hunt; vent it to stay in a band, and a miss past 100 blows out. */
  z.object({
    type: z.literal('pressure_boiler'),
    bands: z.array(z.object({ id, name: z.string(), from: z.number().int().nonnegative() })).min(2),
    rise: z.object({ catch: z.number().nonnegative(), escape: z.number().nonnegative() }),
    vent: z.object({ amount: z.number().int().positive(), cooldown: z.number().int().nonnegative() }),
    /** A miss that would pass 100: Pressure falls to `reset` and the escaped elf takes `goldCap` x its gold (never below the gold floor). */
    blowout: z.object({ reset: z.number().int().nonnegative(), goldCap: z.number().nonnegative() }),
    fx: fxMap, ...bossPair,
  }),
  /** Chime Gallery: four Choir Voices light as elves are caught; a Full Carol pays a gift, and enough Full Carols (a Grand Performance) pay the bait that draws the boss. Misses never undo a Voice. */
  z.object({
    type: z.literal('choir_board'),
    /** Voices lit that open the Finale phase. */
    finaleAt: z.number().int().positive(),
    fx: fxMap,
    gift: z.object({ gold: z.number().int().nonnegative(), trust: z.number().int().nonnegative(), item: id, amount: z.number().int().positive() }),
    /** Full Carols per Grand Performance, and what it pays (the top bait that draws the boss). */
    grandAfter: z.number().int().positive(),
    grand: z.object({ item: id, amount: z.number().int().positive() }),
    ...bossPair,
  }),
  /**
   * Snowlight Playhouse: commons and rares drop verse cards (materials). Before a show the player fills the Setlist (as many slots as the
   * billing allows) and performs it: the verses play in order, a few hunts each, and are used up. A catch earns Applause, which raises the
   * billing. An escape cuts the verse short and spoils the show. A clean show pays a Prompter's Cue Card (draws only the mini boss); a clean
   * show at the top billing also pays a Royal Command Invitation (draws only the boss).
   */
  z.object({
    type: z.literal('setlist'),
    /** Billings in order; each is reached at `from` Applause and allows `slots` verses in a setlist. */
    billings: z.array(z.object({ id, name: z.string(), from: z.number().int().nonnegative(), slots: z.number().int().positive() })).min(2),
    /** Verse cards. `id` is the card's item id (also its key in `fx`). A verse lasts `hunts` hunts. */
    verses: z.array(z.object({
      id, name: z.string(), hunts: z.number().int().positive(),
      /** `overture`: the next verse lasts twice as long. `round`: plays the previous verse again. `encore`: plays the whole show again once, if nothing has escaped. */
      kind: z.enum(['overture', 'round', 'encore']).optional(),
      /** Power added for every hunt into the verse (a fraction, stacking). */
      crescendo: z.number().positive().optional(),
    })).min(1),
    /** Applause a catch earns, by tier. */
    applause: z.partialRecord(ImpTier, z.number().int().nonnegative()),
    /** Keys are billing ids and verse ids. */
    fx: fxMap,
    /** The lures a clean show pays: the Cue Card (any billing) and the Invitation (top billing). */
    cue: id, invite: id,
    /** A show must earn at least this much Applause to pay lures (so a one-verse show pays nothing). */
    cueApplause: z.number().int().nonnegative(),
    /** Flawless verses (played to the end with no escape) a show needs for the Cue Card, and for the Invitation at the top billing. */
    cueFlawless: z.number().int().positive(), inviteFlawless: z.number().int().positive(),
    ...bossPair,
  }),
  /**
   * Hearthfire Kitchens: a kitchen with cooking slots, heat ticks, tickets, banquets and cook-offs. Dishes cook over hunts (a catch adds
   * heat, an escape takes it away), are plated for tickets, banquets and cook-offs, or kept as push bait. The five mini bosses and the boss
   * only come after a cook-off, and each mini boss caught cuts the boss's power.
   */
  z.object({
    type: z.literal('kitchen'),
    /** Ingredients a hunt here can drop; the ticket rail only asks for dishes made of these. */
    ingredients: z.array(id).min(1),
    /** Recipes known on arrival. */
    start: z.array(id).min(1),
    dishes: z.array(z.object({
      id, name: z.string(),
      course: z.enum(['starter', 'main', 'pudding', 'any']),
      stars: z.number().int().min(1).max(5),
      /** Heat ticks to cook, and portions in a batch. */
      ticks: z.number().int().positive(), portions: z.number().int().positive(),
      tags: z.array(z.enum(['sweet', 'spicy', 'hearty', 'tangy', 'savoury'])).min(1),
      ingredients: z.record(id, z.number().int().positive()),
    })).min(1),
    /** Allure and elf power multiplier by stars (index 0 = 1 star). An under or overcooked portion gives `offShare` of the bonus. */
    bait: z.array(z.object({ allure: z.number().positive(), power: z.number().positive() })).length(5),
    offShare: chance,
    /** Heat: a catch adds `catchTicks`, an escape takes `missTicks` (never below 0). A dish may be plated from `earlyShare` of its time. */
    catchTicks: z.number().int().positive(), missTicks: z.number().int().nonnegative(), earlyShare: chance,
    /** The Perfect window in ticks; overcooked lasts `overWindows` more windows, then the dish is burnt. */
    window: z.number().int().positive(), overWindows: z.number().int().positive(),
    /** Hunts of smoke after a dish burns, and the extra ticks it gives every other busy pot per hunt. */
    smokeHunts: z.number().int().positive(), smokeTicks: z.number().int().nonnegative(),
    /** Busy pots from which an escape can flare one up by `flareTicks` instead of cooling. */
    flareFrom: z.number().int().positive(), flareTicks: z.number().int().positive(),
    /** Cooking XP needed to reach level 2, 3 ... 10, and the first level-up that needs a banquet. */
    levels: z.array(z.number().int().positive()).length(9), banquetFrom: z.number().int().positive(),
    /** Kitchen ramp by cooking level (index 0 = level 1). */
    ramp: z.array(z.object({
      /** Elf power multiplier for commons, the uncommon and the rare (Kitchen Rush), and the flare-up chance per escape. */
      rush: z.number().positive(), flare: chance,
      /** Banquet: dishes, hunts allowed between plates, and what each dish must be (`none`, `fresh` = not Undercooked, `s2`/`s3` = also at least 2 or 3 stars, `half` = s3 and half Perfect, `perfect`). 0 dishes = no banquet at this level. */
      banquet: z.number().int().nonnegative(), gap: z.number().int().positive(),
      rule: z.enum(['none', 'fresh', 's2', 's3', 'half', 'perfect']),
      /** Chance a regular ticket wishes for Perfect, and the least stars a ticket asks for. */
      perfectWish: chance, minStars: z.number().int().min(1).max(5),
    })).length(10),
    /** The star tier a cooking level can cook (index 0 = level 1). */
    tiers: z.array(z.number().int().min(1).max(5)).length(10),
    tickets: z.object({
      rail: z.number().int().positive(),
      /** Gold per star, ticket XP per star (Perfect pays x1.5, Undercooked or Overcooked x0.5), and Santa's trust per ticket. */
      goldPerStar: z.number().int().nonnegative(), xpPerStar: z.number().int().positive(), trust: z.number().int().nonnegative(),
      /** A Challenge Spoon is paid for every this-many tickets served, carry cap `spoonCap`. */
      spoonEvery: z.number().int().positive(), spoonCap: z.number().int().positive(),
      /** Chance a ticket also pays an ingredient or a recipe page. */
      extra: chance, pages: z.array(id),
      /** Hunts a failed banquet is locked for. */
      banquetLock: z.number().int().nonnegative(),
    }),
    /** The Charcoal Lump a burnt dish becomes. */
    charcoal: id,
    /** Cook-off: a course's dishes are plated at most `gap` hunts apart, and its first dish within `courseWait` hunts of the last one (or of the challenge). */
    cookoff: z.object({
      courseWait: z.number().int().positive(), gap: z.number().int().positive(), lossWait: z.number().int().nonnegative(), huntsAfterWin: z.number().int().positive(),
      /** Score of a dish: stars x `perStar`, +`perfect` if Perfect, +`tag` for the judge's wished tag, + cooking level x `perLevel`, + a roll 0 to `roll`. */
      perStar: z.number().int().positive(), perfect: z.number().int().nonnegative(), tag: z.number().int().nonnegative(), perLevel: z.number().int().nonnegative(), roll: z.number().int().nonnegative(),
      /** Added to a chef's score on his strongest course. */
      strong: z.number().int().nonnegative(),
      bossSpoons: z.number().int().positive(),
      /** Hidden: in the boss cook-off each repeat of a dish within one course scores this much less. */
      dupPenalty: z.number().int().nonnegative().default(0),
    }),
    /** The chefs, in challenge order: five mini bosses and the boss (the last). */
    chefs: z.array(z.object({
      imp: id, level: z.number().int().positive(),
      /** Dishes per course, plated in succession. */
      dishes: z.number().int().positive(),
      /** The chef's score band, and the course he is strongest in (a tag also works: `spicy`). */
      band: z.tuple([z.number().int().positive(), z.number().int().positive()]),
      strong: z.string(),
      /** Share cut from the boss's power once this chef is caught (all five make the 80% cap). */
      cut: chance.optional(),
      /** A cooking slot the first catch opens, and what the catch teaches. */
      slot: z.number().int().min(2).max(4).optional(),
    })).length(6),
    judges: z.array(z.string()).length(3),
    /** Cooking slots needed (a hint for the UI): the kitchen starts with one, and each slot comes from a chef's `slot`. */
    slots: z.number().int().min(1).max(4),
    ...bossPair,
  }),
  /**
   * Sunken Bell-Vault: dives. A dive has air (one per hunt) and runs in legs; before each leg the player picks a node. Salvage found on
   * a dive is only safe once the diver surfaces. Depths unlock for good by reaching them. The route finished (Tide, Carol or both)
   * sets the Dive Attunement. The bosses come to their own lures, crafted from what the dives bring up.
   */
  z.object({
    type: z.literal('dive'),
    /** Hunts in a leg. */
    legHunts: z.number().int().positive(),
    /** Air-tank levels: the diver starts with this share of the route's air; reaching a level costs this many Air Modules (the first level is free). */
    tank: z.array(z.object({ modules: z.number().int().nonnegative(), share: z.number().positive().max(1) })).min(1),
    /** Air Modules drop from caught elves on a dive: a chance per depth (index 0 is depth 1) times a tier multiplier. Loot boosts (Wreck, Bell Chamber, charms) apply. */
    modules: z.object({ item: id, chance: z.array(chance).min(1), tierMult: z.record(z.string(), z.number().positive()) }),
    /** Extra air an escape costs at each depth (index 0 is depth 1). */
    missDepth: z.array(z.number().int().nonnegative()).min(1),
    /** Deepest depth without the secret one (attunement `both` raises it). */
    maxDepth: z.number().int().positive(),
    /** Nodes offered before each leg. */
    offers: z.number().int().min(2),
    /** Hunts at the Landing before the next dive (decompression), after a surfacing and after a blackout. */
    rest: z.object({ surface: z.number().int().nonnegative(), blackout: z.number().int().nonnegative() }),
    nodes: z.array(z.object({
      id, name: z.string(), text: z.string(), weight: z.number().positive(),
      /** Shallowest depth the node is offered at. */
      from: z.number().int().positive(),
      /** Deepest depth the node is offered at (none: every depth from `from`). */
      to: z.number().int().positive().optional(),
      /** Only offered to a diver with this attunement. */
      needs: z.enum(['both']).optional(),
    })).min(2),
    /** Finds a Charted Wreck pays at the end of its leg: the one the diver holds least of among those at its depth or shallower. A wreck offer is charted with probability `chartChance` once a find is available. */
    charts: z.array(z.object({ depth: z.number().int().positive(), item: id, amount: z.number().int().positive() })),
    chartChance: chance,
    /** Chance a Bell Chamber offer is charted too (a higher-risk node, so a better rate than Wreck's `chartChance`). */
    chamberChartChance: chance,
    /** Boss ids that finish each route; the first catch of any of them sets the attunement. Ids missing from the content are ignored. */
    routes: z.object({ tide: z.array(id).min(1), carol: z.array(id).min(1) }),
    attune: z.object({ tide: Attunement, carol: Attunement, both: Attunement }),
    /** `landing`, `diving`, `drift` (no node chosen), a node id and `d1`..`d6` (depth). */
    fx: fxMap, ...bossPair,
  }),
]);

export const Location = z.object({
  id,
  name: z.string(),
  description: z.string(),
  rank: z.number().int().positive(),
  unlockCost: z.number().int().nonnegative(),
  /** A side area is off the boss-key chain: it needs no key and opens no later location. */
  side: z.boolean().optional(),
  /** Another location that must be unlocked first (side areas). */
  after: id.optional(),
  /** Act II: replaces the boss-key chain. The player needs every key of at least one of these sets (a Seal is a set of keys). */
  requires: z.object({ anyOf: z.array(z.array(id).min(1)).min(1) }).optional(),
  /** Which branch of the Rank 5 fork the area is on (shown on the travel map). */
  branch: z.enum(['tide', 'carol', 'vault']).optional(),
  /** Power types recommended here, shown on the location banner. */
  homeTypes: z.array(PowerType).default([]),
  /** `farm` areas are where gold is earned (cheap bait); `sink` areas are where it is spent to push a boss or progress. Every area has both a farm segment (cheap bait) and a push segment (pricey bait). */
  role: z.enum(['farm', 'sink']).optional(),
  /** The only baits that work here. Any other bait is used up and the catch always fails. Missing: every bait works. */
  baits: z.array(id).min(1).optional(),
  objective: Objective.optional(),
  /** Dropped on the first catch of this location's boss. The next location in the list needs it to unlock. */
  key: z.object({ id, name: z.string(), description: z.string() }).optional(),
  imps: z.array(Imp).min(1),
});

export const Trap = z.object({
  id, name: z.string(), type: PowerType,
  power: z.number().nonnegative(), luck: z.number().nonnegative(),
  allure: z.number().optional(), rank: z.number().int().positive(), price,
  /** Earned now, usable in a later release: its stats show as ??? and it cannot be equipped yet. Power and luck stay 0 so nothing leaks. */
  sealed: z.boolean().optional(),
  /** Chance a catch keeps its bait (the Sleigh-Bell Carillon). */
  keepBait: chance.optional(),
  /** Multiplies the Pressure an escape adds at the Thermal Vents (the Boilerheart Geyser). */
  escapePressure: z.number().nonnegative().optional(),
  flavour: Flavour.optional(),
});
export const Base = z.object({
  id, name: z.string(),
  power: z.number().nonnegative(), luck: z.number().nonnegative(),
  allure: z.number().optional(), rank: z.number().int().positive(), price,
  /** Extra power (a fraction of total power) when the trap's power type is one of `types`. */
  affinity: z.object({ types: z.array(PowerType).min(1), powerBonus: z.number().positive() }).optional(),
  /** One line on the item card saying what the base is for. */
  goodFor: z.string().optional(),
  flavour: Flavour.optional(),
});
export const Bait = z.object({
  id, name: z.string(), allure: z.number().positive(),
  rareMultiplier: z.number().positive().optional(), rank: z.number().int().positive(), price,
  /** The bait's job in the farm-then-push loop: `floor` is the free fallback, `farm` the cheap bait that earns gold, `push` the pricey bait that raises rare, mini boss and boss odds. */
  role: z.enum(['floor', 'farm', 'push']).optional(),
  /** A boss lure: earned by hunting, never sold. It draws only the elves whose `baitWeights` name it. If none of them can come
   * right now (Slagfrost outside Critical Boil), the lure is used up and the catch fails, like a wrong bait. */
  lure: z.boolean().optional(),
  flavour: Flavour.optional(),
});
export const Charm = z.object({
  id, name: z.string(),
  power: z.number().optional(), powerBonus: z.number().optional(), luck: z.number().optional(), allure: z.number().optional(),
  /** Cheer charm: extra meter pips on every catch (`all`), on rare-or-better catches (`rare`), and pips an escape costs less (`escape`). At most +1 pip a catch. */
  cheer: z.object({ all: z.number().int().min(0).max(1).optional(), rare: z.number().int().min(0).max(1).optional(), escape: z.number().int().min(0).optional() }).optional(),
  /** Extra power (a fraction) when the trap's power type is one of `types`. */
  affinity: z.object({ types: z.array(PowerType).min(1), powerBonus: z.number().positive() }).optional(),
  rank: z.number().int().positive(), price,
  flavour: Flavour.optional(),
});
export const Material = z.object({
  id, name: z.string(), sellPrice: z.number().int().nonnegative(),
  /** Most a player can carry; drops past it are lost (the Ice-Anchor). */
  carryCap: z.number().int().positive().optional(),
  flavour: Flavour.optional(),
});

export const Items = z.object({
  traps: z.array(Trap), bases: z.array(Base), baits: z.array(Bait), charms: z.array(Charm), materials: z.array(Material),
});

export const Recipe = z.object({
  id,
  output: z.object({ item: id, amount: z.number().int().positive() }),
  ingredients: z.record(id, z.number().int().positive()),
  gold: z.number().int().nonnegative(),
  rank: z.number().int().positive(),
});

export const Rank = z.object({ rank: z.number().int().positive(), name: z.string(), points: z.number().int().nonnegative() });

export const Constants = z.object({
  startingGold: z.number().int().nonnegative(),
  startingItems: z.record(id, z.number().int().nonnegative()),
  startingSetup: z.object({ trap: id, base: id, bait: id.nullable(), charm: id.nullable() }),
  startingLocation: id,
  /** Free items for each badge frame (item id → amount), granted when a badge is earned unless the badge sets its own `reward`. */
  achievementRewards: z.object({ bronze: z.record(id, z.number().int().positive()), silver: z.record(id, z.number().int().positive()), gold: z.record(id, z.number().int().positive()) }),
  /** Highest Allure a standard setup (bait + trap + base + boons) reaches. Baits rated above it keep their own rating; only the charm bonus lifts any setup past it. */
  allureCap: z.number().positive(),
  catchCap: chance,
  /** Luck: its bonus is `scale` x luck squared x the weight of the elf's tier, so luck helps most against common elves and least against bosses. */
  luck: z.object({ scale: z.number().nonnegative(), tierWeight: z.object({ common: z.number(), uncommon: z.number(), rare: z.number(), miniboss: z.number(), boss: z.number() }) }),
  sellBackRate: chance,
  /** One-time cap on saved gold and points, applied the first time a save opens after the update that adds it. Bump `id` for a new reset. */
  economyReset: z.object({
    id: z.string().min(1),
    /** Gold cap by rank, index 0 = rank 1; ranks beyond the list use the last entry. */
    goldByRank: z.array(z.number().int().nonnegative()).min(1),
    /** Points cap = the player's rank threshold + this share of the gap to the next rank (0 at the top rank), so nobody drops a rank. */
    pointsGapShare: z.number().min(0).max(1),
  }).optional(),
  rescue: z.object({ maxGold: z.number().int().nonnegative(), item: id, amount: z.number().int().positive() }),
  maxHuntsPerSecond: z.number().positive(),
  pillage: z.object({
    /** A pillage never takes gold below this. */
    goldFloor: z.number().int().nonnegative(),
    /** Chance a thief that goes for bait finds none to take: for bought bait and for bait the player crafted. */
    baitSave: z.object({ bought: z.number().min(0).max(1), crafted: z.number().min(0).max(1) }).default({ bought: 0, crafted: 0 }),
    tiers: z.object({ common: PillageRule, uncommon: PillageRule, rare: PillageRule, miniboss: PillageRule, boss: PillageRule }),
  }),
  /** The Cheer Meter: a streak meter that pays out pick-1-of-3 boons. `enabled: false` switches it off (for baselines). */
  cheer: z.object({
    enabled: z.boolean(),
    /** Pips for a full meter, and the most an Overcharge can hold. */
    full: z.number().int().positive(), max: z.number().int().positive(),
    catchPips: z.number().int().nonnegative(), bigCatchPips: z.number().int().nonnegative(),
    escapePips: z.number().int().nonnegative(), heldEscapePips: z.number().int().nonnegative(),
    /** Pips a finished Toy Workshop order slot adds to the meter (the Workshop's own way to fill it). */
    orderPips: z.number().int().nonnegative().default(0),
    /** The `long` Overcharge perk makes boons last this much longer (0.5 = 50%). */
    longBoons: z.number().nonnegative().default(0.5),
    /** The `blessing` Overcharge perk grants this many Santa's Blessings back to back (they do not stack, so the boon lasts this many times as long). */
    blessingCopies: z.number().int().positive().default(1),
    /** Boon bonuses (power, luck, Allure, gold, points, loot) count at this fraction while farming and this multiple while pushing (push bait). */
    farmScale: z.number().nonnegative().default(1), pushScale: z.number().nonnegative().default(1),
    /** Picking a boon while pushing has this chance to make it a Surge: it lasts `surgeMult` times as many hunts. */
    surgeChance: chance.default(0), surgeMult: z.number().positive().default(1),
    /** Meter pips from a catch count this many times over while pushing, so a push can fill the meter. */
    pushPipMult: z.number().positive().default(1),
    /** Boss Duel needs at least this much of the area's objective at stake (0 to 1) to be drawn and to fire. */
    duelMinStake: z.number().min(0).max(1).default(0),
    /** Draws without a rare (or better) / without a legendary before one card is forced. */
    pity: z.object({ rare: z.number().int().positive(), legendary: z.number().int().positive() }),
    /** Draw table by pips: the last row whose `from` is at most the meter's pips applies. */
    tiers: z.array(z.object({
      from: z.number().int().nonnegative(), name: z.string(), cards: z.number().int().positive(), rerolls: z.number().int().nonnegative(),
      /** Boons the player keeps from this draw (an Overcharged draw keeps two). */
      picks: z.number().int().positive().default(1),
      /** Overcharge perks the player may choose once on this draw: a second pick, longer boons, or a guaranteed Santa's Blessing. */
      perks: z.array(z.enum(['second_pick', 'long', 'blessing'])).default([]),
      weights: z.object({ common: z.number().nonnegative(), rare: z.number().nonnegative(), legendary: z.number().nonnegative() }),
    })).min(1),
  }),
  /** Random events: Santa and Mrs. Claus boons and Grand Gifts. `enabled: false` switches them off. */
  events: z.object({
    enabled: z.boolean(),
    chancePerHunt: chance, minHunts: z.number().int().nonnegative(), minGap: z.number().int().nonnegative(),
  }),
  /** Santa's trust: a slow track per area, filled by catches there. Each level adds a Cheer perk that works only in that area; the last level also pays a Grand Gift, and every `overflowEvery` points after it pays another. */
  trust: z.object({
    enabled: z.boolean(),
    points: z.object({ common: z.number().nonnegative(), uncommon: z.number().nonnegative(), rare: z.number().nonnegative(), miniboss: z.number().nonnegative(), boss: z.number().nonnegative() }),
    levels: z.array(z.object({
      at: z.number().int().positive(), name: z.string().min(1), text: z.string().min(1),
      /** Cheer pips the meter starts with on arriving in the area. */
      startPips: z.number().int().nonnegative().default(0),
      /** Chance that a miss costs 1 less pip (levels add up, at most 1). */
      escapeChance: z.number().min(0).max(1).default(0),
      /** After picking a boon, misses cost no pips for this many hunts (the longest level wins). */
      steady: z.number().int().nonnegative().default(0),
      /** Boons last this fraction longer. */
      longer: z.number().nonnegative().default(0),
      /** Extra pips on rare, mini boss and boss catches. */
      bigPips: z.number().int().nonnegative().default(0),
      /** Reaching this level also pays a Grand Gift. */
      grand: z.boolean().default(false),
    })).min(1),
    overflowEvery: z.number().int().positive(),
  }),
  stamina: z.object({
    enabled: z.boolean(), name: z.string(), max: z.number().int().positive(), costPerHunt: z.number().int().nonnegative(),
    refillPerMinute: z.number().nonnegative(), buyPrice: z.number().int().nonnegative(),
  }),
});

/** content/story.json: the intro letter shown in the hunt log when a game starts, and on How to play. */
export const Story = z.object({
  intro: z.object({
    title: z.string().min(1).max(60),
    paragraphs: z.array(z.string().min(1).max(500)).min(1).max(8),
    signoff: z.string().min(1).max(40),
  }),
  /** Per location: the first-visit intro logged on arrival, and the how-to-clear steps behind the "?" button. */
  locations: z.record(id, z.object({
    intro: z.string().min(1).max(400),
    hint: z.array(z.string().min(1).max(120)).min(1).max(5),
  })).optional(),
  /** The one-time popup when a new game starts. */
  welcome: z.object({
    title: z.string().min(1).max(40),
    text: z.string().min(1).max(200),
    button: z.string().min(1).max(20),
  }).optional(),
});

/** Stats an achievement can count. See `statValue()` in src/engine/achievements.ts. */
export const achievementStats = [
  'hunts', 'caught', 'escapes', 'goldEarned', 'bossesCaught', 'weaknessCatches', 'bought', 'crafted', 'newTrap',
  'unlocked', 'pillaged', 'ordersDone', 'rushOrders', 'launches', 'expressLaunches', 'sleighFails', 'ladderBoss', 'starterBoss',
  'catches_clockwork', 'catches_starlight', 'catches_frost', 'catches_carol', 'catches_tide', 'bestCatchStreak', 'bestEscapeStreak', 'bestQuietStreak',
] as const;
export const AchievementStat = z.enum(achievementStats);

export const AchievementRule = z.discriminatedUnion('type', [
  /** A stat reaches n. */
  z.object({ type: z.literal('stat'), stat: AchievementStat, n: z.number().int().positive() }),
  z.object({ type: z.literal('rank'), rank: z.number().int().positive() }),
  /** Catch this imp, or any imp of this tier. */
  z.object({ type: z.literal('catch'), imp: id.optional(), tier: ImpTier.optional() }),
  /** Catch every imp of a location, of a tier, or (neither given) every imp in the game. */
  z.object({ type: z.literal('collection'), location: id.optional(), tier: ImpTier.optional() }),
  /** Craft this item at least once. */
  z.object({ type: z.literal('craft'), item: id }),
  /** Own a trap of every power type at once. */
  z.object({ type: z.literal('own_all_types') }),
  /** Be first on the Hunters leaderboard by points after a hunt (the server checks this). */
  z.object({ type: z.literal('leaderboard') }),
]);

export const achievementCategories = ['first_steps', 'hunting', 'ranks', 'naughty_list', 'bosses', 'gear', 'objectives', 'secret'] as const;
export const Achievement = z.object({
  id,
  name: z.string().min(1).max(30),
  description: z.string().min(1).max(100),
  category: z.enum(achievementCategories),
  frame: z.enum(['bronze', 'silver', 'gold']),
  secret: z.boolean().optional(),
  /** Brief for the badge art (emblem only). */
  badge: z.string().max(160).optional(),
  /** Overrides the frame's default reward (item id → amount). */
  reward: z.record(id, z.number().int().positive()).optional(),
  when: AchievementRule,
});

/** One thing a gift, prize or penalty does. */
export const buffStats = ['powerMult', 'luckMult', 'luckAdd', 'allureMult', 'goldPointsMult', 'noPillage', 'baitCost', 'bossShield'] as const;
export const Effect = z.discriminatedUnion('type', [
  /** `h` x H gold, where H is the average gold of the location's common elves. */
  z.object({ type: z.literal('gold'), h: z.number().positive() }),
  /** The best bait the shop sells at the player's rank. */
  z.object({ type: z.literal('bait'), amount: z.number().int().positive() }),
  /** Random charms the shop sells at the player's rank. */
  z.object({ type: z.literal('charm'), amount: z.number().int().positive() }),
  /** A timed effect: lasts `hunts` hunts and/or `uses` uses. */
  z.object({
    type: z.literal('buff'), stat: z.enum(buffStats), value: z.number(), label: z.string(),
    hunts: z.number().int().positive().optional(), uses: z.number().int().positive().optional(),
  }),
]);
const Sender = z.enum(['santa', 'mrs_claus']);
export const Gift = z.object({ label: z.string(), effects: z.array(Effect).min(1) });
export const EventsFile = z.object({
  boons: z.array(z.object({ id, name: z.string(), from: Sender, a: Gift, b: Gift })),
  grandGifts: z.array(z.object({ id, name: z.string(), from: Sender, text: z.string(), effects: z.array(Effect).min(1) })),
});

/** What a boon changes while it lasts. Every field is optional; see `modsOf` in src/engine/mods.ts. */
export const BoonEffect = z.object({
  goldMult: z.number().optional(), pointsMult: z.number().optional(), freeBait: z.boolean().optional(),
  powerMult: z.number().optional(), luckAdd: z.number().optional(), allureBonus: z.number().optional(),
  noPillage: z.boolean().optional(), rareMult: z.number().optional(), lootMult: z.number().optional(), minLoot: z.number().int().optional(),
  mulligan: z.boolean().optional(), bossDuel: z.object({ power: z.number().positive(), cooldown: z.number().int().nonnegative() }).optional(), pipMult: z.number().optional(), freeEscape: z.boolean().optional(),
}).strict();
export const Boon = z.object({
  id, name: z.string(), rarity: z.enum(['common', 'rare', 'legendary']), hunts: z.number().int().positive(),
  text: z.string(), effect: BoonEffect,
});

/** content/releases.json: player-facing release notes, newest first. The first entry is the current version and must match package.json. */
export const Release = z.object({
  version: z.string().regex(/^\d+\.\d+\.\d+$/),
  date: z.string().min(1).max(20),
  title: z.string().min(1).max(60),
  summary: z.string().min(1).max(300),
  sections: z.array(z.object({ heading: z.string().min(1).max(60), items: z.array(z.string().min(1).max(300)).min(1).max(10) })).min(1).max(8),
});

/** content/guilds.json: the five Elf Guilds, their contracts and trials, and the Tinkers' benches and master traps. */
const GuildRule = z.discriminatedUnion('type', [
  /** Catch elves in the contract's area; filters narrow which catches count. */
  z.object({ type: z.literal('catch'), n: z.number().int().positive(), imp: z.string().optional(), tier: ImpTier.optional(), trapType: PowerType.optional(), push: z.boolean().optional(), noCharm: z.boolean().optional(), boon: z.boolean().optional() }),
  z.object({ type: z.literal('gold'), n: z.number().int().positive() }),
  z.object({ type: z.literal('loot'), item: z.string(), n: z.number().int().positive() }),
  z.object({ type: z.literal('trust_up') }),
  z.object({ type: z.literal('boons'), n: z.number().int().positive() }),
  z.object({ type: z.literal('hold_gold'), n: z.number().int().positive() }),
  z.object({ type: z.literal('portraits') }),
  z.object({ type: z.literal('craft_all_traps') }),
  z.object({ type: z.literal('trust_areas'), level: z.number().int().positive(), n: z.number().int().positive() }),
  z.object({ type: z.literal('catch_with'), imp: z.string(), trapType: PowerType, n: z.number().int().positive() }),
  /** A lifetime counter: a player stat or a tally key. */
  z.object({ type: z.literal('stat'), stat: z.string(), n: z.number().int().positive() }),
]);
export const GuildsFile = z.object({
  /** The imp whose first catch opens the guilds. */
  opensOn: z.string(),
  /** XP for each level, level 1 first. */
  xpTable: z.array(z.number().int().positive()).min(1),
  /** Hunts before a guild posts its next contract in an area, after one is finished. */
  contractCooldown: z.number().int().positive(),
  /** Hunts before a guild posts its next trial. */
  trialCooldown: z.number().int().positive(),
  /** Hunts between guild switches (and between bench focus changes). */
  switchCooldown: z.number().int().nonnegative(),
  xp: z.object({ catch: z.number(), freedBoss: z.number(), fitMult: z.number(), secondBench: z.number() }),
  /** Donations: at most `maxShare` of a guild's XP can be bought, in chunks of `chunk` XP at `pricePerXp` gold by the highest area reached. */
  donate: z.object({ maxShare: z.number(), chunk: z.number().int().positive(), pricePerXp: z.record(z.string(), z.number()) }),
  tuneShare: z.number(), tuneBonus: z.number(),
  /** The part a Curio Society shard is, by location. */
  shards: z.record(z.string(), z.string()),
  guilds: z.array(z.object({
    id: z.string(), name: z.string(), short: z.string(), build: z.string(), blurb: z.string(), tagline: z.string(), story: z.string(), why: z.string(), fit: z.string(), perLevel: z.string(),
    perks: z.array(z.object({ level: z.number().int().positive(), name: z.string(), text: z.string(), locked: z.string().optional() })),
  })).length(5),
  benches: z.array(z.object({ type: PowerType, name: z.string(), sig: z.string(), sigText: z.string(), locked: z.string().optional() })),
  mastery: z.array(z.object({ level: z.number().int().nonnegative(), text: z.string() })),
  /** Every trap has a master variant: its own name, much higher stats, forged at the bench from the trap itself plus gold and parts. */
  masters: z.array(z.object({
    of: z.string(), id: z.string(), name: z.string(), type: PowerType, level: z.number().int().positive(),
    power: z.number().positive(), gold: z.number().int().nonnegative(), parts: z.record(z.string(), z.number().int().positive()),
  })),
  contracts: z.array(z.object({ id: z.string(), guild: z.string(), location: z.string(), name: z.string(), xp: z.number().int().positive(), rule: GuildRule, bench: PowerType.optional() })),
  trials: z.array(z.object({ id: z.string(), guild: z.string(), name: z.string(), title: z.string(), xp: z.number().int().positive(), rule: GuildRule, bench: PowerType.optional(), text: z.string().optional(), repeat: z.boolean().optional() })),
});
export type GuildsFile = z.infer<typeof GuildsFile>;
export type GuildRule = z.infer<typeof GuildRule>;

export const Content = z.object({
  constants: Constants,
  story: Story.optional(),
  releases: z.array(Release).default([]),
  ranks: z.array(Rank).min(1),
  locations: z.array(Location).min(1),
  items: Items,
  recipes: z.array(Recipe),
  achievements: z.array(Achievement).default([]),
  boons: z.array(Boon).default([]),
  events: EventsFile.default({ boons: [], grandGifts: [] }),
  guilds: GuildsFile.optional(),
});

export type PowerType = z.infer<typeof PowerType>;
export type ImpTier = z.infer<typeof ImpTier>;
export type Flavour = z.infer<typeof Flavour>;
export type ImpFlavour = z.infer<typeof ImpFlavour>;
export type FlavourFile = z.infer<typeof FlavourFile>;
export type Imp = z.infer<typeof Imp>;
export type PillageRule = z.infer<typeof PillageRule>;
export type PillageKind = z.infer<typeof PillageKind>;
export type Location = z.infer<typeof Location>;
export type Objective = z.infer<typeof Objective>;
export type Trap = z.infer<typeof Trap>;
export type Base = z.infer<typeof Base>;
export type Bait = z.infer<typeof Bait>;
export type Charm = z.infer<typeof Charm>;
export type Material = z.infer<typeof Material>;
export type Recipe = z.infer<typeof Recipe>;
export type Rank = z.infer<typeof Rank>;
export type Constants = z.infer<typeof Constants>;
export type Content = z.infer<typeof Content>;
export type Story = z.infer<typeof Story>;
export type Release = z.infer<typeof Release>;
export type Boon = z.infer<typeof Boon>;
export type Effect = z.infer<typeof Effect>;
export type EventsFile = z.infer<typeof EventsFile>;
export type Achievement = z.infer<typeof Achievement>;
export type AchievementRule = z.infer<typeof AchievementRule>;
export type AchievementStat = z.infer<typeof AchievementStat>;
export type AchievementCategory = (typeof achievementCategories)[number];

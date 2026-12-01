import type { Content } from './schema.js';

/** Finds broken links between content files: unknown item ids, duplicate ids, unsorted ranks, missing flavour text. */
export function checkReferences(c: Content): string[] {
  const problems: string[] = [];
  const all = [
    ...c.items.traps, ...c.items.bases, ...c.items.baits, ...c.items.charms, ...c.items.materials,
  ].map((i) => i.id);
  const known = new Set(all);
  const seen = new Set<string>();
  for (const i of all) {
    if (seen.has(i)) problems.push(`duplicate item id "${i}"`);
    seen.add(i);
  }
  const need = (itemId: string, where: string) => {
    if (!known.has(itemId)) problems.push(`${where} refers to unknown item "${itemId}"`);
  };

  const impIds = new Set<string>();
  const locIds = new Set<string>();
  for (const loc of c.locations) {
    if (locIds.has(loc.id)) problems.push(`duplicate location id "${loc.id}"`);
    locIds.add(loc.id);
    for (const b of loc.baits ?? []) need(b, `location ${loc.id} baits`);
    for (const imp of loc.imps) {
      if (impIds.has(imp.id)) problems.push(`duplicate imp id "${imp.id}"`);
      impIds.add(imp.id);
      for (const l of imp.loot ?? []) need(l.item, `imp ${imp.id} loot`);
      for (const b of Object.keys(imp.baitWeights ?? {})) need(b, `imp ${imp.id} baitWeights`);
    }
  }
  for (const loc of c.locations) {
    const o = loc.objective;
    const imp = (impId: string, what: string) => {
      if (!loc.imps.some((i) => i.id === impId)) problems.push(`location ${loc.id} objective ${what} "${impId}" is not one of its imps`);
    };
    if (c.story && !c.story.locations?.[loc.id]) problems.push(`location ${loc.id} has no intro and hint in story.json`);
    const keyIds = new Set(c.locations.map((l) => l.key?.id).filter(Boolean));
    for (const k of (loc.requires?.anyOf ?? []).flat()) if (!keyIds.has(k)) problems.push(`location ${loc.id} requires unknown key "${k}"`);
    if (loc.after && !c.locations.some((l) => l.id === loc.after)) problems.push(`location ${loc.id} comes after unknown location "${loc.after}"`);
    if (!o) continue;
    // Act II loops: every elf phase must be one the loop can be in, and fx keys must be phases, voices, billings, verses or dive stages.
    if (o.type === 'tidal_cycle' || o.type === 'pressure_boiler' || o.type === 'choir_board' || o.type === 'setlist' || o.type === 'dive') {
      const depths = o.type === 'dive' ? Array.from({ length: Math.max(o.maxDepth, ...Object.values(o.attune).map((a) => a.maxDepth)) }, (_, i) => `d${i + 1}`) : [];
      const known = new Set<string>(o.type === 'tidal_cycle' ? o.phases.map((x) => x.id) : o.type === 'pressure_boiler' ? o.bands.map((x) => x.id)
        : o.type === 'choir_board' ? ['opening', 'finale'] : o.type === 'setlist' ? o.billings.map((x) => x.id) : ['landing', 'diving', 'drift', 'charted', ...o.nodes.map((n) => n.id), ...depths]);
      for (const imp of loc.imps) {
        for (const ph of imp.phases ?? []) if (!known.has(ph)) problems.push(`imp ${imp.id} is gated on unknown phase "${ph}"`);
        for (const l of imp.loot ?? []) for (const ph of l.phases ?? []) if (!known.has(ph)) problems.push(`imp ${imp.id} loot ${l.item} is gated on unknown phase "${ph}"`);
      }
      const fxKeys = new Set<string>([...known, ...(o.type === 'choir_board' ? ['strings', 'bell', 'brass', 'vocal'] : []), ...(o.type === 'setlist' ? o.verses.map((v) => v.id) : [])]);
      for (const k of Object.keys(o.fx)) if (!fxKeys.has(k)) problems.push(`location ${loc.id} fx "${k}" is not a phase of its loop`);
      if (o.type === 'dive') {
        for (const c of o.charts) need(c.item, `location ${loc.id} chart find`);
        for (const n of ['current', 'pocket', 'wreck', 'grotto']) if (!o.nodes.some((x) => x.id === n)) problems.push(`location ${loc.id} dive needs a "${n}" node`);
        for (const [k, a] of Object.entries(o.attune)) if (a.air <= a.currentCost) problems.push(`location ${loc.id} attunement ${k}: air must be more than a Current costs`);
      }
      if (o.type === 'tidal_cycle') need(o.anchorItem, `location ${loc.id} anchor`);
      if (o.type === 'choir_board') { need(o.gift.item, `location ${loc.id} choir gift`); need(o.grand.item, `location ${loc.id} grand performance`); }
      if (o.type === 'setlist') {
        for (const v of o.verses) need(v.id, `location ${loc.id} verse card`);
        need(o.cue, `location ${loc.id} cue card`); need(o.invite, `location ${loc.id} invitation`);
        for (const b of [o.cue, o.invite]) if (!(loc.baits ?? []).includes(b)) problems.push(`location ${loc.id} lure "${b}" is not one of its baits`);
      }
    }
    if (o.type === 'bait_ladder') {
      imp(o.boss, 'boss');
      for (const t of o.tiers) {
        for (const b of t.baits) need(b, `location ${loc.id} ladder tier "${t.name}"`);
        if (t.recipe && !c.recipes.some((r) => r.id === t.recipe)) problems.push(`location ${loc.id} ladder tier "${t.name}" uses unknown recipe "${t.recipe}"`);
      }
    } else {
      imp(o.miniboss, 'miniboss');
      imp(o.boss, 'boss');
      if (o.type === 'order_board') for (const r of o.crateRewards) need(r.item, `location ${loc.id} crate reward`);
      if (o.type === 'sleigh_run') {
        for (const i of Object.keys(o.loss)) imp(i, 'loss');
        for (const i of Object.keys(o.launchItems)) need(i, `location ${loc.id} launch reward`);
      }
    }
  }
  for (const id of Object.keys(c.story?.locations ?? {})) if (!locIds.has(id)) problems.push(`story.json location "${id}" is unknown`);
  for (const r of c.recipes) {
    need(r.output.item, `recipe ${r.id} output`);
    for (const i of Object.keys(r.ingredients)) need(i, `recipe ${r.id} ingredient`);
  }
  const s = c.constants.startingSetup;
  if (!c.items.traps.some((t) => t.id === s.trap)) problems.push(`starting trap "${s.trap}" is not a trap`);
  if (!c.items.bases.some((b) => b.id === s.base)) problems.push(`starting base "${s.base}" is not a base`);
  if (!locIds.has(c.constants.startingLocation)) problems.push(`starting location "${c.constants.startingLocation}" is unknown`);
  for (const i of Object.keys(c.constants.startingItems)) need(i, 'startingItems');
  need(c.constants.rescue.item, 'rescue item');
  for (const [frame, r] of Object.entries(c.constants.achievementRewards)) for (const i of Object.keys(r)) need(i, `achievementRewards.${frame}`);
  for (const a of c.achievements) for (const i of Object.keys(a.reward ?? {})) need(i, `achievement ${a.id} reward`);

  for (const [kind, list] of Object.entries(c.items)) {
    for (const i of list) if (!i.flavour) problems.push(`${kind} "${i.id}" has no text in flavour.json`);
  }
  for (const loc of c.locations) {
    for (const imp of loc.imps) if (!imp.flavour) problems.push(`imp "${imp.id}" has no text in flavour.json`);
  }

  c.ranks.forEach((r, i) => {
    if (r.rank !== i + 1) problems.push(`ranks must be numbered 1, 2, 3... in order (found ${r.rank} at position ${i + 1})`);
    if (i > 0 && r.points <= c.ranks[i - 1]!.points) problems.push(`rank ${r.rank} needs more points than rank ${r.rank - 1}`);
  });
  if (c.ranks[0]?.points !== 0) problems.push('rank 1 must need 0 points');

  const achIds = new Set<string>();
  const achNames = new Set<string>();
  for (const a of c.achievements) {
    if (achIds.has(a.id)) problems.push(`duplicate achievement id "${a.id}"`);
    if (achNames.has(a.name)) problems.push(`duplicate achievement name "${a.name}"`);
    achIds.add(a.id);
    achNames.add(a.name);
    const w = a.when;
    if (w.type === 'rank' && !c.ranks.some((r) => r.rank === w.rank)) problems.push(`achievement ${a.id} needs unknown rank ${w.rank}`);
    if ((w.type === 'catch' || w.type === 'collection') && 'imp' in w && w.imp && !impIds.has(w.imp)) problems.push(`achievement ${a.id} names unknown imp "${w.imp}"`);
    if (w.type === 'collection' && w.location && !locIds.has(w.location)) problems.push(`achievement ${a.id} names unknown location "${w.location}"`);
    if (w.type === 'catch' && !w.imp && !w.tier) problems.push(`achievement ${a.id} catch rule needs an imp or a tier`);
    if (w.type === 'craft') need(w.item, `achievement ${a.id}`);
  }
  const g = c.guilds;
  if (g) {
    const guildIds = new Set(g.guilds.map((x) => x.id));
    const masterIds = new Set<string>();
    if (!impIds.has(g.opensOn)) problems.push(`guilds.opensOn "${g.opensOn}" is unknown`);
    if (g.xpTable.length !== 10) problems.push('guilds xpTable must have 10 levels');
    // Content rule: every trap ships with its master variant, unlocked by the trap's rank (rank 1 at bench 4, 2 at 6, 3 at 8, 4 and later at 10).
    for (const t of c.items.traps) {
      if (t.sealed) continue;
      const m = g.masters.find((x) => x.of === t.id);
      if (!m) { problems.push(`trap "${t.id}" has no master variant in guilds.json`); continue; }
      const level = Math.min(10, 2 + 2 * t.rank);
      if (m.level !== level) problems.push(`master "${m.id}" must unlock at bench level ${level} (rank ${t.rank} trap)`);
      if (m.type !== t.type) problems.push(`master "${m.id}" must have the type of "${t.id}"`);
    }
    for (const m of g.masters) {
      if (!c.items.traps.some((t) => t.id === m.of)) problems.push(`master "${m.id}" is of unknown trap "${m.of}"`);
      if (known.has(m.id) || masterIds.has(m.id)) problems.push(`duplicate item id "${m.id}"`);
      masterIds.add(m.id);
      for (const i of Object.keys(m.parts)) need(i, `master ${m.id} parts`);
    }
    const ruleCheck = (r: (typeof g.contracts)[number]['rule'], where: string) => {
      if (r.type === 'catch' && r.imp && !impIds.has(r.imp)) problems.push(`${where} names unknown imp "${r.imp}"`);
      if (r.type === 'catch_with' && !impIds.has(r.imp)) problems.push(`${where} names unknown imp "${r.imp}"`);
      if (r.type === 'loot') need(r.item, where);
    };
    const ids = new Set<string>();
    for (const k of g.contracts) {
      if (ids.has(k.id)) problems.push(`duplicate guild id "${k.id}"`);
      ids.add(k.id);
      if (!guildIds.has(k.guild)) problems.push(`contract ${k.id} is for unknown guild "${k.guild}"`);
      if (!locIds.has(k.location)) problems.push(`contract ${k.id} is in unknown location "${k.location}"`);
      if (k.guild === 'tinkers' && !k.bench) problems.push(`Tinkers contract ${k.id} needs a bench`);
      ruleCheck(k.rule, `contract ${k.id}`);
    }
    for (const k of g.trials) {
      if (ids.has(k.id)) problems.push(`duplicate guild id "${k.id}"`);
      ids.add(k.id);
      if (!guildIds.has(k.guild)) problems.push(`trial ${k.id} is for unknown guild "${k.guild}"`);
      if (k.guild === 'tinkers' && !k.bench) problems.push(`Tinkers trial ${k.id} needs a bench`);
      ruleCheck(k.rule, `trial ${k.id}`);
    }
    for (const id of guildIds) for (const loc of new Set(g.contracts.map((k) => k.location))) {
      const n = g.contracts.filter((k) => k.guild === id && k.location === loc).length;
      if (n !== 3) problems.push(`guild ${id} has ${n} contracts in ${loc}; it needs 3`);
    }
  }
  return problems;
}

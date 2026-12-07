# Balance notes

`npm run balance` computes the catch rate of every trap x base x charm setup against every elf in every area with the real engine formula (`setupStats`, `catchChance`, `luckFactor`), then flags anything outside the thresholds in `balance/thresholds.json`. It is the gear-only baseline: it ignores boons, events, Cheer and encounter mix, and it answers "is the gear curve sane?", while `npm run simulate` answers "is the pace sane?". Use both in a balance PR.

This is the one doc for balance decisions: the gear balance check (generated, below) and the pace simulations (history at the end). Part of the three-doc set: [Developer notes](DEVELOPER_NOTES.md), Balance notes, [Wiki](WIKI.md).

## How to use it

| Command | What it does |
| --- | --- |
| `npm run balance` | Print the report and the flags |
| `npm run balance -- --write` | Rewrite the generated block at the bottom of this file (do this in every PR that changes gear, elf power, luck, effectiveness or the catch formula) |
| `npm run balance -- --check` | Warn if this file's generated block is out of date |
| `npm run balance -- --ci` | What CI runs: `::warning::` annotations, a job summary, never fails (advisory) |
| `npm run balance -- --content dir` | Run against another content folder (try a change before editing `content/`) |
| `npm run balance -- --csv out.csv` | Every trap x base x charm x elf rate (about 8,300 rows) |
| `npm run balance -- --strict` | Exit 1 when any flag is open (not used in CI) |

## What it checks

| Check | Flag | Default threshold |
| --- | --- | --- |
| Beginner vs endgame table (1b) | Not a flag: every elf's catch rate with the area's recommended trap and base, and with the best gear in the game | `fresh` |
| Commons band | Commons caught (weighted by encounter weight) with the area's intended trap and fresh base is outside the band in DEVELOPER_NOTES.md "Balance targets per location", more than 5 points off | per-area bands in `commonsBands` |
| Elf targets | An elf with a stated target (Shredwell about 10% off-type and 30% with Carol at rank-appropriate gear, Cinderhoof about 25% with the best gear) is more than its tolerance off | `elfTargets` |
| Boss and mini boss too easy | Best fresh setup above the tier's `freshMax` (boss 45%, mini boss 70%, rare 90%); best endgame setup above `endgameMax` (boss 60%, mini boss 90%) | `tiers` |
| Near impossible | Best fresh setup below `freshMin` (boss 8%) or best endgame setup below `endgameMin` (boss 20%, mini boss 40%, rare 50%) | `tiers` |
| Cheese | A trap the player may own on entering an area, other than the intended one, beats the intended gear on commons by more than 8 points, comes within 3 points of it while being a lower-rank trap, or catches a boss above `freshMax` | `cheese` |
| Obsolete trap | A trap is never the best trap of its own tier (by at least 1 point) for any elf at or above its rank | `obsolete` |
| Low-value gear | On arrival (best setup per elf, with vs without the item, using gear of its rank or lower) the item adds under 3 points on bosses and mini bosses and under 2 points over all elves, yet costs 1,000 gold or more, or any crafting material | `craftValue` |
| Charms | A stat charm adds under 1 point overall, or over 20 points on bosses | `charmValue` |

**Profiles.** *Fresh* = the player has just entered the area with the traps listed under `fresh[area].traps`, the area's base and no charm; this is the "fresh player" the plan talks about. *Endgame* = every trap, base and charm in the game, best setup per elf (a player swaps setups between elves).

**Changing a threshold.** Edit `balance/thresholds.json` and say why in the PR (for example, a new target from eddy). Do not silence a flag by editing the script. A flag that is a deliberate design choice goes under `accepted` with a reason; it stays visible in the report but stops warning in CI.

**Not measured:** attraction and Cheer charms, boons, events, bait, pillage and encounter mix (Allure). The simulator covers pace; a human playtest covers feel.

## Latest findings (28 Nov 2026, commons and Grimbolt tuned)

**Result: 9 open flags (13 before). Update: small gear buffs close the recommended-gap flags (see item 4). The three commons-band flags and the Grimbolt endgame flag are fixed; this PR also adds the Recommended gear tier (section 1b) and a boss-gap flag.**

1. **Commons are in their bands.** Elf power was raised in the Pantry (about x2.2), Wrapping Room (about x2.0) and Stables (about x2.55); Workshop commons (57%) were already in band. Beginner-gear commons: Pantry 74% (band 60 to 70, inside the 5 point tolerance), Wrapping Room 64% (55 to 65), Workshop 57% (55 to 65), Stables 54% (45 to 55). The three that moved sit at the easy end of their bands on purpose: raising them to the band middle slowed rank pace badly (the first attempt at the middle took a median 2,258 hunts to rank 5 and only 30% of 60 test players finished). Rares, uncommons and mini bosses in those rooms were raised with them so they stay harder than the commons. Gold and points per elf in the three rooms were raised x1.35 (Pantry, Wrapping Room) and x1.45 (Stables) so each rank takes the same number of hunts as before.
2. **General Grimbolt is capped.** Power 2,800 to 5,900: 59.1% with endgame gear (ceiling 60%), 25% with arrival gear, 37% with the walkthrough's gear. Shredwell is unchanged for a player on the walkthrough (9.5% off-type, 32% with Carol; her endgame gear rate rose from 54% to 60% because of the buffs in item 4) and Cinderhoof is 26% with the best gear (target about 25%).
3. **New: Recommended tier.** Section 1b now shows every elf with 1. Beginner gear (what you arrive with), 2. Recommended gear (what docs/WIKI.md has you farm for, including optional crafts) and 3. Endgame gear (over-ranked player with traps and bases from later areas). The Recommended gear is configured in `recommended` in thresholds.json.
4. **New flag: recommended gap, closed with small gear buffs.** eddy: recommended gear should almost always be needed to catch the local boss at a reasonable rate. A boss must be at least 10 points easier with Recommended than Beginner gear. Buffs (eddy 28 Nov): Wind-up Key Charm +20% to +35% power, Yule Log Base power 600 to 800, Gingerbread Cottage power 550 to 1,550 (so the Stables recommended build is Snow Globe Prison + Cottage + Wind-up Key), with Grimbolt 5,200 to 5,900 and Cinderhoof 16,800 to 20,500 to hold their ceilings. Result: Grimbolt 25% to 37% (+12), Cinderhoof 16% to 26% (+10), Shredwell +22. The Cottage flag (no value) is gone too.
5. **Other flags are unchanged and are gear-value findings** (Star Lantern dominated, optional bases and traps adding little). Wishing Star Pedestal is newly flagged on arrival because the Stables elves are now so strong that luck 9 matters less there; the Gingerbread Cottage flag is fixed by its buff.

Known limits: "no value" for a base with an attraction or bait-cost job (Brazier, Cottage) means no catch-rate value, not no value at all; add it to `accepted` with that reason if that is the intent.

<!-- balance:generated:start -->
Generated by `npm run balance` from `content/*.json` and `balance/thresholds.json`. Do not edit by hand; run `npm run balance -- --write`.

### Flags (68)

- **recommended-gap** · Lady Rime-Tide: with beginner gear 11.0%, with the walkthrough's recommended gear 14.3%: only +3.3 points better (eddy: recommended gear should be almost always needed to catch the local boss at a reasonable rate; minimum gain +10.0 points).
- **recommended-gap** · Baron Slagfrost: with beginner gear 17.7%, with the walkthrough's recommended gear 25.8%: only +8.1 points better (eddy: recommended gear should be almost always needed to catch the local boss at a reasonable rate; minimum gain +10.0 points).
- **recommended-gap** · Dame Featherfrost: with beginner gear 14.2%, with the walkthrough's recommended gear 14.3%: only +0.1 points better (eddy: recommended gear should be almost always needed to catch the local boss at a reasonable rate; minimum gain +10.0 points).
- **recommended-gap** · Diva Glacianne: with beginner gear 17.8%, with the walkthrough's recommended gear 18.1%: only +0.4 points better (eddy: recommended gear should be almost always needed to catch the local boss at a reasonable rate; minimum gain +10.0 points).
- **recommended-gap** · Commodore Gleamtusk: with beginner gear 17.2%, with the walkthrough's recommended gear 18.7%: only +1.4 points better (eddy: recommended gear should be almost always needed to catch the local boss at a reasonable rate; minimum gain +10.0 points).
- **economy** · The Brine Shelf arrival: Arriving with Reindeer Stables gear earns 277 net gold per hunt, under 1.5x what Reindeer Stables pays (920): a new area should pay more at once, even at a low catch rate.
- **economy** · The Brine Shelf bait cost: The cheapest farm bait costs 1100 gold, only 0.8x what Reindeer Stables earns per hunt (1370); costs should scale up with rank, at least 1.2x.
- **economy** · The Thermal Vents arrival: Arriving with Reindeer Stables gear earns -Infinity net gold per hunt, under 1.5x what Reindeer Stables pays (920): a new area should pay more at once, even at a low catch rate.
- **economy** · The Thermal Vents sink: Pushing earns -2017 net gold per hunt, no less than farming (-Infinity): a sink should cost gold compared with farming.
- **economy** · The Thermal Vents bait cost: The cheapest farm bait costs -1 gold, only -0.0x what Reindeer Stables earns per hunt (1370); costs should scale up with rank, at least 1.2x.
- **economy** · The Chime Gallery arrival: Arriving with Reindeer Stables gear earns 240 net gold per hunt, under 1.5x what Reindeer Stables pays (920): a new area should pay more at once, even at a low catch rate.
- **economy** · The Chime Gallery bait cost: The cheapest farm bait costs 1100 gold, only 0.8x what Reindeer Stables earns per hunt (1370); costs should scale up with rank, at least 1.2x.
- **economy** · The Snowlight Playhouse arrival: Arriving with Reindeer Stables gear earns -457 net gold per hunt, under 1.5x what Reindeer Stables pays (920): a new area should pay more at once, even at a low catch rate.
- **economy** · The Sunken Bell-Vault arrival: Arriving with Reindeer Stables gear earns -3683 net gold per hunt, under 1.5x what Reindeer Stables pays (920): a new area should pay more at once, even at a low catch rate.
- **too-easy-endgame** · Spoolwick: miniboss is caught 98.0% with endgame gear (Constellation Wreath + Chime-Bell Pedestal + Resonant Pearl Charm); ceiling 90.0%.
- **too-easy-endgame** · Hammerhand: miniboss is caught 98.0% with endgame gear (Frost-Chime Cornet + Chime-Bell Pedestal + Resonant Pearl Charm); ceiling 90.0%.
- **too-easy-endgame** · General Grimbolt: boss is caught 92.9% with endgame gear (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm); ceiling 60.0%.
- **too-easy-endgame** · Antler Ripper: miniboss is caught 94.0% with endgame gear (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm); ceiling 90.0%.
- **elf-target** · Cinderhoof: endgame  catch rate is 78.9% with Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm, target 25.0% +/- 5.0% (eddy 27 Nov: about 25% with the best gear).
- **too-easy-endgame** · Choirmaster Hollowvoice: miniboss is caught 98.0% with endgame gear (Tidepool Pail + Pearl-Inlaid Coral Pedestal + Resonant Pearl Charm); ceiling 90.0%.
- **cheese** · Constellation Wreath in Hearthfire Kitchens: Constellation Wreath (rank 3, starlight, luck 5) on Yule Log Base: commons 50.4% (-2.5 pts vs the intended gear, but it is a rank 3 trap in a rank 4 area). Intended gear gets 52.9% on commons.
- **obsolete-trap** · Star Lantern: Star Lantern (starlight, rank 2) is not the best trap of its own tier for any elf at or above its rank; it is dominated.
- **obsolete-trap** · Snow Globe Prison: Snow Globe Prison (frost, rank 4) is not the best trap of its own tier for any elf at or above its rank; it is dominated.
- **obsolete-trap** · Sleigh-Bell Snapper: Sleigh-Bell Snapper (clockwork, rank 4) is not the best trap of its own tier for any elf at or above its rank; it is dominated.
- **obsolete-trap** · Whirlpool Bell: Whirlpool Bell (tide, rank 5) is not the best trap of its own tier for any elf at or above its rank; it is dominated.
- **obsolete-trap** · Tinsel Trumpet: Tinsel Trumpet (carol, rank 5) is not the best trap of its own tier for any elf at or above its rank; it is dominated.
- **obsolete-trap** · Bathysphere Crusher: Bathysphere Crusher (tide, rank 5) is not the best trap of its own tier for any elf at or above its rank; it is dominated.
- **obsolete-trap** · Frost-Chime Cornet: Frost-Chime Cornet (carol, rank 5) is not the best trap of its own tier for any elf at or above its rank; it is dominated.
- **obsolete-trap** · Sleigh-Bell Carillon: Sleigh-Bell Carillon (carol, rank 5) is not the best trap of its own tier for any elf at or above its rank; it is dominated.
- **obsolete-trap** · Lighthouse Lantern: Lighthouse Lantern (starlight, rank 5) is not the best trap of its own tier for any elf at or above its rank; it is dominated.
- **obsolete-trap** · Pressure-Lamp: Pressure-Lamp (starlight, rank 5) is not the best trap of its own tier for any elf at or above its rank; it is dominated.
- **obsolete-trap** · Choir-Lamp: Choir-Lamp (starlight, rank 5) is not the best trap of its own tier for any elf at or above its rank; it is dominated.
- **low-value-gear** · Star Lantern: Star Lantern costs 1,200 gold and adds +0.2 pts (bosses) / +0.1 pts (all elves) on arrival and +0.0 / +0.0 over the long run (no value).
- **low-value-gear** · Icicle Jar: Icicle Jar costs 3,000 gold and adds +0.0 pts (bosses) / +0.1 pts (all elves) on arrival and +0.0 / +0.0 over the long run (no value).
- **low-value-gear** · Nutcracker Jaws: Nutcracker Jaws costs 9,000 gold and adds +1.6 pts (bosses) / +0.7 pts (all elves) on arrival and +0.0 / +0.0 over the long run (no value).
- **low-value-gear** · Snow Globe Prison: Snow Globe Prison costs 25,000 gold and adds +0.0 pts (bosses) / +0.0 pts (all elves) on arrival and +0.0 / +0.0 over the long run (no value).
- **low-value-gear** · Sleigh-Bell Snapper: Sleigh-Bell Snapper costs 15,000 gold + 5 materials and adds +0.0 pts (bosses) / +0.0 pts (all elves) on arrival and +0.0 / +0.0 over the long run (no value).
- **low-value-gear** · Whirlpool Bell: Whirlpool Bell costs 55,000 gold and adds +0.0 pts (bosses) / +0.0 pts (all elves) on arrival and +0.0 / +0.0 over the long run (no value).
- **low-value-gear** · Tinsel Trumpet: Tinsel Trumpet costs 50,000 gold and adds +0.0 pts (bosses) / +0.0 pts (all elves) on arrival and +0.0 / +0.0 over the long run (no value).
- **low-value-gear** · Bathysphere Crusher: Bathysphere Crusher costs 120,000 gold + 7 materials and adds +0.0 pts (bosses) / +0.0 pts (all elves) on arrival and +0.0 / +0.0 over the long run (no value).
- **low-value-gear** · Frost-Chime Cornet: Frost-Chime Cornet costs 100,000 gold + 17 materials and adds +0.0 pts (bosses) / +0.0 pts (all elves) on arrival and +0.0 / +0.0 over the long run (no value).
- **low-value-gear** · Sleigh-Bell Carillon: Sleigh-Bell Carillon costs 200,000 gold + 15 materials and adds +0.0 pts (bosses) / +0.0 pts (all elves) on arrival and +0.0 / +0.0 over the long run (no value).
- **low-value-gear** · Lighthouse Lantern: Lighthouse Lantern costs 150,000 gold + 25 materials and adds +0.0 pts (bosses) / +0.0 pts (all elves) on arrival and +0.0 / +0.0 over the long run (no value).
- **low-value-gear** · Pressure-Lamp: Pressure-Lamp costs 400,000 gold + 12 materials and adds +0.0 pts (bosses) / +0.0 pts (all elves) on arrival and +0.0 / +0.0 over the long run (no value).
- **low-value-gear** · Choir-Lamp: Choir-Lamp costs 400,000 gold + 13 materials and adds +0.0 pts (bosses) / +0.0 pts (all elves) on arrival and +0.0 / +0.0 over the long run (no value).
- **low-value-gear** · Twin-Seal Star-Lamp: Twin-Seal Star-Lamp costs 900,000 gold + 19 materials and adds +0.0 pts (bosses) / +0.6 pts (all elves) on arrival and +0.0 / +0.6 over the long run (no value).
- **low-value-gear** · Candy Cane Platform: Candy Cane Platform costs 2,500 gold and adds +0.0 pts (bosses) / +0.0 pts (all elves) on arrival and +0.0 / +0.0 over the long run (no value).
- **low-value-gear** · Ice Block: Ice Block costs 8,000 gold and adds +0.0 pts (bosses) / +0.0 pts (all elves) on arrival and +0.0 / +0.0 over the long run (no value).
- **low-value-gear** · Toffee Anvil: Toffee Anvil costs 3,500 gold and adds +2.6 pts (bosses) / +1.0 pts (all elves) on arrival and +0.0 / +0.0 over the long run (no value).
- **low-value-gear** · Chestnut Brazier: Chestnut Brazier costs 3,500 gold and adds +0.0 pts (bosses) / +0.0 pts (all elves) on arrival and +0.0 / +0.0 over the long run (no value).
- **low-value-gear** · Sleigh Runner: Sleigh Runner costs 12,000 gold + 4 materials and adds +1.1 pts (bosses) / +0.5 pts (all elves) on arrival and +0.0 / +0.0 over the long run (no value).
- **low-value-gear** · Gingerbread Cottage: Gingerbread Cottage costs 8,000 gold + 6 materials and adds +1.9 pts (bosses) / +1.2 pts (all elves) on arrival and +0.0 / +0.0 over the long run (no value).
- **low-value-gear** · Wishing Star Pedestal: Wishing Star Pedestal costs 12,000 gold + 7 materials and adds +0.0 pts (bosses) / +0.9 pts (all elves) on arrival and +0.0 / +0.0 over the long run (no value).
- **low-value-gear** · Driftwood Raft: Driftwood Raft costs 30,000 gold and adds +0.0 pts (bosses) / +0.0 pts (all elves) on arrival and +0.0 / +0.0 over the long run (no value).
- **low-value-gear** · Pearl-Inlaid Coral Pedestal: Pearl-Inlaid Coral Pedestal costs 70,000 gold + 17 materials and adds +0.0 pts (bosses) / +0.0 pts (all elves) on arrival and +0.0 / +0.0 over the long run (no value).
- **low-value-gear** · Diving Bell Plinth: Diving Bell Plinth costs 100,000 gold + 22 materials and adds +1.9 pts (bosses) / +1.1 pts (all elves) on arrival and +1.9 / +1.1 over the long run (no value).
- **low-value-gear** · Resonant Soundboard: Resonant Soundboard costs 30,000 gold and adds +0.0 pts (bosses) / +0.0 pts (all elves) on arrival and +0.0 / +0.0 over the long run (no value).
- **low-value-gear** · Chime-Bell Pedestal: Chime-Bell Pedestal costs 90,000 gold + 7 materials and adds +0.0 pts (bosses) / +0.2 pts (all elves) on arrival and +0.0 / +0.2 over the long run (no value).
- **charm** · Mistletoe Charm: Mistletoe Charm: negligible (adds +0.3 pts on commons, +0.1 on bosses and mini bosses, +0.2 overall to the best setup).
- **charm** · Clam-Shell Ward: Clam-Shell Ward: negligible (adds +0.3 pts on commons, +0.1 on bosses and mini bosses, +0.2 overall to the best setup).
- **charm** · Abyssal Pearl Charm: Abyssal Pearl Charm: negligible (adds +0.4 pts on commons, +0.1 on bosses and mini bosses, +0.3 overall to the best setup).
- **guild-master-easy** · Hammerhand: a level 10 Tinkers bench with master traps catches Hammerhand at 98.0%, above the miniboss "too easy" line of 90.0%
- **guild-master-easy** · Antler Ripper: a level 10 Tinkers bench with master traps catches Antler Ripper at 96.3%, above the miniboss "too easy" line of 90.0%
- **guild-master-easy** · Cinderhoof: a level 10 Tinkers bench with master traps catches Cinderhoof at 85.6%, above the boss "too easy" line of 60.0%
- **guild-master-easy** · Choirmaster Hollowvoice: a level 10 Tinkers bench with master traps catches Choirmaster Hollowvoice at 98.0%, above the miniboss "too easy" line of 90.0%
- **guild-master-easy** · Lady Rime-Tide: a level 10 Tinkers bench with master traps catches Lady Rime-Tide at 68.4%, above the boss "too easy" line of 60.0%
- **guild-master-easy** · Baron Slagfrost: a level 10 Tinkers bench with master traps catches Baron Slagfrost at 63.9%, above the boss "too easy" line of 60.0%
- **guild-master-easy** · Dame Featherfrost: a level 10 Tinkers bench with master traps catches Dame Featherfrost at 65.5%, above the boss "too easy" line of 60.0%

Accepted by design (15, listed under `accepted` in `balance/thresholds.json`):

- too-easy-endgame · Ladleby Brothwell, the Saucier: An optional rank 4 side area visited by an over-ranked hunter with endgame gear from later areas: those traps ignore the Kitchens' Hearthfire weakness and simply out-power the chefs. Not the intended path. The area's own line is the Ember Pan / Hearthfire Range.
- too-easy-endgame · Tilda Sugarsnap, the Pastry Hand: An optional rank 4 side area visited by an over-ranked hunter with endgame gear from later areas: those traps ignore the Kitchens' Hearthfire weakness and simply out-power the chefs. Not the intended path. The area's own line is the Ember Pan / Hearthfire Range.
- too-easy-endgame · Grubb Spitturn, the Roastmaster: An optional rank 4 side area visited by an over-ranked hunter with endgame gear from later areas: those traps ignore the Kitchens' Hearthfire weakness and simply out-power the chefs. Not the intended path. The area's own line is the Ember Pan / Hearthfire Range.
- too-easy-endgame · Head Chef Sootsimmer: An optional rank 4 side area visited by an over-ranked hunter with endgame gear from later areas: those traps ignore the Kitchens' Hearthfire weakness and simply out-power the chefs. Not the intended path. The area's own line is the Ember Pan / Hearthfire Range.
- obsolete-trap · Cast-Iron Ember Pan: The Hearthfire Kitchens' starter trap. The Hearthfire Range is its earned upgrade, so the Pan is dominated by design once the Range is crafted, like the Snow Globe Prison and the Snapper.
- low-value-gear · Cast-Iron Ember Pan: Hearthfire is a Kitchens-only type (eddy, 5 Dec): outside the Kitchens the trap adds nothing by design. Its value is measured inside the Kitchens (the commons and chef rows).
- low-value-gear · Hearthfire Range: Hearthfire is a Kitchens-only type (eddy, 5 Dec): outside the Kitchens the trap adds nothing by design. Its value is the Head Chef's catch rate (about 59% at the 80% cut), see the Kitchens rows.
- guild-master-easy · Spoolwick: A maxed Tinkers build (bench level 10 plus master traps, about 7,000 focused hunts) returning to an early boss: a trophy build against the area's own endgame line, not the intended path. The real endgame boss, Cinderhoof, stays at about 34% (inside its band).
- guild-master-easy · Madame Shredwell: A maxed Tinkers build (bench level 10 plus master traps, about 7,000 focused hunts) returning to an early boss: a trophy build against the area's own endgame line, not the intended path. The real endgame boss, Cinderhoof, stays at about 34% (inside its band).
- guild-master-easy · General Grimbolt: A maxed Tinkers build (bench level 10 plus master traps, about 7,000 focused hunts) returning to an early boss: a trophy build against the area's own endgame line, not the intended path. The real endgame boss, Cinderhoof, stays at about 34% (inside its band).
- guild-master-easy · Ladleby Brothwell, the Saucier: An optional rank 4 side area visited by an over-ranked hunter with endgame gear from later areas: those traps ignore the Kitchens' Hearthfire weakness and simply out-power the chefs. Not the intended path. The area's own line is the Ember Pan / Hearthfire Range. A maxed Tinkers build is a trophy build on top.
- guild-master-easy · Tilda Sugarsnap, the Pastry Hand: An optional rank 4 side area visited by an over-ranked hunter with endgame gear from later areas: those traps ignore the Kitchens' Hearthfire weakness and simply out-power the chefs. Not the intended path. The area's own line is the Ember Pan / Hearthfire Range. A maxed Tinkers build is a trophy build on top.
- guild-master-easy · Grubb Spitturn, the Roastmaster: An optional rank 4 side area visited by an over-ranked hunter with endgame gear from later areas: those traps ignore the Kitchens' Hearthfire weakness and simply out-power the chefs. Not the intended path. The area's own line is the Ember Pan / Hearthfire Range. A maxed Tinkers build is a trophy build on top.
- guild-master-easy · Pepperina Snuffwick, the Spice Keeper: An optional rank 4 side area visited by an over-ranked hunter with endgame gear from later areas: those traps ignore the Kitchens' Hearthfire weakness and simply out-power the chefs. Not the intended path. The area's own line is the Ember Pan / Hearthfire Range. A maxed Tinkers build is a trophy build on top.
- guild-master-easy · Head Chef Sootsimmer: An optional rank 4 side area visited by an over-ranked hunter with endgame gear from later areas: those traps ignore the Kitchens' Hearthfire weakness and simply out-power the chefs. Not the intended path. The area's own line is the Ember Pan / Hearthfire Range. A maxed Tinkers build is a trophy build on top.

### 1. Areas: commons catch rate with the intended gear

| Area | Intended gear | Commons caught | Target band | Status | Best possible (any gear) |
| --- | --- | --- | --- | --- | --- |
| Cookie Pantry | Jack-in-the-Box + Gingerbread Slab | 74.1% | 60.0% to 70.0% | ok | 98.0% |
| Wrapping Room | Star Lantern + Candy Cane Platform | 63.9% | 55.0% to 65.0% | ok | 98.0% |
| Toy Workshop | Nutcracker Jaws + Ice Block | 57.3% | 55.0% to 65.0% | ok | 98.0% |
| Reindeer Stables | Snow Globe Prison + Yule Log Base | 56.0% | 45.0% to 55.0% | ok | 98.0% |
| Carol Loft | Icicle Jar + Candy Cane Platform | 78.6% | - | n/a | 98.0% |
| The Brine Shelf | Tidepool Pail + Driftwood Raft | 51.9% | - | n/a | 87.4% |
| The Thermal Vents | Bathysphere Crusher + Pearl-Inlaid Coral Pedestal | 40.3% | - | n/a | 70.7% |
| The Chime Gallery | Tinsel Trumpet + Resonant Soundboard | 48.2% | - | n/a | 86.3% |
| The Snowlight Playhouse | Frost-Chime Cornet + Chime-Bell Pedestal | 63.4% | - | n/a | 84.2% |
| The Sunken Bell-Vault | Bathysphere Crusher + Diving Bell Plinth | 34.9% | - | n/a | 61.9% |
| Hearthfire Kitchens | Cast-Iron Ember Pan + Yule Log Base | 52.9% | - | n/a | 98.0% |

### 1b. Catch rate of every elf with three gear tiers: beginner, recommended, endgame

**Beginner** = a player who has just entered the area with the gear they can have by then (the area's intended trap and base, no charm). **Recommended** = a player who has farmed the area and the one before it and earned the gear meant for beating the local boss (the gear docs/WIKI.md has players aim for, including optional crafts available at that point: best listed trap and base per elf, with the listed charm; see `recommended` in thresholds.json). **Endgame** = a player far above the area's rank who owns everything, including traps and bases from later areas that a player following the walkthrough cannot have yet: the best trap, base and charm for that elf. "Commons" rows are weighted by encounter weight.

| Area | Elf | Tier | 1. Beginner gear | 2. Recommended gear (trap used) | 3. Endgame gear | Endgame setup |
| --- | --- | --- | --- | --- | --- | --- |
| **Cookie Pantry** | **Commons (all)** | common | **74.1%** | **95.2%** | **98.0%** | best setup per elf, see below |
| Cookie Pantry | Crumb Elf | common | 75.6% | 98.0% (Jack-in-the-Box + Gingerbread Slab) | 98.0% | Starlit Stocking + Cardboard Box + Resonant Pearl Charm |
| Cookie Pantry | Sprinkle Snatcher | common | 72.1% | 91.5% (Jack-in-the-Box + Gingerbread Slab) | 98.0% | Starlit Stocking + Cardboard Box + Resonant Pearl Charm |
| Cookie Pantry | Sootcap | uncommon | 53.8% | 75.1% (Jack-in-the-Box + Gingerbread Slab) | 98.0% | Starlit Stocking + Cardboard Box + Resonant Pearl Charm |
| Cookie Pantry | Jarbelly the Glutton | uncommon | 47.9% | 60.8% (Jack-in-the-Box + Gingerbread Slab) | 98.0% | Starlit Stocking + Ice Block + Resonant Pearl Charm |
| Cookie Pantry | Gingerbread Rascal | rare | 40.7% | 49.0% (Jack-in-the-Box + Gingerbread Slab) | 98.0% | Starlit Stocking + Yule Log Base + Resonant Pearl Charm |
| **Wrapping Room** | **Commons (all)** | common | **63.9%** | **95.2%** | **98.0%** | best setup per elf, see below |
| Wrapping Room | Ribbon Tangler | common | 65.9% | 98.0% (Constellation Wreath + Candy Cane Platform) | 98.0% | Starlit Stocking + Cardboard Box + Resonant Pearl Charm |
| Wrapping Room | Tape Biter | common | 65.3% | 95.1% (Constellation Wreath + Candy Cane Platform) | 98.0% | Starlit Stocking + Ice Block + Resonant Pearl Charm |
| Wrapping Room | Bow Burglar | common | 59.3% | 91.2% (Constellation Wreath + Candy Cane Platform) | 98.0% | Starlit Stocking + Yule Log Base + Resonant Pearl Charm |
| Wrapping Room | Glitterbug | rare | 52.7% | 82.3% (Constellation Wreath + Candy Cane Platform) | 98.0% | Starlit Stocking + Pearl-Inlaid Coral Pedestal + Resonant Pearl Charm |
| Wrapping Room | Spoolwick | miniboss | 48.8% | 77.9% (Constellation Wreath + Toffee Anvil) | 98.0% | Constellation Wreath + Chime-Bell Pedestal + Resonant Pearl Charm |
| Wrapping Room | Madame Shredwell | boss | 9.5% | 31.9% (Carol Horn + Toffee Anvil) | 96.4% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| **Toy Workshop** | **Commons (all)** | common | **57.3%** | **76.0%** | **98.0%** | best setup per elf, see below |
| Toy Workshop | Cog Pincher | common | 65.3% | 78.4% (Constellation Wreath + Yule Log Base) | 98.0% | Starlit Stocking + Pearl-Inlaid Coral Pedestal + Resonant Pearl Charm |
| Toy Workshop | Paint Smudger | common | 50.3% | 79.8% (Constellation Wreath + Yule Log Base) | 98.0% | Starlit Stocking + Pearl-Inlaid Coral Pedestal + Resonant Pearl Charm |
| Toy Workshop | Stuffing Ripper | common | 54.2% | 68.7% (Nutcracker Jaws + Yule Log Base) | 98.0% | Starlit Stocking + Chime-Bell Pedestal + Resonant Pearl Charm |
| Toy Workshop | Wind-up Elf | rare | 70.3% | 81.5% (Nutcracker Jaws + Yule Log Base) | 98.0% | Starlit Stocking + Pearl-Inlaid Coral Pedestal + Resonant Pearl Charm |
| Toy Workshop | Hammerhand | miniboss | 45.8% | 66.6% (Constellation Wreath + Yule Log Base) | 98.0% | Frost-Chime Cornet + Chime-Bell Pedestal + Resonant Pearl Charm |
| Toy Workshop | General Grimbolt | boss | 25.0% | 37.1% (Nutcracker Jaws + Yule Log Base) | 92.9% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| **Reindeer Stables** | **Commons (all)** | common | **56.0%** | **69.6%** | **98.0%** | best setup per elf, see below |
| Reindeer Stables | Hay Hoarder | common | 64.2% | 76.0% (Snow Globe Prison + Gingerbread Cottage) | 98.0% | Nutcracker Jaws + Chime-Bell Pedestal + Resonant Pearl Charm |
| Reindeer Stables | Bell Thief | common | 57.5% | 70.6% (Snow Globe Prison + Gingerbread Cottage) | 98.0% | Tidepool Pail + Pearl-Inlaid Coral Pedestal + Resonant Pearl Charm |
| Reindeer Stables | Harness Snipper | common | 42.4% | 69.6% (Sleigh-Bell Snapper + Gingerbread Cottage) | 98.0% | Whirlpool Bell + Chime-Bell Pedestal + Resonant Pearl Charm |
| Reindeer Stables | Carrot Crook | rare | 60.9% | 73.9% (Snow Globe Prison + Gingerbread Cottage) | 98.0% | Frost-Chime Cornet + Chime-Bell Pedestal + Resonant Pearl Charm |
| Reindeer Stables | Antler Ripper | miniboss | 44.5% | 59.7% (Snow Globe Prison + Gingerbread Cottage) | 94.0% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| Reindeer Stables | Cinderhoof | boss | 16.1% | 26.3% (Snow Globe Prison + Gingerbread Cottage) | 78.9% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| **Carol Loft** | **Commons (all)** | common | **78.6%** | **90.2%** | **98.0%** | best setup per elf, see below |
| Carol Loft | Tin Whistler | common | 80.8% | 94.1% (Icicle Jar + Candy Cane Platform) | 98.0% | Starlit Stocking + Cardboard Box + Resonant Pearl Charm |
| Carol Loft | Hoarse Caroller | common | 82.2% | 91.4% (Icicle Jar + Candy Cane Platform) | 98.0% | Starlit Stocking + Cardboard Box + Resonant Pearl Charm |
| Carol Loft | Mistletoe Mumbler | common | 72.6% | 83.8% (Star Lantern + Candy Cane Platform) | 98.0% | Starlit Stocking + Gingerbread Slab + Resonant Pearl Charm |
| Carol Loft | Silver Piper | rare | 59.5% | 73.8% (Carol Horn + Candy Cane Platform) | 98.0% | Starlit Stocking + Wishing Star Pedestal + Resonant Pearl Charm |
| Carol Loft | Choirmaster Hollowvoice | miniboss | 41.6% | 55.8% (Carol Horn + Candy Cane Platform) | 98.0% | Tidepool Pail + Pearl-Inlaid Coral Pedestal + Resonant Pearl Charm |
| **The Brine Shelf** | **Commons (all)** | common | **51.9%** | **59.0%** | **87.4%** | best setup per elf, see below |
| The Brine Shelf | Slush Skimmer | common | 57.6% | 64.5% (Tidepool Pail + Driftwood Raft) | 89.9% | Boilerheart Geyser + Pearl-Inlaid Coral Pedestal + Steam-Core Charm |
| The Brine Shelf | Barnacle Biter | common | 50.7% | 57.8% (Tidepool Pail + Driftwood Raft) | 87.1% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Brine Shelf | Kelp Tangler | common | 45.1% | 52.3% (Tidepool Pail + Driftwood Raft) | 84.4% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Brine Shelf | Pearl Diver | rare | 52.3% | 59.5% (Tidepool Pail + Driftwood Raft) | 88.1% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Brine Shelf | Tidepool Mimic | rare | 49.7% | 57.0% (Tidepool Pail + Driftwood Raft) | 87.0% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Brine Shelf | Lantern-Jelly Herald | rare | 42.9% | 50.2% (Tidepool Pail + Driftwood Raft) | 83.6% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Brine Shelf | Rime-Shark Skiff | rare | 32.9% | 39.7% (Tidepool Pail + Driftwood Raft) | 76.9% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Brine Shelf | Squall-Caller Pip | miniboss | 28.7% | 35.1% (Tidepool Pail + Driftwood Raft) | 73.5% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Brine Shelf | Lady Rime-Tide | boss | 11.0% | 14.3% (Tidepool Pail + Driftwood Raft) | 46.1% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| **The Thermal Vents** | **Commons (all)** | common | **40.3%** | **50.6%** | **70.7%** | best setup per elf, see below |
| The Thermal Vents | Valve Hisser | common | 45.7% | 56.1% (Bathysphere Crusher + Diving Bell Plinth) | 75.2% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Thermal Vents | Silt Scuttler | common | 39.1% | 49.5% (Bathysphere Crusher + Diving Bell Plinth) | 69.9% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Thermal Vents | Grotto Crooner | common | 34.0% | 44.1% (Bathysphere Crusher + Diving Bell Plinth) | 65.1% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Thermal Vents | Gilded Geyser-Sprite | rare | 40.7% | 52.0% (Bathysphere Crusher + Diving Bell Plinth) | 72.0% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Thermal Vents | Coolant Hermit | rare | 38.2% | 49.3% (Bathysphere Crusher + Diving Bell Plinth) | 69.8% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Thermal Vents | Sulfur Alchemist | rare | 31.4% | 42.0% (Bathysphere Crusher + Diving Bell Plinth) | 63.2% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Thermal Vents | Magma-Diver Bell | rare | 28.2% | 38.3% (Bathysphere Crusher + Diving Bell Plinth) | 59.6% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Thermal Vents | Boil-Boss Barnaby | miniboss | 24.8% | 34.6% (Bathysphere Crusher + Diving Bell Plinth) | 55.7% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Thermal Vents | Baron Slagfrost | boss | 17.7% | 25.8% (Bathysphere Crusher + Diving Bell Plinth) | 45.3% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| **The Chime Gallery** | **Commons (all)** | common | **48.2%** | **50.7%** | **86.6%** | best setup per elf, see below |
| The Chime Gallery | Flat-Note Fiddler | common | 54.4% | 57.2% (Tinsel Trumpet + Resonant Soundboard) | 89.4% | Twin-Seal Star-Lamp + Chime-Bell Pedestal + Resonant Pearl Charm |
| The Chime Gallery | Chime-Tapper | common | 46.8% | 49.2% (Tinsel Trumpet + Resonant Soundboard) | 88.7% | Twin-Seal Star-Lamp + Chime-Bell Pedestal + Steam-Core Charm |
| The Chime Gallery | Muffled Bell-Boy | common | 41.0% | 43.1% (Tinsel Trumpet + Resonant Soundboard) | 80.3% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Chime Gallery | Gilded Songbird-Elf | rare | 46.2% | 47.4% (Tinsel Trumpet + Resonant Soundboard) | 84.7% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Chime Gallery | Glass-Harmonica Imp | rare | 43.5% | 44.7% (Tinsel Trumpet + Resonant Soundboard) | 86.8% | Twin-Seal Star-Lamp + Chime-Bell Pedestal + Steam-Core Charm |
| The Chime Gallery | Grand Finale Prima | rare | 38.8% | 39.9% (Tinsel Trumpet + Resonant Soundboard) | 80.6% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Chime Gallery | Bell-Ringer Bellows | miniboss | 38.1% | 38.7% (Tinsel Trumpet + Resonant Soundboard) | 81.1% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Chime Gallery | Dame Featherfrost | boss | 14.2% | 14.3% (Tinsel Trumpet + Resonant Soundboard) | 54.5% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| **The Snowlight Playhouse** | **Commons (all)** | common | **63.4%** | **66.0%** | **86.6%** | best setup per elf, see below |
| The Snowlight Playhouse | Curtain Climber | common | 69.8% | 72.7% (Frost-Chime Cornet + Chime-Bell Pedestal) | 92.6% | Twin-Seal Star-Lamp + Chime-Bell Pedestal + Resonant Pearl Charm |
| The Snowlight Playhouse | Stage Whisperer | common | 62.0% | 64.6% (Frost-Chime Cornet + Chime-Bell Pedestal) | 84.4% | Twin-Seal Star-Lamp + Chime-Bell Pedestal + Steam-Core Charm |
| The Snowlight Playhouse | Spotlight Hog | common | 55.8% | 58.1% (Frost-Chime Cornet + Chime-Bell Pedestal) | 80.5% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Snowlight Playhouse | Gilt-Mask Mime | rare | 60.2% | 61.5% (Frost-Chime Cornet + Chime-Bell Pedestal) | 85.0% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Snowlight Playhouse | Trapdoor Tumbler | rare | 54.8% | 56.0% (Frost-Chime Cornet + Chime-Bell Pedestal) | 82.2% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Snowlight Playhouse | Curtain-Call Cherub | rare | 52.3% | 53.4% (Frost-Chime Cornet + Chime-Bell Pedestal) | 80.8% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Snowlight Playhouse | Marquee Seraph | rare | 42.5% | 43.4% (Frost-Chime Cornet + Chime-Bell Pedestal) | 78.3% | Twin-Seal Star-Lamp + Chime-Bell Pedestal + Steam-Core Charm |
| The Snowlight Playhouse | Understudy Mumblesnow | miniboss | 49.5% | 50.1% (Frost-Chime Cornet + Resonant Soundboard) | 80.4% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Snowlight Playhouse | Diva Glacianne | boss | 17.8% | 18.1% (Frost-Chime Cornet + Resonant Soundboard) | 48.9% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| **The Sunken Bell-Vault** | **Commons (all)** | common | **34.9%** | **40.5%** | **63.7%** | best setup per elf, see below |
| The Sunken Bell-Vault | Lantern Angler-Elf | common | 42.9% | 45.8% (Choir-Lamp + Diving Bell Plinth) | 70.0% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Sunken Bell-Vault | Bell-Divers Imp | common | 34.3% | 39.3% (Pressure-Lamp + Diving Bell Plinth) | 60.0% | Twin-Seal Star-Lamp + Chime-Bell Pedestal + Steam-Core Charm |
| The Sunken Bell-Vault | Siren-Shell Imp | common | 31.7% | 34.2% (Pressure-Lamp + Diving Bell Plinth) | 59.1% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Sunken Bell-Vault | Trench-Hoarder | rare | 38.9% | 41.5% (Pressure-Lamp + Diving Bell Plinth) | 66.6% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Sunken Bell-Vault | Whirlpool Kelpie-Imp | rare | 36.7% | 39.2% (Pressure-Lamp + Diving Bell Plinth) | 64.4% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Sunken Bell-Vault | Drowned Carillonneur | rare | 27.5% | 32.5% (Pressure-Lamp + Diving Bell Plinth) | 51.7% | Twin-Seal Star-Lamp + Chime-Bell Pedestal + Steam-Core Charm |
| The Sunken Bell-Vault | Abyssal Crown-Crab | rare | 29.8% | 32.0% (Pressure-Lamp + Diving Bell Plinth) | 57.0% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Sunken Bell-Vault | Admiral Undertow | miniboss | 26.5% | 28.5% (Pressure-Lamp + Diving Bell Plinth) | 53.0% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Sunken Bell-Vault | Commodore Gleamtusk | boss | 17.2% | 18.7% (Pressure-Lamp + Diving Bell Plinth) | 39.5% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| **Hearthfire Kitchens** | **Commons (all)** | common | **52.9%** | **78.1%** | **98.0%** | best setup per elf, see below |
| Hearthfire Kitchens | Dough Pincher | common | 58.4% | 82.0% (Hearthfire Range + Gingerbread Cottage) | 98.0% | Nutcracker Jaws + Chime-Bell Pedestal + Resonant Pearl Charm |
| Hearthfire Kitchens | Gravy Slurper | common | 51.9% | 77.6% (Hearthfire Range + Gingerbread Cottage) | 98.0% | Sleigh-Bell Snapper + Chime-Bell Pedestal + Resonant Pearl Charm |
| Hearthfire Kitchens | Spice Snatcher | common | 46.1% | 73.2% (Hearthfire Range + Gingerbread Cottage) | 98.0% | Whirlpool Bell + Chime-Bell Pedestal + Resonant Pearl Charm |
| Hearthfire Kitchens | Pot Scraper | uncommon | 49.6% | 75.9% (Hearthfire Range + Gingerbread Cottage) | 98.0% | Tidepool Pail + Pearl-Inlaid Coral Pedestal + Resonant Pearl Charm |
| Hearthfire Kitchens | Truffle Sniffer | rare | 52.4% | 77.9% (Hearthfire Range + Gingerbread Cottage) | 98.0% | Sleigh-Bell Carillon + Pearl-Inlaid Coral Pedestal + Resonant Pearl Charm |
| Hearthfire Kitchens | Ladleby Brothwell, the Saucier | miniboss | 39.1% | 67.1% (Hearthfire Range + Gingerbread Cottage) | 94.0% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| Hearthfire Kitchens | Tilda Sugarsnap, the Pastry Hand | miniboss | 33.0% | 61.0% (Hearthfire Range + Gingerbread Cottage) | 92.3% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| Hearthfire Kitchens | Grubb Spitturn, the Roastmaster | miniboss | 28.6% | 56.0% (Hearthfire Range + Gingerbread Cottage) | 90.6% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| Hearthfire Kitchens | Pepperina Snuffwick, the Spice Keeper | miniboss | 24.2% | 50.4% (Hearthfire Range + Gingerbread Cottage) | 88.5% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| Hearthfire Kitchens | Old Frostfin, the Cold-Store Keeper | miniboss | 33.7% | 61.8% (Hearthfire Range + Gingerbread Cottage) | 86.1% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |
| Hearthfire Kitchens | Head Chef Sootsimmer | boss | 12.6% | 31.4% (Hearthfire Range + Gingerbread Cottage) | 77.7% | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm |

Recommended gear per area: Cookie Pantry: Jack-in-the-Box / Starlit Stocking on Gingerbread Slab + Mistletoe Charm; Wrapping Room: Carol Horn / Star Lantern / Icicle Jar / Constellation Wreath on Candy Cane Platform / Toffee Anvil + Mistletoe Charm; Toy Workshop: Nutcracker Jaws / Constellation Wreath / Carol Horn on Ice Block / Yule Log Base + Wind-up Key Charm; Reindeer Stables: Snow Globe Prison / Sleigh-Bell Snapper on Gingerbread Cottage / Sleigh Runner / Yule Log Base + Wind-up Key Charm; Carol Loft: Star Lantern / Icicle Jar / Carol Horn on Candy Cane Platform + Mistletoe Charm; The Brine Shelf: Whirlpool Bell / Tidepool Pail on Driftwood Raft + Wind-up Key Charm; The Thermal Vents: Bathysphere Crusher / Whirlpool Bell on Pearl-Inlaid Coral Pedestal / Diving Bell Plinth + Wind-up Key Charm; The Chime Gallery: Tinsel Trumpet on Resonant Soundboard + Mistletoe Charm; The Snowlight Playhouse: Frost-Chime Cornet / Tinsel Trumpet on Chime-Bell Pedestal / Resonant Soundboard + Mistletoe Charm; The Sunken Bell-Vault: Lighthouse Lantern / Pressure-Lamp / Choir-Lamp on Diving Bell Plinth / Pearl-Inlaid Coral Pedestal + Mistletoe Charm; Hearthfire Kitchens: Cast-Iron Ember Pan / Hearthfire Range on Gingerbread Cottage / Sleigh Runner / Yule Log Base + Wind-up Key Charm.

Beginner gear per area: Cookie Pantry: Jack-in-the-Box + Gingerbread Slab; Wrapping Room: Star Lantern + Candy Cane Platform; Toy Workshop: Nutcracker Jaws + Ice Block; Reindeer Stables: Snow Globe Prison + Yule Log Base; Carol Loft: Star Lantern or Icicle Jar or Jack-in-the-Box + Candy Cane Platform; The Brine Shelf: Tidepool Pail or Whirlpool Bell + Driftwood Raft; The Thermal Vents: Bathysphere Crusher + Pearl-Inlaid Coral Pedestal; The Chime Gallery: Tinsel Trumpet + Resonant Soundboard; The Snowlight Playhouse: Frost-Chime Cornet + Chime-Bell Pedestal; The Sunken Bell-Vault: Bathysphere Crusher or Sleigh-Bell Carillon + Diving Bell Plinth; Hearthfire Kitchens: Cast-Iron Ember Pan + Yule Log Base. Madame Shredwell is weak to Carol, so a beginner with a Carol Horn catches her much more often than the Star Lantern figure (see section 2).

### 1c. Gold profit per hunt in every area: beginner, recommended, endgame gear

Net gold per hunt = expected gold from catches (encounter weight x catch rate x elf gold, using the exact hunt odds) minus the price of the one bait a hunt uses. Every hunt uses one bait and the best bait is picked per area and tier (shop baits only; beginner and recommended players can only use baits up to the area's rank). Charms are left out (one-use, 25 to 90 gold each) and so are boons, events and pillage. Gear tiers are the same as 1b; for each tier the trap and base with the most net gold per hunt in that area are used. **Farm index** = endgame net gold per hunt here divided by the recommended net gold per hunt in the area the player would be progressing in (the highest-rank main area): below 100% means farming here with endgame gear pays less than hunting in the top area with recommended gear.

| Area | Rank | 1. Beginner: net gold / hunt | 2. Recommended: net gold / hunt | 3. Endgame: net gold / hunt | Farm index (endgame here vs recommended in The Brine Shelf) |
| --- | --- | --- | --- | --- | --- |
| Cookie Pantry | 1 | 10 (gold 18, Stale Cookie 8) | 10 (gold 18, Stale Cookie 8) | 24 (gold 32, Stale Cookie 8) | 1% |
| Wrapping Room | 2 | 53 (gold 77, Glitter Gumdrop 24) | 83 (gold 107, Glitter Gumdrop 24) | 95 (gold 119, Glitter Gumdrop 24) | 5% |
| Toy Workshop | 3 | 135 (gold 285, Gingersnap 150) | 201 (gold 351, Gingersnap 150) | 339 (gold 489, Gingersnap 150) | 16% |
| Reindeer Stables | 4 | 744 (gold 1194, Hay Biscuit 450) | 920 (gold 1370, Hay Biscuit 450) | 1664 (gold 2114, Hay Biscuit 450) | 79% |
| Carol Loft | 2 | 54 (gold 78, Honey Lozenge 24) | 58 (gold 82, Honey Lozenge 24) | 92 (gold 116, Honey Lozenge 24) | 4% |
| The Brine Shelf | 5 | 2105 (gold 3205, Salted Minnow-Drop 1100) | 2105 (gold 3205, Salted Minnow-Drop 1100) | 4114 (gold 5214, Salted Minnow-Drop 1100) | 195% |
| The Thermal Vents | 5 | -Infinity (gold 0, no charm 0) | -Infinity (gold 0, no charm 0) | -Infinity (gold 0, no charm 0) | -Infinity% |
| The Chime Gallery | 5 | 1703 (gold 2803, Peppermint Lozenge 1100) | 1703 (gold 2803, Peppermint Lozenge 1100) | 3780 (gold 4880, Peppermint Lozenge 1100) | 180% |
| The Snowlight Playhouse | 5 | 3240 (gold 5540, Hymn Gumdrop 2300) | 3240 (gold 5540, Hymn Gumdrop 2300) | 4873 (gold 7173, Hymn Gumdrop 2300) | 231% |
| The Sunken Bell-Vault | 5 | 841 (gold 5341, Bell-Rope Biscuit 4500) | 1618 (gold 6118, Bell-Rope Biscuit 4500) | 3678 (gold 8178, Bell-Rope Biscuit 4500) | 175% |
| Hearthfire Kitchens | 4 | 373 (gold 823, Burnt Crust 450) | 705 (gold 1155, Burnt Crust 450) | 1115 (gold 1565, Burnt Crust 450) | 53% |

### 1d. Reindeer Stables: gold per hunt with the sleigh run off and on

**Off** = hunting without starting a run (the 1c numbers). **On** = back-to-back sleigh runs: each run lasts up to 40 hunts, catches add Readiness (common +5, rare +12, miniboss +20), escapes from Bell Thief and Harness Snipper take some away, and from 50 Readiness Antler Ripper comes at weight 6. While a run is on, hunting with a budget bait lets the sleigh thief take 4000 gold on every escape (premium bait is safe), and catches pay 100% of their gold. A launch (100 Readiness) pays 8000 gold; a run that times out pays 30 gold per Readiness. Solved exactly over every Readiness and hunts-left state, with the cheapest-net bait (the same as 1c, so the bait cost is small). Left out: the launch item (silver_sleighbell), the forced Cinderhoof fight after 2 launches, pillage.

| Gear | Setup used | Gold / hunt, ride off | Gold / hunt, ride on (after thief) | On vs off | Hunts per run | Runs that launch | Net per hunt after bait (off / on) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1. Beginner | Snow Globe Prison + Yule Log Base | 1251 | 1337 | +7% | 38.6 | 21% | -749 / -663 |
| 2. Recommended | Sleigh-Bell Snapper + Gingerbread Cottage | 1370 | 14 | -99% | 37.3 | 37% | 920 / -436 |
| 3. Endgame | Twin-Seal Star-Lamp + Chime-Bell Pedestal | 2112 | 2476 | +17% | 19.1 | 100% | 1662 / 2026 |
**Cost per launch by bait.** Net per hunt on a run, the hunts a run lasts, and the gold lost per launch (negative net per hunt x hunts per run / launches per run; launch payouts are already in the net). The bait with the lower cost per launch is the better run bait.

| Gear | Bait | Setup | Net per hunt on a run | Hunts per run | Runs that launch | Gold lost per launch |
| --- | --- | --- | --- | --- | --- | --- |
| 2. Recommended | hot_cocoa | Snow Globe Prison + Gingerbread Cottage | -438 | 36.2 | 47% | 33724 |
| 2. Recommended | hay_biscuit | Sleigh-Bell Snapper + Gingerbread Cottage | -436 | 37.3 | 37% | 43838 |
| 3. Endgame | hot_cocoa | Twin-Seal Star-Lamp + Chime-Bell Pedestal | 673 | 18.4 | 100% | -12369 |
| 3. Endgame | hay_biscuit | Twin-Seal Star-Lamp + Chime-Bell Pedestal | 2026 | 19.1 | 100% | -38768 |

### 1e. Farm and push: the loop in every area

The loop (eddy, 28 Nov): **farm** a stage with its cheap bait to earn gold, **push** a boss or progress with its pricey bait (a sink: it costs more per hunt than it earns, and returns keys, crafting loot and portraits that gold cannot buy), then repeat. Numbers use Recommended gear (as 1c). Farm = best cheap `farm` bait; Push = the priciest `push` bait (crafted bait is priced at its recipe gold per bait, materials left out). **Costs scale with rank** (eddy, 28 Nov): each area's bait and gear should cost well above what the previous area earns, so an outranked farm cannot keep up. The last two columns are that check: the cheapest farm bait against the previous area's gross gold per hunt, and the intended trap's price in hunts of the previous area's income.

| Area | Stage | Gross gold / hunt (farm bait) | Farm: net gold / hunt (bait, cost) | Push: net gold / hunt (bait, cost) | Previous area earns / hunt | Farm bait cost vs previous earnings | Intended trap cost in hunts of previous area | Arrival: net / hunt with the previous area's gear | Arrival vs previous farm |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Cookie Pantry | farm | 18 | 10 (Stale Cookie 8) | -0 (Sugar Cookie 20) | - | - | - | - | - |
| Wrapping Room | sink | 107 | 83 (Glitter Gumdrop 24) | 77 (Golden Bow Bonbon 100) | 18 (Cookie Pantry) | 1.3x | 66 | 16 (gross 40) | 1.6x |
| Toy Workshop | farm | 351 | 201 (Gingersnap 150) | -145 (Peppermint Bark 450) | 107 (Wrapping Room) | 1.4x | 84 | 144 (gross 294) | 1.7x |
| Reindeer Stables | sink | 1370 | 920 (Hay Biscuit 450) | -588 (Hot Cocoa 2000) | 351 (Toy Workshop) | 1.3x | 71 | 437 (gross 887) | 2.2x |
| Carol Loft | farm | 82 | 58 (Honey Lozenge 24) | 1 (Spiced Honey Drop 75) | 18 (Cookie Pantry) | 1.3x | 66 | 23 (gross 47) | 2.3x |
| The Brine Shelf | farm | 3205 | 2105 (Salted Minnow-Drop 1100) | -1903 (Starfish Taffy 5000) | 1370 (Reindeer Stables) | 0.8x | 15 | 277 (gross 1377) | 0.3x |
| The Thermal Vents | sink | 0 | -Infinity (no charm -1) | -2017 (Spiced Kelp Chowder 6000) | 1370 (Reindeer Stables) | -0.0x | 88 | - | -Infinityx |
| The Chime Gallery | farm | 2803 | 1703 (Peppermint Lozenge 1100) | -1955 (Mulled Clove Candy 5000) | 1370 (Reindeer Stables) | 0.8x | 37 | 240 (gross 1340) | 0.3x |
| The Snowlight Playhouse | sink | 5540 | 3240 (Hymn Gumdrop 2300) | -3348 (Brass Cough-Drop 9500) | 1370 (Reindeer Stables) | 1.7x | 73 | -457 (gross 1843) | -0.5x |
| The Sunken Bell-Vault | sink | 6118 | 1618 (Bell-Rope Biscuit 4500) | -23538 (Commodore's Flare 30000) | 1370 (Reindeer Stables) | 3.3x | 88 | -3683 (gross 817) | -4.0x |
| Hearthfire Kitchens | farm | 1155 | 705 (Burnt Crust 450) | - | 351 (Toy Workshop) | 1.3x | 57 | 323 (gross 773) | 1.6x |

**Jackpot elves** (`jackpot: true`): rare elves with a low encounter weight (more with push bait) that pay far more gold than the area's usual catch, enough to feel like a leap forward or to buy part of the next area's gear. Recommended gear, best set per bait. **Share of income** = jackpot gold per hunt over the area's gross gold per hunt.

| Area | Jackpot elf | Gold per catch | Bait | Encounter | Hunts per jackpot catch | Share of income | Worth, next area's intended trap |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Cookie Pantry | Gingerbread Rascal | 150 | farm: Stale Cookie | 4.4% | 56 | 14.9% | 13% of Star Lantern |
| Cookie Pantry | Gingerbread Rascal | 150 | push: Sugar Cookie | 7.1% | 34 | 22.3% | 13% of Star Lantern |
| Wrapping Room | Glitterbug | 500 | farm: Glitter Gumdrop | 0.0% | - | 0.0% | 6% of Nutcracker Jaws |
| Wrapping Room | Glitterbug | 500 | push: Golden Bow Bonbon | 10.7% | 12 | 21.8% | 6% of Nutcracker Jaws |
| Toy Workshop | Wind-up Elf | 1500 | farm: Gingersnap | 4.7% | 28 | 15.3% | 6% of Snow Globe Prison |
| Toy Workshop | Wind-up Elf | 1500 | push: Peppermint Bark | 7.3% | 18 | 22.4% | 6% of Snow Globe Prison |
| Reindeer Stables | Carrot Crook | 5200 | farm: Hay Biscuit | 5.0% | 29 | 13.1% | 26% of Tidepool Pail |
| Reindeer Stables | Carrot Crook | 5200 | push: Hot Cocoa | 7.3% | 20 | 18.5% | 26% of Tidepool Pail |
| Carol Loft | Silver Piper | 380 | farm: Honey Lozenge | 5.1% | 28 | 16.8% | 4% of Nutcracker Jaws |
| Carol Loft | Silver Piper | 380 | push: Spiced Honey Drop | 7.9% | 18 | 23.1% | 4% of Nutcracker Jaws |
| The Brine Shelf | Pearl Diver | 15600 | farm: Salted Minnow-Drop | 3.9% | 49 | 9.9% | - |
| The Brine Shelf | Pearl Diver | 15600 | push: Starfish Taffy | 5.4% | 35 | 12.8% | - |
| The Thermal Vents | Gilded Geyser-Sprite | 22800 | push: Spiced Kelp Chowder | 5.7% | 39 | 13.4% | - |
| The Chime Gallery | Gilded Songbird-Elf | 15600 | farm: Peppermint Lozenge | 4.0% | 54 | 10.2% | - |
| The Chime Gallery | Gilded Songbird-Elf | 15600 | push: Mulled Clove Candy | 6.3% | 34 | 14.9% | - |
| The Snowlight Playhouse | Gilt-Mask Mime | 22800 | farm: Hymn Gumdrop | 3.9% | 43 | 9.6% | - |
| The Snowlight Playhouse | Gilt-Mask Mime | 22800 | push: Brass Cough-Drop | 6.0% | 28 | 13.4% | - |
| The Sunken Bell-Vault | Trench-Hoarder | 39000 | farm: Bell-Rope Biscuit | 3.7% | 68 | 9.5% | - |
| The Sunken Bell-Vault | Trench-Hoarder | 39000 | push: Commodore's Flare | 0.0% | - | 0.0% | - |
| Hearthfire Kitchens | Truffle Sniffer | 4500 | farm: Burnt Crust | 4.6% | 30 | 13.0% | 23% of Tidepool Pail |

### 2. Rare, mini boss and boss catch rates: fresh player vs endgame gear

Fresh = the best trap the player could own on entering the area, on the area's base, no charm. Endgame = best trap, base and charm of everything in the game. Best setup per elf.

| Elf | Area | Tier | Power | Fresh player | Endgame gear | Targets |
| --- | --- | --- | --- | --- | --- | --- |
| Gingerbread Rascal | Cookie Pantry | rare | 350 | 40.7% (Jack-in-the-Box + Gingerbread Slab) | 98.0% (Starlit Stocking + Yule Log Base + Resonant Pearl Charm) | - |
| Glitterbug | Wrapping Room | rare | 700 | 53.7% (Carol Horn + Candy Cane Platform) | 98.0% (Starlit Stocking + Pearl-Inlaid Coral Pedestal + Resonant Pearl Charm) | - |
| Spoolwick | Wrapping Room | miniboss | 800 | 50.2% (Carol Horn + Candy Cane Platform) | 98.0% (Constellation Wreath + Chime-Bell Pedestal + Resonant Pearl Charm) | - |
| Madame Shredwell | Wrapping Room | boss | 2900 | 29.3% (Carol Horn + Candy Cane Platform) | 96.4% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | fresh not:carol: 12.7% vs target 10.0% ok; fresh only:carol: 29.3% vs target 30.0% ok |
| Wind-up Elf | Toy Workshop | rare | 900 | 70.3% (Nutcracker Jaws + Ice Block) | 98.0% (Starlit Stocking + Pearl-Inlaid Coral Pedestal + Resonant Pearl Charm) | - |
| Hammerhand | Toy Workshop | miniboss | 1600 | 46.4% (Icicle Jar + Ice Block) | 98.0% (Frost-Chime Cornet + Chime-Bell Pedestal + Resonant Pearl Charm) | - |
| General Grimbolt | Toy Workshop | boss | 5900 | 25.0% (Nutcracker Jaws + Ice Block) | 92.9% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Carrot Crook | Reindeer Stables | rare | 2700 | 60.9% (Snow Globe Prison + Yule Log Base) | 98.0% (Frost-Chime Cornet + Chime-Bell Pedestal + Resonant Pearl Charm) | - |
| Antler Ripper | Reindeer Stables | miniboss | 5000 | 44.5% (Snow Globe Prison + Yule Log Base) | 94.0% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Cinderhoof | Reindeer Stables | boss | 20500 | 16.1% (Snow Globe Prison + Yule Log Base) | 78.9% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | endgame: 78.9% vs target 25.0% MISS |
| Silver Piper | Carol Loft | rare | 500 | 59.5% (Icicle Jar + Candy Cane Platform) | 98.0% (Starlit Stocking + Wishing Star Pedestal + Resonant Pearl Charm) | - |
| Choirmaster Hollowvoice | Carol Loft | miniboss | 1000 | 41.6% (Icicle Jar + Candy Cane Platform) | 98.0% (Tidepool Pail + Pearl-Inlaid Coral Pedestal + Resonant Pearl Charm) | - |
| Pearl Diver | The Brine Shelf | rare | 15700 | 52.3% (Tidepool Pail + Driftwood Raft) | 88.1% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Tidepool Mimic | The Brine Shelf | rare | 17400 | 49.7% (Tidepool Pail + Driftwood Raft) | 87.0% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Lantern-Jelly Herald | The Brine Shelf | rare | 18200 | 42.9% (Tidepool Pail + Driftwood Raft) | 83.6% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Rime-Shark Skiff | The Brine Shelf | rare | 21700 | 32.9% (Tidepool Pail + Driftwood Raft) | 76.9% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Squall-Caller Pip | The Brine Shelf | miniboss | 26000 | 28.7% (Tidepool Pail + Driftwood Raft) | 73.5% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Lady Rime-Tide | The Brine Shelf | boss | 84000 | 11.0% (Tidepool Pail + Driftwood Raft) | 46.1% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Gilded Geyser-Sprite | The Thermal Vents | rare | 45000 | 40.7% (Bathysphere Crusher + Pearl-Inlaid Coral Pedestal) | 72.0% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Coolant Hermit | The Thermal Vents | rare | 50000 | 38.2% (Bathysphere Crusher + Pearl-Inlaid Coral Pedestal) | 69.8% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Sulfur Alchemist | The Thermal Vents | rare | 55000 | 31.4% (Bathysphere Crusher + Pearl-Inlaid Coral Pedestal) | 63.2% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Magma-Diver Bell | The Thermal Vents | rare | 58000 | 28.2% (Bathysphere Crusher + Pearl-Inlaid Coral Pedestal) | 59.6% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Boil-Boss Barnaby | The Thermal Vents | miniboss | 75000 | 24.8% (Bathysphere Crusher + Pearl-Inlaid Coral Pedestal) | 55.7% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Baron Slagfrost | The Thermal Vents | boss | 103000 | 17.7% (Bathysphere Crusher + Pearl-Inlaid Coral Pedestal) | 45.3% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Gilded Songbird-Elf | The Chime Gallery | rare | 14000 | 46.2% (Tinsel Trumpet + Resonant Soundboard) | 84.7% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Glass-Harmonica Imp | The Chime Gallery | rare | 15500 | 43.5% (Tinsel Trumpet + Resonant Soundboard) | 86.8% (Twin-Seal Star-Lamp + Chime-Bell Pedestal + Steam-Core Charm) | - |
| Grand Finale Prima | The Chime Gallery | rare | 18600 | 38.8% (Tinsel Trumpet + Resonant Soundboard) | 80.6% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Bell-Ringer Bellows | The Chime Gallery | miniboss | 18000 | 38.1% (Tinsel Trumpet + Resonant Soundboard) | 81.1% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Dame Featherfrost | The Chime Gallery | boss | 64000 | 14.2% (Tinsel Trumpet + Resonant Soundboard) | 54.5% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Gilt-Mask Mime | The Snowlight Playhouse | rare | 13750 | 60.2% (Frost-Chime Cornet + Chime-Bell Pedestal) | 85.0% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Trapdoor Tumbler | The Snowlight Playhouse | rare | 16750 | 54.8% (Frost-Chime Cornet + Chime-Bell Pedestal) | 82.2% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Curtain-Call Cherub | The Snowlight Playhouse | rare | 15300 | 52.3% (Frost-Chime Cornet + Chime-Bell Pedestal) | 80.8% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Marquee Seraph | The Snowlight Playhouse | rare | 18300 | 42.5% (Frost-Chime Cornet + Chime-Bell Pedestal) | 78.3% (Twin-Seal Star-Lamp + Chime-Bell Pedestal + Steam-Core Charm) | - |
| Understudy Mumblesnow | The Snowlight Playhouse | miniboss | 18800 | 49.5% (Frost-Chime Cornet + Chime-Bell Pedestal) | 80.4% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Diva Glacianne | The Snowlight Playhouse | boss | 80000 | 17.8% (Frost-Chime Cornet + Chime-Bell Pedestal) | 48.9% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Trench-Hoarder | The Sunken Bell-Vault | rare | 58000 | 38.9% (Bathysphere Crusher + Diving Bell Plinth) | 66.6% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Whirlpool Kelpie-Imp | The Sunken Bell-Vault | rare | 70900 | 36.7% (Bathysphere Crusher + Diving Bell Plinth) | 64.4% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Drowned Carillonneur | The Sunken Bell-Vault | rare | 70900 | 27.5% (Sleigh-Bell Carillon + Diving Bell Plinth) | 51.7% (Twin-Seal Star-Lamp + Chime-Bell Pedestal + Steam-Core Charm) | - |
| Abyssal Crown-Crab | The Sunken Bell-Vault | rare | 60000 | 29.8% (Bathysphere Crusher + Diving Bell Plinth) | 57.0% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Admiral Undertow | The Sunken Bell-Vault | miniboss | 102000 | 26.5% (Bathysphere Crusher + Diving Bell Plinth) | 53.0% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Commodore Gleamtusk | The Sunken Bell-Vault | boss | 176000 | 17.2% (Bathysphere Crusher + Diving Bell Plinth) | 39.5% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Truffle Sniffer | Hearthfire Kitchens | rare | 3000 | 52.4% (Cast-Iron Ember Pan + Yule Log Base) | 98.0% (Sleigh-Bell Carillon + Pearl-Inlaid Coral Pedestal + Resonant Pearl Charm) | - |
| Ladleby Brothwell, the Saucier | Hearthfire Kitchens | miniboss | 5000 | 39.1% (Cast-Iron Ember Pan + Yule Log Base) | 94.0% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Tilda Sugarsnap, the Pastry Hand | Hearthfire Kitchens | miniboss | 6500 | 33.0% (Cast-Iron Ember Pan + Yule Log Base) | 92.3% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Grubb Spitturn, the Roastmaster | Hearthfire Kitchens | miniboss | 8000 | 28.6% (Cast-Iron Ember Pan + Yule Log Base) | 90.6% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Pepperina Snuffwick, the Spice Keeper | Hearthfire Kitchens | miniboss | 10000 | 24.2% (Cast-Iron Ember Pan + Yule Log Base) | 88.5% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Old Frostfin, the Cold-Store Keeper | Hearthfire Kitchens | miniboss | 12500 | 33.7% (Cast-Iron Ember Pan + Yule Log Base) | 86.1% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |
| Head Chef Sootsimmer | Hearthfire Kitchens | boss | 22000 | 12.6% (Cast-Iron Ember Pan + Yule Log Base) | 77.7% (Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm) | - |

### 3. Cheese check: fresh gear that outclasses the area's intended gear

| Area | Other trap the player may own | Commons caught | vs intended gear (pts) | Status |
| --- | --- | --- | --- | --- |
| Cookie Pantry | Starlit Stocking (starlight) | 56.7% | -17.5 | ok |
| Wrapping Room | Starlit Stocking (starlight) | 45.6% | -18.3 | ok |
| Wrapping Room | Jack-in-the-Box (clockwork) | 44.1% | -19.8 | ok |
| Wrapping Room | Icicle Jar (frost) | 68.4% | +4.6 | ok |
| Wrapping Room | Carol Horn (carol) | 67.2% | +3.3 | ok |
| Toy Workshop | Starlit Stocking (starlight) | 28.2% | -29.1 | ok |
| Toy Workshop | Jack-in-the-Box (clockwork) | 35.6% | -21.7 | ok |
| Toy Workshop | Star Lantern (starlight) | 39.0% | -18.3 | ok |
| Toy Workshop | Icicle Jar (frost) | 38.0% | -19.3 | ok |
| Toy Workshop | Carol Horn (carol) | 42.8% | -14.5 | ok |
| Reindeer Stables | Jack-in-the-Box (clockwork) | 27.8% | -28.2 | ok |
| Reindeer Stables | Star Lantern (starlight) | 23.6% | -32.4 | ok |
| Reindeer Stables | Icicle Jar (frost) | 39.0% | -17.1 | ok |
| Reindeer Stables | Carol Horn (carol) | 33.2% | -22.8 | ok |
| Reindeer Stables | Nutcracker Jaws (clockwork) | 41.4% | -14.6 | ok |
| Reindeer Stables | Constellation Wreath (starlight) | 38.7% | -17.3 | ok |
| Carol Loft | Starlit Stocking (starlight) | 54.5% | -24.1 | ok |
| The Brine Shelf | Snow Globe Prison (frost) | 22.7% | -29.2 | ok |
| The Brine Shelf | Sleigh-Bell Snapper (clockwork) | 27.1% | -24.8 | ok |
| The Thermal Vents | Snow Globe Prison (frost) | 5.1% | -35.2 | ok |
| The Thermal Vents | Tidepool Pail (tide) | 28.3% | -12.0 | ok |
| The Thermal Vents | Whirlpool Bell (tide) | 24.3% | -16.0 | ok |
| The Chime Gallery | Snow Globe Prison (frost) | 15.7% | -32.5 | ok |
| The Chime Gallery | Carol Horn (carol) | 24.0% | -24.2 | ok |
| The Snowlight Playhouse | Tinsel Trumpet (carol) | 49.7% | -13.7 | ok |
| Hearthfire Kitchens | Jack-in-the-Box (clockwork) | 29.7% | -23.1 | ok |
| Hearthfire Kitchens | Star Lantern (starlight) | 32.6% | -20.2 | ok |
| Hearthfire Kitchens | Icicle Jar (frost) | 26.5% | -26.4 | ok |
| Hearthfire Kitchens | Carol Horn (carol) | 33.8% | -19.1 | ok |
| Hearthfire Kitchens | Nutcracker Jaws (clockwork) | 43.3% | -9.5 | ok |
| Hearthfire Kitchens | Constellation Wreath (starlight) | 50.4% | -2.5 | FLAG |
| Hearthfire Kitchens | Snow Globe Prison (frost) | 41.8% | -11.1 | ok |

### 4. Traps: does each one have a niche?

Niche = elves it catches best of all traps of its own rank or lower, using the best base of that rank or lower. A trap with no niche is dominated by something cheaper or earlier.

| Trap | Type | Rank | Price | Elves where best of its tier | Elves where best at endgame | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Starlit Stocking | starlight | 1 | crafted/start | 5 of 83 | 0 of 83 | starter |
| Jack-in-the-Box | clockwork | 1 | 300 | 36 of 83 | 0 of 83 | ok |
| Star Lantern | starlight | 2 | 1200 | 0 of 78 | 0 of 83 | FLAG |
| Carol Horn | carol | 2 | crafted/start | 36 of 78 | 0 of 83 | ok |
| Icicle Jar | frost | 2 | 3000 | 11 of 78 | 0 of 83 | ok |
| Nutcracker Jaws | clockwork | 3 | 9000 | 8 of 67 | 0 of 83 | ok |
| Constellation Wreath | starlight | 3 | crafted/start | 35 of 67 | 0 of 83 | ok |
| Snow Globe Prison | frost | 4 | 25000 | 0 of 61 | 0 of 83 | FLAG |
| Sleigh-Bell Snapper | clockwork | 4 | crafted/start | 0 of 61 | 0 of 83 | FLAG |
| Tidepool Pail | tide | 4 | crafted/start | 60 of 61 | 0 of 83 | ok |
| Whirlpool Bell | tide | 5 | 55000 | 0 of 44 | 0 of 83 | FLAG |
| Tinsel Trumpet | carol | 5 | 50000 | 0 of 44 | 0 of 83 | FLAG |
| Bathysphere Crusher | tide | 5 | crafted/start | 0 of 44 | 0 of 83 | FLAG |
| Frost-Chime Cornet | carol | 5 | crafted/start | 0 of 44 | 0 of 83 | FLAG |
| Boilerheart Geyser | tide | 5 | crafted/start | 35 of 44 | 43 of 83 | ok |
| Sleigh-Bell Carillon | carol | 5 | crafted/start | 0 of 44 | 0 of 83 | FLAG |
| Lighthouse Lantern | starlight | 5 | crafted/start | 0 of 44 | 0 of 83 | FLAG |
| Pressure-Lamp | starlight | 5 | crafted/start | 0 of 44 | 0 of 83 | FLAG |
| Choir-Lamp | starlight | 5 | crafted/start | 0 of 44 | 0 of 83 | FLAG |
| Twin-Seal Star-Lamp | starlight | 5 | crafted/start | 8 of 44 | 7 of 83 | ok |
| Cast-Iron Ember Pan | hearthfire | 4 | 20000 | 0 of 61 | 0 of 83 | FLAG |
| Hearthfire Range | hearthfire | 4 | crafted/start | 1 of 61 | 0 of 83 | ok |

### 5. Gear value: how much does each trap and base add, and what does it cost?

Gain = mean change in catch rate (best setup per elf) from owning the item, over **mini bosses and bosses** and over **all elves**, in areas of the item's rank or higher. "On arrival" counts only gear of its own rank or lower; "lasting" counts everything in the game. Cost = gold plus crafting materials.

| Item | Kind | Rank | Cost | On arrival: bosses / all (pts) | Lasting: bosses / all (pts) | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Jack-in-the-Box | trap | 1 | 300 gold | +0.0 / +12.9 | +0.0 / +0.0 | replaced later |
| Star Lantern | trap | 2 | 1,200 gold | +0.2 / +0.1 | +0.0 / +0.0 | FLAG: no value |
| Carol Horn | trap | 2 | 600 gold + 6 materials | +9.9 / +3.5 | +0.0 / +0.0 | replaced later |
| Icicle Jar | trap | 2 | 3,000 gold | +0.0 / +0.1 | +0.0 / +0.0 | FLAG: no value |
| Nutcracker Jaws | trap | 3 | 9,000 gold | +1.6 / +0.7 | +0.0 / +0.0 | FLAG: no value |
| Constellation Wreath | trap | 3 | 6,000 gold + 5 materials | +1.8 / +3.4 | +0.0 / +0.0 | replaced later |
| Snow Globe Prison | trap | 4 | 25,000 gold | +0.0 / +0.0 | +0.0 / +0.0 | FLAG: no value |
| Sleigh-Bell Snapper | trap | 4 | 15,000 gold + 5 materials | +0.0 / +0.0 | +0.0 / +0.0 | FLAG: no value |
| Tidepool Pail | trap | 4 | 20,000 gold + 6 materials | +10.8 / +11.4 | +0.0 / +0.0 | replaced later |
| Whirlpool Bell | trap | 5 | 55,000 gold | +0.0 / +0.0 | +0.0 / +0.0 | FLAG: no value |
| Tinsel Trumpet | trap | 5 | 50,000 gold | +0.0 / +0.0 | +0.0 / +0.0 | FLAG: no value |
| Bathysphere Crusher | trap | 5 | 120,000 gold + 7 materials | +0.0 / +0.0 | +0.0 / +0.0 | FLAG: no value |
| Frost-Chime Cornet | trap | 5 | 100,000 gold + 17 materials | +0.0 / +0.0 | +0.0 / +0.0 | FLAG: no value |
| Boilerheart Geyser | trap | 5 | 200,000 gold + 32 materials | +10.4 / +6.8 | +10.4 / +6.8 | ok |
| Sleigh-Bell Carillon | trap | 5 | 200,000 gold + 15 materials | +0.0 / +0.0 | +0.0 / +0.0 | FLAG: no value |
| Lighthouse Lantern | trap | 5 | 150,000 gold + 25 materials | +0.0 / +0.0 | +0.0 / +0.0 | FLAG: no value |
| Pressure-Lamp | trap | 5 | 400,000 gold + 12 materials | +0.0 / +0.0 | +0.0 / +0.0 | FLAG: no value |
| Choir-Lamp | trap | 5 | 400,000 gold + 13 materials | +0.0 / +0.0 | +0.0 / +0.0 | FLAG: no value |
| Twin-Seal Star-Lamp | trap | 5 | 900,000 gold + 19 materials | +0.0 / +0.6 | +0.0 / +0.6 | FLAG: no value |
| Cast-Iron Ember Pan | trap | 4 | 20,000 gold | +0.0 / +0.0 | +0.0 / +0.0 | FLAG: no value |
| Hearthfire Range | trap | 4 | 40,000 gold + 12 materials | +0.8 / +0.4 | +0.0 / +0.0 | FLAG: no value |
| Gingerbread Slab | base | 1 | 500 gold | +0.0 / +9.1 | +0.0 / +0.0 | replaced later |
| Candy Cane Platform | base | 2 | 2,500 gold | +0.0 / +0.0 | +0.0 / +0.0 | FLAG: no value |
| Ice Block | base | 3 | 8,000 gold | +0.0 / +0.0 | +0.0 / +0.0 | FLAG: no value |
| Yule Log Base | base | 3 | 4,000 gold + 6 materials | +5.6 / +6.4 | +0.0 / +0.0 | replaced later |
| Toffee Anvil (Bosses and mini bosses) | base | 2 | 3,500 gold | +2.6 / +1.0 | +0.0 / +0.0 | FLAG: no value |
| Chestnut Brazier (Cheap bait) | base | 2 | 3,500 gold | +0.0 / +0.0 | +0.0 / +0.0 | FLAG: no value |
| Wishbone Plinth (Catching common elves) | base | 2 | 4,500 gold | +0.0 / +4.7 | +0.0 / +0.0 | replaced later |
| Sleigh Runner (Bosses, best with Clockwork traps) | base | 4 | 12,000 gold + 4 materials | +1.1 / +0.5 | +0.0 / +0.0 | FLAG: no value |
| Gingerbread Cottage (Cheap bait, best with Frost traps) | base | 4 | 8,000 gold + 6 materials | +1.9 / +1.2 | +0.0 / +0.0 | FLAG: no value |
| Wishing Star Pedestal (Elves that resist your trap, best with Starlight and Carol traps) | base | 4 | 12,000 gold + 7 materials | +0.0 / +0.9 | +0.0 / +0.0 | FLAG: no value |
| Driftwood Raft (Cheap bait) | base | 5 | 30,000 gold | +0.0 / +0.0 | +0.0 / +0.0 | FLAG: no value |
| Pearl-Inlaid Coral Pedestal (Catching commons, best with Tide traps) | base | 5 | 70,000 gold + 17 materials | +0.0 / +0.0 | +0.0 / +0.0 | FLAG: no value |
| Diving Bell Plinth (Bosses and mini bosses, best with Tide traps) | base | 5 | 100,000 gold + 22 materials | +1.9 / +1.1 | +1.9 / +1.1 | FLAG: no value |
| Resonant Soundboard (Luck and Cheer, best with Carol traps) | base | 5 | 30,000 gold | +0.0 / +0.0 | +0.0 / +0.0 | FLAG: no value |
| Chime-Bell Pedestal (Elves that resist your trap, best with Carol and Starlight traps) | base | 5 | 90,000 gold + 7 materials | +0.0 / +0.2 | +0.0 / +0.2 | FLAG: no value |

### 6. Charms: what a catch charm adds on top of the best setup

| Charm | Stats | Price | Commons (pts) | Mini bosses and bosses (pts) | All elves (pts) | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Mistletoe Charm | 0 power / 0% / 4 luck | 30 | +0.3 | +0.1 | +0.2 | FLAG: negligible |
| Wind-up Key Charm | 0 power / +35% / 0 luck | 60 | +2.2 | +4.0 | +3.2 | ok |
| Clam-Shell Ward | 0 power / 0% / 4 luck | null | +0.3 | +0.1 | +0.2 | FLAG: negligible |
| Pressure-Valve Charm | 0 power / +10% / 5 luck | null | +1.1 | +1.4 | +1.3 | ok |
| Star-Chime Charm | 0 power / +20% / 4 luck | null | +1.7 | +2.5 | +2.1 | ok |
| Tuning-Fork Charm | 0 power / +20% / 4 luck | null | +1.7 | +2.5 | +2.1 | ok |
| Steam-Core Charm | 0 power / +50% / 0 luck | null | +2.9 | +5.4 | +4.3 | ok |
| Abyssal Pearl Charm | 0 power / 0% / 5 luck | null | +0.4 | +0.1 | +0.3 | FLAG: negligible |
| Resonant Pearl Charm | 0 power / 0% / 10 luck | null | +1.7 | +2.1 | +1.9 | ok |

Allure and Cheer charms (Jingle Bell, Cheer charms) do not change catch chance and are not measured here.

### 7. Top setups in each area (commons, every trap x base x charm)

| Area | Top 3 for commons |
| --- | --- |
| Cookie Pantry | Starlit Stocking + Cardboard Box + Resonant Pearl Charm 98.0%<br>Starlit Stocking + Gingerbread Slab + Resonant Pearl Charm 98.0%<br>Starlit Stocking + Candy Cane Platform + Resonant Pearl Charm 98.0% |
| Wrapping Room | Starlit Stocking + Yule Log Base + Resonant Pearl Charm 98.0%<br>Starlit Stocking + Wishbone Plinth + Resonant Pearl Charm 98.0%<br>Starlit Stocking + Gingerbread Cottage + Resonant Pearl Charm 98.0% |
| Toy Workshop | Starlit Stocking + Chime-Bell Pedestal + Resonant Pearl Charm 98.0%<br>Jack-in-the-Box + Pearl-Inlaid Coral Pedestal + Resonant Pearl Charm 98.0%<br>Jack-in-the-Box + Chime-Bell Pedestal + Resonant Pearl Charm 98.0% |
| Reindeer Stables | Whirlpool Bell + Chime-Bell Pedestal + Resonant Pearl Charm 98.0%<br>Tinsel Trumpet + Pearl-Inlaid Coral Pedestal + Resonant Pearl Charm 98.0%<br>Tinsel Trumpet + Chime-Bell Pedestal + Resonant Pearl Charm 98.0% |
| Carol Loft | Starlit Stocking + Gingerbread Slab + Resonant Pearl Charm 98.0%<br>Starlit Stocking + Candy Cane Platform + Resonant Pearl Charm 98.0%<br>Starlit Stocking + Ice Block + Resonant Pearl Charm 98.0% |
| The Brine Shelf | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm 87.4%<br>Boilerheart Geyser + Pearl-Inlaid Coral Pedestal + Steam-Core Charm 87.3%<br>Boilerheart Geyser + Chime-Bell Pedestal + Steam-Core Charm 86.7% |
| The Thermal Vents | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm 70.7%<br>Boilerheart Geyser + Pearl-Inlaid Coral Pedestal + Steam-Core Charm 69.4%<br>Boilerheart Geyser + Diving Bell Plinth + Wind-up Key Charm 68.6% |
| The Chime Gallery | Twin-Seal Star-Lamp + Chime-Bell Pedestal + Steam-Core Charm 86.3%<br>Twin-Seal Star-Lamp + Chime-Bell Pedestal + Resonant Pearl Charm 85.9%<br>Twin-Seal Star-Lamp + Chime-Bell Pedestal + Star-Chime Charm 85.2% |
| The Snowlight Playhouse | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm 84.2%<br>Boilerheart Geyser + Pearl-Inlaid Coral Pedestal + Steam-Core Charm 84.1%<br>Boilerheart Geyser + Chime-Bell Pedestal + Steam-Core Charm 83.6% |
| The Sunken Bell-Vault | Boilerheart Geyser + Diving Bell Plinth + Steam-Core Charm 61.9%<br>Twin-Seal Star-Lamp + Chime-Bell Pedestal + Steam-Core Charm 61.0%<br>Boilerheart Geyser + Pearl-Inlaid Coral Pedestal + Steam-Core Charm 60.4% |
| Hearthfire Kitchens | Whirlpool Bell + Chime-Bell Pedestal + Resonant Pearl Charm 98.0%<br>Tinsel Trumpet + Pearl-Inlaid Coral Pedestal + Resonant Pearl Charm 98.0%<br>Tinsel Trumpet + Chime-Bell Pedestal + Resonant Pearl Charm 98.0% |

### 8. Elf Guilds: maxed builds

Guild perks are permanent, so they count in a Boss Duel and belong in the gear baseline. **Tinkers level 10** = the focus bench of the trap's type at level 10 (+15% power, x1.1 vs mini bosses, +5% vs bosses, resistance eased on bosses) and the best of every trap *and* its master variant (+35% power, +2 luck). The "too easy" band is the tier's `endgameMax` from thresholds.json. **Provisioners level 10** keeps 25% of push bait on a miss: with it, every push bait in every area must still net below zero gold per hunt (eddy, 30 Nov), so a push never turns into a farm.

| Area | Elf | Tier | Endgame, no guild | Endgame, Tinkers 10 + masters | Too-easy line | Status | Best setup |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Wrapping Room | Spoolwick | miniboss | 98.0% | 98.0% | 90.0% | TOO EASY | Constellation Wreath + Chime-Bell Pedestal + Resonant Pearl Charm |
| Wrapping Room | Madame Shredwell | boss | 96.4% | 97.7% | 60.0% | TOO EASY | Furnace-Heart Geyser + Diving Bell Plinth + Steam-Core Charm |
| Toy Workshop | Hammerhand | miniboss | 98.0% | 98.0% | 90.0% | TOO EASY | Frost-Chime Cornet + Chime-Bell Pedestal + Resonant Pearl Charm |
| Toy Workshop | General Grimbolt | boss | 92.9% | 95.4% | 60.0% | TOO EASY | Furnace-Heart Geyser + Diving Bell Plinth + Steam-Core Charm |
| Reindeer Stables | Antler Ripper | miniboss | 94.0% | 96.3% | 90.0% | TOO EASY | Furnace-Heart Geyser + Diving Bell Plinth + Steam-Core Charm |
| Reindeer Stables | Cinderhoof | boss | 78.9% | 85.6% | 60.0% | TOO EASY | Furnace-Heart Geyser + Diving Bell Plinth + Steam-Core Charm |
| Carol Loft | Choirmaster Hollowvoice | miniboss | 98.0% | 98.0% | 90.0% | TOO EASY | Tidepool Pail + Pearl-Inlaid Coral Pedestal + Resonant Pearl Charm |
| The Brine Shelf | Squall-Caller Pip | miniboss | 73.5% | 88.0% | 90.0% | ok | Furnace-Heart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Brine Shelf | Lady Rime-Tide | boss | 46.1% | 68.4% | 60.0% | TOO EASY | Furnace-Heart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Thermal Vents | Boil-Boss Barnaby | miniboss | 55.7% | 71.8% | 90.0% | ok | Furnace-Heart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Thermal Vents | Baron Slagfrost | boss | 45.3% | 63.9% | 60.0% | TOO EASY | Furnace-Heart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Chime Gallery | Bell-Ringer Bellows | miniboss | 81.1% | 87.7% | 90.0% | ok | Furnace-Heart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Chime Gallery | Dame Featherfrost | boss | 54.5% | 65.5% | 60.0% | TOO EASY | Furnace-Heart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Snowlight Playhouse | Understudy Mumblesnow | miniboss | 80.4% | 87.2% | 90.0% | ok | Furnace-Heart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Snowlight Playhouse | Diva Glacianne | boss | 48.9% | 60.3% | 60.0% | ok | Furnace-Heart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Sunken Bell-Vault | Admiral Undertow | miniboss | 53.0% | 65.2% | 90.0% | ok | Furnace-Heart Geyser + Diving Bell Plinth + Steam-Core Charm |
| The Sunken Bell-Vault | Commodore Gleamtusk | boss | 39.5% | 50.8% | 60.0% | ok | Furnace-Heart Geyser + Diving Bell Plinth + Steam-Core Charm |
| Hearthfire Kitchens | Ladleby Brothwell, the Saucier | miniboss | 94.0% | 96.3% | 90.0% | TOO EASY | Furnace-Heart Geyser + Diving Bell Plinth + Steam-Core Charm |
| Hearthfire Kitchens | Tilda Sugarsnap, the Pastry Hand | miniboss | 92.3% | 95.2% | 90.0% | TOO EASY | Furnace-Heart Geyser + Diving Bell Plinth + Steam-Core Charm |
| Hearthfire Kitchens | Grubb Spitturn, the Roastmaster | miniboss | 90.6% | 94.2% | 90.0% | TOO EASY | Furnace-Heart Geyser + Diving Bell Plinth + Steam-Core Charm |
| Hearthfire Kitchens | Pepperina Snuffwick, the Spice Keeper | miniboss | 88.5% | 92.8% | 90.0% | TOO EASY | Furnace-Heart Geyser + Diving Bell Plinth + Steam-Core Charm |
| Hearthfire Kitchens | Old Frostfin, the Cold-Store Keeper | miniboss | 86.1% | 91.1% | 90.0% | ok | Furnace-Heart Geyser + Diving Bell Plinth + Steam-Core Charm |
| Hearthfire Kitchens | Head Chef Sootsimmer | boss | 77.7% | 84.7% | 60.0% | TOO EASY | Furnace-Heart Geyser + Diving Bell Plinth + Steam-Core Charm |
| Area | Push bait | Bait gold | Gold per hunt (Recommended) | Net, no guild | Net, Provisioners 10 | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Cookie Pantry | Sugar Cookie | 20 | 25 | 5 | 6 | already positive |
| Cookie Pantry | Fruitcake | 20 | 28 | 8 | 8 | already positive |
| Wrapping Room | Ribbon Candy | 30 | 249 | 219 | 220 | already positive |
| Wrapping Room | Golden Bow Bonbon | 100 | 201 | 101 | 113 | already positive |
| Toy Workshop | Peppermint Bark | 450 | 400 | -50 | -23 | ok |
| Reindeer Stables | Hot Cocoa | 2000 | 1559 | -441 | -289 | ok |
| Reindeer Stables | Gilded Cocoa | 1000 | 1732 | 732 | 808 | already positive |
| Carol Loft | Spiced Honey Drop | 75 | 99 | 24 | 27 | already positive |
| The Brine Shelf | Starfish Taffy | 5000 | 3973 | -1027 | -487 | ok |
| The Thermal Vents | Spiced Kelp Chowder | 6000 | 5070 | -930 | -171 | ok |
| The Thermal Vents | Salted Brine-Broth | 2800 | 5956 | 3156 | 3516 | already positive |
| The Thermal Vents | Scalding Cinder-Lure | 0 | 9710 | 9710 | 9710 | already positive |
| The Chime Gallery | Mulled Clove Candy | 5000 | 3172 | -1828 | -1189 | ok |
| The Chime Gallery | Spiced Throat-Drop | 0 | 4224 | 4224 | 4224 | already positive |
| The Chime Gallery | Silver-Tongue Lozenge | 0 | 2972 | 2972 | 2972 | already positive |
| The Snowlight Playhouse | Brass Cough-Drop | 9500 | 6346 | -3154 | -2276 | ok |
| The Snowlight Playhouse | Prompter's Cue Card | 0 | 7993 | 7993 | 7993 | already positive |
| The Snowlight Playhouse | Royal Command Invitation | 0 | 5508 | 5508 | 5508 | already positive |
| The Sunken Bell-Vault | Pearl Barnacle Bun | 18000 | 7088 | -10912 | -8205 | ok |
| The Sunken Bell-Vault | Silk-Ribbon Sweetbread | 8400 | 8474 | 74 | 1347 | already positive |
| The Sunken Bell-Vault | Brass Ship's Whistle | 0 | 7780 | 7780 | 7780 | already positive |
| The Sunken Bell-Vault | Commodore's Flare | 30000 | 9719 | -20281 | -14183 | ok |

### 9. Act II trap ladders: commons catch rate by phase

Every trap of a line against the area's commons (weighted by encounter weight) in every phase, with the area's loop applied: the imp power lift of the tide, pressure band, billing or dive depth, and the Starlight dive bonus. Gear is the trap on the line's base for that area (see `ladder` in thresholds.json), no charm, so the only thing that changes down a row is the trap. Rules (eddy, 1 Dec): each step up the ladder must add at least `minGap` points on commons, and every trap must catch less as the loop climbs (tide, pressure, billing, depth). A tier with two traps (the two route lamps) is judged by its weaker and stronger trap.


**Tide traps**

| Area | Phase | Whirlpool Bell | Tidepool Pail | Bathysphere Crusher | Boilerheart Geyser | Step gaps (points) | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| The Brine Shelf | Low Tide | 46.9% | 51.9% | 64.4% | 80.6% | +5.0 / +12.5 / +16.2 | under |
| The Brine Shelf | Rising Tide | 41.2% | 46.2% | 59.0% | 76.8% | +4.9 / +12.8 / +17.8 | under |
| The Brine Shelf | High Tide | 35.3% | 40.0% | 52.8% | 72.0% | +4.7 / +12.8 / +19.2 | under |
| The Thermal Vents | Simmering | 24.3% | 28.3% | 40.3% | 61.2% | +4.1 / +12.0 / +20.8 | under |
| The Thermal Vents | Pressurized | 20.7% | 24.4% | 35.5% | 56.3% | +3.7 / +11.2 / +20.7 | under |
| The Thermal Vents | Critical Boil | 19.1% | 22.5% | 33.2% | 53.7% | +3.5 / +10.7 / +20.5 | under |

**Carol traps**

| Area | Phase | Tinsel Trumpet | Frost-Chime Cornet | Sleigh-Bell Carillon | Step gaps (points) | Status |
| --- | --- | --- | --- | --- | --- | --- |
| The Chime Gallery | Gallery | 48.2% | 61.2% | 72.7% | +13.0 / +11.5 | ok |
| The Snowlight Playhouse | Opening Act | 49.7% | 63.4% | 75.0% | +13.7 / +11.6 | ok |
| The Snowlight Playhouse | Supporting Act | 44.4% | 58.1% | 70.3% | +13.7 / +12.2 | ok |
| The Snowlight Playhouse | Headliner | 39.2% | 52.6% | 65.1% | +13.4 / +12.6 | ok |

**Starlight traps**

| Area | Phase | Lighthouse Lantern | Choir-Lamp | Pressure-Lamp | Twin-Seal Star-Lamp | Step gaps (points) | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| The Sunken Bell-Vault | Depth 1 | 32.9% | 46.0% | 46.0% | 57.9% | +13.1 / +11.8 | ok |
| The Sunken Bell-Vault | Depth 2 | 30.8% | 43.5% | 43.6% | 55.4% | +12.7 / +11.8 | ok |
| The Sunken Bell-Vault | Depth 3 | 28.9% | 41.3% | 41.4% | 53.1% | +12.4 / +11.7 | ok |
| The Sunken Bell-Vault | Depth 4 | 26.9% | 38.9% | 39.1% | 50.7% | +11.9 / +11.6 | ok |
| The Sunken Bell-Vault | Depth 5 | 25.1% | 36.6% | 36.9% | 48.2% | +11.5 / +11.4 | ok |

With the Wind-up Key Charm (the Recommended charm), for reference. Only the no-charm table is flagged.


**Tide traps** with charm

| Area | Phase | Whirlpool Bell | Tidepool Pail | Bathysphere Crusher | Boilerheart Geyser | Step gaps (points) | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| The Brine Shelf | Low Tide | 54.0% | 59.0% | 70.8% | 84.8% | +5.0 / +11.8 / +14.0 | under |
| The Brine Shelf | Rising Tide | 48.2% | 53.3% | 65.8% | 81.6% | +5.1 / +12.5 / +15.8 | under |
| The Brine Shelf | High Tide | 42.0% | 47.0% | 60.0% | 77.6% | +5.1 / +12.9 / +17.6 | under |
| The Thermal Vents | Simmering | 29.1% | 33.7% | 46.8% | 67.3% | +4.7 / +13.0 / +20.6 | under |
| The Thermal Vents | Pressurized | 25.0% | 29.3% | 41.8% | 62.7% | +4.3 / +12.4 / +21.0 | under |
| The Thermal Vents | Critical Boil | 23.1% | 27.2% | 39.3% | 60.3% | +4.1 / +12.0 / +21.0 | under |

**Carol traps** with charm

| Area | Phase | Tinsel Trumpet | Frost-Chime Cornet | Sleigh-Bell Carillon | Step gaps (points) | Status |
| --- | --- | --- | --- | --- | --- | --- |
| The Chime Gallery | Gallery | 54.1% | 66.8% | 77.3% | +12.7 / +10.5 | ok |
| The Snowlight Playhouse | Opening Act | 55.0% | 68.5% | 79.1% | +13.4 / +10.7 | ok |
| The Snowlight Playhouse | Supporting Act | 49.8% | 63.5% | 74.9% | +13.7 / +11.5 | ok |
| The Snowlight Playhouse | Headliner | 44.4% | 58.2% | 70.3% | +13.7 / +12.1 | ok |

**Starlight traps** with charm

| Area | Phase | Lighthouse Lantern | Choir-Lamp | Pressure-Lamp | Twin-Seal Star-Lamp | Step gaps (points) | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| The Sunken Bell-Vault | Depth 1 | 38.5% | 52.1% | 52.3% | 63.8% | +13.6 / +11.5 | ok |
| The Sunken Bell-Vault | Depth 2 | 36.2% | 49.5% | 49.9% | 61.5% | +13.3 / +11.6 | ok |
| The Sunken Bell-Vault | Depth 3 | 34.2% | 47.2% | 47.7% | 59.3% | +13.1 / +11.6 | ok |
| The Sunken Bell-Vault | Depth 4 | 32.0% | 44.7% | 45.3% | 56.9% | +12.7 / +11.6 | ok |
| The Sunken Bell-Vault | Depth 5 | 30.0% | 42.3% | 42.9% | 54.5% | +12.4 / +11.6 | ok |
<!-- balance:generated:end -->

# Simulation history

Written for eddy. Findings and recommendations first, numbers second. Report 1 used `npm run simulate -- --players 1000 --seeds 5` (5,000 virtual hunters). Report 2 uses 1,000 players, seed 1 per scenario (eddy asked to cut the run time); the baseline there is 1,286 against 1,291 above, so the two agree within 0.5%. Tuning is a separate task: nothing in `content/` changed.

**Standard game-length metrics (eddy, 27 Nov): every report states both.** (1) Median hunts to rank 5. (2) Hunts to catch every elf, 100% of the Naughty List portraits, Carol Loft and bosses included. The simulator prints both at the top of every run, with the mean, p10, p90 and the share of players who finish (cap 20,000 hunts, `--max-collect-hunts`).

### Gate retune note (1 Dec, no simulation)

eddy asked for the rank 6 and 7 point gates to be raised a lot after Report 31 (Vault at rank 5). Bell-Warden is now 30,000,000 points (was 8,400,000) and Abyssal Marshal 100,000,000 (was 19,500,000). Hand estimate from Report 31: the old gates were crossed about 3,000 hunts apart for roughly 11 million points, about 3,700 points a hunt in the Vault, so rank 6 should now come roughly 7,000 hunts after the old one and rank 7 roughly 17,000 hunts after that. The simulator was not rerun, so the Report 31 hunts to rank 7 (7,000 to 11,000) are for the old gates; expect about 25,000 to 30,000 now, and the simulator's 20,000 hunt cap will cut off most profiles before rank 7.

### Report 32: Snowlight Playhouse (8 optimiser players, seed 1, Cheer and events on)

The Great Organ Spire is replaced by the Snowlight Playhouse (Setlist loop). Carol branch only, optimiser profile (Carol): hunts from rank 5 to the Carol Seal (both boss keys) were p10 1,077, median 2,727, p90 3,558 (8 of 8 finish; eddy's floor is 1,000). Inside the Playhouse the bot meets Understudy Mumblesnow about 100 hunts after the first rare and Diva Glacianne about 1,200 hunts after that. The first run, with 3-hunt verses and a Cue Card that needed a spotless show, made Diva nearly unreachable (38% of players by hunt 6,000): a spotless 12-hunt show is under 1% at a 65% catch rate. Fix: verses last 2 hunts (Crescendo 3), a show pays a Cue Card at 2 flawless verses and 6 Applause, and an Invitation at the Headliner billing with 3 flawless verses. The Tide rows are the same content as Report 30; this sample was small, so its Tide median (4,024) is not comparable with Report 30's. The balance check (`npm run balance`): the Carillon (15,000 power, luck 20) and the new Boilerheart Geyser (16,000) lift every endgame catch rate a few points, so the open flags are the same ones as before (53 flags, was 50): Diva with the recommended gear is 16.8% against 16.4% with beginner gear (recommended-gap, like Cantor), and the Geyser pushes Cinderhoof and General Grimbolt endgame rates up by 3 to 5 points (62.6% and 85.4%, still flagged). The Playhouse arrival and bait-cost economy flags are the Spire's, unchanged.

### Report 31: Sunken Bell dives (4 players per profile, seed 1, Cheer and events on; collector rerun with 3 players for the Vault detail)

eddy's Act II rework PR 3. The Vault is now a rank 5 area opened by the Sunken Bell Key, played as dives (air, legs, nodes, a salvage bag, route attunement), with Admiral Undertow and Commodore Gleamtusk only coming to earned lures (the Brass Ship's Whistle and the Commodore's Flare) and the Starlight lamp line as the area's traps. The bot dives from its deepest depth, picks nodes by what it still needs (charted wrecks for the whistle and charts, the Reef and Wreck for their gated rares), surfaces before a leg would run the air dry and crafts the flare from the charts.

| Profile | Hunts to rank 7 (p10 / p50 / p90) | Every elf (p50) |
| --- | --- | --- |
| Walkthrough | 5,382 / 10,304 / 11,119 | 12,380 |
| Economist | 10,762 / 11,107 / 11,345 | not reached |
| Speedrunner | 5,377 / 7,068 / 8,673 | 7,068 |
| Collector | 6,467 / 7,078 / 10,496 | 7,238 |
| Optimiser | 10,117 / 10,618 / 10,720 | not reached |
| Casual | 5,597 / 7,318 / 10,322 | 5,972 |

Rank 7 now comes sooner than in Report 30 (walkthrough 13,392, speedrunner 13,158, collector 10,767) because the Vault, with the biggest points per catch, opens at rank 5 instead of rank 6. The rank 6 and 7 point gates (8,400,000 and 19,500,000) are unchanged and may want retuning. Vault detail (collector, 3 players): Vault elves first caught around hunt 3,300, Admiral Undertow 3,330, Commodore Gleamtusk median 5,581 (2 of 3 players), so the Vault takes about 2,000 hunts or more; 28 dives and 10 charted finds per player, no blackouts (the bot surfaces in time). Chart rate is the main lever: `chartChance` 0.08 (Bell Chambers, which the bot rarely picks, are charted at `chamberChartChance` 0.16; balance check unchanged) (a first try at 0.4 gave 130 finds per player, far too fast), the flare recipe (3 charts, 2 flares), and the Gleamtusk power. Gleamtusk with the Pressure-Lamp is 22.8% in the balance check (static, without dive depth or the Vault's x1.25 Starlight bonus).

Balance check (`npm run balance -- --write`): 57 flags (50 before). New: 2 obsolete-trap (Lighthouse Lantern and Pressure-Lamp are stepping stones, consumed by later crafts) and 4 low-value-gear (the lamps are made from salvage and only matter in the Vault). Gleamtusk's recommended-gap flag stays (+7.1 points, was +0.0). The Vault arrival economy flag stays.

### Report 30: Slagfrost nerf (6 players per profile, seed 1, Cheer and events on)

eddy (1 Dec): make Slagfrost about 25 to 30% to catch. Baron Slagfrost 150,000 to 58,000 power. At Critical Boil (elf power x1.3) a lure fight is now about 27% with the Bathysphere Crusher and Diving Bell Plinth, 35% with the Steam-Core Charm added, and 18% with the Tidepool Pail (was 12.5%, 17% and 7.7%). The balance check's table ignores the Critical Boil x1.3, so it shows 38.8% for the recommended gear; its Slagfrost recommended-gap flag clears (50 flags). Only the Tide profiles and the collector were rerun; Carol rows stand from Report 29.

| Profile (branch) | Rank 5 to 6 | Rank 6 to 7 | To rank 7 | Tide Seal from rank 5 (median, p10 to p90) | Every elf |
| --- | --- | --- | --- | --- | --- |
| Walkthrough (Tide) | 6,841 | 5,034 | 13,392 | 1,292 (520 to 2,697) | 13,385 (5 of 6) |
| Speedrunner (Tide) | 6,361 | 5,156 | 13,158 | 950 (479 to 2,224) | 13,172 |
| Collector (both) | 4,372 | 4,931 | 10,767 | 2,272 (879 to 2,760); Carol 2,344 | 10,767 |

Findings: the Tide branch is shorter and much less swingy (walkthrough p90 6,365 to 2,697). The speedrunner's median, 950, is just under eddy's 1,000-hunt floor; levers if that matters are the Cinder-Lure drop chance (5% commons) or Slagfrost at about 65,000 (about 25% with the recommended gear). The bot still fights Slagfrost with the Tidepool Pail, so real players with the Crusher will be faster than these numbers.

### Report 29: earned boss lures (6 players per profile, seed 1, Cheer and events on)

eddy (1 Dec): bosses in the Tide and Carol branches are drawn by a lure you earn by hunting, and a lure draws only its boss. Changes: Slagfrost weight 1.2 to 0, drawn only by the Scalding Cinder-Lure armed at Critical Boil (drops from catches at Critical Boil: commons 5%, two rares 25%, Barnaby 50%); Bellows and Cantor only by the Spiced Throat-Drop (1 per Full Carol, was 3; phase rares 1, was 2) and the Silver-Tongue Lozenge (Grand Performances only, the recipe is gone); the Gallery's shop push bait is the new Mulled Clove Candy (5,000); Ice-Anchors drop from Pip (always) and commons (2%) with a carry cap of 5 instead of costing a Sea-Salt Crystal. Bot changes: it wants the elves that drop a lure (or the commons of a board that pays one), goes back to an area whose baits are all crafted for their materials, only arms a lure when `lureReady`, and swaps a lure that would fizzle.

| Profile (branch) | Rank 5 to 6 | Rank 6 to 7 | To rank 7 | Seal from rank 5 (median, p10 to p90) | Every elf |
| --- | --- | --- | --- | --- | --- |
| Walkthrough (Tide) | 6,150 | 5,220 | 12,624 | Tide 2,792 (722 to 6,365) | 12,415 (5 of 6) |
| Speedrunner (Tide) | 6,361 | 5,166 | 13,214 | Tide 1,574 (794 to 2,224) | 13,231 |
| Economist (Carol) | 4,054 | 5,486 | 11,732 | Carol 1,461 (885 to 2,000) | 11,732 |
| Optimiser (Carol) | 3,832 | 5,551 | 11,324 | Carol 1,170 (590 to 2,724) | 11,249 (5 of 6) |
| Collector (both) | 4,444 | 4,903 | 11,176 | Tide 2,682, Carol 2,942 | 11,176 |

Findings: every branch median is now over eddy's 1,000-hunt floor (Report 28: Tide 1,101 and 1,157, Carol 2,215 and 1,088). The Tide branch got longer and much more spread out: Slagfrost is about 7.5% per lure with the Tidepool Pail, and a lure is about 1 in 15 Critical Boil catches, so unlucky players need many trips (walkthrough p90 6,365). Levers if that is too swingy: the Cinder-Lure drop chance, Slagfrost's power (150,000), or letting the bot build the Bathysphere Crusher first. The Carol branch got a little faster for the economist (lures make every Cantor try a real fight). The missing elves at the cap (Hammerhand, Antler Ripper, Maestro, Drowned Carillonneur, one player each) are the usual single-player stragglers, not lure-related. `npm run balance`: still 51 flags, no flag changed; the Gallery's push row now uses the Mulled Clove Candy and the lures show as zero-cost baits.

### Report 28: Act II expansion (6 players per profile, seed 1, Cheer and events on)

New content: the Rank 5 Tide and Carol branches, the Sunken Bell-Vault, Ranks 6 (8,400,000 points) and 7 (19,500,000). eddy's targets: each new rank at least twice the length of rank 5 (about 3,400 hunts) and at least 1,000 hunts from rank 5 to finish a branch. Median hunts. Rework note (30 Nov): the Chime Gallery and Spire bosses are now drawn by bait and the Vents baits are crafted from Brine Shelf materials, so the loop no longer forces them; tuned with `grandAfter` 26, pipe `need` 52, Grand Performance 4 Lozenges, Grand Score 4 Tarts, boss bait weight 12, Pail 8,500, Crusher drops 15 to 20%. 12 players per profile, seed 1. Final numbers:

| Profile (branch) | Rank 5 to 6 | Rank 6 to 7 | To rank 7 | Seal from rank 5 |
| --- | --- | --- | --- | --- |
| Walkthrough (Tide) | 6,108 | 5,003 | about 12,600 | Tide 1,101 |
| Speedrunner (Tide) | 6,434 | 4,980 | about 13,000 | Tide 1,157 |
| Economist (Carol) | 4,167 | 5,281 | about 11,300 | Carol 2,215 |
| Optimiser (Carol) | 3,801 | 5,246 | about 10,700 | Carol 1,088 |
| Collector (both, earlier tuning pass) | 4,057 | 4,932 | about 10,600 | Tide 1,241, Carol 1,131 |

Hunts to catch every elf: collector about 10,600 hunts (measured before the final tuning pass); single-branch profiles do not catch the other branch's boss. Earlier passes of this tuning: Tide Seal 985 and Carol Seal 517 (bosses too easy), Carol players stuck for 17,000 hunts in the Spire because the forced Maestro fight came every 9 hunts at about 15% catch and pillage ate 70% of what they earned. Fixes: Maestro 150,000 to 80,000 power, Gleamtusk 290,000 to 150,000, Slagfrost 150,000 (bot rides Critical Boil), pipe `need` 12 to 76, choir `bossAfter` 3 to 13, a 2x encore after the first boss catch, the Lock at half speed after Gleamtusk, Carol points x1.25. `npm run balance` now covers the five new areas (thresholds `fresh` and `recommended`). New flags: recommended-gap on the five new bosses (the beginner and recommended gear are close, so recommended gear barely helps; to revisit when the Act II walkthrough is written), economy flags on arrival gold in the Thermal Vents and Spire, and the new top gear makes Grimbolt (82% endgame), Cinderhoof (57% endgame) and early minibosses easy with over-ranked gear (the endgame profile, not the intended path).

### Report 27: playstyle archetypes and guild profiles (100 players per profile, seed 1; guild grid 30 players, seed 2; Cheer and events on)

Simulator change only, no game number changed. The guild grid was run before the 30% guild XP cut of Report 26, so rerun it before reading guild effects. The default `walkthrough` bot is the old loop bot, so the Report 25 numbers still hold (rank 5 median 1,672 here with 100 players against 1,652 in a 60-player run). Five more profiles share the same engine and the same bait rules, and differ in priorities: **economist** (big reserves, short pushes, no charms, gear only with a fat purse, boon holding), **speedrunner** (tiny reserves, long pushes, charms, big event picks, instant gear, donates for guild XP), **collector** (wants every portrait from the start), **optimiser** (best reach per gold, value per gold for gear, replans every 5 hunts) and **casual** (replans every 40 hunts, skips half the purchases and a third of the pushes, no charms, random boons). `npm run simulate -- --archetype all` prints these tables, `--archetype matrix` adds the guild grid, `--guild-profile auto|<id>` has a profile join a guild when they open. Bait rules are checked every hunt (no push on free bait, no push bait while farming outside a sleigh run): **0 breaks** across every profile and guild. Finding the check made: a sleigh run that ended left its Hot Cocoa armed for farm hunts, and a bot holding half a bait (fractional stock) kept trying to hunt with it; both fixed in the bot.

**What it shows**
- Every profile reaches rank 5 inside 3,200 hunts at P90, so ordinary and slow play is viable. Optimiser is fastest (median 1,573) and the economist slowest (2,140, P90 3,148), which is the intended trade: the economist sits on a bigger purse for a longer game. Speedrunner is not faster than the walkthrough (1,665 vs 1,672): the push stock is bait-limited, not gold-limited, so spending harder does not buy hunts.
- Casual completes the game (rank 5 median 1,817) but only 71% have every elf by 8,000 hunts, because skipped pushes leave the rare and run-only elves for later. That is the case to watch if completion should be reachable for relaxed play.
- **The purse is never spent.** Every profile carries 17,000 to 25,000 gold on average through the game (bait is the only real sink). Whatever new sink is added (guild donations, master forges, Gilded Cocoa) will find players with plenty of gold, so price it against that, not against per-hunt income.
- Push hunts earn about zero net gold (walkthrough -7 per hunt) by design while farming nets 115 to 180, in every profile. Economist pushes lose the most (-79) because it pushes with dearer bait for fewer hunts.
- Every profile ends on the same trap (Snow Globe Prison 53% to 99%): the optimiser is the most varied. Gear choices are not diverse at rank 5.
- Guilds worn from the first Shredwell catch move the median by at most about 8% either way with 30 players, which is inside the noise (Curio's P90 spike of 4,200 to 4,600 for walkthrough and optimiser is two or three crafting-order outliers). Tinkers never spends more than 1 gold a hunt because bots rarely hold the parts for a master. Use the 100-player table for decisions; the grid shows only that no guild breaks a profile.


Hunts to rank 5 and to catch every elf (P10 / P50 / P90, lower is faster):

| Profile | Reached rank 5 | Hunts to rank 5 | Every elf caught | Hunts to every elf |
| --- | --- | --- | --- | --- |
| walkthrough | 100% | 1,364 / 1,672 / 2,323 | 100% | 1,398 / 1,721 / 2,477 |
| economist | 100% | 1,594 / 2,140 / 3,148 | 98% | 1,681 / 2,224 / 3,546 |
| speedrunner | 100% | 1,386 / 1,665 / 2,210 | 100% | 1,410 / 1,714 / 2,357 |
| collector | 100% | 1,388 / 1,913 / 2,426 | 100% | 1,416 / 1,949 / 2,536 |
| optimiser | 100% | 1,332 / 1,573 / 2,066 | 100% | 1,401 / 1,641 / 2,119 |
| casual | 100% | 1,419 / 1,817 / 2,397 | 71% | 1,384 / 1,797 / 2,318 |

Hunts spent in each rank, P50 (P10-P90):

| Profile | Rank 1 | Rank 2 | Rank 3 | Opens Wrapping Room | Opens Toy Workshop | Opens Reindeer Stables |
| --- | --- | --- | --- | --- | --- | --- |
| walkthrough | 142 (116-171) | 268 (194-454) | 508 (391-828) | 149 | 775 | 1,320 |
| economist | 155 (133-187) | 454 (265-582) | 641 (450-1,378) | 160 | 1,146 | 1,765 |
| speedrunner | 128 (103-171) | 255 (194-382) | 545 (425-740) | 130 | 754 | 1,333 |
| collector | 134 (117-165) | 307 (230-460) | 584 (414-895) | 140 | 972 | 1,576 |
| optimiser | 136 (110-172) | 264 (193-420) | 516 (399-658) | 140 | 700 | 1,230 |
| casual | 146 (120-179) | 288 (208-524) | 512 (384-679) | 159 | 715 | 1,396 |

Economy per hunt (gold):

| Profile | Earned | Bait used | Gear bought | Guild spend | Avg purse | Hunts on free bait | Push share | Farm catch / net | Push catch / net |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| walkthrough | 346 | 230 | 28 | 0 | 21,659 | 4% | 25% | 64% / 156 | 66% / -7 |
| economist | 264 | 191 | 22 | 0 | 17,324 | 7% | 22% | 54% / 115 | 64% / -79 |
| speedrunner | 350 | 230 | 29 | 0 | 21,822 | 1% | 26% | 67% / 162 | 66% / 2 |
| collector | 314 | 209 | 26 | 0 | 18,290 | 4% | 23% | 62% / 137 | 66% / -3 |
| optimiser | 382 | 252 | 32 | 0 | 21,774 | 2% | 25% | 66% / 179 | 67% / -15 |
| casual | 332 | 200 | 28 | 0 | 25,384 | 3% | 26% | 63% / 167 | 70% / 32 |

Play and builds (per player):

| Profile | Boss catches | Orders | Sleigh runs | Pushes started | Badges | Most common final trap | Bait-rule breaks (push on cheap / farm on premium) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| walkthrough | 5.1 | 11.4 | 4.7 | 3.7 | 48 | snow_globe_prison 71% | 0 / 0 |
| economist | 4.5 | 9.0 | 4.5 | 5.0 | 48 | snow_globe_prison 73% | 0 / 0 |
| speedrunner | 5.3 | 10.7 | 4.6 | 5.1 | 48 | snow_globe_prison 66% | 0 / 0 |
| collector | 5.3 | 10.4 | 4.5 | 4.2 | 48 | snow_globe_prison 67% | 0 / 0 |
| optimiser | 4.9 | 10.4 | 4.7 | 4.7 | 48 | snow_globe_prison 53% | 0 / 0 |
| casual | 5.8 | 12.0 | 3.7 | 4.2 | 47 | snow_globe_prison 72% | 0 / 0 |


**Guild builds**: median hunts to rank 5 (P10-P90), and to every elf (median)

| Archetype | none | provisioners | lantern | tinkers | curio | merrymakers |
| --- | --- | --- | --- | --- | --- | --- |
| walkthrough | 1,721 (1,359-2,361); 1,767 | 1,581 (1,320-2,258); 1,728 | 1,731 (1,456-2,321); 1,882 | 1,717 (1,388-2,342); 1,860 | 1,577 (1,297-4,207); 1,775 | 1,682 (1,404-2,309); 1,722 |
| economist | 1,862 (1,581-2,939); 1,971 | 1,931 (1,577-2,893); 2,085 | 1,860 (1,564-2,939); 1,860 | 1,862 (1,573-2,939); 2,015 | 2,083 (1,642-2,948); 2,379 | 1,862 (1,624-2,939); 1,928 |
| speedrunner | 1,703 (1,465-2,263); 1,787 | 1,770 (1,404-1,949); 1,822 | 1,702 (1,439-2,339); 1,741 | 1,729 (1,464-2,248); 1,789 | 1,657 (1,467-2,053); 1,729 | 1,739 (1,481-2,260); 1,787 |
| collector | 1,761 (1,408-2,517); 1,779 | 1,706 (1,413-2,487); 1,803 | 1,807 (1,351-2,621); 1,842 | 1,767 (1,403-2,539); 1,767 | 1,836 (1,295-2,794); 1,875 | 1,830 (1,407-2,451); 1,891 |
| optimiser | 1,651 (1,322-2,064); 1,706 | 1,658 (1,320-1,952); 1,719 | 1,541 (1,319-2,195); 1,667 | 1,660 (1,317-2,073); 1,695 | 1,646 (1,379-4,583); 1,675 | 1,626 (1,322-1,984); 1,651 |
| casual | 1,681 (1,350-2,245); 1,765 | 1,604 (1,322-2,194); 1,650 | 1,668 (1,383-2,117); 1,716 | 1,629 (1,333-2,168); 1,762 | 1,639 (1,417-2,726); 1,796 | 1,656 (1,379-2,057); 1,778 |

Gold per hunt earned / guild spend, and bait-rule breaks, per guild build:

| Archetype | none | provisioners | lantern | tinkers | curio | merrymakers |
| --- | --- | --- | --- | --- | --- | --- |
| walkthrough | 352 / 0; 0 | 367 / 0; 0 | 335 / 0; 0 | 344 / 1; 0 | 273 / 0; 0 | 342 / 0; 0 |
| economist | 300 / 0; 0 | 296 / 0; 0 | 299 / 0; 0 | 302 / 0; 0 | 251 / 0; 0 | 299 / 0; 0 |
| speedrunner | 349 / 0; 0 | 365 / 0; 0 | 351 / 0; 0 | 350 / 1; 0 | 362 / 1; 0 | 345 / 0; 0 |
| collector | 338 / 0; 0 | 341 / 0; 0 | 329 / 0; 0 | 339 / 1; 0 | 304 / 0; 0 | 322 / 0; 0 |
| optimiser | 377 / 0; 0 | 368 / 0; 0 | 395 / 0; 0 | 377 / 2; 0 | 249 / 0; 0 | 379 / 1; 0 |
| casual | 366 / 0; 0 | 388 / 0; 0 | 372 / 0; 0 | 372 / 1; 0 | 345 / 0; 0 | 385 / 0; 0 |


### Report 26: repeatable guild contracts and trials (200 players, seed 1, Cheer and events on)

Contracts now pay 6 to 11 XP with a 40-hunt cooldown before the next random one; trials pay 420 XP; catch XP 0.7 and a repeat boss 17.5 (all guild XP gains cut 30%, eddy) with a 400-hunt cooldown. No hunting number changed, so pace is unchanged: median hunts to rank 5 **1,635** and every elf caught at a median **1,683** (Lantern Watch worn from level 0). By rank 5 the bot finished 22.1 contracts and 2.1 trials per player across all five guilds, and the worn Lantern Watch reached level 5 (2,545 XP, mostly catches, repeat bosses and one trial). The sim stops at rank 5, so the level 10 pace is an estimate, not a run: worn guild about 0.85 XP a hunt from catches and repeat bosses, about 0.65 from trials (420 XP per roughly 650-hunt cycle), under 0.1 from contracts, so **about 8,500 hunts to level 10** (12,500 XP) with the badge worn, about 20,000 for a guild you do not wear. Donations (half of the XP at most, 135,000 gold per 50 XP in the Stables) can shave this for a rich player. `npm run balance`: no gear, price or catch number changed, so flags are unchanged.

### Report 25: Elf Guilds (60 players per run, seed 1, Cheer and events on)

New system, no existing number changed. Guilds only change a run when a badge is worn, so a game with no badge is identical to before: median hunts to rank 5 **1,652** and every elf caught at a median **1,833** with the guild content removed and with it present (same seed). `--guild <id> --guild-level 10` starts the bot with that badge at level 10 (a "maxed" build, about 7,000 hunts of work), the bot not forging masters or switching badges:

| Run | Hunts to rank 5 (median) | Hunts to every elf (median) | Notes |
| --- | --- | --- | --- |
| No badge (contracts only) | 1,652 | 1,833 | levels after rank 5: Provisioners 2, Lantern 3, Curio 2, Merrymakers 2, Carol bench 2 |
| Provisioners 10 | 1,596 | 1,629 | keeps about a quarter of push bait on a miss; no push bait flips to profit (Balance notes section 8) |
| Lantern Watch 10 | 1,406 | 1,422 | about 15 to 22% faster: more rares and unseen elves, as designed for completionists |
| Curio Society 10 | 1,947 | 2,054 | slower in this run, likely noise from crafting order (the bot spends differently with more loot); watch in a larger sample |
| Tinkers 10, Frost bench | 1,631 | 1,653 | the bot rarely uses Frost traps and never forges masters, so little effect |

**Merrymakers and the Cheer draw rate** (design cap: a level 10 Merrymaker near 1.5x the rate without the guild). Draws per 100 hunts: no trust 2.0; trust 3 everywhere 2.7, with a level 10 Merrymaker 3.1 (1.15x); trust 5 everywhere 3.6, with a level 10 Merrymaker **5.2 (1.44x)**. So the guild's amplification stays under 1.5x at every trust level; trust 5 on its own already sits at 1.8x of the no-trust rate, so the absolute figure at trust 5 (5.2) is above the 3.3 draws per 100 quoted in the proposal. Grand Gifts per player 2.4 (trust 5 start), 0.5 without the guild.

**Maxed Merrymaker pacing (eddy, 30 Nov: keep the relative cap, tune only if it becomes the best way to play).** Level 10 Merrymaker, hunts to rank 5 / every elf (median): trust 3 everywhere 1,663 / 1,663 against 1,636 / 1,693 with no guild at trust 3; trust 5 everywhere 1,482 / 1,482 against 1,504 / 1,570 with no guild at trust 5. The guild adds almost nothing to pace in the sim (the bot gets little from boons, so the extra draws mostly show up as more Grand Gifts and boons, not faster progress), and it is slower than a level 10 Lantern Watch (1,406 / 1,422). It does not beat the other builds, so no tuning is proposed. Revisit once the bot plays boons better or players report it as the default best build.

`npm run balance` (new section 8): flags 9 before, 9 after; three new `guild-master-easy` flags (Spoolwick 92.6%, Madame Shredwell 72.6%, General Grimbolt 72.1% for a level 10 Tinkers bench with master traps) are accepted in `balance/thresholds.json` as a maxed trophy build against early bosses. Cinderhoof rises from 26.3% to 33.9%, inside its band. Level 10 Provisioners leaves Peppermint Bark at -23 and Hot Cocoa at -289 gold per hunt (from -50 and -441), so no push flips to a profit.

### Report 24: Santa's trust levels tripled (200 players, seed 1, Cheer and events on)

eddy: slow the trust progression. Levels moved from 100, 250, 450, 700 and 1,000 points to **300, 750, 1,350, 2,100 and 3,000**, and the Grand Gift after the top level from every 300 to **every 900** points, so the whole ladder scales together. Simulator result: median hunts to rank 5 1,640 (1,628 in Report 23); hunts to catch every elf median 1,733, mean 1,813, p10 1,372, p90 2,284, with 198 of 200 finishing (196 before). Ranks 1 to 4 take 137, 272, 544 and 670 hunts against targets 150, 250, 500 and 750, all ok. Cheer: 2.0 draws per 100 hunts, 9% of hunts under a boon; events 1.15 per 100 hunts, Grand Gifts 0.00 per 100 hunts and 0.0 per player (nobody in the simulation reaches 3,000 points in one area). The greedy bot gets only a little from the early levels, so pacing is effectively unchanged. `npm run balance` is unaffected (it does not model Cheer or trust).

### Report 23: Santa's trust replaces the favour pity bar (200 players, seed 1, Cheer and events on)

eddy: Grand Gifts used to come from a hidden pity roll on random visits (about one per 350 hunts). They now come from **Santa's trust**: a slow per-area track filled by catches (common 1, uncommon 2, rare 5, mini boss 15, boss 25) with five Cheer-focused levels at 100, 250, 450, 700 and 1,000 points whose perks work only in that area (start with 1 pip, a miss has a 50% chance to cost 1 less, Steady Cheer, boons 25% longer, +1 pip on big catches and a Grand Gift at the top). Simulator result: median hunts to rank 5 1,628 (unchanged from Report 22), hunts to catch every elf median 1,644 (196 of 200 finish), as expected because the greedy bot only gains a little Cheer from the early levels. Random visits are now boons only: 1.16 boon cards per 100 hunts; Grand Gifts 0.01 per 100 hunts and 0.3 per player, since only players who stay about 1,000 points in one area reach the top level. `npm run balance` unchanged: 9 flags before and after (it does not model Cheer or trust).

### Report 22: Boss Bell becomes Boss Duel (200 players, seed 1, Cheer and events on)

eddy: Boss Bell skipped the area objective (and with Santa's Blessing lifted boss catch rates to Shredwell 54%, Grimbolt 60%, Cinderhoof 47%, with the 100% boss loot dropping on every catch). It is now **Boss Duel**: the next hunt meets the area's boss enraged (2x power), no temporary power boons count (Cheer boons, event buffs, Snow Globe; gear, hexes and permanent effects do), win or lose, the duel resets the area's order board or sleigh run to 0, a stake gate (at least 30% of the area's boss chain at risk, so it cannot be cycled for in a low-stakes farm phase), and a 30-hunt cooldown applies after use (the card is also not drawn while cooling down or already in play). Recommended-gear catch rates for the duel, with nothing temporary: Shredwell 19% (32% normal), Grimbolt 23% (37%), Cinderhoof 15% (26%). Before the cooldown the earlier simulator Cheer table had the card offered 2.0 and picked 1.1 times per player over a whole game, so rank pace is not expected to move (headline medians were not captured for this change). `npm run balance` does not model boons: unchanged. Workshop crate check, Recommended gear: 201 net gold per hunt without crates, 438 with one trap type and 596 with all three, against 920 for Stables without a sleigh run.

### Report 21: Allure rework and Jingle Bell Charm (200 players, seed 1, Cheer and events on)

eddy: attraction became Allure; shop baits keep their strength (0.88 to 1.15), crafted baits are higher (1.2 to 1.6), standard setups cap at 1.2 and the Jingle Bell Charm adds +0.5 after the cap. Median hunts to rank 5 went 1,693 to 1,628 (-4%), hunts to catch every elf 1,727 to 1,719 (198 of 200 finish); ranks 3 and 4 each about 2% faster. `npm run balance` unchanged: 9 flags before and after, since it does not model Allure.

### Report 20: Hay Biscuit draws small fry on a sleigh run (200 players, seed 1, Cheer and events on)

eddy: instead of a bigger thief, make Hay Biscuit attract elves that add little sleigh readiness, keep the thief at 4,000, so players with few escapes prefer Hay Biscuit and players on Recommended gear prefer Hot Cocoa. Built as `budgetGainMult` on the run: catches on budget bait add that share of their Readiness (rounded, at least 1). Balance 1d now prints cost per launch by bait (net per hunt x hunts per run / launches per run). Swept 0.6, 0.8, 0.9, 1: at 0.6 Hay Biscuit never launches, at 0.8 it launches 10% of runs (about 190,000 gold lost per launch), at 0.9 it launches 37% (44,115 per launch against 34,060 on Hot Cocoa), at 1 it is 40,497. Chosen 0.9. Finding: the crossover eddy wants does not appear, because the best gear in the model is the same for Recommended and Endgame at the Stables (Snow Globe Prison + Gingerbread Cottage, or Sleigh-Bell Snapper for Hay Biscuit); escape rates stay near a third even with the best gear, so Hot Cocoa is cheaper per launch for both. It only appears if endgame gear catches commons better. **Target for later endgame gear (eddy: keep 0.9 and leave room):** I scaled the Stables elves' power down to find where Hay Biscuit becomes the cheaper run bait per launch (Recommended-style gear, thief 4,000, gain 0.9). At 100% power Hot Cocoa 34,060 vs Hay Biscuit 44,115; at 95% power 27,385 vs 29,848 (Hot Cocoa still ahead; commons 70.8% Recommended / 73.6% Endgame); at 90% power Hay Biscuit wins, 18,500 vs 21,811 (commons 72.0% / 74.7%); at 85% 9,436 vs 16,732; at 80% 2,153 vs 12,482. So the flip is at about 92% power, roughly 71.5 to 72% commons with the run gear (today 69.6% Recommended, 72.5% Endgame). To get the intended split, Recommended gear must stay under about 71% and a new endgame trap or base must lift commons to 75% or more (about +3 points on today's Endgame, equal to about -10% elf power). At 80% power the gap is large (2,153 against 12,482 a launch), so do not push far past that. Sim: median 1,693 hunts to rank 5, median 1,727 to catch every elf (197 of 200 catch all). Flags unchanged at 9.

### Report 19: sleigh run catches pay full gold (200 players, seed 1, Cheer and events on)

eddy: catches during a sleigh run pay 100% gold, not 25% (`catchGoldMult` 0.25 to 1). Follow-ups the same day: Hot Cocoa 1,500 to 2,000 and the sleigh thief 800 to 4,000 gold. Only checks 1c to 1e move.

| Metric | Before | After |
| --- | --- | --- |
| Hunts to rank 5 | median 1,698 (197 of 200 reach it) | median 1,701 (197 of 200) |
| Hunts to catch every elf | median 1,706 | median 1,706 |
| Run on, Recommended gear: gold per hunt | 166 (-88% vs off) | 1,202 (-12% vs off) |
| Run on, net per hunt after bait | -284 | +752 (off +919) |
| Runs that launch | 40% | 40% |
| Balance flags | 9 | 9 (unchanged) |

Hot Cocoa runs (Recommended gear): gold per hunt about 1,541 to 1,557 on, so net about +41 to +57 at 1,500 and about -460 at 2,000. Hay Biscuit runs netted +752 per hunt (check 1d picks the best bait), so the budget-bait run was the better deal. eddy: raise the thief. `thiefGold` 800 to 4,000: Hay Biscuit runs now net about -433 per hunt, Hot Cocoa runs about -440 (1d now reports -433 for the Recommended gear; Beginner picks Hot Cocoa). Flags unchanged at 9. Final sim: median 1,693 hunts to rank 5 (197 of 200), median 1,727 to catch every elf.

The run is no longer a gold sink: it earns about 18% less than hunting with the run off. Cinderhoof's two launches still cost 2,000 gold and a Silver Sleighbell each.

### Report 18: the loop bot wears charms on pushes; walkthrough prices refreshed (200 players, seed 1, Cheer and events on)

Checked the default loop bot against the Walkthrough in `docs/WIKI.md`. It already matched on farming with budget bait, saving, pushing with premium bait (Sugar Cookie, Ribbon Candy and Bonbons, Spiced Honey Drop, Peppermint Bark, Hot Cocoa) once about 30 hunts of it plus the next gear piece are affordable, banking a full Cheer meter until push bait is armed, opening areas under the rank gates (deepest allowed area first, gold fee x1.5), and starting a sleigh run only with the whole run's cost in hand, a run trap and a reason. Mismatches found:

| Mismatch | Bot before | Fix |
| --- | --- | --- |
| Charms | never wore one (the walkthrough pushes with Mistletoe or Wind-up Key) | pushes and sleigh runs weigh Mistletoe, Jingle Bell and Wind-up Key charms by catch odds against their price, buy a stock and wear the best; farming stays charm-free (a charm on farm hunts cost 8 to 20% more hunts to rank 5 and missed the rank 3 and 4 targets) |
| Gear order | buys Icicle Jar and Toffee Anvil before the walkthrough's Star Lantern and Carol Horn, and Nutcracker Jaws in only 72% of runs (it picks the best farm value, not the boss plan) | not changed: the order is a legitimate alternative, and the walkthrough only recommends it |
| Cheer | banks and cashes at 10 pips, never Overcharges before a boss | not changed: the hold policy is a separate flag (`--boon-policy hold`) |
| Walkthrough | still quoted pre-economy prices (Hot Cocoa 90 g, Gumdrop 16 g, Ribbon Candy 30 g, Bonbons 100 g, Wind-up Key +35%), rank 5 at about 1,200 hunts, and said nothing of farm and push | updated in `docs/WIKI.md` (farm and push rule, Cheer banking, budget and premium baits per area, sleigh run cost 22,000 g with Hay Biscuit) |

| Metric | Report 17 (100-player re-run of the same code) | After |
| --- | --- | --- |
| Hunts to rank 5 | median 1,663 (1,671 re-run) | median 1,698 (197 of 200 reach it) |
| Hunts to catch every elf | median 1,873 (1,889 re-run; 97 of 100 finish) | median 1,751 (197 of 200 finish) |
| Ranks 1 to 4 (median hunts; targets 150, 250, 500, 750) | 135, 257, 493, 748 | 136, 262, 499, 737 (all ok) |
| Sleigh runs launched per player | 1.8 | 2.5 |
| Farm / push stage | | farm 72% of hunts at +148 gold, push 28% at -130 gold |

The better launch rate (charm raises the odds of the Stables objective) is why more players catch Antler Ripper and Cinderhoof. No content numbers changed, so `npm run balance` is unchanged.

### Report 17: Steam Pearl drop and Tidepool Pail (200 players, seed 1, Cheer and events on)

eddy (28 Nov): a rare Cinderhoof trap part (Steam Pearl, 40% per catch) and, from 3 of them, the Tidepool Pail, a sealed trap of a new water type, Tide, for a rank 5 Tide area that is not built. It has no effect on any hunt, so `npm run balance` ignores it (flags unchanged) and pace is a regression check only.

| Metric | Report 16 | Report 17 |
| --- | --- | --- |
| Median hunts to rank 5 | 1,649 | 1,663 |
| Hunts to catch every elf (median / mean / p90) | 1,961 | 1,873 / 2,015 / 2,839 |
| Cinderhoof, best build | 26.3% | 26.3% (unchanged, target 25% +/- 5) |
| General Grimbolt, best build | 59.1% | 59.1% (limit 60%) |

Collecting 3 Steam Pearls (Monte Carlo, 300 players, endgame Stables gear, repeated sleigh runs, Hay Biscuit bait, gold held at 300,000):

| Gear while collecting | Hunts (mean / median / p90) | Boss fights | Gold from the game | Bait gold |
| --- | --- | --- | --- | --- |
| Sleigh-Bell Snapper + Gingerbread Cottage | 1,814 / 1,622 / 3,201 | about 35 | +57,000 | about 875,000 |

The Pail cannot be equipped, so nothing changes for fights. The collection cost is the whole price of owning it. Lever: the drop chance in `content/locations.json` (0.5 gives about 1,450 hunts). When the Tide area ships, its real power and luck go through `npm run balance` then.

### Report 15: Cheer boons weaker on farms, stronger on pushes (200 players, seed 1, Cheer and events on)

Content change (eddy, 28 Nov): Cheer boon bonuses count at 50% while the armed bait is not push bait and at 150% with push bait, and a boon picked with push bait has a 25% chance to Surge (twice the hunts). `npm run balance` is unchanged (it does not model boons), so the flags are the same. Same seed, before and after:

| Metric | Before | After |
| --- | --- | --- |
| Median hunts to rank 5 | 1,679 | 1,730 |
| Hunts to catch every elf (median / mean / p90) | 2,311 / 2,746 / 4,160 | 2,481 / 2,993 / 4,677 |
| Reached rank 5 / every elf | 200 / 186 | 199 / 184 |
| Farm stage catch rate / push stage catch rate | 68% / 63% | 69% / 63% |
| Random boosts per 100 stale hunts: jackpots, events, Cheer draws | 2.3, 0.7, 0.7 | 2.3, 0.7, 0.7 |

The game gets about 3% slower to rank 5 and 7% slower to finish the collection. Cheer draws are about 1 per 100 hunts and most land while farming, so the bot rarely holds a boon during a push; in real play, banking a draw for the push is the intended skill. Jackpot rares are still the main windfall in stale farming. Levers: raise `pushScale` or `surgeChance` to win back the pace, or raise `farmScale` to soften the farming nerf.

### Report 16: push hunts fill the Cheer meter 2x, bot banks a full meter (200 players, seed 1, Cheer and events on)

eddy (28 Nov): slower pacing is fine and the 50% farm nerf stays, but boons should be reachable during pushes. `pushPipMult` 2 doubles catch pips with push bait armed, and the bot now keeps a full meter until push bait is armed (`--no-bank` for the old behaviour). `npm run balance` unchanged.

| Metric | Report 15 | Pips x2 | Pips x2 + bank |
| --- | --- | --- | --- |
| Median hunts to rank 5 | 1,730 | 1,629 | 1,649 |
| Hunts to catch every elf (median) | 2,481 | 1,898 | 1,961 |
| Cheer draws per 100 hunts | 1.1 | 2.6 | 2.1 |
| Push hunts under a boon | about 4% | 22% | 25% |
| Farm hunts under a boon | about 4% | 5% | 2% |

Pace is now back to or faster than before Report 15, because boons are drawn more often and used where they count. Lever if that is too fast: `pushPipMult` 1.5, or `farmScale` lower.

### Report 14: pacing targets for ranks 3 and 4 raised (200 players, seed 1, Cheer and events on)

Targets only, no content or gameplay change (eddy, 28 Nov: pacing is fine). The loop bot takes a median 496 hunts in rank 3 and 742 in rank 4, so the simulator targets move from 400 to 500 (rank 3) and from 600 to 750 (rank 4). Ranks 1 and 2 stay at 150 and 250. All four ranks now read ok (143, 268, 496, 742). Rank 5 median stays 1,679 hunts.

### Report 14: sleigh toll folded into bait (200 players, seed 42, Cheer and events on)

Per-hunt gold upkeep (300) removed; Hot Cocoa 1,200 to 1,500; a run hunted on budget bait loses 800 gold to the thief on every escape. Balance 1d, recommended gear: net per hunt on a run -284 (was -288); beginner -437 (was -386). Simulated: median 1,692 hunts to rank 5, 1,783 to catch every elf (197 of 200 reach rank 5, 195 catch all). The bot runs on Hot Cocoa so it never meets the thief. No balance flag changed.

### Report 13: simulator plays the farm and push loop (200 players, seed 1, Cheer and events on)

Simulator change only, no content changed (`npm run balance` still shows the same 9 flags). Review of the bot against the farm and push loop (eddy, 28 Nov): the old bot picked bait by best net gold, so it farmed with cheap bait, never bought push bait (crafted bait was costed at 0 gold, so the ladder looked free), never planned a push, started sleigh runs it could not win (8.0 started, 0.5 launched per player), and stalled whenever it ran out of a run bait it could not buy. The new default bot (`--bot loop`; the old one stays as `--bot legacy` for comparison) plays farm, then push, then repeats:

- **Farm:** hunt where the free Crumbs or a cheap farm bait nets the most gold; a broke player falls back to the Pantry. Gear is judged where the player farms and at the deepest open area.
- **Push:** once gold covers 30 hunts of push bait, 25 hunts of farm bait and part of the next gear item, spend on the best push bait (bought or crafted) in an area that holds an elf the player still wants: an uncaught rare, mini boss or boss, loot for gear that is a clear upgrade, and the materials of the bait a wanted elf needs (Ribbon Candy, Bonbon). Continue until gold drops to 5 hunts of bait, then farm again.
- **Sleigh run:** only with an uncaught Stables mini boss or boss, the best run setup (including crafted Gilded Cocoa), the whole cost in hand and an expected Readiness of 50 or more over 40 hunts. It restocks or swaps bait mid-run.
- **Collection:** works the shallowest area that still holds an uncaught elf first.

Cheer Meter and events are unchanged (greedy boons, safe events), and still land in both stages. New report sections: farm vs push stage table, hunts on the free fallback, stale stretches (50+ hunts with no first catch, rank-up, key or gear) with the random boosts that land in them.

| Metric | Old bot (legacy) | New bot (loop) |
| --- | --- | --- |
| Reach rank 5 | 200 of 200, median 1,540 hunts | 200 of 200, median 1,679 hunts |
| Hunts to catch all 28 elves | median 3,612 (p10 2,105, p90 7,560; 198 of 200 finish) | median 2,311 (p10 1,636, p90 4,160; 186 of 200 finish) |
| Ranks 1 to 4 (median hunts) | 122, 302, 429, 679 | 143, 268, 496, 742 (targets 150, 250, 400, 600) |
| Push hunts (push bait armed) | 7% of hunts, nets +155 gold per hunt | 29% of hunts, nets -208 gold per hunt |
| Points per hunt, farm / push | 140 / 120 | 102 / 191 |
| First catches per player, farm / push | 22.6 / 3.0 | 15.9 / 10.8 |
| Bait spend, share of gold earned | 60% | 73% |
| Sleigh runs started / launched per player | 8.0 / 0.5 | 6.5 / 1.4 |
| Jackpot elves per player | 33 (11% of gold) | 59 (15% of gold) |
| Hunts in Pantry / Wrapping / Workshop / Stables / Loft | 181 / 635 / 98 / 532 / 177 | 589 / 638 / 78 / 362 / 99 |

**Findings.**

1. **The loop works as designed for a competent player.** Push hunts are a sink (net -208 gold per hunt) that nearly doubles progress per hunt (191 points against 102) and finds most first catches per hunt (10.8 in 516 push hunts against 15.9 in 1,251 farm hunts). Bait is 73% of gold earned, sleigh upkeep a median 39,600 gold per player.
2. **Full collection is faster, rank 5 slower.** Pushing makes the portraits quicker (median 2,311 against 3,612), but the farm discipline costs about 140 hunts to rank 5 (1,679 against 1,540). Rank 3 (496 against 400) and rank 4 (742 against 600) are over target; both are the bot saving up and farming, not a content change, so no number was touched.
3. **Rank 2 and 3 players spend a lot of time in the Pantry (589 hunts a player, 82 hunts at p90 on the free Crumbs).** Arriving in the Wrapping Room with starter gear nets below zero, so the bot farms the Pantry until it owns a Wrapping Room trap. The arrival rule in the balance check (1.5x the previous farm) only holds with Recommended gear from the previous area. If eddy wants arrival to beat the old farm with any gear, lower Glitter Gumdrop 24 or raise Wrapping Room gold a little.
4. **Antler Ripper and Cinderhoof are the long tail: 12 and 7 of 200 players never catch them in 20,000 hunts.** A launch needs 100 Readiness in 40 hunts and the Ripper only comes at 50. With Snow Globe Prison and Wishing Star Pedestal and the best bait the expected Readiness is about 30 to 60, so a run launches rarely. Lever if it feels too hard: Readiness gain per common 5 to 6, or `minibossFrom` 50 to 40.
5. **Random boosts help only a little during stale farming.** In stretches of 50 or more hunts with no first catch, rank-up, key or gear, per 100 hunts: 2.3 jackpot catches (about 28 gold per stale hunt), 0.7 event cards or Grand Gifts, 0.7 Cheer draws. Gear purchases end 54% of stretches, first catches 30%, rank-ups 16%. Jackpots are the main windfall; the Cheer Meter and events add little because they fire about once per 100 hunts.
6. **Gold hoards after rank 5** (millions by hunt 20,000) because nothing but bait, upkeep and the Gilded Cocoa craft costs gold. Not a problem for the first run through the game.

Bot limits that remain: charms only on pushes and runs, one fixed push length rule, no choice of when to skip a run, and boons are picked by a fixed table, not by stage. The `--push-hunts`, `--farm-reserve` and `--run-min` flags change the bot's thresholds.

### Report 13: Santa's favour more forgiving (200 players, seed 42, Cheer and events on)

Grand Gift chance went from 10% base +5% per boon to **12% base +6% per boon** (`constants.events`). Exact pity chain: 4.52 gifts offered per Grand Gift before, 4.05 after, so 3.5 boons became 3.0 boons before a Grand Gift. Simulated: events 1.15 per 100 hunts (boon cards 0.88, Grand Gifts 0.27, about one per 370 hunts), 4.4 Grand Gifts per player over a full run. Boon cards stay at the same rate, so pace is unaffected; only the share that are Grand Gifts rose slightly. `npm run balance` does not model events.

### Report 12: farm and push loop, costs scaled by rank, jackpots (200 players, seed 1, Cheer and events on)

Built on `integration` (eddy, 28 Nov). Each area is a farm or sink stage with a cheap farm bait and a pricey push bait. A first version cut catch gold once a player outranked an area; eddy rejected it, so the final version scales costs with rank instead: area gold per catch x1.7 (Wrapping Room), x2.9 (Toy Workshop), x3.8 (Stables), farm baits cost 1.3 to 1.4x the previous area's gross gold per hunt, the sleigh run costs 300 upkeep per hunt and pays 8,000 on launch, and a player arriving with the previous area's gear nets 1.6 to 2.3x what the previous area paid. Five rares became gold jackpots (Rascal 150, Glitterbug 500, Wind-up Elf 1,500, Carrot Crook 5,200, Silver Piper 380). Section 1e of the balance check covers it all (`economy` thresholds). No older flag changed (9 flags, as before).

| Metric | Before | After |
| --- | --- | --- |
| Hunts to rank 5 | median 1,697 | median 1,496 (196 of 200 reach it) |
| Hunts to catch all 28 elves | median 2,781 (p10 1,798, p90 5,308) | median 3,209 (p10 1,831, p90 7,560; 190 of 200 finish) |
| Ranks 1 to 4 (median hunts) | 127, 291, 444, 810 (rank 4 too slow) | 126, 287, 413, 664 (targets 150, 250, 400, 600) |
| Jackpot elves | | 33 caught per player, 11% of gold from catches |
| Net gold per hunt, recommended gear, farm bait | Pantry 9, Wrapping 47, Workshop 89, Stables 304 | Pantry 10, Wrapping 83, Workshop 201, Stables 919 |

Limits: 4 players never reach rank 5 and 10 never catch every elf in 20,000 hunts. The greedy bot is gold-starved by the dearer baits and the 300-gold run upkeep, and it picks bait by best net gold, so it does not buy push baits; the push-bait numbers are exact odds, not simulated spend. Report 13 fixes this: the simulator now plays the loop.

### Report 1: baseline (Allure built, no Cheer Meter or events yet)

#### Conclusions

1. **The pace is stable and lands close to target, except rank 4.** Median 1,291 hunts to rank 5 (seeds 1 to 5: 1,286 to 1,297, so a 1,000-player run is trustworthy). Ranks 1 to 3 are within the 25% band (121, 269, 475 against 150, 250, 400). Rank 4 takes a median 400 hunts against a target of 600, so it is flagged too fast; its p90 is 883, so some players are far slower (the ones who miss gear). Recommendation: slow rank 4 (more points per rank or lower elf points in the Stables) only after Cheer and events are measured, since they will speed it up further.
2. **The Toy Workshop is the rough patch.** Players spend a median 553 hunts there with a catch rate of 39% (commons 42%, bosses 9%, mini bosses 20%), and pillages eat 45% of the gold earned there (3 to 17% elsewhere). The Stables by contrast catch at 76%. Recommendation: lift Workshop commons a little, and cap pillage gold there; it is the one area where escapes dominate the feel.
3. **Completion goals are not yet a real target.** The Pantry portrait is complete by hunt 57, long before the rank-up (121). In the Stables, the median player has caught every elf 173 hunts before they rank up; the Toy Workshop completes exactly at rank-up. Only the Wrapping Room asks for extra hunts after the rank-up (87). The plan's target is 20 to 40% extra hunts; today the rare and mini boss are not a long tail. Recommendation: make the optional goal need more (lower Allure weight for rares and mini bosses in the Stables and Workshop, or a goal reward worth chasing).
4. **Bait is the clock only in the first area.** Bait cost is 65% of gold earned in the Pantry, 36% in the Carol Loft, then 13%, 11% and 3%. By rank 4 players hold a median 23,650 gold and 83,858 at the end, so gold has nothing to buy. If Cheer and events add gold, this gets looser. Recommendation: later gold sinks, or higher late bait prices.
5. **Bad luck is long.** The longest escape streak is a median 13 hunts, p90 20, max 40. Much of that is in the Workshop.
6. **Short-term progress mostly works.** A catch or milestone happens every 1 hunt (median), p90 3, p99 8. Counting only milestones (first catch, loot, rank-up, key, objective step, badge, purchase) the p90 gap is 5 hunts, p99 16, and the median player has a dry spell of 30 hunts at their worst. Passing the plan's target (median 3 or less, p90 under 10), but the 30-hunt dry spell is where pips and event ticks should help. Loot drops on only 6% of hunts.
7. **Two craftable traps and one base are almost never made:** Constellation Wreath 0%, Gingerbread Cottage 0%, Toffee Anvil 27%, Star Lantern 42%. Not a bug, but nobody picks the Starlight route.

#### Numbers (5,000 players)

| Rank | Hunts in rank (p10 / median / p90) | Target | Status |
| --- | --- | --- | --- |
| 1 | 107 / 121 / 137 | 150 | ok |
| 2 | 190 / 269 / 348 | 250 | ok |
| 3 | 396 / 475 / 573 | 400 | ok |
| 4 | 347 / 400 / 883 | 600 | too fast |

| Area | Hunts per player | Catch rate | Bait cost / gold | Pillages per player | Pillage cost / gold |
| --- | --- | --- | --- | --- | --- |
| Cookie Pantry | 133 | 65% | 65% | 9 | 6% |
| Wrapping Room | 168 | 83% | 13% | 10 | 3% |
| Toy Workshop | 553 | 39% | 11% | 22 | 45% |
| Reindeer Stables | 333 | 76% | 3% | 28 | 17% |
| Carol Loft | 212 | 54% | 36% | 6 | 4% |

Encounter share / catch rate by tier (all areas): common 89% / 61%, uncommon 2% / 53%, rare 4% / 39%, mini boss 3% / 31%, boss 2% / 21%. Median 48 of 55 badges. Boss and mini boss catches per player: Spoolwick 3.2, Madame Shredwell 1.3, Hammerhand 2.9, General Grimbolt 1.2, Antler Ripper 3.7, Cinderhoof 2.7, Choirmaster Hollowvoice 1.6.

Median hunt of first catch: Wrapping Room rare Glitterbug 382, Spoolwick 420, Shredwell 484; Toy Workshop Wind-up Elf 565, Hammerhand 640, Grimbolt 836; Stables Carrot Crook 1,016, Antler Ripper 1,053, Cinderhoof 1,089; Loft Silver Piper 224, Choirmaster 335. Share of players who ever catch Hammerhand: 91%, Cinderhoof 95%.

Gold: players earn a median 148,707 from catches, spend 10,048 on bait (7%) and lose 27,300 to pillage. Gold in hand at rank-up: R2 598, R3 2,019, R4 23,650, R5 83,858.

### Report 2: with the Cheer Meter and random events (PR 50)

Scenarios: everything off; Cheer only with three boon policies (`greedy` value table, `random`, `hold` = Overcharge to 15 pips); events only with `safe` (boon card option a, fight Scrinch), `big` (option b) and `skip` (pay every Scrinch toll); and both on (greedy, safe). `fight` is the same as `safe` in the simulator because it never pays the toll. 1,000 players each. Nothing in `content/` changed.

#### Conclusions

1. **The Cheer Meter only works in one area.** A catch gives +1 pip (+2 for a rare or better) and an escape takes -3, so the meter only rises when the catch rate is above about 75%. Fills per 100 hunts by area: Wrapping Room 7.0, Reindeer Stables 3.1, Cookie Pantry 1.3, Carol Loft 0.9, **Toy Workshop 0.2** (one boon per 500 hunts). Overall the median fill takes 14 hunts (target 15 to 25) but the p90 is 103 (target under 45), and 70% of pips earned are lost to escapes (target under 40%). Elves hit hardest, bosses, are exactly where the meter drains. Recommendation: cut the escape loss to -1 (or -1 for commons, 0 against rare and above), and give the Workshop and Loft a way to earn pips (for example, order board steps or Readiness).
2. **Cheer is a nicety, not an engine.** It cuts total hunts to rank 5 by only 1.9% (1,262 against 1,286 with greedy picks, 1.2% random, 1.6% hold), under the plan's 5% "decoration" line, though a boon hunt clearly feels strong (catch rate 86% under a boon against 55% outside, gold per hunt 192 against 103). Boons are active in only 8% of hunts. That is a safe place to be; there is room to make it stronger once the meter fills more often.
3. **Three boons are dead and a few are too good.** Pick rate when offered: Free Bait 0%, Cosy Mittens 0%, Full Sack 4%. At the top: Santa's Blessing 100%, Cocoa Rush 90%, Points Parade 89%, Starfall 65%, Mulligan 66% (the 40% "too strong" line is crude with three cards on offer, but the gap between 0% and 100% is the point). The three policies finish within 1% of each other, so there is no solved game. Recommendation: rework Free Bait, Cosy Mittens and Full Sack, and trim the top rares.
4. **Overcharge is not a real choice yet.** Holding to 15 pips finishes the game at the same pace (1,265 against 1,262) but halves boons (0.9 against 1.8 draws per 100 hunts); every held draw shows a rare or better (against 68%), and 68% show a legendary (18%). It is a fine "save for a big one" option, but the p90 wait is 372 hunts, and the escape penalty (-5 while held) plus low catch rates makes holding in most areas a trap. It works as a risk choice only in the Wrapping Room.
5. **Events are slightly too frequent, and Scrinch is half grudge.** 2.0 events per 100 hunts (target 1.5 to 1.8): boon cards 0.6, Grand Gifts 0.27, Scrinch 1.15. About 49% of Scrinch events (28% of all events) come from the boss-escape grudge, under the one-third line overall but high for Scrinch. Gaps between events: min 10, median 39, p90 88, max 330 to 440. Grand Gifts: 3.5 to 3.7 per player per game, which fits "a handful".
6. **Scrinch bites too little and fighting is worth it.** Fighting wins 52% of challenges (target 60 to 80%). Paying every toll (`skip`) costs 16 tolls and about 10,100 gold per player, 7% of gold earned, so the toll is cheap. The pace still favours fighting: safe 1,244 hunts, skip 1,253, big 1,266. The toll could cost more.
7. **Event and Cheer gold is small, but the pace gain stacks.** Boon-card gold is 1 to 2% of gold earned, well under the 15% line. Events alone speed the game by 3.3% (1,244, `safe`); both together 5.1% (1,221), against the plan's goal of 10 to 20%. Rank 2 and 3 stay inside the band (242 and 450); rank 4 is still too fast (377 against 600).
8. **Boon card option a beats option b by about 2% (1,244 against 1,266).** The "big" option is not worth more than the "safe" one in pace terms. Worth a look at what option b offers, since a choice that is never worth taking is not a choice.
9. **The earlier findings still hold:** the Toy Workshop is the rough patch (catch rate 40%, 43% of gold earned lost to pillage), gold piles up (about 23,000 at rank 4, 89,000 at the end), and the portrait goal is not a real target (Pantry done at hunt 57, Stables 170 hunts before the rank-up). Events and boons do not change these.
10. **Progress feel is fine, and Cheer helps only a little.** Any good thing (catch or milestone, now including a full meter or an event): median gap 1, p90 3, p99 7. Counting milestones only, p90 4 to 5 and the median player's worst dry spell is 25 hunts, against 26 with no Cheer or events. The long dry spells are in the Workshop, which is exactly where the meter never fills; fixing finding 1 is the most direct fix for them.

#### Numbers (1,000 players each)

| Scenario | Hunts to rank 5 (median) | Change | Ranks 1 to 4 (median) |
| --- | --- | --- | --- |
| Everything off | 1,286 | | 121, 267, 472, 402 |
| Cheer, greedy picks | 1,262 | -1.9% | 119, 266, 480, 385 |
| Cheer, random picks | 1,271 | -1.2% | 120, 265, 479, 388 |
| Cheer, hold (Overcharge) | 1,265 | -1.6% | 121, 263, 478, 390 |
| Events, safe (a, fight) | 1,244 | -3.3% | 119, 250, 453, 391 |
| Events, big (b, fight) | 1,266 | -1.6% | 120, 258, 464, 396 |
| Events, skip (pay toll) | 1,253 | -2.6% | 119, 259, 455, 393 |
| Cheer greedy + events safe | 1,221 | -5.1% | 118, 242, 450, 377 |

Cheer (greedy): 1.8 draws per 100 hunts, 0.60 pips per hunt, 8% of hunts under a boon, rare or better in 68% of draws and a legendary in 18%, pity forces 6% of draws. Pick rates (greedy): Double Haul 47%, Steady Hands 47%, Lucky Stocking 16%, Sweet Tooth 16%, Free Bait 0%, Cosy Mittens 0%, Starfall 65%, Full Sack 4%, Cocoa Rush 90%, Points Parade 89%, Mulligan 66%, Santa's Blessing 100%, Boss Bell 70%, Cheer Surge 44%.

Not measured: whether the cards and event text read clearly and whether a choice is interesting; that needs the human playtest on `:integration`. Event gold is only counted for boon cards (Grand Gift and Scrinch rewards are inside hunt()).

### Report 3: tweak suggestions and what they do (1,000 players each, all systems on, greedy boons, safe events)

Reference run (before any tweak): 1,221 hunts to rank 5; ranks 118, 242, 450, 377; Cheer fills per 100 hunts Pantry 1.5, Wrapping Room 7.2, Toy Workshop 0.2, Stables 3.2, Loft 1.1. The variants below were run on copies of `content/` (`--content <dir>`).

**Tried and reverted (eddy: the meter filled too fast): Cheer escape penalty 3 to 2 (held stays 5).** Median 1,205 hunts (-1.3%), hunts per fill median 13 (p90 73, was 98), pips lost to escapes 62% (was 70%). Fills per 100 hunts: Pantry 2.1, Wrapping Room 7.6, Toy Workshop 0.2, Stables 4.3, Loft 1.4. It helps the Stables most, but the Toy Workshop stays at 0.2 (one boon per 500 hunts) because a 42% catch rate cannot beat a -2 penalty at +1 a catch.

| Issue | Suggestion | Simulated effect |
| --- | --- | --- |
| Rank 4 too fast | Raise the Yule Marshal (rank 5) point requirement from 160,000 to 217,000. Same effect as cutting every Stables elf's points by a third (rank 4 median 569), but one number, and it leaves Stables gold and loot alone. | Rank 4 median 377 to 561 (target 600), total 1,221 to 1,402; other ranks unchanged |
| Cheer in every area | Beyond -2: escape -1 and held -2 gives Pantry 3.7, Wrapping Room 8.0, Toy Workshop 0.5, Stables 6.1, Loft 2.5 fills per 100 hunts and p90 per fill 45 (target under 45), total 1,197 hunts. The Toy Workshop still gets only about one boon per 200 hunts. To make it fill "occasionally" there, give the Workshop pips from its own loop (an order-board step gives +2 pips), or a Workshop-only meter size of 7. Both need code. | See left |
| Overcharge payoff | Holding to 15 pips already gives a rare or better card in 100% of draws (68% for a normal cash-in) and a legendary in 68% (18%), yet finishes at the same pace (1,265 against 1,262), with half as many boons. Making the top draw even richer (Blazing 0/50/50) moved nothing (hold 1,224 against 1,221). Letting a Blazing draw keep **two** of the cards helped a little (hold 1,217, 0.3% faster than normal cash-in). With the escape cut to -1 (held -2) and two picks it is 1,194 against 1,197 for cash-in: roughly equal. Suggestion: two picks plus boon length +50% on an Overcharged draw, or make Overcharge a pure bragging/risk tool and accept equal pace. | Hold is never more than 0.3% ahead; a payoff needs to be worth about 3 to 5% to feel like a gamble that pays |
| Scrinch toll | Triple the toll (percent tolls 9 to 12% of gold, flat tolls 6 to 12 H). Paying every toll then costs about 27,000 gold per player (18% of gold earned, was 10,100) and finishes 2.9% slower than fighting (1,256 against 1,221); at six times it is 47,800 gold (1,279) and too harsh. | Recommend x3; skipping stops being the free choice |
| Boons | Left as is (decided). | |

**Why the Toy Workshop is rough.** Three things stack. (1) The elves are tough for the gear on hand: commons have 450 to 750 power and the trap at that point is the 900-power Nutcracker Jaws or a weaker one, so a typical common is caught 42% of the time (the Wrapping Room 86%, Stables 78%), and bosses only 9% (mini bosses 20%). (2) Escapes are expensive there: mini bosses and bosses are 6% of encounters but pillage on 35% and 60% of escapes, and their pillage takes a percentage of gold you are carrying (5% and 8%, capped at 10 and 15 times the elf's gold, up to about 10,000 gold), while the Workshop pays only about 70 gold a hunt. So 43% of the gold earned there is lost to pillage (3 to 18% elsewhere). (3) It is the longest stay: a median 553 hunts, with a longest escape streak around 12 and a dry spell of 25 hunts at the worst, and Cheer never fills there. Suggestions: lift the commons' catch rate to about 55% by lowering their power a little (about -15%) or adding a Workshop trap or base at the start; cap the pillage gold in the Workshop at about 5 times the elf's gold; and give the area some pips.

**Portrait goal and a harder boss.** Making the rare elves rarer does nothing useful: with every rare weight at 40% the Stables portrait finishes 146 hunts before the rank-up (171 before), and the Pantry and Stables portraits drop to a 65 to 78% completion rate. Making mini bosses and bosses 40% stronger (together with the 217,000 threshold) does push the Toy Workshop portrait to 56 hunts after the rank-up and the Wrapping Room to 96 after, but the Stables portrait is still done 329 hunts before the rank-up (hunt 1,162 against 1,484), and the Workshop pillage cost rises to 53% and the Stables to 30%. Reason: the rank-up threshold, not the boss, is the long pole in the Stables. Raising the threshold alone makes the portrait goal even easier. So a harder boss only works where the boss is the last thing a player needs: suggestion is a medium rise (+15 to 20% power on Antler Ripper and Cinderhoof only, not Workshop bosses, which already hurt), and to treat the portrait as a bonus that is finished "about 20 to 40% of hunts after the rank-up" by moving the boss to the end of the area's loop (for example the sleigh run launching only after 60 hunts), not by making catches rarer.

### Report 4: the tuning round that was built (1,000 players, Cheer and events on, greedy boons, safe events)

eddy approved: rank 5 at 217,000 points; Scrinch tolls x3; Toy Workshop commons 15% weaker, a pillage cap and Cheer pips from the order board; an Overcharged draw keeps two boons; Antler Ripper and Cinderhoof stronger and Cinderhoof only after the second sleigh launch; escape penalty back to 3. An Overcharged draw is two cards, both rare or better, and you pick one (eddy's wording; first tried as keep-two-of-four, which was 0.7% faster than cashing in).

| Measure | Before | After |
| --- | --- | --- |
| Hunts to rank 5 (median) | 1,221 | 1,342 |
| Hunts in ranks 1 to 4 | 118, 242, 450, 377 | 118, 242, 409, 568 |
| Cheer fills per 100 hunts: Pantry, Wrapping Room, Workshop, Stables, Loft | 1.5, 7.2, 0.2, 3.2, 1.1 | 1.5, 7.2, 4.1, 3.3, 1.1 |
| Hunts per fill (p10 / median / p90) | 9 / 14 / 98 | 7 / 15 / 63 |
| Toy Workshop catch rate (commons) | 40% (42%) | 45% (48%) |
| Toy Workshop pillage as share of gold earned | 43% | 29% |
| Scrinch fight win rate | 52% | 59% |
| Paying every toll: gold per player, pace against fighting | 10,100 (7%), +0.7% | 39,600 (19%), +2.1% |
| Overcharge (hold, no perk) against cash-in | 0.0% | 2.3% slower (1,373 against 1,342); second pick 1.0% faster |
| Median catches per player: Antler Ripper, Cinderhoof | 3.7, 2.6 | 5.7, 4.2 |

Findings:
- **Pace is on target again.** All four ranks are within 25% of target, including rank 4 (568 against 600). Total 1,358 against the old 1,221 is the intended cost of the higher rank 5 threshold; Cheer and events still shave about 6% off (1,453 without them).
- **The Toy Workshop now fills the meter** about once per 25 hunts of order work, 4.1 per 100 hunts (was 0.2). That is close to the Stables (3.3) and not far under the Wrapping Room (7.2). If it feels like too much, `orderPips` 2 to 1 halves it.
- **The pillage cap only works at 2 times the elf's gold.** At 5 times it never binds (the 8% share of held gold is lower), and pillage stayed at 41%; at 2 times it falls to 29%. The Stables boss pillage (30% of gold earned there) is now the highest.
- **The portrait goal still finishes well before the rank-up in the Stables:** Cinderhoof first caught around hunt 1,004, rank-up about 1,358, so 323 hunts early. Requiring five launches moves Cinderhoof to 1,094 (255 early). The Stables are 512 hunts long now, so the portrait cannot be the long pole unless the boss gate is much later or the area's loop is made longer. Suggestions: a 5-launch gate, or Cinderhoof only at a higher Readiness run (for example a Rush run), or accept the portrait as a bonus for the first half of the area.
- **Overcharge perks (one per held draw, you choose):** against cashing in at 10 (1,342 hunts), holding with no perk is 2.3% slower (1,373); with a second pick 1.0% faster (1,329); with boons 50% longer 0.4% slower (1,347); with two Santa's Blessings back to back (they do not stack, so six hunts of x2.5 power) 0.4% slower (1,348; one Blessing was 2.5% slower at 1,375). Only the second pick makes Overcharge pay, because a held draw is rare, so the perk needs to beat three times as many cash-ins. Longer boons and the double Blessing are close to even; if you want them to tempt, raise them (boons 100% longer, or three Blessings).
- **Bait pillage cut:** a thief going for bait now finds none 50% of the time for bought bait and 85% for crafted bait. Gold lost to pillage over a game is 51,000 per player (52,400 before) and pillage cost as a share of gold earned in the Pantry falls from 5% to 3%; bait theft was a small part of the loss, so the change is mostly about feel (crafted ladder bait, which is hard to rebuy, is now almost safe).
- **Gold:** earned per player rises to about 205,600 (from 149,000) because the game is longer; pillage losses 52,400. Gold still piles up late.
- **Progress feel:** any good thing gap p90 2, milestones p90 3, worst dry spell for the median player 25 hunts (11 counting catches).

### Report 5: parallel Toy Workshop orders (1,000 players, seed 42, Cheer and events on, greedy boons, safe events)

eddy found the Order Board too fiddly: the three slots had to be filled in order with a given trap type, so almost every hunt wanted a swap. The board now has three standing orders (Clockwork, Starlight, Frost); every catch fills the order for the armed trap's type. See the Toy Workshop section of `docs/DEVELOPER_NOTES.md`.

- **The simulated player no longer swaps for the board.** It stays on its best trap, buys the cheapest trap of any type it lacks, and only brings the best trap for an inspecting Hammerhand or General Grimbolt. That is why its old Workshop catch rate (46%) was artificially low: it kept swapping to traps that matched the slot, not the elf.
- **First try, no rebalance:** the Workshop commons were caught about 90% of the time and rank 3 took about 210 hunts (target 400, "too fast"), so rank 5 came at about 1,090 hunts. Cheer fills in the Workshop also jumped to 9.0 per 100 hunts, so each counted catch now adds 1 pip, not 2.
- **Built:** Workshop commons power 1,200 / 1,500 / 1,850 (were 380 / 510 / 640).
- **Result:** median 1,212 hunts to rank 5 (1,359 before). Hunts in ranks 1 to 4: 118, 237, 324, 532 (targets 150, 250, 400, 600, all ok). Toy Workshop: 256 hunts, catch rate 54% (commons 88% of encounters at 55%, rare 50%, mini boss 45%, boss 26%), bait 8% of gold, pillage 15% of gold earned there. About 30 orders finished per player, Hammerhand 4.3 and General Grimbolt 2.5 catches, Cheer fills 3.6 per 100 hunts in the Workshop (4.1 before), 3.4 per 100 overall, median 16 hunts per fill.
- **Not simulated:** the Triple Crate, because the bot never swaps for it. It adds 800 gold and every crate reward per 9 catches if you cycle all three types, which is about one extra crate per three orders; watch it in play and retune `tripleGold` if it feels too strong or too weak.

### Report 6: Scrinch's random events removed (1,000 players, seed 42, Cheer and events on, greedy boons, safe events)

Scrinch challenges, tolls and the boss-escape grudge are gone; random events are now only Santa and Mrs. Claus boons and Grand Gifts. The chance per hunt went from 2.5% to 1.5% so the boon rate stays the same (it was 60% of 2.5%). The Grand Gift pity bar now grows only by +5% per boon.

- **Pace unchanged:** median 1,208 hunts to rank 5 (1,212 in Report 5). Hunts in ranks 1 to 4: 117, 236, 325, 533 (targets 150, 250, 400, 600, all ok).
- **Events:** 1.15 per 100 hunts (boon cards 0.92, Grand Gifts 0.23), median 63 hunts between events (p90 163), 14 events per player, 2.8 Grand Gifts per player. Boon-card gold is 3,837 per player, 2% of gold earned. Report 2's 2.0 per 100 hunts is now about 1.15, with no more grudge-driven events.
- **Gone from the report:** Scrinch fight win rate, tolls paid and the `skip` and `fight` policies (Reports 2 to 4 keep their old numbers as history).

### Report 7: the full-collection benchmark (1,000 players, seed 42, Cheer and events on, greedy boons, safe events)

New standard metric: hunts until every one of the 28 elves has been caught. The simulated player used to stop at rank 5. It now carries on, hunting only rooms that still hold an uncaught elf, until the collection is complete or it hits 20,000 hunts. All other stats in the report are still frozen at the moment of rank 5. Run on `integration` with PR 66 (the Shredwell retune) included.

| Metric | Result |
| --- | --- |
| Players reaching rank 5 | 1,000 of 1,000 |
| Hunts to rank 5 | median 1,226 |
| Players catching all 28 elves | 1,000 of 1,000 (100%) |
| Hunts to catch all elves | **mean 1,252**, median 1,240, p10 1,123, p90 1,400 |
| Extra hunts after rank 5 | p10 0, median 0, p90 41 |

- **Reading it:** the collection is essentially complete by the time rank 5 is reached, so the two benchmarks differ by only about 14 hunts at the median. Boss keys, the Loft detour and the Pantry-to-Stables chain mean a player who ranks up has already met nearly every elf. The Naughty List does not add a long tail for this bot.
- **Caveat:** the bot hunts to rank up and keep catching bosses, so it is a fairly thorough collector. A human who skips the Carol Loft or the mini bosses would take longer, because rank 5 does not need the Loft side area. If eddy wants collection to be a real second goal, the elves to watch are the rare ones and the Loft elves (see the first-catch tail table in the full run).

### Report 8: Cheer Meter resets on travel (200 players, seed 42)

Travelling now clears pips, Overcharge, carry-over, an open draw and active boons. The simulated player cashes in a full meter right away and rarely holds a charge across a move, so nothing shifted: median **1,234 hunts to rank 5**, and **1,243 hunts to catch every elf** (100% of players; mean 1,253, p10 1,134, p90 1,374). Cheer tempo is unchanged: median 16 hunts per fill (p10 9, p90 65), 3.3 draws per 100 hunts. The reset closes the loophole of stockpiling a meter in an easy area and cashing it at a harder one; the simulator does not play that exploit, so it cannot measure what the reset prevents.

### Report 9: Cinderhoof harder with maxed gear (1,000 players, seed 42, Cheer and events on, greedy boons, safe events)

eddy: Cinderhoof's catch rate with maxed gear was too high for a boss. The best Stables build (Snow Globe Prison, Sleigh Runner base, Wind-up Key Charm, power 3,720, luck 6, Frost) caught him 44% of the time; the Sleigh-Bell Snapper build 42%. His power went from 7,000 to **16,800**, which puts the best build at about 25% and the Snapper build at about 23% (Madame Shredwell is about 30% at her rank). Luck barely counts against a boss (x0.1), so only power moves the number.

| Metric | Before (7,000) | After (16,800) |
| --- | --- | --- |
| Best-gear catch rate vs Cinderhoof | 44% | about 25% |
| Hunts to rank 5 | median 1,226 | median 1,266 |
| Hunts to catch all 28 elves | mean 1,252, median 1,240, p10 1,123, p90 1,400 | mean 1,301, median 1,279, p10 1,162, p90 1,461 |
| Ranks 1 to 4 (median hunts) | 117, 237, 333, 538 | 117, 237, 333, 577 |
| Stables hunts, catch rate | 521, 77% | 558, 77% |
| Stables boss catch rate (bot) | 35% | 19% |
| Cinderhoof catches per player | 5.0 | 2.9 |
| Players who ever catch Cinderhoof | 100% | 94% |

- **Reading it:** rank 4 takes about 40 hunts longer (538 to 577), since the sleigh launch needs Cinderhoof to come and go, and the full collection about 40 more (3%). Both stay inside the rank targets (rank 4: 577 against 600). The 6% who never catch him reach rank 5 without it, because rank 5 needs points, not the boss.
- **Not retuned:** gear that is not maxed now catches him well under 25% (for example a Frost trap with 3,000 power is about 13%), so most players need several sleigh launches and the crafted gear; that is the intent.

### Report 10: Carol Horn luck 10 to 1 (1,000 players, seed 42, Cheer and events on, greedy boons, safe events)

eddy: the Carol Horn (a rank 2 Carol trap) caught Stables commons 98% with the best build, beating on-type Frost and Clockwork gear. Luck 10 to 1, power left at 600, and Shredwell with Carol must stay around 30%.

| Metric | Before (luck 10) | After (luck 1) |
| --- | --- | --- |
| Hunts to rank 5 | median 1,264 | median 1,355 |
| Hunts to catch all 28 elves | mean 1,300, median 1,277, p10 1,161, p90 1,439 | mean 1,384, median 1,366, p10 1,236, p90 1,556 |
| Ranks 1 to 4 (median hunts) | 117, 237, 333, 575 | 117, 248, 405, 581 |
| Commons catch rate: Wrapping Room / Toy Workshop / Stables / Carol Loft | 88% / 56% / 80% / 61% | 77% / 44% / 78% / 58% |
| Madame Shredwell catches per player | 1.3 | 1.2 |

**Stables commons, same Yule Log Base and Mistletoe Charm (Hay Hoarder / Bell Thief / Harness Snipper, average):**

| Trap | Type there | Catch | Average |
| --- | --- | --- | --- |
| Jack-in-the-Box (rank 1) | Clockwork | 60 / 51 / 52% | 55% |
| Star Lantern (rank 2) | Starlight | 66 / 46 / 40% | 51% |
| Carol Horn (rank 2) | Carol, weak to none | 69 / 61 / 54% | 61% |
| Icicle Jar (rank 2) | Frost, on-type | 76 / 68 / 54% | 66% |
| Nutcracker Jaws (rank 3) | Clockwork | 77 / 69 / 70% | 72% |

- **Reading it:** the Horn now sits 6 points above the rank 1 trap, 10 above the Star Lantern and 5 below an on-type rank 2 Frost trap. It no longer outshines the on-type traps. The best Carol build (Wishing Star Pedestal) is about 70%; before it was 98%.
- **Shredwell:** Carol Horn on a Candy Cane Platform with a Mistletoe Charm is 30% (31% before), 35% with a Wind-up Key. Power was not raised: luck cannot be traded for power here without lifting Shredwell (+2 points per 50 power).
- **Cost:** the game is 7% longer, because the Horn also made the Wrapping Room and Carol Loft quicker. Rank 3 is 405 against 400. The Toy Workshop commons (44%, target 55 to 65%) were already below target before this change and are not retuned.

### Report 11: area baits and the sleigh run cost (200 players, seed 42, Cheer and events on)

Built on `integration` (eddy, 28 Nov). Each area only works with its own bait (a wrong bait always fails the catch), new baits Glitter Gumdrop 16 and Honey Lozenge 8, Peppermint Bark 50 to 40, Hot Cocoa 90 to 45; the sleigh run costs 100 gold upkeep per hunt, catches pay 25% gold while it is on, and it can be abandoned. `npm run balance` gains section 1c (net gold per hunt per area, three gear tiers, farm index) and 1d (Reindeer Stables with the run off and on). Details in [Developer notes](DEVELOPER_NOTES.md#area-baits-and-the-sleigh-run-cost-eddy-28-nov-2026-built-on-integration).

| Metric | Before | After |
| --- | --- | --- |
| Hunts to rank 5 | median 1,460 | median 1,697 |
| Hunts to catch all 28 elves | median 2,433 (p10 1,562, p90 4,251) | median 2,781 (p10 1,798, p90 5,308) |
| Ranks 1 to 4 (median hunts) | | 127, 291, 444, 810 (targets 150, 250, 400, 600; rank 4 flagged too slow) |
| Net gold per hunt, Stables, recommended gear | 335 (run on 368) | 304 off, -23 on |

The simulated player only starts a run with the whole cost in hand and a Snow Globe Prison or Sleigh-Bell Snapper, and abandons a run it cannot pay for; without that rule it never saved the 25,000 gold for the trap.

### Report 32: Act II trap ladders (walkthrough profile, 12 players, seed 1, Cheer and events on; 1 Dec)

Power change only (trap powers moved apart, Act II elves x2.1 to x4 on commons and rares, phase lifts added; see Developer notes, Act II trap ladders). Compared with `integration` before the change on the same seed:

| Branch | Seal before (p10 / median / p90) | Seal after (p10 / median / p90) |
| --- | --- | --- |
| Tide (Brine Shelf + Thermal Vents) | 479 / 1,292 / 2,126 | 1,164 / 3,426 / 9,345 |
| Carol (Chime Gallery + Snowlight Playhouse) | 2,160 / 2,887 / 3,766 | 5,672 / 11,845 / 18,510 |

Hunts to rank 5 are unchanged (Act I is untouched). Rank 7 is not reached inside the 20,000 hunt cap in either run (the rank 6 and 7 gates were raised in PR 137, so that is expected). A trial that raised gold on every Act II elf by 1.7x changed nothing (Tide 3,426, Carol 11,845), so the slowdown is boss and lure fights and crafting, not gold; points and gold are untouched in this PR. The Carol branch is now the long one by a wide margin; if eddy wants it nearer 3,000 to 5,000 hunts, the levers are the Chime Gallery and Playhouse area factors (x2.5, x2.14), the Full Carol requirement and the Carol boss powers.

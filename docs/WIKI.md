# The Naughty List: wiki

Everything about the game for players: every area, elf, item and rule, with a full-game walkthrough at the end. Numbers come from `content/*.json`; this page is one of the four tracked docs (three in `docs/`, plus the UI design canvas, which lives only as an artifact) (see [Developer notes](DEVELOPER_NOTES.md) for design discussion and [Balance notes](BALANCE.md) for catch-rate and pace analysis). Update it in any PR that changes what a player can see or do.


## Contents

- [Overview](#overview)
- [Locations](#locations)
  - [Cookie Pantry](#cookie-pantry)
  - [Wrapping Room](#wrapping-room)
  - [Toy Workshop](#toy-workshop)
  - [Reindeer Stables](#reindeer-stables)
  - [Carol Loft](#carol-loft)
  - [Hearthfire Kitchens](#hearthfire-kitchens)
  - [Act II: the Under-Ice and the Frost-Chime Gallery](#act-ii-the-under-ice-and-the-frost-chime-gallery)
- [Elves and bosses](#elves-and-bosses)
- [Ranks](#ranks)
- [Traps](#traps)
- [Bases](#bases)
- [Baits](#baits)
- [Charms](#charms)
- [Power types](#power-types)
- [Crafting and materials](#crafting-and-materials)
- [Hunting](#hunting)
- [Allure](#allure)
- [Luck, power and catch odds](#luck-power-and-catch-odds)
- [Pillage](#pillage)
- [Area objectives](#area-objectives)
- [Keys and unlocks](#keys-and-unlocks)
- [Cheer Meter](#cheer-meter)
- [Random events](#random-events)
  - [Santa's trust](#santas-trust)
- [Elf Guilds](#elf-guilds)
- [Hunters and profiles](#hunters-and-profiles)
- [Scrinch](#scrinch)
- [Achievements](#achievements)
- [Goals and tips](#goals-and-tips)
- [Glossary](#glossary)
- [Walkthrough](#walkthrough)
  - [Rules that decide everything](#rules-that-decide-everything)
  - [1. Cookie Pantry (rank 1, 0 to 2,500 points)](#1-cookie-pantry-rank-1-0-to-2500-points)
  - [2. Wrapping Room (rank 2, to 12,000 points)](#2-wrapping-room-rank-2-to-12000-points)
  - [3. Toy Workshop (rank 3)](#3-toy-workshop-rank-3)
  - [4. Reindeer Stables (rank 4, to 217,000 points; 5,000 g + Cog Key)](#4-reindeer-stables-rank-4-to-217000-points-5000-g--cog-key)
  - [Carol Loft (optional side area)](#carol-loft-optional-side-area)
  - [Hearthfire Kitchens (optional side area, rank 4)](#hearthfire-kitchens-optional-side-area-rank-4)
  - [Cheer Meter and Overcharge](#cheer-meter-and-overcharge)
  - [The last elves](#the-last-elves)

## Overview

**The Naughty List** is an original Christmas trap-and-catch browser game for eddy and friends. **Scrinch**, a horned devil, has taken over Santa's secret lair at the North Pole and **hexed Santa's own elves** with brimstone soot. Santa hires you as an elf hunter. Catch a hexed elf and it goes on **The Naughty List**; Mrs. Claus's cocoa then brings it round.

You arm a **trap**, a **base**, a **bait** and optionally a **charm**, then press **Hunt**. **There is no wait timer**: every press is a hunt, and bait (gold) is the only pacing. Gold buys better gear, points raise your rank, and each area's boss drops a key and crafting parts for the next step. The first release covers ranks 1 to 5 and four main areas plus one side area.

Shops: the **Elf Emporium** sells gear and bait. **HQ** (the old Santa's Workshop) crafts what bosses and elves drop and holds the Guild Hall. The **Naughty List** screen is the collection of every elf you have caught.

## Locations

Areas of Santa's lair. Unlocking needs the rank, a gold fee and the previous area's boss key (see [Keys and unlocks](#keys-and-unlocks)). Travel between unlocked areas is free.

### Cookie Pantry

Rank 1 · starting area · Weak to: Clockwork Starlight

Santa's pantry, stacked with cookie jars and milk churns. The hexed baker elves never left.

Elves: Crumb Elf, Sprinkle Snatcher, Sootcap, Jarbelly the Glutton, Gingerbread Rascal

### Wrapping Room

Rank 2 · unlock 250 gold · Weak to: Starlight

Miles of ribbon and paper. The hexed wrappers still can't resist anything that shines.

**Key:** Gift-Tag Key, dropped by the local boss. A brass key on a gift tag, dropped by Madame Shredwell. It opens the Toy Workshop.

Elves: Ribbon Tangler, Tape Biter, Bow Burglar, Glitterbug, Spoolwick, Madame Shredwell

### Toy Workshop

Rank 3 · unlock 1,500 gold · Weak to: Clockwork

Benches, gears and paint pots. The hexed toymakers can't keep their hands off a wind-up.

**Key:** Cog Key, dropped by the local boss. A key cut from a clockwork gear, dropped by General Grimbolt. It opens the Reindeer Stables.

Elves: Cog Pincher, Paint Smudger, Stuffing Ripper, Wind-up Elf, Hammerhand, General Grimbolt

### Reindeer Stables

Rank 4 · unlock 5,000 gold · Weak to: Frost

Warm stalls, jingling harnesses and a sleigh that must be ready by Christmas Eve. The hexed stable hands crave the warmth and bolt from the cold.

Elves: Hay Hoarder, Bell Thief, Harness Snipper, Carrot Crook, Antler Ripper, Cinderhoof

### Hearthfire Kitchens: cooking

An optional side area with its own loop, all counted in hunts. Hunt for ingredients (flour, butter, parsnips, chestnuts, winter spice, honeycomb from the commons, fruit and recipe pages from the Pot Scraper, saffron and glaze from the Truffle Sniffer). Put a recipe in a **cooking slot** (you start with one; each chef you first catch can open another) and it cooks as you hunt: **a catch adds 3 heat ticks, an escape takes 1 away**. A dish is ready at its cook time and **Perfect for 4 ticks**; plate it with a tap (one plate a hunt; you are asked to confirm, because the dish leaves the stove). The hunt log names the slot of every dish note and records each kitchen action. Plated early it is Undercooked, left too long it is Overcooked and then Burnt, which becomes a Charcoal Lump and fills the kitchen with smoke for 5 hunts. A flare-up can jump a pot when 3 or more are busy.

- **Cooking slots and order tickets.** Your cooking slots are the stoves where dishes cook (dark rows). Order tickets are the paper orders on the rail (gold header): cook a dish on a stove, then plate it to serve the ticket. The panel shows your Challenge Spoons, how many tickets until the next spoon and a goal line for what to do now.
- **Tickets.** One regular ticket is always on the rail, so you cook what you are asked (skip it for 1 Challenge Spoon). Serving one pays cooking XP, gold, Santa's trust and, for every 4th ticket, a **Challenge Spoon**. Skipping a ticket costs a spoon. Perfect dishes earn more than Undercooked or Overcooked ones.
- **Cooking level 1 to 10.** Higher levels cook higher-star dishes. From level 4 a **banquet** (never bigger than your slots; with no Challenge Spoons you may skip it for a new one, but you still need to serve one to level up) (2 to 4 dishes plated one after another within 2 hunts, then 1) is always on the rail, and every level-up from 4 needs one. The kitchen gets harder as you climb: elves get stronger (Kitchen Rush), flare-ups more likely and every banquet needs Perfect dishes only.
- **Dishes are bait.** Each cooked dish keeps up to 3 portions as bait, which work in the Kitchens: more stars give more Allure and make the elves a bit weaker.
- **Cook-offs.** Challenge a chef (cooking level, a spoon, no wait after a loss) and the three judges ask for a starter, a main and a pudding, each with a wished taste. Serve the courses live while you hunt, each needing the chef's number of fresh dishes plated within 2 hunts of each other. Win 2 of 3 and the chef steps out for 2 hunts. During a cook-off you can't serve tickets or banquets: cook the course dish and plate it for the judges (or keep it as bait). You can abandon a cook-off, but the spoon is not refunded. **Chefs only come after a cook-off.** The Saucier needs level 2, the Pastry Hand 3 (opens slot 2), the Roastmaster 4, the Spice Keeper 5 (slot 3), Old Frostfin 6 (slot 4) and the Head Chef 7 (2 spoons).
- **The Head Chef** gets weaker for every different chef you catch: 8, 12, 16, 20 and 24%, 80% in all. He is never a sure catch.

### Carol Loft

Rank 2 · unlock 600 gold · side area · Weak to: Clockwork Frost Starlight

The draughty attic above the Wrapping Room, where hexed carollers sing flat on purpose. A side trip: nothing here is needed to move on, but it is where Carol traps are made.

Elves: Tin Whistler, Hoarse Caroller, Mistletoe Mumbler, Silver Piper, Choirmaster Hollowvoice

### Hearthfire Kitchens

Rank 4 · unlock 4,000 gold · side area (opens once the Reindeer Stables are unlocked) · Weak to: Hearthfire (and one core type for each common)

Santa's great kitchen under the Reindeer Stables, cold since Scrinch's soot snuffed the hearth. A side trip: nothing here is needed to move on, but it is where Hearthfire traps are made. Only Burnt Crust works as plain bait here, or a dish you cooked yourself. See [Hearthfire Kitchens: cooking](#hearthfire-kitchens-cooking).

Elves: Dough Pincher, Gravy Slurper, Spice Snatcher, Pot Scraper, Truffle Sniffer, and the chefs Ladleby Brothwell, Tilda Sugarsnap, Grubb Spitturn, Pepperina Snuffwick, Old Frostfin and Head Chef Sootsimmer

### Act II: the Under-Ice and the Frost-Chime Gallery

Beating Cinderhoof drops the **Glacier Crest**, which opens a fork at Rank 5. Pick a branch (you can do both, in either order). Each branch has two areas, a rare-elf loop of its own, and a boss. Finishing a branch (the Tide route's Baron Slagfrost, or the Carol route's end boss) drops the **Sunken Bell Key**, which opens the Sunken Bell-Vault. The route you finished decides how you dive there, and finishing both gives the best dives.

| Branch | Area | Rank · fee | Loop | Boss and key |
|---|---|---|---|---|
| Tide | The Brine Shelf | 5 · 15,000 | Tidal Cycle | Lady Rime-Tide, Glacier Rudder Key (unlocks nothing yet) |
| Tide | The Thermal Vents | 5 · 20,000 (after the Brine Shelf) | Pressure Boiler | Baron Slagfrost, Sunken Bell Key |
| Carol | The Chime Gallery | 5 · 15,000 | Choir Board | Dame Featherfrost, Chime-Master's Key |
| Carol | The Snowlight Playhouse | 5 · 20,000 (after the Chime Gallery) | Setlist | Diva Glacianne, Sunken Bell Key |
| Either | The Sunken Bell-Vault | 5 · 40,000 (with the Sunken Bell Key) | Dives | Commodore Gleamtusk, Soot-Iron Key |

Each area has three commons, a rare that can drop a good material, a few phase-gated rares, a mini boss and a boss. Tide areas are home to Tide traps, Carol areas to Carol traps. Plan on well over a thousand hunts per branch and several thousand hunts for each of Ranks 6 and 7.

## Elves and bosses

Tiers: **common** and **uncommon** fill most hunts, **rare** elves are about 5%, **mini bosses** and **bosses** only appear through each area's objective (or Boss Duel for bosses). Effectiveness: weak ×1.5, resists ×0.5, immune ×0 (cannot be caught by that type); unlisted types are normal.

### Cookie Pantry

| Elf                                                            | Tier     | Power | Gold | Points | Effectiveness  | Loot                                  |
|----------------------------------------------------------------|----------|-------|------|--------|----------------|---------------------------------------|
| **Crumb Elf**                   | Common   | 40    | 12   | 20     | —              | —                                     |
| **Sprinkle Snatcher**   | Common   | 70    | 18   | 30     | Clockwork weak | Candied Peel (10%)                    |
| **Sootcap**                       | Uncommon | 100   | 25   | 45     | Starlight weak | —                                     |
| **Jarbelly the Glutton**         | Uncommon | 180   | 40   | 70     | Clockwork weak | Cookie Tin (30%)                      |
| **Gingerbread Rascal** | Rare     | 160   | 60   | 100    | Frost weak     | Sugar Glass (50%), Brass Spring (15%) |

### Wrapping Room

| Elf                                                        | Tier      | Power | Gold | Points | Effectiveness                     | Loot                                               |
|------------------------------------------------------------|-----------|-------|------|--------|-----------------------------------|----------------------------------------------------|
| **Ribbon Tangler**     | Common    | 150   | 40   | 60     | Frost weak                        | Sugar Twist (25%), Ribbon Candy (2%)               |
| **Tape Biter**             | Common    | 220   | 55   | 85     | Starlight weak                    | Sugar Twist (20%), Ribbon Candy (2%)               |
| **Bow Burglar**           | Common    | 280   | 70   | 100    | Starlight weak, Clockwork resists | Candied Peel (30%), Ribbon Candy (2%)              |
| **Glitterbug**             | Rare      | 350   | 110  | 160    | Starlight weak, Clockwork resists | Sugar Glass (50%)                                  |
| **Spoolwick**               | Mini boss | 600   | 160  | 300    | Starlight weak, Clockwork resists | Golden Ribbon (100%)                               |
| **Madame Shredwell** | Boss      | 1,100 | 300  | 550    | Carol weak, Clockwork resists     | Enchanted Wrapping (100%), Jingle Bell Charm (25%) |

### Toy Workshop

| Elf                                                        | Tier      | Power | Gold | Points | Effectiveness                 | Loot                   |
|------------------------------------------------------------|-----------|-------|------|--------|-------------------------------|------------------------|
| **Cog Pincher**           | Common    | 450   | 140  | 150    | Clockwork weak                | —                      |
| **Paint Smudger**       | Common    | 600   | 180  | 190    | Starlight weak                | —                      |
| **Stuffing Ripper**   | Common    | 750   | 220  | 230    | Clockwork weak, Frost resists | —                      |
| **Wind-up Elf**            | Rare      | 900   | 300  | 320    | Clockwork weak, Frost immune  | Sugar Glass (50%)      |
| **Hammerhand**             | Mini boss | 1,600 | 400  | 650    | Frost weak                    | Toymaker's Gear (100%) |
| **General Grimbolt** | Boss      | 2,800 | 700  | 1,300  | Clockwork weak, Frost resists | Clockwork Heart (100%) |

### Reindeer Stables

| Elf                                                      | Tier      | Power | Gold  | Points | Effectiveness                     | Loot                     |
|----------------------------------------------------------|-----------|-------|-------|--------|-----------------------------------|--------------------------|
| **Hay Hoarder**         | Common    | 1,000 | 300   | 350    | Frost weak                        | —                        |
| **Bell Thief**           | Common    | 1,300 | 380   | 420    | Frost weak, Starlight resists     | —                        |
| **Harness Snipper** | Common    | 1,600 | 450   | 480    | Clockwork weak, Starlight resists | —                        |
| **Carrot Crook**       | Rare      | 2,000 | 600   | 650    | Frost weak, Starlight resists     | Sugar Glass (50%)        |
| **Antler Ripper**     | Mini boss | 3,500 | 800   | 1,200  | Frost weak, Starlight resists     | Silver Sleighbell (100%) |
| **Cinderhoof**           | Boss      | 6,000 | 1,500 | 3,000  | Frost weak, Starlight immune | Brimstone Coal (100%), Steam Pearl (40%) |

### Carol Loft

| Elf                                                                      | Tier      | Power | Gold | Points | Effectiveness                 | Loot                   |
|--------------------------------------------------------------------------|-----------|-------|------|--------|-------------------------------|------------------------|
| **Tin Whistler**                       | Common    | 200   | 30   | 42     | Clockwork weak                | Hymn Reed (20%)        |
| **Hoarse Caroller**                 | Common    | 260   | 38   | 55     | Frost weak                    | Hymn Reed (20%)        |
| **Mistletoe Mumbler**             | Common    | 320   | 48   | 70     | Starlight weak                | Hymn Reed (20%)        |
| **Silver Piper**                       | Rare      | 500   | 85   | 130    | Carol weak                    | Hymn Reed (100%)       |
| **Choirmaster Hollowvoice** | Mini boss | 1,000 | 180  | 250    | Carol weak, Clockwork resists | Carol Songsheet (100%) |

## Ranks

Rank depends on points only (earned from catches). Points needed grow about 4× per rank. Ranks 6 and 7 come with Act II and take several thousand hunts each.

| Rank | Title            | Points needed |
|------|------------------|---------------|
| 1    | **Snow Scout**   | 0             |
| 2    | **Elf Deputy**   | 2,500         |
| 3    | **Hex Tracker**  | 12,000        |
| 4    | **Frost Warden** | 46,000        |
| 5    | **Yule Marshal** | 217,000       |
| 6    | **Bell-Warden**  | 30,000,000     |
| 7    | **Abyssal Marshal** | 100,000,000 |

## Traps

The main source of power and the only slot with a power type. Never consumed.

| Picture | Trap | Type | Power | Luck | Allure bonus | Rank | Price |
|---|---|---|---|---|---|---|---|
| <img src="../src/client/public/art/traps/starlit_stocking.webp" alt="Starlit Stocking" width="72"> | **Starlit Stocking** | Starlight | 60 | 0 | — | 1 | Crafted / reward |
| <img src="../src/client/public/art/traps/jack_in_the_box.webp" alt="Jack-in-the-Box" width="72"> | **Jack-in-the-Box** | Clockwork | 150 | 1 | — | 1 | 300 gold |
| <img src="../src/client/public/art/traps/star_lantern.webp" alt="Star Lantern" width="72"> | **Star Lantern** | Starlight | 300 | 2 | — | 2 | 1,200 gold |
| <img src="../src/client/public/art/traps/carol_horn.webp" alt="Carol Horn" width="72"> | **Carol Horn** | Carol | 600 | 1 | — | 2 | Crafted / reward (5× Hymn Reed, 1× Carol Songsheet + 600 gold) |
| <img src="../src/client/public/art/traps/icicle_jar.webp" alt="Icicle Jar" width="72"> | **Icicle Jar** | Frost | 500 | 2 | +5% | 2 | 3,000 gold |
| <img src="../src/client/public/art/traps/nutcracker_jaws.webp" alt="Nutcracker Jaws" width="72"> | **Nutcracker Jaws** | Clockwork | 900 | 3 | — | 3 | 9,000 gold |
| <img src="../src/client/public/art/traps/constellation_wreath.webp" alt="Constellation Wreath" width="72"> | **Constellation Wreath** | Starlight | 1400 | 5 | +5% | 3 | Crafted / reward (3× Enchanted Wrapping, 2× Brass Spring + 6,000 gold) |
| <img src="../src/client/public/art/traps/snow_globe_prison.webp" alt="Snow Globe Prison" width="72"> | **Snow Globe Prison** | Frost | 1800 | 4 | — | 4 | 25,000 gold |
| <img src="../src/client/public/art/traps/sleigh_bell_snapper.webp" alt="Sleigh-Bell Snapper" width="72"> | **Sleigh-Bell Snapper** | Clockwork | 2600 | 6 | +5% | 4 | Crafted / reward (3× Silver Sleighbell, 1× Clockwork Heart, 1× Nutcracker Jaws + 15,000 gold) |
| <img src="../src/client/public/art/traps/tidepool_pail.webp" alt="Tidepool Pail" width="72"> | **Tidepool Pail** | Tide | ??? | ??? | — | 4 | Crafted / reward (3× Steam Pearl, 1× Snow Globe Prison, 2× Silver Sleighbell + 20,000 gold). Saved for a future area: it can't be equipped yet |
| <img src="../src/client/public/art/traps/whirlpool_bell.webp" alt="Whirlpool Bell" width="72"> | **Whirlpool Bell** | Tide | 6600 | 10 | +5% | 5 | 55,000 gold |
| <img src="../src/client/public/art/traps/tinsel_trumpet.webp" alt="Tinsel Trumpet" width="72"> | **Tinsel Trumpet** | Carol | 4500 | 12 | — | 5 | 50,000 gold |
| <img src="../src/client/public/art/traps/bathysphere_crusher.webp" alt="Bathysphere Crusher" width="72"> | **Bathysphere Crusher** | Tide | 16800 | 8 | — | 5 | Crafted / reward (1× Abyssal Ice-Core, 2× Frozen Conch, 4× Tideglass Shard + 120,000 gold) |
| <img src="../src/client/public/art/traps/frost_chime_cornet.webp" alt="Frost-Chime Cornet" width="72"> | **Frost-Chime Cornet** | Carol | 8700 | 16 | +5% | 5 | Crafted / reward (1× Carol Horn, 3× Golden Tuning-Fork, 12× Silver Resin, 1× Brass Clapper + 100,000 gold) |
| <img src="../src/client/public/art/traps/boilerheart_geyser.webp" alt="Boilerheart Geyser" width="72"> | **Boilerheart Geyser** | Tide | 42500 | 7 | — | 5 | Crafted / reward (1× Boiler Heart, 1× Brass Diving-Seal, 30× Copper Scale + 200,000 gold) |
| <img src="../src/client/public/art/traps/sleigh_bell_carillon.webp" alt="Sleigh-Bell Carillon" width="72"> | **Sleigh-Bell Carillon** | Carol | 15400 | 20 | +5% | 5 | Crafted / reward (1× Gilded Baton, 2× Counterweight Sandbag, 1× Footlight Ruby, 1× Understudy's Script, 10× Stage Tinsel + 200,000 gold) |
| <img src="../src/client/public/art/traps/lighthouse_lantern.webp" alt="Lighthouse Lantern" width="72"> | **Lighthouse Lantern** | Starlight | 11200 | 12 | +5% | 5 | Crafted / reward (1× Star Lantern, 12× Abyssal Pearl-Dust, 8× Sunken Bronze, 4× Echoing Conch + 150,000 gold) |
| <img src="../src/client/public/art/traps/pressure_lamp.webp" alt="Pressure-Lamp" width="72"> | **Pressure-Lamp** | Starlight | 21500 | 10 | — | 5 | Crafted / reward (1× Lighthouse Lantern, 1× Boiler Heart, 8× Drowned Lamp-Glass, 2× Steam Pearl + 400,000 gold) |
| <img src="../src/client/public/art/traps/choir_lamp.webp" alt="Choir-Lamp" width="72"> | **Choir-Lamp** | Starlight | 19500 | 22 | +5% | 5 | Crafted / reward (1× Lighthouse Lantern, 1× Gilded Baton, 8× Drowned Lamp-Glass, 3× Resonant Bronze Shard + 400,000 gold) |
| <img src="../src/client/public/art/traps/twin_seal_star_lamp.webp" alt="Twin-Seal Star-Lamp" width="72"> | **Twin-Seal Star-Lamp** | Starlight | 34000 | 20 | +10% | 5 | Crafted / reward (1× Pressure-Lamp, 1× Choir-Lamp, 16× Drowned Lamp-Glass, 1× Maelstrom Core + 900,000 gold) |

## Bases

Add power, luck and Allure, and the later ones have a **type affinity** bonus to power when paired with the matching trap type.

| Base                      | Power | Luck | Allure bonus | Rank | Price                                                                                      | Good for                                                                                          |
|---------------------------|-------|------|--------------|------|--------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------|
| **Cardboard Box**         | 20    | 0    | —            | 1    | Crafted / reward                                                                           | —                                                                                                 |
| **Gingerbread Slab**      | 80    | 1    | —            | 1    | 500 gold                                                                                   | —                                                                                                 |
| **Candy Cane Platform**   | 200   | 1    | +5%          | 2    | 2,500 gold                                                                                 | —                                                                                                 |
| **Ice Block**             | 400   | 3    | —            | 3    | 8,000 gold                                                                                 | —                                                                                                 |
| **Yule Log Base**         | 600   | 5    | +10%         | 3    | Crafted / reward (3× Toymaker's Gear, 1× Golden Ribbon, 2× Sugar Glass + 4,000 gold)       | —                                                                                                 |
| **Toffee Anvil**          | 300   | 0    | —            | 2    | 3,500 gold                                                                                 | Bosses and mini bosses                                                                            |
| **Chestnut Brazier**      | 100   | 1    | +15%         | 2    | 3,500 gold                                                                                 | Cheap bait                                                                                        |
| **Wishbone Plinth**       | 50    | 4    | —            | 2    | 4,500 gold                                                                                 | Catching common elves                                                                              |
| **Sleigh Runner**         | 1300  | 2    | —            | 4    | Crafted / reward (2× Silver Sleighbell, 2× Toymaker's Gear + 12,000 gold)                  | Bosses, best with Clockwork traps; +10% power with Clockwork                                      |
| **Gingerbread Cottage**   | 550   | 4    | +30%         | 4    | Crafted / reward (3× Cookie Tin, 2× Golden Ribbon, 1× Candy Cane Platform + 8,000 gold)    | Cheap bait, best with Frost traps; +10% power with Frost                                          |
| **Wishing Star Pedestal** | 300   | 9    | —            | 4    | Crafted / reward (1× Clockwork Heart, 2× Enchanted Wrapping, 4× Sugar Glass + 12,000 gold) | Elves that resist your trap, best with Starlight and Carol traps; +10% power with Starlight/Carol |

## Baits

One bait is used on every hunt, whether it catches or not. Higher Allure pulls rarer elves more often. **Each area has its own bait**: a bait from another area still gets used up, but the catch always fails (a red warning on the Hunt screen, in the bait picker and on the Travel map tells you, and arriving with the wrong bait armed shows a notice). Cookie Pantry: Pantry Crumbs, Stale Cookie, Sugar Cookie, Fruitcake. Wrapping Room: Glitter Gumdrop, Ribbon Candy, Golden Bow Bonbon. Carol Loft: Honey Lozenge, Spiced Honey Drop. Toy Workshop: Gingersnap, Peppermint Bark. Reindeer Stables: Hay Biscuit, Hot Cocoa, Gilded Cocoa. If you run out of bait in the Cookie Pantry you sweep up free Pantry Crumbs (weak, home area only), so you can always rebuild. **Quick restock:** when your shop bait runs out, a card on the Hunt screen offers ×1, ×10, ×25, ×100 or as many as you can afford, with the gold cost, and arms the bait for you. It only offers bait that works in the area you are in. The Emporium and the bait pickers also show only the bait that works where you are; tick **Show baits for other areas** to see the rest. Elsewhere, with no bait and under 50 gold, Mrs. Claus slips you 10 of the cheapest bait that works where you are.

**Gold and bait.** Every area has cheap bait that earns gold and pricey bait that draws rare elves, mini bosses and bosses (the bait sheet calls them Budget bait and Premium bait). Every area pays far more gold per catch than the one before, and its bait costs more too, so you move on: arrive with your old trap, hunt at a low catch rate, save for the area's own trap, then go for the boss. Rare **jackpot elves** (Gingerbread Rascal, Glitterbug, Wind-up Elf, Carrot Crook, Silver Piper) pay a big pile of gold; catch one and you get a head start on the next area. Each log row shows its net gold.

| Bait                  | Allure | Rank | Price                                                          | Notes                                                                         |
|-----------------------|--------|------|----------------------------------------------------------------|-------------------------------------------------------------------------------|
| **Stale Cookie**      | 70%    | 1    | 8 gold                                                         | Cookie Pantry bait.                                                           |
| **Sugar Cookie**      | 78%    | 1    | 20 gold                                                        | Draws more Sootcaps in the Pantry.                                            |
| **Peppermint Bark**   | 86%    | 3    | 450 gold                                                       | Toy Workshop bait.                                                            |
| **Fruitcake**         | 85%    | 2    | Crafted / reward (3× Candied Peel, 1× Cookie Tin + 100 gold)   | Doubles rare, mini boss and boss odds (cannot skip the Wrapping Room ladder). |
| **Ribbon Candy**      | 82%    | 2    | Crafted / reward (2× Sugar Twist, 1× Candied Peel + 90 gold)   | Wrapping Room ladder tier 2.                                                  |
| **Golden Bow Bonbon** | 86%    | 2    | Crafted / reward (1× Sugar Glass, 1× Golden Ribbon + 200 gold) | Wrapping Room ladder tier 3: the bait Madame Shredwell takes.                 |
| **Hot Cocoa**         | 92%    | 4    | 2,000 gold                                                       | Reindeer Stables bait.                                                        |
| **Glitter Gumdrop**   | 80%    | 2    | 24 gold                                                        | Wrapping Room shop bait (ladder tier 1).                                      |
| **Honey Lozenge**     | 78%    | 2    | 24 gold                                                        | Carol Loft bait.                                                              |
| **Pantry Crumbs**     | 55%    | 1    | Free fallback (Cookie Pantry only)                             | Used automatically when you run out of bait in the Pantry.                    |
| **Gingersnap**        | 78%    | 3    | 150 gold                                                       | Toy Workshop budget bait.                                                       |
| **Hay Biscuit**       | 78%    | 4    | 450 gold                                                       | Reindeer Stables budget bait.                                                   |
| **Spiced Honey Drop** | 86%    | 2    | 75 gold                                                        | Carol Loft premium bait: rarer singers show up more.                             |
| **Gilded Cocoa**      | 95%    | 4    | Crafted (1× Brimstone Coal, 4× Hot Cocoa + 2,000 gold, makes 10) | Reindeer Stables premium bait: the strongest, and a big gold sink.            |

## Charms

Optional fourth slot; one is used up per hunt. Cheer charms only fill the [Cheer Meter](#cheer-meter) faster.

| Charm                     | Effect                                   | Rank | Price    |
|---------------------------|------------------------------------------|------|----------|
| **Mistletoe Charm**       | +4 luck                                  | 1    | 30 gold  |
| **Jingle Bell Charm**     | +15% Allure                              | 2    | 25 gold  |
| **Wind-up Key Charm**     | +20% power                               | 3    | 60 gold  |
| **Cheer Bauble**          | Meter: +1 pip on rare catches            | 2    | 40 gold  |
| **Tinsel Cheer Charm**    | Meter: +1 pip on every catch             | 3    | 90 gold  |
| **Gold Star Cheer Charm** | Meter: +1 pip every catch, +1 on escapes | 4    | 180 gold |

## Power types

Clockwork  
Toy machines and springs. Home type of the Toy Workshop.

Starlight  
Christmas-star magic, strong against shadowy elves. Home type of the Wrapping Room. (Used to be called Holly.)

Frost  
Ice magic. Home type of the Reindeer Stables.

Carol  
A fourth type made only from Carol Loft drops. It is weak-point for Madame Shredwell, the one off-type boss.

Hearthfire  
A type for the Hearthfire Kitchens only. The Cast-Iron Ember Pan (20,000 gold) is the starter trap and the Hearthfire Range (crafted from the Head Chef's Golden Ladle) is the earned one. Every elf in the Kitchens is weak to it, and nothing outside the Kitchens is.

Tide  
A water type, for an area that is not open yet. The Tidepool Pail, crafted from Steam Pearls that Cinderhoof sometimes drops, is the only Tide trap. Keep it safe: its power and luck are a secret and it can't be equipped until that area opens.

From the Wrapping Room on, each area has a **home type** most of its elves are weak to and a **rival type** they resist (Wrapping Room: Starlight beats, Clockwork resists. Toy Workshop: Clockwork beats, Frost resists. Reindeer Stables: Frost beats, Starlight resists). Each area has one or two exceptions, and every elf's description hints at its weakness. The Cookie Pantry is a teaching room with no home type. Power-type medals on the Hunt screen show the best traps for the current area.

## Crafting and materials

Done in **Santa's Workshop** with gold plus materials. Materials can also be sold for gold; sold gear pays back 40% of its price.

#### Recipes

| Recipe                    | Makes                    | Ingredients                                                  | Gold   | Rank |
|---------------------------|--------------------------|--------------------------------------------------------------|--------|------|
| **Mistletoe Charm**       | 10× Mistletoe Charm      | 1× Sugar Glass                                               | 150    | 1    |
| **Fruitcake**             | 5× Fruitcake             | 3× Candied Peel, 1× Cookie Tin                               | 100    | 2    |
| **Ribbon Candy**          | 3× Ribbon Candy          | 2× Sugar Twist, 1× Candied Peel                              | 90     | 2    |
| **Golden Bow Bonbon**     | 2× Golden Bow Bonbon     | 1× Sugar Glass, 1× Golden Ribbon                             | 200    | 2    |
| **Carol Horn**            | 1× Carol Horn            | 5× Hymn Reed, 1× Carol Songsheet                             | 600    | 2    |
| **Constellation Wreath**  | 1× Constellation Wreath  | 3× Enchanted Wrapping, 2× Brass Spring                       | 6,000  | 3    |
| **Yule Log Base**         | 1× Yule Log Base         | 3× Toymaker's Gear, 1× Golden Ribbon, 2× Sugar Glass         | 4,000  | 3    |
| **Sleigh Runner**         | 1× Sleigh Runner         | 2× Silver Sleighbell, 2× Toymaker's Gear                     | 12,000 | 4    |
| **Gingerbread Cottage**   | 1× Gingerbread Cottage   | 3× Cookie Tin, 2× Golden Ribbon, 1× Candy Cane Platform      | 8,000  | 4    |
| **Wishing Star Pedestal** | 1× Wishing Star Pedestal | 1× Clockwork Heart, 2× Enchanted Wrapping, 4× Sugar Glass    | 12,000 | 4    |
| **Sleigh-Bell Snapper**   | 1× Sleigh-Bell Snapper   | 3× Silver Sleighbell, 1× Clockwork Heart, 1× Nutcracker Jaws | 15,000 | 4    |
| **Tidepool Pail**      | 1× Tidepool Pail      | 3× Steam Pearl, 2× Silver Sleighbell, 1× Snow Globe Prison  | 20,000 | 4    |

#### Materials

| Material               | Sells for | Dropped by                                                                                                                                             |
|------------------------|-----------|--------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Candied Peel**       | 5 gold    | Sprinkle Snatcher, Bow Burglar                                                                             |
| **Sugar Twist**        | 8 gold    | Ribbon Tangler, Tape Biter                                                                                     |
| **Sugar Glass**        | 20 gold   | Gingerbread Rascal, Glitterbug, Wind-up Elf, Carrot Crook            |
| **Cookie Tin**         | 30 gold   | Jarbelly the Glutton                                                                                                                   |
| **Brass Spring**       | 50 gold   | Gingerbread Rascal                                                                                                           |
| **Golden Ribbon**      | 60 gold   | Spoolwick                                                                                                                             |
| **Enchanted Wrapping** | 100 gold  | Madame Shredwell                                                                                                               |
| **Toymaker's Gear**    | 120 gold  | Hammerhand                                                                                                                           |
| **Clockwork Heart**    | 200 gold  | General Grimbolt                                                                                                               |
| **Silver Sleighbell**  | 200 gold  | Antler Ripper                                                                                                                     |
| **Steam Pearl**       | 600 gold  | Cinderhoof (sometimes)                                                                                                               |
| **Brimstone Coal**     | 200 gold  | Cinderhoof                                                                                                                           |
| **Hymn Reed**          | 25 gold   | Tin Whistler, Hoarse Caroller, Mistletoe Mumbler, Silver Piper |
| **Carol Songsheet**    | 150 gold  | Choirmaster Hollowvoice                                                                                                 |

## Hunting

1.  **Elf pick.** Every hunt meets an elf from the area's table, weighted by your bait and Allure. There are no empty hunts.
2.  **Bait** is used on every hunt.
3.  **Catch roll** compares your power and luck to the elf's power.
4.  **Catch**: gold, points and a loot roll. **Escape**: nothing gained, and a chance of [pillage](#pillage).

Every hunt goes into the **hunt log**, which also records buys, crafts, travel, keys, events and achievements. The server rolls every hunt with a secure random source and allows at most 2 hunts per second. If you have no bait and under 50 gold, Mrs. Claus gives you 10 free Stale Cookies. New hunters start with 200 gold and 100 Stale Cookies in the Cookie Pantry. An optional stamina meter (Cocoa) exists but is off.

## Allure

Your bait and gear set an **Allure rating** (1.00 is neutral). It multiplies the odds of **rare, mini boss and boss** elves; commons and uncommons are unchanged, so higher Allure means more rare visits. Stale Cookie is 0.88, the best shop bait and gear tops out at 1.2, and only crafted baits (Fruitcake, Golden Bow Bonbon, Gilded Cocoa) and the **Jingle Bell Charm** (+0.5, added after the cap) go beyond. In the Reindeer Stables, any bait except Hot Cocoa halves Allure. The Hunt screen shows Allure as a five-step bar (Very weak to Very strong) instead of exact numbers; item cards show each item's Allure rating.

## Luck, power and catch odds

- **Power** = (trap + base + charm power) × (1 + charm power bonus). **Luck** = trap + base + charm luck.
- **Catch chance** = (Power × Effectiveness + luck bonus) ÷ (Power × Effectiveness + elf power), at most 98%.
- **Luck bonus** = 3 × luck² × tier weight: common and uncommon 1, rare 0.5, mini boss 0.25, boss 0.1. So **luck is best for minions and power is best for bosses.** Luck does not count against an immune elf.
- Weak elves (×1.5) are much easier; resistant ones (×0.5) can need a different trap.

Example: a 150 power trap on a 20 power base with luck 2 against a 90 power common: (170 + 12) ÷ (170 + 90) ≈ 70%.

## Pillage

When an elf escapes, it may steal something. Chance by tier: common 3%, uncommon 5%, rare 8%, mini boss 35%, boss 60%. Elves take gold and bait (but a boss that escapes takes at most 1 boss lure, and only 15% of the time); mini bosses and bosses also take a few rank points. A few elves (Jarbelly, Bow Burglar, Bell Thief) always steal a little bait. Safety rails: gold never drops below 100, you never lose a rank, only the bait you have armed can be taken, and gear, keys and cards are never touched.

## Area objectives

Mini bosses and bosses only come through each area's own objective. The Cookie Pantry has none and no boss. Every objective counts hunts and catches, never minutes.

### Wrapping Room: Bait Ladder

Three bait tiers, each crafted from the last tier's drops. Shop bait draws common wrappers who drop Sugar Twist; **Ribbon Candy** draws the Glitterbug and Spoolwick (mini boss, drops Golden Ribbon); **Golden Bow Bonbon** is the only bait that draws **Madame Shredwell**.

### Toy Workshop: Order Board

Each order is 3 slots, each asking for a trap type. A catch with the right type fills the next slot. A finished order pays a Toy Crate (1,000 gold plus a reward). Every 3rd finished order triggers an Inspection: **Hammerhand** (mini boss) comes next. After that you can take a 5-slot Rush order; finishing it brings **General Grimbolt**. This makes you own traps of every type.

### Reindeer Stables: Sleigh Run

Start a run and get Readiness to 100 within 40 hunts. Common catches add 5, rares 12, the Antler Ripper (mini boss, appears from 50 readiness) 20. Escapes from the Bell Thief (−8) or Harness Snipper (−5) set you back. Launching pays 8,000 gold and a Silver Sleighbell, then **Cinderhoof** ambushes the sleigh. A run is a gold sink: catches pay their full gold, but if you hunt a run with budget bait (Hay Biscuit) the sleigh thief robs you of **4,000 gold every time an elf escapes**, and Hay Biscuit only draws small fry, so every catch adds 10% less readiness (rounded, at least 1). Premium bait (Hot Cocoa) keeps him away and draws the full range, so Hot Cocoa is the bait for a run unless your escapes are rare. Either way a run is a net loss until it launches. A failed run pays 30 gold per readiness. You can **abandon a run at any time** (Readiness goes back to 0, launches already made stay) and start again. Earn gold with the run off, then pay for the run.

### Act II loops

Every Act II area has a loop that decides which elves can come next. The Hunt screen shows it in a panel; tap **How does this work?** on that panel to see which elves the current phase brings (**Now prowling**), which wait for other phases, and the area's extra rules. In the Sunken Bell-Vault a red line above the buttons reminds you to choose a depth or a leg.

**Boss lures.** Some Act II bosses never turn up on their own. You earn their **lure** by hunting in the area (it is never sold), and a lure draws only its boss, so each one is a single boss fight. The item card says *Boss lure*. Today: the Scalding Cinder-Lure (Baron Slagfrost), the Spiced Throat-Drop (Bell-Ringer Bellows), the Silver-Tongue Lozenge (Dame Featherfrost), the Prompter's Cue Card (Understudy Mumblesnow) and the Royal Command Invitation (Diva Glacianne).

- **Brine Shelf, Tidal Cycle.** The tide turns every hunt through Low, Rising and High Tide. Higher tides make every elf stronger, so each trap catches less as the tide rises (Rising x1.25, High Tide x1.6 their power). Each tide brings its own rare, the mini boss Squall-Caller Pip and Lady Rime-Tide come at High Tide, and higher tides drop more materials. Sea-Salt Crystal and Frost Kelp from the Shelf are what you craft the Thermal Vents baits from; Pip and Lady Rime-Tide can drop strong baits and the Bathysphere Crusher parts. Drop an **Ice-Anchor** to hold the tide for 5 hunts. Anchors are not crafted: Squall-Caller Pip always drops one (two at High Tide, where every drop doubles) and commons drop one now and then. You can carry 5, so spend them: hold High Tide to hunt Pip and Lady Rime-Tide, or hold Rising for its rare.
- **Thermal Vents, Pressure Boiler.** Pressure rises with every hunt (3 on a catch, 6 on an escape) through Simmering, Pressurized and Critical Boil. Higher bands pay more but make elves stronger. **Baron Slagfrost only comes to his lure:** any elf caught at Critical Boil may drop a **Scalding Cinder-Lure** (5% for commons, more for rares and Boil-Boss Barnaby). Arm it at Critical Boil and Slagfrost is the elf you meet. Armed below Critical Boil it fizzles: it is used up and the catch fails, and the Hunt screen warns you first. So the choice is how long to ride the steam without venting, at the risk of a blowout. **Vent** takes 25 off (5-hunt cooldown). An escape past 100 is a **blowout**: pressure drops to 20 and the grotto takes some gold.
- **Chime Gallery, Choir Board.** Each common is a Voice (Strings, Bell, Brass) and a rare adds Vocal. Light all four for a **Full Carol** and a Choir Gift. Each Full Carol also pays a **Spiced Throat-Drop**, the lure for Bell-Ringer Bellows (the phase rares drop one too). 20 Full Carols are a **Grand Performance** that pays four **Silver-Tongue Lozenges**, the lure for Dame Featherfrost. Neither lure can be bought or crafted, and each draws only its own elf, so every lure is one fight. The Gallery's shop push bait for rares is now the **Mulled Clove Candy** (5,000 gold).
- **Snowlight Playhouse, Setlist.** Elves drop **verse cards**: commons about 12% of the time, rares more. Before a show you tap verse cards in your hand to pick them (they turn green; the line under the cards shows X/Y selected, with Y 4 at the Opening Act, 5 at the Supporting Act and 6 as Headliner) and press Start performance. Each tap on a card adds one more copy until the setlist is full or you have no more copies, and only Clear selection takes picks back (always to 0). The cards and buttons are hidden while a show is running. The verses play in the order you set, two or three hunts each, and are used up: Jig (gold x1.5), Lullaby (elves weaker), Hymn (luck x1.5), Ballad (rare elves twice as likely), Crescendo (power grows every hunt), Overture (doubles the next verse), Round (plays the last verse again) and Encore (plays the whole show again, if nothing has escaped). Every catch in a show earns **Applause**, which lifts you from Opening Act to Supporting Act to Headliner: stronger, richer elves and new rares at each step. An escape cuts the verse short and cancels any Encore. A verse played to the end with no escape is **flawless**: two flawless verses in a show pay a **Prompter's Cue Card**, which draws only Understudy Mumblesnow, and at Headliner three pay a **Royal Command Invitation**, which draws only Diva Glacianne. Lures are one fight each. Catch the Diva for the **Sunken Bell Key**. The Sleigh-Bell Carillon (Carol trap) is built from her Gilded Baton.
- **Sunken Bell-Vault, Dives.** Starlight traps are at home here (power x1.25) and every elf is weak to Starlight. At the Landing you hunt normally (loot is thin). A **dive** gives you **air**: a catch costs 1, but an escape costs more (2 or 3 by route, and 1 to 3 more the deeper you are), so a bad run drains the tank fast. New divers start with a small tank (40% of the route's air) and upgrade it at the Landing with **Air Modules**, which drop from elves you catch on a dive: about 12% a catch at depth 1, rising to 40% at depth 6, with rares, mini bosses and bosses dropping more. Wreck legs (loot x2) and Bell Chambers boost the drops, and modules sit in your dive bag until you surface (a blackout loses part of them). Tank levels: 55% for 3 modules, 70% for 8, 85% for 23 and the full tank for 58 (each level costs about twice the dives of the last, so a diver should expect roughly 2 dives for level 2, 4 for level 3, 8 for level 4 and 16 for the full tank, more if you skip Wreck legs). The Vault panel shows your tank levels with an Upgrade button beside them (red when you can afford the next level, grey otherwise). A dive runs in **legs** of 5 hunts, each one depth deeper. Deeper elves are stronger and pay more gold, points and rares. Before each leg you pick a node: **Reef** (gold x1.2, weaker elves), **Wreck** (loot x2, stronger elves; about 1 in 12 are **charted** and hold a find), **Grotto** (rares), **Air Pocket** (extra air), **Current** (skips the leg for a little air) **Sunken Vault** (depth 5 only, where Gleamtusk waits for the flare) or, with both routes, a **Bell Chamber** (the riskiest and richest node, and 16% of Chambers are charted, a little better than a Wreck's 8%). Loot found on a dive stays in your **dive bag** until you **surface** (between legs); if the air runs out you black out and lose part of the bag, and you must rest at the Landing (8 hunts after surfacing, 14 after a blackout) before the next dive. Reaching a depth unlocks it for good, and you can start a dive from any depth you have reached.
- **Dive attunement.** The route you finished decides your dives: **Tide** (Baron Slagfrost) has a full tank of 40 air, but a miss costs 3 (4 to 6 deeper down), with free Currents and Tide traps +15% power but weaker Grottos; **Carol** a full tank of 28 air and a miss costs only 2 (3 to 5 deeper down), with bigger Air Pockets, a look at the next leg, Grottos x2.5 and Carol traps Luck x1.25; **both routes** give a full 40 air, a miss costs 2 (3 to 5 deeper down), all of those perks, Bell Chamber nodes, a secret depth 6 and 75% of the bag kept on a blackout.
- **Vault boss lures.** Admiral Undertow comes only to the **Brass Ship's Whistle**, found in a charted wreck at depth 2. Commodore Gleamtusk comes only to the **Commodore's Flare**, made from the Tideline, Trench and Abyss Charts (charted wrecks at depths 3, 4 and 5); three charts make two flares. He can only be challenged on an **Sunken Vault** leg, a node that turns up at random among the choices at depth 5 and nowhere else, with the flare armed. Pick the Lair without the flare and it is a calm leg; arm the flare anywhere else and it draws nothing.
- **The Starlight lamp line.** Starlight tops out at 1,400 power before the Vault, so the Vault has its own line, crafted from dive salvage. The **Lighthouse Lantern** (11,200 power, Luck 12) is the entry trap: it needs a Star Lantern, pearl dust, sunken bronze and echoing conch (conch drops from depth 2). From it you make a route lamp from depth 4 and 5 **Drowned Lamp-Glass** and the route's relic: the **Pressure-Lamp** (21,500, Luck 10, with Baron Slagfrost's Boiler Heart) for hunters who like raw power, or the **Choir-Lamp** (19,500, Luck 22, with the Carol route boss's Gilded Baton) for luck and rares. The **Twin-Seal Star-Lamp** (34,000, Luck 20) fuses both lamps, so it needs both routes. It is the best trap in Act II.

### Carol Loft

An optional side area off the Wrapping Room with no boss key. Choirmaster Hollowvoice drops the Carol Songsheet; with Hymn Reeds it crafts the Carol Horn.

## Keys and unlocks

To enter a new area you need **rank, gold fee and the boss key** of the area before it. The first catch of a local boss drops its key (shown as a "Key found" log entry). Keys are never spent and unlocked areas stay open. The key does not skip the rank: if you beat a boss early, keep hunting until you reach the next area's rank (Travel shows how many points you still need).

| Area             | Boss             | Key                   | Opens                                 |
|------------------|------------------|-----------------------|---------------------------------------|
| Cookie Pantry    | none             | none                  | Wrapping Room (rank 2, 250 gold)      |
| Wrapping Room    | Madame Shredwell | Gift-Tag Key          | Toy Workshop (rank 3, 1,500 gold)     |
| Toy Workshop     | General Grimbolt | Cog Key               | Reindeer Stables (rank 4, 5,000 gold) |
| Reindeer Stables | Cinderhoof       | Glacier Crest         | The Brine Shelf, Thermal Vents, Chime Gallery, Snowlight Playhouse (rank 5) |
| Thermal Vents (Tide route) | Baron Slagfrost | Sunken Bell Key | Sunken Bell-Vault (rank 5, 40,000 gold) |
| Carol route end boss (Diva Glacianne, Snowlight Playhouse) | Sunken Bell Key | Sunken Bell-Vault (rank 5, 40,000 gold) |

## Cheer Meter

A streak meter built into the **Hunt button**: ten segments along its bottom edge fill as you catch. Boons in play sit as small chips on top of the button (hunts or uses left); tap the small Cheer label or a chip for details (tapping the button itself always hunts). When it fills, you pick **1 of 3 random boons**.

- **Fills:** +1 pip per catch, +2 for a rare, mini boss or boss. **Escape:** −3 pips (never below 0).
- **Full at 10:** the button splits and you press **Cash in** to draw 3 boons (Common 70%, Rare 25%, Legendary 5%). Boons last a number of *hunts* and different boons stack. The boon you just took cannot appear next time.
- **Pity:** after 3 draws with no rare or better one is guaranteed; after 8 draws with no legendary one is guaranteed.
- **Overcharge:** instead of cashing in, **Hold** the charge up to 15 pips for a better draw (Warm 11-12, Hot 13-14, Blazing 15 with 4 cards and a reroll). While held, an escape costs −5.
- **Cheer charms** (Cheer Bauble, Tinsel, Gold Star) fill the meter faster.
- **Bait matters:** boons are built for your big hunts. With **premium bait** armed their bonuses count at **150%** and catches fill the meter **twice as fast**; with budget bait they count at **50%**. A boon you pick with premium bait armed has a **25% chance to Surge** and last twice as many hunts. A full meter waits for you, so you can bank it and cash in as you start using premium bait. Boons that just switch something on (Free Bait, Cosy Mittens, Mulligan, Boss Duel) are not scaled. The table shows the base values: a +30% boon is +45% with premium bait and +15% with budget bait.

| Boon                 | Rarity    | Lasts   | Effect                                                                             |
|----------------------|-----------|---------|------------------------------------------------------------------------------------|
| **Double Haul**      | Common    | 5 hunts | Gold from catches x2.                                                              |
| **Free Bait**        | Common    | 6 hunts | Your armed bait is not used up. Its Allure still counts.                           |
| **Steady Hands**     | Common    | 5 hunts | +30% trap power.                                                                   |
| **Lucky Stocking**   | Common    | 5 hunts | +6 luck.                                                                           |
| **Sweet Tooth**      | Common    | 6 hunts | +25% Allure, so rarer elves show up more.                                          |
| **Cosy Mittens**     | Common    | 8 hunts | No pillage on an escape: nothing is stolen.                                        |
| **Starfall**         | Rare      | 4 hunts | Rare elves, mini bosses and bosses are twice as likely to show up.                 |
| **Full Sack**        | Rare      | 4 hunts | Loot drops x2 and every catch drops at least one material.                         |
| **Cocoa Rush**       | Rare      | 3 hunts | +50% trap power.                                                                   |
| **Points Parade**    | Rare      | 5 hunts | Rank points from catches x2.                                                       |
| **Mulligan**         | Rare      | 5 hunts | An escape is rolled again once; the better result counts.                          |
| **Santa's Blessing** | Legendary | 3 hunts | A huge trap power boost (x2.5). Strong gear and the right power type still matter. |
| **Boss Duel**        | Legendary | 1 hunt | The next hunt is a duel with this area's boss, enraged (2x power). Only gear counts: no temporary power boons. Win or lose, your orders or sleigh run in this area reset to 0. It only shows up when you have built real progress (about a third of the way to the boss) or, in the Wrapping Room, have a crafted ladder bait armed. 30-hunt cooldown. |
| **Cheer Surge**      | Legendary | 5 hunts | Meter pips from catches x2 and escapes cost nothing.                               |

## Random events

After a hunt there is a 1.5% chance of a gift from **Santa or Mrs. Claus** (none in the first 30 hunts, at least 20 hunts apart). Rewards scale with **H**, the average gold of the area's commons, so they matter everywhere. Events never touch Cheer pips.

#### Gifts (pick one of two)

| Event                         | From      | Choice A                                  | Choice B                          |
|-------------------------------|-----------|-------------------------------------------|-----------------------------------|
| **Mrs. Claus's Cookie Tin**   | Mrs Claus | Gold (8 H)                                | 5 of the best bait you can use    |
| **Santa's Gift Sack**         | Santa     | A random charm                            | Gold (4 H) and 2 bait             |
| **Mrs. Claus's Warm Mittens** | Mrs Claus | +10% power for 10 hunts                   | Luck x1.1 for 10 hunts            |
| **Santa's Naughty Check**     | Santa     | Allure x1.5 for 5 hunts                   | Gold (3 H)                        |
| **Mrs. Claus's Cocoa Break**  | Mrs Claus | +4 luck for 30 hunts (three Cocoa Flasks) | Your next escape pillages nothing |

#### Grand Gifts (rare, free, no choice)

Gifts from random visits are always a choice of two. Grand Gifts come only from [Santa's trust](#santas-trust), when you reach an area's top level. One of these is picked at random:

| Grand Gift                      | From      | Effect                                                                     |
|---------------------------------|-----------|----------------------------------------------------------------------------|
| **Santa's Sleigh Delivery**     | Santa     | A sleigh lands with a sack of gold and bait.                               |
| **Mrs. Claus's Heirloom Charm** | Mrs Claus | A family charm that strengthens every trap.                                |
| **Santa's Golden Ticket**       | Santa     | The next 5 catches pay triple gold and points.                             |
| **Winter Wonder**               | Mrs Claus | The lair glitters and rare elves come out to look.                         |
| **Sparkling Snow Globe**        | Santa     | The next mini boss or boss you meet cannot pillage and is easier to catch. |

### Santa's trust

A slow track, one per area, that never goes down. **Every catch in an area earns trust there**: common 1, uncommon 2, rare 5, mini boss 15, boss 25 (repeat catches count, escapes earn nothing). Each level adds a **Cheer perk that works only in that area**, so farming an easy room cannot help you in a harder one. A slim strip under the header on the Hunt screen shows the area's level and progress; tap it (or the Cheer meter) to see the full ladder and perks.

| Level | Trust | Perk (in that area)                                                                                          |
|-------|-------|--------------------------------------------------------------------------------------------------------------|
| 1     | 300   | **Warm Welcome**: start every visit with 1 Cheer pip.                                                         |
| 2     | 750   | **Gentle Hands**: a miss has a 50% chance to cost 1 less Cheer pip.                                                           |
| 3     | 1,350 | **Steady Cheer**: after you pick a boon, misses cost no Cheer pips for 10 hunts.                              |
| 4     | 2,100 | **Lasting Joy**: boons last 25% longer.                                                                       |
| 5     | 3,000 | **Cheer Master**: rare, mini boss and boss catches add 1 more pip, Steady Cheer lasts 20 hunts, and Santa sends a Grand Gift. |

After level 5, every further 900 trust in that area brings another Grand Gift. Expect level 1, and maybe 2, in the areas you spend a long time in, and level 5 only in an area you keep coming back to.

## Elf Guilds

When you catch **Madame Shredwell**, the elves you freed go home to their trade guilds, and the **Guild Hall** opens (HQ, second tab). There are five guilds. You wear **one badge at a time** and get only that guild's perks, but every guild levels up side by side from its **contracts**. Switching badges is free, then you wait 25 hunts before the next switch. Levels are never lost.

| Guild | Build | What it gives while worn |
|-------|-------|--------------------------|
| The Provisioners' Guild | Farmer | A chance to keep your push bait when an elf escapes (up to 25%), less pillage. Never extra gold. |
| The Lantern Watch | Portrait collector | More Allure, meet elves you have no portrait of more often, a guaranteed rare or better every 12 hunts at level 10. |
| The Tinkers' Guild | Trapping specialist | Five benches (one per power type). Power for your focus type, Tuning, and **master traps**. |
| The Curio Society | Artifact collector | More loot, spare shards from commons, a second part from bosses, rare drops roll twice. |
| The Merrymakers | Cheer | Boost Santa's trust perks in the area you are in and earn trust faster. Never power, so Boss Duel is unaffected. |

**Levels** run 1 to 10 and need 12,500 XP in all, so level 10 is an optional endgame grind (roughly 8,500 hunts with the badge worn). XP comes from:

- **Contracts**: each guild posts one small job in your current area (open them in the Guild Hall; the Hunt screen only shows your worn badge as a pill in the gear box, which opens the guild). Finishing one pays a little XP (6 to 11) to that guild even when you are not wearing it. After 40 hunts the guild posts a different random one, again and again.
- **Trials**: hard feats (hold 250,000 gold, complete the Naughty List, catch Cinderhoof five times with Frost traps...). Each pays 420 XP, and the first time you pass one you also earn its title. A guild posts one trial at a time; 400 hunts after you pass it, it posts another at random. A trial you passed before can come back as a fresh count (for example, catch 50 more rares); one-off feats such as completing the Naughty List do not.
- **Hunting with the badge on**: 0.7 XP a catch, and a bonus for each repeat mini boss or boss catch, doubled when the catch suits the guild.
- **Welcome story**: the first time you open each guild, a popup tells its story and why you might wear its badge.
- **Master collection and benches**: the Tinkers' screen holds the master trap shelf, and its five benches sit in tabs (one per power type, a star marks your focus).
- **Donations**: pay gold for XP; the donate card is the first thing on each guild's screen. At most half of a guild's XP can be bought.

**The Tinkers' benches.** Wear the Tinkers and pick a **focus** bench: Clockwork, Starlight, Frost or Carol (Tide waits for a later area). The bench levels from catches with traps of its type. Every level adds power with that type; level 3 unlocks **Tuning** (+8% power on a trap, permanent); level 6 eases boss resistance to the type; level 8 adds power against bosses; level 10 wakes the bench's signature effect on master traps.

**Master traps.** Every trap has a master version with its own name and about 35% more power and 2 more luck. At the bench you spend the trap itself, gold and parts. Rank 1 traps need bench level 4, rank 2 level 6, rank 3 level 8, and later traps level 10. Masters work under any badge and are shown on the Master Collection shelf.

Every master trap, with the picture of the trap it is forged from (masters share that trap's art for now):

| Picture | Master trap | Forged from | Type | Power | Luck | Bench level | Cost |
|---|---|---|---|---|---|---|---|
| <img src="../src/client/public/art/traps/starlit_stocking.webp" alt="Starlit Stocking" width="56"> | **Comet-Tail Stocking** | Starlit Stocking | Starlight | 81 | 2 | 4 | the Starlit Stocking, 2,500 gold, 3× Sugar Glass, 1× Golden Ribbon |
| <img src="../src/client/public/art/traps/jack_in_the_box.webp" alt="Jack-in-the-Box" width="56"> | **Grand Jack Automaton** | Jack-in-the-Box | Clockwork | 203 | 3 | 4 | the Jack-in-the-Box, 3,000 gold, 2× Brass Spring, 2× Sugar Glass |
| <img src="../src/client/public/art/traps/star_lantern.webp" alt="Star Lantern" width="56"> | **Lodestar Lantern** | Star Lantern | Starlight | 405 | 4 | 6 | the Star Lantern, 8,000 gold, 3× Golden Ribbon, 2× Enchanted Wrapping |
| <img src="../src/client/public/art/traps/carol_horn.webp" alt="Carol Horn" width="56"> | **Cathedral Bellows** | Carol Horn | Carol | 810 | 3 | 6 | the Carol Horn, 8,000 gold, 5× Hymn Reed, 2× Carol Songsheet |
| <img src="../src/client/public/art/traps/icicle_jar.webp" alt="Icicle Jar" width="56"> | **Hoarfrost Reliquary** | Icicle Jar | Frost | 675 | 4 | 6 | the Icicle Jar, 8,000 gold, 3× Enchanted Wrapping, 3× Sugar Glass |
| <img src="../src/client/public/art/traps/nutcracker_jaws.webp" alt="Nutcracker Jaws" width="56"> | **Ironjaw Colossus** | Nutcracker Jaws | Clockwork | 1,215 | 5 | 8 | the Nutcracker Jaws, 20,000 gold, 4× Toymaker's Gear, 1× Clockwork Heart |
| <img src="../src/client/public/art/traps/constellation_wreath.webp" alt="Constellation Wreath" width="56"> | **Polaris Crown** | Constellation Wreath | Starlight | 1,890 | 7 | 8 | the Constellation Wreath, 24,000 gold, 4× Enchanted Wrapping, 3× Toymaker's Gear |
| <img src="../src/client/public/art/traps/snow_globe_prison.webp" alt="Snow Globe Prison" width="56"> | **Glacier Heart** | Snow Globe Prison | Frost | 2,430 | 6 | 10 | the Snow Globe Prison, 60,000 gold, 3× Silver Sleighbell, 1× Steam Pearl |
| <img src="../src/client/public/art/traps/sleigh_bell_snapper.webp" alt="Sleigh-Bell Snapper" width="56"> | **Grand Escapement** | Sleigh-Bell Snapper | Clockwork | 3,510 | 8 | 10 | the Sleigh-Bell Snapper, 70,000 gold, 4× Silver Sleighbell, 2× Clockwork Heart |
| <img src="../src/client/public/art/traps/tidepool_pail.webp" alt="Tidepool Pail" width="56"> | **Abyssal Pail** | Tidepool Pail | Tide | 11,880 | 11 | 10 | the Tidepool Pail, 60,000 gold, 3× Tideglass Shard, 1× Steam Pearl |
| <img src="../src/client/public/art/traps/whirlpool_bell.webp" alt="Whirlpool Bell" width="56"> | **Maelstrom Bell** | Whirlpool Bell | Tide | 8,910 | 12 | 10 | the Whirlpool Bell, 70,000 gold, 1× Abyssal Rivet, 2× Nacre Relic |
| <img src="../src/client/public/art/traps/bathysphere_crusher.webp" alt="Bathysphere Crusher" width="56"> | **Leviathan Bathysphere** | Bathysphere Crusher | Tide | 22,680 | 10 | 10 | the Bathysphere Crusher, 120,000 gold, 2× Abyssal Rivet, 1× Pressurized Core, 2× Steam Pearl |
| <img src="../src/client/public/art/traps/tinsel_trumpet.webp" alt="Tinsel Trumpet" width="56"> | **Gilded Fanfare** | Tinsel Trumpet | Carol | 6,075 | 14 | 10 | the Tinsel Trumpet, 65,000 gold, 1× Brass Clapper, 2× Golden Tuning-Fork |
| <img src="../src/client/public/art/traps/frost_chime_cornet.webp" alt="Frost-Chime Cornet" width="56"> | **Glacial Cornet** | Frost-Chime Cornet | Carol | 11,745 | 18 | 10 | the Frost-Chime Cornet, 100,000 gold, 1× Resonant Crystal, 3× Stained-Glass Shard |
| <img src="../src/client/public/art/traps/boilerheart_geyser.webp" alt="Boilerheart Geyser" width="56"> | **Furnace-Heart Geyser** | Boilerheart Geyser | Tide | 57,375 | 9 | 10 | the Boilerheart Geyser, 160,000 gold, 1× Boiler Heart, 1× Pressurized Core, 2× Steam Pearl |
| <img src="../src/client/public/art/traps/sleigh_bell_carillon.webp" alt="Sleigh-Bell Carillon" width="56"> | **Grand Playhouse Carillon** | Sleigh-Bell Carillon | Carol | 20,790 | 22 | 10 | the Sleigh-Bell Carillon, 140,000 gold, 2× Footlight Ruby, 1× Understudy's Script, 1× Steam Pearl |
| <img src="../src/client/public/art/traps/lighthouse_lantern.webp" alt="Lighthouse Lantern" width="56"> | **Beacon Lantern** | Lighthouse Lantern | Starlight | 15,120 | 14 | 10 | the Lighthouse Lantern, 160,000 gold, 2× Steam Pearl, 4× Drowned Lamp-Glass |
| <img src="../src/client/public/art/traps/pressure_lamp.webp" alt="Pressure-Lamp" width="56"> | **Boilerlight Lamp** | Pressure-Lamp | Starlight | 29,025 | 12 | 10 | the Pressure-Lamp, 260,000 gold, 2× Steam Pearl, 1× Boiler Heart |
| <img src="../src/client/public/art/traps/choir_lamp.webp" alt="Choir-Lamp" width="56"> | **Cantata Lamp** | Choir-Lamp | Starlight | 26,325 | 24 | 10 | the Choir-Lamp, 260,000 gold, 2× Steam Pearl, 1× Gilded Baton |
| <img src="../src/client/public/art/traps/twin_seal_star_lamp.webp" alt="Twin-Seal Star-Lamp" width="56"> | **Dual-Beacon Star-Lamp** | Twin-Seal Star-Lamp | Starlight | 45,900 | 22 | 10 | the Twin-Seal Star-Lamp, 400,000 gold, 3× Steam Pearl, 1× Maelstrom Core |

## Hunters and profiles

**More > Hunters** ranks everyone in the lair by points or by Naughty List size, with a feed of rare and boss catches below. Tap a hunter to open their profile: their rank, the **guild badge** they wear and its level, where they are hunting right now, their **trap loadout** (trap, bait, base and charm), and their totals for hunts, catches, elves on the list and badges. Profiles show only public things. Gold, the inventory and your own Naughty List details stay private.

## Scrinch

**Scrinch** is the horned devil who rules the hexed elves. He is the story villain only: there are no Scrinch challenges, tolls or penalties in random events.

## Achievements

55 badges in Bronze, Silver, Gold and Secret frames. Each earns a popup or banner and free items (Bronze: Mistletoe Charm and 5 Sugar Cookies; Silver: Jingle Bell Charm and 8 Peppermint Bark; Gold: Wind-up Key Charm and 10 Hot Cocoa). They are listed in your profile: earned in colour, unearned greyed with progress, secrets as "?". Start over wipes them.

First steps (6)

- **Caught One!** bronze: Catch your first elf.
- **Slippery Little Thing** bronze: An elf escapes your trap for the first time.
- **Elf Emporium Regular** bronze: Buy your first item in the Elf Emporium.
- **New Trap Smell** bronze: Equip a trap other than the starter Starlit Stocking.
- **Workshop Apprentice** bronze: Craft your first item at HQ.
- **Deeper into the Lair** bronze: Unlock and travel to a second location.

Hunting (12)

- **Warming Up** bronze: Hunt 100 times.
- **Night Shift** silver: Hunt 500 times.
- **Tireless Hunter** silver: Hunt 1,500 times.
- **Never Sleeps** gold: Hunt 5,000 times.
- **Pocketful of Elves** bronze: Catch 50 elves.
- **Sackful of Elves** silver: Catch 250 elves.
- **Sleighload of Elves** gold: Catch 1,000 elves.
- **On a Roll** silver: Catch 10 elves in a row (quiet hunts don't break the run, escapes do).
- **Unstoppable** gold: Catch 25 elves in a row.
- **Pocket Money** bronze: Earn 1,000 gold from catches.
- **Stocking Stuffed** silver: Earn 25,000 gold from catches.
- **Santa's Treasurer** gold: Earn 250,000 gold from catches.

Ranks (4)

- **Deputised** bronze: Reach Elf Deputy (rank 2).
- **On the Trail** bronze: Reach Hex Tracker (rank 3).
- **Keeper of the Cold** silver: Reach Frost Warden (rank 4).
- **Marshal of Yule** gold: Reach Yule Marshal (rank 5, end of v1).

The Naughty List (8)

- **A Bit Unusual** bronze: Catch your first uncommon elf.
- **Rare Find** bronze: Catch your first rare elf.
- **Rare Collector** silver: Catch every rare elf in v1.
- **Pantry Swept Clean** bronze: Catch every Cookie Pantry elf at least once.
- **All Wrapped Up** silver: Catch every Wrapping Room elf at least once.
- **Every Last Cog** silver: Catch every Toy Workshop elf at least once.
- **Stable Hand** silver: Catch every Reindeer Stables elf at least once.
- **Checked Every Name** gold: Catch every elf in v1 at least once (a full Naughty List).

Bosses (6)

- **Big Trouble** bronze: Catch your first mini boss.
- **Boss Hunter** silver: Catch your first local boss.
- **Unwrapped** silver: Catch Madame Shredwell.
- **At Ease** silver: Catch General Grimbolt.
- **Grounded** gold: Catch Cinderhoof.
- **Bigger They Come** gold: Catch 10 mini bosses or bosses in total.

Gear (6)

- **Tick-Tock Trapper** bronze: Catch 25 elves with a Clockwork trap.
- **Wish Upon a Trap** bronze: Catch 25 elves with a Starlight trap.
- **Cold Snap** bronze: Catch 25 elves with a Frost trap.
- **Three of a Kind** silver: Own a trap of every power type at once.
- **Know Thy Elf** silver: Catch 100 elves with a trap type they are weak to.
- **Ring the Bells** gold: Craft the Sleigh-Bell Snapper.

Objectives (7)

- **Sweet Tooth** bronze: Wrapping Room: craft your first Ribbon Candy.
- **Top of the Ladder** silver: Wrapping Room: attract Madame Shredwell with a Golden Bow Bonbon.
- **Order Up** bronze: Toy Workshop: finish your first order.
- **Workshop Favourite** silver: Toy Workshop: finish 10 orders.
- **Rush Job** gold: Toy Workshop: finish a Rush order.
- **Liftoff!** silver: Reindeer Stables: launch the sleigh.
- **Express Delivery** gold: Reindeer Stables: launch the sleigh with 10 or more hunts left on the countdown.

Secret (6)

- **Butterfingers** bronze: Hidden until earned.
- **Silent Night** bronze: Hidden until earned.
- **Robbed Blind** bronze: Hidden until earned.
- **Lucky Stocking** gold: Hidden until earned.
- **Top of the List** silver: Hidden until earned.
- **Grounded Again** bronze: Hidden until earned.

## Goals and tips

- **Cookie Pantry goals panel:** a main goal ("Rank up and move on", ticked at the next area's rank) and an optional one (catch every portrait, shown as caught/total).
- Match the trap type to the area: the home-type medals on the Hunt screen show what is best.
- Use luck gear (and Wishbone Plinth) for commons, power gear (and Toffee Anvil) for bosses.
- Bait is your cost, and every area has its own: buy the area's bait when you arrive, since a bait from another area never catches anything.
- The Naughty List screen shows each elf's weakness once you have its card.
- Beginner tips appear once each as a small card above your gear. Start over resets your save but keeps your feedback.

## Glossary

Allure  
How strongly your bait and gear pull rare elves.

Boon  
A timed bonus, from the Cheer Meter or from Santa and Mrs. Claus.

Boss key  
Dropped by a local boss; needed to open the next area.

Cheer Meter  
Streak meter that gives a 1-of-3 boon pick when full.

Effectiveness  
How your trap's type fares against an elf: weak ×1.5, resists ×0.5, immune ×0.

Elf Emporium  
The shop.

Grand Gift  
A rare, free, powerful reward from Santa or Mrs. Claus.

Guild  
One of five trade guilds of freed elves. You wear one badge at a time; contracts level all of them.

H  
Average gold of an area's commons; the unit events pay in.

Hexed elf  
One of Santa's elves under Scrinch's brimstone spell. What you hunt.

Home type  
The power type an area's elves are mostly weak to.

Hunt log  
The running record of everything that happens.

Master trap  
A stronger version of a trap, forged at a Tinkers' bench from the trap itself, gold and parts.

Naughty List  
Both the collection of caught elves and a top-tier gear name.

Overcharge  
Holding a full Cheer Meter to 15 pips for a better draw.

Pillage  
What an escaping elf may steal.

Santa's favour  
Bar that raises the chance that the next gift is a Grand Gift.

Santa's Workshop  
Where gear and bait are crafted.

Scrinch  
The devil who rules the hexed elves.

Yule Marshal  
Rank 5, the top rank for now.

## Walkthrough

From sign-up to a full Naughty List (all 28 elves, rank 5). Built from `content/*.json` and the engine, 27 Nov 2026. Catch odds are worked out with the game's formula for the setup shown (no Cheer boon, no gift) and are rough. Each area has a table with trap 1 (what you arrive with) and trap 2 (what you hunt for, and what you bring back to beat the local boss); recommended gear is almost always needed to catch the boss at a reasonable rate. Tables are generated from `content/*.json` with the engine's formula (28 Nov 2026 tuning); prices and the farm and push advice follow the area-bait economy (PRs 86 to 101). Numbers are draft and change when tuning lands, so update this page with any PR that changes them.

### Rules that decide everything

- **Catch** = (Power x weakness + luck bonus) / (Power x weakness + elf power). Weak to your trap type is x1.5, resists x0.5, immune 0.
- **Luck** helps most against commons and uncommons. Power helps against bosses (luck counts a tenth as much there).
- Ranks come from points only. A new room needs the rank, its gold fee and the previous boss's key (the Pantry has no boss, so the Wrapping Room needs only rank 2 and 250 gold).
- Allure (bait) mostly changes how often rare elves show up. Bosses and mini bosses come only through each room's objective.
- **Farm, then push.** Every area has cheap **budget bait** (Stale Cookie, Glitter Gumdrop, Honey Lozenge, Gingersnap, Hay Biscuit) that earns gold, and dearer **premium bait** (Sugar Cookie, Ribbon Candy and Bonbons, Spiced Honey Drop, Peppermint Bark, Hot Cocoa) that draws rares, mini bosses and bosses. Farm with budget bait and no charm until you have gold for the next piece of gear plus about 30 hunts of premium bait. Then push: arm the strongest trap, premium bait and a Mistletoe or Wind-up Key Charm (one charm is used per hunt, so buy only what the push needs), go for the rare, mini boss or boss, and go back to budget bait when the premium bait runs low. A push costs gold per hunt; the farm pays it back. Bait from another area is used up and always fails, so swap bait when you travel.
- **Bank your Cheer.** A full meter waits for you. Fill it while farming and cash it in when you start a push, because boons count at 150% with premium bait and 50% with budget bait.

### 1. Cookie Pantry (rank 1, 0 to 2,500 points)

Start: 200 gold, 100 Stale Cookies, a Starlit Stocking. Elves: Crumb Elf, Sprinkle Snatcher (weak Clockwork), Sootcap (weak Starlight), Jarbelly (uncommon, weak Clockwork, steals bait), rare Gingerbread Rascal (weak Frost). No boss.

**Steps.** 1) You start here with trap 1: **Starlit Stocking + Cardboard Box**. 2) Farm with Stale Cookie (8 g) until you have 300 gold, then buy the Jack-in-the-Box, then the Gingerbread Slab (500 g). Use Sugar Cookie (20 g) for short pushes at the Rascal and Sootcaps, and a Mistletoe Charm on those pushes. 3) Trap 2: **Jack-in-the-Box + Gingerbread Slab + Mistletoe Charm**. There is no boss, so trap 2 is simply what you hunt the rest of the room with. Catch rates below (best weakness, no Cheer boon):

| Elf | Tier | Power | Weak | Trap 1 | Trap 2 |
| --- | --- | --- | --- | --- | --- |
| Crumb Elf | common | 90 | - | 47% | 98% |
| Sprinkle Snatcher | common | 150 | clockwork | 35% | 92% |
| Sootcap | uncommon | 220 | starlight | 35% | 75% |
| Jarbelly the Glutton | uncommon | 400 | clockwork | 17% | 61% |
| Gingerbread Rascal | rare | 350 | frost | 19% | 49% |


- Farm with Stale Cookie until you have 300 gold, then buy the **Jack-in-the-Box** (Clockwork 150). Then the **Gingerbread Slab** (500 g).
- **Sugar Cookie** is the Pantry's premium bait: more uncommons and rares. Use it in pushes, with a Mistletoe Charm for luck, not for everyday farming. Badge rewards give free Sugar Cookies and charms early.
- Catch the Rascal for Sugar Glass (10 Mistletoe Charms for 1 Sugar Glass + 150 g). Keep the Candied Peel from Sprinkle Snatchers.
- At 2,500 points you are an Elf Deputy. Keep 250 gold for the Wrapping Room.

### 2. Wrapping Room (rank 2, to 12,000 points)

Commons: Ribbon Tangler (weak Frost), Tape Biter and Bow Burglar (weak Starlight; Bow Burglar resists Clockwork and steals bait). Rare Glitterbug, mini boss Spoolwick and boss Madame Shredwell come only for ladder baits. Shredwell is weak to Carol (x1.5) and resists every other type (x0.6).

**Steps.** 1) Travel here from the Pantry and equip trap 1: **Star Lantern + Candy Cane Platform** (about 4,000 gold in total). 2) Hunt the commons until you can make trap 2: **Carol Horn + Toffee Anvil + Mistletoe Charm** (Carol Horn: 5 Hymn Reed + 1 Carol Songsheet + 600 g from the Carol Loft; Toffee Anvil 3,500 g). 3) Come back with trap 2 and hunt Madame Shredwell with Golden Bow Bonbons. Farm the commons with Glitter Gumdrop (24 g). Catch rates:

| Elf | Tier | Power | Weak | Trap 1 | Trap 2 |
| --- | --- | --- | --- | --- | --- |
| Ribbon Tangler | common | 300 | frost | 66% | 81% |
| Tape Biter | common | 440 | starlight | 65% | 73% |
| Bow Burglar | common | 560 | starlight | 59% | 67% |
| Glitterbug | rare | 700 | starlight | 53% | 59% |
| Spoolwick | miniboss | 800 | starlight | 49% | 54% |
| Madame Shredwell | boss | 2,900 | carol | 9% | 32% |


| Step | What to do |
| --- | --- |
| Gear | **Star Lantern** (1,200 g, Starlight 300) and **Candy Cane Platform** (2,500 g): about 55 to 64% on the commons. Later the **Icicle Jar** (3,000 g, Frost) for Ribbon Tanglers and Hammerhand. |
| Bait tier 1 | Glitter Gumdrop (24 g), the Wrapping Room's budget bait. Commons drop Sugar Twist and Candied Peel. |
| Bait tier 2 | 2 Sugar Twist + 1 Candied Peel + 90 g = 3 **Ribbon Candy**. Draws Glitterbug (Sugar Glass 50%) and Spoolwick (always a Golden Ribbon). |
| Bait tier 3 | 1 Sugar Glass + 1 Golden Ribbon + 200 g = 2 **Golden Bow Bonbons**. The only bait that draws Shredwell (half of visits). Craft 4 to 6, because she steals bait when she escapes. |
| Boss gear | Madame Shredwell is tough without Carol. With the rank 2 setup (Star Lantern or Icicle Jar on a Candy Cane Platform) she is about 10 to 13%. A Carol Horn on the same platform gives about 30%, 31% with a Mistletoe Charm; a Toffee Anvil base adds a couple of points. Use a Cheer boon (Santa's Blessing) and craft plenty of Bonbons, because she steals bait when she escapes.
### 3. Toy Workshop (rank 3)

Commons: Cog Pincher and Stuffing Ripper (weak Clockwork), Paint Smudger (weak Starlight). Rare Wind-up Elf (weak Clockwork, immune to Frost). Mini boss Hammerhand and boss General Grimbolt come through the order board. Farm with Gingersnap (150 g); Peppermint Bark (450 g) is the premium bait for pushes.

**Steps.** 1) Travel here with the Wrapping Room's key and equip trap 1: **Nutcracker Jaws + Ice Block** (Nutcracker Jaws 9,000 g, Ice Block 8,000 g). 2) Hunt, clear the order board and craft the Yule Log Base (3 Toymaker's Gear + 1 Golden Ribbon + 2 Sugar Glass + 4,000 g). Trap 2 is **Nutcracker Jaws + Yule Log Base + Wind-up Key Charm**. 3) Come back with trap 2 for General Grimbolt. Catch rates:

| Elf | Tier | Power | Weak | Trap 1 | Trap 2 |
| --- | --- | --- | --- | --- | --- |
| Cog Pincher | common | 1,200 | clockwork | 65% | 78% |
| Paint Smudger | common | 1,500 | starlight | 50% | 66% |
| Stuffing Ripper | common | 1,850 | clockwork | 54% | 69% |
| Wind-up Elf | rare | 900 | clockwork | 70% | 81% |
| Hammerhand | miniboss | 1,600 | frost | 46% | 60% |
| General Grimbolt | boss | 5,900 | clockwork | 25% | 37% |

- Also craft the **Constellation Wreath** (3 Enchanted Wrapping + 2 Brass Spring + 6,000 g; Brass Spring drops from the Rascal at 15%). A Starlight trap that takes Paint Smudger to about 76%.

### 4. Reindeer Stables (rank 4, to 217,000 points; 5,000 g + Cog Key)

Commons: Hay Hoarder and Bell Thief (weak Frost), Harness Snipper (weak Clockwork). Rare Carrot Crook (weak Frost). They all resist Starlight, so leave those traps at home. Farm with **Hay Biscuit** (450 g) and save for pushes with **Hot Cocoa** (1,200 g, the premium bait); both are Stables-only baits.

**Steps.** 1) Travel here with the Workshop's key and equip trap 1: **Snow Globe Prison + Yule Log Base** (Snow Globe Prison 25,000 g). 2) Hunt and run sleigh runs; craft the Gingerbread Cottage (3 Cookie Tin + 2 Golden Ribbon + 1 Candy Cane Platform + 8,000 g) and wear the Wind-up Key Charm on pushes. Trap 2 is **Snow Globe Prison + Gingerbread Cottage + Wind-up Key Charm**. 3) Return with trap 2 for Cinderhoof. Catch rates:

| Elf | Tier | Power | Weak | Trap 1 | Trap 2 |
| --- | --- | --- | --- | --- | --- |
| Hay Hoarder | common | 2,550 | frost | 64% | 76% |
| Bell Thief | common | 3,300 | frost | 58% | 71% |
| Harness Snipper | common | 4,100 | clockwork | 42% | 56% |
| Carrot Crook | rare | 2,700 | frost | 61% | 74% |
| Antler Ripper | miniboss | 5,000 | frost | 45% | 60% |
| Cinderhoof | boss | 20,500 | frost | 16% | 26% |


- **Frost build (trap 2):** Snow Globe Prison (25,000 g, Frost 1,800), Gingerbread Cottage base (power 1,550, Frost affinity +10%, more Allure), Wind-up Key Charm (+20% power). See the table above: Cinderhoof about 26% (16% with trap 1).
- **Sleigh Run:** start a run (catches pay full gold, Hot Cocoa (2,000 each) costs gold on every hunt, and hunting with Hay Biscuit lets the sleigh thief take 4,000 gold on every escape and every catch adds 10% less readiness; hunt with the run off first, and abandon it if you run short) and reach 100 readiness within 40 hunts. Commons add 5, Carrot Crook 12, Antler Ripper 20 (it appears only above 50 readiness). A Bell Thief escape costs 8, a Harness Snipper escape 5. Launching pays 2,000 g (most runs, about 43%, launch with the recommended gear) and a Silver Sleighbell, then Cinderhoof ambushes the next hunt. Hot Cocoa bait draws the rarer elves, so use it on a run for the best results (the "How to clear" tips say so).
- **Antler Ripper** (5,000 power, weak Frost) is about 60% with trap 2. **Cinderhoof** (20,500 power, weak Frost, immune to Starlight) is about 26% with trap 2 (16% with trap 1), so expect several tries. Escapes never cost rank.
- Optional: Sleigh Runner base (2 Silver Sleighbell + 2 Toymaker's Gear + 12,000 g) and Sleigh-Bell Snapper trap (3 Silver Sleighbell + Clockwork Heart + Nutcracker Jaws + 15,000 g) are for the Workshop and Wrapping Room bosses and for completionists; against Cinderhoof the Frost build above is just as good. The Wishing Star Pedestal (1 Clockwork Heart, 2 Enchanted Wrapping, 4 Sugar Glass, 12,000 g) adds luck 9.

### Carol Loft (optional side area)

**Steps.** Optional side trip inside rank 2. Trap 1: **Icicle Jar + Candy Cane Platform**. Hunt for Hymn Reed and the Songsheet, craft the Carol Horn, and trap 2 is **Carol Horn + Candy Cane Platform + Mistletoe Charm**. Catch rates:

| Elf | Tier | Power | Weak | Trap 1 | Trap 2 |
| --- | --- | --- | --- | --- | --- |
| Tin Whistler | common | 200 | clockwork | 81% | 91% |
| Hoarse Caroller | common | 260 | frost | 82% | 86% |
| Mistletoe Mumbler | common | 320 | starlight | 71% | 81% |
| Silver Piper | rare | 500 | carol | 59% | 74% |
| Choirmaster Hollowvoice | miniboss | 1,000 | carol | 42% | 56% |

### Hearthfire Kitchens (optional side area, rank 4)

**Steps.** Optional. Open it once you have the Reindeer Stables (4,000 gold). Trap: the **Cast-Iron Ember Pan** (20,000 gold) on the **Yule Log Base**, bait **Burnt Crust**. With it the commons are caught about 53% of the time and the chefs 24 to 39%. Cook the 1-star starter and pudding for the first tickets, serve about 4 tickets for a spoon, and take on the Saucier at cooking level 2 (plate a Perfect dish that carries the judges' wished tag). The Pastry Hand (level 3) opens a second slot, which the first banquet needs. Each chef you catch opens the next, and the Head Chef is easiest after all five. Catch him once to craft the **Hearthfire Range**.

### Cheer Meter and Overcharge

- Catches fill pips (1 each, 2 for a rare, mini boss or boss). An escape costs 3. At 10 pips, cash in: pick 1 of 3 boons.
- **Usually cash in at 10.** Lucky Stocking, Sweet Tooth, Double Haul and Free Bait suit steady gold hunting.
- **Hold only just before a boss attempt.** Hold to 13 or more, then cash in right before Shredwell, Grimbolt or Cinderhoof. Hot and Blazing draws favour rares and legendaries (Santa's Blessing x2.5 power for 3 hunts, Cocoa Rush x1.5). At 15 you get 2 rare or legendary cards, a reroll and a perk such as two Santa's Blessings back to back (six boss hunts at x2.5). While held above 10, an escape costs 5, so do not hold while farming hard commons.
- **Boss Duel** is a gamble: the boss is enraged (2x power) and no temporary power boons help, only your gear. Win and you get the boss prize and key without the objective, but win or lose this area's orders or sleigh progress go back to 0 (the Bonbon ladder has none to lose). It only appears when you have real progress to lose and has a 30-hunt cooldown. Bring your best trap, base and charm and a good bait.
- Cheer charms (Cheer Bauble, Tinsel, Gold Star) fill the meter faster but use the charm slot: wear one for everyday hunting, then swap back to the Wind-up Key Charm for bosses.

### The last elves

- **Pantry (5):** the Rascal is the rare. Use Sugar Cookie, or a Fruitcake (5 for 3 Candied Peel + 1 Cookie Tin + 100 g; doubles every tier above common).
- **Wrapping Room (6):** Glitterbug, Spoolwick and Shredwell need Ribbon Candy or Bonbons.
- **Carol Loft (5):** Silver Piper (rare) and Choirmaster (mini boss) are slow; use the Carol Horn once you have it.
- **Toy Workshop (6):** Wind-up Elf (keep Jaws on, never Frost), then Hammerhand and Grimbolt through the order board.
- **Stables (6):** Carrot Crook, Antler Ripper and Cinderhoof through the sleigh run. Cinderhoof is the last elf. At 217,000 points you are a Yule Marshal.

Pacing: the latest simulator run (Report 18 in `docs/BALANCE.md`) has a median of about 1,700 hunts to rank 5 and 1,800 to catch every elf, following this walkthrough. The Carol Loft is a detour inside rank 2, so it adds hunts there.


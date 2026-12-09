# The Naughty List: developer notes

Living design and discussion document: where game mechanics are planned and debated before they are built, plus how the game is made, deployed and released. Update it in every pull request that changes the game, so it always matches the code. The other two docs are [Balance notes](BALANCE.md) (gear balance check and simulation history) and the [Wiki](WIKI.md) (player-facing reference and walkthrough).
Original review copy: https://claude.ai/artifact/VRKBh16CBkcZuN8FiqeWn9 (this file is now the source of truth).

## Implementation status

| Milestone | Status | PR |
| --- | --- | --- |
| 1. Skeleton: server, client, Docker image, CI | Done | #1 |
| 2. Hunt engine, content files, tests, balance simulator | Done | #1 |
| 3. Playable client on the server: accounts, invites, server-side hunts, SQLite saves | Done | #2 |
| 4a. NAS deploy: compose file, Cloudflare Tunnel option, deploy guide, image smoke test | Done | #3 |
| 4b. Friends: leaderboard and catch feed | Done | #11 |
| Flavour text for every item and elf | Done | #9 (shown in the UI since #11) |
| Art for every UI slot: 97 original SVGs + manifest, named by game id | Done | #10 (shown in the UI since #11) |
| Custom PNG portraits for all 10 cookie-pantry/wrapping-room/toy-workshop/reindeer-stables elves | Done | #13 |
| Custom AI-generated art for every slot except the 24px icons (97 pictures: 29 elves, traps, bases, baits, charms, materials, trap types, ranks, locations, map, brand, how-to), resized and saved as WebP; see [ART_PROGRESS.md](#custom-art-progress) | Done | #14, #40 |
| New phone-first UI (layout D2): bottom menu, hunt log with events and full history, Arsenal, Elf Emporium, Santa's Workshop, More pages, open sign-up with admin switch | Done | #11 |
| Holly power type renamed Starlight; its three traps reworked (Starlit Stocking, Star Lantern, Constellation Wreath) with new text and SVG art, old saves migrated | In review | #17 |
| Intro letter from Santa: the game's backstory as the first hunt-log entry of every new game, and on How to play | In review | #12 |
| Location objectives: a simple Cookie Pantry start, then a unique loop per location (Wrapping Room bait ladder, Toy Workshop parallel order board, Stables sleigh run), plus first-visit intros, a hint button and a mechanic panel on each Hunt screen; see [Location objectives](#location-objectives) | Done | #16 (plan), #18 (build); panel icons, sleigh marker and last-change line in #23 |
| Pantry goals panel on the Hunt screen: main goal (reach the next area's rank, ticked when done) and optional goal (portraits caught, e.g. 3/5) | Done | this PR |
| Pillage on escape: escaped elves may take gold, points and bait (bosses most, mini bosses less, others rarely), with safety rails; see [Pillage on escape](#pillage-on-escape) | Done | #18 |
| Hexed elves: new backstory (Scrinch hexed Santa's elves), 6 renamed elves, General Grimbolt and the new Stables boss Cinderhoof, home power types per location, simple SVG elf portraits, old saves migrated; see [Theme and setting](#theme-and-setting) and [Power types by location](#power-types-by-location) | In review | this PR |
| Welcome popup: shown once when a new game starts (sign-up and Start over); see [Theme and setting](#theme-and-setting) | Done | #19 (plan), #23 (build), #24 (shows again after Start over) |
| Achievements and badges: 55 achievements with Bronze, Silver, Gold and Secret badges, an earn popup and an Achievements tab in My profile; see [Achievements and badges](#achievements-and-badges) | Done | #19 (plan), #23 (build), #24 (design pass) |
| Hunt screen gear card in a 2x2 grid (Trap and Bait over Base and Charm) and 3D medal icons for power types and the gold coin; see [User interface](#user-interface) | Done | #19 (plan), #23 (build) |
| Early-game onboarding: 200 starting gold (first trap costs 300), free charms and better bait for every badge (logged in the hunt log), a close button on achievement banners and one-time beginner tips; see [Early game and tips](#early-game-and-tips) | Done | this PR |
| Frozen top header on every main screen, auto-scroll to the Hunt log when Hunt is pressed, and the New Catch popup for the first catch of each elf (with Quiet toast); achievements show as a non-blocking banner instead of a popup; see [User interface](#user-interface) | Done | #26 |
| Hunt-log rows for rare, mini boss and boss catches glow and shimmer in their tier colour, matching the portraits | Done | this PR |
| Allure: every hunt meets an elf; the Allure rating (29 Nov: attraction replaced by Allure everywhere, standard setups capped at 1.2, Jingle Bell Charm +0.5 after the cap) scales the rare, mini boss and boss weights; see [Allure](#allure) | Done | this PR |
| Trap effectiveness tiers: attraction and catch chance shown as five-tier power bars (Very weak to Very strong) instead of exact percentages; an admin toggle on More > Admin brings the percentages back for tuning; see [Trap effectiveness tiers](#trap-effectiveness-tiers) | Done | this PR |
| Player feedback: More > Feedback box for signed-in players, saved in its own never-wiped table, readable under More > Admin | Done | this PR |
| Admin speed-run tools for testing: on the Admin page, boost rewards (x1 to x200), always attract and catch with full loot, add gold, jump to a rank, unlock every location, stock up supplies; see [Admin speed-run tools](#admin-speed-run-tools) | Done | this PR |
| Boss keys: the local boss drops a key on its first catch, and the next location needs it to unlock (existing saves are granted the keys they have earned); see [Progression](#progression) | In review | this PR |
| Branching progression (eddy): luck rework (luck helps most against commons, least against bosses), Madame Shredwell weak to a new Carol type, and the Carol Loft side area where the Carol Horn is made; see [Branching progression](#branching-progression) | In review | this PR |
| New bases: two tiers of power, attraction and luck bases, with build affinity and a "good for" line; see [New bases](#new-bases-power-attraction-and-luck) | In review | #21 |
| Playtest and simulation plan: what the simulator must report for Allure, Cheer Meter, events and goals, targets and how to read them (plan only); see [Playtest and simulation plan](#playtest-and-simulation-plan-eddy-27-nov-2026-plan-only). Baseline simulator built (Allure tiers, goals, gold flow, progress feel, `--seeds`, `--trace`); Cheer and events policies and metrics included; findings in [SIMULATION_REPORT.md](BALANCE.md#simulation-history) | In progress | this PR |
| Commons and Grimbolt tuned to the balance bands; balance report gets a Recommended gear tier and a boss-gap flag; walkthrough rewritten as trap 1 / trap 2 per area | Done | this PR |
| Balance check: `npm run balance` flags catch-rate problems for every trap x base x charm against every elf (fresh and endgame profiles), thresholds in `balance/thresholds.json`, report in [Balance notes](BALANCE.md), advisory in CI | Done | this PR |
| Random events after a hunt (Santa and Mrs. Claus boons with a safe or big choice and rare free Grand Gifts; Scrinch's random events were removed again, he stays the story villain; Grand Gifts now come from Santa's trust levels), plus a parked-ideas list; see [Random events](#random-events-built-on-integration) | Built on `integration` (test playground), draft numbers | this PR |
| Santa's trust: a slow per-area track filled by catches (rare and bigger count more), five levels of Cheer perks that work only in that area, Grand Gifts at the top and after; replaces the random Grand Gift pity bar; see [Santa's trust](#santas-trust-built-on-integration) | Built on `integration`, draft numbers | this PR |
| Cheer Meter and boons (eddy): a streak meter, pick 1 of 3 from 14 boons in three rarities, Overcharge and Cheer charms; see [Cheer Meter](#cheer-meter-and-boons-eddy-26-nov-2026-built-on-integration) | Built on `integration` (test playground), draft numbers | this PR |
| Full-game strategy walkthrough: [Wiki walkthrough](WIKI.md#walkthrough), gear, bosses and Cheer Meter use for every location | Done | this PR |
| Docs consolidated into three: Developer notes, Balance notes, Wiki with walkthrough | Done | this PR |
| Area baits (each area has its own bait, a wrong bait always fails), sleigh run costs gold and can be abandoned, net gold per hunt benchmark in `npm run balance`; see [Area baits](#area-baits-and-the-sleigh-run-cost-eddy-28-nov-2026-built-on-integration) | Built on `integration` | this PR (sleigh run tip added) |
| Farm and push loop (eddy, 28 Nov): every area is a farm or sink stage with a cheap farm bait and a pricey push bait; bait, gear and area gold all scale up with rank so a new area pays far more per catch even with the old trap; a free fallback bait (Pantry Crumbs); five existing rares reworked into gold jackpots; a Gilded Cocoa craft as the endgame gold sink; gold this session and net per hunt in the UI; farm, sink, arrival and jackpot bands in `npm run balance`; see [Farm and push loop](#farm-and-push-the-gold-loop-eddy-28-nov-2026-built-on-integration) | Built on `integration` | this PR |
| Simulator plays the farm and push loop (`--bot loop`), stage and stale-stretch reports; see Balance notes Report 13 | Done | this PR |
| Simulator playstyle archetypes (six profiles, guild profiles, P10/P50/P90 tables, bait-rule check); see Balance notes Report 27 | Done | this PR |
| Loop bot wears charms on pushes and sleigh runs and the walkthrough follows the new economy; see Balance notes Report 18 | Done | this PR |
| HQ polish (eddy, 30 Nov): Workshop tab renamed HQ, guild tagline/story/why in `content/guilds.json`, first-visit welcome popup per guild (`guilds.visited`, `POST /api/guild-visited`), donate card first on each guild screen, master collection moved to the Tinkers' screen, Tinkers' benches in tabs | Done | this PR |
| Elf Guilds (eddy, 30 Nov): five guilds that open at the first Madame Shredwell catch, perk ladders, contracts and trials, donations, the Tinkers' five benches with Tuning and a master variant for every trap, Guild Hall in HQ; see [Elf Guilds](#elf-guilds-built-on-integration) | Done | this PR |
| 5. Tune from play-test | Planned | |
| Daily branch cleanup: keeps the 10 most recently merged PR branches, deletes older merged ones (`cleanup-branches.yml`) | Done | this PR |
| Versioned releases: semver in `package.json`, `CHANGELOG.md`, merging a new version into `main` publishes version-tagged Docker images, a `vX.Y.Z` tag and a GitHub Release, plus in-game release notes (`content/releases.json`, What's new popup and More screen); first release 1.0.0 (integration promoted to main); see [Deployment](#deployment) and [RELEASING.md](#releasing) | Done | this PR |
| Quick bait restock card on the Hunt screen when shop bait runs out | Done | this PR |
| Hunt screen stat help: the "Catch" bar is now called Effectiveness, and Power, Luck, Allure and Effectiveness each have a small ? (click or tap to open, click again to close; white text) with a one-line explanation | Done | this PR |
| Cinderhoof's rare drop, the Steam Pearl (40% on a catch), and the Tidepool Pail, a sealed trap of the new water type Tide that players can craft from 3 pearls but not use until the rank 5 Tide area is built | Done | this PR |
| Hunter profiles: tap a hunter on the Hunters page to see their rank, guild badge and level, trap loadout and current location | Done | this PR |
| Act II expansion (eddy, 30 Nov): the Rank 5 fork. Tide branch (Brine Shelf, Thermal Vents) and Carol branch (Chime Gallery, Snowlight Playhouse; the Great Organ Spire was replaced on 1 Dec) meet at the Sunken Bell-Vault (Rank 6), Ranks 6 and 7, five loop types (tidal cycle, pressure boiler, choir board, setlist, resonator), Seals from boss keys, 5 new traps, 5 bases, 17 baits, 9 charms, 36 materials, 5 new boss/mini boss pairs, guild contracts for the new areas, SVG placeholder art for everything; Dual-Seal awakening is not built; see [Act II expansion](#act-ii-expansion-eddy-30-nov-2026-built-on-integration) | Built on `integration` | this PR |
| Snowlight Playhouse (eddy, 1 Dec; replaces the Great Organ Spire): the Setlist loop (verse cards dropped by elves, billings Opening Act, Supporting Act and Headliner, a Prompter's Cue Card (2 flawless verses) that draws only Understudy Mumblesnow and a Royal Command Invitation (Headliner, 3 flawless verses) that draws only Diva Glacianne, who drops the Sunken Bell Key); Sleigh-Bell Carillon reworked (15,000 power, luck 20, a catch keeps its bait 15% of the time, now built from Diva's Gilded Baton) and the Boilerheart Geyser (Tide, 16,000 power, escapes add half the Pressure, from Slagfrost's Boiler Heart); see [Loops](#loops-srcenginephasests) | Built on `integration` | #136 |
| Act II trap ladders (eddy, 1 Dec): every trap step adds 10+ points on commons, elves harder with tide, pressure, billing and depth; ladder check in `npm run balance` | Done | this PR |
| Earned boss lures (eddy, 1 Dec): Slagfrost only comes to the Scalding Cinder-Lure (dropped at Critical Boil) armed at Critical Boil; Bellows and Featherfrost only to the Throat-Drop and Lozenge (Full Carols and Grand Performances, not sold or crafted); Ice-Anchors drop from Pip and commons (carry 5); lures fizzle out of phase; Boss Duel can't bypass a lure; see [Loops](#loops-srcenginephasests) | Built on `integration` | this PR |
| Sunken Bell dives (eddy, 1 Dec, Act II rework PR 3): the Vault becomes a rank 5 area opened by the Sunken Bell Key (Baron Slagfrost or Diva Glacianne), with diving runs (air, legs, nodes, salvage bag, depths 1 to 5 plus a secret 6), a Dive Attunement set by the route finished (Tide, Carol or both), Undertow and Gleamtusk only to earned lures (Brass Ship's Whistle, Commodore's Flare from three charts), and the Starlight lamp line (Lighthouse Lantern, Pressure-Lamp, Choir-Lamp, Twin-Seal Star-Lamp); replaces the Resonator and the Seals | Built on `integration` | this PR |
| Harsher dives (eddy, 2 Dec): an escape costs 3 air (Tide) or 2 air (Carol, both), a catch 1; Carol tank 24 to 28 to offset | Built on `integration` | this PR |
| Cooking area plan (eddy, 5 Dec, second draft): the Hearthfire Kitchens, an optional rank 4 side area with the new Hearthfire type, cooking slots, dishes that cook over hunts with undercooked, perfect and overcooked results, tickets and cooking level, dishes as push bait, and three-course cook-offs against 5 mini bosses and a boss whose power drops with each mini boss; eddy's picks of 5 Dec recorded (plan only); see [Cooking area](#cooking-area-the-hearthfire-kitchens-eddy-5-dec-2026-built-6-dec) | Built on `integration` (this PR): engine, content, Kitchen panel with placeholder SVG art, kitchen simulator and balance rows. Not built yet: real art for the 11 elves, 2 traps and the dishes, a Cheer pip for Perfect plates, the Kitchen achievements, the Kitchen Timer perk | this PR |

The server runs every hunt and saves each player in SQLite. To play locally, follow "Run it locally" below.

## Summary

**The Naughty List** is an original Christmas trap-and-catch browser game for eddy and friends. Scrinch, a horned devil, has taken over Santa's secret lair at the North Pole and hexed Santa's own elves, who now raid it for him. Santa hires you as an elf hunter. You arm a trap, pick a bait, press Hunt, and the game rolls attraction and catch odds against the hexed elf's power. There is no wait timer: every press is a hunt. Bait cost, not a clock, paces progress.

v1 covers 5 ranks and 4 lair locations: 23 hexed elves and bosses in all (Baron Crumblewick and Grizzlewick are parked). The Cookie Pantry is a simple start with common, uncommon and rare elves. Each later location has 3 common elves, a rare elf, a mini boss and a local boss, and its own local objective that decides when the mini boss and boss come (see [Location objectives](#location-objectives)). Bosses drop the loot used to craft stronger gear. Expect roughly 1,500 hunts, or about 1 to 1.5 hours of active play, to reach the last v1 rank.

The stack is one small Docker container (Node.js + SQLite) on the UGREEN NAS, with open sign-up (the admin can close it) and a leaderboard so friends can play. The stamina meter is built but switched off.

**Decided by eddy (25 Nov 2026):** Christmas theme and the name The Naughty List; stamina off but kept as a toggle; for eddy and friends; repository cheesezilla/naughty-list; this plan lives in the repo and is updated with each PR.

## Theme and setting

**Hexed elves (eddy, 26 Nov 2026).** Scrinch, a horned devil who wants Christmas cancelled, crept into Santa's secret lair under the North Pole on the longest night and blew brimstone soot through the vents. Every elf who breathed it turned **hexed**: sour, sneaky and loyal to Scrinch. They wreck the workshops and steal the cookies, paper, toy parts and reindeer gear Santa needs. Santa, Mrs. Claus and the few elves the soot missed (the loyal elves who run Santa's Workshop and the Elf Emporium) escaped to the old ice cellar, and Santa hires you as an elf hunter. Every hexed elf you catch goes on The Naughty List, and Mrs. Claus's cocoa slowly brings them back to their old selves, so catching is also rescuing. This replaced the first story, where Scrinch sent his own imps.

You start in the Cookie Pantry and work deeper into the lair as you rank up. Each room's elves did that room's job before the hex (bakers, wrappers, toymakers, stable hands), and each location has 3 common kinds, a rare one, a mini boss and a local boss who is one of Scrinch's lieutenants. Some bosses are dark takes on familiar Christmas figures, always in our own design: the Gingerbread Rascal (a gingerbread man the hex brought to life; a public-domain folk character), General Grimbolt (a hexed nutcracker soldier; from a public-domain story) and **Cinderhoof**, an original soot-black reindeer with ember antlers that Scrinch hexed to pull his sleigh. Cinderhoof replaces the idea of an evil Rudolph, which is a trademarked and copyrighted character, to keep the game original. Bosses drop the parts the loyal elves use to craft you stronger traps.

**Names in code.** Game data still calls them imps: the `imps` list in `content/locations.json`, the `Imp` type, the `imps` art slot and `imp` in hunt-log entries. Only player-facing text says elves. Six ids changed with their names (`crumb_imp` → `crumb_elf`, `chimney_soot_imp` → `sootcap`, `gingerbread_imp` → `gingerbread_rascal`, `glitter_imp` → `glitterbug`, `windup_imp` → `windup_elf`, `foreman_grimbolt` → `general_grimbolt`) and the Stables boss became `cinderhoof`; Grizzlewick the Horned is parked in `content/parked/grizzlewick.json` for Scrinch's own lair after v1. Saves, badges and hunt-log entries with the old ids are rewritten when the server starts (`RENAMED_ITEMS` in `src/server/db.ts`), so old catches of Grizzlewick count as Cinderhoof.

The tone is a cheeky Christmas storybook. Every elf, place, trap, bait, rank and material name is invented for this game. Art is original vector art in one storybook style, generated by `scripts/art/` and named by game id so any picture can be regenerated or swapped; see [Art](#art).

**Intro letter.** Every new game opens with "A letter from Santa" as the first entry in the hunt log: the lair, Scrinch and his elves, and the player's job as Santa's elf hunter. It is logged when an account is created and again after Start over, shows folded after the first paragraph with "Read the whole letter", and is also at the top of How to play, so players from before it was added can read it there. The text lives in `content/story.json` (title, up to 8 paragraphs of up to 500 characters, sign-off) and can be edited without code changes.

**Welcome popup (eddy 26 Nov 2026, built in #23).** A one-time popup greets the player when a new game starts: right after creating an account, and again after Start over. It sits over the Hunt screen with the key art on top, the game icon, and:

**New Catch popup (built in #26, eddy 26 Nov 2026).** The first time a player catches a particular elf, a popup appears over the Hunt screen right after the hunt, so a first catch feels like an event instead of a line in the log. It shows:

- a header ribbon "NEW ELF ON YOUR NAUGHTY LIST" in the tier's colour (common green, uncommon teal, rare purple, mini boss orange, boss gold);
- the portrait in a tier-coloured frame, with a "Portrait unlocked" pill (the "?" card turns into the real portrait here);
- the name, a tier pill and the location, then the tagline from `content/flavour.json`;
- three small tiles: power, the power type it is weak to (as a medal icon, or "No weakness" if it has none), and the points it gave;
- progress on the Naughty List: this location (for example 4 of 5) with a bar, and all locations (9 of 23).

Buttons: **Open file** closes the popup and opens the elf's file; **Keep hunting** closes it. Esc, Enter and Space also close it, and the first Space press never hunts behind it. The hunt log still gets its usual "Portrait unlocked" mark on that catch. If the same catch also earns achievements, the New Catch popup comes first and the achievement banners drop in over it without blocking it. There is no new save field: "first catch" is already known from the elf's catch count going from 0 to 1 in that hunt. The setting **New catch popups** (On by default; it replaced Achievement popups) turns this into a small toast when Off, with the portrait thumbnail and name. Mockup: the UI canvas, row "Achievements and badges", artboard "New Catch popup".

> **Welcome to The Naughty List!**
> Scrinch's elves are raiding Santa's secret lair, and Santa needs a hunter. Set your trap, catch every elf you can, and put them all on the Naughty List!

Buttons: **Start hunting** closes it; **Read Santa's letter** closes it and opens the intro letter in the hunt log. Space, Enter and Esc also close it, and the first Space press never hunts behind it. The save gets `welcomeSeen: true` once it is closed, so it shows once per game; Start over clears the flag. Old saves load with the flag set, so existing players don't see it. The text is a `welcome` block in `content/story.json` (`title` up to 40 characters, `text` up to 200, `button` up to 20) and is checked by `npm run check-content`. Mockup: the UI canvas, row "Achievements and badges", artboard "Welcome popup".

**Beyond v1:** Scrinch himself is the final boss of a later location. His loot crafts **The Naughty List**, a giant enchanted scroll trap and one of the strongest pieces of gear in the game.

## Core loop

The player spends gold on bait and gear, hunts to earn gold, points and materials, and uses points to rank up and unlock the next location.

**Trap setup** (four slots, changeable any time):

| Slot | What it gives | Consumed? |
| --- | --- | --- |
| Trap | Power, power type, luck, allure bonus | No |
| Base | Power, luck, allure bonus | No |
| Bait | Allure rating, changes which elves show up | 1 per attracted hunt |
| Charm (optional) | A bonus such as +luck or +power % | 1 per attracted hunt |

**One hunt, step by step:**

1. **Elf pick.** Every hunt meets an elf, drawn from the location's table, weighted by the bait in use and by Allure (see [Allure](#allure)). There are no quiet hunts any more.
2. **Bait.** One bait is used on every hunt.
3. **Catch roll.** Trap power and luck are compared with the elf's power.
4. **Catch:** gold, points and a chance at loot. **Escape:** nothing gained. Bait is used either way.

```mermaid
flowchart LR
  H[Press Hunt] --> P[Pick elf by bait and Allure] --> C{Caught?}
  C -- yes --> W[Catch: gold, points, loot<br/>bait used]
  C -- no --> E[Elf escapes<br/>bait used, nothing gained]
```

Each hunt is written to the hunt log, the main feedback screen, together with the player's buys, sales, crafts, gear changes and travel. See [User interface](#user-interface).

## Formulas

All constants live in `content/constants.json` and the other content files, so they can be tuned without code changes. Code: `src/engine/odds.ts` and `src/engine/hunt.ts`.

- **Power** = (trap + base + charm power) x (1 + charm power bonus). **Luck** = trap + base + charm luck.
- **Allure** = bait allure + trap and base allure bonuses, capped at 1.2 (a bait rated above the cap keeps its rating), plus the charm bonus after the cap. In the Reindeer Stables it is halved unless the bait is Hot Cocoa. It no longer rolls for an encounter; it sets the Allure multiplier, see [Allure](#allure).
- **Elf pick**: chance of elf i = its weight / sum of weights for that bait, with rare, mini boss and boss weights times the Allure factor. A location's 3 commons share about 91%, the rare elf 5%, the mini boss 3% and the boss 1%. Fruitcake doubles the rare, mini boss and boss weights.
- **Effectiveness** E of the trap's power type against an elf: 0 (immune), 0.5 (resists), 1 (normal) or 1.5 (weak). Types: Clockwork (toy machines), Starlight (Christmas-star magic, strong against shadowy elves; called Holly before PR #17), Frost (ice magic), and Carol (a fourth type, made in the Carol Loft side area; the Toy Workshop order board and the "Three of a Kind" badge still use only the first three). From the Wrapping Room on, each location has a home type and a rival type; see [Power types by location](#power-types-by-location).
- **Catch chance** = clamp((P x E + f x L^2) / (P x E + M), 0, 98%), where M is the elf's power and f is the luck factor of the elf's tier (`luck` in `content/constants.json`: scale 3 times a tier weight of common 1, uncommon 1, rare 0.5, mini boss 0.25, boss 0.1). Luck ignores weakness and resistance, but only counts when E > 0. See [Branching progression](#branching-progression).
  - Example: a 150 power Clockwork trap on a 20 power base with luck 2 against a normal 90 power common elf: (170 + 3 x 4) / (170 + 90) = 70%. Against a boss the same luck adds only 0.3 x 4.
- **Rewards**: a catch pays the elf's gold and points and rolls its loot list; bosses always drop their crafting part. An escape pays nothing and may pillage gold, bait and points (bosses most); see [Pillage on escape](#pillage-on-escape).
- **RNG**: the engine takes a random source, so the simulator and tests replay exactly from a seed. The server rolls every hunt with a cryptographic random source, so results can't be edited in the browser.

## Allure

*(eddy, 26 Nov 2026.)* Before, a hunt first rolled attraction and a miss was a quiet hunt: no bait used, nothing gained. Now every hunt meets an elf, and attraction sets how strongly your bait pulls the rarer elves.

- **Allure rating** (eddy, 29 Nov 2026; "attraction" is gone, it is all Allure now). Every bait, trap, base and charm has an `allure` number, and the rating of a setup **is** the multiplier on the weights of **rare, mini boss and boss** elves (1.00 is neutral; commons and uncommons are not changed). Standard setup = bait + trap + base (+ boon bonuses), capped at `allureCap` **1.2** in `content/constants.json`. A bait rated above the cap keeps its own rating and takes the gear bonuses on top. The **Jingle Bell Charm adds +0.5 after the cap**, so it lifts any setup, and it is the only way to reach about 1.7.
- Ratings: shop baits (Stale Cookie 0.88, Sugar Cookie 0.98, Glitter Gumdrop 1.00, Honey Lozenge 0.98, Gingersnap 0.98, Hay Biscuit 0.98, Peppermint Bark 1.08, Spiced Honey Drop 1.08, Hot Cocoa 1.15) are the same strength as before, so no standard setup is "strong". Non-standard baits that cannot be bought are higher: Pantry Crumbs 0.70, Ribbon Candy 1.20, Fruitcake 1.30, Golden Bow Bonbon 1.30, Gilded Cocoa 1.60. Trap and base bonuses are small adds (+0.05 to +0.30, Gingerbread Cottage the top). Baits keep their separate `rareMultiplier`.
- The Hunt screen bar is `allureRate` = rating / 2, shown in five tiers. Bait, trap, base and charm tiles show the rating as a plain number (Allure 1.08, +0.50). The old "attraction rate" is gone from the UI and the content.
- **Why:** eddy plans rare-elf catch objectives, so Allure builds should matter. Strong Allure needs a crafted bait or the Jingle Bell Charm, not just standard gear.
- Bait is used on every hunt (it used to be about 80% of hunts), and a hunt always ends in a catch or an escape.
- The Effectiveness bar (was "Catch") now shows the overall catch chance of the hunt, averaged over the elves the setup draws.
- Quiet hunts are gone from the engine, but old log rows with outcome `quiet` still display. The secret badge Silent Night changed to "Lose 4 elves in a row" (`bestEscapeStreak`), because nothing can be quiet now.
- The numbers were not retuned (eddy's call): with every hunt now paying out, hunts to rank 5 dropped from 1,652 to 1,289 (see Simulator).
- Code: `setupStats()` (rating), `allureRate()` and `impWeights()` in `src/engine/odds.ts`, `hunt()` in `src/engine/hunt.ts`. Admin "always attract and catch" forces the catch (chance 1, even against an elf immune to the armed trap type, such as Cinderhoof vs Starlight) and the loot.

## Pacing without a cooldown

Bait is the clock. With no timer, progress is limited by gold: every attracted hunt burns bait, and a hunt only turns a profit when your trap suits the location.

- **Bait is a real cost.** Each location's best bait costs roughly 40 to 70% of the average gold per attracted hunt with suitable gear. Weak or wrong-type gear in a deeper location loses gold.
- **Steep rank thresholds.** Points needed grow about 4x each rank, while points per catch grow about 2x per location.
- **Bosses drive gear goals.** Mini bosses and bosses drop the parts for the next crafted item.
- **No dead ends.** In the Cookie Pantry a player with no bait uses free Pantry Crumbs; elsewhere, with no bait and under 50 gold, Mrs. Claus hands over 10 of the cheapest bait that works there.
- **Fair play limits.** The server accepts at most 2 hunts a second per player; the page paces rapid clicks to match.

**Optional stamina meter (built, switched off).** `constants.json` > `stamina.enabled`. When on, a Cocoa meter costs 1 per hunt, holds 100 and refills 1 per minute.

**Left out of v1:** diminishing returns per location (a hidden timer), auto-hunt and idle rewards.

## Playtest and simulation plan (eddy, 27 Nov 2026, plan only)

Nothing here is built and no game number changes. It says what the simulator and a human playtest should report once Allure (#44), the Cheer Meter and random events (#43) and the area goals (#47) are in, how to read the results, and the targets to aim for. Tuning is a separate task. Eddy's rule for this round: the numbers matter less than whether **each hunt makes visible short-term progress toward something**, with the Cheer Meter as the short loop inside the medium loop of finishing an area.

### What exists today

`scripts/simulate.ts` (`npm run simulate`, flags `--players`, `--seed`, `--max-hunts`, `--max-collect-hunts`, `--without`, `--strict`, `--verbose`, `--bot loop|legacy`, `--push-hunts`, `--farm-reserve`, `--run-min`) plays seeded virtual hunters through the real engine. The default bot (`--bot loop`) farms for gold, then pushes with push bait, boss keys and sleigh runs when the savings allow, and repeats; `--bot legacy` is the old greedy strategy (best setup by points plus net gold, buys bait, crafts, takes the Loft detour, plays the objectives) and reports hunts per rank against the targets (150, 250, 500, 750), per-location hunts, Allure rate, catch rate and bait cost share, pillages, gear purchase timing, boss catches, objective counts and badge timing. The loop bot also runs as six **playstyle archetypes** (`--archetype walkthrough|economist|speedrunner|collector|optimiser|casual`, `--archetype all` for a side-by-side report with P10/P50/P90 hunts to rank 5 and to every elf, per rank, per area opened, economy per hunt and builds, `--archetype matrix` for every profile with every guild badge, `--guild-profile none|auto|<id>`). A profile sets the push stock, the reserves, the savings goal, gear and push scoring, replan cadence, charm use, boon and event policy, sleigh-run threshold, laziness and guild; none may change bait rules, and every hunt checks that the bot never pushes on free bait or farms on push bait (`--strict` fails on a break). Results: [Balance notes](BALANCE.md) Report 27. The proposal's streak bonuses, Double Haul and Free Bait map to the real Cheer boons (Double Haul and Free Bait are existing boons), charms and Santa's trust, so no new mechanic was added. Run a new bait or mechanic through `--archetype all` before and after (`--content <dir>` for a changed copy) and compare the tables.

### Balance check (standard step for every balance PR)

`npm run balance` ([Balance notes](BALANCE.md)) computes catch rates with the real engine formula for every trap x base x charm against every elf, for a **fresh player** (the traps they could own on entering the area, the area's base, no charm) for **recommended gear** (what docs/WALKTHROUGH.md has the player farm for, including optional crafts) and for **endgame gear** (an over-ranked player with traps and bases from later areas; best setup per elf). It flags commons outside the bands in "Balance targets per location", elves off their stated target (Madame Shredwell about 10% off-type and 30% with Carol, Cinderhoof about 25% with the best gear), bosses and mini bosses too easy or near impossible, cheese (a trap that outclasses the intended gear of an area), obsolete traps gear that adds little for its cost, and a boss that is less than 10 points easier with recommended gear than with beginner gear (eddy: recommended gear should almost always be needed for the local boss). Thresholds live in `balance/thresholds.json`; CI runs it as an advisory step (`continue-on-error`, warnings only).

**Workflow for a PR that changes gear, elf power, luck, effectiveness, prices, recipes or the catch formula:** (1) `npm run balance` before the change, (2) change `content/*.json`, (3) `npm run balance` again and read the new flags, (4) `npm run balance -- --write` to refresh `docs/BALANCE.md`, (5) `npm run check-content`, `npm test`, `npm run simulate`, (6) in the PR description, say which flags the change fixes, adds or leaves. A flag that is a deliberate design choice goes under `accepted` in the thresholds file with the reason. A new elf, area, trap or base needs an entry in `fresh` (and `elfTargets` if it has a stated target). First run (27 Nov, `integration` at PR 75): 19 flags; 13 once PR 76 (Carol Horn luck 1) is merged. `docs/BALANCE.md` section 1b lists every elf's catch rate with the area's recommended beginner gear and with endgame gear; see the findings there.

### Simulator changes needed

1. **Cheer Meter and events in the loop**, with on/off flags (`--no-cheer`, `--no-events`) so each system's effect can be measured against the baseline in one run.
2. **Boon choice policies**, because the pick is a player decision: `random`, `greedy` (rank boons by a fixed value table), and `hold` (use Overcharge up to 15 pips). Report each separately; the design is healthy only if no policy is far ahead of the others.
3. **Event choice policies**: `safe`, `big`.
4. **Fix the Allure columns**: replace "attract rate" with the rare, mini boss and boss share of encounters, and keep catch rate per tier.
5. **Per-hunt event trace** (`--trace out.jsonl`) with one line per hunt: tier met, outcome, pips, active boons, event fired, gold. Aggregates answer "is it balanced"; the trace answers "does it feel good".
6. Use 1,000 players and fixed seeds 1 to 5 for any number that goes into this document. 200 players is for quick checks.

### Numbers to report

| Group | Numbers | What they show |
| --- | --- | --- |
| Pace | Hunts per rank (p10, median, p90), hunts per area, total hunts to rank 5, completion rate | Whether the whole game lands on target and whether the spread between players is fair |
| Hunt outcomes | Catch rate per elf tier and per area; encounter mix per tier; escapes in a row (longest streak) | Allure working as designed, bosses neither a wall nor a formality |
| Cheer Meter | Hunts per fill (p10, median, p90), per area; pips earned per hunt; escape pip loss per fill; boons cashed in per 100 hunts; share of hunts under any boon; share of time spent full (waiting) | The meter's tempo: how often the player gets a reward moment |
| Boon mix | Pick rate per boon and per rarity (offered vs picked); draws per rare and per legendary (pity firing rate); Overcharge use and the average pips at cash-in; boon uptime per area | Whether the 14 boons are all worth picking, and whether Overcharge is a real choice |
| Boon impact | Hunts to rank with and without Cheer; extra gold, points and catches during boons vs outside them | Whether boons speed the game or only decorate it |
| Events | Events per 100 hunts (boon cards, Grand Gifts); hunts between events (min, median, max); safe vs big pick rate under each policy; gold and points swing per event | Frequency and the safe/big choice |
| Economy | Gold in and out per area (catch gold, bait cost, pillage, event gifts and tolls, purchases); gold at each rank-up; share of income from events and boons; bait cost as a share of gold | Whether events and Double Haul inflate gold, and bait stays "the clock" |
| Goals and completion | Hunts to the main goal ("rank up and move on") per area; share finishing the portrait goal (every elf caught) and the hunt it is complete; hunts to first catch of each elf (the rare and mini boss are the long tail); bosses caught per player | Whether the optional completion goal is a real target or a grind or trivial |
| Progress feel | Hunts between "something good happens" (a catch, a pip, a rank, a new portrait, a boon, an event, a crafted item): median and the 90th percentile gap | The one number that tests eddy's rule that every hunt moves toward something |

### What each number can and cannot tell us

- **Hunts per rank and per area** can show a rank that is too fast or too slow against the targets, and which system moved it, by turning Cheer and events off one at a time. They cannot say a rank is fun. Aim: stay within 25% of the targets, and have Cheer plus events speed total hunts by 10 to 20% (they are a reward, not the engine of progress). If Cheer alone moves it more than 25%, the boons are too strong; if under 5%, the meter is decoration.
- **Hunts per Cheer fill** is the key short-loop number. Aim: a median of 15 to 25 hunts per fill early (so a boon arrives every minute or two of play), with p90 under 45 so no one waits too long, and p10 over 8 so it is never spam. If the median is under 10 the boons stop feeling special; over 30 and the meter is forgotten. The share of time spent full should stay under 5% unless Overcharge is being used on purpose.
- **Escape pip loss** says whether the -3 (and -5 while held) hurts: if a typical fill loses more than 40% of its pips to escapes, the meter punishes catching bosses, which are the hunts the player is working for. That would mean the penalty is too high for off-type bosses.
- **Boon pick rate** tests the pool. A boon picked over 40% of the time when offered is too strong; one picked under 5% is dead weight and should be reworked. Compare pick rate with measured value (extra gold, points or catches during the boon). The three policies should finish within 10% of each other. A clear winner means a solved game.
- **Pity firing rate** should be small (under 15% of draws). If pity fires often the base weights are too stingy.
- **Overcharge** is a real choice only if the hold policy beats cash-in-at-10 by something, but not by a lot. Equal means nobody should hold; hold clearly ahead means the escape penalty is too small.
- **Events per 100 hunts** at 1.5% per hunt with the guards should land near 1 (about one per 90 hunts, all Santa and Mrs. Claus).
- **Safe vs big pick rate**: "big gifts are rare and free" is meant to feel powerful and be worth working for. If the big gift is taken under 80% of the time it is not powerful enough; if the big gift moves gold or rank pace more than 5% over a game it is too strong, since there is no cost to hold it back. Confirm it stays rare enough that most players see only a handful per game.
- **Gold flow** answers "is the economy still bait-limited". Event and boon income over 15% of gold means they are carrying the game.
- **Portrait completion** tells us whether the optional goal works: aim for most players to finish it for the Cookie Pantry by the time they rank up, and later areas to need a bit of extra hunting for the rare and mini boss (median 20 to 40% extra hunts after the rank-up is reached). A long tail on one elf means its Allure, power or luck weighting is wrong.
- **Progress feel** (gap between good things): median 3 hunts or less and p90 under 10. A gap longer than that is a stretch where the hunt does nothing visible, and is where a pip, a goal tick or a materials drop should fill in.

What the simulator cannot show: whether the boon cards and event text are clear, whether a decision is interesting, or whether an area is boring in the middle. Those need the human playtest below.

### Human playtest checklist

Run on the `:integration` image (naughty-list-test) with the admin tools. Two or three players, one session each, about 30 minutes, played fresh with no hints.

1. Fresh start through to the first Cheer fill and boon: did they notice the meter without being told, and could they say why it moved?
2. First event: did they understand safe vs big?
3. Count the moments of dead time (hunts where nothing seemed to change).
4. Overcharge: did anyone hold, and did they regret it?
5. The boss-escape retaliation: did it feel fair or like piling on?
6. Goals panel: did they pursue the portrait goal unprompted?
7. Ask: "what are you hunting for right now?" at three random moments. Each answer should name a concrete near target.

Record each result as pass, fail or unsure in the PR for the tuning task.

### Order of work

1. Build the Cheer and events hooks in the simulator (items 1 to 5 above), then check the baseline (everything off) still matches the numbers in this document.
2. Run all three policies for Cheer and all four for events, 1,000 players, seeds 1 to 5, and write the results here.
3. Human playtest on `:integration`.
4. One tuning PR that changes numbers in `content/*.json` with the before and after tables; simulator `--strict` gets Cheer fill and event frequency targets from the table above.

### Open questions for eddy

- Is "more than 25% off target" still the right alarm for ranks now that boons add a deliberate speed-up, or should the targets move to include them?
- Should the human playtest also cover a friend who has never seen the game (recommended), or only eddy?

## Progression

| Rank | Name | Points needed | Unlocks | Target hunts in rank |
| --- | --- | --- | --- | --- |
| 1 | Snow Scout | 0 | Cookie Pantry, starter gear | 150 |
| 2 | Elf Deputy | 2,500 | Wrapping Room (250 gold to unlock) | 250 |
| 3 | Hex Tracker | 12,000 | Toy Workshop (1,500 gold), Nutcracker Jaws trap | 400 |
| 4 | Frost Warden | 46,000 | Reindeer Stables (5,000 gold), rank 4 crafting | 600 |
| 5 | Yule Marshal | 217,000 | End of v1 | |

Ranks depend on points only. Location unlock fees are paid once; travel between unlocked locations is free.

### Boss keys (eddy, 26 Nov 2026)

To unlock a location the player needs three things: the rank, the gold fee **and the boss key** of the location before it. The first time a player catches a location's local boss (tier `boss`), it drops that location's key and the hunt log shows a "Key found" pill. Keys are never spent, and a location that is already unlocked stays open for good.

**Rank is a separate gate (eddy, 28 Nov 2026).** The key never skips the area's minimum rank (the location's `rank` in `content/locations.json`: Wrapping Room 2 Elf Deputy, Toy Workshop 3 Hex Tracker, Reindeer Stables 4 Frost Warden, Carol Loft 2). A player who beats a boss early keeps the key and hunts until they reach that rank. `travel()` checks the rank first and says "needs rank Frost Warden (N more points), even with the boss key". The Travel map shows "Needs rank X (N more points)" and "You already have the key", and the "Key found" hunt-log line says which area the key opens and the rank still needed. The Cookie Pantry has no boss, so the Wrapping Room needs only rank 2 and gold. The Carol Loft is a side area with no key: it needs rank 2, the Wrapping Room unlocked and gold. The simulator prints a "Boss key vs rank gate" block (how often the key arrives before the rank and the median wait): Shredwell's key comes before rank 3 in 6% of runs (median wait 19 hunts), Grimbolt's before rank 4 in 8% (median wait 31 hunts). No numbers changed by this PR: 1,496 hunts to rank 5, 3,209 to catch every elf (after PR 87).

| Location | Local boss | Key it drops | Opens |
| --- | --- | --- | --- |
| Cookie Pantry | none (simple start) | none | Wrapping Room needs only rank 2 and 250 gold |
| Wrapping Room | Madame Shredwell | Gift-Tag Key | Toy Workshop |
| Toy Workshop | General Grimbolt | Cog Key | Reindeer Stables |
| Reindeer Stables | Cinderhoof | none (end of v1) | later location |

- **Content:** an optional `key` block (`id`, `name`, `description`) on a location in `content/locations.json`. The key opens the next location in the list; a content test checks that only locations with a boss carry one. A new location only needs the previous location to carry a `key`.
- **Save:** `keys: string[]` (missing in older saves). `travel()` refuses with "needs the Gift-Tag Key" when the location is locked and the key is missing. The Travel map shows which boss to catch.
- **Existing saves:** on load the server calls `grantKeys()`, once. A player gets a key for every boss already caught, and also the key for any location they have already unlocked, so nobody is locked out of a room they have opened or loses progress.
- **Speed-run tools:** "Unlock every location" now also grants every key, so it still skips the whole chain. "Always attract and catch" lets the admin earn a key honestly by catching the boss every time it is attracted (the Wrapping Room boss still needs the top bait of the bait ladder). Rank jumps and gold do not grant keys.
- **Pacing:** the old gates were rank and gold, so a player could be rich and ranked and walk straight in. Now they must beat the boss first. The boss only shows up under each location's own objective, so the key is what the objective is for.

## v1 content

The numbers below mirror `content/*.json`. Types: C = Clockwork, S = Starlight, F = Frost, Carol = Carol; unlisted types are normal (x1).

**Elves**

| Location | Elf | Tier | Power | Gold | Points | Weak (x1.5) | Resists (x0.5) / immune (x0) | Drops |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Cookie Pantry | Crumb Elf | Common | 130 | 12 | 20 | | | |
| Cookie Pantry | Sprinkle Snatcher | Common | 230 | 18 | 30 | C | | Candied Peel 10% |
| Cookie Pantry | Sootcap | Uncommon | 330 | 25 | 45 | S | | |
| Cookie Pantry | Jarbelly the Glutton | Uncommon | 590 | 40 | 70 | C | | Cookie Tin 30% |
| Cookie Pantry | Gingerbread Rascal | Rare | 520 | 60 | 100 | F | | Sugar Glass 50%, Brass Spring 15% |
| Wrapping Room | Ribbon Tangler | Common | 350 | 40 | 60 | F | | Sugar Twist 25%, Ribbon Candy 2% |
| Wrapping Room | Tape Biter | Common | 510 | 55 | 85 | S | | Sugar Twist 20%, Ribbon Candy 2% |
| Wrapping Room | Bow Burglar | Common | 660 | 70 | 100 | S | C | Candied Peel 30%, Ribbon Candy 2% |
| Wrapping Room | Glitterbug | Rare | 820 | 110 | 160 | S | C | Sugar Glass 50% |
| Wrapping Room | Spoolwick | Mini boss | 960 | 160 | 300 | S | C | Golden Ribbon 100% |
| Wrapping Room | Madame Shredwell | Boss | 1,100 | 300 | 550 | Carol | C | Enchanted Wrapping 100%, Jingle Bell Charm x5 25% |
| Carol Loft (side area) | Tin Whistler | Common | 200 | 30 | 42 | C | | Hymn Reed 20% |
| Carol Loft (side area) | Hoarse Caroller | Common | 260 | 38 | 55 | F | | Hymn Reed 20% |
| Carol Loft (side area) | Mistletoe Mumbler | Common | 320 | 48 | 70 | S | | Hymn Reed 20% |
| Carol Loft (side area) | Silver Piper | Rare | 500 | 85 | 130 | Carol | | Hymn Reed 100% |
| Carol Loft (side area) | Choirmaster Hollowvoice | Mini boss | 1,000 | 180 | 250 | Carol | C | Carol Songsheet 100% |
| Toy Workshop | Cog Pincher | Common | 1,200 | 140 | 150 | C | | |
| Toy Workshop | Paint Smudger | Common | 1,500 | 180 | 190 | S | | |
| Toy Workshop | Stuffing Ripper | Common | 1,850 | 220 | 230 | C | F | |
| Toy Workshop | Wind-up Elf | Rare | 900 | 300 | 320 | C | F immune | Sugar Glass 50% |
| Toy Workshop | Hammerhand | Mini boss | 1,600 | 400 | 650 | F | | Toymaker's Gear 100% |
| Toy Workshop | General Grimbolt | Boss | 5,900 | 700 | 1,300 | C | F | Clockwork Heart 100% |
| Reindeer Stables | Hay Hoarder | Common | 3,000 | 300 | 350 | F | | |
| Reindeer Stables | Bell Thief | Common | 3,900 | 380 | 420 | F | S | |
| Reindeer Stables | Harness Snipper | Common | 4,800 | 450 | 480 | C | S | |
| Reindeer Stables | Carrot Crook | Rare | 3,200 | 600 | 650 | F | S | Sugar Glass 50% |
| Reindeer Stables | Antler Ripper | Mini boss | 5,700 | 800 | 1,200 | F | S | Silver Sleighbell 100% |
| Reindeer Stables | Cinderhoof | Boss | 20,500 | 1,500 | 3,000 | F | S immune | Brimstone Coal 100%, Steam Pearl 40% |

Baron Crumblewick, the old Pantry boss, is parked in `content/parked/baron_crumblewick.json` and Grizzlewick the Horned, the old Stables boss, in `content/parked/grizzlewick.json` (not loaded) for a later location or event. Elf weights and which elves a bait draws are in `content/locations.json`; the Wrapping Room's rare, mini boss and boss come only for ladder baits, and the Toy Workshop and Stables mini bosses and bosses only through their objective (weight 0 otherwise). Jarbelly, Bow Burglar and Bell Thief always pillage one bait when they escape; other elves pillage by tier (see [Pillage on escape](#pillage-on-escape)). Brimstone Coal has no use in v1; it is saved for later recipes, including The Naughty List.

### Power types by location

**Rule (eddy, 26 Nov 2026):** the elves you meet should suit the room, and their weaknesses should make sense from their story, so early players can reason about which trap to bring. Not a hard rule: every location keeps one or two exceptions, so players still read each elf's text, the Toy Workshop order board can fill every slot type, and the Clockwork capstone keeps a job in the Stables.

From the Wrapping Room on, each location has a **home type** most of its elves are weak to (x1.5) and a **rival type** they resist (x0.5). The three types rotate, and each home type arrives with the trap you can buy or craft at that rank.

| Location | Home type (weak) | Rival type (resists) | Why, in the story | Trap that arrives with it | Exceptions |
| --- | --- | --- | --- | --- | --- |
| Cookie Pantry | none, a teaching room | none | Each elf teaches one rule with an obvious tell, using the two types a rank 1 player can own | Starlit Stocking, Jack-in-the-Box | Gingerbread Rascal is weak to Frost (warm from the oven), a reason to come back later |
| Wrapping Room | Starlight | Clockwork | The wrappers spent years making presents shine and can't look away from a star; ribbon and scissors jam springs | Star Lantern (rank 2) | Ribbon Tangler is weak to Frost (its ribbons freeze stiff), so the Icicle Jar has a use |
| Toy Workshop | Clockwork | Frost | The toymakers can't keep their hands off a wind-up; tin, wood and wool don't feel the cold | Nutcracker Jaws (rank 3) | Paint Smudger is weak to Starlight (works in the dark); Hammerhand is weak to Frost (forge-hot) |
| Reindeer Stables | Frost | Starlight | The hex left the stable hands craving warmth, so they bolt from the cold; they squint away the snow glare | Snow Globe Prison (rank 4) | Harness Snipper is weak to Clockwork (its shears snag in springs) |

The home types are data (`homeTypes` per location in `locations.json`; the Cookie Pantry lists Clockwork and Starlight, the two types a rank 1 player can own) and drive the Best traps overlay on the location banner (verified on all four locations), and the same medals on each Travel map card and above each Naughty List location tab. Each elf's description in `content/flavour.json` names its weakness, and each location's hint sheet in `content/story.json` names the room's home type and exceptions.

**Traps**

| Trap | Type | Power | Luck | Allure | Rank | Price |
| --- | --- | --- | --- | --- | --- | --- |
| Starlit Stocking | S | 60 | 0 | | 1 | Starter |
| Jack-in-the-Box | C | 150 | 1 | | 1 | 300 gold |
| Star Lantern | S | 300 | 2 | | 2 | 1,200 gold |
| Carol Horn | Carol | 600 | 1 | | 2 | Crafted (Carol Loft) |
| Icicle Jar | F | 500 | 2 | +0.05 | 2 | 3,000 gold |
| Nutcracker Jaws | C | 900 | 3 | | 3 | 9,000 gold |
| Constellation Wreath | S | 1,400 | 5 | +0.05 | 3 | Crafted |
| Snow Globe Prison | F | 1,800 | 4 | | 4 | 25,000 gold |
| Sleigh-Bell Snapper | C | 2,600 | 6 | +0.05 | 4 | Crafted (v1 capstone) |
| Tidepool Pail | Tide | ??? | ??? | | 4 | Crafted, sealed: power and luck are secret (stored as 0) and it cannot be equipped until the rank 5 Tide area exists |

**Bases**

| Base | Power | Luck | Allure | Rank | Price |
| --- | --- | --- | --- | --- | --- |
| Cardboard Box | 20 | 0 | | 1 | Starter |
| Gingerbread Slab | 80 | 1 | | 1 | 500 gold |
| Candy Cane Platform | 200 | 1 | +0.05 | 2 | 2,500 gold |
| Ice Block | 400 | 3 | | 3 | 8,000 gold |
| Yule Log Base | 800 | 5 | +0.10 | 3 | Crafted |

**Baits**

| Bait | Allure | Effect | Rank | Price |
| --- | --- | --- | --- | --- |
| Stale Cookie | 0.88 | Works everywhere | 1 | 8 gold |
| Sugar Cookie | 0.98 | Draws more Sootcaps in the Pantry | 1 | 20 gold |
| Peppermint Bark | 1.08 | | 3 | 50 gold |
| Fruitcake | 1.30 | Doubles uncommon, rare, mini boss and boss odds (cannot skip the Wrapping Room ladder) | 2 | Crafted |
| Hot Cocoa | 1.15 | Stable elves show up at half rate with any other bait | 4 | 90 gold |
| Ribbon Candy | 1.20 | Wrapping Room tier 2: draws the Glitterbug and Spoolwick | 2 | Crafted |
| Golden Bow Bonbon | 1.30 | Wrapping Room tier 3: the only bait Madame Shredwell takes | 2 | Crafted |

**Charms** (one used per attracted hunt)

| Charm | Effect | Rank | Price |
| --- | --- | --- | --- |
| Mistletoe Charm | +4 luck | 1 | 30 gold |
| Jingle Bell Charm | +0.5 Allure after the cap (reworked 29 Nov: rare, mini boss and boss weights x1.5 on a neutral setup, with any bait) | 2 | 25 gold |
| Wind-up Key Charm | +35% power | 3 | 60 gold |

## New bases: power, attraction and luck

Built in #21. Six optional bases in two tiers. In each tier there is one base for each leaning, so a player picks a base to suit the job, or saves the gold and skips it. The Yule Log Base stays a strong all-rounder: each new rank 4 base beats it at one thing and is level with it or a little behind it overall.

**What each leaning is for.** These follow from the catch formula C = (P·E + f·L²) / (P·E + M), where f is the luck factor of the elf's tier (3 for commons, 1.5 for rares, 0.75 for mini bosses, 0.3 for bosses, from the luck rework in #32):

- **Power** raises P. It helps most against tough elves with a high M, so it's the boss and mini boss pick, especially with the location's home type (E = 1.5).
- **Attraction** multiplies the bait's attraction, up to the 95% cap. More hunts end in an encounter, so it's the pick with cheap bait, and in the Reindeer Stables when you hunt without Hot Cocoa (other baits attract half as well there).
- **Luck** adds f·L², isn't scaled by the trap's type, and counts ten times more against a common than against a boss. It's the pick for farming commons and for elves that resist your trap (E = 0.5), and the worst pick against a boss. It goes well with luck traps such as the Carol Horn.

**Build affinity.** Each rank 4 base also has an `affinity` in `items.json`: +10% total power when the trap's power type matches (`setupStats` in `odds.ts`). The Sleigh Runner suits Clockwork traps, the Gingerbread Cottage Frost, and the Wishing Star Pedestal Starlight and Carol. So a build is picked by type as well as by stat. Bases also carry a `goodFor` line shown on the item card and in the shop list ("Bosses and mini bosses", "Cheap bait", and so on).

### The six bases

| Base | Leaning | Power | Luck | Attraction | Affinity | Rank | How to get it |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Toffee Anvil | Power | 300 | 0 | | | 2 | 3,500 gold |
| Chestnut Brazier | Allure | 100 | 1 | +0.15 | | 2 | 3,500 gold |
| Wishbone Plinth | Luck | 50 | 4 | | | 2 | 4,500 gold |
| Sleigh Runner | Power | 1,300 | 2 | | Clockwork +10% power | 4 | Crafted: 2 Silver Sleighbell, 2 Toymaker's Gear, 12,000 gold |
| Gingerbread Cottage | Allure | 1,550 | 4 | +0.30 | Frost +10% power | 4 | Crafted: 3 Cookie Tin, 2 Golden Ribbon, 1 Candy Cane Platform, 8,000 gold |
| Wishing Star Pedestal | Luck | 300 | 9 | | Starlight or Carol +10% power | 4 | Crafted: 1 Clockwork Heart, 2 Enchanted Wrapping, 4 Sugar Glass, 12,000 gold |

The rank 2 shop bases sit beside the Candy Cane Platform as sidegrades; none of them replaces the Ice Block (400 power, 3 luck, 8,000 gold), which stays the all-round rank 3 shop base. The rank 4 bases are crafted from loot of the mini bosses and bosses, so they come once a player has farmed the Toy Workshop and the Stables. The Gingerbread Cottage uses up a Candy Cane Platform, so a player who wants it keeps the platform until then. Names are working titles. They follow the theme and copy nothing from other games.

In the game, attraction is shown as a five-tier power bar, not a percentage (exact rates are behind the Admin toggle from #30). The percentages here are the real values.

### How they compare

Worked out with `huntOdds` on the current content, with no charm and before location objectives change which elves show up. "Catch/hunt" is the average over the setups listed. "Boss catch" is the average catch chance against the mini bosses and bosses in those locations. "Resisted" is the average catch chance against the elves that resist the trap (Jack-in-the-Box in the Wrapping Room for rank 2, Constellation Wreath in the Stables with Hot Cocoa for rank 4). "Cheap bait" is catches per hunt with a weaker bait (Stale Cookie in the Wrapping Room; Peppermint Bark in the Stables, where it attracts half as well).

Rank 2 tier. Setups: Jack-in-the-Box, Star Lantern and Icicle Jar in the Wrapping Room with Sugar Cookie, and Nutcracker Jaws in the Toy Workshop with Peppermint Bark.

| Base | Catch/hunt | Boss catch | Resisted | Cheap bait |
| --- | --- | --- | --- | --- |
| Candy Cane Platform (today) | 0.620 | 37% | 28% | 0.553 |
| Toffee Anvil | 0.603 | **40%** | **32%** | 0.540 |
| Chestnut Brazier | **0.644** | 33% | 22% | **0.570** |
| Wishbone Plinth | 0.630 | 32% | 26% | 0.568 |

Rank 4 tier. Setups: Constellation Wreath in the Toy Workshop with Peppermint Bark, and Snow Globe Prison and Sleigh-Bell Snapper in the Stables with Hot Cocoa. The Sleigh Runner's and Wishing Star Pedestal's affinity bonuses count here only where the trap matches (the Snapper for the Runner, the Wreath for the Pedestal).

| Base | Catch/hunt | Boss catch | Resisted | Cheap bait |
| --- | --- | --- | --- | --- |
| Yule Log Base (today) | **0.780** | 46% | 42% | 0.339 |
| Sleigh Runner | 0.733 | **52%** | 45% | 0.313 |
| Gingerbread Cottage | 0.771 | 46% | 40% | **0.391** |
| Wishing Star Pedestal | 0.777 | 44% | **49%** | 0.336 |

Each base wins its own column and gives something up elsewhere. The Wishbone Plinth was the one to watch: at luck 5 it won catch per hunt and cheap bait outright while losing only a little against bosses, so it's now luck 4. The Wishing Star Pedestal came out at luck 10 beating the Yule Log Base nearly everywhere, so it's luck 9 (and luck 8 would leave it behind on every column but resisted elves). If play-testing shows one base in a tier is the only one people buy, lower its luck or power by one step before touching prices.

**Grind or skip.** The simulator buys every base that helps (a greedy player). With all six available the median run to rank 5 is 1,608 hunts, and with `--without` leaving all six out it is 1,458, so a player who skips the optional bases is about 10% faster to rank 5 and loses nothing needed to finish. A player who buys one or two for a build pays a little pace for a better setup in their chosen job. Run it again with `npm run simulate -- --without toffee_anvil,chestnut_brazier,wishbone_plinth,sleigh_runner,gingerbread_cottage,wishing_star_pedestal`.

### Still to do

Art for the six bases is generated SVG (600×450, standing on the y = 340 line) and queued for custom pictures with the rest of the art.

## Branching progression

**Why (eddy, 26 Nov 2026):** MouseHunt's progression is interesting because players choose what to prioritise: a detour for a trap that makes the main area easier, or push on with what they have. Before this change every boss shared its room's type, luck was a rounding error (a luck of 15 added 225 against a boss of 6,000 power) and the unlock chain was a straight line, so the best play was always "buy the next trap and go on". Three changes, all data driven:

### Luck rework

Luck adds a bonus of **scale x luck squared x tier weight** to the catch chance's numerator (see [Formulas](#formulas)), and it ignores weakness and resistance. Constants in `content/constants.json`: scale 3, tier weights common 1, uncommon 1, rare 0.5, mini boss 0.25, boss 0.1.

- **Luck for minions, power for bosses.** Against a common elf luck counts in full. Against a boss it counts a tenth, so only power (and the right type) beats one.
- **The choice:** the Mistletoe Charm (+4 luck) and the Wind-up Key Charm (+35% power) compete for one slot, and so do luck-leaning bases and power traps. Example in the Toy Workshop with a Nutcracker Jaws and a Yule Log Base: the power build (Wind-up Key, 1,800 power, luck 8) catches Paint Smudger 83% of the time, the luck build (Mistletoe, 1,500 power, luck 12) 92%; against General Grimbolt the power build wins by roughly 4 points (checked in `test/hunt.test.ts`).
- Luck still only counts when the elf is not immune.

### One off-type boss: Madame Shredwell

The Wrapping Room's elves are weak to Starlight, but **Madame Shredwell is now weak to Carol** (x1.5) and **resists every other type (x0.6 for Clockwork, Starlight and Frost)**. Her power is now 2,900 (was 1,100). Targets from eddy: about 10% without Carol and about 30% with Carol, with the gear a player has when they normally reach her at rank 2 (trap + Candy Cane Platform, no Toffee Anvil). Results: Star Lantern + Candy Cane Platform 9.5% (Mistletoe Charm 9.8%), Icicle Jar + Candy Cane Platform 12.7%; Carol Horn + Candy Cane Platform 30.2% (31% with a Mistletoe Charm). Optional Toffee Anvil: 14% without Carol, 32% with. Late gear overpowers her (best rank 4 gear: 51% without Carol, 55% with Carol Horn). The best answer is a Carol trap, made in the Carol Loft. Her flavour, the Wrapping Room hint sheet and her stats row are updated. The other bosses are unchanged (one off-type boss for now, as eddy asked).

### Carol Loft: a side area

| | |
| --- | --- |
| Where | Carol Loft, the attic above the Wrapping Room (`side: true`, `after: wrapping_room` in `content/locations.json`) |
| Opens at | Rank 2, 600 gold, and the Wrapping Room must already be unlocked. **No boss key**, and nothing later needs it, so skipping it is always allowed |
| Elves | 3 commons (each weak to a different core type, so any trap works), a rare (Silver Piper) and a mini boss (Choirmaster Hollowvoice, weight 5), weak to Carol. No boss. Rewards are about 70% of the Wrapping Room's, so it is a detour, not a farm |
| Drops | Hymn Reed (commons 20%, Silver Piper 100%) and Carol Songsheet (Choirmaster, 100%) |
| Trap | Carol Horn: 5 Hymn Reed + 1 Carol Songsheet + 600 gold at rank 2. New power type **Carol** (a gold music note on rose pink), 600 power and luck 1 (was 600 and 10 until 27 Nov 2026): a power trap that also hits Shredwell, the Piper and the Choirmaster for x1.5 |
| Later | The Carol type is built to be reused: a later location can make its elves weak to Carol and reward Carol traps. The order board counts a Carol trap as a joker, and "Three of a Kind" still uses the core three types |

**The choice for a rank 2 player:** spend about 600 gold and roughly 100 hunts on the Loft for a Carol Horn (a cheap trap that is also the best answer to Shredwell), or buy an Icicle Jar and push through the Wrapping Room with a neutral trap, or build luck and skip the detour. Key chain code ignores side areas: `keyNeeded` and `grantKeys` walk only the main chain.

**Not built yet:** a badge for the Carol type or the Loft, a Carol charm, and extra Loft rooms. Art is generated SVG like the other rooms.

**Simulator (200 players):** the simulated player takes the Loft detour once it can afford it and hunts there until it owns the Horn. All reached rank 5. Median hunts in ranks 1 to 4: 164, 338, 486, 461 (targets 150, 250, 400, 600). Rank 2 is over the 25% band because the detour sits in it; without the detour it is 276, so the cost of the detour is the choice. Shredwell is caught 1.3 times per player (1.4 before), the Choirmaster 1.5. Median 48 of 55 badges.

## Location objectives

**Rules (eddy, 25 and 26 Nov 2026):** the first location, the Cookie Pantry, is a simple start with no special objective. From the second location on, every location has its own local objective, a loop that only exists there, and the tiered bait ladder starts in the second location. **Built in #18.** Code: `src/engine/objectives.ts` (state, weight hook, after-hunt hook, `objectiveAction`), `POST /api/objective`, the `objective` block per location in `content/locations.json`, text in `content/story.json` > `locations`, and the panels in `src/client/screens/objective.tsx`. The numbers below are the built ones, tuned with the simulator. Every loop counts hunts and catches, never minutes, so it works with no wait timer and behaves the same with the stamina meter on or off (stamina only changes how fast a player can press Hunt in real time).

| Location | Rank | Local objective | Boss comes when |
| --- | --- | --- | --- |
| Cookie Pantry | 1 | None: hunt for gold, buy better gear and bait, rank up | No boss here |
| Wrapping Room | 2 | Bait ladder: three bait tiers, each crafted from the last tier's drops | Tier 3 bait is armed |
| Toy Workshop | 3 | Order board: three standing orders (Clockwork, Starlight, Frost); every catch fills the one for your trap's type | A Rush order is finished |
| Reindeer Stables | 4 | Sleigh run: 40 hunts to make the sleigh ready | The sleigh launches |

The Tangle Meter, first planned for the Wrapping Room, is kept as a spare loop for a later location.

**What the engine did before #18 (checked on `main`, kept for reference):**

| Piece | Status | Where |
| --- | --- | --- |
| Per-elf loot list with a chance and amount; loot can name any item, including a bait | Built | `imps[].loot`, `src/engine/hunt.ts` |
| Bait changes which elves show up: `baitWeights` overrides an elf's weight for one bait, and a weight of 0 is allowed, so an elf can be locked behind a bait | Built, only used for Sugar Cookie → Sootcap | `imps[].baitWeights`, `impWeights()` in `src/engine/odds.ts` |
| Bait that raises rare, mini boss and boss odds | Built (Fruitcake, x2) | `baits[].rareMultiplier` |
| Location that prefers one bait | Built (Reindeer Stables halves attraction without Hot Cocoa) | `preferredBait`, `otherBaitPenalty` |
| Crafting a bait from drops | Built, one recipe (Fruitcake from Candied Peel and Cookie Tin) | `content/recipes.json` |
| A chain of bait tiers where each tier's elves drop the next tier's ingredients and only the top tier draws the boss | Not built | |
| Any per-player, per-location progress (meters, orders, countdowns) | Not built: the save has no place for it | `src/engine/player.ts` |
| A location panel on the Hunt screen showing that progress | Not built | |

So the bait ladder is mostly content (new materials, baits, recipes and `baitWeights`); the order board and sleigh run need a small objective system in the engine.

**Shared engine design (built).** Each location in `content/locations.json` gets an optional `objective` block with a `type` (`bait_ladder`, `order_board`, `sleigh_run`, and later `tangle_meter`) and its numbers. The save gets `objectives: { [locationId]: state }`, created lazily on the first hunt or action there, so old saves load unchanged. The hunt runs two hooks: `objectiveWeights()` adjusts elf weights before the elf is picked (a forced next elf, and elves that only come at certain moments), and `afterHunt()` updates the state after a quiet hunt, catch or escape and pays rewards. Objective changes go into the hunt's journal entry (for example "Readiness 58 → 62"), and the Hunt screen shows a small panel for the current location under the banner. Gear swaps stay free, as now. The simulator gets a strategy per objective so balance can be checked.

### Cookie Pantry: a simple start (no local objective)

The first location teaches the basic loop and nothing else: catch elves, earn gold, buy a better trap, base and bait in the Elf Emporium, rank up and unlock the Wrapping Room. It has common, uncommon and rare elves and no mini boss or boss.

| Elf | Tier | Power | Weight (Stale Cookie) | Weight (Sugar Cookie) | Drops |
| --- | --- | --- | --- | --- | --- |
| `crumb_elf` | Common | 130 | 40 | 40 | |
| `sprinkle_snatcher` | Common | 230 | 30 | 30 | Candied Peel 10% (as now) |
| `sootcap` | Uncommon (was common) | 330 | 15 | 22 | |
| `jarbelly` | Uncommon (was mini boss) | 590 (was 300 before the Pantry rework) | 10 | 10 | Cookie Tin 30% (was 100%); gold 40 and points 70; always pillages a bait on escape |
| `gingerbread_rascal` | Rare | 520 | 5 | 8 | Sugar Glass 50% (as now), Brass Spring 15% (new) |

- **New tier, uncommon.** The engine, the content schema, the hunt log and the Naughty List gain an `uncommon` tier between common and rare, with its own portrait frame. Fruitcake doubles every tier above common.
- **Baron Crumblewick leaves the Pantry** and is parked for a later location or event; his art and text stay. His Brass Spring now comes from the Gingerbread Rascal, so Constellation Wreath can still be crafted.
- **Sugar Cookie** is the "better bait" step: more uncommon and rare elves for 20 gold instead of 8.
- No panel on the Hunt screen. The hint and first-visit intro still apply.
- Rank 1 took a median 166 hunts in the simulator (target 150, within 25%).

### Wrapping Room: the Bait Ladder (bait tiers)

eddy's loop, starting in the second location: common bait catches common elves, who drop tier 2 ingredients; tier 2 bait draws new elves, who drop tier 3 ingredients; tier 3 bait draws the boss, who drops trap parts and a little general help. It reuses the Wrapping Room's existing drops where it can.

**Panel (UI).** The Hunt screen's ladder panel lets the player tap any tier to browse it, independent of the armed bait. A "Prepare before the faceoff" line under it says Madame Shredwell is weak only to the Carol power type (Clockwork resisted) and hints at the Carol Horn without naming the Carol Loft: the Workshop elves can make one from bent reeds and a torn songsheet, and singing drifts down from somewhere above (an in-world hint, not directions). The selected tier lists its baits with owned counts and an Equip button, plus a Craft button (tiers with a recipe) that opens the Workshop filtered to that one recipe.

| Tier | Bait (how you get it) | Elves it draws (weight) | What they drop toward the next tier |
| --- | --- | --- | --- |
| 1 | Any shop bait (Stale Cookie, Sugar Cookie, later Peppermint Bark) | `ribbon_tangler` 36, `tape_biter` 30, `bow_burglar` 25. `glitterbug`, `spoolwick` and `madame_shredwell` 0 | `ribbon_tangler`: Sugar Twist 25%. `tape_biter`: Sugar Twist 20%. `bow_burglar`: Candied Peel 30% (was 10%). Any common: 2% for 1 Ribbon Candy outright |
| 2 | **Ribbon Candy** (new bait, 82% attraction, not sold). Recipe: 2 Sugar Twist + 1 Candied Peel + 90 gold (was 30) → 3 Ribbon Candy | commons 50 in total, `glitterbug` 30, `spoolwick` 20, `madame_shredwell` 0 | `glitterbug`: Sugar Glass 50% (as now). `spoolwick`: Golden Ribbon 100% (as now) |
| 3 | **Golden Bow Bonbon** (new bait, 86% attraction, not sold). Recipe: 1 Sugar Glass + 1 Golden Ribbon + 200 gold (was 100) → 2 Bonbons | commons 30, `glitterbug` 10, `spoolwick` 10, `madame_shredwell` 50 | `madame_shredwell`: Enchanted Wrapping 100% (trap part for Constellation Wreath, as now) and 25% for 5 Jingle Bell Charms |

- New ids: material `sugar_twist`; baits `ribbon_candy`, `golden_bow_bonbon`; recipes `ribbon_candy_x3`, `golden_bow_bonbon_x2`.
- Fruitcake uses the tier 1 weights here, so it can't skip the ladder (2 x 0 is still 0).
- Candied Peel and Golden Ribbon are also used by Fruitcake and the Yule Log Base, so players choose between bait and gear.
- Simulator: a simulated player catches Spoolwick 1.8 times and Madame Shredwell 0.3 times on average before moving on; most players rank up before reaching the top of the ladder.
- Panel: three bait tiers with what you own of each, and the next recipe's have / need.

### Toy Workshop: the Order Board (parallel orders)

The elves pin three standing toy orders to the board, one for each core trap type (Clockwork, Starlight, Frost). Eddy found the first design (three slots filled in order, each needing a given type) too fiddly, because it wanted a trap swap almost every hunt, so on 27 Nov 2026 it became parallel orders. You can stay on your best trap and still make progress; swapping is now an optional bonus, not a chore.

- **Orders:** each type's order needs 3 catches (`slots` in `content/locations.json`). **Every catch fills the order for the type of the armed trap**, in any order. A Carol trap (the fourth type) is a joker and fills whichever order is furthest along. Escapes and quiet hunts change nothing, and nothing is ever undone.
- **Order done:** a Toy Crate: 400 gold and one of Peppermint Bark x5, Wind-up Key Charm x3 or Sugar Glass x1. That type's order starts again from 0, so a one-trap player just finishes the same order over and over.
- **Triple Crate:** the first time all three types have finished an order since the last Triple Crate, a bonus of 800 gold (`tripleGold`) and every crate reward (Peppermint Bark x5, Wind-up Key Charm x3 and Sugar Glass x1). This is the reason to own and swap to all three types: an optional decision, worth about one extra crate every 9 catches.
- **Cheer:** every catch the board counts adds 1 Cheer pip (`constants.cheer.orderPips`, was 2 per slot when only matching catches counted).
- **Inspection:** every 3rd finished order (of any type), the next attracted hunt is Hammerhand (mini boss; weight 0 otherwise). He drops Toymaker's Gear as now.
- **Rush order:** after an Inspection, the player can take a Rush order instead: 5 catches with any trap (`rushSlots`). The three standing orders pause while it runs. Finishing it makes the next attracted hunt General Grimbolt (boss; weight 0 otherwise), who drops Clockwork Heart as now.
- **Old saves:** a save with the old ordered-slots board keeps its finished order count, Rush offer and forced elf; the three new orders start at 0.
- **Rebalance:** with swapping gone, catch rates here rose from the simulated 46% to about 90%, so the Workshop commons were made much stronger to keep rank 3 near its target: Cog Pincher power 450 to 1,200, Paint Smudger 600 to 1,500 and Stuffing Ripper 750 to 1,850 (it was 380, 510 and 640 after the 27 Nov tuning round, which was meant to offset the order board's slow fill).
- Panel: three type medals with their catch counts (the armed trap's type is marked, finished types are marked done), orders until the next Inspection, and the Rush button.
- Simulator: the bot never swaps for the board, only brings its best trap for an inspecting Hammerhand or General Grimbolt, and buys the cheapest trap of any type it lacks. About 30 orders per player, 4.3 Hammerhand and 2.5 General Grimbolt catches.

### Reindeer Stables: the Sleigh Run (countdown in hunts)

Get the sleigh ready before the countdown runs out, while thieves undo your work. The countdown is a number of hunts, not a clock.

- **Start a run** from the panel (free). The run lasts 40 hunts; every hunt counts, and Hot Cocoa's stronger pull on rarer elves helps here.
- **Readiness** 0 to 100: a common catch adds 5, the rare adds 12, Antler Ripper adds 20 (first pass was 4 and 10; tuned in the simulator). A Bell Thief escape takes 8 (it runs off with the bells); a Harness Snipper escape takes 5.
- Antler Ripper's weight is 0 below 50 Readiness and 6 from 50 up.
- **Launch:** reaching 100 before the countdown ends launches the sleigh: 2,000 gold and 1 Silver Sleighbell, and Cinderhoof ambushes it, so the next attracted hunt is Cinderhoof (weight 0 otherwise). It drops Brimstone Coal as now.
- **Run fails** when the countdown ends below 100: the player gets Readiness x 10 gold and can start another run straight away.
- Outside a run the Stables hunt as now, without the mini boss and boss.
- Panel: Readiness bar, hunts left, and a Start run button when no run is active.
- Simulator: about 13 runs per player, 3.7 of them launched; 2.4 Antler Ripper and 1.4 Cinderhoof catches.

### Spare loop for a later location: the Tangle Meter (push your luck)

Parked on 26 Nov 2026, when the Cookie Pantry became a simple start and the bait ladder moved to the Wrapping Room. It is still written with the Wrapping Room's elves, as a ready design to re-skin for a later location and its own elves and boss.

The room gets messier the longer you hunt, and a messy room pays better but is harder. The player chooses when to tidy up.

- **Tangle** runs 0 to 100 and starts at 0. Each attracted hunt adds 5; an escape adds 5 more; catching a Ribbon Tangler adds 10.
- **Tidying:** catching a Tape Biter cuts 15 (it chews through the knots; it is weak to Starlight). New charm **Sharp Shears** (`sharp_shears_charm`, shop, 35 gold, rank 2) cuts 25 on each attracted hunt it is used. Catching Madame Shredwell resets Tangle to 0.

| Band | Tangle | Elf power | Gold and points | Rare and mini boss weight | Madame Shredwell |
| --- | --- | --- | --- | --- | --- |
| Tidy | 0–39 | x1 | x1 | x1 | weight 0 |
| Messy | 40–79 | x1.15 | x1.25 | x2 | weight 0 |
| Knotted | 80–100 | x1.3 | x1.5 | x2 | weight 6 |

- The choice: stay tidy for safe catches, or let it knot up for richer hunts and a chance at the boss, then cut back down with Starlight or Shears.
- Spoolwick (mini boss) drops Golden Ribbon as now; Madame Shredwell drops Enchanted Wrapping as now.
- Panel: Tangle bar with the band name and what the band does.

### Location screens (UI plan)

eddy (25 Nov 2026): each location's Hunt screen should feel different. Three additions, all in the phone-first layout D2. **Status: built in #18.** An audit against this plan and the canvas in #23 added what was missing: each panel's icon in its title (Ribbon Candy, Toymaker's Gear, Silver Sleighbell), the small sleigh moving along the Readiness bar, and the "Last: Bell Thief escaped −8" line under it.

**1. First-visit intro in the hunt log.** The first time a player arrives in a location, the hunt log gets an "Arrived: <location>" entry with a short intro to the area: what the room is, which elves raid it and what's different here. It shows folded after the first sentence, like Santa's letter. The Cookie Pantry intro is logged right after Santa's letter when a game starts (sign-up and Start over); the others are logged the first time the player travels there. It is a new journal event, `arrival`, logged when a location is first unlocked by travel, so old saves get intros only for new places. Changes from the panel (start a sleigh run, take a Rush order) are logged as an `objective` event; a sleigh run that launches or runs out of time gets its own `objective` event (`launch` or `fail`, with Readiness, launch count, boss and reward) right after the hunt that ended it, and the elf catch row no longer carries that text. The Full history "Events" filter includes it.

**2. Hint button.** A round "?" button next to Travel, opens a bottom sheet "How to clear <location>" with 2 to 5 short steps, the location's intro again (for players who skipped it) and a Close button. The hint never shows exact odds.

**3. Mechanic panel.** From the second location on, a card between the gear stats and the hunt log, styled per location (its own colour and icon), showing the local objective's state. Its "How does this work?" link opens the same sheet as the hint button. It updates after every hunt, and a hunt that changes the objective gets a one-line note in its log entry (for example "Readiness 58 → 62").

Text lives in a new `locations` block in `content/story.json`, keyed by location id: `intro` (up to 400 characters) and `hint` (up to 5 steps of up to 120 characters). `npm run check-content` fails if a location has no intro or hint, or names an unknown location. Texts as first drafted (the built text is in `story.json`):

| Location | Intro (first visit) | Hint steps |
| --- | --- | --- |
| Cookie Pantry | Santa's pantry: jars to the ceiling and crumbs on every shelf. The hexed baker elves raid it all night. Catch them, earn your pay, and kit yourself out before heading deeper into the lair. | 1. Hunt here to earn gold and points. 2. Each elf's description hints at the trap type it is weak to. Sootcap hides in shadow; Jarbelly can't resist a box. 3. Buy a better trap and base in the Elf Emporium as soon as you can afford them. 4. Sugar Cookies draw more uncommon and rare elves. 5. Reach Elf Deputy to unlock the Wrapping Room. |
| Wrapping Room | Miles of ribbon and paper. The hexed wrappers still can't resist anything that shines, so Starlight traps work best here. The commons grab anything, but Glitterbug and Spoolwick only come for proper sweets, and Madame Shredwell only for the finest. Bake your way up. | 1. Most elves here are weak to Starlight and dodge Clockwork. Ribbon Tanglers freeze stiff in Frost. 2. Catch commons with shop bait to collect Sugar Twists and Candied Peel. 3. Make Ribbon Candy in Santa's Workshop. 4. Ribbon Candy draws Glitterbug and Spoolwick. Their drops make Golden Bow Bonbons. 5. Bonbons are the only bait Madame Shredwell will take. |
| Toy Workshop | The hexed toymakers can't keep their hands off a wind-up, so Clockwork traps work best here. The loyal elves pin toy orders to the board, and there is an order for each kind of trap, and every catch fills the one that matches yours. Finish enough orders and the bosses come to inspect. | 1. Most elves here are weak to Clockwork and shrug off Frost. Paint Smudgers fear Starlight; Hammerhand is forge-hot. 2. Check the order board: every catch fills the order for your trap's type, so stay on your best trap. 3. Finish all three types for a Triple Crate, or just stick with one. 4. Every 3rd order brings Hammerhand. Then take a Rush order to bring General Grimbolt. |
| Reindeer Stables | The sleigh must be ready by Christmas Eve, and the hexed stable hands keep pinching the bells and snipping the harness. They crave warmth and bolt from the cold, so Frost traps work best here. Load the sleigh in time and Cinderhoof will try to stop the launch. | 1. Most elves here are weak to Frost and squint away Starlight. Harness Snippers snag in Clockwork. 2. Start a sleigh run: you have 40 hunts, and every hunt counts. 3. Catches build Readiness. Escaped Bell Thieves and Harness Snippers take it away. 4. Hot Cocoa pulls the rarer elves in, so more of your hunts count. 5. Reach 100 to launch the sleigh and face Cinderhoof. |

**Hunt screen with the new parts (all locations):**

```
┌──────────────────────────────────┐
│ [banner art]          [?] [Travel]│  ← "?" opens the hint sheet
│ rank · name · points · gold       │
├──────────────────────────────────┤
│   trap on base     [bait] [charm] │
│   Power 230 · Luck 3 · Attr 78%   │
├──────────────────────────────────┤
│ ┌ MECHANIC PANEL (per location) ┐ │  ← tap = hint sheet
│ └────────────────────────────────┘ │
├──────────────────────────────────┤
│ Hunt log …                        │
│  ★ Arrived: Wrapping Room  (more) │  ← first-visit intro entry
├──────────────────────────────────┤
│           [   HUNT   ]            │
└──────────────────────────────────┘
```

**Mechanic panels, one per location:**

Cookie Pantry: no panel. The gear card is followed straight by the hunt log.

Wrapping Room, ribbon red with a candy icon. Three tier steps; the armed tier is highlighted, and the next recipe shows have / need. A "Make" link goes to that recipe in the Workshop.
```
┌ Bait Ladder ───────────────────────┐
│ ① Shop bait ▸ ② Ribbon Candy ▸ ③ Bonbon
│   owned 84       owned 2     owned 0│
│ Next: Golden Bow Bonbon            │
│ Sugar Glass 1/1 ✓ Golden Ribbon 0/1 ✗
│ Madame Shredwell: Bonbons only [Make]
└────────────────────────────────────┘
```

Toy Workshop, workshop green. Three standing orders as trap-type badges with catch counts (parallel orders, 27 Nov 2026); the armed trap's type is marked.
```
┌ Order Board ───── 3 catches each ──┐
│ [⚙ 2/3 armed] [★ 1/3] [❄ 0/3]      │
│ Every catch fills your trap's type │
│ Hammerhand inspects in 2 orders    │
└────────────────────────────────────┘
```

Reindeer Stables, frosty blue. Before a run: a "Start sleigh run" button. During a run: a Readiness bar and hunts left, with a small sleigh moving along the bar.
```
┌ Sleigh Run ──────── 23 hunts left ─┐
│ Readiness [■■■■■■■■■■■■░░░░] 62/100 │
│ Antler Ripper is about (50+)       │
│ Last: Bell Thief escaped −8        │
└────────────────────────────────────┘
```

The Cookie Pantry, and any future location without a local objective, shows no panel; the hint and intro are still required.

**Visual mockups** of these screens are on the UI canvas (https://claude.ai/artifact/7A6Y6w37aCDXneVGDSDCDs), in the row "Location screens".

### Build order

All five steps were built in #18.

1. Location intros, hint button and the empty panel slot (shared by all locations).
2. Cookie Pantry simple start: the uncommon tier and the new elf table.
3. Objective system in the engine and save, and the Wrapping Room bait ladder (content plus `baitWeights`).
4. Toy Workshop order board.
5. Reindeer Stables sleigh run.

Each step re-runs `npm run simulate` and updates the balance numbers in this file.

## Pillage on escape

**Rule (eddy, 26 Nov 2026):** an elf that escapes may pillage the player, taking gold, points and/or bait. Bosses pillage more than mini bosses, and regular elves only rarely. Built in #18. Code: `rollPillage()` in `src/engine/hunt.ts`; numbers in `content/constants.json` > `pillage`.

**When it happens.** Only after an escape: an elf was attracted, the bait was used, and the catch roll failed. Quiet hunts and catches never pillage. The server rolls a pillage chance for the elf's tier; on a hit it rolls what is taken. Like everything else it counts hunts, not time, so it works the same with the stamina meter on or off.

| Tier | Chance on escape | What it takes |
| --- | --- | --- |
| Common | 3% | One of: 1 of the armed bait, or gold equal to the elf's gold reward |
| Uncommon | 5% | One of: 1 to 2 of the armed bait, or gold equal to 1.5 x the elf's gold reward (added with the uncommon tier) |
| Rare | 8% | One of: 1 to 2 of the armed bait, or gold equal to 2 x the elf's gold reward |
| Mini boss | 35% | Two of: 5% of your gold (at most 10 x its gold reward), 2 to 3 of the armed bait, 1% of your points (at most 2 x its points reward) |
| Boss | 60% | All three: 8% of your gold (at most 15 x its gold reward), 3 to 5 of the armed bait (a boss lure: at most 1, with a 15% chance, `lureChance`), 2% of your points (at most 3 x its points reward) |

Example: Madame Shredwell (gold 300, points 550) escapes from a player with 6,000 gold, 20 Golden Bow Bonbons and 9,000 points. If she pillages: −480 gold (8%, under the 4,500 cap), −4 Bonbons, −180 points (2%, under the 1,650 cap).

**Bait thieves.** The old rule "some elves steal one extra bait when they escape" becomes part of pillage: Jarbelly, Bow Burglar and Bell Thief keep a guaranteed 1-bait pillage on every escape (`pillage: { chance: 1, bait: [1, 1] }` on the elf), shown and logged the same way as any other pillage. That rule replaces their tier's roll.

**Safety rails** (so it stings but never dead-ends a player):
- Gold never drops below 100 from a pillage.
- Points never drop below the current rank's threshold, so a pillage can't take a rank away. Rank 1 players lose no points.
- When a rail stops a loss the elf still counts as having pillaged, and the log says what was safe. A bait thief that comes away empty on the bait-save roll while the player still has bait is logged as "the thief fumbled and came away empty-handed" (`pillage.fumbled`); "no bait left to take" is only for a player with none.
- Every hunt log entry ends with a fixed line, "Bait: <name> x<left> remaining" (`entry.baitLeft`), the armed bait count after the hunt.
- Only the armed bait is taken, never more than is owned. Charms, gear and materials are never taken.
- Mrs. Claus's free Stale Cookies (no bait and under 50 gold) are unchanged and still catch anyone who runs dry.
- With the gold floor at 100, a player can always buy bait again (Stale Cookie is 8 gold).

**Content.** `content/constants.json` > `pillage` has `goldFloor` (100) and one rule per tier: `chance`, `takes` (the kinds it picks from), `kinds` (how many it takes), `goldPct` and `goldCap` (gold = goldPct of the player's gold, at most goldCap x the elf's gold; without goldPct, goldCap x the elf's gold), `bait` ([min, max]), `lureChance` (optional: when the armed bait is a boss lure, the chance it takes 1 lure, never more; replaces the amount and bait-save rolls; ordinary bait is unchanged), `pointsPct` and `pointsCap`. An elf's own `pillage` field replaces its tier rule; `stealsBait` is gone. The player's `stats.pillaged` counts pillages. The simulator reports pillages and the gold and bait they cost per location (see Economy).

**Hunt log.** An escape that pillages gets a red border, a "Pillaged" pill and the losses on one line:
- Common: "Bow Burglar escaped and pillaged you: −1 Sugar Cookie."
- Boss: "Madame Shredwell escaped and pillaged you: −480 gold, −4 Golden Bow Bonbons, −180 points."
- When a safety rail stops a loss, the line says so: "… −0 points (your rank is safe)."
The Full history gets a **Pillaged** filter. The Hunters catch feed adds boss pillages ("Madame Shredwell escaped and pillaged eddy") next to boss catches, without the amounts.

**On screen.**
- The gold and points in the player bar flash red when a pillage lands, the Hunt button shakes once (not with reduced motion) and the phone buzzes if vibration is on.
- Caught elves' files show a "Pillage risk" line: Rarely, Sometimes, Often or Very often with the chance, or "always steals a bait" for the three thieves.
- How to play has a "Pillage" section with its own diagram (`howto/pillage.svg`, queued for a custom picture).

**Fits with the location objectives.** Pillaged bait counts against the bait ladder (losing crafted Ribbon Candy or Bonbons hurts, which makes a stronger trap worth it before trying for Madame Shredwell). In the Sleigh Run, Bell Thief and Harness Snipper escapes still take Readiness as planned, separately from pillage.

## Early game and tips

**Starting gold (eddy, 26 Nov 2026):** a new hunter starts with 200 gold (was 300), so the first shop trap (Jack-in-the-Box, 300 gold) takes a few hunts of saving instead of being bought on hunt 1. Start over resets to 200 as well. `startingGold` in `content/constants.json`.

**Badge rewards:** every badge now also gives free items, so gear arrives before the shop prices allow it. Defaults per frame in `achievementRewards` in `content/constants.json` (a badge can override with its own `reward` in `achievements.json`): Bronze 1 Mistletoe Charm and 5 Sugar Cookie; Silver 1 Jingle Bell Charm and 8 Peppermint Bark; Gold 1 Wind-up Key Charm and 10 Hot Cocoa. The reward is granted by `checkAchievements`, stored on the `achievement` log event as `rewards`, and shown in the hunt log ("🎁 Rewards: ...") and on the banner. Old saves' one-time backfill grants the rewards for badges they already qualify for.

**Banner close button:** the achievement banner has a ✕ that dismisses it at once (the 4 second timer still applies if ignored).

**Beginner tips:** a light one-line tip card above the gear card on the Hunt screen, never a popup, so it never stacks with the New Catch popup or banner. Each tip shows once and is remembered per hunter in the browser (`nl_tips_<user id>`): (1) once the player can afford the cheapest shop trap for their rank and still uses the starter trap, "buy it in the Elf Emporium, then equip it from the Arsenal" with an Open Emporium button; (2) once the player owns a charm and has none equipped, "equip it in the Charm slot" with a button that opens the charm sheet. Dismissing, pressing the button, or doing the thing hides it for good.

**Simulator (200 players):** 200/200 reach rank 5, median 1,652 hunts (1,608 before; 1,604 with 300 starting gold and the rewards, so the lower gold costs about 3% and the rewards roughly cancel out). Hunts in ranks 1 to 4: 170, 355, 606, 480. Ranks 2 and 3 were already over target before this change (338, 598). Badge rewards are in the simulator.

## Achievements and badges

**Rules (eddy, 26 Nov 2026):** players earn achievements, each with its own badge. When one is earned, a popup shows the achievement's name, description and badge. Every achievement is listed on an Achievements screen in the player's profile: earned badges in colour, unearned badges greyed out. **Built in #23** (eddy, 26 Nov 2026: "include the achievements with game logic integrated"). The list lives in `content/achievements.json` and can be edited without code changes.

**Principles.**

- Achievements are for fun and bragging rights. In v1 they give a badge only, no gold or items, so they can't change the balance or the simulator results. A small one-off reward per achievement can be added later as a single field per entry if eddy wants it.
- Every condition counts hunts, catches, gold, ranks or crafted items, never minutes, so it works with no wait timer and the same with the Cocoa (stamina) meter on or off.
- Each badge has a frame by difficulty: **Bronze** (comes with normal play in the first hour or so), **Silver** (takes a full play-through of v1 or a deliberate effort), **Gold** (hard, or past the end of v1). **Secret** achievements show as "?" until earned; their frame is shown once they are.
- The location objectives and pillage on escape were built in #18, so all 55 achievements can be earned as soon as achievements ship. Achievements for any later feature stay hidden until that feature is built, rather than shown greyed.
- Start over wipes achievements with the rest of the save, like everything else.

### Earnable achievements

Ids are proposed. Badge concepts are briefs for the badge art (emblem only; the client draws the frame).

**First steps**

| Id | Name | How to earn | Frame | Badge concept |
| --- | --- | --- | --- | --- |
| `first_catch` | Caught One! | Catch your first elf | Bronze | A jingle-bell net with one small pointed elf hat poking out |
| `first_escape` | Slippery Little Thing | An elf escapes your trap for the first time | Bronze | Tiny pointed-boot footprints running off the edge of the badge through snow |
| `first_purchase` | Elf Emporium Regular | Buy your first item in the Elf Emporium | Bronze | A red-and-white striped shopping bag with an elf hat on top |
| `first_upgrade` | New Trap Smell | Equip a trap other than the starter Starlit Stocking | Bronze | A trap with a gift tag and a little sparkle |
| `first_craft` | Workshop Apprentice | Craft your first item in Santa's Workshop | Bronze | A small mallet resting on a half-wrapped present |
| `first_travel` | Deeper into the Lair | Unlock and travel to a second location | Bronze | A lantern-lit arched door in an ice wall, slightly open |

**Hunting**

| Id | Name | How to earn | Frame | Badge concept |
| --- | --- | --- | --- | --- |
| `hunts_100` | Warming Up | Hunt 100 times | Bronze | A mitten with "100" stitched on it |
| `hunts_500` | Night Shift | Hunt 500 times | Silver | A crescent moon over a frosted workshop window |
| `hunts_1500` | Tireless Hunter | Hunt 1,500 times | Silver | A steaming cocoa mug with a tally of marks on the side |
| `hunts_5000` | Never Sleeps | Hunt 5,000 times | Gold | An alarm clock buried in snow, ringing, with a nightcap hung on it |
| `catches_50` | Pocketful of Elves | Catch 50 elves | Bronze | A coat pocket bulging, three pointed elf hats sticking out |
| `catches_250` | Sackful of Elves | Catch 250 elves | Silver | A drawstring sack wriggling with hexed elves |
| `catches_1000` | Sleighload of Elves | Catch 1,000 elves | Gold | A small sleigh piled high with a tied-down, wriggling sack |
| `streak_10` | On a Roll | Catch 10 elves in a row (an escape breaks the run) | Silver | A snowball rolling downhill, growing, with "10" on it |
| `streak_25` | Unstoppable | Catch 25 elves in a row | Gold | A huge snowball flattening a fence, "25" on it |
| `gold_1000` | Pocket Money | Earn 1,000 gold from catches | Bronze | Three gold coins with holly on them |
| `gold_25000` | Stocking Stuffed | Earn 25,000 gold from catches | Silver | A stocking overflowing with gold coins |
| `gold_250000` | Santa's Treasurer | Earn 250,000 gold from catches | Gold | A brass-bound treasure chest with a candy-cane lock |

**Ranks**

| Id | Name | How to earn | Frame | Badge concept |
| --- | --- | --- | --- | --- |
| `rank_2` | Deputised | Reach Elf Deputy (rank 2) | Bronze | The rank 2 badge art on a red ribbon |
| `rank_3` | On the Trail | Reach Hex Tracker (rank 3) | Bronze | The rank 3 badge art on a green ribbon |
| `rank_4` | Keeper of the Cold | Reach Frost Warden (rank 4) | Silver | The rank 4 badge art on an icy blue ribbon |
| `rank_5` | Marshal of Yule | Reach Yule Marshal (rank 5, end of v1) | Gold | The rank 5 badge art on a gold ribbon with a star |

**Naughty List (collection)**

| Id | Name | How to earn | Frame | Badge concept |
| --- | --- | --- | --- | --- |
| `first_uncommon` | A Bit Unusual | Catch your first uncommon elf | Bronze | A magnifying glass over a single odd-coloured footprint |
| `first_rare` | Rare Find | Catch your first rare elf | Bronze | A glass bauble with a tiny hexed elf trapped inside |
| `all_rares` | Rare Collector | Catch every rare elf in v1 | Silver | A shelf of four baubles, each with a hexed elf inside |
| `list_cookie_pantry` | Pantry Swept Clean | Catch every Cookie Pantry elf at least once | Bronze | A cookie jar with a lid and a tick mark |
| `list_wrapping_room` | All Wrapped Up | Catch every Wrapping Room elf at least once | Silver | A tied ribbon bow with a tick mark in the knot |
| `list_toy_workshop` | Every Last Cog | Catch every Toy Workshop elf at least once | Silver | A brass cog with a tick mark cut out of its centre |
| `list_reindeer_stables` | Stable Hand | Catch every Reindeer Stables elf at least once | Silver | A horseshoe hung over a stable door, with a tick |
| `list_all` | Checked Every Name | Catch every elf in v1 at least once (a full Naughty List) | Gold | A long scroll unrolled, every line ticked, a wax seal at the bottom |

**Bosses**

| Id | Name | How to earn | Frame | Badge concept |
| --- | --- | --- | --- | --- |
| `first_miniboss` | Big Trouble | Catch your first mini boss | Bronze | A cracked cage with one big pointed boot showing |
| `first_boss` | Boss Hunter | Catch your first local boss | Silver | A small crown with horns, lying in a trap |
| `boss_madame_shredwell` | Unwrapped | Catch Madame Shredwell | Silver | A pair of shears snapped in half over torn wrapping paper |
| `boss_general_grimbolt` | At Ease | Catch General Grimbolt | Silver | A nutcracker soldier's shako hat knocked off, with a dent in it |
| `boss_cinderhoof` | Grounded | Catch Cinderhoof | Gold | An ember antler doused in a puff of frost, tied with sleigh-bell harness |
| `bosses_10` | Bigger They Come | Catch 10 mini bosses or bosses in total | Gold | A stack of three tiny horned crowns |

**Power types and gear**

| Id | Name | How to earn | Frame | Badge concept |
| --- | --- | --- | --- | --- |
| `type_clockwork_25` | Tick-Tock Trapper | Catch 25 elves with a Clockwork trap | Bronze | A brass gear with a key in its side |
| `type_starlight_25` | Wish Upon a Trap | Catch 25 elves with a Starlight trap | Bronze | A five-pointed star with a soft glow and a tiny net |
| `type_frost_25` | Cold Snap | Catch 25 elves with a Frost trap | Bronze | A snowflake with an icicle hanging from each point |
| `type_all_owned` | Three of a Kind | Own a trap of every power type at once | Silver | The three power-type symbols in a triangle |
| `weakness_100` | Know Thy Elf | Catch 100 elves with a trap type they are weak to | Silver | An open field guide with a pointing finger on one entry |
| `craft_capstone` | Ring the Bells | Craft the Sleigh-Bell Snapper | Gold | Two crossed sleigh bells with a brass jaw beneath |

**Location objectives** (see [Location objectives](#location-objectives))

| Id | Name | How to earn | Frame | Badge concept |
| --- | --- | --- | --- | --- |
| `ladder_tier_2` | Sweet Tooth | Wrapping Room: craft your first Ribbon Candy | Bronze | A twisted ribbon candy on a stick |
| `ladder_tier_3` | Top of the Ladder | Wrapping Room: attract Madame Shredwell with a Golden Bow Bonbon | Silver | A little ladder with a bonbon on the top rung |
| `order_first` | Order Up | Toy Workshop: finish your first order | Bronze | A paper toy order pinned to a cork board, all boxes ticked |
| `orders_10` | Workshop Favourite | Toy Workshop: finish 10 orders | Silver | A full cork board with ten pinned orders |
| `rush_order` | Rush Job | Toy Workshop: finish a Rush order | Gold | A toy order with a red "RUSH" stamp and speed lines |
| `sleigh_launch` | Liftoff! | Reindeer Stables: launch the sleigh | Silver | A sleigh lifting off a snowy runway with a trail of sparkles |
| `sleigh_express` | Express Delivery | Reindeer Stables: launch the sleigh with 10 or more hunts left on the countdown | Gold | A sleigh with motion streaks and a stopwatch |

**Secret** (shown as "?" until earned; the hint on the screen is only "Secret achievement")

| Id | Name | How to earn | Frame | Badge concept |
| --- | --- | --- | --- | --- |
| `secret_butterfingers` | Butterfingers | 5 escapes in a row | Bronze | A slippery bar of soap with a hexed elf riding on it |
| `secret_silent_night` | Silent Night | 4 hunts in a row with nothing attracted | Bronze | A sleeping trap with a nightcap and "zzz" |
| `secret_robbed` | Robbed Blind | Be pillaged by an escaping elf for the first time (see [Pillage on escape](#pillage-on-escape)) | Bronze | An empty sack turned inside out, one coin falling |
| `secret_boss_starter` | Lucky Stocking | Catch a mini boss or boss with the starter Starlit Stocking | Gold | A worn old stocking with a big boot sticking out of it |
| `secret_top_hunter` | Top of the List | Be first on the Hunters leaderboard by points after a hunt | Silver | A podium with a candy-cane "1" |
| `secret_sleigh_fail` | Grounded Again | Reindeer Stables: let the countdown run out on a sleigh run | Bronze | A sleigh nose-down in a snowdrift |

That is 55 achievements: 24 Bronze, 19 Silver and 12 Gold, including 6 secret and 7 for the location objectives. With today's content, a player who reaches rank 5 (a median 1,503 hunts in the latest simulator run) should hold roughly 30 to 35 of them; the rest are for completionists. The simulator will report how many each strategy earns when this is built.

### Earn banner (eddy, 26 Nov 2026: too many popups at the start)

Early in a game the first catch, the New Catch popup and a handful of easy Bronze badges all land in the first few hunts, so achievements no longer open a popup. Each one shows a **banner** instead: it drops in under the pinned header on whatever screen the player is on, never dims or blocks the screen, and leaves by itself after 4 seconds (a thin bar runs down) or at once with its ✕ button, and lists the free items the badge gave. Hunt, Space and every button keep working while it shows; the first Space press is no longer swallowed. It shows the badge (48 px, in its frame), "ACHIEVEMENT EARNED", the name and the frame, and tapping it opens that badge. Several at once show the first with a "+2 more" pill, then the rest follow one after another. Sound and vibration still play if on. The old full-card popup, described below, now appears only as the one-time **Welcome back** for old saves.

### Earn popup (Welcome back only)

Shown on whatever screen the player is on, as soon as the server says an achievement was earned (after the hunt result, purchase, craft or travel that earned it).

```
┌────────────────────────────────────┐
│       ✦  ACHIEVEMENT EARNED  ✦     │
│                                    │
│           ╭────────────╮           │
│           │   (badge   │  ← 128 px badge in its frame,
│           │    art)    │    pops in with a shine sweep
│           ╰────────────╯           │
│            Caught One!             │  ← name, Lilita One
│      Catch your first elf.         │  ← description
│        Bronze · First steps        │
│                                    │
│   [ View badges ]     [ Nice! ]    │
│              1 of 2  ›             │  ← only when several at once
└────────────────────────────────────┘
```

- A centred card over a dimmed screen, with a short confetti burst in the frame's colour, the achievement sound and a vibration if those settings are on.
- **Nice!** (or tapping outside, Enter, Esc or Space) closes it. **View badges** opens the Achievements screen with that badge's detail open.
- Several achievements at once (for example a first catch that is also a first rare) queue in one card with "1 of 2 ›"; Nice! moves to the next.
- Space bar hunting: the first Space press closes the popup instead of hunting. Banners do not do this.
- Setting: the old **Achievement popups** toggle is now **New catch popups** in Settings (On = popup, Off = small note); achievements have no setting because the banner is already non-blocking.
- Every earned achievement is also a hunt-log event, "🏅 Achievement: Caught One!" with the badge thumbnail, so nothing is lost if the popup is closed fast. Silver, Gold and Secret achievements also go into the Hunters feed ("eddy earned Grounded").

### Achievements screen (player profile)

The More menu's **My stats** becomes **My profile**, with two tabs: **Stats** (today's stats page) and **Achievements**. Tapping your own rank badge or username in the player bar also opens My profile. A **rank hero** sits above the tabs: a large rank badge, the player's name, rank name, points, and a line such as "9,500 more points to Hex Tracker" ("Top rank for now" at max rank) with the rank progress bar. Built in this PR.

```
┌────────────────────────────────────┐
│ ‹ My profile                       │
│   [ Stats ]  [ Achievements ]      │
│  13 of 55 badges  ███░░░░░░░░░ 24% │
│  Bronze 13/24 · Silver 0/19 · Gold 0/12
│ (All)(First steps)(Hunting)(Ranks) │ ← filter chips, scroll sideways
│ (Naughty List)(Bosses)(Gear)(Secret)
│ ┌──────┐ ┌──────┐ ┌──────┐         │
│ │ 🏅   │ │ 🏅   │ │ grey │         │ ← 3 per row
│ │colour│ │colour│ │ 40%  │         │
│ └──────┘ └──────┘ └──────┘         │
│ Caught   Elf Emp. New Trap         │
│ One!     Regular  Smell            │
│                   0 / 1            │ ← progress under unearned
│ ┌──────┐ ┌──────┐ ┌──────┐         │
│ │ grey │ │  ?   │ │ grey │         │
│ └──────┘ └──────┘ └──────┘         │
│ Night    Secret   Sackful          │
│ Shift             of Elves          │
│ 312/500           188/250          │
└────────────────────────────────────┘
```

- **Earned** badges are in full colour in their Bronze, Silver or Gold frame, with the name underneath.
- **Unearned** badges are greyed out (greyscale at 40% opacity) with the name and, where the goal is a count, progress such as "312 / 500".
- **Secret** unearned badges show a "?" badge and the text "Secret achievement"; earned ones look like any other earned badge.
- Badges keep the catalogue order above, grouped under small category headings in the All view. A toggle **Earned first** lifts earned badges to the top.
- **Tap a badge** for a bottom sheet: large badge, name, description, frame and category, the earned date and time (in the viewer's time zone) or a progress bar, and "Earned by 2 of 5 hunters".
- Achievements for a feature that isn't built yet are left out until it ships, so the totals only count what can be earned (today that is all 55).
- Hunter profiles are built (see Hunter profiles under More). Their Achievements tab is still to do: their earned badges in colour, the rest greyed, their secrets still "?".

**Visual mockups** of the Welcome back popup, the banner, the Achievements screen and the badge detail sheet are on the UI canvas (https://claude.ai/artifact/7A6Y6w37aCDXneVGDSDCDs), in the row "Achievements and badges" (popup, quiet toast, Achievements tab, badge detail not earned and earned).

### How it is built (#23)

- **Content:** `content/achievements.json`, one entry per achievement: `id`, `name`, `description`, `category`, `frame` (`bronze`, `silver`, `gold`), `secret`, `badge` (the art brief) and a `when` rule. `npm run check-content` checks ids and names (unique, names at most 30 characters, descriptions at most 100) and that each rule names real elves, items, ranks and locations.
- **Rules** are a small set of types, so new achievements need no code: `stat` (a stat reaches `n`: `hunts`, `caught`, `escapes`, `goldEarned`, `bossesCaught`, `weaknessCatches`, `bought`, `crafted`, `newTrap`, `unlocked`, `pillaged`, `ordersDone`, `rushOrders`, `launches`, `expressLaunches`, `sleighFails`, `ladderBoss`, `starterBoss`, `catches_<type>` and the best `bestCatchStreak`, `bestEscapeStreak`, `bestQuietStreak`), `rank`, `catch` (an elf id or a tier), `collection` (every elf in a location, of a tier, or in the game), `craft` (an item id), `own_all_types` and `leaderboard`. Code: `src/engine/achievements.ts` (`checkAchievements`, `achievementProgress`, `statValue`).
- **Save:** `achievements: { [id]: earnedAtMs }`, `achievementHunts: { [id]: huntNumber }` for badges a hunt earned (the badge sheet says "Earned 4:18 AM on hunt #1") and a `tally` of counters the engine bumps (purchases, crafts, a non-starter trap equipped, catches by trap type, catches against a weakness, streaks, the ladder boss attracted, a boss caught with the starter trap, Rush orders, express launches and failed runs). Hunts, catches, gold, ranks, collections, orders, launches and pillages are read from the save itself, so old saves count them too.
- **Server:** after every hunt and every buy, sell, craft, equip, travel and objective action, the server checks achievements, writes one `achievement` row to the hunt log for whatever was earned, and returns `newAchievements`. The leaderboard rule is checked after hunts: there must be at least one other hunter, and the player must have more points than every one of them.
- **Old saves:** the first `GET /api/me` for a save without achievements awards everything it already qualifies for in one log row marked `backfill`, and the client shows "Welcome back! You've already earned N badges" in the popup.
- **Client:** the earn banner (the full popup only for Welcome back), the hunt-log row, the Hunters feed entry (Silver, Gold and Secret only), and **My profile** with Stats and Achievements tabs and the badge sheet. Code: `src/client/screens/achievements.tsx`, `src/client/lib/medal.tsx`.
- **Badge look (eddy, 26 Nov 2026): a 3D medal**, drawn in CSS: a brushed-metal rim in the frame's metal (a conic gradient in light, mid and dark bronze, silver or gold), a dashed inner ring, a recessed cream face with an inner shadow, the emblem embossed into it (a light and a dark drop shadow), a glossy highlight across the top and a drop shadow under it. Gold medals glow softly, a light sweep runs across the face in the earn popup, and unearned badges are greyscale at 45% opacity. Secret badges are a dark iron medal with an embossed "?". No WebGL, so it stays light on phones. The same medal draws the three **power type icons** (Clockwork: brass rim, gold face, gear; Starlight: blue rim, night-blue face, gold star; Frost: icy rim, pale ice face, snowflake) on the Hunt screen gear card, the trap type chips and the order board, and the **gold coin** (gold rim with a dotted edge, a star over a smile-shaped laurel) in the player bar and Santa's Workshop ingredient rows.
- **Badge emblems:** every badge has its own line emblem, embossed on the medal (#24), following the canvas mockups: a net for Caught One!, footprints for Slippery Little Thing, a shopping bag, a trap, a hammer, a door, a mitten, a moon, a mug, a basket, a sack, coins, a ledger, a shield with one, two or three chevrons for the ranks, gems, a cookie jar, a gift, a horseshoe, a crown, scissors, a wrench, a bell, a trophy, a candy, a ladder, a clipboard, a stopwatch, a sleigh and a podium. Secret badges stay "?" until earned. Painted per-badge art (`art/badges/<id>`) from the badge briefs is still to do, with the Gemini art backlog.
- **Progress text:** the grid shows `312 / 500` (streaks: `Best run 7 / 10`); the badge sheet adds the unit, `312 / 500 hunts`.
- **Simulator:** reports how many achievements players hold at the end, by frame, and with `--badges` the share of players and median hunt for each one.

**Simulator (200 players, to rank 5):** median 42 of 55 badges (p10 39, p90 47): Bronze 24 of 24, Silver 14 of 19, Gold 4 of 12. That is more than the 30 to 35 first guessed. Easy ones worth a look: Butterfingers (5 escapes in a row) and Robbed Blind come for every player in the first 70 hunts, and Rush Job (Gold) for every player at a median hunt 666. Never earned by the simulated players: Never Sleeps, Sleighload of Elves and Santa's Treasurer (past the end of v1, as meant) and Top of the List (needs other players).

## Trap effectiveness tiers

The exact attraction rate and catch chance are hidden from players (eddy, 26 Nov 2026), so gear choices feel like discovery rather than arithmetic. Power and luck stay as numbers.

| Tier | Rate | Bar |
| --- | --- | --- |
| Very weak | under 20% | 1 of 5 segments |
| Weak | 20% to 39% | 2 of 5 |
| Medium | 40% to 59% | 3 of 5 |
| Strong | 60% to 79% | 4 of 5 |
| Very strong | 80% and up | 5 of 5 |

Where it shows: the two bars (Attraction, Catch) under the gear on the Hunt screen, the quick bait and charm sheet preview ("Weak → Medium", or "stays Strong") and the Arsenal before and after compare. Item cards, the shop, Arsenal lists and the item detail screen no longer list attraction percentages for traps, bases, bait and charms (power, luck and the other numbers stay). The thresholds are in `src/client/lib/effectiveness.tsx`; the engine and simulator still use exact rates.

Admin toggle: More > Admin > "Odds display (testing)" > "Show exact attraction and catch rates". It adds the percentage next to each tier name and in the previews, and brings the attraction numbers back on item cards, the shop and item details. Admin accounts only, stored on that device (`exactOdds` in local prefs), off by default. The hunt log escape line follows the same rule (tier name, or the percentage with the toggle on).

## Admin speed-run tools

For eddy's own testing of later zones. A "Speed run (testing)" card on the Admin page (More > Admin), shown only to the admin account.

| Tool | What it does |
| --- | --- |
| Always attract and catch | Every hunt finds an elf, catches it (unless it is immune to the trap type) and drops all its loot. No pillage. |
| Gold and points x1 / 10 / 50 / 200 | Multiplies the gold and points of each catch (any whole number 1 to 1000 via the API). |
| +1,000 / 10,000 / 100,000 gold | Adds gold. |
| Jump to rank | Raises points to that rank's threshold; never lowers them. |
| Unlock every location | Skips rank, gold and boss key requirements, and grants every boss key. |
| Unlock all elf portraits | Sets 1 catch for every elf that has none, so every Naughty List portrait and description unlocks. Only the `catches` map changes (no hunts, points, gold or loot). Collection badges it earns are awarded silently (no banner or log row), and the caught bosses grant their boss keys. Start over resets it. |
| Stock up | Tops every bait and charm up to 200 and every material up to 50. |

Rules: all tools change only the calling admin's own save (`POST /api/admin/speedrun`, behind the admin check, so non-admins get 403). The boost setting is stored on that save as `speedRun` and `/api/hunt` only honours it when the logged-in user is an admin. The simulator and normal balance numbers are unaffected. Start over also clears it.

## Flavour text

Every trap, base, bait, charm, material and elf has text for its detail screen, in `content/flavour.json`, keyed by id. At load the text is copied onto each entry as a `flavour` field, so `GET /api/content` already returns it. The slots and limits come from the phone-first UI layout (option D):

| Field | Who has it | Limit | Shown |
| --- | --- | --- | --- |
| `tagline` | Items and elves | 60 characters | Under the name on cards and detail screens |
| `description` | Items and elves | 160 characters, 1 to 2 sentences | Detail screens and Elf Emporium (shop) cards; says what the thing does |
| `backstory` | Items and elves | 400 characters, 3 to 4 sentences | Detail screens; for elves, only after the first catch |
| `rumour` | Elves only | 100 characters | Before the first catch, in place of the portrait text |

Elf descriptions and rumours hint at each elf's weaknesses and resistances, so players can work out the right trap type from the text. Loading fails if any item or elf has no text, if text names an unknown id, or if a field is over its limit. The text is a first pass; edit `flavour.json` freely, no numbers live there.

## Cheer Meter and boons (eddy, 26 Nov 2026, built on integration)

**Built (27 Nov 2026, on the `integration` playground, draft numbers, untuned).** Code: `src/engine/cheer.ts` (meter, draw, pity, Overcharge, pick, reroll), `src/engine/mods.ts` (what active boons and buffs change in a hunt), `content/boons.json` (14 boons) and `constants.cheer` (all meter numbers and the draw table); UI in `src/client/screens/cheer.tsx` (the `HuntDock`, see the 29 Nov changelog row); server route `POST /api/cheer` (`draw`, `hold`, `reroll`, `pick`). `constants.cheer.enabled: false` switches the whole system off for baselines. Where the build reads the design below slightly differently: a full meter that is not held, or an open draw, neither fills nor drains (so waiting to pick costs nothing); the held state is a flag, and only a held meter takes the -5 escape (a held 10 still pays 5); the carry-over is stored as `carry` and becomes the next meter's starting pips (capped at 9). Cheer charms are three new charms (Cheer Bauble rank 2, Tinsel Cheer Charm rank 3, Gold Star Cheer Charm rank 4) with simple generated art. Admin tool: More > Admin > Speed run > Fill the Cheer Meter. UI: the Cheer card lists everything with a countdown as compact chips ("in play"): boons ("Name · 8 hunts left"), Santa and Mrs. Claus gifts and event buffs (green, hunts and/or uses left, e.g. "Golden Ticket · 5 uses left") and Scrinch penalties (red, e.g. Hexed trap, Frosted floor). **Travel resets the meter (eddy, 27 Nov 2026):** changing location drops pips, a held Overcharge, the carry-over, an open (unpicked) draw and every boon in play, so a meter built in an easy area cannot be cashed in at a harder one. Pity counters are kept. Boons end too, because they are the cashed-in perk. The travel screen says so, and the travel log line reads "the Cheer Meter starts fresh" (with the number of boons that ended) when something was lost. Code: `resetCheerOnTravel` in `src/engine/cheer.ts`, called from `travel`. Simulator, 200 players: median 1,234 hunts to rank 5 and all 28 elves by a median of 1,243 hunts (mean 1,253, p90 1,374), 3.3 Cheer draws per 100 hunts, unchanged from before the reset. **Farm versus push (eddy, 28 Nov 2026):** boons are weaker while farming (bonuses at 50%) and stronger with push bait armed (150%), and a boon picked with push bait has a 25% chance to Surge and last twice as long. Jackpot rares stay the main windfall in stale farming. Constants `farmScale`, `pushScale`, `surgeChance`, `surgeMult`. Not built: the Cheer book screen, badges for boons, and simulator policies (a separate thread).

A streak meter that rewards catching in a row. When it fills, the player picks 1 of 3 random boons, roguelike style, from a pool of 14 with three rarity tiers. Not built yet. It is separate from the random events plan (#43) (those are rare surprise encounters; this is a meter the player fills) and works with Allure (#44) because every boon is applied after Allure's odds are worked out.

### The meter

- Shown as a 10-pip bar on the Hunt screen under the gear card.
- **Fills:** +1 pip per catch, **+2 for a rare, mini boss or boss**. Uncommons and commons give +1.
- **Escape:** -3 pips (never below 0). One bad roll hurts but never wipes the streak. (eddy tried -2 on 27 Nov 2026: the meter filled too fast, so it stays at -3; the Toy Workshop fills through its order board instead.) One bad roll hurts but never wipes the streak.
- **Full at 10:** the bar glows and a "Cash in" button appears. Pips above 10 from the same catch carry over into the next meter.
- **Cash in:** a sheet shows 3 boon cards drawn from the pool. The player picks one, the boon starts, and the meter drops to 0. Closing the sheet keeps the meter full and the draw saved (the meter stops filling until a boon is picked, so there is no reason to delay except Overcharge, below).
- Boons count in **hunts** (every hunt, caught or escaped). A boon of the same id picked again refreshes its hunts; different boons stack. A boon never outlasts a Start over.
- The meter and active boons are saved per player (`cheer`: pips, held flag, active boons with hunts left, draws since the last rare, draws since the last legendary).

### The draw

- Weights: **Common 70, Rare 25, Legendary 5** (per card, before Overcharge).
- Three different boons per draw; the boon just picked cannot appear in the next draw, so the pool keeps rotating.
- **Pity:** if the last 3 draws showed no rare or legendary, one card of the next draw is forced to be rare or better. If the last 8 draws showed no legendary, one card is forced to be legendary.
- Boons that do nothing right now are never drawn: Boss Duel needs a boss in the current area, is not drawn while in play or cooling down, Mulligan needs at least one escape chance (always true).

### The boon pool (14)

Durations are hunts. Numbers are a first guess and get tuned with the simulator.

| # | Boon | Rarity | Hunts | Effect |
| --- | --- | --- | --- | --- |
| 1 | **Double Haul** | Common | 5 | Gold from catches x2. |
| 2 | **Free Bait** | Common | 6 | The armed bait is not used up. Its Allure still counts. |
| 3 | **Steady Hands** | Common | 5 | +30% power. |
| 4 | **Lucky Stocking** | Common | 5 | +6 luck. |
| 5 | **Sweet Tooth** | Common | 6 | +25% Allure (Allure bonus, so it still caps at 95% like every other source). |
| 6 | **Cosy Mittens** | Common | 8 | No pillage on escape (nothing is stolen). |
| 7 | **Starfall** | Rare | 4 | Rare, mini boss and boss weights x2 after Allure. Pairs with a high-Allure bait. |
| 8 | **Full Sack** | Rare | 4 | Loot drops x2 and every catch drops at least one material. |
| 9 | **Cocoa Rush** | Rare | 3 | +50% power. |
| 10 | **Points Parade** | Rare | 5 | Rank points from catches x2. |
| 11 | **Mulligan** | Rare | 5 | An escape is rolled again once, and the better result counts. |
| 12 | **Santa's Blessing** | Legendary | 3 | A big trap power boost for the boon's duration (draft: trap power x2.5, tuned later) instead of a flat catch-rate bump, so strong gear and the right power type still matter and bosses stay a real fight (eddy, 27 Nov 2026). |
| 13 | **Boss Duel** (was Boss Bell) | Legendary | 1 | The next hunt meets the area's boss, enraged: 2x power (`effect.bossDuel.power`). Temporary power boons (Cheer boons, event buffs, a Snow Globe) do not count on that hunt; gear, hexes and permanent effects (and future player meta progression) do. A win pays the full boss prize and key. Win or lose, the duel resets the area's objective progress to 0 (`resetObjective`: order board, sleigh run; the bait ladder has none). A stake gate (`constants.cheer.duelMinStake` 0.3, `duelStake` in `objectives.ts`): the card is only drawn and only fires while at least 30% of the area's boss chain is at risk, so players cannot cycle Cheer picks in a low-stakes farm phase and take a free shot. Each objective type describes its own chain (order board: catches since the last Inspection over a full cycle, 1 with a Rush order on offer; sleigh run: launches plus the running Readiness over the launches the boss needs; bait ladder: 1 while a crafted ladder bait is armed; a type with no `duelStake` is 0, so a new objective must define one). A 30-hunt cooldown (`effect.bossDuel.cooldown`, `p.tally.bossDuelHunt`) stops it chaining, and the card is not drawn while cooling down or in play. Not offered in the Cookie Pantry or Carol Loft (no boss). |
| 14 | **Cheer Surge** | Legendary | 5 | Meter pips from catches x2 and escapes cost nothing, so the next boon comes fast. |

Each boon needs a name, a one-line flavour text in `content/flavour.json` and an icon (a candy-cane-striped medal, rarity-coloured like the Naughty List cards: grey, blue, gold).

### Overcharge (optional, works alongside everything)

At 10 the player can **Hold the charge** instead of cashing in and keep filling up to **15 pips**.

| Pips | Name | Draw changes |
| --- | --- | --- |
| 10 | Full | Weights 70 / 25 / 5, 3 cards |
| 11-12 | Warm | Weights 55 / 35 / 10, 3 cards |
| 13-14 | Hot | Weights 40 / 42 / 18, 3 cards |
| 15 | Blazing (Overcharge) | Weights 0 / 55 / 45 (only rare and legendary), 2 cards (rare or legendary only), plus one reroll of the whole draw, you pick one, and you may take one **Overcharge perk** once: a second pick (two more cards, keep two), boons that last 50% longer, or two Santa's Blessings back to back (they do not stack, so six hunts of x2.5 power) |

- **Harsher escape while held:** above 10 pips an escape costs **-5** (not -3) and can drop the meter below 10, so the player loses the full state and has to refill. The risk is the price of better odds.
- Pity counters still apply. Cheer Surge pips count toward Overcharge.
- It is a choice each time: cash in early and safe, or push for a better draw.

### Cheer charms (a separate, independent source)

Cheer charms sit in the charm slot, are used one per hunt like other charms, and work with or without a boon in play. They only fill the meter faster, so the player trades a luck, power or Allure charm for streak speed.

| Charm | Rank | Price | Effect |
| --- | --- | --- | --- |
| **Cheer Bauble** | 2 | 40 gold | +1 pip on rare, mini boss and boss catches. |
| **Tinsel Cheer Charm** | 3 | 90 gold | +1 pip on every catch. |
| **Gold Star Cheer Charm** | 4 | 180 gold | +1 pip on every catch, and an escape costs 1 pip less. |

Rails: a Cheer charm adds at most +1 pip to a catch and never refills a meter that is already full. They cannot be crafted into anything else, and Cheer Surge's x2 applies after the charm's +1. Art follows the existing charm style (image slot per charm id, same size).

### Compatibility

- **Allure (#44):** every hunt meets an elf and uses one bait, so no boon is lost to a "quiet hunt". Starfall multiplies the rare weights after Allure's factor. Sweet Tooth adds to the Allure bonus before the 95% cap.
- **Random events (#43):** event boons are separate from Cheer boons and never change the meter. If an event boon and a Cheer boon change the same stat, only the higher one counts. Events do not draw on this pool.
- **Pillage, objectives, boss keys:** Cosy Mittens turns pillage off; objectives such as the Order Board and Sleigh Run still count caught elves as normal; Boss Duel meets the boss, so a win does earn its key, but it is enraged, ignores temporary power boons and wipes the area's progress win or lose.
- **Stamina toggle:** unaffected.

### Open questions

- **Decided (eddy, 27 Nov 2026):** the meter resets on Start over (player reset) only and carries across locations; an escape costs 5 pips while Overcharged, as proposed. Tuning is a separate task.
- **Decided (eddy, 27 Nov 2026):** Santa's Blessing is a great trap power boost, not a guaranteed or flat catch-rate boost.
- Do players want to see the pool and drop weights in a "Cheer book" screen? (Proposed: yes, a simple list under More > Cheer book, with unseen boons shown as "?".)
- Simulator rule for a boon pick: the first draw card by rarity, so it does not skew balance. Real balance needs a play-test.

### Build order (later)

1. `content/boons.json` and `cheer` constants (fill, penalty, draw weights, Overcharge table, pity), validated in `check-content`; three Cheer charms in `items.json`.
2. Engine `src/engine/cheer.ts`: meter updates, draw with pity, boon effects applied in the hunt and odds code; tests for each boon and for Overcharge.
3. Server endpoints for cash in, hold and reroll; `cheer` in the save.
4. UI: meter on the Hunt screen, draw sheet, active boon chips, Cheer book.
5. Simulator: add a boon policy and check the median hunts to rank 5.

## Economy

Gold comes in only from catches and sales, and goes out on bait, charms, gear, location unlocks and crafting fees.

- **Sources:** 200 starting gold and 100 Stale Cookies; elf gold on each catch; selling materials (5 to 200 gold each; the new Sugar Twist sells for 8) and gear (40% of its price).
- **Sinks:** bait and charms every attracted hunt; gear; one-time unlock fees; crafting fees.

**Santa's Workshop recipes**

| Item | Ingredients | Gold fee | Rank |
| --- | --- | --- | --- |
| Mistletoe Charm x10 | 1 Sugar Glass | 150 | 1 |
| Fruitcake x5 | 3 Candied Peel, 1 Cookie Tin | 100 | 2 |
| Ribbon Candy x3 | 2 Sugar Twist, 1 Candied Peel | 90 | 2 |
| Golden Bow Bonbon x2 | 1 Sugar Glass, 1 Golden Ribbon | 200 | 2 |
| Gilded Cocoa x10 | 1 Brimstone Coal, 10 Hot Cocoa | 2,000 | 4 |
| Carol Horn (trap) | 5 Hymn Reed, 1 Carol Songsheet | 600 | 2 |
| Constellation Wreath (trap) | 3 Enchanted Wrapping, 2 Brass Spring | 6,000 | 3 |
| Yule Log Base | 3 Toymaker's Gear, 1 Golden Ribbon, 2 Sugar Glass | 4,000 | 3 |
| Sleigh-Bell Snapper (trap) | 3 Silver Sleighbell, 1 Clockwork Heart, 1 Nutcracker Jaws (used up) | 15,000 | 4 |
| Tidepool Pail (trap) | 3 Steam Pearl, 2 Silver Sleighbell, 1 Snow Globe Prison (used up) | 20,000 | 4 |

**Balance targets per location**

| Location | Meant-for gear | Bait cost / gold per attracted hunt | Catch rate (commons) |
| --- | --- | --- | --- |
| Cookie Pantry | Jack-in-the-Box + Gingerbread Slab | about 60% | 60 to 70% |
| Wrapping Room | Star Lantern + Candy Cane Platform | about 25% (Glitter Gumdrop 16) | 55 to 65% |
| Toy Workshop | Nutcracker Jaws + Ice Block | about 45% | 55 to 65% |
| Reindeer Stables | Snow Globe Prison or Sleigh-Bell Snapper + Yule Log Base | about 45% | 45 to 55% |

**How we check it:** `npm run simulate` plays virtual hunters through v1 with the real engine and content, reports hunts per rank, catch rates and bait cost per location, and with `--strict` fails if a rank target is missed by more than 25%.

**Latest simulator run (commons and Grimbolt tuned, then small gear buffs, 300 players, seed 42): median 1,448 hunts to rank 5 (1,234 before); all 28 elves caught by 100% of players, mean 2,794 hunts, median 2,386, p10 1,544, p90 4,237 (1,243 median before, so the collection now has a real tail: about 950 extra hunts after rank 5); ranks 128, 270, 428, 616 (targets 150, 250, 400, 600, all ok). Commons caught with the intended gear: Pantry 74%, Wrapping Room 64%, Toy Workshop 57%, Stables 54% (bands above; before 88, 79, 57, 77). Elf power (Pantry x2.2, Wrapping Room x2.0, Stables x2.55) and General Grimbolt (2,800 to 5,900: 59.1% with endgame gear, ceiling 60%) changed; gear buffs so recommended gear is at least 10 points better than beginner gear on every boss (Wind-up Key Charm +20% to +35% power, Yule Log Base 600 to 800, Gingerbread Cottage 550 to 1,550, Cinderhoof 16,800 to 20,500: 26% with best gear); gold and points per elf in those rooms x1.35 (Pantry, Wrapping Room) and x1.45 (Stables) keep rank pace. A first attempt at the band middles without the reward bump gave a median 2,258 hunts to rank 5 and only 18 of 60 test players finishing, which is why the commons sit at the easy end of their bands.**

Previous run (Carol Horn luck 10 to 1, 1,000 players, seed 42: median 1,355 hunts to rank 5 (1,264 before); all 28 elves caught by 100% of players, mean 1,384 hunts, median 1,366, p10 1,236, p90 1,556 (1,300, 1,277, 1,161, 1,439 before); ranks 117, 248, 405, 581 (117, 237, 333, 575 before; rank 3 now 1% over its 400 target); commons catch rate Wrapping Room 77% (88%), Toy Workshop 44% (56%), Stables 78% (80%), Carol Loft 58% (61%); Report 10). Previous run (Cinderhoof power 7,000 to 16,800, 1,000 players, seed 42: median 1,266 hunts to rank 5 (1,226 before); all 28 elves caught by 100% of players, mean 1,301 hunts, median 1,279, p10 1,162, p90 1,461 (1,252, 1,240, 1,123, 1,400 before); ranks 117, 237, 333, 577 (538 before for rank 4); Stables boss catch rate 19% (35%), Cinderhoof 2.9 catches per player (5.0), 94% of players ever catch him (100%); Report 9). Previous run (full-collection benchmark added, 1,000 players, seed 42, PR 66 included: median 1,226 hunts to rank 5; all 28 elves caught by 100% of players, mean 1,252 hunts, median 1,240, p10 1,123, p90 1,400; Report 7). Previous run (Shredwell power 2,900 and x0.6 off-type: median 1,220 hunts to rank 5, ranks 117, 241, 329, 540, Wrapping Room 168 hunts at 86% catch rate, 5% pillage cost there, Shredwell 1.1 catches per player). Previous run (Scrinch events removed: median 1,208 hunts to rank 5, ranks 117, 236, 325, 533, 0.92 boon cards and 0.23 Grand Gifts per 100 hunts; see Report 6). Previous run (parallel Toy Workshop orders, 1,000 players, seed 42, Cheer and events on):** all reached rank 5, median 1,212 hunts (1,359 in the 27 Nov tuning round; the Workshop is a little faster because the simulated player no longer swaps traps for the board). Median hunts in ranks 1 to 4: 118, 237, 324, 532 (targets 150, 250, 400, 600, all ok). Toy Workshop: catch rate 54% (46% before, when the bot swapped to off-best traps for slots), bait 8% of gold, pillage 15% of gold earned there, about 30 orders per player, Hammerhand 4.3 and General Grimbolt 2.5 catches per player, and 3.6 Cheer fills per 100 hunts there (4.2 before; each counted catch now adds 1 pip, not 2). Overall Cheer: 3.4 draws per 100 hunts. It needed a rebalance: with no swapping the Workshop commons were caught about 90% of the time and rank 3 took only about 210 hunts, so their power went to 1,200, 1,500 and 1,850. See `docs/SIMULATION_REPORT.md` Report 5.

Previous run (Allure, 200 players, no retune): all reached rank 5, median 1,289 hunts (1,652 before, because every hunt now meets an elf). Median hunts in ranks 1 to 4: 122, 266, 468, 404 (targets 150, 250, 400, 600); rank 4 is flagged "too fast". Bait cost per gold earned: 65%, 13%, 11%, 3%, 36% in the Pantry, Wrapping Room, Toy Workshop, Stables and Carol Loft. Mini boss and boss catches per player: Spoolwick 3.2, Madame Shredwell 1.3, Hammerhand 2.6, General Grimbolt 1.2, Antler Ripper 3.8, Cinderhoof 2.6, Choirmaster Hollowvoice 1.6. Median 48 of 55 badges. A retune (cheaper pace or higher bait cost) is left for eddy to decide.

Previous run (early-game onboarding, 200 players): all reached rank 5, median 1,652 hunts; details in [Early game and tips](#early-game-and-tips).

Previous run (new optional bases, 200 players): all reached rank 5, median 1,608 hunts (1,458 when the six optional bases are skipped); details in [New bases](#new-bases-power-attraction-and-luck) and [Branching progression](#branching-progression).

Previous run (boss keys, 200 players): all reached rank 5, median 1,447 hunts. Median hunts in ranks 1 to 4: 166, 288, 487, 515 (targets 150, 250, 400, 600). The simulated player now stays in a location until it has caught the boss and got the key, so Madame Shredwell catches per player rose from 0.3 to 1.4 and General Grimbolt from 2.2 to 1.9. Median 47 of 55 badges.

Previous run (hexed elves and home power types, 200 players): all reached rank 5, median 1,403 hunts (1,503 before). Median hunts in ranks 1 to 4: 166, 288, 457, 497 (targets 150, 250, 400, 600, all within 25%, so no power or price retune was needed). Pillages per player by location: 8, 33, 13, 60, costing 5%, 6%, 14% and 10% of the gold earned there. Mini boss and boss catches per player: Spoolwick 1.8, Madame Shredwell 0.3, Hammerhand 3.9, General Grimbolt 2.2, Antler Ripper 2.4, Cinderhoof 1.4. Toy orders 34.8 per player; sleigh runs 13.3, 3.7 launched. Every player buys the Icicle Jar (for the order board) and 94% buy Snow Globe Prison, which nobody bought before; Sleigh-Bell Snapper is crafted by 81% (was 41%). Median 44 of 55 badges. Known gap: Constellation Wreath is still rarely crafted (1%). The simulated player now buys the cheapest trap of any power type it lacks before hunting at the order board.

Before the home types, with the old buying rule, the simulator never bought a Frost trap for the Workshop and finished only 0.5 toy orders per player; that was a gap in the simulated player, not in the game, and the buying rule above fixed it.

## Sleigh toll folded into bait (eddy, 29 Nov 2026, built on integration)

Rule (eddy): hunting never spends gold directly; gold only leaves through bait (and pillage). The only per-hunt gold charge was the Reindeer Stables sleigh run upkeep (300 gold per hunt while a run is on). Everything else that costs gold is one-off (launch fee, failed-run payout, gold-floor pillage on an escape).

- Upkeep is removed (`upkeep` becomes `thiefGold` on the sleigh run objective, 4,000; `budgetGainMult` 0.9 added later).
- **Hot Cocoa 1,200 to 1,500** (the premium Stables bait, +300 per hunt).
- Budget Hay Biscuit still works on a run, so the toll cannot just move into one bait. Instead, while a run is on and the armed bait is not a `push` bait, the sleigh thief takes `thiefGold` on **every escape** (never below the 100-gold floor; counted in `entry.pillage.gold` and `entry.thief`; Cosy Mittens, hunt shields and Snow Globe still stop it). About 35% of run hunts escape, so a run on Hay Biscuit costs about the old 300 per hunt in expectation.
- UI: the Stables objective card and run panel say that budget bait draws the thief and premium bait is safe; the hunt log says the sleigh thief pillaged the sleigh for an extra 4,000 gold looking for Hot Cocoa (Hot Cocoa in bold red).
- Balance 1d models the thief (net per hunt on a run, recommended gear: -284, was -288; beginner -437, was -386). The simulator bot runs on push bait, so it never meets the thief. Sim 200 players: median 1,692 hunts to rank 5, 1,783 to catch every elf. No balance flag changed.

## Area baits and the sleigh run cost (eddy, 28 Nov 2026, built on integration)

### Why

Every hunt uses one bait, but the bait was almost free: a Stale Cookie (8 gold) was 2% of a Reindeer Stables hunt's gold, so gold was a non-issue past rank 2 and nothing made a player spend on the area they were in. The "bait cost / gold per hunt" targets in [Economy](#economy) (about 60%, 50%, 45%, 45%) were never reached once Allure made every hunt meet an elf.

### The rules (eddy's decisions, 28 Nov)

1. **Each area has its own baits** (`baits` on the location). Any other bait is still used up, but **the catch always fails** (Allure is irrelevant; the hunt log says why, and the Hunt screen shows a "Wrong bait" warning with a Change bait button). Admin "exact odds" speed-run still wins.
2. **The sleigh run costs gold.** While a run is on, every hunt costs **100 gold upkeep** (taken from what you have, never below 0) on top of bait. Catches pay full gold again (`catchGoldMult` 1, was 0.25; eddy, 29 Nov). Launch (2,000 gold and a Silver Sleighbell) and the 10-gold-per-Readiness payout for a timed-out run are unchanged. The run is the only road to Cinderhoof (two launches), so fighting Cinderhoof costs gold; hunting with the run off still earns.
3. **A player can abandon a run at any time** (`abandon_run` action, "Abandon run and restart" button with a second tap to confirm): the run ends, Readiness goes to 0, no payout, launches already made stay, and a new run can be started at once.
4. **Stranded players** (no bait and under 50 gold) get 10 of the cheapest shop bait that works in their area, not always Stale Cookies.

### Baits

| Area | Baits that work (farm / push) | Shop price | New or changed |
| --- | --- | --- | --- |
| Cookie Pantry | Pantry Crumbs (free fallback), Stale Cookie (farm), Sugar Cookie (push), Fruitcake (push, crafted) | 8, 20 | Pantry Crumbs new, see [Farm and push](#farm-and-push-the-gold-loop-eddy-28-nov-2026-built-on-integration) |
| Wrapping Room | **Glitter Gumdrop** (farm, ladder tier 1), Ribbon Candy and Golden Bow Bonbon (push, crafted) | 24 | Glitter Gumdrop new: attraction 0.80, rank 2 |
| Carol Loft (side) | **Honey Lozenge** (farm), **Spiced Honey Drop** (push) | 24, 75 | Lozenge new: attraction 0.78, rank 2; Drop new |
| Toy Workshop | **Gingersnap** (farm), Peppermint Bark (push) | 150, 450 | Gingersnap new; Bark 50 to 450, 0.86 attraction with rares x1.5 |
| Reindeer Stables | **Hay Biscuit** (farm), Hot Cocoa (push), **Gilded Cocoa** (push, crafted) | 450, 1,200 | Hay Biscuit and Gilded Cocoa new; Cocoa 90 to 1,200, 0.92 attraction with rares x1.5; the old half-attraction penalty for other baits is gone (replaced by the always-fail rule) |

**Warnings before the hunt:** a red "Wrong bait" card on the Hunt screen (with a Change bait button), baits that will not work in the current area are marked "Won't work" in the bait sheet and equipping one needs "Use ... anyway", the Travel map lists each area's baits, and arriving in an area with the wrong bait armed shows a toast naming the bait to buy. The Bait Ladder's tier 1 is now Glitter Gumdrop only. The bait art for the new area baits is now custom ChatGPT art too (see Custom art progress). Flavour text for both baits is in `content/flavour.json`.

### The benchmark and the numbers

Section 1c of [Balance notes](BALANCE.md) gives **net gold per hunt** (expected gold minus the bait used) per area with Beginner, Recommended and Endgame gear, plus a **farm index**: endgame net gold in this area divided by recommended net gold in the Reindeer Stables. Section 1d solves the Stables with the sleigh run off and on (exact, over every Readiness and hunts-left state). Before and after:

| Area | Net gold / hunt before (beginner / recommended / endgame) | After | Farm index before to after |
| --- | --- | --- | --- |
| Cookie Pantry | 9 / 9 / 20 | 9 / 9 / 20 | 6% to 7% |
| Wrapping Room | 37 / 55 / 62 | 29 / 47 / 54 | 19% to 18% |
| Carol Loft | 24 / 25 / 37 | 25 / 26 / 37 | 11% to 12% |
| Toy Workshop | 96 / 120 / 145 | 65 / 89 / 114 | 43% to 38% |
| Reindeer Stables, run off | 289 / 335 / 335 | 261 / 304 / 304 | 100% |
| Reindeer Stables, run on | about 308 / 368 / 368 | **-47 / -23 / -23** | |

A run on recommended gear costs about 850 gold (36.7 hunts at -23); on beginner gear about 1,800 (38.8 hunts at -47), about 3 and 7 hunts of ride-off income. Only 18% (beginner) to 43% (recommended) of runs launch, so two launches need roughly 5 to 11 runs. Bait is now 18 to 33% of a hunt's gold in the Pantry-to-Stables range at recommended gear, within the 25 to 35% rule, except the Pantry (47%, left as the starter area).

### Simulator results (200 players, seed 42, bot starts a run only with its whole cost in hand and a Frost trap that can win it, and abandons a run it can no longer pay for)

| Metric | Before | After |
| --- | --- | --- |
| Hunts to rank 5 | median 1,460 | **median 1,697** |
| Hunts to catch every elf | median 2,433 (p10 1,562, p90 4,251) | **median 2,781 (p10 1,798, p90 5,308)** |
| Ranks 1 to 4 (median hunts) | | 127, 291, 444, 810 (targets 150, 250, 400, 600) |
| Sleigh runs per player / launched | | 6.9 / 0.9 |

Rank 4 is now flagged too slow (810 vs 600): the Snow Globe Prison costs 25,000 and the Stables bait and run upkeep slow the saving. The full collection takes about 350 more hunts because Antler Ripper needs runs. Not retuned: levers if eddy wants it faster are Hot Cocoa 45 to 30, upkeep 100 to 70, or launch gold 2,000 to 3,000.

### Build notes

`Location.baits`, `baitWorksHere()` (odds.ts, used by `hunt` and `huntOdds`), `entry.wrongBait`, `entry.upkeep`, sleigh `catchGoldMult` and `upkeep`, `abandon_run` in `/api/objective`, hunt-log lines for all three. The balance check and simulator only use baits that work in the area. Not built: a farm-index flag in `thresholds.json` (suggested: warn if endgame net gold at a lower area exceeds 60% of the top area's recommended net).

## Farm and push: the gold loop (eddy, 28 Nov 2026, built on integration)

### The loop

With no hunt cooldown, **bait and gold are the limited resources**. eddy's loop: **farm** a stage with cheap bait to earn gold, then spend it on a **sink**, a stage or a segment of one where the player pushes a boss or progress with pricey bait, then repeat. Built on top of [Area baits](#area-baits-and-the-sleigh-run-cost-eddy-28-nov-2026-built-on-integration) (PR 86).

### What was built (eight tips, all approved)

| Tip | Built as |
| --- | --- |
| Alternate farm and sink | Every area has `role` in `content/locations.json`: Cookie Pantry **farm**, Wrapping Room **sink**, Toy Workshop **farm**, Reindeer Stables **sink**, Carol Loft **farm** (side). Each area also has both halves of the loop: a farm segment (cheap bait) and a push segment (pricey bait) |
| Bait choice | Baits have `role`: `farm`, `push` or `floor`. Cheap farm bait earns gold; push bait has higher attraction and a `rareMultiplier`, so rare, mini boss and boss elves show up more. New: Gingersnap (Workshop), Hay Biscuit (Stables), Spiced Honey Drop (Loft). Peppermint Bark and Hot Cocoa are the push baits (0.86 and 0.92 attraction, rares x1.5). Wrapping Room push baits are the crafted ladder baits (Ribbon Candy recipe 90 gold, Bonbon 200) |
| Costs scale with rank | **Replaced the rank gold falloff** (eddy did not like it). Each area pays far more per catch than the one before (Wrapping Room x1.7, Toy Workshop x2.9 and Stables x3.8 of their old gold) and its bait, gear and sleigh run cost far more than the previous area earns, so an old farm cannot fund the new one. See [Costs scale with rank](#costs-scale-with-rank) |
| Sinks give what gold cannot buy | Sink segments return boss keys, crafting loot (Enchanted Wrapping, Silver Sleighbell, Brimstone Coal) and portraits. Nothing in the shop sells those |
| Show the numbers | An admin-only "Gold this session" card on the Hunt screen (with an admin-only stage card; players never see the words farm or push: bait sheet says Budget bait / Premium bait) (earned, spent on bait, upkeep and pillage, net, net per hunt, Reset button) and a net line on every hunt log row. The engine adds `baitCost` and `floorBait` to each journal entry | Both cards have a toggle on More > Admin > "Hunt screen dev cards" (on by default, stored per device).
| Safety floor | **Pantry Crumbs**: free, 0.55 attraction, works only in the Cookie Pantry. If the armed bait runs out there, the next hunt arms and uses one automatically. Elsewhere the stranded-player rescue still gives the cheapest bait that works there |
| Endgame craft sink | **Gilded Cocoa** (Stables push bait, 0.95 attraction, rares x2.5): 1 Brimstone Coal + 4 Hot Cocoa + 2,000 gold makes 10, about 680 gold a bait |
| Benchmark | `npm run balance` section 1e: gross and net gold per hunt with the farm and push bait, bait cost against the previous area's earnings, intended trap cost in hunts of the previous area, the arrival check and the jackpot table. Thresholds in `balance/thresholds.json` > `economy` |

### Costs scale with rank

eddy's loop (28 Nov): arriving in a new area with the previous area's weak trap, the player has a low catch rate but earns **significantly more gold per catch**, which still beats farming the old area. They save for that area's trap, then hunt and push there properly.

| Area | Gross gold / hunt (recommended gear, farm bait) | Farm bait (price) | Bait cost vs previous area's earnings | Arrival net / hunt with the previous area's gear | Arrival vs previous farm net |
| --- | --- | --- | --- | --- | --- |
| Cookie Pantry | 18 | Stale Cookie (8) | - | - | - |
| Wrapping Room | 107 | Glitter Gumdrop (24) | 1.3x | 16 | 1.6x |
| Toy Workshop | 351 | Gingersnap (150) | 1.4x | 143 | 1.7x |
| Reindeer Stables | 1,369 | Hay Biscuit (450) | 1.3x | 437 | 2.2x |
| Carol Loft (side) | 82 | Honey Lozenge (24) | 1.3x | 23 | 2.3x |

Push baits: Sugar Cookie 20, Spiced Honey Drop 75, Bonbon 100 (crafted), Peppermint Bark 450, Hot Cocoa 2,000, Gilded Cocoa about 680. The sleigh run no longer charges upkeep per hunt (see the Sleigh toll folded into bait section; it was 300), launches pay 8,000 gold, a failed run pays 30 gold per Readiness, and Toy Crates pay 1,000 gold (Triple Crate 2,000). Rules the balance check enforces (all in `balance/thresholds.json` > `economy`): the cheapest farm bait costs at least 1.2x the previous area's gross gold per hunt, the arrival net is at least 1.5x the previous area's farm net, the intended trap costs at least 40 hunts of the previous area's income, pushing nets less than farming, and push bait costs a real amount.

### Jackpot elves

Five existing rares are reworked into **jackpots** (`jackpot: true` on the elf, a "Jackpot!" pill in the hunt log). They are met seldom (low weight, more with push bait) and pay far more gold than the area's usual catch, enough to feel like a leap forward or to buy part of the next area's gear. No new elves were added.

| Area | Jackpot elf | Gold per catch (before) | Weight |
| --- | --- | --- | --- |
| Cookie Pantry | Gingerbread Rascal | 150 (81) | 5 |
| Wrapping Room | Glitterbug | 500 (about 250), only with Ribbon Candy or Bonbon | 0 (bait only) |
| Toy Workshop | Wind-up Elf | 1,500 (about 510) | 4 (was 5) |
| Reindeer Stables | Carrot Crook | 5,200 (about 2,740) | 4 (was 5) |
| Carol Loft (side) | Silver Piper | 380 (about 190) | 5 |

The balance check caps a jackpot elf at 25% of the area's income, so it stays a windfall.

### Numbers

Simulator (200 players, seed 1, Cheer and events on), before to after: hunts to rank 5 **1,697 to 1,496**; hunts to catch every elf **2,781 to 3,209** (p10 1,831, p90 7,560); ranks 1 to 4 (median hunts) 126, 287, 413, **664** (rank 4 was 810, target 600). Jackpot elves: 33 caught per player worth 48,059 gold, 11% of gold from catches. `npm run balance` shows no open economy flag (9 older gear flags unchanged). Details: [Report 12](BALANCE.md#simulation-history).

**Known gaps:** 4 of 200 simulated players never reach rank 5 and 10 never catch every elf (6 of them never reach the Toy Workshop elves in 20,000 hunts); the old greedy bot was gold-starved and never bought push bait. The simulator now plays farm then push (`--bot loop`, Report 13): 200 of 200 reach rank 5 (median 1,679), 186 of 200 catch every elf (median 2,311), and 12 and 7 never catch Antler Ripper and Cinderhoof because sleigh runs launch rarely. Real players can farm the Loft or the Pantry for a safe floor. Gear upgrades as a sink were not built.

## Art

Every picture has a fixed name, `src/client/public/art/<slot>/<id>.<ext>`, where the id is the game-data id (`traps/jack_in_the_box.webp`, `imps/crumb_elf.webp`, `locations/cookie_pantry.webp`). `art/manifest.json` lists each one with its size, a description and a prompt for regenerating it with an image tool. Full rules, sizes and how to swap in a PNG: [docs/ART.md](#art-reference).

**Art prompt rule (eddy, 7 Dec 2026):** all elf, boss and creature prompts are full body (head to toe), not head-and-shoulders. Older portraits stay until redone. The master prompt (project files `art-prompts/all-artwork-prompt.txt`) now carries this rule and the Hearthfire Kitchens prompts (Cast-Iron Ember Pan, Hearthfire Range, 5 elves, 5 chefs, Head Chef Sootsimmer).

| Slot | Count | Size (px) | Notes |
| --- | --- | --- | --- |
| `brand` | 2 | icon 1024², key art 1170×1290 | Game icon, login key art |
| `traps`, `bases` | 9, 11 | 600×450, transparent | Same canvas; the trap stands on the base's top line (y = 340), so the two layer; in the UI the base is drawn 30% of the frame lower than the trap (`.trap-stack` in styles.css) so it sits under it |
| `baits`, `charms`, `materials` | 7, 3, 13 | 512², transparent | Thumbnails |
| `dishes` | 15 | 512², transparent | One picture per Hearthfire Kitchens recipe (`dishes/<dish id>`). A dish's bait portions (`dish_<id>`, `dish_<id>_off`) wear the same picture, and the kitchen's recipe, cook and pot lists show it as a small thumbnail |
| `trap_types` | 4 | 256², transparent | Clockwork, Starlight, Frost, Carol badges |
| `trap_types` (Hearthfire) | 1 | 256², transparent | `hearthfire` badge, also the kitchen panel icon |
| `locations` | 5 | 1170×470 | Hunt banners; centre floor left clear for the trap |
| `map` | 1 | 1600×900 | Travel map; manifest has pin positions per location |
| `imps` | 28 + `_locked` | 512² | Hexed-elf portrait cards (the slot keeps its old name); frame shows tier (common, uncommon, rare, mini boss, boss); `_locked` is the "?" card. Custom pictures since this PR; the old imp PNGs are kept in `art-archive/imps/` |
| `ranks` | 5 | 256², transparent | `rank_1` … `rank_5` |
| `icons` | 19 | 24², `currentColor` | Bottom nav, More menu, stat labels |
| `howto` | 8 | 640×360 | One diagram per How-to-play section |

**Custom art (this PR).** All 97 pictures outside the icons are custom AI-generated art, saved as lossy WebP (the whole art folder went from 9.4 MB to about 5.7 MB). Originals were 1254–1983 px; they were resized to the slot sizes above. Traps, bases, baits, charms and materials were cut to transparent PNG-style alpha, trimmed and re-centred (traps and bases bottom-anchored on the same line so they still layer); trap type and rank badges had a flat grey background removed. The old generated SVGs for these slots were deleted; the 19 icons stay SVG. The browser tab and home-screen icon now use `brand/icon.webp`.

`npm run art` regenerates the SVGs and the manifest. It never overwrites a custom file (a PNG/WebP/JPG with the same name, or an SVG without the generator's marker comment). `npm test` fails if any item, elf, location or rank has no picture. The client loads `/art/manifest.json` at start and looks every picture up by slot and id, so a PNG that replaces an SVG shows up after `npm run art` and a rebuild, with no code change.

## User interface

Phone first (layout D2, chosen by eddy on 25 Nov 2026; mockups: https://claude.ai/artifact/7A6Y6w37aCDXneVGDSDCDs). On a computer the same layout is centred in a phone-width column. Fonts are Lilita One (titles) and Nunito (text), bundled with the page.

**Frame.** Every main screen starts with one **frozen top header** (eddy, 26 Nov 2026) that stays pinned while the page scrolls under it: the game icon on the left; beside it, "The Naughty List" on the first line with the gold ("3,412 Gold" and the medal-style gold coin) on the right; the rank badge, username, rank and points on the second line; and the rank progress bar along the bottom edge. Everything below it scrolls; on the Hunt screen the location banner is the first thing under the header. A bottom menu with icon and text: **Hunt**, **Naughty List**, **Emporium**, **Workshop**, **More**. Pages have their own address (`#/emporium/bait`), so the phone's back button works.

| Screen | What it shows |
| --- | --- |
| Hunt | Location banner under the frozen header, with the location name, the "?" hint button and Travel, and a small **Best traps** overlay in the top right corner: the power type medal (or two, in the Cookie Pantry: Clockwork and Starlight) the location's elves are weak to, from `homeTypes` in `locations.json`. Trap art drawn standing on its base, on the left of the gear card with no names on the art (tap for the Arsenal); on the right, spread evenly down the art's height, power and luck as numbers, then **Attraction** and **Catch** as five-tier power bars (see [Trap effectiveness tiers](#trap-effectiveness-tiers)). Under both, four boxes in a 2x2 grid, Trap and Bait on the top row and Base and Charm below: **Trap** (icon is the trap's power type, Clockwork, Starlight or Frost, with the type and trap name), **Bait** (thumbnail, name and amount), **Base** (base thumbnail and name) and **Charm** (thumbnail, name and amount). Trap and Base open the Arsenal; Bait and Charm open the quick sheet. The hunt log, then a sticky Hunt button. Space bar hunts on a computer |
| Hunt log | Starts with Santa's intro letter. Then the last 50 hunts plus the events between them: buy, sell, craft, gear change (equip or swap), travel and unlock, and rank-ups. Hunts show their number and time, events their time, in the viewer's own time zone. Uncaught elves show the "?" card; a first catch is marked "Portrait unlocked". Tapping an elf opens its file |
| Full history | Every saved row, newest first, grouped by day, with filters All, Catches, Escapes, Events, Bosses, and Load older |
| Quick bait and charm sheet | Owned bait or charms as picture cards, a preview of catch chance and attraction before and after, Use. Crafted bait asks once more if the setting is on |
| Arsenal | Full screen with Trap, Base, Bait, Charm tabs. Tap an item to preview the setup and power, luck, attraction and catch before → after, then Equip. Unowned shop items are listed with their price |
| Item details | Picture, stats, how you get it, tagline, description and backstory from `flavour.json`, Compare and Equip |
| Naughty List | Portrait grid per location with caught counts. **Opens on the tab of the player's current location, and an All tab (first, with caught/total) lists every elf from every location rarest first: boss, mini boss, rare, uncommon, common, keeping location order within a tier (eddy, 27 Nov 2026).** **Cards are styled by rarity (eddy, 26 Nov 2026), same tier colours as the New Catch popup:** common green, uncommon teal, rare purple, mini boss orange, boss gold. Each tier has its own card background, portrait border and rarity label (uppercase, coloured; rare ✦, mini boss ◆, boss ★ with gold text). Effects escalate: common a plain border, uncommon a soft glow, rare a stronger glow and a slow shine, mini boss a double border, orange glow and shine, boss a gold gradient border, strong glow, gradient background and shine (shine off with reduced motion). Locked cards stay grey with a dashed portrait border and a muted label, so nothing is spoiled. Uncaught elves show "?" and "seen N times, never caught". Every card, locked ones too, shows a **Weak to** row with the medal of each power type the elf is weak to (x1.5), or "none" |
| Elf file | Caught: portrait, power, gold, points, catches, weaknesses, drops, first-catch time, tagline, description, backstory. Not caught: the name and weaknesses always show; the portrait is the "?" card, power, gold and points are "???", and the description and backstory stay behind "File sealed" (only the rumour shows). The Naughty List cards show the name and Weak to medals for every elf |
| Elf Emporium | Traps, Bases, Bait, Charms, Sell tabs. Cards with thumbnail, stats, description, price and amount owned. Bait and charms have an amount picker and "Buy for N"; gear is bought once. Next-rank items are greyed with the rank that unlocks them |
| Santa's Workshop | Type filters with counts and "Only show what I can craft now". Each recipe: result, amount, owned, rank needed, ingredient thumbnails with have / need (green or red), gold fee, and a button that says what is missing or "Craft ×N" |
| More | Travel map (lair map with pins, unlock and go), Hunters (leaderboard by points or Naughty List size; tap a hunter for their public profile: rank, guild badge worn and its level, trap, bait, base and charm, current location, hunts, catches, elves on list and badge count; no gold or inventory; and a feed of rare and boss catches and rank-ups; elves the viewer hasn't caught stay "?"), My profile (Stats and Achievements tabs; tapping your rank badge or name in the player bar opens it too), How to play (one picture per topic), Settings, Admin (admin only), Account, Log out |
| Settings | Kept on the device: sound effects (synthesised, no sound files), vibrate on a catch, ask before using rare bait, 24-hour clock, Space bar hunts. Shows whether the Cocoa meter is on |
| Admin | Players with rank, hunts, points and last active; **Allow new accounts** switch; Cocoa meter (shown, kept off: it is set in `constants.json`); restart log |
| Account | Change password, Start over (with the confirmation dialog), Log out |
| Login | Full-bleed key art, large game icon and title, a form card. "Create account" asks for a username and the password twice. The first account on a new server becomes the admin |

## Tech stack and architecture

| Part | Choice |
| --- | --- |
| Language | TypeScript everywhere; the engine is shared by server, client, tests and simulator |
| Server | Node.js 22 + Fastify, serving the API and the built page |
| Database | SQLite (Node's built-in `node:sqlite`) in the mounted `/data` folder |
| Web client | Vite + Preact, plain CSS, phone first (about 24 KB of script and 10 KB of CSS gzipped, plus the bundled fonts and the SVG art) |
| Game content | JSON in `content/` (numbers in the per-kind files, player-facing text in `flavour.json` and `story.json`), validated against a schema and cross-checked at startup |
| Accounts | First account is the admin; anyone with the address can create an account while the admin's **Allow new accounts** switch is on; username + password and a session cookie |
| Tests | Vitest for engine and server; the simulator for balance |

**API:**

| Call | What it does |
| --- | --- |
| `GET /api/health`, `GET /api/content`, `GET /api/setup-status` | Public: health, game content, whether the admin account exists yet and whether sign-up is open |
| `POST /api/auth/signup` | Create an account. The very first account becomes the admin; later ones are refused while the admin has closed sign-up |
| `POST /api/auth/login`, `POST /api/auth/logout` | Session cookie, 30 days, token stored hashed |
| `GET /api/me` | User, player state and the hunt log: the last 50 hunts plus the events between them |
| `GET /api/history?filter=&before=&limit=` | One page (up to 200 rows) of the full history, newest first; filter `all`, `catches`, `escapes`, `events`, `bosses` or `pillaged`; `before` is a row id |
| `GET /api/stats` | Join date, rank-up times and first-catch times still in the log |
| `GET /api/achievements` | How many hunters have earned each achievement, for "Earned by 2 of 5 hunters" |
| `POST /api/welcome` | The welcome popup of a new game was closed: sets `welcomeSeen` |
| `GET /api/hunters` | Leaderboard (username, rank, points, Naughty List size) and the latest 20 rare or boss catches and rank-ups from everyone |
| `GET /api/hunters/:username` | One hunter's public profile: rank, points, Naughty List size, hunts, catches, badge count, current location, equipped trap, base, bait and charm, and the guild badge worn with its level (none until the guilds open). 404 for an unknown name. Never gold, inventory or catches |
| `POST /api/account/password` | Change password; needs the current one |
| `POST /api/hunt` | One hunt, rolled on the server; limited to `maxHuntsPerSecond` (2) per player |
| `POST /api/setup`, `/api/buy`, `/api/sell`, `/api/craft`, `/api/travel` | Engine actions on the saved player; each also writes an event to the hunt log and returns it (`log`, plus `logs` when one action writes more than one row, such as travel and a first-visit arrival) |
| `POST /api/objective` with `{"action": "start_run" \| "rush_order"}` | Start a sleigh run in the Stables or take a Rush order in the Toy Workshop; logged as an `objective` event |
| `POST /api/restart` with `{"confirm": true}` | Start over: wipes this player's progress and journal, keeps the account, logs the restart |
| `GET /api/restarts` | This player's own restart log |
| `GET /api/admin/players` | Admin only: every player with rank, points, hunts and last active time |
| `GET/POST /api/admin/settings` | Admin only: read or set `allowSignups` |
| `GET /api/admin/restarts` | Admin only: every player's restart log |
| `POST /api/feedback` | Saves a feedback note (3 to 2,000 characters, one every 5 seconds per player) |
| `GET /api/feedback` | This player's own notes |
| `GET /api/admin/feedback` | Admin only: every player's feedback, newest first |

**Storage:** one SQLite file, `naughty-list.db`, in `DATA_DIR` (`/data` in Docker, `./data` locally), using Node's built-in `node:sqlite` so there are no native modules to compile. Tables: users, sessions, settings (`allowSignups`), players (state as JSON), journal (the hunt log: hunts and events, marked by a `kind` column, up to 10,000 rows per player, pruned every 100 hunts), feedback (player notes with the username copied in; own table with no foreign keys, so Start over, admin tools and resets never touch it; never deleted), restarts (one row per Start over, with the player's gold, points, rank, hunts, catches and Naughty List count at that moment; never deleted). Passwords are hashed with scrypt. The old invites table is left in place, unused, so saves from earlier versions open unchanged; the server adds the journal's `kind` column to old saves on start.

**Data stored per player:** gold, points, rank, current location, unlocked locations, setup, inventory counts, the hunt log, lifetime catch counts per elf (the Naughty List), lifetime encounters per elf (`seen`, for "seen, never caught") and gold earned from catches, progress on each location's objective (`objectives`) a pillage count (`stats.pillaged`), earned achievements with their times (`achievements`), the counters they read (`tally`: purchases, crafts, catches by trap type, weakness catches, streaks, Rush orders, express launches and failed runs) and `welcomeSeen`. `seen` and gold earned start counting from this version for older saves.

**Start over:** any player can wipe their own run from **More > Account > Start over**. A confirmation dialog lists what will be lost, and nothing is wiped unless the player confirms; the server also refuses a restart without an explicit confirm flag. The wipe replaces that player's state with a fresh one and deletes their journal in one transaction. Their account, other players and the restart log are untouched. The admin sees every restart on the Admin page.

**Playing with friends:** eddy is the admin and shares the game address privately. Anyone with it can create an account while **Allow new accounts** is on (More > Admin); eddy turns it off once everyone has joined. The Hunters page ranks players by points or Naughty List size and shows a feed of rare and boss catches and rank-ups. No trading in v1.

## Run it locally

Needs Node.js 22 or newer and git.

```sh
git clone https://github.com/cheesezilla/naughty-list
cd naughty-list
npm install
npm run play        # builds, then serves on http://localhost:8080
```

The first account you create is the admin. Friends create their own accounts from the login screen; close sign-up under More > Admin. Saves go to `./data/naughty-list.db`; deleting that file resets the whole server. For development with hot reload, use `npm run dev` and open http://localhost:5173.

## Deployment

The game ships as one Docker image (`ghcr.io/cheesezilla/naughty-list`), built and published by GitHub Actions: each push to `main` publishes `:latest`, each push to `integration` publishes `:integration`, and a `main` push with a new `package.json` version also publishes `:1.0.0` and `:1.0`, tags `v1.0.0` and creates a GitHub Release. Release process: [docs/RELEASING.md](#releasing); player-facing history: [CHANGELOG.md](../CHANGELOG.md). The UGREEN DXP4800 has an Intel x86 processor, so the amd64 image works.

Step-by-step guide: [Deployment guide](#deployment-guide-nas). In short:

1. Make the GitHub package public once, or log the NAS in to ghcr.io with a `read:packages` token.
2. In the UGOS Docker app, create a project from `compose.yaml`. Saves go to `/volume1/docker/naughty-list`.
3. Open `http://<nas-address>:8081` and create the admin account. The container listens on 8080; compose maps it to 8081 on the NAS.
4. Optional: uncomment the `cloudflared` service and paste a tunnel token for a public HTTPS address.

The container starts as root only to fix the save folder's ownership, then drops to the unprivileged `node` user (`docker/entrypoint.sh`). If the `node` user still can't write the folder or the save files, it keeps running as root and logs a warning. The server checks the save folder and files before opening them and prints a plain explanation (who owns what, which user the game runs as, how to fix it) instead of a raw SQLite error. Pull requests build the image and smoke-test it with a root-owned save folder: sign up, hunt, restart, and check the save survived.

**Integration branch (test track):** `integration` is a long-lived branch that threads may push to directly, with no approval, so eddy can test at once. `main` stays pull-request only. CI runs on both branches; each push to `integration` publishes `ghcr.io/cheesezilla/naughty-list:integration` (and the commit sha), while only `main` publishes `:latest`. eddy runs a second NAS project, `naughty-list-test`, on host port 8082 with its own save folder `/volume1/docker/naughty-list-test`, so it never shares a database with the main project on 8081 (sample compose in DEPLOY.md). Work on `integration` reaches `main` through a normal pull request, and `integration` is kept up to date with `main` by merging `main` into it.

**Branch cleanup (eddy, 28 Nov 2026):** `.github/workflows/cleanup-branches.yml` runs daily (03:17 UTC) and on demand (Actions > Clean up merged branches > Run workflow, with an optional dry run). It keeps the branches of the 10 most recently merged pull requests and deletes older merged ones. It never deletes `main`, `integration`, branches with an open PR, or branches that were never merged. GitHub only runs scheduled workflows from the default branch, so the daily run starts once this reaches `main`; the manual run works from `main` too.

**Letting friends in (chosen):** eddy uses a WireGuard VPN to the home network and plain HTTP at `http://<nas-address>:8081`. HTTPS was considered and dropped: the VPN already encrypts traffic, and a trusted certificate would need a paid domain. **Alternative:** a Cloudflare Tunnel gives the game a public HTTPS address without opening router ports, as a second small container in the same Compose project. It needs a free Cloudflare account and a domain on Cloudflare. Tailscale is the alternative if every friend installs it.

**Telegram mini app (later, optional):** needs the same public HTTPS address plus a bot from BotFather. The client is already a small mobile-first page, so it's about a day of work.

**Backups:** the save is one SQLite file (plus its `-wal` file) in the data folder; a UGOS scheduled backup of that folder is enough.

## Random events (built on integration)

**Built (27 Nov 2026, on the `integration` playground, draft numbers, untuned).** Code: `src/engine/events.ts` (roll, offer, answer, Grand Gifts, buffs), content in `content/events.json` (5 boons, 5 Grand Gifts) and `constants.events` (1.5% per hunt, 30-hunt start guard, 20-hunt gap, Grand Gift 12% +6% per boon without one). UI in `src/client/screens/cheer.tsx` (boon card, an always-visible Santa's favour bar); server route `POST /api/event` (`a`, `b`, `decline`). `constants.events.enabled: false` switches events off. Differences from the design: Mrs. Claus's three Cocoa Flasks are one timed +4 luck buff for 30 hunts; "best-affordable bait" is the best bait the shop sells at the player's rank. Admin tool: More > Admin > Speed run > Trigger an event (boon or Grand Gift). Not built: event badges (Good Elf, Santa's Favourite). **Scrinch events removed (27 Nov 2026, eddy):** the threats, gold toll, mini objectives, boss-escape grudge and their penalty buffs and UI are gone; Scrinch stays the story villain. Old saves still load: the pending challenge, its counters, the escape tracker and any penalty buffs are dropped when a player's events state is read. The chance per hunt went from 2.5% to 1.5% so boons come as often as before (they were 60% of the old 2.5%).

**Ask (eddy, 26 Nov 2026):** rare random events after a hunt. Santa or Mrs. Claus offer boons. **Answers (27 Nov 2026):** **big gifts are rare and free, with no sacrifice**, so the player feels powerful and has something to work toward; events can happen in every location including the Cookie Pantry. eddy's focus is refinement, not balance: every hunt should make tangible short-term progress toward something. Written for Allure (PR #44): every hunt meets an elf, so triggers are per hunt. **Update (27 Nov 2026, eddy):** Scrinch events (threats, tolls, fights, grudge) were dropped from the design; the sections below describe only what is kept.

**Relationship to the Cheer Meter.** The [Cheer Meter](#cheer-meter-and-boons-eddy-26-nov-2026-built-on-integration) is the player-earned, streak-driven pick-1-of-3 boon system, the medium-term mini game. Random events are the unscheduled layer on top. They share the hunt-log card and pending-prompt plumbing, but have separate triggers and pools. Event rewards and losses never fill or drain Cheer pips, and an event boon does not use an Overcharge. Only one prompt is open at a time (`pendingEvent` and the Cheer draw share a slot).

### How the system works

- **Trigger.** After any hunt, roll 1.5%. Guards: none in the first 30 hunts of a game, at least 20 hunts between events, never while another is open. That is about one event per 90 hunts. All numbers go in `content/constants.json` > `events`; the roll uses the server random source.
- **Who.** Always a boon from Santa or Mrs. Claus. No rank limit, so the Cookie Pantry gets events too.
- **Scale.** Rewards and penalties are multiples of **H**, the average gold of the current location's common elves, so an event matters equally everywhere.
- **Boon card (the decision).** The sender's portrait and **two small gifts of different kinds** (for example gold or bait), at low or no cost, so the player picks what they need now. No sacrifice is asked. A "No thanks" link does nothing. The card survives a reload.
- **Grand Gift (rare, free, no choice).** A big, free reward shown with a gold-framed card and a sparkle (see table below). **Since the Santa's trust rework (30 Nov 2026) they no longer come from the random visits:** the old pity bar (12% plus 6% per boon, about one Grand Gift every 350 hunts) is gone, and Grand Gifts are paid by [Santa's trust](#santas-trust-built-on-integration) at an area's top level and after.
- **Rails** (same spirit as pillage): gold never drops below 100, points never cost a rank, gear, keys and Naughty List cards are never touched, and a penalty only takes what the player has.
- **Log and badges.** Every offer and choice is a hunt-log event. Badge ideas: "Good Elf" (take 5 boons), "Santa's Favourite" (get a Grand Gift).
- **Build.** `events.json` plus `src/engine/events.ts` (roll, offer, apply, resolve), `pendingEvent` and the favour counter in the save, one POST route to answer, a card and the favour bar in the UI. Simulator gets an events flag and a policy (always the first gift, or always the second).

### Boons (Santa and Mrs. Claus)

Two small gifts per boon; the player takes one.

| # | Event | Gift A | Gift B |
| --- | --- | --- | --- |
| 1 | Mrs. Claus's Cookie Tin | 8 H gold | 5 of your best-affordable bait |
| 2 | Santa's Gift Sack | 1 random charm | 4 H gold and 2 bait |
| 3 | Mrs. Claus's Warm Mittens | +10% power for the next 10 hunts | +10% luck-strength (luck x1.1) for the next 10 hunts |
| 4 | Santa's Naughty Check | Allure x1.5 for the next 5 hunts | 3 H gold |
| 5 | Mrs. Claus's Cocoa Break | 3 Cocoa Flask charms (+luck, 10 hunts each) | Your next escape pillages nothing (one hunt shield) |

### Grand Gifts (rare, free)

One is picked at random. Each is big enough to notice and cost the player nothing.

| # | Grand Gift | What the player gets |
| --- | --- | --- |
| G1 | Santa's Sleigh Delivery | 40 H gold and 10 best-affordable bait |
| G2 | Mrs. Claus's Heirloom Charm | A one-time charm: +25% power for 25 hunts |
| G3 | Santa's Golden Ticket | The next 5 catches pay triple gold and points |
| G4 | Winter Wonder | Allure x3 for 15 hunts (many rare and boss visits) |
| G5 | Sparkling Snow Globe | The next boss or mini boss you meet cannot pillage (and gets +20% catch chance) |

### Decided by eddy (27 Nov 2026)

- ~~Grand Gift rates stay at 12% base, +6% per boon without one.~~ Replaced by Santa's trust (30 Nov 2026).
- ~~The Santa's favour bar always shows.~~ The details sheet shows the area's Santa's trust bar and perks instead.

## Santa's trust (built on integration)

eddy (30 Nov 2026): the old Santa's favour was a hidden pity meter that paid a random Grand Gift about once per 350 hunts, with nothing the player could do about it. It becomes **Santa's trust**: slow meta progress that is clearly different from Cheer. Cheer swings up and down every hunt; trust only climbs, a little on every catch.

- **Fills from catches in the area** (`constants.trust.points`): common 1, uncommon 2, rare 5, mini boss 15, boss 25. Repeat catches count; escapes give nothing. Points are saved per area in `player.trust[locationId]`.
- **Levels** (`constants.trust.levels`, cumulative at 300, 750, 1,350, 2,100, 3,000 points; tripled from 100/250/450/700/1,000 on 30 Nov by eddy to slow progression). Perks are Cheer-focused, to support a future Cheer build: Warm Welcome (start each visit with 1 pip), Gentle Hands (a miss has a 50% chance to cost 1 less pip; eddy, 30 Nov: a guaranteed saving was too strong), Steady Cheer (after a boon pick, misses cost no pips for 10 hunts, 20 at level 5), Lasting Joy (boons last 25% longer), Cheer Master (rare, mini boss and boss catches add +1 pip, and a Grand Gift). After level 5, every 900 points pays another Grand Gift (tripled with the levels, so the gap after the top level scales the same way) (`overflowEvery`).
- **Area guard (no abuse):** perks read the trust of the area you are in. Trust earned in the Wrapping Room does nothing in the Stables, so farming an easy area cannot boost a hard one. Cheer still resets on travel; Warm Welcome refills 1 pip on arrival.
- **Pace (estimate, not a sim result):** about 0.6 to 1 point per hunt in an area, so level 1 comes after roughly 100 to 150 hunts there, level 2 after about 300, and level 5 needs 1,000+ points, a long commitment in one area. In a 1,500-hunt game most players reach levels 1 to 3 in their main areas.
- **Code:** `src/engine/trust.ts` (`trustAfterCatch`, `trustPerks`, `trustLevel`, `applyTrustOnArrival`), perks read in `cheer.ts` (`cheerAfterHunt`, the boon pick, `tickBoons`) and `mods.ts` (Steady Cheer is `freeEscape`), Grand Gifts through `grantGrandGift` in `events.ts`. Log note type `trust`. `constants.trust.enabled: false` switches it off. Old saves load with no trust.
- **UI:** a slim `TrustStrip` sits under the pinned header on the Hunt screen (area, level, slow bar); tapping it opens the Cheer details sheet, whose `TrustRow` replaces the Santa's mood row: area name, level, a slow bar toward the next level, and the perk list. No admin-only % is needed since the track is exact. Events no longer carry `grandBase` and `grandPerBoon`.
- **Future:** this is the base for a Cheer-based meta build (eddy). More perks per level or a second track can reuse `constants.trust.levels`.

## Elf Guilds (built on integration)

eddy (29 to 30 Nov 2026), design in the "Next areas: Branching paths" proposal. A permanent meta layer on top of the current areas: **five guilds**, one **badge worn at a time**, every guild levels up side by side. No new hunting areas; anything that needs a future area (Tide bench, jackpot elves, Tide master) is left locked.

- **Opening:** the first catch of Madame Shredwell (`guilds.opensOn`) opens the guilds (log line, a one-time popup, Guild Hall unlocks). Saves that already caught her open on their next hunt.
- **Badge:** wear one guild; its perks apply. Switching is free with a 25-hunt cooldown (`guilds.switchCooldown`); levels and contract XP are always kept. The first badge has no cooldown.
- **XP table** (`guilds.xpTable`): 100, 200, 350, 550, 800, 1,100, 1,500, 2,000, 2,600, 3,300 (12,500 to level 10).
- **XP sources:** (1) **contracts**, a pool of 3 per guild per area (Wrapping Room, Toy Workshop, Reindeer Stables, 45 in all) of which one is posted per guild per area, **6 to 11 XP** each, paid to their own guild whatever badge is worn (Tinkers contracts name a bench). Finishing one starts a **40-hunt cooldown** (`guilds.contractCooldown`), then a different random one from the pool is posted (the pick is a stable hash of the slot and its finish count, so screens and hunts agree; progress counters reset on finish); (2) **trials**, a pool of 16 feats, **420 XP** each, one posted per guild. Finishing one starts a **400-hunt cooldown** (`guilds.trialCooldown`), then a random trial is posted (never the same twice in a row). The first pass of each trial still earns its title and counts lifetime totals; a trial passed before can come back, counting only from when it was posted again (`guilds.tbase`). One-off milestones (hold gold, complete the Naughty List, craft every trap, trust in 3 areas, forge a master via `repeat: false`) do not come back. Save state: `slots` and `tslots` (finish count, last id, hunt of the last finish); (3) **catches** on the worn badge: 0.7 XP, plus 17.5 for a repeat mini boss or boss catch ("freed elves"), doubled when the catch fits the guild (push bait, Allure above 1, a part dropped, a boon active, the focus bench's type); (4) **donations**: 50 XP chunks at 100 / 600 / 2,700 gold per XP by the highest main area reached (placeholders, about 2 hunts of income), at most half of a guild's XP can be bought (`donationRoom`).
- **Perks** (`guildPerks` in `src/engine/guilds.ts`):

| Guild | Every level | Level 3 | Level 6 | Level 10 |
| --- | --- | --- | --- | --- |
| Provisioners | +2.5% chance to keep push bait on a miss | Pillage chance x0.8 | Pillage takes 30% less gold and bait | Every 5th boss escape keeps push bait |
| Lantern Watch | +1.5% Allure (on rare, mini boss, boss weights) | Unseen elves met 25% more | Jackpot elves (locked, no jackpot elves yet) | Watchfire: rare or better at least every 12 hunts |
| Curio Society | +3% loot chance (x1.03 per level) | Commons: 30% chance of 1 spare shard | Bosses: 25% second part | Rare drops roll twice |
| Merrymakers | +4% trust from catches | see below | see below | see below |
| Tinkers | per bench, see below | | | |

- **Merrymakers** (all read the trust of the area you are in, never carry trust across areas, add no power so Boss Duel is unaffected): L2 Warm Welcome starts at 2 pips; L3 the first 200 trust points of an area count double (scaled from 100 for the tripled thresholds); L4 Gentle Hands 50% to 75%; L5 each boon pick adds 9 trust there (scaled from 3; banked in `guilds.bonusTrust` and paid on the next catch so levels and Grand Gifts are never skipped); L6 boon draws show 1 more card in areas at trust 3+; L7 Steady Cheer +5 hunts at trust 3+; L8 Lasting Joy +25% to +40% at trust 4+; L9 overflow Grand Gift every 675 points instead of 900; L10 a free Overcharge menu each visit at trust 5 and Cheer Master's +1 pip also on uncommon catches. Code: `trustPerks` and `trustAfterCatch` in `trust.ts`, `drawCards` and the pick in `cheer.ts`.
- **Tinkers' benches:** one track per power type (Clockwork, Starlight, Frost, Carol; Tide is locked). Wear the Tinkers and pick a focus bench (change is free then 25 hunts). The bench earns XP from catches with traps of its type and from its contracts and trials. While focused: +1.5% power a level with traps of the type; L3 x1.1 against mini bosses and Tuning unlocks; L6 a boss's resistance to the type eases by 0.15; L8 +5% power against bosses; L10 the signature effect on master variants of the type (Overwind: every 5th hunt double power; Second Light: 25% free second roll on a miss; Deep Freeze: an escaped boss is chilled, +20% power next attempt, 2 stacks; Harmony: luck counts double against commons and uncommons; Tide's Undertow is coded but locked). A second bench levels 20% faster once another bench is level 3. The Tinkers' level is the best bench. **Tuning** (bench L3, any badge): +8% power for good on one trap, costing 25% of its master's gold and one part. Code: `fightMods` (also used by `huntOdds` so the effectiveness bars include guild power).
- **Master variants:** every non-sealed trap has one (`guilds.masters`): +35% power, +2 luck, forged at the bench from the trap itself, gold and parts. Unlock by trap rank: rank 1 at bench 4, 2 at 6, 3 at 8, 4 and later at 10. They are permanent and work under any badge; they live in `guilds.json` (not `items.json`) and `gameData` registers them as traps, so they are never for sale and need no art entry yet (the UI draws the base trap's picture in a gold frame until epic art is painted). **Content rule, enforced by `check-content`:** every new trap ships with a master variant at the right bench level. Master Collection shelf in the Guild Hall; "Master forged" popup. Tidepool Pail (sealed) has no master yet.

| Trap | Master | Bench | Power | Forge cost |
| --- | --- | --- | --- | --- |
| Starlit Stocking | Comet-Tail Stocking | Starlight 4 | 81 | 2,500 g, 3 Sugar Glass, 1 Golden Ribbon |
| Jack-in-the-Box | Grand Jack Automaton | Clockwork 4 | 203 | 3,000 g, 2 Brass Spring, 2 Sugar Glass |
| Star Lantern | Lodestar Lantern | Starlight 6 | 405 | 8,000 g, 3 Golden Ribbon, 2 Enchanted Wrapping |
| Carol Horn | Cathedral Bellows | Carol 6 | 810 | 8,000 g, 5 Hymn Reed, 2 Carol Songsheet |
| Icicle Jar | Hoarfrost Reliquary | Frost 6 | 675 | 8,000 g, 3 Enchanted Wrapping, 3 Sugar Glass |
| Nutcracker Jaws | Ironjaw Colossus | Clockwork 8 | 1,215 | 20,000 g, 4 Toymaker's Gear, 1 Clockwork Heart |
| Constellation Wreath | Polaris Crown | Starlight 8 | 1,890 | 24,000 g, 4 Enchanted Wrapping, 3 Toymaker's Gear |
| Snow Globe Prison | Glacier Heart | Frost 10 | 2,430 | 60,000 g, 3 Silver Sleighbell, 1 Steam Pearl |
| Sleigh-Bell Snapper | Grand Escapement | Clockwork 10 | 3,510 | 70,000 g, 4 Silver Sleighbell, 2 Clockwork Heart |

Forge costs, donation prices and contract targets are first drafts for tuning.

- **Balance rules:** `npm run balance` section 8 tests a level 10 Tinkers build with every master variant against each mini boss and boss (three early bosses are accepted in `balance/thresholds.json`), and checks that level 10 Provisioners never flips a push bait from a loss to a profit (none do). `npm run simulate -- --guild <id> --guild-level N [--bench frost] [--trust N]` starts the bot wearing that badge at that level, and the report ends with a guild section (median XP and level per guild at rank 5, contracts and trials done).
- **Code and API:** `src/engine/guilds.ts` (state, perks, `fightMods`, `guildAfterHunt` for XP, contracts, trials; `guildSwitch`, `guildFocus`, `guildDonate`, `guildTune`, `forgeMaster`), content in `content/guilds.json` (schema `GuildsFile`), hooks in `hunt.ts`, `mods.ts`, `odds.ts`, `trust.ts`, `cheer.ts`; `POST /api/guild` with `action` = `switch`, `focus`, `donate`, `tune`, `forge`; admin `POST /api/admin/speedrun` action `guildlevel` (`key` = guild id or `tinkers:<type>`, `level` 0 to 10; sets the exact level, up or down; More > Admin > Guild level); the hunt entry gets `guild` notes. UI: `src/client/screens/guilds.tsx` (Guild Hall as the Workshop's second tab, guild detail, benches, contracts card and badge chip on the Hunt screen, popups); canvas row "Elf Guilds" is marked built.
- **Not built:** per-master epic art (10 images, one more per future trap), mastery doors, Shifting skies, Hexed wards, the phased final boss, the Tide bench and its master, jackpot elves for the Lantern's level 6 perk, and the simulator bot forging masters or switching badges on its own.

## Act II expansion (eddy, 30 Nov 2026, built on integration)

Beating Cinderhoof drops the **Glacier Crest**, which opens a Rank 5 fork. Every number below is a tunable in `content/*.json` (generated for this PR from a script, so edit the JSON directly now). The Dual-Seal awakening (True Resonance) from the design brief is **not built**.

### Areas

| Area | Branch | Rank · fee | Loop | Mini boss | Boss (power) | Key |
| --- | --- | --- | --- | --- | --- | --- |
| The Brine Shelf | Tide | 5 · 15,000 | `tidal_cycle` | Squall-Caller Pip | Lady Rime-Tide (84,000; x1.6 at High Tide) | Glacier Rudder Key (unlocks nothing yet) |
| The Thermal Vents | Tide | 5 · 20,000, after the Brine Shelf | `pressure_boiler` | Boil-Boss Barnaby | Baron Slagfrost (103,000; x1.35 at Critical Boil) | Sunken Bell Key (also dropped by Diva Glacianne) |
| The Chime Gallery | Carol | 5 · 15,000 | `choir_board` | Bell-Ringer Bellows | Dame Featherfrost (64,000) | Chime-Master's Key |
| The Snowlight Playhouse | Carol | 5 · 20,000, after the Chime Gallery | `setlist` | Understudy Mumblesnow | Diva Glacianne (80,000) | Sunken Bell Key |
| The Sunken Bell-Vault | Vault | 5 · 40,000, with the Sunken Bell Key | `dive` | Admiral Undertow | Commodore Gleamtusk (176,000) | Soot-Iron Key |

Location fields added: `requires.anyOf` (sets of keys; the Vault takes the Sunken Bell Key, which Baron Slagfrost or Diva Glacianne drops; the four branch areas take the Glacier Crest). Seals are gone: the Rudder and Chime-Master's keys are trophies only and `branch`. `mainChain()` skips `requires` areas. Area numbers (P = elf power base, G = gold, PT = points): Brine Shelf commons 13,300 to 21,600 power, Chime Gallery 11,900 to 19,200, Vents 38,400 to 62,000, Playhouse 20,500 to 33,200, Vault 49,700 to 80,000 (all were 4,750 to 27,300 until the 1 Dec trap-ladder rebalance, see Act II trap ladders); Chime Gallery and Playhouse points are about 1.25 times the Tide areas so a Carol run is not slower. Elf power and gold come from the area parameters; see `content/locations.json`.

### Loops (`src/engine/phases.ts`)

All five loops are data (`objective` on the location) and share one small state per area, `phases` on elves and an `fx` table per phase (impPower, gold, points, rare weight, allure, luck, power, loot, trust, noPillage, optional `onlyType`). Gated elves only come while their phase is on.

| Loop | State and rules |
| --- | --- |
| Tidal cycle | Length 12, phases Low from 0, Rising from 4, High from 8, one step per hunt (a catch or an escape). An Ice-Anchor holds the tide for 5 hunts. Anchors are a material with `carryCap` 5, dropped by Squall-Caller Pip (chance 1, so 2 at High Tide's loot x2) and by commons (2%, times the tide's loot fx); no recipe (eddy, 1 Dec). A phase change gives 1 Cheer pip. Pip and Lady Rime-Tide only at High Tide. Elves get stronger as the tide rises (`impPower` x1.25 Rising, x1.6 High Tide; 1 Dec), so the same trap catches commons about 5 to 11 points less at each step. |
| Pressure boiler | Pressure 0 to 100: +3 on a catch, +6 on an escape. Bands Simmering, Pressurized from 40 (elf power x1.22, gold and points x1.3, rare weight x2), Critical Boil from 80 (x1.35, x1.6, x1.6, rare x2). Elf power at Critical Boil was x1.3 until 1 Dec. Vent: -25, 5-hunt cooldown. An escape that would pass 100 is a blowout: pressure resets to 20 and up to 6 times the elf's gold is lost. Slagfrost has weight 0 and comes only to the Scalding Cinder-Lure armed at Critical Boil (eddy, 1 Dec). Every Vents elf drops the lure only on a catch at Critical Boil (loot `phases`): commons 5%, Gilded Geyser-Sprite and Magma Diver-Bell 25%, Barnaby 50%. |
| Choir board | Commons light Strings, Bell and Brass; a rare lights Vocal (or the one still dark). Four lit is a Full Carol: 12,000 gold, 5 trust and 1 Spiced Throat-Drop. 20 Full Carols are a Grand Performance (was 26, eddy 2 Dec), which pays 4 Silver-Tongue Lozenges (the doubling after Hornsby is caught that these docs once listed is not in the code). Voices give small fx (Strings gold x1.15, Bell trust +2, Brass loot x1.2, Vocal allure +0.25). Bellows and Hornsby have natural weight 0 and come only to their own lure (eddy, 1 Dec): the Throat-Drop draws only Bellows, the Lozenge only Hornsby. Neither is sold or crafted (the Lozenge recipe is gone); the phase rares drop 1 Throat-Drop each. The Gallery's shop push bait is the new Mulled Clove Candy (5,000, allure 1.12, rares x1.6). |
| Setlist | Verse cards are materials (`verse_*`, carry 6 each): commons drop Jig, Lullaby and Hymn at 4% each (12% in all) and, from the Supporting Act up, Crescendo, Overture and Round at 2% each; the rares drop Ballad, Crescendo, Overture, Encore and Round. The player fills the Setlist with `slot:<verse>` (as many slots as the billing allows: Opening Act 4, Supporting Act 5 from 45 Applause, Headliner 6 from 140), reorders with `unslot:<n>`, then `perform` uses the cards up and starts the show. Verses play in order for 2 hunts each (Crescendo 3): Jig gold x1.5, Lullaby elf power x0.85, Hymn luck x1.5, Ballad rare weight x2, Crescendo power +8% per hunt in the verse (stacks), Overture doubles the next verse, Round plays the previous verse again, Encore plays the whole show again once, if nothing has escaped. A catch earns Applause (common 1, rare 3); an escape cuts the verse short and spoils the show. Each billing raises elf power, gold, points and rare weight (Supporting x1.2, x1.25, x1.25, rare x1.5; Headliner x1.45, x1.5, x1.5, rare x2) and gates the rares (Trapdoor Tumbler at Opening and Supporting, Curtain-Call Cherub at Supporting and Headliner, Marquee Seraph at Headliner). A verse played to the end with no escape is **flawless**. A show with at least 6 Applause and 2 flawless verses pays one **Prompter's Cue Card**, and at Headliner 3 flawless verses also pay one **Royal Command Invitation**. An escape also takes away the Encore. Mumblesnow and Diva have weight 0 and only come to their own lure; lure hunts are off stage and never move the show. `cancel_show` drops a running show. A show in progress is saved in the area's state (`show`), so leaving the area keeps it. |
| Dive | Sunken Bell-Vault. At the Landing (no dive) it plays like a plain area with loot x0.3. `dive_N` starts a dive from any depth up to the deepest reached (needs an attunement and the Landing rest to be over). A dive has air (a catch costs 1; an escape costs the route's `missAir` (Tide 3, Carol 2, both 2) plus `missDepth` by depth 1 to 6 = 0, 0, 1, 1, 2, 3, so Tide 3 to 6 and Carol or both 2 to 5; a quiet hunt with no elf costs nothing). The tank starts at the `tank` level's share of the route's air (`s.tank`, 0-based; levels 40/55/70/85/100% cost 0/3/8/23/58 Air Modules, bought with the `upgrade` action at the Landing; Tide 16/22/28/34/40, Carol 11/15/20/24/28, both like Tide). Caught elves on a dive also roll an Air Module (`modules` in the objective: chance per depth 12/16/20/26/32/40%, x1 common and uncommon, x2 rare, x3 mini boss and boss; `moduleLoot` feeds the normal loot roll, so Wreck's loot x2 doubles both chance and amount, i.e. about 4x modules, and the dive bag and blackout loss apply) and runs in legs of 5 hunts; each leg ends one depth deeper (cap 5, secret depth 6 for both routes) and unlocks that depth for good. Before each leg `node_i` picks one of 3 offered nodes: Reef (gold x1.2, elf power x0.9, no pillage), Wreck (loot x2, elf power x1.2; at depth 2 to 5 a wreck is Charted with `chartChance` 8% and pays that depth's find at the end of the leg), Grotto (rare weight x1.5 Tide, x2.5 Carol or both), Air Pocket (+8 air, +13 Carol or both), Current (skip the leg: one depth down, 0 air Tide or both, 3 air Carol), Bell Chamber (both routes, from depth 3: gold, points, loot and rares x1.5, elves x1.3; also Charted, with `chamberChartChance` 16%, 2x a Wreck's rate, paying the same find), Sunken Vault (`lair`, `from` 5 `to` 5, weight 14: no fx of its own; it is the `lair` phase Commodore Gleamtusk's `phases` require, and he still only comes to the Commodore's Flare, so he can be challenged only with the flare armed on a Lair leg at depth 5). Skipping the pick drifts through the leg with the depth fx only. `surface` between legs banks the salvage. Loot found on a dive (`stowLoot`) is held in the dive bag; when the air runs out the diver blacks out and keeps 50% (75% with both routes) of each stack. Rest at the Landing: 8 hunts after surfacing, 14 after a blackout. Depth fx d1 to d6: elf power x1 to x1.65, gold and points x1 to x2.6, rare weight x1 to x2.2. Starlight traps get power x1.25 at the Landing and on dives (home type). Code `src/engine/dive.ts`. A lost Boss Duel only ends the dive. |

Every Act II boss now comes only to its lure or by natural weight: Diva and Mumblesnow by the Royal Command Invitation and Prompter's Cue Card (`Imp.baitWeights`, `lure` baits), Rime-Tide by a natural phase-gated weight, and Undertow and Gleamtusk by the Brass Ship's Whistle and the Commodore's Flare.

**Boss lures (eddy, 1 Dec: hunt to earn the boss bait, and it attracts only the boss).** A bait with `lure: true` is never sold. With a lure armed, `impWeights` gives every elf that does not name it in `baitWeights` weight 0, so the lure draws only its boss. If the boss can't come now (phase gating leaves every weight at 0), the lure **fizzles**: an ordinary elf is drawn from the normal weights, the lure is used up and the catch fails (`entry.lureFizzled`, shown in the log). `lureReady()` tells the Hunt screen (a red warning) and the simulator whether an armed lure would fizzle. Lures today: Scalding Cinder-Lure (Slagfrost, Critical Boil), Spiced Throat-Drop (Bellows), Silver-Tongue Lozenge (Hornsby), Prompter's Cue Card (Mumblesnow, from clean shows) and Royal Command Invitation (Diva, from clean Headliner shows). A Boss Duel can't bypass a lure: in an area whose boss has weight 0 and lure weights, the duel boon is only offered to a player holding a lure, and it only fires with that lure armed in the boss's phase. Loot entries can carry `phases` (drop only while the loop is in that phase), and materials can carry `carryCap` (drops past the cap are lost). Boss Duel uses each loop's `duelStake` (the phase state). Admin speed-run and the Boss Duel handle the new loops like the older objectives.

### Items

| Item | Kind | Power · luck | Price or recipe |
| --- | --- | --- | --- |
| Whirlpool Bell | Tide trap | 6,600 · 10 (was 6,000; 3,000 for a day on 1 Dec) | 55,000 |
| Tinsel Trumpet | Carol trap | 4,500 · 12 (was 5,200) | 50,000 |
| Bathysphere Crusher | Tide trap | 16,800 · 8 (was 11,500) | 120,000 + Abyssal Ice Core (Lady Rime-Tide, 20% drop), 2 Frozen Conch (Squall-Caller Pip, 25% drop, or 3 shards), 4 Tideglass Shard. No Vents material, so it can be built before Slagfrost |
| Frost-Chime Cornet | Carol trap | 8,700 · 16 (was 7,800) | 100,000 + Carol Horn, 3 Golden Tuning Fork, 12 Silver Resin, Brass Clapper |
| Boilerheart Geyser | Tide trap | 42,500 · 7 (was 16,000) | 200,000 + Boiler Heart (Slagfrost, 100%), Brass Diving Seal (Barnaby), 30 Copper Scale. Escapes at the Thermal Vents add half the Pressure (`escapePressure` 0.5). Master: Furnace-Heart Geyser, 57,375 |
| Sleigh-Bell Carillon | Carol trap | 15,400 · 20 (was 15,000) | 200,000 + Gilded Baton (Diva, 100%), 2 Counterweight Sandbag, Footlight Ruby, Understudy's Script (Mumblesnow), 10 Stage Tinsel. A catch keeps its bait 15% of the time (`keepBait`). Master: Grand Playhouse Carillon, 20,790 |
| Lighthouse Lantern | Starlight trap | 11,200 · 12 (was 14,000) | 150,000 + Star Lantern, 12 Abyssal Pearl Dust, 8 Sunken Bronze, 4 Echoing Conch (conch only from depth 2). Master: Beacon Lantern |
| Pressure-Lamp | Starlight trap | 21,500 · 10 (was 24,000) | 400,000 + Lighthouse Lantern, Boiler Heart (Baron Slagfrost), 8 Drowned Lamp-Glass (depth 4 to 6 commons), 2 Steam Pearl. Master: Boilerlight Lamp |
| Choir-Lamp | Starlight trap | 19,500 · 22 (was 20,000) | 400,000 + Lighthouse Lantern, Gilded Baton (Diva Glacianne, 100%), 8 Drowned Lamp-Glass, 3 Resonant Bronze Shard. Master: Cantata Lamp |
| Twin-Seal Star-Lamp | Starlight trap | 34,000 · 20 (was 26,000) | 900,000 + Pressure-Lamp, Choir-Lamp, 16 Drowned Lamp-Glass, Maelstrom Core. Needs both routes. Master: Dual-Beacon Star-Lamp |
| Driftwood Raft | base | 2,200 · 6 | 30,000 |
| Resonant Soundboard | base | 1,800 · 12 | 30,000 |
| Pearl-Inlaid Coral Pedestal | base | 1,200 · 14 | 70,000 + 2 Nacre Relic, 3 Tideglass Shard, 12 Sea-Salt Crystal |
| Diving Bell Plinth | base | 5,400 · 3 | 100,000 + Brass Diving Seal, Pressurized Core, 20 Copper Scale |
| Chime-Bell Pedestal | base | 1,100 · 16 | 90,000 + Wishing Star Pedestal, 2 Resonant Crystal, 4 Stained Glass Shard |

The Tidepool Pail (unsealed) is 8,800 power (was 8,500), between the Whirlpool Bell (6,600) and the Crusher (16,800); its master is 11,880. Each area also has its own baits (Brine Shelf 1,100 and 5,000, Chime Gallery Peppermint Lozenge 1,100 and Mulled Clove Candy 5,000, Playhouse Hymn Gumdrop 2,300 and Brass Cough-Drop 9,500, Vault 4,500 and 18,000). Thermal Vents baits are crafted, not sold: Boiled Sea-Biscuit x5 (3 Sea-Salt Crystal, 2 Frost Kelp, 5,000 gold) and Spiced Kelp Chowder x5 (4 Sea-Salt Crystal, 5 Frost Kelp, 30,000 gold). Brine Shelf commons drop the salt and kelp, with loot x1.5 at Rising and x2 at High Tide; Squall-Caller Pip drops 5 Chowder (50%) and Lady Rime-Tide 5 Salted Brine-Broth (50%). The Chime Gallery adds two boss lures, the Spiced Throat-Drop (Full Carols and phase rares) and the Silver-Tongue Lozenge (Grand Performances only); the Thermal Vents add the Scalding Cinder-Lure (Critical Boil drops); the Playhouse adds the Cue Card and Invitation lures, eight verse cards, a Steam-Pearl charm line (Steam-Core, Abyssal Pearl and Resonant Pearl charms, Clam-Shell Ward and more; 9 charms) and 36 materials. Steam Pearls (Cinderhoof's drop) are the charm sink. Guilds get contracts and trials for the new areas (three per guild per location).

### Act II trap ladders (eddy, 1 Dec)

eddy played the Tide areas and found them too easy, with the three Tide traps giving almost the same catch rate (4 to 6 points between steps). Rule (relaxed 2 Dec: a step under 10 points is shown in the table but is no longer a flag, there can be exceptions, and the Bell is deliberately only about 5 points behind the Pail): every step up a trap line adds at least 10 points on commons in every phase, and every trap catches less as the loop climbs (tide, pressure band, billing, dive depth). Lines (weakest to strongest): Tide Whirlpool Bell, Tidepool Pail, Bathysphere Crusher, Boilerheart Geyser; Carol Tinsel Trumpet, Frost-Chime Cornet, Sleigh-Bell Carillon; Starlight Lighthouse Lantern, then the route lamps (Choir-Lamp, Pressure-Lamp, within about a point of each other), then the Twin-Seal Star-Lamp.

How: trap power moved apart (the items table above) and every Act II elf's power (commons, rares, jackpot rares, mini bosses, bosses) went up by an area factor so catch rates fall to the targets below. Area factor on commons and rares: Brine Shelf x2.8, Thermal Vents x4.0, Chime Gallery x2.5, Snowlight Playhouse x2.14 (then x0.57 on 2 Dec, see the changelog), Sunken Bell-Vault x2.93. Mini bosses and bosses were retuned on top: each keeps its old catch rate with the walkthrough's Recommended gear, capped at 12 points under the area's commons (mini boss) and 10 under the mini boss (boss), with a few nudges to stay under the "too easy" lines with a level 10 Tinkers bench. Phase lifts: Rising Tide x1.25 and High Tide x1.6 (new), Pressurized x1.22 (was 1.15) and Critical Boil x1.35 (was 1.3), Supporting Act x1.2 (was 1.1) and Headliner x1.45 (was 1.2); the Vault's depth lifts are unchanged. A boss that only appears in a phase carries that phase's lift, so Lady Rime-Tide is 84,000 base and 134,400 at High Tide.

The benchmark is `npm run balance` section 9 (thresholds `ladder`): commons weighted by encounter weight, each trap on its line's base (Driftwood Raft at the Brine Shelf, Pearl-Inlaid Coral Pedestal in the Vents, Resonant Soundboard in the Gallery, Chime-Bell Pedestal in the Playhouse and the Vault), no charm, with the area's phase lifts. It no longer raises `ladder-gap` (the step column shows `under` instead) and still raises `ladder-climb` (a trap that gets easier as the loop climbs). The balance report now also applies the phase lift to an elf that only appears in some phases (mini bosses, bosses and phase rares), judged in the gentlest phase it appears in.

Results (commons caught, no charm; full table in Balance notes, Report 32): Brine Shelf Whirlpool Bell 47 / 41 / 35% (Low / Rising / High Tide), Tidepool Pail 52 / 46 / 40%, Crusher 64 / 59 / 53%, Geyser 81 / 77 / 72%. Thermal Vents Bell 24 / 21 / 19% (Simmering / Pressurized / Critical), Pail 28 / 24 / 22%, Crusher 40 / 36 / 33%, Geyser 61 / 56 / 54% (Geyser +8 points in the Vents so it is a worthwhile power trap, eddy 2 Dec) Chime Gallery Trumpet 48%, Cornet 61%, Carillon 73%. Playhouse Trumpet 34 / 30 / 26% (Opening / Supporting / Headliner), Cornet 47 / 42 / 37%, Carillon 60 / 55 / 49%. Vault depth 1 to 5: Lantern 33 to 25%, route lamps 46 to 37%, Twin-Seal 58 to 48%.

Pacing (Balance notes Report 32, 12 players): the Tide Seal median goes from 1,292 to 3,426 hunts and the Carol Seal from 2,887 to 11,845. A trial with 1.7x gold on every Act II elf did not move either number, so gold was left alone and points were not touched (rank gates stay as PR 137 set them). Carol is now very long and needs eddy's call.

Side effects: the Geyser and Twin-Seal are stronger, so over-ranked endgame gear catches earlier-area elves more easily (Antler Ripper now over its 90% ceiling, Cinderhoof 73% with the best gear against a 25% target that was already missed at 63%); the Whirlpool Bell is a worse Brine trap than the Pail the player already crafts (the Bell is bought, the Pail crafted), so the thresholds now treat the Pail as the area's intended trap.

### Pacing (eddy: runs at least twice as long as rank 5; at least 1,000 hunts per branch)

Rank 6 needs 30,000,000 points and rank 7 100,000,000 (rank 5 is 217,000; raised from 8,400,000 and 19,500,000 on 1 Dec, hand-estimated only: the medians below are from the old gates). Rank 5 takes about 1,700 hunts today, so each new rank has to take at least 3,400. The simulator now prints "Act II branches": hunts from reaching rank 5 to the Seal (both boss keys) and to every elf of both areas. Ranks 6 and 7 were 8,400,000 and 19,500,000 points when this was measured. Rank 5 to 6 includes the whole Act II branch work. Medians:

| Profile (branch) | Rank 5 to 6 (median) | Rank 6 to 7 | Hunts to rank 7 | Seal from rank 5 |
| --- | --- | --- | --- | --- |
| Walkthrough (Tide) | 6,841 | 5,034 | 13,392 | Tide 1,292 |
| Speedrunner (Tide) | 6,361 | 5,156 | 13,158 | Tide 950 |
| Economist (Carol) | 4,054 | 5,486 | 11,732 | Carol 1,461 |
| Optimiser (Carol) | 3,832 | 5,551 | 11,324 | Carol 1,170 |
| Collector (both) | 4,372 | 4,931 | 10,767 | Tide 2,272, Carol 2,344 |

Latest run (1 Dec, Sunken Bell dives, Balance notes Report 31): with the Vault at rank 5, hunts to rank 7 fall to a median of about 7,100 (speedrunner, collector, casual) to 10,600 (walkthrough, economist, optimiser), because the Vault's points per catch arrive a rank earlier; the rank 6 and 7 gates have not been retuned. The Vault itself takes about 2,000 hunts or more for the collector (Gleamtusk about hunt 5,600). The table below is Report 30.

Latest run: Slagfrost nerf (1 Dec, 6 players per profile, seed 1; Balance notes Report 30; Tide profiles and the collector rerun, Carol rows from Report 29). eddy asked for a 25 to 30% Slagfrost catch: 58,000 power gives about 27% with the Bathysphere Crusher and Diving Bell Plinth at Critical Boil (35% with the Steam-Core Charm, 18% with the Tidepool Pail). The speedrunner's Tide branch is now 950 hunts, just under the 1,000 floor. Every elf: 10,767 to 13,385 hunts by profile.

Hunts to catch every elf (100% of portraits): the collector does it right after rank 7 (about 10,600 hunts before the final tuning); the other profiles work one branch only so they miss the other branch's boss. Bot changes: profiles commit to a branch (`collector` does both), ride Critical Boil when they want Slagfrost, work the Vault board until its boss is caught, craft Vents baits from Brine Shelf materials, pick the Vault stance with an uncaught elf, and use the Ice-Anchor and pipes on purpose. The sharpest tuning levers: the boss powers (the boss encore is 2x on Cantor and Maestro and half-speed on Gleamtusk so a player who already holds a key is not dragged back into a 15% fight), `grandAfter`, `need` and the `baitWeights`, and the rank 6 and 7 points.

### Art and canvas

Every new item, area banner, elf portrait and rank badge has a generated SVG placeholder in `scripts/art/act2.ts` (data in `scripts/art/act2.json`); custom art with the same file name replaces it as usual. The travel map has five new chambers. The UI canvas gets a new version with the Act II mechanic panels and the fork on the travel map.

## Cooking area: the Hearthfire Kitchens (eddy, 5 Dec 2026, built 6 Dec)

### As built (6 Dec 2026)

Built as the plan below describes, in `src/engine/kitchen.ts` (the area's state is saved with the other area loops), `content/locations.json` (the `kitchen` objective holds the dishes, chefs, ramp and cook-off numbers), a Kitchen panel on the Hunt screen (`src/client/screens/kitchen.tsx`) and `npm run simulate:kitchen`. Cooking, plating, serving, skipping and challenging are actions on `/api/objective` (`cook:<slot>:<dish>`, `plate:<slot>:<stock|t<ticket>|banquet|cookoff>`, `serve:<ticket>:<portion>`, `skip:<ticket>`, `challenge:<chef>`, `abandon`, `discard:<slot>`). eddy chose the boss costing 2 Challenge Spoons and 1 spoon per 4 tickets (6 Dec).

Where the build differs from the plan or fills a gap it left open:

| Topic | As built |
| --- | --- |
| Dish portions | Each dish is two bait items made at load (`dish_<id>` for a Perfect batch, `dish_<id>_off` for an Undercooked or Overcooked one), never sold. They work as bait only in the Kitchens, and the bait picker lists them from the pack |
| Cooking level | Kept on the kitchen's state, not on the player, so there is one level per kitchen for now (it can move to the player when a second kitchen exists) |
| Banquet quality rules | A dish that breaks a banquet's rule is refused with a message instead of failing the banquet, so a mis-tap costs nothing. A gap that is too long still fails it |
| Cook-off pass gap | A constant 2 hunts (`cookoff.gap`). The banquet gap is the ramp's (2, then 1 from level 8) |
| Judges' tag and strongest course | A chef's strongest course is a course name, a tag (the Spice Keeper: whichever course wishes for `spicy`) or `all` (the Head Chef) |
| Recipe pages | Pages are materials (`page_<dish>`). A page in the pack is learned at once (after the hunt, or on the next kitchen action); a spare becomes stars x 20 cooking XP |
| Smoke | Starts when a pot passes into Burnt during a hunt |
| Spoons | Skipping a regular ticket costs 1. One spoon comes for every 4th ticket served (a banquet counts as one), up to 3 |
| Numbers changed from the draft | Commons drop their two ingredients at 60% for 2 each (draft 40 to 50% for 1; a sim showed a one-slot cook starved). Figgy Snow Pudding takes 2 Honeycomb, not 2 Plums (plums only drop from the rare uncommon, so the pudding course was unplayable). Chef score bands are 5 points lower (40 to 55, 50 to 65, 60 to 75, 66 to 81, 72 to 87, 82 to 97), since a Perfect 1-star dish could not win the first course. Burnt Crust costs 450 gold, not 300 (the balance check wants bait at 1.2x the area's gold per hunt) |
| Guilds | The Tinkers get a Hearthfire bench (**Banked Coals**: after an escape the next hunt has +25% power), two master traps (Forge-Black Skillet from the Ember Pan, Grand Banquet Range from the Range, both at bench level 10), 3 contracts for every guild and a Tinkers trial (Head Chef Sootsimmer). The Curio shard here is the Hearth Brick |
| Not built | The Toy Workshop order board treating Hearthfire as a joker, a Cheer pip for a Perfect plate, the Kitchen achievements, the Kitchen Timer perk, real art |

**Kitchen simulator** (`npm run simulate:kitchen`, 200 players, seed 1, Ember Pan on the Yule Log Base, one bot policy): median hunts to Cooking level 2, 3, 4, 5 and 6 are 35, 94, 519, 669 and 886. The Saucier is caught by 109 of 200 players within 6,000 hunts (median 635), the Pastry Hand by all 200 (median 445), the Roastmaster by 58 and the Spice Keeper by 110; level 7 is reached by 23. Old Frostfin and the Head Chef were never caught. The bot plays far worse than a person (it does not stagger cook starts, picks dishes for the judges' tag only after the challenge, and keeps no dishes back for the course it needs), so read these as a floor, not the pacing. Cook-off win rates are 40%, 20%, 5%, 3% and 0% from the Saucier up; two or more dishes a course is the main limit.

**Balance check** (`npm run balance`): flags stay at the 67 of before the Kitchens. The new ones (endgame gear and a maxed Tinkers bench catch the chefs and the boss too easily, the Ember Pan is dominated by the Range, both traps are worthless outside the Kitchens) are accepted in `balance/thresholds.json`: an optional rank 4 side area with a Kitchens-only type. With the Ember Pan on the Yule Log Base the commons were caught 57.0% (about 53% after the 7 Dec nerf; the five chefs about 39, 33, 29, 24 and 34%), the five chefs 43.3, 36.9, 32.2, 27.5 and 37.7%, and the uncut Head Chef 14.6%. The Range on the Gingerbread Cottage reaches 78.1% on commons and 31.4% on the uncut Head Chef; the plan's 59% is at the full 80% cut.

### The plan

*Second draft, rewritten from eddy's brief of 5 Dec (evening). The first draft, a rank 6 main-path area with Frost elves and one boss, is replaced.* The build is described above; this is the plan it follows. Names and numbers are first drafts for tuning, and eddy's decisions of 5 Dec are listed at the end. The design is original: no recipes, names or tables from other games.

**eddy's brief:** an optional side area that opens at rank 4 with no other requirement. A new trap type, **Hearthfire**: one starter Hearthfire trap in the shop, and a stronger one earned by finishing the area. Hunts drop ingredients and recipes. The player starts with one cooking slot (it can be upgraded), puts a dish from an unlocked recipe into a slot, and the dish cooks over a number of hunts or catches. It can come out undercooked, perfect or overcooked. There are always open tickets, and serving dishes levels up the player's cooking. Higher cooking tiers unlock higher-star dishes. Dishes are the push bait. A cook-off is three courses, and the mini bosses and the boss can only be caught after winning one. There are 5 mini bosses and 1 boss. Each mini boss caught lowers the boss's power, up to an 80% cut, so the boss is never a sure catch.

**Story.** Before the hex, Santa's great kitchen fed every elf on the long night. Scrinch's soot snuffed its hearth, and the cooks went sour and cold: they burn food on purpose, raid the pantry and serve soot-black feasts. They still crave the warmth of a proper hearth fire, which is why a Hearthfire trap works on them. Mrs. Claus keeps the old recipe cards, and the five station chefs and their head chef will only step away from the stove for a hunter who beats them at cooking.

### The area

| | |
| --- | --- |
| Where | The Hearthfire Kitchens, under the Reindeer Stables (`side: true`, no `after`, no key) |
| Opens at | Rank 4 and 4,000 gold. Nothing else is needed, and nothing later needs it, so skipping it is always allowed (like the Carol Loft) |
| Home type | **Hearthfire** (weak, x1.5): the hexed cooks can't resist a warm hearth. **Rival Frost** (x0.5): cold-store hands are used to the chill. Each common is also weak to one core type, so a player can arrive with any rank 4 trap and still catch (the Carol Loft rule) |
| Elves | 3 commons, 1 uncommon, 1 rare, 5 mini bosses, 1 boss (below). Commons at about Stables strength (power 2,500 to 4,000) |
| Baits | Shop farm bait **Burnt Crust** (draft 300 gold, allure 0.95). The push bait is your own cooking (see Dishes). Every other bait fails, as in every area |
| Rewards | Gold per catch about 70% of the Stables (a detour, not a farm). Most gold comes from tickets |
| Loop | The kitchen itself: slots, tickets, cooking level and cook-offs. No other meter |

**Elves (all names draft):**

| Elf | Tier | Weak to | Drops |
| --- | --- | --- | --- |
| Dough Pincher | common | Hearthfire, Clockwork | Flour, Butter, Hearth Brick (5%) |
| Gravy Slurper | common | Hearthfire, Starlight | Parsnips, Chestnuts, Hearth Brick (5%) |
| Spice Snatcher | common | Hearthfire, Frost (the one Frost exception: his spices clump in the cold) | Winter Spice, Honeycomb, Hearth Brick (5%) |
| Pot Scraper | uncommon | Hearthfire | Plums, Snowberries, Cocoa Nibs, recipe page (3%) |
| Truffle Sniffer | rare | Hearthfire | Golden Saffron, Starfruit Glaze, recipe page (25%) |
| Tilda Sugarsnap, the Pastry Hand | mini boss | Hearthfire | Her signature pudding recipe (first catch), Cocoa Nibs and Butter, **opens slot 2** |
| Grubb Spitturn, the Roastmaster | mini boss | Hearthfire | His signature main recipe, Hearth Brick x5 |
| Ladleby Brothwell, the Saucier | mini boss | Hearthfire | His signature starter recipe, Golden Saffron |
| Pepperina Snuffwick, the Spice Keeper | mini boss | Hearthfire, resists Frost | Her signature recipe, Winter Spice x10, **opens slot 3** |
| Old Frostfin, the Cold-Store Keeper | mini boss | Hearthfire x2 (a fish-faced elf who has never been warm) | His signature recipe, a Cold-Store Key (**opens slot 4**) |
| Head Chef Sootsimmer | boss | Hearthfire | The Golden Ladle (crafts the Hearthfire Range), the 5-star signature Ember Feast recipe |

### Hearthfire, the new power type

- **Look:** an ember-orange flame in a soot-black hearth arch, the sixth medal next to Clockwork, Starlight, Frost, Carol and Tide.
- **Starter trap (shop):** **Cast-Iron Ember Pan**, Hearthfire, 1,300 power (nerfed from 1,700 on 7 Dec), luck 2, 20,000 gold, rank 4 (about the Snow Globe Prison's tier). A whole new type is a big buy at rank 4, so it is a little cheaper than the Snow Globe Prison (25,000).
- **Earned trap:** **Hearthfire Range**, Hearthfire, 3,400 power, luck 5. Crafted from the boss's Golden Ladle, 10 Hearth Brick, 1 Cold-Store Key and 40,000 gold. It beats the Sleigh-Bell Snapper (2,600), the strongest rank 4 trap today, but only on elves that are weak to Hearthfire.
- **Guilds:** the content rule says every trap ships with a master variant, so the Tinkers get a **sixth bench, Hearthfire**: Ember Pan master at bench 10 (rank 4 trap), Range master at bench 10. Draft level 10 signature effect, **Banked Coals**: after an escape, the next hunt with a Hearthfire master has +25% power.
- **Other areas:** Hearthfire stays a Kitchens-only type for now (eddy, 5 Dec): no elf outside the Kitchens is weak to it. The Toy Workshop order board treats it as a joker, like Carol.

Example (draft numbers): Ember Pan on the Yule Log Base was (1,700 + 800) x 1.5 = 3,750 against a weak elf, about 55% on a 3,000 power common; after the 7 Dec nerf (1,300 power) it is 3,150 and the commons are caught about 53%. The Range on the same base is 6,300, about 68%.

### Ingredients and recipes (hunting side)

- **Ingredients** are materials with a carry cap (draft 30 each). Commons drop the basics (flour, butter, parsnips, chestnuts, winter spice, honeycomb), the uncommon the fruit (plums, snowberries, cocoa nibs) and the rare the specials (Golden Saffron, Starfruit Glaze). A few recipes also use materials from older areas (Candied Peel from the Cookie Pantry, Sugar Glass from the Wrapping Room), so older areas stay useful.
- **Recipes drop as recipe pages.** A page you don't own teaches that recipe straight away (log line plus a small popup). A duplicate turns into cooking XP. The uncommon drops 1-star and 2-star pages, the rare up to 4-star, ticket rewards sometimes add one, and each mini boss teaches its signature recipe on its first catch. Two 1-star recipes are known on arrival.
- **Hearth Bricks** (commons 5%, Roastmaster x5) go into the Hearthfire Range (slots are earned from chefs, not bought).
- Allure pulls the rare and the uncommon, so Allure builds find recipes faster. This is one of the rare-elf goals eddy wanted.

### Cooking slots

- **Start with 1 slot**; slots 2, 3 and 4 are earned from the Pastry Hand, the Spice Keeper and Old Frostfin, never bought (eddy, 5 Dec; table below).
- To cook: pick an empty slot, pick a recipe you know, and the ingredients are taken at once. One cook makes a **batch of portions** (1 portion is used per hunt as bait or per ticket; cook-off courses and banquets need dishes plated fresh, see below). The batch is fixed when the cook starts.
- More slots mean more batches at once, and more to watch: see [Running several slots](#running-several-slots-pressure-penalty-and-forced-upgrades-eddy-5-dec).

### Running several slots: pressure, penalty and forced upgrades (eddy, 5 Dec)

eddy (5 Dec): more slots must be **needed** and **harder to run**, not a bonus. Higher chefs and higher cooking levels ask for several dishes **plated in succession**, which one slot can't do, so the player has to earn more slots and then plan the cook around them. There are no extra rewards for running several slots (the Kitchen Rhythm streak and the banquet bonus rewards from the first proposal are dropped).

**Slots are earned in the stage, never bought (eddy, 5 Dec).** Each slot comes from the chef whose tier it opens, so beating a chef gives the kitchen just enough capacity for the next, harder one:

| Slot | Earned by | Needed for |
| --- | --- | --- |
| 1 | known on arrival | Saucier and Pastry Hand (1 dish a course), 1-dish tickets |
| 2 | first catch of Tilda Sugarsnap, the Pastry Hand (her Spare Oven) | Roastmaster and Spice Keeper (2 a course), 2-dish banquets |
| 3 | first catch of Pepperina Snuffwick, the Spice Keeper (her Spice Hob) | Old Frostfin (3 a course), 3-dish banquets |
| 4 | first catch of Old Frostfin (his Cold-Store Key) | Head Chef Sootsimmer (4 a course), 4-dish banquets |

**Served in succession.** A course or banquet of n dishes needs n dishes plated **fresh from the slots, one after another, each within 2 hunts of the one before** (the pass). Dishes in stock don't count, and a gap of 3 hunts lets the food go cold and fails it. With one plate per hunt and cook times of 8 to 28 ticks, a single slot can never refill in time, so n dishes in succession need n slots, all timed to come ready one hunt apart.

**Pressure (kept from the proposal)**

1. **One pair of hands.** You can plate **one dish per hunt**, always (the Second Pair of Hands perk is dropped). Two dishes ready together clash: one waits at least a hunt while a catch adds 3 ticks. The skill is to stagger the starts so the dishes come ready one hunt apart, right when a course needs them. The Hunt screen shows "Next to plate" and a clash warning when two slots will come ready within a catch of each other.
2. **Flare-ups.** With **3 or more busy slots**, each escape has a **25% chance** to flare one random busy slot by **+3 ticks** instead of taking 1 away. A big kitchen is only calm with a trap that rarely misses, so a 4-slot cook-off against the Head Chef needs both the cooking and the trap.

**Penalty (kept)**

3. **Smoke.** A **Burnt** dish fills the kitchen with smoke for **5 hunts**: every other busy slot gains **+1 extra tick per hunt**, and the Kitchens' rare and uncommon weights are halved (fewer recipe pages). One burnt dish can push the others into Overcooked, which can break a succession and lose a course.

**Banquets: mandatory and frequent (eddy, 5 Dec). The rail holds ONE regular ticket (eddy, 6 Dec; was 3: extra choices did not improve play), with the banquet beside it.** A banquet is n dishes plated fresh in succession, as above, and pays only the normal ticket XP and gold for each dish (no bonus). From **cooking level 3** one of the three tickets on the rail is **always a banquet**; it can never be skipped, and a new one is posted as soon as one is served. **Every level-up from level 3 on needs a banquet**: the XP bar fills and waits at "Serve a banquet to reach level N". So banquets are the regular progression loop, not a side task.

- **Never stuck (eddy, 7 Dec).** Banquet size is capped at the cooking slots you own. With no Challenge Spoons a banquet can be skipped for free (any plated dishes are spent, a fresh one is posted); it is still required for each level-up.
- **A failed banquet** (a gap of 3 hunts, a Burnt dish or a dish below its quality rule) spends the dishes plated so far and locks the banquet for 10 hunts, then a fresh one is posted.
- **The chain this makes:** a 2-dish banquet needs slot 2 (the Pastry Hand), a 3-dish one slot 3 (the Spice Keeper) and a 4-dish one slot 4 (Old Frostfin). So cooking level can't run ahead of the chefs: to reach level 4 you must have caught the Pastry Hand, level 7 the Spice Keeper, level 9 Old Frostfin (the Head Chef can be challenged from level 7, but his 4-dish courses need Old Frostfin's slot anyway).

**The kitchen gets harder as you climb toward the boss (eddy, 5 Dec).** Every knob tightens with cooking level, so the last levels before and after the Head Chef are the hardest:

| Cooking level | Banquet size | Pass gap (hunts between plates) | Banquet quality rule | Kitchen Rush (elf power) | Flare-up chance per escape (3+ busy slots) |
| --- | --- | --- | --- | --- | --- |
| 1 to 2 | none | | | x1.00 | 25% |
| 3 (to reach 4) | 2 | 2 | none | x1.00 | 25% |
| 4 to 5 | 2 | 2 | no Undercooked | x1.10 | 25% |
| 6 to 7 | 3 | 2 | every dish 2 stars or more, no Undercooked | x1.20 | 30% |
| 8 to 9 | 4 | 1 (one dish every hunt) | every dish 3 stars or more, at least half Perfect | x1.30 | 35% |
| 10 (endgame) | 4 | 1 | all Perfect | x1.30 | 40% |

- **Kitchen Rush:** as word of a rival cook spreads, the Kitchens' commons, uncommon and rare get stronger (power multiplier above, from the player's cooking level; mini bosses and the boss keep their own numbers). More escapes mean slower cooking (escape -1 tick) and more flare-ups, so a better trap or the Hearthfire Range becomes necessary late in the stage.
- **The Perfect window no longer grows with level** (it was +1 at levels 3, 6 and 9): it stays at 4 ticks, the smallest that one catch can't skip.
- **Regular tickets** also tighten: from level 6 about one ticket in three wishes for Perfect, and from level 8 tickets ask for 3-star dishes or better.
- Draft numbers; the simulator must show that a walkthrough player still levels about once every 80 to 150 hunts late in the stage.


**Why:** the slot count becomes the gate for each tier of chef, every new slot makes the kitchen harder to run (more clashes, flare-ups and smoke at the worst moment), and a mistake costs a course rather than a bonus. A one-slot player meets no flare-ups and can still beat the first two chefs.

**Simulator:** the bot needs a succession planner (start each dish so the batch comes ready one hunt apart when a course or banquet is due), and the report adds Perfect share, failed successions, burns and smoke hunts per 100 hunts by slot count, plus cook-off win rate per chef.

### Cooking time: heat ticks (decided by eddy, 5 Dec)

Every busy slot counts **heat ticks**. **A catch adds 3 ticks; an escape takes 1 away** (the fire dies down), never below 0. Each recipe needs a set number of ticks. It counts hunts and catches, never minutes, so it works the same with the stamina meter on or off.

- **What it means:** cooking speed follows the catch rate. At a 55% catch rate a slot gains about 1.2 ticks a hunt (0.55 x 3 - 0.45). At 40% it is about 0.6, and at **25% cooking stops** (0.75 - 0.75). So the Kitchen rewards bringing a trap that catches here, and a player with a weak trap gets slow cooking as well as fewer catches. The core-type weaknesses on the commons keep any rank 4 trap at about 40% or better, so nobody arrives to a dead kitchen; the balance check gets a "ticks per hunt" row for the Beginner gear tier to keep it that way.
- **Draft cook times** (ticks): 1-star 8, 2-star 10, 3-star 15, 4-star 20, 5-star 28. At a 55% catch rate that is roughly 7, 8, 13, 17 and 23 hunts.
- An escape can pull a dish that is ready back out of its Perfect window into "almost ready" (one tick short). It never uncooks a dish that is overcooked, and it can't cause burning.

### Undercooked, perfect, overcooked: the plating window (decided by eddy, 5 Dec)

A dish is **ready** at its cook time and stays **Perfect** for a window of W ticks. The player plates it with a tap. Plated early (allowed from 75% of the time) it is **Undercooked**; left past the window it is **Overcooked**; left a long time it is **Burnt**. The window gets wider with cooking level. This makes juggling slots against hunting a real skill in a game with no cooldown, where fast tapping can overcook food; the Hunt screen and log warn before it happens.

Draft numbers: the Perfect window W is **4 ticks** at every cooking level (eddy, 5 Dec: the game gets harder toward the boss, so it no longer widens). It has to be at least 4, because one catch jumps 3 ticks: with a 4-tick window a catch can never skip straight from "almost ready" to Overcooked, but the next catch after the window opens usually ends it, so the player plates within about one catch. Overcooked lasts 2 windows after that, then the dish is Burnt.

| Result | As bait | Ticket XP | Cook-off course |
| --- | --- | --- | --- |
| Perfect | Full strength, a shine on the portion icon | 100%, +50% bonus | Full score +15 |
| Undercooked or Overcooked | 60% of the bonus (the allure and the distraction below) | 50% | Full score |
| Burnt | Ruined: becomes 1 Charcoal Lump (counts as 1 Hearth Brick toward slot upgrades, so a mistake isn't a total loss) | none | not allowed |

UI: each slot on the Hunt screen shows its dish, a tick bar with the Perfect zone marked, and turns gold when ready; a hunt-log line says "Yule Roast is ready: perfect for 3 more ticks". Option for later: a **Kitchen Timer** perk at cooking level 8 that plates a slot automatically at the start of its window.

### Tickets and cooking level

- **Always 3 open tickets** on the kitchen rail, from hungry rescued elves and Santa's table. A ticket asks for a dish, a course ("any pudding") or a star tier ("any 2-star dish"), sometimes with a wish ("Perfect only"). Serving a ticket uses 1 portion and posts a new ticket at once. **Skipping a ticket is expensive (eddy, 6 Dec):** there is no free bin. Skipping a regular ticket costs **1 Challenge Spoon**, the scarcest thing in the Kitchens (spoons come only from tickets, about 1 per 4 served, and every cook-off needs one, 2 for the boss). So a skip is always weighed against a cook-off attempt. With no spoon in hand a ticket can't be skipped at all. **Banquets can never be skipped.**
- **No dead ends:** because skipping is so costly, the rail only ever posts tickets the player can fill: a dish or course from a known recipe at or below the player's star tier, whose ingredients drop in the Kitchens. A wish ("Perfect only") can make a ticket hard, never impossible.
- **Rewards:** cooking XP (stars x 10, Perfect +50%), gold (enough to make the kitchen worth the detour), and sometimes an ingredient or a recipe page. Every ticket adds 2 Santa's trust in the Kitchens.
- **Cooking level 1 to 10** (draft XP to reach each level: 40, 100, 180, 300, 450, 650, 900, 1,200, 1,600). It is stored on the player (`cooking`), not per area, so a later kitchen area could reuse it.
- **Star tiers:** 1-star recipes from level 1, 2-star from level 3, 3-star from level 5, 4-star from level 7, 5-star from level 9. A recipe page above your tier is kept but can't be cooked yet ("unlocks at Cooking level 7").
- **Level-ups from level 4 need a banquet (moved from 3 on 6 Dec so the Pastry Hand's second slot comes first)**, and the kitchen gets harder as the level rises: see [Banquets](#running-several-slots-pressure-penalty-and-forced-upgrades-eddy-5-dec). Levels also open the cook-off gates below.

### Dishes and recipes

Each recipe has a course (starter, main or pudding), stars, cook time, portions and 1 or 2 **taste tags** (sweet, spicy, hearty, tangy, savoury) that the cook-off judges ask for.

| Dish (draft) | Course | Stars | Ticks | Portions | Ingredients | Source |
| --- | --- | --- | --- | --- | --- | --- |
| Toasted Chestnut Soup | starter | 1 | 8 | 6 | 3 Chestnuts, 1 Butter | known |
| Figgy Snow Pudding | pudding | 1 | 8 | 6 | 2 Flour, 2 Plums | known |
| Buttered Parsnip Mash | main | 1 | 8 | 6 | 3 Parsnips, 1 Butter | uncommon page |
| Pickled Snowberry Salad | starter | 2 | 10 | 5 | 3 Snowberries, 1 Winter Spice | uncommon page |
| Honey-Glazed Yule Roast | main | 2 | 10 | 5 | 2 Parsnips, 2 Honeycomb, 1 Butter | uncommon page |
| Candied Peel Crumble | pudding | 2 | 10 | 5 | 2 Flour, 1 Candied Peel, 1 Honeycomb | uncommon page |
| Spiced Parsnip Fritters | starter | 3 | 15 | 5 | 3 Parsnips, 2 Winter Spice, 1 Flour | rare page |
| Peppered Root Pie | main | 3 | 15 | 5 | 2 Flour, 3 Parsnips, 2 Winter Spice | rare page |
| Gingered Plum Tart | pudding | 3 | 15 | 5 | 3 Plums, 1 Winter Spice, 2 Flour | rare page |
| Saffron Chestnut Broth | starter | 4 | 20 | 4 | 4 Chestnuts, 1 Golden Saffron | rare page, Saucier |
| Glazed Hearth Goose | main | 4 | 20 | 4 | 3 Honeycomb, 2 Butter, 1 Starfruit Glaze | rare page, Roastmaster |
| Midnight Cocoa Souffle | pudding | 4 | 20 | 4 | 4 Cocoa Nibs, 2 Butter, 1 Sugar Glass | rare page, Pastry Hand |
| Five-Spice Snowfire Stew | main | 5 | 28 | 4 | 6 Winter Spice, 3 Parsnips, 1 Golden Saffron | Spice Keeper |
| Frostfin's Thawed Chowder | starter | 5 | 28 | 4 | 4 Chestnuts, 2 Butter, 1 Starfruit Glaze, 1 Golden Saffron | Old Frostfin |
| Ember Feast | any course | 5 | 28 | 3 | one of every basic, 1 Golden Saffron, 1 Starfruit Glaze | Head Chef (trophy dish) |

**Dishes are the push bait.** Any portion works as Kitchen bait, and the stars set its strength:

| Stars | Allure | Elf power (distracted by the smell) |
| --- | --- | --- |
| 1 | 1.00 | x0.97 |
| 2 | 1.05 | x0.94 |
| 3 | 1.15 | x0.91 |
| 4 | 1.30 | x0.88 |
| 5 | 1.45 | x0.85 |

4 and 5-star dishes go above the 1.2 Allure cap like other crafted baits. Under and overcooked dishes give 60% of the bonus. This makes every portion a choice: bait it or serve it for XP. Cook-offs and banquets take fresh dishes straight from the slots, so a slot cooking for a cook-off is a slot not cooking bait.

### Cook-offs (the only way to meet a mini boss or the boss)

The mini bosses and the boss have natural weight 0 and never come to bait. Each of the six chefs has a **Challenge** button on the Kitchen screen once the player's cooking level is high enough and a Challenge Spoon is in hand.

| Chef | Challenge from cooking level | Dishes per course (in succession) | Slots needed | Strongest course (+10 to his score) |
| --- | --- | --- | --- | --- |
| Ladleby Brothwell, the Saucier | 2 | 1 | 1 | starter |
| Tilda Sugarsnap, the Pastry Hand | 3 | 1 | 1 | pudding |
| Grubb Spitturn, the Roastmaster | 4 | 2 | 2 | main |
| Pepperina Snuffwick, the Spice Keeper | 5 | 2 | 2 | any spicy dish |
| Old Frostfin, the Cold-Store Keeper | 6 | 3 | 3 | starter |
| Head Chef Sootsimmer | 7 | 4 | 4 | all three |

**How it plays:**

1. Pick a chef and press Challenge. Three judges (Mrs. Claus, Santa and Taster Tibbs, a loyal elf) each announce a **wished tag** for their course.
2. **The cook-off is served live, while you hunt** (eddy, 5 Dec). Courses go in order: starter, main, pudding. Each course needs the chef's number of dishes of that course, plated fresh one after another, each within 2 hunts of the one before (see [Running several slots](#running-several-slots-pressure-penalty-and-forced-upgrades-eddy-5-dec)). The first dish of a course must be plated within 20 hunts of the previous course's last dish (and the starter within 20 hunts of the challenge; dishes already cooking when you challenge count once plated). Twenty hunts is about one 4-star cook, so a cook can refill the slots between courses, but every hunt of waiting is another chance of flare-ups and smoke; a cook with spare slots (for example 4 slots against the Roastmaster's 2) can have the next course cooking already and finish sooner. A broken succession loses that course; the cook-off carries on with the next. Dishes in stock don't count.
3. Each dish is scored: **stars x 20, +15 if Perfect, +10 if it has the judge's wished tag, + cooking level x 2, + a roll of 0 to 10**, and a course scores the average of its dishes. The chef scores a band that climbs from chef to chef (draft: Saucier 45 to 60, up to Sootsimmer 85 to 100), plus 10 on his strongest course.
4. **Win 2 of 3 courses** and the chef steps out from his stove: your **next 2 hunts** meet only that chef, a normal catch roll each (eddy, 5 Dec: always 2, whatever the margin; a clean sweep still counts toward its achievement). Any Kitchen bait works for those hunts, and dish bait still helps. A catch pays his loot. If every attempt escapes, he goes back to his stove and needs a new cook-off (normal pillage rules on each escape).
5. **Lose** and the plated dishes are spent, and that chef can't be challenged again for 15 hunts.

**Challenge Spoons (eddy, 5 Dec).** A challenge also needs a **Challenge Spoon**, spent win or lose (it is spent when the challenge starts, before any dish is plated). Spoons come only from tickets: 1 for every 4th ticket served (draft), carry cap 3, never sold. The boss challenge takes 2 spoons. So a cook-off needs three things: the cooking level, no 15-hunt wait running for that chef, and a spoon. Tickets stay the heart of the loop, since they pay XP, gold and the spoons.

### Mini bosses weaken the boss (decided by eddy, 5 Dec)

Each **different** mini boss caught at least once cuts the boss's power for good, and the harder chefs cut more. All five together are the full **80%**, so the boss is never a sure catch. The Kitchen screen shows the five chef portraits under the boss, greyed until caught, each with its cut.

| Mini boss (in challenge order) | Challenge from cooking level | Power (draft) | Catch with the Ember Pan (draft) | Boss cut |
| --- | --- | --- | --- | --- |
| Ladleby Brothwell, the Saucier | 2 | 5,000 | about 43% | 8% |
| Tilda Sugarsnap, the Pastry Hand | 3 | 6,500 | about 37% | 12% |
| Grubb Spitturn, the Roastmaster | 4 | 8,000 | about 32% | 16% |
| Pepperina Snuffwick, the Spice Keeper | 5 | 10,000 | about 27% | 20% |
| Old Frostfin, the Cold-Store Keeper | 6 | 12,500 (weak to Hearthfire x2) | about 29% | 24% |

Harder chefs are harder twice over: their cook-off score bands are higher (see Cook-offs) and they have more power to catch. Catch chances are the Ember Pan on the Yule Log Base, before luck and dish bait.

**Draft boss numbers:** Head Chef Sootsimmer at 22,000 power. With the Ember Pan on the Yule Log Base (3,750 against him):

| Mini bosses caught | Cut | Boss power | Catch chance (draft) |
| --- | --- | --- | --- |
| none | 0% | 22,000 | about 15% |
| Saucier, Pastry Hand | 20% | 17,600 | about 18% |
| the first three | 36% | 14,080 | about 21% |
| the first four | 56% | 9,680 | about 28% |
| all five (the 80% cap) | 80% | 4,400 | about 46% |

With the Hearthfire Range at the cap it is about 59%, never near the 98% ceiling. Repeat boss hunts after the first catch keep the cut. A player can rush the boss at cooking level 7, or catch the hard chefs first for the big cuts.

### How it fits the existing systems

| System | Plan |
| --- | --- |
| Allure | Dish bait gives the area's high Allure; rares and the uncommon carry the recipe pages |
| Boss Duel | Not offered in the Kitchens: cook-offs are the only way to meet the chefs. `duelStake` stays undefined (0), so the card is never drawn there |
| Cheer Meter | The cook-off is not a hunt, so boons don't change course scores. The catch hunts after a win are normal hunts, so boons count. Draft extra: plating a Perfect dish adds 1 Cheer pip, at most once every 5 hunts. Cheer still resets on travel |
| Santa's trust | Per area, as always. Tickets add 2 trust each; the perks are unchanged |
| Elf Guilds | Tinkers get a Hearthfire bench with two masters. Curio Society (more ingredient drops) and Lantern Watch (more rares, so more recipe pages) work unchanged. Provisioners' "keep push bait on a miss" keeps dish portions, since they are the push bait. Guild contracts for the Kitchens can come later |
| Economy | A side area, about 70% of Stables gold per catch, plus ticket gold. Dish bait costs ingredients and time instead of shop gold, so pushing here is cheap in gold but slow; the balance check needs a Kitchen row that values a portion by its ingredients |
| Pillage | Normal rules. An escaping chef can take dish portions like any push bait |
| Achievements | Draft: First Plate, Perfect Ten (10 Perfect plates), Full Rail (serve 100 tickets), Clean Sweep (win a cook-off 3 to 0), Kitchen Brigade (all five chefs), Head of the Kitchen (the boss), and a secret one for burning a 5-star dish |

### Pacing target

A side detour at rank 4 that pays off: about 150 hunts to the first mini boss, about 800 to 1,200 to the boss with all five chefs, so the Kitchens roughly double the time spent in rank 4 for players who take them. The simulator bot needs a kitchen policy (fill slots with the best recipe for open tickets, plate on the first Perfect tick, plan cook-off and banquet successions with staggered starts, challenge as soon as the level, slots and a spoon allow, hardest unlocked chef first) and reports for hunts to each chef, hunts to the boss, cooking level at rank 5, and how often it burns or overcooks with one tap per hunt.

### Decided by eddy (5 Dec 2026)

1. **Cooking time:** heat ticks; a catch adds 3, an escape takes 1 away.
2. **Doneness:** the plating window.
3. **Mini boss cut:** a cut per different mini boss; harder chefs cut more (8, 12, 16, 20, 24%, total 80%) and are harder to beat.
4. **Hunts after a cook-off win:** 2.
5. **Cook-off gate:** cooking level, a 15-hunt wait after a loss, and a Challenge Spoon from tickets.
7. **Several slots:** one plate per hunt, flare-ups and smoke are in; no extra rewards (no Kitchen Rhythm, no banquet bonus). Higher chefs and banquets need several dishes plated in succession (chefs 1, 1, 2, 2, 3, 4 per course; banquets of 2 to 4 dishes, see the ramp table). Slots 2 to 4 are earned from the Pastry Hand, the Spice Keeper and Old Frostfin, not bought.
6. **Hearthfire later:** a Kitchens-only type for now.

8. **Banquets:** mandatory and frequent: one is always on the rail from cooking level 4 (6 Dec, was 3) and every level-up from 4 needs one. The kitchen gets harder toward the boss (bigger banquets, tighter gaps, quality rules, Kitchen Rush, more flare-ups; the Perfect window no longer widens).

Still open: the draft numbers in this section: every price, power, cook time, XP step and score band; the 1-in-4 spoon rate; and whether the boss challenge should take 2 spoons.

### Build plan (when eddy says go)

1. **Content and engine:** the Hearthfire type and bench, the Kitchens with its 11 elves, ingredients, recipe pages, two traps with masters, the `kitchen` objective (slots, ticks, plating, tickets, cooking level) in `src/engine/kitchen.ts`, dishes as bait with star fx, cook-offs as an action that opens a short run of chef-only hunts, and the boss power cut.
2. **UI:** a Kitchen panel on the Hunt screen (slots with tick bars and the Perfect zone, the ticket rail), a Cook sheet (slot, recipe, ingredients), a Cook-off sheet (three courses revealed one at a time, with judges' wishes), a recipe book, cooking level on the profile, the Hearthfire medal. The UI canvas gets these screens in the build PR.
3. **Simulator and balance:** the bot's kitchen policy, the reports above, a Kitchen row in `npm run balance`, and boss checks with 0, 3 and 5 mini bosses.
4. **Art:** 11 elf portraits, 2 traps, the medal, about 15 dish pictures, ingredient icons and the banner, through the ChatGPT art flow.

## Parked ideas (eddy, 26 Nov 2026: not now)

Proposed in the "new mechanics" thread and parked. Revisit after random events are playtested.

1. **Naughty List Ledger:** per-elf catch counts with small milestone perks, and a server-wide Scrinch's Hex meter that all friends fill together for a boosted-drops event. Medium effort.
2. **Gifts and trading between friends:** send bait, charms or parts; a shared Santa's Sack gold sink. Small to medium.
3. **Hex Streaks:** catch streaks raise gold and points multipliers; an escape breaks them; bank for a bonus. Small.
4. **Elf Moods:** each location rotates a mood (Sleepy, Frenzied) that shifts the elf table so the player swaps gear. Medium.
5. **Cocoa Cheer:** catches brew cocoa, spent to turn one escape into a catch or boost a trap. Small.
6. **Trap Tinkering:** upgrade slots on traps and bases. Medium to large.
7. **Daily Naughty Tip-Off:** one named wanted rare elf per day with a bounty. Small to medium.

The first idea (replace the attraction roll where no elf takes the bait) is tracked separately.

## Still to sort out

- [ ] A domain on Cloudflare for the friends' address (or choose Tailscale), needed at milestone 4.
- [ ] Make the GitHub package public, or give the NAS a read token (Deployment guide part 1).

## Art reference

Every picture in the game lives in `src/client/public/art/` and is served at `/art/...`. The first set is original vector art (SVG) drawn in code by `scripts/art/`, in one house style. Any file can be swapped for a hand-made or AI-generated image without touching game code.

The generated SVGs have been replaced by custom AI-generated WebP pictures for every slot except `icons` (see the Custom art progress section below). The tables below still describe the sizes each picture is resized to.

#### Naming rule

```
src/client/public/art/<slot>/<id>.<ext>
```

- **slot** is the kind of picture (table below) and is also the folder name.
- **id** is the game-data id from `content/*.json` (for example `jack_in_the_box`, `crumb_elf`, `cookie_pantry`), so the game finds a picture by the same key it already uses for the thing itself. Pictures that are not game data use the fixed ids in the table.
- **ext** is `svg` for the generated art. A replacement may be `png`, `webp`, `jpg`, `avif` or `gif`.
- Ids are lower case `snake_case`. An id that starts with `_` is a special state, not game data (`imps/_locked`).

`src/client/public/art/manifest.json` lists every picture: `id`, `slot`, `file`, `width`, `height`, `transparent`, `source` (`generated` or `custom`), a one-line `description` and a `prompt` you can paste into an image tool to make a new version. Some entries carry extra fields, listed below. The UI should read paths from the manifest rather than build them, so a `png` replacement just works.

#### Slots

| Slot (folder) | Ids | Size (px) | Background | Used on |
| --- | --- | --- | --- | --- |
| `brand` | `icon`, `key_art` | icon 1024×1024; key art 1170×1290 | Filled | Top strip and login (icon); login screen, full bleed (key art) |
| `traps` | trap ids | 600×450 | Transparent | Hunt screen, Arsenal, Emporium, Workshop. Drawn **on top of** the base |
| `bases` | base ids | 600×450 | Transparent | Same places, drawn **under** the trap |
| `baits` | bait ids | 512×512 | Transparent | Thumbnails everywhere |
| `charms` | charm ids | 512×512 | Transparent | Thumbnails everywhere |
| `materials` | material ids | 512×512 | Transparent | Workshop ingredients, loot lines |
| `trap_types` | `clockwork`, `starlight`, `frost` | 256×256 | Transparent corners | Trap type badges, elf weakness hints |
| `locations` | location ids | 1170×470 (5:2) | Filled | Hunt screen banner; crop with `object-fit: cover` for Travel list thumbnails |
| `map` | `lair_map` | 1600×900 (16:9) | Filled | Travel map. Entry has `pins`: `{ "<location id>": { "x", "y" } }` in map pixels |
| `imps` | elf ids (the slot keeps its old name), plus `_locked` | 512×512 | Filled card | Naughty List grid, elf file, hunt log. `_locked` is the "?" card for elves not caught yet. Entries have `tier` and `location` |
| `ranks` | `rank_<number>` (`rank_1` … `rank_5`) | 256×256 | Transparent | Top bar rank thumbnail, rank-up, How to play |
| `icons` | `nav_*`, `menu_*`, `stat_*` (below) | 24×24 | Transparent | Bottom nav, More menu, stat labels |
| `howto` | `hunt`, `attraction`, `power`, `luck`, `trap_types`, `loot`, `pillage`, `ranks` | 640×360 | Filled | How to play page, one per section |

Icons: `nav_hunt`, `nav_naughty_list`, `nav_emporium`, `nav_workshop`, `nav_more`, `menu_travel`, `menu_hunters`, `menu_stats`, `menu_howto`, `menu_settings`, `menu_admin`, `menu_account`, `menu_logout`, `stat_gold`, `stat_points`, `stat_power`, `stat_luck`, `stat_attraction`, `stat_catch`. They are line icons drawn in `currentColor`, so to colour them with the text, inline them or use them as a CSS `mask-image`; as a plain `<img>` they draw in black.

**Layering traps and bases:** both share one 600×450 canvas. The base's top surface and the trap's bottom are both at y = 340, so stacking the two images at the same size and position puts the trap on the base. Keep that line when you replace either one. Trap and base entries carry `layer` (`trap` or `base`).

#### Replacing a picture

1. Make the new image at the size in the table (bigger is fine if the aspect ratio matches). The manifest `prompt` gives the subject, framing and house style.
2. Save it next to the old one with the same name and your extension, for example `art/imps/crumb_elf.png`. You can delete the old `.svg` or leave it.
3. Run `npm run art`. It sees the custom file, points the manifest at it and marks it `"source": "custom"`. It never overwrites a custom file.

You can also edit or replace an `.svg` directly: the generator only overwrites SVGs that still contain the `generated-by: scripts/art` comment, so remove that line from a hand-edited SVG to keep it.

#### Regenerating the vector art

- `npm run art` writes any missing or changed generated SVGs and rebuilds the manifest.
- `npm run art -- --force` rewrites every generated SVG (custom files are still kept).
- Drawings live in `scripts/art/`: `items.ts` (traps, bases, baits, charms, materials, trap types), `imps.ts` (portraits), `world.ts` (icon, key art, locations, map), `ui.ts` (ranks, icons, How to play). Shared palette and helpers are in `lib.ts`.
- Adding a new trap, elf, location or rank to `content/` needs a drawing (or a custom file) and a manifest entry: `npm run art` stops with a message naming the missing id, and `npm test` fails until the manifest covers it.

#### House style

Flat storybook shapes with a thick dark-brown outline (`#2b1d14`), the UI palette (pine `#0f3d2e`, berry red `#b3261e`, gold `#e9c46a`, cream `#fdf8ef`), small white highlights, no text in pictures except the How-to-play diagrams. Hexed-elf portraits share one head shape with pointed ears, a pointed cap in the room's colour and a soot smudge from the hex (the Gingerbread Rascal, General Grimbolt and Cinderhoof have their own shapes); each lair room has its own cap colour and background, and the frame shows tier: plain (common), gold (rare), silver (mini boss), red and gold with stars (boss). All art is original to this game.

### Custom art progress

Tracks the pass replacing the generated SVG art (from PR #10) with custom
AI-generated pictures, asset by asset. See [Art reference](#art-reference) for the naming
rule and how a replacement picture is picked up, and
[Art](#art) for the overall art section.

Icons (`icons` slot: `nav_*`, `menu_*`, `stat_*`, 19 total) are **not** being
regenerated — they're plain single-colour shapes the SVG generator already
does well.

How these are generated (tools, prompts, transparency via `rembg`, Gemini's
daily quota): see the `gemini-art-generation` project memory.

##### Done (26 Nov 2026)

All 97 pictures outside the icons are custom art, imported from eddy's downloaded set (one file per id): 29 elf portraits (`imps` slot, incl. `_locked`), 9 traps, 11 bases, 7 baits, 3 charms, 13 materials, 4 trap types, 5 ranks, 5 locations, `lair_map`, `icon`, `key_art` and 8 how-to-play pictures. They are resized to the slot sizes in [Art reference](#art-reference) and saved as WebP; traps, bases, baits, charms and materials are transparent, and the trap type and rank badges had their flat background removed. The old generated SVGs for those ids were deleted.

Icons (`icons` slot, 19) stay generated SVG.

##### Done (28 Nov 2026)

The 13 pictures that were still generated SVG placeholders are now custom ChatGPT art (3D Disney/Pixar-like, transparent, made in batches of 3 per prompt): 7 baits (`glitter_gumdrop`, `honey_lozenge`, `gingersnap`, `hay_biscuit`, `spiced_honey_drop`, `pantry_crumbs`, `gilded_cocoa`) 3 Cheer charms (`cheer_bauble`, `gold_star_cheer_charm`, `tinsel_cheer_charm`), the Steam Pearl material, the Tidepool Pail trap (600x450, same ground line as the other traps) and the Tide trap type badge (256x256 gold-rimmed teal medal). Each is cropped to its content, fitted into 512x512 with about 6% margin and saved as WebP; the SVGs were deleted and the manifest shows `custom`. No generated placeholders remain except the `icons` slot.

##### Done (2 Dec 2026, Act II art)

123 of the 144 Act II placeholder SVGs are now custom ChatGPT art (3D Disney/Pixar-like, generated one prompt at a time and saved as WebP): all 44 elf portraits, 10 traps, 5 bases, 9 charms, 19 baits, 30 materials, the rank 6 and 7 badges and the five Act II location banners (`brine_shelf`, `thermal_vents`, `chime_gallery`, `snowlight_playhouse`, `sunken_bell_vault`, cropped to 5:2). Traps and bases use the same canvas and ground line as the Act I set (trap bottom at y 372, bases bottom-anchored). Pictures that came back with a fake checkerboard background were regenerated.

**Still generated SVG (21 materials):** `crystal_tuning_fork`, `abyssal_pearl_dust`, `sunken_bronze`, `echoing_conch`, `sunken_compass`, `maelstrom_core`, `tide_silk_ribbon`, `resonant_bronze_shard`, `boiler_heart`, the eight `verse_*` cards, `drowned_lamp_glass`, `tideline_chart`, `trench_chart` and `abyss_chart`. They wait for ChatGPT's daily image limit to reset.

Each asset's `prompt` for regenerating it is in `art/manifest.json`. Older custom PNGs of the retired imps are in `art-archive/imps/`.

## Deployment guide (NAS)

These steps run the game on a UGREEN DXP4800 (UGOS Pro) with its Docker app. Part 1 and part 2 get it running on your home network. Part 3 is optional: it gives the game a public HTTPS address through Cloudflare. To play away from home over a VPN instead, see "Playing away from home over a VPN".

Button names can differ a little between UGOS versions. If a label doesn't match, look for the closest one.

#### Part 1: let the NAS download the game (once)

Every merge to `main` publishes the image `ghcr.io/cheesezilla/naughty-list:latest`. GitHub makes new packages private, so the NAS can't download it yet. Pick one of these:

- **Make the package public (simplest).** On GitHub, go to your profile, open **Packages**, then **naughty-list**. Choose **Package settings**, then **Change visibility**, and set it to **Public**. Only the built game becomes public. The source code stays private.
- **Or keep it private.** Create a GitHub personal access token (classic) with only the `read:packages` scope. In the UGOS Docker app, open **Registry** (or **Image > Add registry**), add `ghcr.io`, and log in with your GitHub username and the token as the password.

#### Part 2: run it on the NAS

1. In **File Manager**, make sure there is a shared folder called `docker` on volume 1. Create it if it's missing. The game creates its own `naughty-list` folder inside it.
2. Open the **Docker** app, go to **Project** and choose **Create**.
3. Name the project `naughty-list`, and paste in the contents of [`compose.yaml`](../compose.yaml) from this repo.
4. Optional: `TZ=Asia/Singapore` sets the time zone for the server's log. Change it to yours if needed. The game uses port 8081 on the NAS. If that port is taken, change the left number, for example `"8090:8080"`.
5. Choose **Deploy** (or **Create and start**). The first start downloads about 60 MB.
6. Open `http://<your-NAS-address>:8081`, for example `http://192.168.1.50:8081`. You can find the address in UGOS under **Control Panel > Network**.
7. Create your account. The first account on a new server becomes the admin.

Saves live in `/volume1/docker/naughty-list/naughty-list.db`. Include that folder in your UGOS backups.

#### Playing away from home over a VPN

The game runs over plain `http://`. That's fine on your home network and over a VPN such as WireGuard, because the VPN already encrypts the traffic. Connect to the VPN, then open `http://<NAS-address>:8081`, for example `http://192.168.50.156:8081`. Friends who want to play need their own WireGuard profile on your VPN.

Some browsers, especially Chrome on phones, try `https://` first and then show a warning or an error. If that happens, type the address with `http://` in full. If it still switches to `https://`, turn off **Always use secure connections** in Chrome's **Settings > Privacy and security**.

Send friends the address privately. They tap **Create account** on the login screen. Once everyone has joined, turn off **Allow new accounts** under **More > Admin**.

#### Part 3 (optional): public HTTPS address with Cloudflare

A Cloudflare Tunnel gives the game a public `https://` address without opening any ports on your router. You need a free Cloudflare account and a domain whose DNS is managed by Cloudflare.

1. In the Cloudflare dashboard, open **Zero Trust**, then **Networks > Tunnels**, and choose **Create a tunnel**.
2. Choose **Cloudflared**, name the tunnel `naughty-list`, and choose **Docker** as the environment. Copy the long token from the command shown. It's the part after `--token`.
3. Under **Public hostname**, add one:
   - Subdomain: for example `naughtylist`
   - Domain: your domain
   - Service: type **HTTP**, URL `naughty-list:8080`
4. In the UGOS Docker app, edit the `naughty-list` project. Remove the `#` from the `cloudflared` lines at the bottom of the compose file, paste your token in place of `paste-your-token-here`, and redeploy.
5. Open `https://naughtylist.<your-domain>`. Share that address with friends so they can create accounts, then turn off **Allow new accounts** under **More > Admin** once everyone has joined.

Tailscale is an alternative if you'd rather keep the game off the public internet. Every friend then has to install Tailscale and join your network.

#### Updating to a new version

After a pull request is merged, wait for the **Docker image** check on GitHub to finish, which takes about 3 minutes. Then, in the UGOS Docker app:

1. Open **Image**, find `ghcr.io/cheesezilla/naughty-list`, and pull or update `latest`.
2. Open **Project > naughty-list** and redeploy, or stop and start it.

Saves are kept, because they live in the shared folder rather than in the container.

Merging `integration` into `main` is a release. When the version in `package.json` is new, the same build also publishes a numbered image (for example `1.0.0`), `ghcr.io/cheesezilla/naughty-list:1.0.0`. Use that tag in the compose file to stay on one version or to roll back. See [RELEASING.md](#releasing) for how releases are made.

##### Trying a pull request before it is merged

Every pull request also publishes a test image tagged `pr-<number>`, for example `ghcr.io/cheesezilla/naughty-list:pr-11`. To try it on the NAS:

1. Back up the save first: copy `/volume1/docker/naughty-list` (with the game stopped) to somewhere safe. A newer version may upgrade the save, and an older version might not read it afterwards.
2. In **Project > naughty-list**, edit the compose file and change the image line to `ghcr.io/cheesezilla/naughty-list:pr-11`. Save and redeploy.
3. When the pull request is merged, change the line back to `:latest`, pull `latest` and redeploy.

##### A second NAS project for the integration branch

The `integration` branch is a test branch that threads can push to directly, without a pull request, so you can try changes straight away. Every push to it publishes the image `ghcr.io/cheesezilla/naughty-list:integration`. `main` stays pull-request only, and the main project keeps pulling `:latest`.

Create a second project in the UGOS Docker app named `naughty-list-test` and paste this. It uses a different container name, host port and save folder, so it never shares a database with the main project:

```yaml
services:
  naughty-list-test:
    image: ghcr.io/cheesezilla/naughty-list:integration
    container_name: naughty-list-test
    ports:
      - "8082:8080"   # main project uses 8081
    volumes:
      - /volume1/docker/naughty-list-test:/data   # separate save folder
    environment:
      - TZ=Asia/Singapore
      - COOKIE_NAME=nl_session_test   # own login cookie, see below
    restart: unless-stopped
```

**Separate logins (28 Nov 2026).** Browsers share cookies across ports on the same host, so two deployments on one NAS used to log each other out. The session cookie name is now the `COOKIE_NAME` environment variable and defaults to `nl_session`, so the main project keeps its name and nobody is logged out. Give every other deployment on the same host its own name (the test project uses `nl_session_test`), not the port number: a name set in compose stays correct if the port changes. Players on 8082 log in once more after this change.

Open `http://<your-NAS-address>:8082`. To get the newest integration build, pull the image and redeploy the project. The test save starts empty, and you can delete `/volume1/docker/naughty-list-test` any time to start fresh. When integration work is ready, a pull request merges it into `main`.

#### Troubleshooting

| Problem | Fix |
| --- | --- |
| Pulling the image fails with "denied" or "not found" | The package is still private. See part 1. |
| The page doesn't load | Check the container is running in **Container**. Open its log, which should end with `Server listening at http://0.0.0.0:8080`. Check that the port in the address matches the left number in `ports`. |
| The log says `unable to open database file`, or the container keeps restarting | Update to the latest image, which fixes most cases by itself and otherwise prints what is wrong. Check that `volumes` maps the folder `/volume1/docker/naughty-list` to `/data`, not a single file. If `naughty-list.db` on the NAS is a folder, delete it and redeploy. |
| The log says it can't write to the save folder | Make sure `/volume1/docker` exists. The container fixes folder ownership itself on start, so redeploying usually clears this. |
| Friends get a Cloudflare error page | Check the `naughty-list-tunnel` container is running and its log shows a connection. Check the public hostname's service is `http://naughty-list:8080`. |
| You forgot the admin password | Stop the project, move `naughty-list.db` somewhere safe, and start again. This creates a fresh game. Password reset comes in a later version. |

## Releasing

A release is **merging `integration` into `main` and deploying `main` on the NAS**. Everything else happens by itself.

Versions follow [Semantic Versioning](https://semver.org/): `MAJOR.MINOR.PATCH`, with the current one in `package.json`.

| Bump | When | Example |
| --- | --- | --- |
| **MAJOR** | A change that restarts or breaks saves, or rebuilds the core loop | 2.0.0 |
| **MINOR** | New content, features or balance changes players will notice | 1.1.0 |
| **PATCH** | Bug fixes, wording, art and UI polish with no rule changes | 1.0.1 |

#### Before the integration → main PR

Do these on `integration` (a normal pull request into it, or the release PR itself):

1. Bump `version` in `package.json` and the root entries of `package-lock.json`.
2. In `CHANGELOG.md`, rename `## [Unreleased]` to `## [X.Y.Z] - date` (plus a new empty `[Unreleased]` above it and the compare links at the bottom). Write for players.
3. Add the same notes to the top of `content/releases.json` (newest first). This is the **What's new** popup, shown once to every player after an update, and the **More > What's new** screen. A test fails if its first version differs from `package.json` or is missing from `CHANGELOG.md`.
4. Add a `docs/DEVELOPER_NOTES.md` changelog row.

Between releases, add a line under `[Unreleased]` in every pull request that players would notice.

#### What happens when `integration` is merged into `main`

The **Docker image** workflow runs on the `main` push:

- publishes `ghcr.io/cheesezilla/naughty-list:latest` (the image the NAS pulls),
- if `package.json` has a version with no git tag yet, it also publishes `:X.Y.Z` and `:X.Y`, then creates the tag `vX.Y.Z` and a GitHub Release using that version's `CHANGELOG.md` section as the notes. If the section is missing, the release step fails: fix the changelog on `main` and re-run the workflow.
- a push to `main` with the same version as before only refreshes `:latest`, so the version tag is never overwritten.

`/api/health` shows the running version: `X.Y.Z` for a release image, the commit for other images.

#### Deploying on the NAS

After the workflow finishes (about 3 minutes), pull `latest` and redeploy the project, as in [the deployment guide](#updating-to-a-new-version). The first time each player opens the game after the update, they see the What's new popup.

To stay on a version or roll back, set the image line to `ghcr.io/cheesezilla/naughty-list:1.0.0`. Newer versions upgrade saves in place and older ones may not read them, so copy `/volume1/docker/naughty-list` first.

## Changelog

| Date | PR | Change |
| 2026-12-09 | this PR | **Release 1.3.2 (eddy).** Patch release: Kitchens dish-leaves-stove confirmation, kitchen rows in the hunt log, stove slots named in heat notes (PR 177). Version bump, CHANGELOG section, What's new notes in `content/releases.json`, README. Merged `main` (1.3.1) into `integration` first. No game numbers changed. |
| 2026-12-08 | this PR | **Release 1.3.1 (eddy).** Patch release: Kitchens objective box redesign, the "How does this work?" sheet and the banquet skip button (PR 175). Version bump, CHANGELOG section, What's new notes in `content/releases.json`, README. Merged `main` (1.3.0) into `integration` first. No game numbers changed. |
| 2026-12-08 | this PR | **Kitchens objective box redesign (eddy).**  The heat rules line moved into a "How does this work?" sheet. The Kitchen panel now separates the two things clearly: a dark **Cooking slots** header with numbered stove rows (empty stoves dashed), and a gold **Order tickets** header with paper-style tickets labelled ORDER TICKET (banquet tickets are orange, labelled BANQUET TICKET, with progress dots). Above both: a Challenge Spoon chip, a Next spoon counter and a Your goal line that says what to do now. A banquet can be skipped from the rail when you have 0 spoons (the engine already allowed it). UI only: no numbers changed. UI canvas artboard Hearthfire Kitchens updated |
| 2026-12-08 | this PR | **Release 1.3.0 (eddy).** Hearthfire Kitchens (PRs 165-173) ships as a minor release: version bump, CHANGELOG section, What's new notes in `content/releases.json`, README. Merged `main` (1.2.2) into `integration` first. No game numbers changed. |
| 2026-12-07 | this PR | **Hearthfire Kitchens art (eddy).** All custom: Cast-Iron Ember Pan and Hearthfire Range, the kitchen banner, 11 elf and chef portraits (full body, made from each elf's backstory with the approved Dough Pincher as the style reference), the Hearthfire badge, Burnt Crust and 15 dish pictures. New `dishes` art slot (`npm run art` adds one entry per recipe), dish thumbnails in the recipe, cook and pot lists, dish baits wear their dish's picture, and the kitchen panel uses the Hearthfire badge. The art prompts are in the project's `art-prompts/all-artwork-prompt.txt` (full-body rule, new method). The old generated SVGs for these ids were deleted. |
| 2026-12-07 | this PR | **Kitchens cook-off flow (eddy).** While a cook-off is on, the objective box hides the ticket rail (it stays hidden while a chef is out for his boss hunt) and prompts you to cook and plate the course dish; ticket serves, ticket plates and banquet plates are refused during a cook-off; a finished dish can go to the cook-off or be kept as bait; new `abandon` action ends a cook-off with no spoon refund and no wait; each cooked dish keeps at most 3 bait portions (`PORTION_CAP`). Spoons unchanged: 1 per 4 tickets, cap 3, chef 1, Head Chef 2, skip 1. |
| 2026-12-06 | this PR | **Hearthfire Kitchens built (eddy).** New Hearthfire type, the optional rank 4 side area with 11 elves, ingredients and recipe pages, cooking slots with heat ticks and plating, the ticket rail, mandatory banquets and cooking level, cook-offs against 5 chefs and the Head Chef (boss cut up to 80%), dishes as bait, two traps (Cast-Iron Ember Pan, Hearthfire Range), a Tinkers Hearthfire bench, `npm run simulate:kitchen` and Kitchens rows in `npm run balance`. Art is placeholder SVG for now. Boss challenge costs 2 spoons, 1 spoon per 4 tickets |
| 2026-12-06 | this PR | **Cooking area: no free ticket skips (eddy).** The free bin (10-hunt wait) is gone: skipping a regular ticket costs 1 Challenge Spoon, banquets can never be skipped, and the rail only posts tickets the player can fill (known recipe, within star tier, Kitchens ingredients). Plan only |
| 2026-12-05 | this PR | **Cooking area: mandatory banquets and a difficulty ramp (eddy).** From cooking level 3 a banquet is always on the rail (no binning) and every level-up needs one, so levels 4, 7 and 9 need the Pastry Hand, Spice Keeper and Old Frostfin caught. A failed banquet spends its dishes and locks for 10 hunts. The kitchen tightens with cooking level: banquet size 2 to 4, pass gap 2 to 1 hunt, quality rules, Kitchen Rush (commons x1.1 to x1.3), flare-ups 25% to 40%; the Perfect window stays at 4 ticks. Plan only |
| 2026-12-05 | this PR | **Cooking area: forced slot upgrades (eddy).** Kitchen Rhythm and the banquet bonus rewards dropped. Slots 2 to 4 earned from the Pastry Hand, Spice Keeper and Old Frostfin, never bought. Cook-offs are served live: each course needs 1, 1, 2, 2, 3 or 4 fresh dishes (by chef) plated in succession, each within 2 hunts, so higher chefs need more slots. Banquet tickets from cooking level 5 (2, 3, 4 dishes) pay normal ticket rewards only; banquet milestones for levels 6, 8, 10 suggested. One plate per hunt (no level 8 perk), flare-ups and smoke kept. Plan only |
| 2026-12-05 | this PR | **Cooking area: running several slots (proposal).** One plate per hunt (two at cooking level 8), flare-ups on escapes with 3+ busy slots, a Kitchen Rhythm streak for Perfect plates (+10% ticket gold and XP each, up to +100%), Banquet tickets with 3 slots (three Perfect courses plated within 3 hunts: a Challenge Spoon and big rewards), and Smoke after a burnt dish (other slots run hot, fewer rares for 5 hunts). Hearth load (shorter windows per slot) listed as optional. Plan only |
| 2026-12-05 | this PR | **Cooking area: eddy's picks.** Heat ticks: a catch adds 3, an escape takes 1 away (cook times retuned to 8, 10, 15, 20, 28 ticks); plating window decides doneness (Perfect window 4 ticks at level 1, so one catch can't skip it); each different mini boss cuts the boss's power by 8, 12, 16, 20 or 24% (harder chefs cut more and have more power), 80% in all; 2 chef-only hunts after a cook-off win; cook-offs also need a Challenge Spoon (1 per 4 tickets, boss takes 2); Hearthfire stays Kitchens-only. Plan only |
| 2026-12-05 | this PR | **Cooking area plan, second draft (eddy).** The Hearthfire Kitchens become an optional side area at rank 4 with no other requirement, with a new power type, Hearthfire (Cast-Iron Ember Pan in the shop, Hearthfire Range earned from the boss, a Hearthfire Tinkers bench). Ingredients and recipe pages drop from hunts; cooking slots (1, upgradable to 4); cook times in heat ticks; a plating window decides undercooked, perfect, overcooked or burnt; 3 open tickets level up cooking (star tiers unlock at levels 1, 3, 5, 7, 9); dishes are the push bait; three-course cook-offs are the only way to meet the 5 mini bosses and the boss, and each mini boss caught cuts the boss's power by 16%, up to 80%. Six picks for eddy. Replaces the first draft (rank 6, Frost home, Dinner Service Renown). Plan only, no game code or numbers changed |
| 2026-12-05 | this PR | **Cooking area plan (eddy).** New plan section for the Hearthfire Kitchens: ingredients dropped by hunts in three grades, a global cooking skill (levels 1 to 10) that raises dish stars, dishes as the area's push bait, Dinner Service Renown as the local objective, and a cook-off boss (three judged courses fluster the chef, then a normal catch). Six picks for eddy with recommendations. Plan only, no game code or numbers changed |
| 2026-12-06 | this PR | **Kitchens fix after eddy's playtest.** The first banquet moved from cooking level 3 to 4 (a banquet needs 2 pots and slot 2 comes from the Pastry Hand, who needs level 3, so level 3 was a soft-lock). Ladleby's band 40-55 → 36-51 and Tilda's 50-65 → 44-59 (a Perfect starter dish at level 3 now beats Ladleby about 70% of the time). The rail now holds one regular ticket instead of three (eddy), with the banquet beside it. Balance flags unchanged (67). |
| 2026-12-03 | this PR | **Boss lures are safe from pillage (eddy).** Bait pillage is unchanged (boss 3 to 5, 50% saved for bought or earned bait), but when the armed bait is a boss lure an escaping boss takes at most 1, with a 15% chance (new optional pillage field `lureChance` on the boss tier and General Grimbolt). Before, a 5-lure stack gave about 2.1 attempts at a 25% catch rate (3.0 with no bait theft); now about 2.9. Mini bosses, gold and points pillage unchanged |
| 2026-12-03 | this PR | **Wiki trap pictures (eddy).** The wiki Traps table now shows every trap's picture and covers all 20 traps (Act II traps added; Carol Horn luck corrected to 1), and a master trap table with pictures follows the Master traps text. Masters reuse their base trap's art. Docs only, no game numbers changed |
| 2026-12-03 | this PR | **Commodore Gleamtusk portrait swapped in (eddy).** The hand-made SVG narwhal placeholder (`imps/admiral_brimwake.svg`) is replaced by eddy's ChatGPT portrait (`imps/admiral_brimwake.webp`, square 512 WebP); manifest path updated. Art only, no numbers changed. |
| 2026-12-04 | this PR | **Release 1.2.2.** `package.json` and lockfile bumped; `CHANGELOG.md`, `content/releases.json` and the README What's new carry the 1.2.2 notes (everything on `integration` since 1.2.1: boss lure pillage cap, PR 163). No game numbers changed in this PR |
| 2026-12-03 | this PR | **Release 1.2.1.** `package.json` and lockfile bumped; `CHANGELOG.md`, `content/releases.json` and the README What's new carry the 1.2.1 notes (everything on `integration` since 1.2.0: Commodore Gleamtusk portrait, Sunken Vault renames, chartable Bell Chambers, boss key wording, wiki trap pictures). No game numbers changed in this PR |
| 2026-12-02 | this PR | **Release 1.2.0.** `package.json` and lockfile bumped; `CHANGELOG.md`, `content/releases.json` and the README What's new carry the 1.2.0 notes (everything on `integration` since 1.1.2: Act II areas, Playhouse setlists, Sunken Bell dives and Air Modules, Elf Guilds, new bosses). Commodore Gleamtusk keeps an SVG placeholder portrait until the next minor version. No game numbers changed in this PR |
| 2026-12-02 | this PR | **Vault resting tidy (eddy).** While resting at the Landing the depth pick buttons and the "Choose a depth" prompt are hidden; the "Rest N more hunts before the next dive." line is now its own bold red line. |
| --- | --- | --- |
| 2026-12-02 | this PR | **Thermal Vents boss redesign (eddy).** Chief Scaldwick is now Baron Slagfrost, a hexed snowman made of magma. Only his name, flavour text, the Cinder-Lure, Boiler Heart and Boilerheart Geyser texts and his art prompt changed; the id `chief_scaldwick` and every number are unchanged, so saves are safe. His portrait (`imps/chief_scaldwick`) is marked for regeneration in the art prompts progress file. |
| 2026-12-02 | this PR | **Sunken dive picks restyled (eddy).** The depth and leg pick buttons in the Sunken Bell-Vault objective box are solid red boxes with a darker edge and a press effect instead of dashed outlines (`.order-slots.dive-picks`); disabled picks fade to pale red. UI only, no rules or numbers changed |
| 2026-12-02 | this PR | **Tidy objective boxes (eddy).** The Act II objective boxes keep only the tracker; the "Now prowling" and "Also here, in other phases" lists, the Playhouse verse rules and the Vault's Admiral lure line moved into the area's "How does this work?" sheet (`PhaseInfo`). Vault dive boxes show a red "Choose a depth" / "Choose a leg" prompt above the selection buttons. UI only, no balance change. UI canvas updated |
| 2026-12-02 | this PR | **Commodore Gleamtusk, narwhal commodore (eddy).** The Vault boss Commander Brimwake (the penguin) becomes Commodore Gleamtusk, a narwhal with a spiral tusk, renamed everywhere (content, flavour, UI hint, wiki, balance notes, art prompts). Id `admiral_brimwake`, stats and loot unchanged, so saves are safe. New art prompt in the Act II prompt list; his portrait needs regenerating. | Built on `integration` |
| 2026-12-02 | #151 | **Commander Brimwake, penguin commander (eddy).** Commander Brimwake, the Sunken Bell-Vault boss, is reimagined as an emperor penguin commander of the cold seas (renamed Commander Brimwake; Undertow stays an Admiral). New tagline, description, backstory and rumour; id `admiral_brimwake` and every number unchanged, so saves are safe. New art prompt in the Act II prompt list; his portrait needs regenerating. | Built on `integration` |
| 2026-12-02 | this PR | **Boss portraits swapped in (eddy).** New ChatGPT portraits for Lady Rime-Tide (`lady_rime_tide`, ice-cave elf sorceress), Dame Featherfrost (`cantor_frostnote`, snowy owl diva) and Baron Slagfrost (`chief_scaldwick`, magma snowman), cropped to square 512 WebP. The regeneration flags for Slagfrost and Featherfrost are cleared; Commodore Gleamtusk gets a hand-made SVG narwhal placeholder (`imps/admiral_brimwake.svg`) until his ChatGPT portrait is generated. Art only, no numbers changed. |
| 2026-12-02 | this PR | **Dame Featherfrost, snowy owl diva (eddy).** The Chime Gallery boss (Maestro Hornsby, PR 152) becomes Dame Featherfrost, a grand snowy owl opera diva (female) with a rose-magenta collar and brimstone-soot wingtips, the Gallery's first soprano. New tagline, description, backstory and rumour; Silver-Tongue Lozenge text, Wiki, story and balance reports renamed; id `cantor_frostnote` and every number unchanged, so saves are safe. Image 26 art prompt replaced; the portrait needs regenerating |
| 2026-12-02 | this PR | **Maestro Hornsby, nutcracker conductor (eddy).** Cantor Frostnote, the Chime Gallery boss, is reimagined as Maestro Hornsby, a grand old music-box nutcracker with a candy-cane baton and a clacking jaw, hexed and wound too tight. New tagline, description, backstory and rumour; Silver-Tongue Lozenge text, Wiki and How does this work text renamed; id `cantor_frostnote` and every number unchanged, so saves are safe. New Image 26 art prompt; the portrait needs regenerating |
| 2026-12-02 | this PR | **Snowlight Playhouse elves nerfed (eddy).** Commons, rares, the jackpot rare and the mini boss lose 43% power (Curtain Climber 20,500 to 11,700, Stage Whisperer 26,800 to 15,300, Spotlight Hog 33,200 to 18,900, Understudy Mumblesnow 33,000 to 18,800 and so on); Diva Glacianne stays at 80,000. Commons catch rate with the Sleigh-Bell Carillon + Chime-Bell Pedestal goes from 59.9% to 75.0% (+15 points) and with the Frost-Chime Cornet from 47.2% to 63.4%, by the catch formula (Hymn Gumdrop, no charm; no simulator run, so the Act II pacing figures were not re-measured). No balance flags added or removed. |
| 2026-12-02 | this PR | **Trap ladder follow-up (eddy).** Full Carols for a Grand Performance 26 to 20 (`grandAfter`). Whirlpool Bell 3,000 to 6,600 (master 8,910): about 5 points behind the Pail. Boilerheart Geyser 30,000 to 42,500 (master 57,375): +8 points at the Thermal Vents. The minimum-step rule is relaxed: `ladder-gap` no longer flags. Tuned with the catch formula only, no simulator run (Report 32 pacing numbers are from before this change). Guild-master-easy now also lists Slagfrost, Lady Rime-Tide and Cantor because the Geyser is stronger |
| 2026-12-01 | this PR | **Act II trap ladders (eddy).** Every step up the Tide, Carol and Starlight trap lines adds at least 10 points on commons in every phase, and elves get harder as the tide, pressure, billing or depth rises. Trap powers, all Act II elf powers, phase lifts (Rising Tide x1.25, High Tide x1.6, Pressurized x1.22, Critical Boil x1.35, Supporting x1.2, Headliner x1.45), Pail now the Brine Shelf's intended trap, `npm run balance` section 9 (`ladder` thresholds, `ladder-gap` and `ladder-climb` flags) and the report applies phase lifts to phase-only elves. Seal pacing: Tide 1,292 to 3,426, Carol 2,887 to 11,845 (Report 32). Details under Act II trap ladders |
| 2026-12-01 | this PR | **Rank 6 and 7 gates raised (eddy).** Bell-Warden 8,400,000 to 30,000,000 points and Abyssal Marshal 19,500,000 to 100,000,000, because the Vault at rank 5 brought rank 7 about 3,000 to 6,000 hunts sooner. Hand estimate, no simulation: the Vault pays roughly 3,700 points a hunt (about 11 million over about 3,000 hunts), so rank 6 should take roughly 7,000 more hunts and rank 7 roughly 17,000 beyond that (about 25,000 to 30,000 hunts in all). Simulator and balance check not rerun. |
| 2026-12-02 | this PR | **Harsher dives (eddy).** Escapes now cost more air than catches: a catch still costs 1, a miss costs `missAir` per route (Tide 3, Carol 2, both 2). Expected air per hunt at catch rate c is c + m(1-c), so at c = 0.6 Tide spends 2.2 and Carol 1.8: Tide's tank lasts about 18 hunts (was 40) and Carol's about 16 (was 24). To keep Carol from falling further behind, its tank went 24 to 28 and its miss cost is 1 lower, with scouting, Grottos x2.5 and Luck x1.25 kept; Luck also lifts Carol's catch rate, which lowers its air use again. Tide keeps free Currents and Tide power +15%. Formula-checked, no simulator run |
| 2026-12-03 | this PR | **Bell Chambers can be charted (eddy).** A Bell Chamber offer is Charted with 16% (`chamberChartChance`) and pays a find like a charted Wreck, so the higher-risk node (elves +30%) also has the better chart rate (Wreck stays 8%, a Chamber needs both routes and depth 3+). Charts are the main pacing lever for the Commodore's Flare, so flare time falls for divers who take Chambers; the simulator's diver rarely picks Chambers, so its numbers do not move. Balance check unchanged (no flag changes). The Vault's How does this work lines and the Vault panel text now name Bell Chambers as a chart source. Display names changed: the Admiral's Lair node is now Sunken Vault and the Admiral's Signal Flare is the Commodore's Flare (ids `lair` and `admirals_signal_flare` unchanged, so saves are safe). |
| 2026-12-02 | this PR | **Air Module tank upgrades and depth-scaled misses (eddy).** Because escapes now cost more air, the start tank is a level (40/55/70/85/100% of the route's air) bought at the Landing with Air Modules (0/3/8/23/58), a new carry-capped material (100) dropped by caught elves on a dive: 12/16/20/26/32/40% a catch by depth 1 to 6, x2 rares, x3 mini bosses and bosses; Wreck legs and Bell Chambers boost it, the dive bag holds it until you surface. Escapes cost more the deeper the leg (`missDepth` 0,0,1,1,2,3 extra). Costs are set so each level takes about twice the dives of the one before (2, 4, 8, 16 dives): modules per dive from a depth 1 start, Tide, catch rate 0.6 (0.5 on Wreck legs), a miss 3 plus the depth extra, legs of 5, are 0.74 / 1.08 / 1.44 / 1.91 plain and 2.16 / 3.2 / 4.4 / 5.32 on all-Wreck dives with the 16 / 22 / 28 / 34 air tanks; a half-Wreck mix gives about 1.45 / 2.1 / 2.9 / 3.6, so costs are 2 x 1.45 = 3, 4 x 2.1 = 8, 8 x 2.9 = 23 and 16 x 3.6 = 58 (92 in all); skipping Wreck legs takes up to about 3 times as many dives. Commodore Gleamtusk is now locked to a new Sunken Vault node (`lair`, depth 5 only via the new node field `to`, flare armed). The Vault's How does this work lines (`content/story.json`) now cover air costs, Air Modules and the Lair. Carol's full tank stays 28 with the cheaper miss. Formula-checked, no simulator run; the simulator's diver now starts with a small tank and does not upgrade, so its dive numbers will shift. UI: Vault panel shows tank level, share, next cost, the path and an Upgrade button; placeholder Air Module art
| 2026-12-01 | this PR | **Sunken Bell dives (eddy, Act II rework PR 3).** The Vault is rank 5, opened by the Sunken Bell Key (Baron Slagfrost's key now; the Carol route end boss drops it too once the Playhouse lands), no more Seals or Resonator. New `dive` objective (`src/engine/dive.ts`): air, legs of 5 hunts, node picks (Reef, Wreck, Grotto, Air Pocket, Current, Bell Chamber), salvage bag (`stowLoot`), blackout loss, Landing rest, permanent depths 1 to 5 (6 with both routes), Dive Attunement by route (Tide 40 air, 3 per miss and Tide traps +15%, Carol 28 air, 2 per miss, scouting, Grotto x2.5 and Luck x1.25, both: everything plus 75% kept). Undertow and Gleamtusk come only to the Brass Ship's Whistle (charted wreck, depth 2) and the Commodore's Flare (three charts). Starlight lamp line: Lighthouse Lantern, Pressure-Lamp, Choir-Lamp, Twin-Seal Star-Lamp with masters; new materials Boiler Heart, Gilded Baton, Drowned Lamp-Glass, three charts. Simulator dives and crafts the flare (Report 31). Balance flags 50 to 57 |
| 2026-12-01 | #135 | **Sunken Bell dives (eddy, Act II rework PR 3).** The Vault is rank 5, opened by the Sunken Bell Key (Baron Slagfrost's key now; the Carol route end boss drops it too once the Playhouse lands), no more Seals or Resonator. New `dive` objective (`src/engine/dive.ts`): air, legs of 5 hunts, node picks (Reef, Wreck, Grotto, Air Pocket, Current, Bell Chamber), salvage bag (`stowLoot`), blackout loss, Landing rest, permanent depths 1 to 5 (6 with both routes), Dive Attunement by route (Tide 40 air, 3 per miss and Tide traps +15%, Carol 28 air, 2 per miss, scouting, Grotto x2.5 and Luck x1.25, both: everything plus 75% kept). Undertow and Gleamtusk come only to the Brass Ship's Whistle (charted wreck, depth 2) and the Commodore's Flare (three charts). Starlight lamp line: Lighthouse Lantern, Pressure-Lamp, Choir-Lamp, Twin-Seal Star-Lamp with masters; new materials Boiler Heart, Gilded Baton, Drowned Lamp-Glass, three charts. Simulator dives and crafts the flare (Report 31). Balance flags 50 to 57 |
| 2026-12-02 | this PR | **Snowlight Playhouse elves nerfed (eddy).** Commons, rares, jackpot rare and the mini boss lose 40% power (Curtain Climber 20,500 to 12,300, Stage Whisperer 26,800 to 16,100, Spotlight Hog 33,200 to 19,900, Understudy Mumblesnow 33,000 to 19,800 and so on); Diva Glacianne stays at 80,000. Commons catch rate with Recommended gear (Frost-Chime Cornet + Chime-Bell Pedestal) goes from 49.1% to 64.5% by `npm run balance` (formula only, no simulator run; the Act II pacing figures were not re-measured). No balance flags added or removed. |
| 2026-12-02 | this PR | **Snowlight Playhouse UI (eddy).** The setlist slots list is gone. The verse cards are tap-to-select boxes (green when picked; a tap on a picked box puts one back once every copy is picked or the setlist is full), with "Select cards to start a performance: X/Y selected" (Y = the billing's slots) below them, then Start performance and Clear selection. Same `slot:` / `unslot:` / `perform` / `clear_setlist` actions, no engine change; the UI canvas board `ActOrgan` is updated. |
| 2026-12-02 | this PR | **Playhouse verse picker fix (eddy).** Each tap on a verse card adds one more copy until the setlist is full or no owned copies remain (then taps do nothing); only Clear selection reduces the picks, always to 0 (the tap-to-remove behaviour is gone). The verse cards, the selected line and the Start/Clear buttons are hidden while a show is running. UI only, no engine change. |
| 2026-12-01 | #136 | **Snowlight Playhouse (eddy).** The Great Organ Spire (`pipe_board`) is replaced by the Snowlight Playhouse (`setlist`): verse cards (materials), a setlist of 4, 5 or 6 slots, billings Opening Act, Supporting Act and Headliner, flawless verses, Prompter's Cue Card (Understudy Mumblesnow) and Royal Command Invitation (Diva Glacianne, who drops the Sunken Bell Key that opens the Vault, same as Baron Slagfrost). New: Sleigh-Bell Carillon reworked to 15,000 power, luck 20 with `keepBait` 15% (Trap field) and the Gilded Baton recipe; Boilerheart Geyser (Tide, 16,000 · 7, `escapePressure` 0.5) from Slagfrost's new Boiler Heart, with master traps for both. Removed: Pipe-Drops, Chord-Glazed Tart, their recipes. Saves are migrated by `RENAMED_ITEMS` (area, elves, key, materials). Fractional loot amounts now round by chance. Simulator: the bot builds and performs setlists. Carol Seal from rank 5: p10 1,077, median 2,727, p90 3,558 (Report 31); `balance/thresholds.json` points at the Playhouse. UI canvas updated |
| 2026-12-01 | this PR | **Slagfrost nerf (eddy).** Baron Slagfrost 150,000 to 58,000 power, so a lure fight is about 25 to 30% with the Tide branch gear at Critical Boil (Crusher and Diving Bell Plinth 27%). Tide Seal from rank 5: walkthrough 1,292, speedrunner 950, collector 2,272 (Report 30). The Slagfrost recommended-gap balance flag clears (50 flags) |
| 2026-12-01 | this PR | **Earned boss lures (eddy).** New bait flag `lure` (draws only the elves that name it in `baitWeights`, fizzles when its boss can't come in the current phase), loot `phases`, material `carryCap`, `lureReady()` for the Hunt-screen warning and the bot. Slagfrost weight 0 and the Scalding Cinder-Lure (Critical Boil drops); Throat-Drop and Lozenge become lures (not sold, Lozenge recipe removed, Full Carol pays 1 Throat-Drop); new Chime Gallery push bait Mulled Clove Candy 5,000; Ice-Anchor material from Pip and commons, cap 5. Boss Duel needs the lure in lure-only areas. Simulator wants lure droppers and crafted-bait materials. Sim: Tide Seal 1,574 to 2,792 hunts from rank 5, Carol 1,170 to 1,461, every elf 11,176 to 13,231 (Report 29). Balance flags unchanged (51) |
| 2026-12-02 | this PR | **Act II custom art (eddy).** 123 of the 144 Act II placeholder SVGs replaced with ChatGPT-generated WebP: 44 elves, 10 traps, 5 bases, 9 charms, 19 baits, 30 materials, rank 6 and 7 badges, 5 location banners. 21 materials (Tide/Carol items, verse cards, charts) are still SVG until the image limit resets. Art only: no game numbers changed |
| 2026-12-02 | this PR | **Vault air tank panel tidy (eddy).** The Air Module drop-rate paragraph is gone from the Vault box (it now sits in the How does this work sheet, `PhaseInfo`). The level table has the Upgrade air tank button at its right: solid red when you can afford the next level, grey when you cannot or the tank is full (it then reads Full tank). UI only, no engine or number change; the UI canvas Vault panel is updated. |
| 2026-12-03 | this PR | **Boss key wording.** A key that unlocks nothing (Glacier Rudder Key) now says "It doesn't unlock anything new yet" in the hunt log instead of wrongly saying it opens the Cookie Pantry. Brine Shelf and Thermal Vents hints no longer call the keys halves of a Tide Seal; Slagfrost drops the Sunken Bell Key. Wording only. |
| 2026-12-07 | this PR | **Kitchens tuning (eddy).** Cast-Iron Ember Pan 1,700 to 1,300 power (commons 57% to about 53%, the Forge-Black Skillet master 2,295 to 1,755 to keep 1.35x). Banquets now always need Perfect dishes only (every ramp row's rule is `perfect`; the older rules stay in the engine). Hidden mechanic: in the Head Chef's cook-off a repeated dish within one course scores 15 points less (`cookoff.dupPenalty`, not shown to players). The cook-off 'N of M plated' line and the 'starter: you X, chef Y' results lines are red. New `cheese` flag in `npm run balance`: the rank 3 Constellation Wreath is within 2.5 points of the Pan on Kitchens commons. |
| 2026-12-07 | this PR | **Banquet soft-lock fix (eddy).** A banquet never asks for more dishes than cooking slots owned (so a 2-slot player gets at most 2; old oversized banquets on the rail are clamped on the next refill). With 0 Challenge Spoons a banquet may be skipped for free (a new one is posted); with spoons it still can't be skipped. Banquets stay required to level up past level 4. |
| 2026-12-09 | this PR | **Kitchens: dishes no longer leave a stove unconfirmed, and the hunt log follows the stoves (eddy, vanishing-dish report).** Could not reproduce a lost dish in the engine (fuzzed); the likely cause was one-tap plating and a log that did not say which slot or why a ready dish could not be plated. Now every action that removes a dish (plate to a ticket, banquet, cook-off or bait; Bin; Clear a burnt pot) asks to confirm; a ready dish that is the wrong course in a cook-off says so and offers only bait; heat notes name the slot (`Slot 2: ...`) and add the judges' course when it does not fit; each kitchen action writes a `kitchen` hunt-log row (new `GameEvent` type, text from `KitchenState.logNotes`) with slot, doneness and where the dish went. No numbers changed. |
| 2026-11-30 | this PR | **Act II expansion (eddy).** Rank 5 fork (Tide: Brine Shelf and Thermal Vents; Carol: Chime Gallery and Great Organ Spire), the Sunken Bell-Vault at Rank 6, Ranks 6 and 7, five loop types in `src/engine/phases.ts`, Seals from boss keys (`requires.anyOf`), Cinderhoof drops the Glacier Crest, new traps, bases, baits, charms, materials and guild contracts, SVG placeholder art, sim archetype branches and an Act II branch report. Bait rework (eddy, 30 Nov): Chime Gallery and Spire bosses and mini bosses are drawn by higher-tier bait (`baitWeights`) instead of forced by the loop, won from Grand Performances (Full Carols) and Grand Scores (per-pipe Harmony Notes from Bass, Treble and Chime Pipe-Drops dropped by Spire commons); Thermal Vents baits are crafted from Brine Shelf materials plus gold (higher tide drops more); Pip and Lady Rime-Tide can drop strong baits and the Crusher parts; Tidepool Pail 8,500 power. Pacing: rank 5 to 6 about 3,800 to 6,400 hunts, 6 to 7 about 5,000 to 5,300, each branch about 1,100 to 2,200 hunts from rank 5 to its Seal. Dual-Seal awakening not built |
| 2026-11-30 | this PR | **HQ and guild polish (eddy).** Nav tab and page renamed Workshop to HQ (route stays `workshop`). Each guild in `content/guilds.json` gets `tagline`, `story` and `why` (and a better `blurb`). First visit to a guild screen shows a welcome popup (`guilds.visited`, `POST /api/guild-visited`). Donate card moved to the top of each guild screen. Master collection moved from the Guild Hall to the Tinkers' screen. Benches are tabs (focused bench first). No game numbers changed |
| 2026-11-30 | this PR | **Hunter profiles (eddy).** Tapping a hunter on the Hunters page opens `more/hunter/<name>`: rank hero, guild badge worn and level, current location, trap loadout (trap, bait, base, charm) and public totals. New `GET /api/hunters/:username` returns only public fields. No balance change |
| 2026-11-30 | this PR | **Simulator playstyle archetypes (eddy).** `npm run simulate -- --archetype all|matrix|<name>` runs economist, speedrunner, collector, optimiser, casual and walkthrough bots, optionally wearing each guild, with P10/P50/P90 hunts to rank 5 and every elf, per-rank and per-area pace, economy and build tables, and a per-hunt bait-rule check (0 breaks). Fixed in the bot: leftover Hot Cocoa after a sleigh run and half-baits. No game number changed. Results in Balance notes Report 27. |
| 2026-11-30 | this PR | **Repeatable guild contracts and trials, admin guild level (eddy).** Contracts now pay 6 to 11 XP (was 40 to 80) and refill with a different random contract after a 40-hunt cooldown; trials pay 420 XP (was 300) and refill with a random trial after a 400-hunt cooldown (`contractCooldown`, `trialCooldown`). Passed stat and catch trials can return, counting from when they were posted again; milestones do not. More > Admin has a Guild level row (`guildlevel` speed-run action) that sets a guild or Tinkers bench to an exact level. Estimate (not simulated past rank 5): about 8,500 hunts to level 10 with the badge worn (about 0.85 XP a hunt from catches and repeat bosses, about 0.65 from trials, little from contracts), about 20,000 for a guild you do not wear. All guild XP gains were cut 30% after the first pass (eddy). Level 10 stays an optional endgame grind |
| 2026-11-30 | #128 | **Elf Guilds.** Five guilds (Provisioners, Lantern Watch, Tinkers, Curio Society, Merrymakers) open at the first Madame Shredwell catch; one badge at a time with a 25-hunt switch cooldown; 45 contracts, 16 trials, donations; the Tinkers' benches, Tuning and a master variant for every trap; Merrymakers amplify Santa's trust per area. New `content/guilds.json`, `src/engine/guilds.ts`, `POST /api/guild`, Guild Hall tab in the Workshop. Simulator: no change without a badge (rank 5 at 1,652, every elf at 1,833); Balance notes Report 25 and section 8. No existing game number changed |
| 2026-11-30 | this PR | **Release 1.1.2.** `package.json` and lockfile bumped; `CHANGELOG.md`, `content/releases.json` and the README What's new carry the 1.1.2 notes (everything on `integration` since 1.1.1: Santa's trust levels tripled, sleigh launch and failure log entries). No game numbers changed in this PR |
| 2026-11-30 | this PR | **Release 1.1.1.** `package.json` and lockfile bumped; `CHANGELOG.md`, `content/releases.json` and the README What's new carry the 1.1.1 notes (everything on `integration` since 1.1.0: Boss Duel, Boss Duel card wording, Santa's trust with Gentle Hands and the trust strip). No game numbers changed in this PR |
| 2026-11-30 | this PR | **Santa's trust levels tripled (eddy).** `constants.trust.levels` now at 300, 750, 1,350, 2,100 and 3,000 points per area (were 100, 250, 450, 700, 1,000) and `overflowEvery` 900 (was 300), to make the trust perks arrive slower. Content only, no engine change. Simulator (200 players, seed 1): median 1,640 hunts to rank 5 (1,628 before); all 28 elves median 1,733 hunts, 198 of 200 finish; ranks 137, 272, 544, 670, all ok. See Report 24 in `docs/BALANCE.md` |
| 2026-11-30 | this PR | **Sleigh launches get their own log entry (eddy).** `ObjectiveResult.sleigh` and an `objective` event with action `launch` or `fail` (readiness, launches, boss name, gold, items) are logged after the hunt that ended the run; the "The sleigh launches!" and "Out of time" notes and the reward are gone from the elf catch row, which keeps only the Readiness note. Test in `test/objectives.test.ts`. No numbers changed |
| 2026-11-30 | this PR | **Santa's trust replaces the favour pity bar (eddy).** New `constants.trust` (points by tier, five levels at 100, 250, 450, 700 and 1,000 points per area, overflow Grand Gift every 300) and `src/engine/trust.ts`. Every catch earns trust in its area; perks (start with 1 Cheer pip, a miss has a 50% chance to cost 1 less pip, Steady Cheer 10 then 20 hunts, boons 25% longer, +1 pip on rare and bigger catches, Grand Gift at the top) only work in that area. Random Santa and Mrs. Claus visits give boons only: `grandBase` and `grandPerBoon` removed, old saves drop `events.grand`. Cheer details sheet shows the area's trust bar and perks. Tests in `test/trust.test.ts`. Simulator: see Report 23 in `docs/BALANCE.md` |
| 2026-11-30 | this PR | **Boss Duel card reworded (eddy).** The card now reads: the area's boss is enraged with 2x power and challenges you to a duel on your next hunt; temporary power boosts and event buffs are ignored, only gear counts; win for the full prize and area progress resets after the duel; 30-hunt cooldown. Bullets render on separate lines (`white-space: pre-line` on the boon text in `cheer.tsx`). No numbers changed |
| 2026-11-30 | this PR | **Boss Bell becomes Boss Duel (eddy).** Bell skipped the area objective (bait ladder, orders, two sleigh launches worth tens of thousands of gold) and with Santa's Blessing lifted boss catch rates to 54% Shredwell, 60% Grimbolt, 47% Cinderhoof (Recommended gear). Now: boss enraged at 2x power (Recommended gear 19% / 23% / 15% with nothing temporary), temporary power boons and event buffs ignored (`mods.hex` keeps hexes), win or lose, the duel resets the area's order board or sleigh run (`resetObjective`), 30-hunt cooldown, a stake gate (`duelMinStake` 0.3: at least 30% of the area's boss chain at risk, per-objective `duelStake`) so it cannot be farmed with nothing to lose, not drawn while cooling or in play, client note on the hunt. Content id `boss_duel`; old saves with an active `boss_bell` simply ignore it. `npm run balance` unchanged (it does not model boons) |
| 2026-11-29 | this PR | **Release 1.1.0.** `package.json` and lockfile bumped; `CHANGELOG.md`, `content/releases.json` and the README What's new carry the 1.1.0 notes (everything on `integration` since 1.0.3: area baits, farm and push loop, one-time gold and points cap, sleigh run changes, Allure, Cheer dock, Effectiveness, Steam Pearl and sealed Tidepool Pail, new art). No game numbers changed in this PR |
| 2026-11-29 | this PR | **Hay Biscuit draws small fry on a run (eddy).** New `budgetGainMult` (0.9) on the Stables sleigh run: a catch hunted with budget (non-push) bait adds that share of its Readiness (rounded, at least 1: common 5 stays 5, rare 12 to 11, mini boss 20 to 18). The thief stays at 4,000 per escape. Balance 1d now lists cost per launch by bait for Recommended and Endgame gear. Objective card says budget bait draws small fry. Sim: median 1,693 hunts to rank 5, 1,727 to catch every elf. Result: Hot Cocoa 34,060 gold lost per launch, Hay Biscuit 44,115 (best gear for each bait); the best gear is the same for both tiers, so no crossover yet. **Room for later endgame traps (eddy):** Hay Biscuit becomes the cheaper run bait once Stables commons are caught about 72% or more with the run gear (today 69.6% Recommended, 72.5% Endgame); aim for Recommended under 71% and a future endgame trap or base at 75% or more (about -10% elf power). See Balance notes, Report 20. |
| 2026-11-29 | this PR | **Sleigh run catches pay full gold again (eddy).** `catchGoldMult` on the Reindeer Stables sleigh run goes 0.25 to 1, and Hot Cocoa goes 1,500 to 2,000 so a run hunted on Hot Cocoa nets about -460 gold per hunt with Recommended gear (+41 to +57 at 1,500). The sleigh thief's take on a budget-bait escape (`thiefGold`) goes 800 to 4,000, so a run on Hay Biscuit nets about -433 per hunt (was +752; the thief now costs it about 1,350 a hunt) and both baits lose about the same. Never more than the gold you hold (`goldFloor`). Balance check 1d, Recommended gear: run-on net per hunt after bait -284 to +752 (off +919), runs that launch 40%. Sim (200 players): 197 reach rank 5, median 1,701 hunts to rank 5, 1,727 to catch every elf (rank 5 median 1,693). Flags unchanged at 9. |
| 2026-11-29 | this PR | **Sleigh run text reworded (eddy).** The Stables objective now reads "Prepare Santa's sleigh for launch within 40 hunts! ..." (hunts, boss, launch count and thief gold come from content), and the hunt log thief line reads "The elf pillaged you for an extra 800 gold looking for **Hot Cocoa**" (still bold red). Wiki quotes neither line. |
| 2026-11-29 | this PR | **Reindeer Stables tips reworded (eddy).** The Sleigh Run box no longer shows the Hot Cocoa tip while a run is on. The five "How to clear" tips (`content/story.json`) now read: Frost power-type hint, start a 40-hunt run, catches build Readiness and escaped Bell Thieves and Harness Snippers take it away, use Hot Cocoa on a run, reach 100 Readiness and launch twice to face Cinderhoof. The Abandon run button now uses the same primary button style as Start sleigh run (still asks for a second tap). No rules or numbers changed. Wiki updated; the UI canvas has no row for this text |
| 2026-11-29 | this PR | **Hunt dock fixes (eddy).** The segment strip no longer takes taps, so a tap anywhere on the Hunt button hunts; only the small `CHEER n/10 ⓘ` label pill (and the chips) open the Cheer details sheet. The Hunt button grows to 88px to fit the pill. Sheets opened from the dock no longer sit under the bottom nav (`.hunt-dock` z-index 25 lifts its stacking context above the nav). Client only |
| 2026-11-29 | this PR | **Hunt dock: the Hunt button is the Cheer Meter (eddy).** The Cheer card, boon chips and Santa's favour bar no longer sit in the scroll. The pinned Hunt button is now 80px tall with the 10 Cheer segments and a `CHEER n/10` label along its bottom edge (15 segments and `OVERCHARGED` when held); active boons, Santa gifts and event buffs are chips on its top edge (name plus hunts or uses left, `✦` = Surge). At 10 the segments glow and the button splits into Hunt and a gold **Cash in** (**Pick a boon** when a draw waits). Tapping the label, segments or a chip opens a **Cheer and boons** sheet (meter text, effects with their text, Santa's mood, Hold the charge, Cash in); a pending Santa or Mrs. Claus gift card sits above the dock. Favour display is isolated in `FavourRow` (`src/client/screens/cheer.tsx`): a mood word (Cold under 15%, Warm, Merry from 30%, Glowing from 50%), admin also sees the %. Client only, no rules or numbers changed. UI canvas: row "Hunt dock" |
| 2026-11-29 | this PR | **Attraction is now Allure (eddy).** Every `attraction` field, stat and label became `allure`; the rating is the multiplier on rare, mini boss and boss weights directly (`allure.baseline` removed, `attractionCap` 0.95 became `allureCap` 1.2). Shop baits keep their old strength; non-standard baits raised (Ribbon Candy 1.20, Fruitcake and Golden Bow Bonbon 1.30, Gilded Cocoa 1.60); trap and base bonuses are flat adds. **Jingle Bell Charm reworked**: +0.5 Allure after the cap (was +15% attraction, mostly lost to the cap). Allure ratings now show on bait, trap, base and charm tiles. Sim, 200 players, seed 1: median hunts to rank 5 1,693 to 1,628 (-4%), to catch every elf 1,727 to 1,719; `npm run balance` flags unchanged (9) |
| 2026-11-28 | this PR | **Steam Pearl and the sealed Tidepool Pail (eddy).** Cinderhoof drops a Steam Pearl 40% of the time on a catch (second `loot` entry beside Brimstone Coal), sells for 600. Three pearls, 2 Silver Sleighbell, a Snow Globe Prison (used up) and 20,000 gold craft the Tidepool Pail, a trap of the new water type **Tide** (a side type like Carol: `PowerType` gains `tide`, medal, badge art, `catches_tide`). It is meant for a rank 5 Tide area that is not built, so it is **sealed**: new optional `sealed` on traps in `content/items.json`, power and luck stored as 0 (nothing to leak), the client shows Power and Luck as ???, `equip` refuses it ("can't be used yet") and the Equip button reads Not usable yet. No elf is weak or resistant to Tide yet, and Cinderhoof's catch rate is unchanged (26.3% best build; Grimbolt 59.1%). `npm run balance` ignores sealed traps and shows the same flags as before; removed from the Stables recommended traps. Placeholder SVG art. When the Tide area ships, set its real stats and remove `sealed` |
| 2026-11-28 | this PR | **One-time gold and points cap for existing players (eddy, proposed).** Endgame saves hold far more gold and points than the farm and sink economy (#87) expects, so new content would be trivial. `constants.economyReset` (`id`, `goldByRank`, `pointsGapShare`) drives `Store.applyEconomyReset`, called from `server/main.ts` after content loads. It runs once per `id`: the first start with the new image lowers each player's gold to `goldByRank[rank-1]` (750 / 4,250 / 14,000 / 55,000, about 40 hunts of the best farm area's gross gold for the rank) and points to their rank threshold plus `pointsGapShare` (0.25) of the gap to the next rank (0 at the top), so nobody drops a rank; values are only ever lowered. Items, gear, catches, badges, the log, feedback and accounts are untouched. Done marker and every player's old gold and points are stored in `settings` under `economy_reset:<id>` so a save can be restored by hand. Reopening the save or redeploying does nothing more; a fresh save is marked done. Bump `id` to run a later reset. Players are told in the next release notes. No other game numbers changed |
| 2026-11-28 | this PR | **Placeholder art replaced (eddy).** The 7 area and top-tier baits, the 3 Cheer charms, the Steam Pearl, the Tidepool Pail trap and the Tide badge that were still generated SVG are now custom ChatGPT WebP (512x512, transparent). SVGs deleted, manifest sources are `custom`. No game rules or numbers changed. |
| 2026-11-28 | this PR | **Santa's favour more forgiving (eddy).** `constants.events` `grandBase` 0.10 to 0.12 and `grandPerBoon` 0.05 to 0.06. Boons before a Grand Gift: 3.5 on average before, 3.0 after (4.5 to 4.0 offers per Grand Gift, exact from the pity chain; a gift offer every 87 hunts or so with the 20-hunt gap, so one Grand Gift per ~350 hunts, was ~390). Test numbers updated; WIKI no longer mentions Scrinch challenges in events or favour |
| 2026-11-28 | this PR | **Sleigh run tip (eddy).** While a run is active the Stables Sleigh Run box shows a short tip naming Hot Cocoa bait and the helpful charms (Wind-up Key, Mistletoe, Cheer). UI text only, no game numbers changed |
| 2026-11-28 | this PR | **Quick bait restock on the Hunt screen (eddy).** `QuickBait` card (`src/client/screens/hunt.tsx`) shows when the equipped shop bait hits 0, or when the free fallback bait took over: buy ×1/×10/×25/×100/max (affordable) for the gold price, then it arms the bait via `/api/buy` + `/api/setup`. Only offers bait that works in the current area (`baitWorksHere`); crafted baits and a new player on Pantry Crumbs see nothing. Engine: optional `PlayerState.lastBait`, set in `hunt` when the fallback is armed over a shop bait, so the card knows what to restock. No game numbers changed; Pantry Crumbs fallback unchanged |
| 2026-11-28 | this PR | **Cheer fills faster on pushes (eddy, PR 94 follow-up).** New `constants.cheer.pushPipMult` 2: catch pips count double while push bait is armed, so a push can fill the meter. A full meter already waits without draining, so players can bank it and cash in at the start of a push; the simulator bot now does that (`--no-bank` cashes in at once). Sim, 200 players, seed 1: hunts to rank 5 median 1,649, to catch every elf 1,961 (median); Cheer draws 1.1 to 2.1 per 100 hunts; push hunts under a boon 4% to 25% (22% without banking), farm hunts 2%. Farm nerf unchanged | 
| 2026-11-28 | this PR | **Cheer boons favour pushing (eddy).** Boon bonuses (power, luck, Allure, gold, points, loot multipliers) count at `constants.cheer.farmScale` 0.5 while the armed bait is not push bait, and at `pushScale` 1.5 with push bait (`modsOf`, `cheerScale` in `src/engine/mods.ts`; multipliers scale as `1 + (x - 1) * scale`, flat luck and Allure bonuses scale directly, flag boons like Free Bait and Mulligan are unchanged). Picking a boon with push bait armed rolls a `surgeChance` 25% Surge: the boon lasts `surgeMult` 2x as many hunts (marked "Surge!" on the active chip; Boss Bell excluded). Pick sheet text states the numbers. New constants default to 1/1/0/1 so old content is unchanged. Sim, 200 players, seed 1: median hunts to rank 5 1,679 to 1,730 (+3%), to catch every elf 2,311 to 2,481 (+7%); jackpot, event and Cheer rates in stale stretches unchanged (2.3, 0.7, 0.7 per 100). `npm run balance` unchanged (it does not model boons) |
| 2026-11-28 | this PR | **Pacing targets for ranks 3 and 4 raised (eddy).** Simulator targets are now 150, 250, 500, 750 hunts (were 400 and 600 for ranks 3 and 4); the loop bot's 496 and 742 now read ok. Simulator constant only, no game numbers changed |
| 2026-11-28 | this PR | **Separate login cookies per deployment.** `COOKIE_NAME` env var (default `nl_session`) names the session cookie so the main and test projects on one host no longer log each other out; test compose sets `nl_session_test`. See [Deployment](#deployment). |
| 2026-11-28 | this PR | **Loop bot wears charms; walkthrough refreshed (no content change).** The simulator's push and sleigh run setups now include power and luck charms (bought in stock, one used per hunt); farming stays charm-free. Sim (200 players, seed 1): 1,698 hunts to rank 5, 1,751 to catch every elf (197 of 200), ranks 3 and 4 at 499 and 737 (targets 500 and 750), 2.5 sleigh runs launched per player (Report 18). `docs/WIKI.md` Walkthrough updated with the farm and push rule, Cheer banking, budget and premium baits per area and current prices |
| 2026-11-28 | this PR | **Simulator plays the farm and push loop (no content change).** New default bot farms, saves, then pushes with push bait, plans sleigh runs and falls back to the free Crumbs; `--bot legacy` keeps the old one. New report sections: farm vs push stages, hunts on the fallback, stale stretches and the random boosts in them. Sim: median 1,679 hunts to rank 5 (legacy 1,540), 2,311 to catch every elf (3,612); push hunts 29% of hunts at -208 gold each; Antler Ripper missed by 12 of 200 (Report 13) |
| 2026-11-29 | this PR | Admin toggles for the "Gold this session" card and the farm/sink stage card (More > Admin > Hunt screen dev cards). Default on for admins, per device (`showGoldSession`, `showStageCard` in local prefs). No game numbers changed. Also fixes the pinned Hunt dock drawing over the "How does this work?" help sheet: sheets now sit above the dock (z-index 26 over 25), so it must be closed before hunting |
| 2026-11-29 | this PR | **Sleigh toll folded into bait.** Gold is never charged per hunt any more: the 300 gold sleigh upkeep is gone, Hot Cocoa 1,200 to 1,500, and while a run is on, hunting with a budget bait (Hay Biscuit) lets the sleigh thief take 800 gold on every escape (`thiefGold`, never below the gold floor, shown as pillage in the hunt log; Mittens, shields and premium bait stop it). Sim: median 1,692 hunts to rank 5, 1,783 to catch every elf (was 1,696 / about the same) |
| 2026-11-28 | this PR | **Farm and push loop built on `integration`.** Areas tagged farm or sink; every area gets a cheap farm bait and a pricey push bait (new Gingersnap 150, Hay Biscuit 450, Spiced Honey Drop 75; Peppermint Bark 450, Hot Cocoa 1,200, Glitter Gumdrop 24, Honey Lozenge 24); free Pantry Crumbs fallback bait; costs scale with rank (area gold x1.7 Wrapping, x2.9 Workshop, x3.8 Stables, sleigh upkeep 300, launch 8,000, crates 1,000), replacing a rank gold falloff eddy rejected; five rares reworked into gold jackpots (Rascal 150, Glitterbug 500, Wind-up Elf 1,500, Carrot Crook 5,200, Silver Piper 380); Ribbon Candy and Bonbon recipes cost more gold; Gilded Cocoa craft; Gold this session card and net per hunt in the log; `npm run balance` 1e farm, push, arrival and jackpot bands. Sim: median 1,496 hunts to rank 5 (1,697 before), 3,209 to catch every elf (2,781 before); rank 4 664 (810 before) |
| 2026-11-28 | this PR | **Area baits built on `integration`.** Each area only works with its own bait (new Glitter Gumdrop 16 and Honey Lozenge 8, Peppermint Bark 50 to 40, Hot Cocoa 90 to 45); a wrong bait is used up and the catch always fails; the old Stables half-attraction rule is removed. A sleigh run costs 100 gold upkeep per hunt and catches pay 25% gold (net negative while on); a run can be abandoned at any time; the stranded-player rescue gives the area's cheapest bait. `npm run balance` gains 1c (net gold per hunt, farm index) and 1d (Stables run off/on). Sim: median 1,697 hunts to rank 5 (1,460 before), 2,781 to catch every elf (2,433 before); rank 4 now flagged slow (810 vs 600) |
| 2026-11-28 | this PR | **Release 1.0.3 (integration only).** What's new popup is derived from the save (not a mount-time flag) and More > What's new has a "Show the latest notes popup" button for re-testing. New games and Start over still skip the popup by design (`releaseSeen` starts at the latest version). Every API call, hunts included, runs the `x-app-version` check. |
| 2026-11-28 | this PR | **Release 1.0.2 (integration only).** Version bump with fresh release notes so the What's new popup can be re-tested on the :integration image. No code or game numbers changed. |
| 2026-11-28 | this PR | **Release 1.0.1.** `package.json` and lockfile bumped, `CHANGELOG.md` and `content/releases.json` carry the 1.0.1 notes (PRs 71 to 81: refresh popup, admin always-catch fix, Cheer Meter reset on travel, Cinderhoof harder, wording fixes, Carol Horn luck 1, balance check, commons, Grimbolt and gear tuning, docs consolidated, branch cleanup workflow). No game numbers changed in this PR |
| 2026-11-28 | this PR | **Bait ladder layout fix (eddy).** The selected tier is now one white card per bait: name and ingredients (with have/need) left-aligned inside the card, and owned quantity, Craft and Equip stacked and right-aligned. Craft and Equip share the same button design. UI only, no game change |
| 2026-11-28 | this PR | **Docs consolidated into three (eddy).** `docs/PLAN.md` became `docs/DEVELOPER_NOTES.md` (design and planning, plus the former ART, ART_PROGRESS, DEPLOY and RELEASING docs as sections); `docs/SIMULATION_REPORT.md` moved into `docs/BALANCE.md` as the Simulation history; `docs/WALKTHROUGH.md` became the Walkthrough section of the new player-facing `docs/WIKI.md`. README, CHANGELOG, CLAUDE.md and script comments point at the new files. No game change. |
| 2026-11-28 | this PR | **Commons and Grimbolt tuned to the balance bands (eddy).** Elf power raised: Pantry x2.2 (Crumb Elf 40 to 90 and so on), Wrapping Room x2.0, Stables commons x2.55, rares and mini bosses of those rooms raised alongside (table above); General Grimbolt 2,800 to 5,900 so endgame gear catches him 59.1%. **Small gear buffs (eddy):** Wind-up Key Charm +35% power (was +20%), Yule Log Base power 800 (was 600), Gingerbread Cottage power 1,550 (was 550), Cinderhoof power 20,500 (was 16,800), so recommended gear beats beginner gear by 10+ points on every boss (Grimbolt 25% to 37%, Cinderhoof 16% to 26%). Gold and points per elf x1.35 (Pantry, Wrapping Room) and x1.45 (Stables) so rank pace holds (ranks 128, 270, 428, 616 hunts; median 1,448 to rank 5, 2,386 to catch every elf). Shredwell and Cinderhoof untouched. `npm run balance`: commons in band everywhere, Grimbolt flag fixed; new Recommended gear tier in BALANCE.md section 1b and a recommended-gap flag (closed by the gear buffs). docs/WALKTHROUGH.md rewritten: per area, equip trap 1, hunt until trap 2, come back for the boss, with an elf table of catch rates for both |
| 2026-11-28 | this PR | **Minimum rank for areas stays a separate gate (eddy).** The rank requirement already existed in `travel()`; this PR makes it clear: new travel error, Travel map shows rank and points still needed, boss-key log line names the area and rank, simulator reports key-before-rank wait. No game numbers changed |
| 2026-11-29 | this PR | **Gold stat lines hidden in the hunter log for everyone.** The "Sleigh run upkeep" line and the "Net gold (bait, upkeep)" line are removed from every hunt row, in all areas. Catch rewards, pillage text, buy, sell, craft and travel rows stay. The engine still records `upkeep` and `baitCost`, so the admin Gold this session card is unchanged |
| 2026-11-29 | this PR | **Area baits only in shop and pickers (eddy).** The Emporium Bait shelf, the Arsenal bait list and the Hunt bait sheet show only baits that work in the current area (the equipped or previewed bait always stays listed). A "Show baits for other areas" checkbox (device pref `showAllBaits`, default off) reveals the rest; the Emporium then groups them by area as before. Areas with no `baits` list show everything. UI only; no content or numbers changed. |
| 2026-11-27 | this PR | **Balance check workflow (eddy).** New `npm run balance` (`scripts/balance.ts`, thresholds in `balance/thresholds.json`, report `docs/BALANCE.md`): catch rate of every trap x base x charm against every elf with the real engine formula, fresh-player and endgame profiles for rares, mini bosses and bosses, flags for commons bands, stated elf targets, bosses too easy or near impossible, cheese, obsolete traps, low-value gear and charms. Advisory CI step. CLAUDE.md and this plan make it part of every balance PR. No game numbers changed. First run: 19 flags on `integration`, 13 with PR 76 merged. Section 1b: beginner and endgame catch rate for every elf |
| 2026-11-27 | this PR | **Quiet-hunt wording removed; Carol Loft hint fixed.** The Carol Loft hint said 6 Hymn Reeds but the Carol Horn recipe needs 5. Quiet hunts left the engine in #49, but the Reindeer Stables hints, the On a Roll badge text and the sleigh run notes still mentioned them. All reworded; old `quiet` log rows still display, and release notes and past changelog rows are unchanged. No game numbers changed |
| 2026-11-27 | this PR | **Carol Horn: much less luck (eddy).** Carol Horn goes from luck 10 to luck 1 (power stays 600; a first try at 650 power added nothing but Shredwell points). With luck 10 it caught Stables commons 98% (best build with the Wishing Star Pedestal and a Mistletoe Charm), more than the best Frost or Clockwork build, from a rank 2 trap. Now about 70% with the Pedestal and about 61% with Yule Log Base and Mistletoe (target 60%), Carrot Crook 53%, Antler Ripper 36%, Cinderhoof 12% (best Frost 25%). Madame Shredwell with Carol Horn, Candy Cane Platform and Mistletoe stays about 31% (35% with a Wind-up Key). The luck formula is unchanged (an earlier version of this PR made luck count only on weakness matches; eddy dropped it). Shredwell stays 30% (31% with luck 10), so power was not raised: every extra 50 power adds about 2 points to Shredwell. Against other Stables traps on the same Yule Log Base and Mistletoe, commons average: Jack-in-the-Box 55%, Star Lantern 51%, Carol Horn 61%, Icicle Jar (on-type) 66%, Nutcracker Jaws 72%. Sim in Report 10 |
| 2026-11-27 | this PR | **Cinderhoof harder with maxed gear (eddy).** His catch rate with the best build (Snow Globe Prison, Sleigh Runner base, Wind-up Key Charm, Frost) was 44%, too high for a boss; Cinderhoof's power goes from 7,000 to 16,800, so the same build catches him about 25% of the time (Sleigh-Bell Snapper build about 23%; was 42%). Madame Shredwell sits at about 30% with the right gear at her rank. Simulator (1,000 players, seed 42): median 1,266 hunts to rank 5 (1,226 before), all 28 elves caught after a median 1,279 hunts (mean 1,301; was 1,240 and 1,252). See `docs/SIMULATION_REPORT.md` Report 9 |
| 2026-11-27 | this PR | **Fix: admin always-catch missed immune bosses (eddy).** With the option on, a trap type an elf is immune to (effectiveness 0, e.g. Starlight vs Cinderhoof) still gave a 0% catch. Always-catch now sets the catch chance to 1 for every elf. No game numbers changed |
| 2026-11-27 | this PR | **Refresh popup after an update (eddy).** Every server response carries an `x-app-version` header (the `APP_VERSION` build value). The client remembers the version of its first response; the shared `api()` wrapper (every API call, errors included) and the content fetch compare each later response, and a different version shows a blocking "New version!" popup with a Refresh now button, so open tabs never keep playing on an old UI. An idle tab also calls `/api/health` when it becomes visible or regains focus (at most once a minute). No game numbers changed |
| 2026-11-27 | this PR | **Release 1.0.0 and a release process (eddy).** `integration` is promoted to `main` as version 1.0.0. Added `CHANGELOG.md` (player-facing notes, Keep a Changelog and semver), `docs/RELEASING.md`, `package.json` version 1.0.0, and the Docker workflow, when `main` gets a `package.json` version with no tag yet, also publishes `:X.Y.Z` and `:X.Y` and creates the tag and GitHub Release from the changelog. **Release notes in the game:** `content/releases.json` (newest first, first entry must equal the `package.json` version, tested), `releaseSeen` on the player (new games start as seen, older saves see it once), `POST /api/release-seen`, a What's new popup after an update and More > What's new listing every version. `/api/health` reports the release version. No game numbers changed |
| 2026-11-27 | this PR | **Simulator: second game-length benchmark.** Besides median hunts to rank 5, every report now gives hunts to catch all 28 elves (100% of portraits, Carol Loft and bosses included). The bot keeps hunting after rank 5 in rooms with uncaught elves, up to `--max-collect-hunts` (20,000). 1,000 players, seed 42, PR 66 included: rank 5 median 1,226; full collection by 100% of players, mean 1,252, median 1,240, p10 1,123, p90 1,400. See `docs/SIMULATION_REPORT.md` Report 7 |
| 2026-11-27 | #66 | **Madame Shredwell much harder without Carol (eddy).** Power 1,100 to 2,900; effectiveness Carol x1.5 and x0.6 against Clockwork, Starlight and Frost (was x0.5 Clockwork, x1 the others). With rank 2 gear (trap + Candy Cane Platform): about 10% without Carol (was 31%), about 30% with the Carol Horn (was 56%). Simulator (200 players, seed 1): median 1,220 hunts to rank 5 (1,211 before); ranks 117, 241, 329, 540; Wrapping Room 168 hunts (was 123); Shredwell 1.1 catches per player |
| 2026-11-27 | this PR | **Scrinch's random events removed (eddy).** Threats, gold toll, mini objectives, boss-escape grudge, their penalty buffs, the Scrinch counter card, `tollGold`, the `toll` event action and the admin Scrinch trigger are gone; Santa and Mrs. Claus boons and Grand Gifts stay, and Scrinch stays the story villain. `constants.events`: `chancePerHunt` 2.5% to 1.5% (keeps the boon rate), `scrinchShare`, `grudge*` and `grandPerScrinchWin` removed; `events.json` loses its `scrinch` list. Old saves load: the pending challenge, its counters, the escape tracker and penalty buffs are stripped when the events state is read (test added). Simulator: `skip` and `fight` policies and Scrinch stats removed. 1,000 players, seed 42: median 1,208 hunts to rank 5 (1,212 in Report 5), ranks 117, 236, 325, 533, all within target; 0.92 boon cards and 0.23 Grand Gifts per 100 hunts. See `docs/SIMULATION_REPORT.md` Report 6 |
| 2026-11-27 | this PR | UI only: uncaught elves in the Naughty List show their name and power-type weakness (list cards and elf file); only the portrait, stats and description stay locked |
| 2026-11-27 | this PR | Docs only: added docs/WALKTHROUGH.md, a short start-to-finish strategy guide worked out from the content files and formulas. Keep it in step with balance changes |
| 2026-11-27 | this PR | UI only: rare, mini boss and boss catches in the hunt log now glow and shimmer like their portraits, in the tier colour (purple, orange, gold); escapes and reduced-motion are unchanged |
| 2026-11-27 | this PR | Fix: the hunt-log slide-in stopped replaying after a few hunts (rows were matched by position, so the top row kept its old class); rows are now keyed by id. UI only |
| 2026-11-27 | this PR | UI motion only: Cheer Meter pips pop in when they fill and sink when they drain, Santa's favour bar pulses gold when it rises and shakes when it falls, and a new hunt-log row slides in after a hunt (rows already there on opening do not animate); reduced-motion turns it off |
| 2026-11-27 | this PR | **Parallel Toy Workshop orders (eddy).** The Order Board no longer asks for trap types in order, which needed a swap almost every hunt. Three standing orders (Clockwork, Starlight, Frost) need 3 catches each, and every catch fills the order for the armed trap's type (Carol traps are jokers). Each finished order pays the Toy Crate; finishing all three types pays a Triple Crate (800 gold and every crate reward, `tripleGold`). The Rush order is 5 catches with any trap and pauses the standing orders. Inspection still comes every 3rd order. Cheer `orderPips` 2 to 1 per counted catch, Workshop commons power 1,200 / 1,500 / 1,850 (were 380 / 510 / 640) because catch rates rose with no swapping. Old saves keep their order count and start the new orders at 0. The simulator bot no longer swaps for the board. Result: median 1,212 hunts to rank 5, Toy Workshop catch rate 54% (Report 5) |
| 2026-11-27 | this PR | **Tuning round from the first simulation report (eddy).** Rank 5 now needs 217,000 points (was 160,000). Scrinch skip tolls tripled (percent 9 to 12% of gold, flat 6 to 12 H). Toy Workshop: commons 15% weaker (power 380, 510, 640), Hammerhand and General Grimbolt pillage gold capped at 2 times their gold, and each finished order slot adds 2 Cheer pips (`constants.cheer.orderPips`). An Overcharged (Blazing) draw shows two cards, both rare or legendary, you pick one, and you can take one perk first: a second pick, boons 50% longer, or two Santa's Blessings in a row (`perks` on the draw table, `POST /api/cheer` action `perk`). Thieves now often find no bait to take (`pillage.baitSave`: 50% for bought bait, 85% for crafted bait). Antler Ripper power 3,500 to 4,100 and Cinderhoof 6,000 to 7,000, and Cinderhoof only attacks the sleigh after the second launch (`bossAfterLaunches`). Cheer escape penalty stays 3 (tried 2: too fast). Simulator (1,000 players, Cheer and events on): median 1,359 hunts to rank 5 (1,221 before); ranks 118, 242, 409, 568; Toy Workshop fills 4.1 per 100 hunts (was 0.2); Workshop catch rate 45% (was 40%) and pillage 29% of gold earned there (was 43%); fighting Scrinch wins 59% (was 52%), paying every toll costs 19% of gold earned and is 2% slower than fighting; holding for Overcharge is 2.3% slower than cashing in at 10 with no perk, 1% faster with the second pick, 0.4% slower with longer boons and 0.4% slower with two Santa's Blessings (see Report 4). See `docs/SIMULATION_REPORT.md` Report 4 |
| 2026-11-27 | this PR | UI polish (CSS and layout only, no rules or numbers): boss, mini boss and rare shimmer now starts at once on portrait cards and also plays on the New Catch popup frame; bait ladder panel lists each bait as a row with a compact Equip button, and the shop Buy row wraps instead of overflowing; Cheer Meter pips and Santa's favour bar are animated with a moving sheen, light sweep and glow; rare (blue) and legendary (gold) boon cards in the pick screen get a pulsing aura and shine; after picking, each active boon in the Cheer card shows its effect text under its name and hunts left; the Santa and Mrs. Claus event box is shiny gold with a pulsing glow, light sweep and twinkle |
| 2026-11-27 | this PR | Wrapping Room ladder panel: the Carol Horn line is now an in-world hint (bent reeds, torn songsheet, singing from above) instead of naming the Carol Loft. UI text only |
| 2026-11-27 | this PR | Wrapping Room bait ladder panel: tap any tier to browse it (the view no longer follows the equipped bait); each tier shows its bait with Equip, and Craft where a recipe exists, which opens the Workshop on that exact recipe (`#/workshop/<recipeId>`, "All recipes" link back); a "Prepare before the faceoff" line names the Carol weakness and the Carol Loft. UI only, no game numbers changed |
| 2026-11-27 | this PR | Naughty List opens on the current location's tab and gains an All tab: every elf from every location, rarest first (boss to common). No game numbers changed |
| 2026-11-27 | this PR | Hunt no longer auto-scrolls to the hunt log, so the Cheer Meter and the rest of the screen stay in view. No game numbers changed |
| 2026-11-27 | this PR | **Cheer Meter and random events built on `integration` (eddy's playground).** `cheer` and `events` blocks in constants (both with an `enabled` flag), `boons.json` (14 boons), `events.json` (15 events), three Cheer charms, engine `cheer.ts`, `events.ts`, `mods.ts`, `hunt()` applies them, `POST /api/cheer` and `/api/event`, Hunt screen meter, boon card, Scrinch counter and favour bar, hunt-log lines, two admin tools, tests. Draft numbers, no tuning. Existing simulator (does not pick boons or answer events): 200/200 reach rank 5, median 1,288 hunts |
| 2026-11-27 | this PR | Simulator extended for the playtest plan: encounter mix and catch rate per tier, escape streaks, portrait goal and first-catch timing, gold flow, progress-feel gaps, `--seeds N` pooling, `--trace out.jsonl`, and parsed (not yet active) `--no-cheer`, `--no-events`, `--boon-policy random|greedy|hold`, `--event-policy safe|big|skip|fight` and Cheer and event reports. Reports in `docs/SIMULATION_REPORT.md`: baseline median 1,286 hunts to rank 5; Cheer alone -1.9%, events alone -3.3%, both -5.1% (1,221); the meter rarely fills in the Toy Workshop (0.2 draws per 100 hunts) because an escape costs 3 pips; no game numbers changed |
| 2026-11-27 | this PR | Plan only: playtest and simulation plan (numbers to report, conclusions each supports, targets, human checklist) for Allure, Cheer Meter, events and goals. No game numbers changed |
| 2026-11-27 | this PR | Player feedback: More > Feedback screen (write a note, see your own), `feedback` table kept apart from every reset path, admin list on More > Admin; tests prove it survives Start over, admin tools and reopening the database. No game numbers changed |
| 2026-11-26 | this PR | Emporium cards and Santa's Workshop recipe cards now share one `ItemStatBlock` component: power type medal (traps; bases show their affinity types), then small stat tiles (Power, Luck, Attraction (exact % for admins; charms show "Boost"), Rares) and a small note line for Good for and Affinity, in the same order. UI only, no numbers changed |
| 2026-11-26 | this PR | **Allure (eddy).** Attraction no longer rolls for an encounter: every hunt meets an elf and uses bait, and attraction / 0.8 multiplies rare, mini boss and boss weights. New `allure.baseline` in constants; `impWeights` and `huntOdds` take it; UI says Allure; Silent Night badge now needs 4 escapes in a row. Not retuned. Simulator: 200/200 reach rank 5, median 1,289 hunts (was 1,652) |
| 2026-11-26 | this PR | Design only: random events after a hunt (boons from Santa and Mrs. Claus, Scrinch challenges) with 10 draft events, and a parked-ideas list. Reworked 27 Nov for Allure (#44) and eddy's answers: 2.5% per hunt, 25% boss-escape grudge, skip tolls, free rare Grand Gifts with a Santa's favour bar, events in every location. No game number changes |
| 2026-11-26 | this PR | Planned the Cheer Meter: +1 pip per catch (+2 rare or better), -3 on an escape, full at 10, then pick 1 of 3 boons from a pool of 14 (6 common, 5 rare, 3 legendary), Overcharge up to 15 pips with better draw odds and a -5 escape, and three Cheer charms that fill the meter faster. Design only, no numbers changed |
| 2026-11-27 | this PR | Cookie Pantry goals panel on the Hunt screen: "Rank up and move on" ticks at the next area's rank, optional "Unlock every portrait" shows caught/total. Client only, no rule changes |
| 2026-11-27 | this PR | Cheer card shows all active buffs (boons, gifts, event effects) with hunts or uses left. Client only, no rule changes |
| 2026-11-27 | this PR | Bait pillage fumble wording fixed (was "no bait left to take" even with bait in the sack); every hunt log entry shows the armed bait remaining |
| 2026-11-27 | this PR | **Travel resets the Cheer Meter (eddy).** Changing location clears pips, Overcharge, carry-over, an open draw and active boons (pity counters kept); the travel screen warns and the log notes it. Sim unchanged: median 1,234 hunts to rank 5, 1,243 to catch every elf. No content numbers changed |
| 2026-11-26 | #40 | Bases are drawn 30% lower under the trap in the trap stack. Imported all 97 custom art pictures (elves, traps, bases, baits, charms, materials, trap types, ranks, locations, map, brand, how-to) as resized WebP, replacing the generated SVGs and older PNGs; icons stay SVG; favicon now WebP. No rule or balance change |
| 2026-11-26 | this PR | Hunt log escapes now show the effectiveness tier ("Escaped. Weak chance") instead of the exact percentage; admins with the exact-odds toggle still see the percentage. Checked the New Catch popup and Hunters feed: they show no odds. Imp-file drop and pillage-risk percentages are unchanged |
| 2026-11-26 | #36 | Santa's Workshop recipe cards show the output's stats (power, luck, Good for, base type bonus, charm bonuses), traps show their power type medal; attraction stays behind the admin exact-odds toggle. Base type bonus now also shows on item lines in the Emporium and Arsenal |
| 2026-11-26 | #21 | **Six new optional bases (eddy).** Power, attraction and luck leanings at rank 2 (shop: Toffee Anvil, Chestnut Brazier, Wishbone Plinth) and rank 4 (crafted: Sleigh Runner, Gingerbread Cottage, Wishing Star Pedestal). Rank 4 bases get a +10% power `affinity` for matching trap types; `goodFor` line on item cards; 3 recipes, flavour, art. `simulate --without` leaves items out. Simulator: 200/200 reach rank 5, median 1,608 hunts with every base bought, 1,458 skipping them |
| 2026-11-26 | this PR | Hunt screen (eddy): equipped trap art moves to the left of the gear card with its stats (power, luck, Attraction and Catch bars) on the right, spaced evenly; the 2x2 gear grid stays underneath. UI layout only |
| 2026-11-26 | this PR | **Branching progression (eddy).** Luck rework: luck bonus is 3 x luck squared x a tier weight (common 1, rare 0.5, mini boss 0.25, boss 0.1), so luck builds catch minions and power builds catch bosses. Madame Shredwell is now weak to a new fourth power type, Carol. New side area, the Carol Loft (rank 2, 600 gold, needs the Wrapping Room, no boss key): 5 elves, 2 new materials, and the Carol Horn trap (600 power, luck 10). `side` and `after` on locations, `luck` in constants, Carol type medal, art, travel map pin. Simulator: 200/200 reach rank 5, median 1,458 hunts |
| 2026-11-26 | this PR | Attraction and catch chance shown as five-tier power bars instead of percentages; admin toggle (More > Admin) shows exact rates again |
| 2026-11-26 | this PR | Naughty List cards styled by rarity: per-tier background, portrait border, label colour and symbol, escalating glow and shine for rare, mini boss and boss; locked cards unchanged. No game numbers changed |
| 2026-11-26 | this PR | Best-traps power types also shown on every Travel map card and above each Naughty List location tab; Admin speed-run tools: reward multiplier, always attract and catch, grant gold, jump to rank, unlock all locations, stock up; admin-only on the server |
| 2026-11-26 | #27 | Achievements now show a 4-second non-blocking banner (with "+N more") instead of a popup, because early games had too many popups; the full popup stays only for Welcome back. The Achievement popups setting became New catch popups (default On). Canvas mockups updated |
| 2026-11-26 | this PR | Best traps overlay (power type medals) on the Hunt location banner from new `homeTypes` per location; Weak to row with medals on every Naughty List card, locked ones included. No balance change |
| 2026-11-26 | #26 | Planned a New Catch popup for the first catch of each elf (portrait unlocked, tier colours, tiles, Naughty List progress, Open file and Keep hunting), with a canvas mockup. Design only |
| 2026-11-26 | #26 | Frozen top header (eddy): title and player bar merged into one header pinned at the top of every screen, with the rank progress bar on its bottom edge; the location banner moves below it and no longer carries the player bar. Canvas mockups updated. UI design only |
| 2026-11-26 | #26 | Built: `TopHeader` pinned outside the scrolling area on all main screens (replaces the title strip and player bar); pressing Hunt (button or Space) smooth-scrolls so the Hunt log heading sits at the top of the list (instant with reduced motion); New Catch popup (`newcatch.tsx`, tier colours, power, weaknesses, points, Naughty List progress via `listProgress`, Open file and Keep hunting; Quiet toast when achievement popups are off) shown before achievement popups. No game numbers changed |
| 2026-11-26 | this PR | **Boss keys (eddy).** Unlocking a location now also needs the boss key of the location before it: the local boss drops it on the first catch (Madame Shredwell: Gift-Tag Key for the Toy Workshop; General Grimbolt: Cog Key for the Reindeer Stables; the Pantry has no boss, so the Wrapping Room needs only rank and gold). `key` block in `content/locations.json`, `keys` in the save, `grantKeys()` migration on load for old saves, "Key found" pill in the hunt log, key hints on the Travel map, speed-run Unlock grants keys. Simulator: 200/200 reach rank 5, median 1,447 hunts |
| 2026-11-26 | this PR | Admin speed-run: "Unlock all elf portraits" gives every elf 1 catch (silent badges, boss keys follow); admin-only |
| 2026-11-26 | this PR | **Hexed elves and home power types (eddy).** New story: Scrinch took over the lair and hexed Santa's elves, who replace the imps; catching them goes on The Naughty List and Mrs. Claus's cocoa brings them round. Renamed Crumb Elf, Sootcap, Gingerbread Rascal, Glitterbug, Wind-up Elf and General Grimbolt (a hexed nutcracker soldier), with new ids; the Stables boss is now Cinderhoof, an original hexed reindeer (no Rudolph: trademarked), and Grizzlewick is parked. Rank 3 is Hex Tracker. Power types by location: Wrapping Room weak to Starlight / resists Clockwork, Toy Workshop weak to Clockwork / resists Frost, Reindeer Stables weak to Frost / resists Starlight, Pantry a teaching room; 16 elves' weaknesses changed (table above). All elf text rewritten (flavour, letter, welcome, location intros and hints with the room's type, achievements, screens, How to play); hint sheets allow 5 steps. Simple generated SVG portraits for all 23 elves and the "?" card; the old imp PNGs moved to `art-archive/imps/`, other custom art kept; new elf portraits, the icon and key art added to the art backlog. Saves, badges and log entries with old ids are rewritten on start. Simulator: buys one trap of each type before the order board; 200/200 reach rank 5, median 1,403 hunts (was 1,503), Snow Globe Prison now bought by 94% |
| 2026-11-26 | this PR | My profile gets a rank hero at the top: big rank badge, name, rank, points, points to the next rank and a progress bar. UI only; no balance change |
| 2026-11-26 | #24 | Design pass against every phone screen on the UI canvas. Fixed: the welcome popup now shows again after Start over without a reload; each of the 55 badges has its own emblem (the feed no longer shows "?" for an earned secret); progress reads `312 / 500 hunts` and `Best run 7 / 10`; the badge sheet says which hunt earned a badge (`achievementHunts` in the save) and has a handle and a Close button; the quiet toast shows the frame and "tap to view"; the hint sheet has its title in the location's colour and Open Workshop and Close buttons. Top of the List now needs at least one other hunter, so a lone player doesn't get it on hunt #1. No game numbers changed |
| 2026-11-26 | this PR | **Early-game onboarding (eddy).** Starting gold 200, badge rewards (free charms and higher-tier bait by frame, logged in the hunt log and on the banner), a close button on achievement banners, and one-time Hunt-screen tips (buy and equip a new trap, equip your first charm). `startingGold`, `achievementRewards`, optional `reward` on achievements, `rewards` on the achievement log event. Simulator: 200/200 reach rank 5, median 1,652 hunts (was 1,608) |
| 2026-11-26 | #23 | Built achievements: 55 in `content/achievements.json` with a rules engine (`src/engine/achievements.ts`), `achievements` and `tally` in the save, one-time backfill for old saves, an `achievement` hunt-log row, Silver, Gold and Secret badges in the Hunters feed, the earn popup and quiet toast (new setting), and My profile with Stats and Achievements tabs and a badge sheet; `GET /api/achievements`. Built the welcome popup (`welcome` in `story.json`, `welcomeSeen`, `POST /api/welcome`), the 2x2 gear card, and 3D CSS medals for badges, power types and the gold coin. Audit of the location screens against the plan: added panel icons, the sleigh on the Readiness bar and the last-change line. Simulator: unchanged balance (200/200 reach rank 5, median 1,503 hunts); median 42 of 55 badges |
| 2026-11-26 | #22 | Custom PNG art for the remaining 15 imp portraits (`sprinkle_snatcher`, `chimney_soot_imp`, `jarbelly`, `ribbon_tangler`, `tape_biter`, `bow_burglar`, `spoolwick`, `cog_pincher`, `paint_smudger`, `stuffing_ripper`, `hammerhand`, `hay_hoarder`, `bell_thief`, `harness_snipper`, `antler_ripper`), generated with Gemini. All 24 imps (`baron_crumblewick` parked in the location rework) are now custom art. No game numbers changed |
| 2026-11-26 | #20 | Custom PNG art for the 3 new Starlight traps (`starlit_stocking`, `star_lantern`, `constellation_wreath`) and `yule_log_base`, generated with Gemini and cut out with `rembg`. All traps and bases are now custom art. No game numbers changed |
| 2026-11-26 | #19 | Custom PNG art for the brand slot (`icon`, `key_art`) and all 5 rank badges, generated with Gemini. No game numbers changed |
| 2026-11-26 | #18 | Custom PNG banners for all 4 locations (`cookie_pantry`, `wrapping_room`, `toy_workshop`, `reindeer_stables`), generated with Gemini. No game numbers changed |
| 2026-11-26 | #19 | Planned a one-time welcome popup for new games and Start over, with its text and a canvas mockup. Design only |
| 2026-11-26 | #19 | Player bar (eddy): gold reads "3,412 Gold" with the gold coin icon after it on every screen; canvas mockups updated. UI design only |
| 2026-11-26 | #19 | Merged main after #18: location objectives and pillage on escape are built, so their 9 achievements count from the start (screen totals now 55) |
| 2026-11-26 | #19 | Badges drawn as 3D metal medals (bevelled rim, recessed face, embossed emblem, gloss, light sweep in the popup); the same style for the power type icons on the Hunt screen and the gold coin in Santa's Workshop; canvas mockups updated. UI design only |
| 2026-11-26 | #19 | Hunt screen (eddy): trap and base names move off the art into their own boxes; the art sits on top and Trap and Bait over Base and Charm form a 2x2 grid under it; the Trap box's icon is its power type. Canvas mockups updated. UI design only |
| 2026-11-26 | #19 | Planned achievements and badges: 55 achievements in 8 groups (first steps, hunting, ranks, Naughty List, bosses, power types and gear, location objectives, secret) with names, conditions, Bronze/Silver/Gold frames and badge art briefs; the earn popup (with a quiet toast option and hunt-log event), the Achievements tab in a new My profile page (earned in colour, unearned greyed with progress, secrets as "?"), and how it would be built. Badges only, no rewards, so no numbers or simulator results changed. Design only, no code |
| 2026-11-26 | #18 | Location objectives built. Cookie Pantry simple start: new `uncommon` tier (Chimney Soot Imp, Jarbelly at power 180, gold 40, points 70, Cookie Tin 30%), Gingerbread Imp drops Brass Spring 15%, Baron Crumblewick parked. Wrapping Room bait ladder: Sugar Twist, Ribbon Candy and Golden Bow Bonbon with two recipes; rare, mini boss and boss gated behind ladder baits; Madame Shredwell also drops 5 Jingle Bell Charms 25%. Toy Workshop order board (3 slots, Inspection every 3rd order brings Hammerhand, 5-slot Rush order brings Foreman Grimbolt, Toy Crate 400 gold plus a bonus). Reindeer Stables sleigh run (40 hunts, Readiness 5/12/20 per common/rare/mini boss catch, thieves take 8/5, Antler Ripper from 50, launch pays 2,000 gold and a Silver Sleighbell and brings Grizzlewick, a failed run pays 10 gold per Readiness). `objectives` in the save, `POST /api/objective`, first-visit `arrival` log entries, intros and hints in `story.json`, hint sheet and per-location panels on the Hunt screen. Simulator: 200/200 reach rank 5, median 1,503 hunts |
| 2026-11-26 | #18 | Pillage on escape built: chance and losses per imp tier in `constants.json` (common 3%, rare 8%, mini boss 35%, boss 60%; bosses take gold, bait and points), bait thieves use a per-imp rule (`stealsBait` removed), safety rails (gold floor 100, no rank loss, rank 1 keeps points, armed bait only). Hunt log Pillaged pill and text, Pillaged history filter, boss pillages in the Hunters feed, red flash and shake, pillage risk in imp files, How to play section and diagram. Simulator: 200/200 reach rank 5, median 1,398 hunts (was 1,357) |
| 2026-11-26 | #17 | Power type Holly renamed **Starlight** (Christmas-star magic, strong against shadowy imps). Its traps reworked: Stocking Snare -> Starlit Stocking (`starlit_stocking`), Holly Noose -> Star Lantern (`star_lantern`), Wreath of Thorns -> Constellation Wreath (`constellation_wreath`, recipe id too), with new flavour text and imp weakness hints. Simple generated SVGs for the three traps and the Starlight badge replace the old Holly PNGs/SVGs and are queued for Gemini in ART_PROGRESS.md. Saves and hunt-log entries with the old ids are rewritten when the server starts. No numbers changed; simulator run unchanged apart from names (100/100 reach rank 5) |
| 2026-11-25 | #16 | Planned location objectives: Cookie Pantry becomes a simple start (common, uncommon and rare imps, no boss), Wrapping Room bait ladder (eddy's tiered bait-ingredient loop), Toy Workshop order board, Reindeer Stables sleigh run, Tangle Meter kept as a spare; first-visit intro log entries, a hint button and a mechanic panel per location (UI sketches, canvas mockups and first-draft text); recorded what the engine already supports. Design only, no code or numbers changed |
| 2026-11-25 | #15 | Added docs/ART_PROGRESS.md tracking which of the 56 remaining non-icon art assets still need custom AI-generated pictures (per slot, with ids), linked from docs/ART.md and docs/PLAN.md. No art files or game numbers changed |
| 2026-11-25 | #14 | Custom PNG art for the 8 traps and 4 of 5 bases (`cardboard_box`, `gingerbread_slab`, `candy_cane_platform`, `ice_block`; `yule_log_base` still generated SVG), generated with Gemini on a plain background then cut out locally with `rembg`. Rest of the non-icon art (baits, charms, materials, trap types, brand, locations, map, how-to, remaining 15 imps) still queued, paused on Gemini's daily image-generation limit. No game numbers changed |
| 2026-11-25 | #13 | Custom PNG portraits for all 10 cookie-pantry/wrapping-room/toy-workshop/reindeer-stables imps (`crumb_imp`, `gingerbread_imp`, `baron_crumblewick`, `glitter_imp`, `madame_shredwell`, `windup_imp`, `foreman_grimbolt`, `carrot_crook`, `grizzlewick`, `_locked`), generated with an AI image tool and dropped in per docs/ART.md; `npm run art` picked them up as custom and left the other 15 imps on generated SVG. No game numbers changed |
| 2026-11-25 | #12 | Intro letter from Santa (`content/story.json`), logged as a Story event when a game starts (sign-up and Start over) and shown on How to play. No numbers changed |
| 2026-11-25 | #11 | New phone-first UI (layout D2) with all art and flavour text wired in: bottom menu, hunt log with events and full history, Arsenal, quick bait sheet, item and imp files, Elf Emporium, Santa's Workshop, More pages (travel map, Hunters leaderboard and catch feed, stats, how to play, settings, admin, account). Open sign-up with an admin switch replaces invite codes; password change. Engine records first catches, imps seen and gold earned (no numbers changed; simulator results unchanged: 200/200 reach rank 5, median 1,357 hunts). Pull requests also publish a test image `:pr-<number>` |
| 2026-11-25 | #10 | Art: 97 original SVG assets for every UI slot (icon, key art, traps, bases, baits, charms, materials, trap types, locations, map, imp portraits and locked card, ranks, icons, How-to-play diagrams), `npm run art` generator, `art/manifest.json` with regeneration prompts, naming guide in docs/ART.md, manifest coverage test. No game numbers changed |
| 2026-11-26 | (this PR) | `integration` test branch: CI builds on it and publishes the `:integration` image; sample `naughty-list-test` NAS project on port 8082 with its own data folder; workflow documented |
| 2026-11-25 | #8 | Deploy guide: playing away from home over a WireGuard VPN with plain HTTP, and a fix for Chrome switching to HTTPS; Cloudflare kept as an optional alternative |
| 2026-11-25 | #9 | Flavour text: tagline, description and backstory for all 34 items and 24 imps, plus a rumour for each imp, in `content/flavour.json` with length limits and completeness checks. No numbers changed |
| 2026-11-25 | #7 | NAS port changed to 8081 and time zone set to Asia/Singapore in compose.yaml and the guides |
| 2026-11-25 | #6 | Save-file start-up fix: entrypoint repairs root-owned save files or falls back to root, server explains save-folder problems in plain words, smoke test covers locked save files |
| 2026-11-25 | #4 | Start over: per-player wipe with a confirmation dialog, restart log (own and admin view); Invites tab renamed Admin |
| 2026-11-28 | UI wording | Hide farm and push terms from players (Budget/Premium bait labels, neutral location text), stage card and Gold this session card admin-only, red bold "Won't work in the ..." warning on the bait sheet, Bait Ladder hints per tab (faceoff advice only on the top tab) |
| 2026-11-29 | UI fixes | Removed the "While the run is on ..." line from the Reindeer Stables sleigh run box (rules unchanged). The Emporium Bait shelf is grouped by location in area order, with a header per area |
| 2026-11-29 | UI help tips | Hunt screen "Catch" bar renamed Effectiveness; small ? tips next to Power, Luck, Allure and Effectiveness (hover/focus on desktop, tap on phones). No rules or numbers changed |
| 2026-11-29 | UI polish | Stat ? tips now open and close on click or tap only (no hover) with white text; the sleigh thief log line ("The elf pillaged you for an extra N gold looking for Hot Cocoa") is red, Hot Cocoa bold red. No rules or numbers changed |
| 2026-11-25 | #3 | NAS deploy: compose file with optional Cloudflare Tunnel, DEPLOY.md guide, entrypoint that fixes save-folder ownership, image smoke test in CI |
| 2026-11-25 | #2 | Milestone 3: accounts (first one is admin), invite codes, server-side hunts with rate limit, SQLite saves, login screen and Invites tab; local run steps |
| 2026-11-25 | #1 | Plan added to the repo; milestones 1 and 2 built; first simulator run recorded |

# The Naughty List

A Christmas elf-trapping browser game for eddy and friends. Scrinch, a horned devil, has hexed Santa's own elves and taken over his secret lair at the North Pole. Santa hires you as an elf hunter: arm a trap, a base, a bait and a charm, then hunt, back to back, with **no wait timer**. Bait cost paces progress instead.

- Four main areas plus an optional side area (Cookie Pantry, Wrapping Room, Toy Workshop, Reindeer Stables, Carol Loft), 29 elves with rares, mini bosses and local bosses, and ranks 1 to 5.
- Gold buys gear in the Elf Emporium; boss loot crafts stronger gear in Santa's Workshop; every elf you catch joins your Naughty List collection.
- Every hunt meets an elf (Allure), a Cheer Meter gives pick-1-of-3 boons, and Santa and Mrs. Claus drop in with gifts. Achievements, badges and a hunters' leaderboard keep friends competing.
- Phone-first web page with original art, accounts with open sign-up, server-side hunts and SQLite saves.

## Current version: 1.3.2

Release notes for every version are in [CHANGELOG.md](CHANGELOG.md). The version lives in `package.json`.

### What's new

1.3.2 (2026-12-09), patch:

- Kitchens ask you to confirm before a dish leaves a stove, kitchen actions appear in the hunt log, and heat notes name the stove slot.

1.3.1 (2026-12-08), patch:

- Redesigned Kitchens objective box, a "How does this work?" sheet, and a free Skip button for banquets when you have no spoons.

1.3.0 (2026-12-08), Hearthfire Kitchens:

- A new optional rank 4 cooking area: dishes, tickets, banquets and cook-offs against five chefs and the Head Chef.
- New Hearthfire type, two traps, all-new art for 11 elves, the badge and 15 dishes.

1.2.2 (2026-12-04), patch:

- Bosses that escape take at most 1 boss lure, and only 15% of the time.

1.2.1 (2026-12-03), patch:

- Commodore Gleamtusk has his real portrait; the Admiral's Lair is now the Sunken Vault and the flare is the Commodore's Flare.
- Bell Chambers can be charted (16%), and boss key and Vault hints are clearer.
- The wiki shows pictures for every trap and master trap.

1.2.0 (2026-12-02), Act II and Elf Guilds:

- Five new areas (Brine Shelf, Thermal Vents, Chime Gallery, Snowlight Playhouse, Sunken Bell-Vault) with 44 elves, ranks 6 and 7, new gear and art.
- Snowlight Playhouse setlists and Sunken Bell dives with Air Module tank upgrades.
- Elf Guilds and a Guild Hall in the Workshop (now HQ).
- Commodore Gleamtusk's portrait is a placeholder until the next minor version.

1.1.2 (2026-11-30), patch:

- Santa's trust takes three times as many catches per level (300, 750, 1,350, 2,100, 3,000), with a Grand Gift every 900 trust after level 5.
- The hunt log shows a sleigh launch or a failed sleigh run as its own entry.

1.1.1 (2026-11-30), Boss Duel and Santa's trust:

- The Boss Bell is now the Boss Duel: an enraged 2x boss, gear only, resets area progress win or lose, 30-hunt cooldown.
- Santa's trust replaces Santa's favour: per-area trust levels with Cheer perks, shown on a strip under the Hunt header.

1.1.0 (2026-11-29), economy and balance:

- Every area has its own bait; the wrong bait always fails. Cheap bait farms gold, pricey bait pushes at rares and bosses, and free Pantry Crumbs keep you hunting.
- Sleigh run: no per-hunt gold, Hot Cocoa 2,000, thief takes 4,000 on Hay Biscuit escapes, catches pay full gold.
- Attraction is now Allure; the Jingle Bell Charm adds +0.5. The Cheer Meter moves onto the Hunt button. Catch is now Effectiveness.
- New Steam Pearl and sealed Tide trap; saved gold and points are capped once to fit the new economy.

1.0.3 (2026-11-28), patch:

- More > What's new can show the latest notes popup again.

1.0.2 (2026-11-28), patch:

- Fresh release notes so the What's new popup shows once on the first load after updating.

1.0.1 (2026-11-28), balance and fixes:

- A popup asks you to refresh when the game has been updated, and checks when you return to an idle tab.
- Cinderhoof is much harder (about 25% with the best gear); commons, General Grimbolt and some gear were tuned; Carol Horn needs luck 1.
- Fixes: admin always-catch on bosses, the Cheer Meter resets on travel, and quiet-hunt and Carol Loft hint wording.

1.0.0 (2026-11-27), the first full release:

- Every hunt now meets an elf; bait attraction became **Allure** (and the Jingle Bell Charm now adds a big Allure boost), which pulls rarer elves.
- **Cheer Meter** with boons and Overcharge, plus Santa and Mrs. Claus boons and free Grand Gifts.
- Parallel Toy Workshop orders, tougher Madame Shredwell, a Cookie Pantry goals panel, and an all-elves Naughty List tab.
- Rank 5 now needs 217,000 points.

## How it's deployed

The game ships as one Docker image, built by GitHub Actions:

- Push to `main` publishes `ghcr.io/cheesezilla/naughty-list:latest`. A new version number in `package.json` also publishes a pinned image (for example `:1.0.0`), a `v1.0.0` tag and a GitHub Release.
- Push to `integration` publishes `:integration`, which runs as a test project on the NAS (port 8082). Feature PRs target `integration`; `main` only gets releases.
- The live game runs on a UGREEN NAS. In the UGOS Docker app, create a project from `compose.yaml`; the game is at `http://<nas-address>:8081`, with saves in `/volume1/docker/naughty-list`. An optional Cloudflare Tunnel in the same file lets friends play from anywhere.

Full steps: [Developer notes, Deployment guide](docs/DEVELOPER_NOTES.md#deployment-guide-nas) and [Releasing](docs/DEVELOPER_NOTES.md#releasing).

## Run it locally

Needs Node.js 22 or newer.

```sh
git clone https://github.com/cheesezilla/naughty-list
cd naughty-list
npm install
npm run play           # build and serve on http://localhost:8080
```

The first account you create is the admin. Other commands: `npm run dev` (hot reload), `npm test`, `npm run simulate`, `npm run balance`, `npm run check-content`. All game numbers live in `content/*.json`.

## Docs

- [Wiki](docs/WIKI.md): player reference and full-game walkthrough.
- [Developer notes](docs/DEVELOPER_NOTES.md): design, formulas, art, deployment, releasing.
- [Balance notes](docs/BALANCE.md): gear balance check and simulation reports.
- The UI design canvas is an artifact, linked in `CLAUDE.md`.

## Layout

```
content/          game data (JSON)
src/engine/       pure game rules (shared by server, client, simulator)
src/content/      content schema and loader
src/server/       Fastify server: API + built client
src/client/       Preact web client
scripts/          simulator, balance check, content check, server build
test/             Vitest tests
```

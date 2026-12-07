# Agent instructions (Claude, Codex and other coding agents)

Shared instructions for every coding agent working on The Naughty List. `CLAUDE.md` holds the core repo rules and is the source for them; read it first and do not copy its rules here, so the two files cannot drift. This file adds the workflow and the standing project rules. This is agent config, not a fifth tracked doc.

## Branches and PRs
- Open feature PRs against `integration`, branched from the latest `integration`. Merging builds the `:integration` image for the NAS test project.
- Never merge into `main`. A release is a PR to `main` (integration → main) that eddy merges. A release (tag, GitHub Release, `:latest` and version images) is built only after that merge, so never build or publish one earlier. Release steps are in `docs/DEVELOPER_NOTES.md` (Releasing); a release PR also updates `README.md` (Current version, What's new), `CHANGELOG.md` and `content/releases.json`.
- Another agent may be working at the same time. Keep PRs small and focused, one task per PR, and rebase on the latest `integration` before pushing.
- When a PR merges, check the other open PRs. If one now conflicts, resolve it without asking: keep both sides' changes and rerun the tests.

## Checks
- Run `npm run typecheck` and `npm test` before every PR.
- After changing `content/*.json`, run `npm run check-content`, `npm test` and `npm run simulate`.
- Balance PRs (gear, elf power, luck, effectiveness, prices, recipes, catch formula) also run `npm run balance` before and after, refresh the report with `npm run balance -- --write`, and say in the PR which flags changed. Thresholds are in `balance/thresholds.json`; new elves, traps and baits need entries there. CI only warns.
- Simulator reports must give game length as hunts to rank 5 and hunts to catch every elf (100% portraits).

## Docs
- Exactly four tracked docs: `docs/DEVELOPER_NOTES.md`, `docs/BALANCE.md`, `docs/WIKI.md`, and the UI layouts canvas (an artifact with no repo file). Do not add other doc files. `README.md` and `CHANGELOG.md` stay short.
- Every PR keeps the affected docs current (see `CLAUDE.md` for exactly what to update).
- The claude.ai artifact copies of the docs and the canvas are republished by Claude, not by other agents. If your PR changes a doc or a screen layout, say so in the PR description (which doc, which sections) so Claude can republish it.

## Game rules for content
- Keep the game original: no names, art, text or data tables from existing games.
- Game numbers live in `content/*.json`, not in code.

## Art rules
- Style: 3D, Disney/Pixar-like, whimsical. Traps and bases are transparent with no shadow, and traps look like working capture devices. Locations are distinct biomes.
- Elf and creature art is full body, not head-and-shoulders.
- Workflow: upload the approved Dough Pincher image to ChatGPT as the style reference. Give the elf's backstory and behaviour (do not describe the image) and ask for unique facial features and a theme-fitting outfit. Generate in batches of 3 and get eddy's approval for each batch. Master prompt: `art-prompts/all-artwork-prompt.txt` in the project files. Naming and swap rules are in `docs/DEVELOPER_NOTES.md` (Art).

## PR descriptions
Say what changed and why, which docs changed, which checks you ran, and any balance flags that changed.

# CHANGELOG

## [2026-11-30]

- pf1e-char-sheet v1.1.0-beta.4, ideas from upstream's 5e sheet:
    - **PF1e sheet** in a token's right-click menu opens the sheet in a window of its own (mod API 0.7's
      modals), draggable and closed with Escape, for whoever may open the sheet's tab
    - Alt-click a d20 roll to roll it twice and keep the higher, Ctrl- (Cmd-) click to keep the lower
    - `USAGE.md` for other mods using the sheet's API, and its types importable from the package
      (`import type { Pf1eSheetApi } from "@planarally/pf1e-char-sheet"`)
    - each open sheet (tab or window) keeps its own token's Custom Data loaded, so one can't release
      the other's

- pf1e-char-sheet v1.1.0-beta.3:
    - built against mod API 0.7 (`@planarally/mod-api` ^0.7.0); older servers keep working with what they have
    - the workarounds for things 0.7 now types use the official API, each still checked at runtime for older
      servers: the DM check, DataBlock access levels, `provideApi`, the compendium panel system, renaming the
      token, trackers (`getAll` / `add`), and reading a token's Custom Data (`systemsState.customData`, with
      `customData.export()` as the fallback)
    - the Health check recognises mod API 0.7, and no longer reports the functions only older servers need
      (the dice panel, the 2d engine, `customData.export`) as missing on a server that has their replacement

## [2026-11-12]

- pf1e-char-sheet v1.1.0-beta.2, for PlanarAlly's November `dev` additions (each only takes effect on a
  server that has it; older servers are unchanged):
    - DataBlock access levels: a monster's or NPC's sheet is made DM-only on the server, so a player
      with edit access to the token can't read its stat block. New ones are created that way, older ones
      switch when the DM opens them, and a token that became a character gets its owners' access back.
      The Health check shows the sheet's access
    - `provideApi`: other mods can read a token's sheet (adjusted or as stored), its roll field names
      and rules text through `getModApi("pf1e-sheet")`; read-only, and a monster's sheet is DM-only

## [2026-10-16]

- pf1e-char-sheet v1.1.0-beta.1:
    - mod API 0.6 (`@planarally/mod-api` ^0.6.0):
        - rolls go through PlanarAlly's new dice API when the server has it: one click, PlanarAlly's own
          roll (3D dice, notification, history), shared as the player's dice tool or "for me only".
          Older servers keep the dice panel / quick roll
        - compendium entries are registered with the new schema (`system: "pf1e"`, the rule's kind) and
          read back through `compendium.getEntries`; older servers still get the `kind` they read
        - the Custom Data lease uses `customData.loadAndDropState` when there is one
        - the natural 20 / 1 animation also reads the new roll outcome format
    - the Diagnostics reports show the server's PlanarAlly release and build (Docker tag and commit, or
      git describe), explained, and the mod API features it has, so a dev and a stable server can be
      told apart in a bug report
    - one compendium entry per special across level-ups: specials are stored under their name without
      the per-level part ("Trap Sense +2 (Ex)" -> "Trap Sense"); different texts with the same short
      name get their source added. 1.0 sheets move over when opened, and the old full-name entries stop
      being listed once their text is under the short name (they're kept, so nothing breaks)
    - CharSheet.vue is being split up: the Adjustments, Feats, Inventory, Config and Diagnostics tabs and
      the rule card are now components in `src/sheet/`, sharing the sheet through `context.ts`, and the
      styles moved to `src/sheet/sheet.scss`
    - mutagens and cognatogens from the Hero Lab export become adjustments ("From Hero Lab" on the
      Adjustments tab). One that was active in the export (its penalty already shows in the scores)
      starts ticked and is taken out of the numbers when unticked; the guess can be corrected on the tab
    - ticking a mutagen drinks a dose: one use of its resource on the Resources tab (and its tracker)
    - an investigator's Studied Combat becomes an adjustment too: insight bonus on melee attacks and a
      bonus on melee damage, from its special
    - finesse weapons: a melee weapon that Hero Lab's numbers show attacking with Dex follows Dex
      adjustments, and adds Dex to damage with Fencing Grace, Slashing Grace, Dervish Dance or agile
    - Reduce Person built-in adjustment
    - a spell prepared more than once ("Cat's Grace (x2)") is listed once with its count, so its rule
      card and compendium entry are the spell's own
    - fix: a lower Dex no longer lowers flat-footed AC while its modifier stays positive

## [2026-10-13]

- pf1e-char-sheet v1.0.0, the first stable release:
    - safer shared rules storage: the compendium's rules text is spread over 32 room blocks, and text
      only comes off a sheet once the server is known to have that rule, so a client with an older
      copy (another map location, or two imports at once) can no longer lose it; a lost rule is written
      back from a sheet that still has it. Rules stored by the 0.22 betas are still read
    - the rules blocks' watchers re-register on any change and are stopped when the mod unloads
    - adjustments: a Dex change only adds to AC up to the armor's max Dex bonus, two-handed weapons get
      1.5x a Strength bonus to damage, and a Constitution change raises max HP by hit dice
    - unit tests (Vitest) for the parser, adjustments, rules storage, resources, spells, nat 20/1
      detection and the update check, and a pull-request check (`ci-pf1e.yml`) that builds every mod
      and runs the sheet's lint, format check and tests
    - out of beta: version 1.0.0, README and mod description updated

## [2026-10-12]

- pf1e-char-sheet v0.22.0-beta.5:
    - a character's specials (class features, racial traits, item abilities) go to the "PF1e (Hero
      Lab)" compendium too, under Specials (by category or source), and their rule cards can open their
      compendium page. Existing characters move theirs when their sheet is opened. A monster's or NPC's
      specials stay on its DM-only sheet
    - a natural 20 or natural 1 on any d20 roll (PlanarAlly's dice panel, shared rolls, the sheet's
      rolls) plays a short animation over the map; it can be switched off per browser on the Config tab
- pf1e-char-sheet: merged upstream's "Update mods to dev server"; the sheet now uses
  `@planarally/mod-api` 0.4.0 and its shared Vite setup (`modOptions`), so `pnpm dev` serves it with hot
  reload on port 5278
- pf1e-char-sheet v0.22.0-beta.4:
    - on servers with the compendium (mod API 0.2), feat, spell and skill rules text is stored once
      per campaign (a room data block) and registered as the "PF1e (Hero Lab)" compendium book instead
      of on every sheet (about two thirds smaller); the sheet reads the text from the compendium. Older
      sheets move their text there when first opened. Specials stay on the sheet. Uses
      `@planarally/mod-api` 0.2.0; older servers keep the text on the sheet
    - skills, feats, spells and specials show a styled rule card after a hover (2 seconds by default, set
      on the Config tab) instead of a plain tooltip;
      click to pin it, and a pinned card can open the rule's compendium page
    - the Spells tab lists only spells the character can cast now (Hero Lab also exports spells known
      above the class's highest castable level) and no longer repeats each spell's text, which is on
      its rule card
    - each spell shows its casting defensively check (concentration bonus, +4 with Combat Casting,
      vs DC 15 + 2 × spell level) with a Roll button

## [2026-10-09]

- pf1e-char-sheet v0.22.0-beta.3:
    - new **Sheet** tab laid out like Hero Lab's printed sheet (black bars, labels and boxed numbers)
      with the paper breakdowns: AC = 10 + armor + shield + Dex..., saves = base + ability + magic +
      misc, initiative, CMB / CMD, ability base scores, weapon blocks, skills = ability + ranks + misc,
      combat maneuvers, languages, money and XP. Adjustments show in a Temp box. Highlighted totals
      roll; M boxes choose the dice macros. It replaces the Core, Combat and Skills tabs; HP push,
      auras and Custom Data moved to a new **Token** tab, and the other tabs use the same style.
      Re-import to fill in the breakdowns
    - hovering a skill shows its Hero Lab rules text with the total's breakdown and any situational
      modifier (marked *), like Hero Lab Classic; re-import to fill it in. Feats (with their
      category) and specials (with type, source and uses) show their rules text on hover the same way
    - **Config** tab: hide Sheet sections, individual weapons and skills (or every skill without
      ranks) and whole tabs, per character and kept across re-imports; hidden weapons and skills also
      leave the dice macros
    - Resources tab: every limited-use ability, charged item and spell level's slots with its uses
      left (− / + or type a number), kept on the sheet whether or not it is tracked on the token; a
      tracked one stays in step with its tracker both ways. **New day** refills the daily ones
      (not charges). Re-importing the same character keeps the uses left. The trackers list moved
      here from the Core tab
    - trackers are opt-in: a resource only gets a tracker on the token once its **Track** box is
      ticked (sheets imported before keep the trackers they have)
    - the Initiative, Fortitude, Reflex and Will dice macros can each be switched off on the Combat
      tab
    - the Combat tab shows the speed before armor and load next to the effective one ("20 (base
      30)"), like Hero Lab's "30/20"
    - the update banner links straight to the GitHub Releases page
    - the oracle's Life Link becomes a radius aura for its range (e.g. 140 ft.); Hero Lab lists it
      under other abilities, not auras
- pf1e-char-sheet v0.22.0-beta.2: the mythic path and tier are imported (Hero Lab only lists them
  in the class summary, e.g. "Hierophant 1") and shown in the Classes table on the Core tab

## [2026-10-08]

- pf1e-char-sheet v0.22.0-beta.1, the first beta release:
    - released as a `.pam` on GitHub Releases by a workflow (`.github/workflows/release-pf1e.yml`)
      when a `pf1e-v<version>` tag is pushed; README has install, bug-report and release steps
    - MIT licensed (`LICENSE.md`, included in the `.pam`)
    - update check understands pre-release versions (`0.22.0-beta.1` < `0.22.0-beta.2` < `0.22.0`)
    - fixed: Duplicate token could take a token the DM clicked while waiting for the copy
    - fixed: with several players connected, a tracker change was written to the sheet by every client
    - fixed: damage with more than one dice term ("1d8+2d6 fire") was cut short or adjusted wrongly
    - fixed: a max HP of 0 was pushed to the HP tracker; clearing the current-HP field stored a non-number
    - fixed: a spell listed twice in the Hero Lab export showed up twice
    - fixed: spells with an empty class attribute were matched to the first spellcasting class
    - re-importing the same character keeps current HP (full stays full, otherwise capped at the new max)
- Add 5e SRD 5.1 mod
- Add license to .pam file in zip script
- pf1e-char-sheet v0.21.2: the update check writes its outcome to the browser console
  (`[pf1e-sheet] update check: ...`): installed vs GitHub version, or why GitHub couldn't be reached
- pf1e-char-sheet v0.21.1: trackers are labelled by how their uses work ("3 per day", "20 rounds per
  day", "50 charges", "N uses") instead of always "per day"; wands and other charged items don't
  recharge
- pf1e-char-sheet: the import message can be dismissed (✕), and with more than 5 trackers it gives
  a count instead of every name

## [2026-10-07]

- pf1e-char-sheet v0.21.0:
    - trackers for every x/day and x/round ability (Hero Lab's tracked resources) and for spell slots
      per day, created on import and kept in step on re-import without touching current values
    - Spells tab of its own, only when there are spells, with DC, range and duration
    - spell dice macros: a Macro toggle per spell with a formula guessed from the spell's text (editable)
    - fixed: spells without a spell class (e.g. a monster's racial spellcasting) were dropped on import
    - update check: the DM sees a message on the sheet when a newer version is on GitHub
    - Duplicate token button on the monster/NPC sheet: copies the token (PlanarAlly's own copy & paste)
      with its sheet, trackers, auras and dice macros
    - Track checkboxes on the Specials tab switch individual ability trackers off and on

- pf1e-char-sheet v0.20.0:
    - limited sheet for monsters and NPCs: any token that isn't a character gets a DM-only sheet with
      Core, Combat, Skills, Adjustments and Specials tabs, filled from a Hero Lab import
    - uses the official `@planarally/mod-api` types for trackers, the event bus, data blocks and tab
      registration, and implements `dispose`
    - the sheet follows the focused token instead of the active character
    - Adjustments tab: built-in PF1 buffs and conditions plus custom adjustments, toggled on and off,
      with PF1 stacking, applied to the sheet's numbers, rolls and dice macros
    - damage macros use only the leading dice formula ("2d6+4 plus grab" -> "2d6+4")
    - fixed: an open sheet kept showing the old current HP after the token's HP tracker was edited

## [2026-10-06]

- removed the api lib in favour of the new npm package `@planarally/mod-api`
- updated all mods to the latest state where relevant
- fixed the obfuscated trackers mod colour setup
- swapped out prettier+eslint for oxfmt+oxlint
- Added pf1e-char-sheet mod (v0.18.0): Pathfinder 1e character sheet with Hero Lab XML import,
  HP tracker sync, auras, and dice rolls from the token's Custom Data
    - one roll button per iterative attack (`+13/+8/+3`)
    - Diagnostics tab reduced to two read-only reports: a health check and a full API dump
    - ported to the `@planarally/mod-api` npm package and the new toolchain
- pf1e-char-sheet v0.19.0: roll macros moved out of the `/rolls` branch to the top level of Custom Data,
  limited to initiative, saves, attacks and damage, plus skills picked in a new Macro column on the
  Skills tab; each weapon's attack and damage macros can be switched off in a Macro column on the
  Combat tab

## [2025-05-04]

- Updated all packages to the new version of the mod API
- Added wildsea mod
- Modified obfuscated-trackers example to configure the tracker in a separate shape tab

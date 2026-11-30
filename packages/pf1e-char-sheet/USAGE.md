# Using the PF1e sheet from another mod

The Pathfinder 1e sheet offers a read-only API to other mods, so an initiative tracker, a party
overview or a homebrew-rules mod can use a character's numbers without parsing Hero Lab files itself.
It needs PlanarAlly with mod API 0.7 or later (`provideApi` / `getModApi`), and the sheet mod enabled
in the campaign alongside yours.

## Setup

In this repository, add the sheet's package as a dev dependency, for its types:

```json
"devDependencies": {
    "@planarally/pf1e-char-sheet": "workspace:*"
}
```

Import only types from it:

```ts
import type { PF1Character, Pf1eSheetApi, Pf1eSheetModTag, SheetNames } from "@planarally/pf1e-char-sheet";
```

At runtime the sheet is a separate mod that PlanarAlly loads on its own, and your mod reaches it
through `api.getModApi`. Importing anything but types from the package fails to build. Outside this
repository, copy `Pf1eSheetApi` from [`src/modapi.ts`](src/modapi.ts) and the parts of
[`src/data.ts`](src/data.ts) you use.

## Getting the API

```ts
const SHEET: Pf1eSheetModTag = "pf1e-sheet";

function pf1eSheet(): Pf1eSheetApi | undefined {
    return api.getModApi<Pf1eSheetApi>(SHEET);
}
```

The lookup is reactive. It is `undefined` while the sheet mod isn't loaded, and a `computed` or `watch`
that calls it follows the sheet being enabled, disabled or reloaded.

Check `pf1eSheet()?.apiVersion`: it is `1` now, and goes up only when a change could break a mod that
uses it. `modVersion` is the sheet's own version, e.g. `"1.1.0"`.

## Reading a character

A sheet belongs to a token, identified by its `LocalId`.

```ts
const character = await pf1eSheet()?.getCharacter(shape);
if (character) {
    const will = character.combat.saves.will.total;
    const ac = character.combat.ac.normal;
    const perception = character.skills.find((s) => s.name === "Perception")?.total;
}
```

- `getCharacter(shape)` gives the character **as the sheet shows it**: the Hero Lab import with the
  sheet's enabled adjustments (buffs, conditions, mutagens) applied. Pass `{ adjusted: false }` for
  the import as stored.
- It is a copy: changing it changes nothing. Read it again for new values, e.g. on PlanarAlly's
  `tracker:updated` event for HP, or when your own UI needs it. It is not reactive.
- It is `undefined` when the token has no imported sheet, or when this user may not read it. A
  character's sheet can be read by the users who can edit the token (the DM always can). A monster's
  or NPC's sheet is given to the DM only, and the server enforces that too.

### What is in a character

`PF1Character` is in [`src/data.ts`](src/data.ts). The parts most mods need:

| Field                         | What                                                                      |
| ----------------------------- | ------------------------------------------------------------------------- |
| `identity`                    | name, race, alignment, deity, size, gender, age, hit dice, languages      |
| `classes`, `mythic`           | class levels (with archetypes), mythic path and tier                      |
| `abilities`, `abilityBase`    | ability scores, and the scores before items and buffs                     |
| `combat.hp`                   | `max`, `current`, `nonlethal`                                             |
| `combat.ac`, `combat.acParts` | normal / touch / flat-footed AC, and its parts (armor, dex, natural...)   |
| `combat.saves`                | `fort` / `ref` / `will`: `total`, and `base`, `ability`, `resist`, `misc` |
| `combat.initiative`           | initiative modifier                                                       |
| `combat.bab`, `cmb`, `cmd`    | base attack, combat maneuver bonus and defense                            |
| `combat.attacks`              | weapons: name, bonus ("+13/+8"), damage, critical, type, range            |
| `combat.speed`                | speed in feet (after armor), `baseSpeed` before it                        |
| `skills`                      | name, ability, ranks, total, class skill, trained only                    |
| `feats`, `specials`           | names, short descriptions, categories and sources                         |
| `spellcasting`                | per class: caster level, concentration, spells per day, spells            |
| `resources`                   | limited-use abilities and spell slots: `max`, and uses left               |

Optional fields (`?`) are missing on sheets imported by older versions; treat them as absent.

## Rolling dice

The sheet writes its numbers into the token's Custom Data, so dice expressions can refer to them.
`getRollFields(shape)` gives the field names for that token:

```ts
const fields = await pf1eSheet()?.getRollFields(shape);
if (fields) {
    await api.dice.roll(`1d20 + {${fields.will}}`, { shape, label: "Will save" });
    const stealth = character.skills.findIndex((s) => s.name === "Stealth");
    await api.dice.roll(`1d20 + {${fields.skills[stealth]}}`, { shape, label: "Stealth" });
}
```

| Field in `SheetNames`         | Value                                                                                                             |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `abilityMod.str`, ...         | ability modifier                                                                                                  |
| `init`, `fort`, `ref`, `will` | initiative and saving throw modifiers                                                                             |
| `cmb`                         | combat maneuver bonus                                                                                             |
| `skills[i]`                   | the modifier of `character.skills[i]`                                                                             |
| `attacks[i].atk`              | the first attack bonus of `character.combat.attacks[i]`; `offsets` has one entry per iterative attack (`[0, -5]`) |
| `attacks[i].dmg`, `damage`    | the damage macro's name, or the damage formula when it isn't a macro                                              |

Rolling against the field rather than a number means a value the table changes in PlanarAlly's Custom
Data tab, or an adjustment switched on in the sheet, carries into your rolls too. Don't write the
sheet's Custom Data yourself: the sheet rewrites its own fields on every change.

## Rules text

`ruleText(kind, name)` gives the full rules text of a feat, spell, skill or special (`kind` is
`"feat"`, `"spell"`, `"skill"` or `"special"`) from the campaign's **PF1e (Hero Lab)** compendium, or
`""` when no imported character has it yet. The same entries are in PlanarAlly's compendium for
`compendium.getEntries("pf1e", kind)`.

## Changing a sheet

The API doesn't change sheets: a sheet is the Hero Lab import plus the table's choices made on the sheet
(adjustments, uses left, current HP). Current HP and uses left follow the token's trackers, so
changing those trackers in PlanarAlly changes the sheet.

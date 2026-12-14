# P3 Reload fusion rules: sourced checks

Fetched 2026-12-14. Quotes are as the fetch tool returned them.
Status: CONFIRMED, PARTIAL, CONFLICT or UNCONFIRMED.

## a. Fusing or summoning above your level

Status: PARTIAL. Fusion is blocked (locked), not capped. Nothing found on
compendium summons above your level.

- Game8, Fusion Accidents Guide:
  https://game8.co/games/Persona-3-Reload/archives/442928
  "Several Personas in the Compendium will be locked from being fused
  until you reach their required levels."
  Accidents are the exception: "some of them may be of a level that is
  significantly higher than yours."
- Compendium summon above your level: not stated by any page read
  (Game8, Samurai Gamers Velvet Room guide, Gematsu/Atlus feature,
  dotesports, progameguides). Steam threads returned no post text.

## b. Skills inherited in a normal fusion

Status: CONFLICT on the count; CONFIRMED that the player chooses.

- Game8, Can You Inherit Skills:
  https://game8.co/games/Persona-3-Reload/archives/440333
  Reload "now allows you to choose which skills you want the Persona to
  inherit when fusing Personas." No count given.
- Samurai Gamers, Velvet Room guide:
  https://samurai-gamers.com/persona-3-reload/p3re-velvet-room-guide/
  New features include "being able to select inherited skills."
- Samurai Gamers, Skill Inheritance guide:
  https://samurai-gamers.com/persona-3-reload/p3re-skill-inheritance-guide/
  "Initially, only one skill will be inherited by the resulting Persona
  after fusion." / "the skill inheritance limit increases the higher the
  level of the material Persona used." It also talks of skills being
  "rerolled". No table, no formula.
- Rule tying the count to the ingredients' skill totals: UNCONFIRMED.
  No source read gives one.
- Restrictions (Samurai Gamers, same page): "Skills cannot be inherited
  if they are not compatible with the Persona created." and "Alice,
  Satan, and Messiah's exclusive skills cannot be inherited". Game8
  example: Jack Frost (ice) cannot inherit fire skills.

## c. Max skills per Persona

Status: PARTIAL (implied 8, never stated as a rule).

- dotesports:
  https://dotesports.com/persona/news/how-to-fuse-personas-in-persona-3-reload
  "If a Persona has eight skills, a new skill can replace these."

## d. Compendium summon cost

Status: CONFIRMED for base-level prices: 2000 + (St+Ma+En+Ag+Lu)^2
matches every published price found. UNCONFIRMED whether the in-game
price uses the registered copy's level/stats; no source says.

Stats are Game8's base stats (see recipes_sample.json).

| Persona    | Stat sum | 2000+sum^2 | Published  | Source           |
| ---------- | -------- | ---------- | ---------- | ---------------- |
| Pixie      | 13       | 2169       | 2,169 Yen  | Samurai Gamers   |
| Thor       | 211      | 46521      | 46,521 Yen | Samurai Gamers   |
| Pixie      | 13       | 2169       | ¥2,169     | fusion calc site |
| Angel      | 19       | 2361       | ¥2,361     | fusion calc site |
| Omoikane   | 28       | 2784       | ¥2,784     | fusion calc site |
| Forneus    | 28       | 2784       | ¥2,784     | fusion calc site |
| Jack Frost | 32       | 3024       | ¥3,024     | fusion calc site |
| Valkyrie   | 37       | 3369       | ¥3,369     | fusion calc site |
| Siegfried  | 172      | 31584      | ¥31,584    | fusion calc site |

- Samurai Gamers Pixie:
  https://samurai-gamers.com/persona-3-reload/p3re-pixie-persona-guide/
  "Pixie Information" table: price "2,169 Yen".
- Samurai Gamers Thor: https://samurai-gamers.com/?p=304200
  Price "46,521 Yen", Level 64, St 54 Ma 50 En 42 Ag 30 Lu 35.
- Fusion calc site pages:
  https://persona3reloadfusioncalculator.com/personas/<slug>/
  "Compendium cost". This is another calculator, so it may share
  aqiu384's formula rather than independently confirm it. The two
  Samurai Gamers prices are the stronger check.
- Gematsu (Atlus feature text):
  https://www.gematsu.com/2023/12/persona-3-reload-details-aigis-koromaru-ken-shinjiro-velvet-room-facilities-and-network-functionality
  "Once a Persona has been registered, you can summon it again for a
  monetary fee." No formula.
- Orpheus price: not fetched.

## e. Same-Arcana fusion

Status: PARTIAL. Rule sourced for original P3 only; Reload examples
sourced as recipes.

- Megami Tensei Wiki, Fusion (Persona 3 section; Reload section is
  empty): https://megatenwiki.com/wiki/Fusion
  Normal: result is "the first one whose base level is greater than the
  average of the base levels of the material Personas". Same Arcana:
  "it will instead be the first Persona whose base level is less than
  the average."
- persona3reloadfusioncalculator.com FAQ:
  https://persona3reloadfusioncalculator.com/fusion-calculator/
  "If both Personas share an Arcana, the same-Arcana rank rule picks
  another Persona of that Arcana based on the two levels."
- Worked example (Reload): Game8 lists Pixie from Silky + Tam Lin
  (both Lovers): https://game8.co/games/Persona-3-Reload/archives/442763
  Levels from the Samurai Gamers Lovers list
  (https://samurai-gamers.com/persona-3-reload/p3re-lovers-arcana-compendium/):
  Io 1, Pixie 2, Silky 5, Tam Lin 13, Carmen 19. Average 9, result
  Pixie (2).
- More same-Arcana pairs from the fusion calc site only (not Game8):
  Archangel (10) + Principality (16) -> Angel (4);
  Oberon (16) + Take-Mikazuchi (23) -> Forneus (7);
  Jack-o'-Lantern (15) + Hua Po (19) -> Jack Frost (8).

## f. Normal fusion result level

Status: PARTIAL. Game8 gives a formula and a rounding example, but the
example names no result Persona. The Steam guide with Siegfried +
Okuninushi was not reachable (Steam pages returned no post text).

- Game8, Fusion Guide and Chart:
  https://game8.co/games/Persona-3-Reload/archives/439718
  "find the average starting level of the two Personas you fused and
  round up if it is a decimal number."
  "(Starting Level X + Starting Level Y) / 2 = Level of New Persona"
  Example: "Temperance (12) + Star (39) / 2 = 25.5 -> 26"
  "The resulting level will determine which Persona of the resulting
  arcana is the closest."
  Game8's "closest" differs from the wiki's P3 rule ("first ... greater
  than the average") in e.
- Worked examples with named results (recipes from Game8; levels from
  the fusion calc site):
  Omoikane (7) + Pixie (2) -> Jack Frost (8), avg 4.5.
  Kurama Tengu (46) + Succubus (47) -> Siegfried (54), avg 46.5.
  Orpheus (1) + Pixie (2) -> Angel (4), avg 1.5.

## g. Accidents, boosts, forecast, moon

Status: Accidents CONFIRMED to exist; moon phase CONFLICT; Elizabeth or
Theurgy fusion boosts and Fusion Forecast UNCONFIRMED (no source found).

- Game8 Fusion Guide (439718): accidents happen "more often during New
  Moons".
- Game8 Fusion Accidents Guide (442928): "certain circumstances can make
  Fusion Accidents happen more frequently, like New Moons."
- Automaton:
  https://automaton-media.com/en/news/20240209-26974/
  "fusing on a New Moon can lead to increased chances of a fusion
  accident occurring"; "you can end up with either a downgrade or an
  upgrade"; "the skills a Persona will inherit through fusion will
  depend on the current moon phase".
- progameguides:
  https://progameguides.com/persona/how-to-try-fuse-higher-level-personas-in-p3-reload/
  Accidents are "very rare" and "likely to occur during or near each
  month's Full Moon". Conflicts with the three New Moon sources.
- dotesports (link in c): "The phase of the moon alters which skill the
  Persona inherits." "A high Social Link gives the new Persona extra
  experience points."
- Gematsu (link in d), Persona Conception: "Occasionally during Persona
  Fusion, the created Persona may come bearing an item. Level one of
  these Personas up to a certain point to receive it."
- Fusion Forecast: no Reload source names it. Search Fusion is
  documented instead (Gematsu, Samurai Gamers).
- Elizabeth requests or Theurgy items that boost fusion: no source
  found.

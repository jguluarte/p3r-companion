# Persona 3 Reload fusion rules

Rules a fusion calculator needs, each with its sources. Reload only (not FES or
Portable). Quotes are short excerpts as the fetch tool returned them.
**UNCONFIRMED** marks a rule where sources disagree or only one source says it.

Sources used:

- [G8-fusion] Game8, Fusion Guide and Chart:
  https://game8.co/games/Persona-3-Reload/archives/439718
- [G8-arcana] Game8, "All <Arcana> Personas" pages, each with an "Arcana
  Results When Fused With <Arcana>" table, e.g.
  https://game8.co/games/Persona-3-Reload/archives/439589 (Fool) through
  https://game8.co/games/Persona-3-Reload/archives/439613 (Aeon)
- [G8-inherit] Game8, Can You Inherit Skills?:
  https://game8.co/games/Persona-3-Reload/archives/440333
- [G8-passive] Game8, passive skill list:
  https://game8.co/games/Persona-3-Reload/archives/444510
- [Steam] Steam Community, Persona 3 Reload General Fusion Guide:
  https://steamcommunity.com/sharedfiles/filedetails/?id=3210082034
- [GR] Game Rant, Complete Compendium Guide (and Fusion Chart):
  https://gamerant.com/persona-3-reload-p3r-complete-compendium-guide-fusion-chart/
- [SG-fusion] Samurai Gamers, Persona Fusion Guide:
  https://samurai-gamers.com/?p=319296
- [SG-inherit] Samurai Gamers, Skill Inheritance Guide:
  https://samurai-gamers.com/?p=305460
- [SG-passive] Samurai Gamers, Passive Skill List:
  https://samurai-gamers.com/persona-3-reload/p3re-passive-skill-list/
- [MW-skills] Megami Tensei Wiki, Skills in Persona 3 Reload:
  https://megatenwiki.com/wiki/Skills_in_Persona_3_Reload
- [PPX] PowerPyx, Full Persona Compendium:
  https://www.powerpyx.com/persona-3-reload-full-persona-compendium/
- [Prima] Prima Games, Full Persona Compendium List:
  https://primagames.com/tips/all-personas-in-persona-3-reload-full-persona-compendium-list-p3r
- [Prima-theurgy] Prima Games, All Protagonist Theurgies:
  https://primagames.com/tips/all-protagonist-theurgies-fusion-spells-in-persona-3-reload-p3r
- [Siliconera] How to get Satanael in Persona 3 Reload:
  https://www.siliconera.com/how-to-get-satanael-in-persona-3-reload/
- [AQ] aqiu384/megaten-fusion-tool, P3R data files (data read only, no code
  run): https://github.com/aqiu384/megaten-fusion-tool, under
  src/app/p3r/data/ (fusion-chart.json, special-recipes.json, demon-data.json,
  skill-data.json, comp-config.json, demon-unlocks.json)

## Two-Persona fusion of different Arcana

1. Look up the result Arcana in chart.json.
2. Work out the target level from the two ingredients' **base** levels.
3. The result is the Persona of the result Arcana whose base level is the
   lowest one at or above the target. Special-fusion Personas and the
   ingredients themselves are never the result.

Target level, **UNCONFIRMED** (sources disagree when the average is a whole
number):

- [Steam]: "(average of the base level of the ingredients then rounded down
  if not a whole number) + 1 for the calculated level"; "it will only look for
  a persona that has a base level that is higher than the calculated level".
  Worked example: Siegfried + Okuninushi, "[(54 + 44)/2] + 1 = 50."
- [G8-fusion]: "find the average starting level of the two Personas you fused
  and round up if it is a decimal number." Formula: "(Starting Level X +
  Starting Level Y) / 2 = Level of New Persona." "The resulting level will
  determine which Persona of the resulting arcana is the closest."

The two agree for odd sums. For even sums, [Steam] gives average + 1 and
[G8-fusion] gives the average. [Steam] is the more specific of the two.
Neither says whether "at or above" or "strictly above" the target applies, or
what happens when no Persona of the Arcana is high enough.

Exclusions:

- [Steam]: "As Arsene is a special fusion, he does not appear in any
  Bi-Fusion recipe"; "This applies to all special fusion personas in
  general".
- [Steam] (Slash and Black Frost example): "the ingredients cannot appear as
  the result".
- [GR]: "the game will check the Persona's current level, not the level they
  start at". This contradicts both sources above, which use base level.
  **UNCONFIRMED**.

Death x Aeon gives nothing ([AQ] "-", [G8-arcana] "N/A" on both the Death and
Aeon pages, [GR] "NULL").

## Same-Arcana fusion

The result is a Persona of the **same** Arcana, **below** the target level.

- [G8-arcana]: every Arcana's table gives X + X = X.
- [GR]: the result "will always be the same Arcana", and "this type of fusion
  can only produce a Persona with fewer levels than the highest-level Persona
  you contribute".
- [Steam]: "there is a case where it looks for a persona that has a base level
  that is lower than the calculated level instead". The game takes the
  closest lower base level and steps down again past an ingredient. Example:
  Slime + Black Frost "would be expected" to give Legion, but gives Orpheus.

**UNCONFIRMED**: what happens when no lower Persona remains. No source says.

## Three-Persona normal (triangle) fusion

It does not exist in Reload. Three or more ingredients are special fusion
only.

- [Steam]: "this game has only two types of fusions"; "Special Fusions would
  be any fusion needing 3 specific personas and up for the ingredients with
  deterministic results."
- [SG-fusion]: "Dyad Fusion allows you to fuse two Personas, whereas Special
  Fusion allows you to fuse three or more Personas."
- [G8-fusion] mentions triangle fusion only as Portable's: "In comparison to
  the Triangle Fusions of Persona 3 Portable, Special Fusions are much
  easier."
- [AQ]'s P3R config sets hasTripleFusion to false.

## Personas that normal fusion can't make

- **Special-fusion results**: the 20 in special.json ([PPX], cross-checked
  against [AQ] and [Prima]). They come only from their recipes.
- **Locked until a condition is met**: listed in [AQ] demon-unlocks.json.
  **UNCONFIRMED**: single source, though [PPX] says "you will need to max the
  rank of all the Social Links, complete Fusion Requests, and complete all of
  the Linked Episodes".
  - Story or Elizabeth's requests: Mothman, Decarabia, Lilith, Houou (Tartarus
    floors), King Frost (#24), Nebiros (#49), Hua Po (#77), Thoth (#78),
    Lucifer (#81), Masakado (#87).
  - Each Arcana's Social Link at rank 10: Susano-o, Futsunushi, Scathach,
    Alilat, Odin, Kohryu, Cybele, Thor, Melchizedek, Arahabaki, Lakshmi,
    Atavaka, Attis, Thanatos, Yurlungur, Beelzebub, Chi You, Helel,
    Sandalphon, Asura, Messiah, Metatron. Orpheus Telos needs all Social Links
    at max.
  - Teammate Linked Episodes: Surt (Junpei), Horus (Akihiko), Byakko
    (Koromaru; [PPX] reader comment agrees), Michael (Ken), Hell Biker
    (Shinjiro), Saturnus (Ryoji).
- **DLC Personas** (the Persona 5, Persona 5 Royal and Persona 4 sets):
  available only with the DLC. [Siliconera] on Satanael: "You don't use
  fusion to obtain Satanael". [AQ] still lists special recipes for Arsene
  (Tam Lin, Jack-o'-Lantern, Neko Shogun) and Satanael (Orpheus, Michael,
  Thanatos, Satan, Helel, Lucifer). [PPX] and [Prima] give no recipe for
  either. **UNCONFIRMED**, so neither is in special.json.
- **Treasure Personas**: none of the sources mentions any for Reload.

## How many skills are inherited

**UNCONFIRMED**: the sources disagree.

- [Steam]: "Bi-Fusions are locked to only 4 inheritance slots from the
  ingredients", and "Special Fusions can inherit only 5 practically (Except
  Orpheus Telos, who will have 8 slots)". It does not tie the count to how
  many skills the ingredients have.
- [SG-inherit]: "Initially, only one skill will be inherited by the resulting
  Persona after fusion", and "the skill inheritance limit increases the higher
  the level of the material Persona used".
- [G8-inherit]: the player can "choose which skills you want the Persona to
  inherit". It gives no count.
- [AQ] uses 8 skill slots per Persona (maxSkillSlots 8).

## Inheritance types

Each Persona has an inheritance type that bars some skill types. [AQ] gives
the type for each Persona (demon-data.json, the inherits field) and what each
type allows (comp-config.json). Almighty and passive skills are not part of
that mask, and Support is allowed for every type a Persona uses.

- [Steam]: "Passives (In the right Skill Rank), Support skills, and Almighty
  spells (except Black Viper) are universal for all personas"; "An example
  being a Wind Affinity persona only being unable to inherit Elec spells."
- [SG-inherit] and [G8-inherit]: Jack Frost (type iceA in [AQ]) can't inherit
  Fire skills such as Agi. Skill cards ignore this.

These checks match [AQ]. The full per-type table comes only from [AQ]
([Steam] shows it in images the fetch tool couldn't read), so it is
**UNCONFIRMED** beyond those two checks.

| Type (AQ) | Can't inherit                                         |
| --------- | ----------------------------------------------------- |
| almighty  | (nothing)                                             |
| slashA    | Pierce                                                |
| strikeA   | Slash                                                 |
| pierceA   | Strike                                                |
| fireA     | Ice                                                   |
| iceA      | Fire                                                  |
| elecA     | Wind                                                  |
| windA     | Elec                                                  |
| lightA    | Dark, Ailment                                         |
| darkA     | Light, Recovery                                       |
| fireD     | Ice, Light, Recovery                                  |
| iceD      | Fire, Light, Recovery                                 |
| elecD     | Wind, Light, Recovery                                 |
| windD     | Elec, Light, Recovery                                 |
| fireL     | Ice, Dark, Ailment                                    |
| iceL      | Fire, Dark, Ailment                                   |
| elecL     | Wind, Dark, Ailment                                   |
| windL     | Elec, Dark, Ailment                                   |
| strikeB   | Fire, Ice, Elec, Wind                                 |
| pierceB   | Light, Dark, Ailment, Recovery                        |
| fireB     | Ice, Elec, Wind, Light, Dark, Ailment                 |
| iceB      | Fire, Elec, Wind, Light, Dark, Ailment                |
| elecB     | Fire, Ice, Wind, Light, Dark, Ailment                 |
| windB     | Fire, Ice, Elec, Light, Dark, Ailment                 |
| lightB    | Fire, Ice, Elec, Wind, Dark, Ailment                  |
| slashB    | Fire, Ice, Elec, Wind, Light, Dark, Ailment, Recovery |
| lidarkA   | Slash, Strike, Pierce                                 |
| ailment   | Slash, Strike, Pierce, Light, Recovery                |
| recovery  | Slash, Strike, Pierce, Dark, Ailment                  |

## Skills that can never be inherited

[Steam]: "some skills have no rank, meaning that it is uninheritable". In
skills.json, inheritable is false exactly where [AQ] gives a skill no rank.

- **Persona-exclusive**: Black Viper (Satan), Samsara (Daisoujou), Die For
  Me! (Alice). Black Viper and Die For Me!: [Steam], [SG-inherit] and
  [G8-inherit] agree. Samsara: only [Steam] names it.
- **DLC skills**: Cross Slash, Masquerade, One-shot Kill, Blazing Hell, Ice
  Age, Wild Thunder, Vacuum Wave, Shining Arrows, Magatsu Mandala, Cosmic
  Flare, Sinful Shell, Rebellion Blade, and the nine Driver passives (Slash,
  Strike, Pierce, Fire, Ice, Elec, Wind, Light, Dark). [Steam]'s list
  "Uninheritable and no skill cards" matches [AQ].
- **Heaven's Blade**: no rank in [Steam] and [AQ].
- **Theurgies (fusion spells)**: Cadenza, Jack Brothers, King and I, Best
  Friends, Trickster, Scarlet Havoc, Armageddon. These cost a full Theurgy
  gauge, not SP ([Prima-theurgy]), and [AQ] gives them no rank.
  **UNCONFIRMED**: [Prima-theurgy] doesn't say whether they can be inherited.
- **UNCONFIRMED**: [AQ] gives no rank to Maralagidyne (Mara) and Pralaya
  (Shiva), but [Steam] doesn't list them. Vidyaraja's Blessing (DLC
  Cendrillon) has rank 7 in [AQ], so it is marked inheritable, but [Steam]'s
  DLC list doesn't mention it.
- [SG-inherit] also names "Messiah's Magic Skill Up" as exclusive. No
  Persona in [AQ]'s Reload data learns it, so skills.json leaves it out.

## Notes on skills.json

- It holds the 340 skills that compendium Personas learn in [AQ]'s
  demon-data.json, DLC Personas included. Party members' own Personas and
  enemy-only skills are left out.
- **type**: [AQ]'s element. Theurgies keep their element.
- **cost**: [AQ]'s value, read as SP or % of HP. It matches every cost
  [MW-skills] gives except Garula ([AQ] 6 SP, [MW-skills] 8 SP), which is set
  to null. Passives are null because they have no cost. Theurgies are
  "Theurgy gauge" ([Prima-theurgy]). Single Shot (6% HP) and Sinful Shell
  (66 SP) come only from [AQ].
- **effect**: the sources' wording, paraphrased by the fetch tool. Active
  skills and the first passives come from [MW-skills]. Most passives come
  from [SG-passive], the rest from [G8-passive], and theurgies from
  [Prima-theurgy]. It is null for Single Shot, Sinful Shell and Vidyaraja's
  Blessing, because no source fetched gives their effect.

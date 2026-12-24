# A Persona's party and compendium copies

Phase 4. The player carries Personas in the party, and the game's Compendium
keeps a copy of each Persona as it was when it was last registered. The two
can differ: a carried Persona levels and learns moves that the Compendium
only gets when it is registered again. This is what the page keeps of both
copies, how the player records them from a Persona's detail page, and how
the page shows them.

## What varies on a copy

| On a copy of a Persona         | Verdict      | Where                 |
| ------------------------------ | ------------ | --------------------- |
| Its level varies               | Confirmed    | [mechanics], [fusion] |
| Its five stats vary            | Confirmed    | [mechanics]           |
| Level-up gains differ by copy  | Not found    |                       |
| Its moves vary                 | Confirmed    | [mechanics], [fusion] |
| Inherited moves are chosen     | Contradicted | [sg-inherit]          |
| It holds at most eight moves   | Not found    | [fusion]              |
| A new move replaces an old one | Not found    |                       |
| A passed move can't come back  | Contradicted | [cards], [sg-cards]   |
| Arcana and affinities stay     | Not found    |                       |
| The party holds at most 12     | Confirmed    | [ng-plus], [gp-limit] |
| One party copy per Persona     | Implied      | [mechanics]           |

### What the pages say

[mechanics], a GameFAQs guide's mechanics page: a registered Persona has to
be registered again as it levels and learns moves, or the Compendium keeps
the older copy. Some of Shuffle Time's Major Arcana cards raise the stats of
every Persona in the deck, so stats grow apart from levels. Drawing the card
of a Persona already in the deck gives experience instead, which implies one
copy per Persona.

[fusion], another GameFAQs guide's fusion page: how many moves a result can
inherit rises with the total number of moves on its ingredients, to a most
of 8. A fusion can change a move at random, and a fusion accident can give
the result a different level.

[cards], the same guide's Skill Cards page: cards for many moves come from
Shuffle Time, chests, requests and gem trades. [sg-cards] says a card
teaches its move to a Persona, and [sg-inherit] that a card ignores what the
Persona could inherit. So a copy can gain a move whose learn level it has
passed, or one its Persona never learns.

[sg-inherit]: the game rerolls the inherited moves each time the ingredients
are selected again; the player doesn't set them one at a time. Either way
they differ from copy to copy.

[ng-plus], a GameFAQs answer, and [gp-limit]: the most Personas the player
can carry is 12. [gp-limit] says the limit starts at 6 and grows with the
player's progress, and [ng-plus] that all 12 are open from the start of New
Game Plus. Neither says at which levels it grows.

None of the pages read says whether stat gains per level are random, states
eight as a cap on moves, says what happens to a new move when the moves are
full, or names a way to change a Persona's arcana or affinities.

### What that means for the save

Level alone isn't enough: stats rise outside levelling, and moves come from
inheritance, changes at fusion and Skill Cards. So a copy saves its level,
its five stats and its own moves list, each only where it differs. The
arcana, affinities, inheritance type and default moveset stay on the
Persona.

A copy's own moves and its level tell what it still learns by levelling: its
Persona's moves above that level that it doesn't hold. Skill Cards can add a
move at any level, so that isn't all it could gain; the cards are items, so
nothing about them is saved on a copy.

[mechanics]: https://gamefaqs.gamespot.com/ps5/410283-persona-3-reload/faqs/81261/gameplay-mechanics
[fusion]: https://gamefaqs.gamespot.com/pc/409941-persona-3-reload/faqs/81170/fusion
[cards]: https://gamefaqs.gamespot.com/pc/409941-persona-3-reload/faqs/81170/skill-cards
[ng-plus]: https://gamefaqs.gamespot.com/ps5/409940-persona-3-reload/answers/659373
[sg-inherit]: https://samurai-gamers.com/persona-3-reload/p3re-skill-inheritance-guide/
[sg-cards]: https://samurai-gamers.com/persona-3-reload/p3re-skill-cards-list-and-guide/
[gp-limit]: https://www.gamepressure.com/newsroom/persona-3-reload-max-level-and-persona-limit-explained/z668a7

## The things

| Thing        | The one question it answers                               |
| ------------ | --------------------------------------------------------- |
| `Persona`    | What is this Persona by default?                          |
| `Copy`       | What is this copy of a Persona like: level, stats, moves? |
| `Compendium` | Which copy of each Persona is registered?                 |
| `Party`      | Which copy of each Persona does the player carry?         |

`Persona` stays as it is. A `Copy` lays what was typed over what lies
beneath it, its Persona or the registered copy, so anything not typed reads
through from there. The party persona and the compendium persona are each a
`Copy`, held by `Party` and `Compendium`.

`Compendium` and `Party` mirror each other, as the game's verbs do: register
and unregister, carry and release. Each holds its copies in Svelte state and
replaces a copy whole when it changes, as registering does in the game, so a
component's `$derived` copy redraws. Each tells `Game` to save, as the
compendium does now.

In a component, the page shows the carried copy first:

```svelte
<script>
    let { persona } = $props();

    const { party, compendium } = page.data.game;
    const copy = $derived(party.copyOf(persona) ?? compendium.copyOf(persona));
</script>

<Stats {persona} {copy} />
<Moveset {persona} {copy} />
```

Recording and reading:

```js
party.carry(jackFrost, { level: 12, moves });
compendium.register(jackFrost, { level: 12, moves });

const copy = compendium.copyOf(jackFrost);

copy.level; // 12
copy.moves; // its own list, or its Persona's moves up to its level
copy.toLearn; // its Persona's moves above its level that it doesn't hold
```

## What's saved

The save keeps `persona` for the Compendium and gains `party` beside it. A
registered copy says only what differs from its Persona. A carried copy says
only what differs from the registered copy, or from its Persona when none is
registered. Made-up values:

```json
{
  "persona": {
    "Pixie": {},
    "Jack Frost": {
      "level": 11,
      "stats": { "strength": 6, "magic": 12, "endurance": 9, "agility": 7 },
      "moves": ["Bufu", "Pulinpa", "Mabufu", "Sonic Punch", "Dia"]
    }
  },
  "party": {
    "Pixie": {},
    "Jack Frost": {
      "level": 12,
      "stats": { "magic": 13 },
      "moves": [
        "Bufu",
        "Pulinpa",
        "Mabufu",
        "Sonic Punch",
        "Dia",
        "Freeze Boost"
      ]
    }
  },
  "log": [],
  "last_modified": "2026-12-23T21:00:00.000Z"
}
```

Pixie is registered as its default, and the party carries that same copy.
Jack Frost was registered at level 11 with an inherited Dia. The carried one
has since reached 12, gained magic and learned Freeze Boost, and hasn't been
registered again. Its luck is Jack Frost's own in both.

An existing save's list of names becomes the same map, each name as `{}`:
registered as its default. The schema turns the list into the map as it
reads, as `storage.js` already does for older field names, and the next save
writes the new shape, so nothing is lost. A save with no `party` reads as an
empty party. The save pick compares copies, not only names.

A copy is strict: an unknown field fails, a level and each stat are 1 to 99
as on a Persona, a stat is one of the five, and each move names a known
skill.

## Entering and updating a copy

Sketch D's name row has the Registered box at its right edge. A Party box
goes beside it, and the two follow the game.

Checking Party carries the Persona. When it is registered, the carried copy
starts as the registered one, as a summon does; otherwise it starts as the
default, as a fresh fusion does. Unchecking Party releases the copy, as
fusing it away does.

Checking Registered registers the carried copy, or the default when nothing
is carried. Once the carried copy has moved past the registered one, a
"Register again" button beside the box copies it over, as re-registering
does in the game. Unchecking Registered drops the registered copy.

"Update", beside the boxes, turns the battle panel into fields for the copy
it shows. The level in the name row, the number at the end of each stat bar
and the Moves box become editable: each move gets a remove button, and an
input at the end autocompletes skill names, as the fuse inputs autocomplete
Persona names. The fields start at what the page shows, so the player
changes only what differs from the game's screen. Until a copy has its own
moves list, its moves follow its level. "Done" saves. Update shows once the
Persona is carried or registered, and on iPad portrait and iPhone it opens
the Battle tab.

## Copies against the default, in sketch D

The battle panel shows the carried copy, else the registered copy, else the
default as today. Sketch D's arrangement stays as it is.

The name row shows the copy's level. When it differs from the default, the
default follows it, small and dim.

Each stat bar and number show the copy's value. A stat that differs from the
default shows the difference after the number, small and dim.

The Moves box lists the copy's moves in its own order, labelled as now
(Innate, or the learn level). A move outside its Persona's moveset is
labelled Added. Under them, dim, "To learn" lists its Persona's moves above
the copy's level that it doesn't hold, with their levels.

When both copies exist and differ, the Registered box shows the registered
copy's level beside its label, with Register again next to it. The Fusion
tab doesn't change.

## What fusion reads

From the pages read, a result inherits from its ingredients' moves, and the
total count of those moves sets how many it can take ([fusion]).
[sg-inherit] ties that limit to the ingredients' levels instead, so the
sources differ there. The pages read don't say whether a result's level
reads an ingredient's own level or its default, or whether fusion reads
stats.

The shape gives the calculator each copy's level, stats and moves: from the
party for what can be fused now, and from the Compendium for what can be
summoned first. The arcana and inheritance type stay on the Persona.

## What it leaves out

It leaves out the fusion calculator itself, and any guess at inheritance,
changes at fusion or accidents. Copies don't show on the Persona list or the
Schedule's Persona lines yet. The page doesn't count the party against the
carry limit, which the game enforces and the sources don't time, and puts no
cap on moves until a source states one. Skill Cards in the player's items
and a view of the default on its own wait for a need.

## Open questions

### What a carried copy lays over

A carried copy says what differs from the registered copy, so carrying what
is registered saves as `{}`. The other way, every copy says what differs
from its Persona, and a levelled Persona carried and registered repeats its
details in both. Recommendation: lay over the registered copy, since
carrying what is registered is the usual state, and summoning and
registering again each leave the carried entry empty.

### Which copy the panel shows

One copy, the carried one first, with its differences from the default
marked inline; or a switch in the name row between Party, Compendium and
Default, like the book button in the earlier phone design. Recommendation:
one copy, marked inline, with the registered level beside its box when it
falls behind.

### Where the fields open

In place, the battle panel's values becoming fields; or a centered box over
the overlay, as Settings opens on a phone. Recommendation: in place, so the
page keeps the order of the game's status screen the player reads from.

### A copy with nothing typed

Every name in an existing save, and a Persona just carried, has nothing
typed. It reads as its Persona's default, unmarked; or the page marks it
"not entered" and the calculator later leaves it out. Recommendation: read
it as the default, unmarked, and type details for the copies that matter.

# Compendium data schema (one JSON file per Arcana: data/comp/<arcana-slug>.json)

A JSON array, one object per Persona, in level order:

```text
{
  "name": "Jack Frost",            // as Persona 3 Reload spells it
  "arcana": "Magician",
  "level": 8,                      // base level in Reload
  "stats": {"st": 7, "ma": 9, "en": 6, "ag": 8, "lu": 6},   // base stats at base level
  "affinities": {                  // only non-neutral entries; keys from the 10 elements
    "fire": "weak", "ice": "null"  // values: weak | resist | null | drain | repel
  },
  "skills": [                      // innate skills first (level = base level), then learned, in order
    {"skill": "Bufu", "level": 8},
    {"skill": "Ice Boost", "level": 12}
  ],
  "origin": "normal",              // normal | special | locked (special = special fusion recipe; locked = needs an
                                   // item/condition before fusing)
  "unlock": "",                    // for locked: the item or condition in a few words,
                                   // e.g. "Strength rank 10 (Kids' Letter)"
  "inherit": "fire",               // the Persona's inheritance type, which limits which skills it can take from
                                   // ingredients (as the source names it, lower-case; e.g. physical, fire, ice, elec,
                                   // wind, light, dark, recovery, ailment, almighty, none)
  "heart_item": "",                // name only, if the source gives it; else ""
  "sources": ["https://..."],      // pages this entry was read from
  "unsure": ""                     // anything that could not be confirmed or where sources differ, in a short phrase;
                                   // else ""
}
```

Element keys: slash, strike, pierce, fire, ice, elec, wind, light, dark, almighty.
Leave out neutral affinities. Never guess a number: if a value cannot be found, put null and say so in "unsure".

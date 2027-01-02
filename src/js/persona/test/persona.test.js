import jsyaml from "js-yaml";
import { ZodError } from "zod";
import { describe, expect, test } from "vitest";

import personasYaml from "@data/personas.yaml?raw";

import { AFFINITY, ELEMENT, FUSION, STAT } from "@constants";
import { Persona } from "@js/persona/persona.js";
import * as schema from "@js/persona/schema.js";
import { loadPersonasFromYAML } from "@js/persona/persona.svelte.js";

import * as fixture from "./fixtures.js";

describe("a Persona", () => {
    test("has a name, a level and its Arcana", () => {
        expect(fixture.pixie.name).toBe("Pixie");
        expect(fixture.pixie.level).toBe(2);
        expect(fixture.pixie.arcana).toBe("lovers");
    });

    test("throws on an Arcana the game doesn't have", () => {
        const pixie = { ...fixture.raw.pixie, arcana: "Joker" };

        expect(() => Persona.fromYAML(pixie)).toThrow(ZodError);
    });

    test("throws without a level", () => {
        const { level, ...pixie } = fixture.raw.pixie;

        expect(() => Persona.fromYAML(pixie)).toThrow(ZodError);
    });

    test("throws on an unlock line", () => {
        const unlock = "Pick up an Odd Morsel";
        const pixie = { ...fixture.raw.pixie, unlock };

        expect(() => Persona.fromYAML(pixie)).toThrow(ZodError);
    });
});

describe("a Persona's fusion", () => {
    test("is normal where the data leaves it unsaid", () => {
        expect(fixture.jackFrost.fusionType).toBe(FUSION.normal);
    });

    test("is special where the data gives its recipe", () => {
        expect(fixture.blackFrost.fusionType).toBe(FUSION.special);
    });
});

describe("a Persona's recipe", () => {
    test("names the Personas its data gives", () => {
        const names = ["Jack Frost", "Jack-o'-Lantern", "King Frost"];

        expect(fixture.blackFrost.recipe).toEqual(names);
    });

    test("is refused with one ingredient", () => {
        const recipe = [fixture.jackFrost.name];
        const blackFrost = { ...fixture.raw.blackFrost, recipe };

        expect(() => Persona.fromYAML(blackFrost)).toThrow(ZodError);
    });

    test("is refused with an ingredient written twice", () => {
        const recipe = [fixture.jackFrost.name, fixture.jackFrost.name];
        const blackFrost = { ...fixture.raw.blackFrost, recipe };

        expect(() => Persona.fromYAML(blackFrost)).toThrow(ZodError);
    });

    test("is refused with its own Persona as an ingredient", () => {
        const recipe = [fixture.jackFrost.name, fixture.blackFrost.name];
        const blackFrost = { ...fixture.raw.blackFrost, recipe };

        expect(() => Persona.fromYAML(blackFrost)).toThrow(ZodError);
    });
});

describe("the Personas' YAML", () => {
    test("is accepted with every ingredient among them", () => {
        const { jackFrost, jackOLantern, kingFrost, blackFrost } = fixture.raw;
        const personas = [jackFrost, jackOLantern, kingFrost, blackFrost];

        expect(() => schema.EveryPersona.parse(personas)).not.toThrow();
    });

    test("is refused with an ingredient that isn't among them", () => {
        const personas = [fixture.raw.jackFrost, fixture.raw.blackFrost];

        expect(() => schema.EveryPersona.parse(personas)).toThrow(ZodError);
    });
});

describe("whether a Persona is a special fusion", () => {
    test("it is where its fusion is special", () => {
        expect(fixture.blackFrost.isSpecialFusion).toBe(true);
    });

    test("it isn't where its fusion is normal", () => {
        expect(fixture.jackFrost.isSpecialFusion).toBe(false);
    });
});

describe("whether a Persona is DLC", () => {
    test("it is where the data names its DLC", () => {
        expect(fixture.arsene.isDLC).toBe(true);
    });

    test("it isn't where the data leaves the DLC unsaid", () => {
        expect(fixture.jackFrost.isDLC).toBe(false);
    });
});

describe("a Persona's prerequisites", () => {
    test("are only its level where the data leaves them unsaid", () => {
        expect(fixture.jackFrost.prerequisites).toEqual({ level: 8 });
    });

    test("leave the level out for a DLC's Persona", () => {
        expect(fixture.arsene.prerequisites).toEqual({ dlc: "p5r-1" });
    });

    test("are refused in a type the game doesn't have", () => {
        const prerequisite = { dlc_pack: "p5r-1" };
        const arsene = { ...fixture.raw.arsene, prerequisite };

        expect(() => Persona.fromYAML(arsene)).toThrow(ZodError);
    });

    test("are refused with an Arcana the game doesn't have", () => {
        const prerequisite = { bonds: { joker: 10 } };
        const blackFrost = { ...fixture.raw.blackFrost, prerequisite };

        expect(() => Persona.fromYAML(blackFrost)).toThrow(ZodError);
    });

    test("are refused with a bond rank of 0", () => {
        const prerequisite = { bonds: { fool: 0 } };
        const blackFrost = { ...fixture.raw.blackFrost, prerequisite };

        expect(() => Persona.fromYAML(blackFrost)).toThrow(ZodError);
    });

    test("are refused with a bond rank past its maximum", () => {
        const prerequisite = { bonds: { fool: 11 } };
        const blackFrost = { ...fixture.raw.blackFrost, prerequisite };

        expect(() => Persona.fromYAML(blackFrost)).toThrow(ZodError);
    });

    test("hold the bond ranks the data gives", () => {
        const { prerequisites } = fixture.blackFrostAtFool2;

        expect(prerequisites.bonds).toEqual({ fool: 2 });
    });

    test("name the Schedule activity the data gives", () => {
        const activity = "4-21_odd-morsel";
        const prerequisite = { activity };
        const jackFrost = { ...fixture.raw.jackFrost, prerequisite };

        const { prerequisites } = Persona.fromYAML(jackFrost);

        expect(prerequisites.activity).toEqual([activity]);
    });

    test("name each Schedule activity the data lists", () => {
        const activity = ["4-21_level-12", "4-21_odd-morsel"];
        const prerequisite = { activity };
        const jackFrost = { ...fixture.raw.jackFrost, prerequisite };

        const { prerequisites } = Persona.fromYAML(jackFrost);

        expect(prerequisites.activity).toEqual(activity);
    });
});

describe("a Persona's heart item", () => {
    test("is the item the data names", () => {
        expect(fixture.jackFrost.heartItem).toBe("Jacktite");
    });

    test("is unset where the data leaves it unsaid", () => {
        expect(fixture.omoikane.heartItem).toBeUndefined();
    });
});

describe("a Persona's stats", () => {
    test("hold the data's value for a stat", () => {
        const magic = fixture.raw.jackFrost.stats[STAT.magic];

        expect(fixture.jackFrost.stats.get(STAT.magic)).toBe(magic);
    });

    test("come in the game's order", () => {
        expect([...fixture.jackFrost.stats.keys()]).toEqual(
            Object.values(STAT),
        );
    });

    test("are refused with one missing", () => {
        const stats = { ...fixture.raw.pixie.stats };
        delete stats[STAT.luck];
        const pixie = { ...fixture.raw.pixie, stats };

        expect(() => Persona.fromYAML(pixie)).toThrow(ZodError);
    });

    test("are refused with one over 99", () => {
        const stats = { ...fixture.raw.pixie.stats, [STAT.luck]: 100 };
        const pixie = { ...fixture.raw.pixie, stats };

        expect(() => Persona.fromYAML(pixie)).toThrow(ZodError);
    });
});

describe("a Persona's defenses", () => {
    test("hold only the elements the data names", () => {
        expect(fixture.jackFrost.defenses).toEqual({
            [ELEMENT.fire]: AFFINITY.weak,
            [ELEMENT.ice]: AFFINITY.null,
        });
    });

    test("are refused with an element the game doesn't have", () => {
        const defenses = { sound: AFFINITY.weak };
        const pixie = { ...fixture.raw.pixie, defenses };

        expect(() => Persona.fromYAML(pixie)).toThrow(ZodError);
    });

    test("are refused with an affinity to almighty", () => {
        const defenses = { [ELEMENT.almighty]: AFFINITY.normal };
        const pixie = { ...fixture.raw.pixie, defenses };

        expect(() => Persona.fromYAML(pixie)).toThrow(ZodError);
    });

    test("are refused with an affinity the game doesn't have", () => {
        const defenses = { [ELEMENT.ice]: "absorb" };
        const pixie = { ...fixture.raw.pixie, defenses };

        expect(() => Persona.fromYAML(pixie)).toThrow(ZodError);
    });
});

describe("a Persona's affinity to an element", () => {
    test("is what its defenses say", () => {
        expect(fixture.jackFrost.affinityTo(ELEMENT.fire)).toBe(AFFINITY.weak);
        expect(fixture.jackFrost.affinityTo(ELEMENT.ice)).toBe(AFFINITY.null);
    });

    test("is normal where its defenses leave the element out", () => {
        expect(fixture.jackFrost.affinityTo(ELEMENT.slash)).toBe(
            AFFINITY.normal,
        );
    });
});

describe("a Persona's moveset", () => {
    test("lists its moves in the order it learns them", () => {
        const names = fixture.jackFrost.moveset.map(({ name }) => name);

        expect(names).toEqual([
            "Bufu",
            "Pulinpa",
            "Mabufu",
            "Sonic Punch",
            "Freeze Boost",
            "Ice Boost",
        ]);
    });

    test("lists every move a level unlocks", () => {
        const raw = { innate: "Bufu", 10: ["Pulinpa", "Mabufu"] };
        const jackFrost = { ...fixture.raw.jackFrost, moveset: raw };

        const { moveset } = Persona.fromYAML(jackFrost);

        expect(moveset.map(({ level }) => level)).toEqual([8, 10, 10]);
    });

    test("says a move it starts with is innate", () => {
        const bufu = fixture.jackFrost.moveset[0];

        expect(bufu.isInnate).toBe(true);
    });

    test("says a move with a level of its own isn't innate", () => {
        const mabufu = fixture.jackFrost.moveset[2];

        expect(mabufu.isInnate).toBe(false);
    });

    test("never has an innate move unlearned", () => {
        const bufu = fixture.jackFrost.moveset[0];

        expect(bufu.isUnlearned).toBe(false);
    });

    test("has a move unlearned below the move's level", () => {
        const mabufu = fixture.jackFrost.moveset[2];

        expect(mabufu.isUnlearned).toBe(true);
    });

    test("has a move learned once the Persona reaches its level", () => {
        const jackFrost = { ...fixture.raw.jackFrost, level: 10 };
        const mabufu = Persona.fromYAML(jackFrost).moveset[2];

        expect(mabufu.isUnlearned).toBe(false);
    });

    test("is refused with a level over 99", () => {
        const moveset = { innate: "Bufu", 100: "Mabufu" };
        const jackFrost = { ...fixture.raw.jackFrost, moveset };

        expect(() => Persona.fromYAML(jackFrost)).toThrow(ZodError);
    });
});

describe("the level a Persona learns a skill at", () => {
    test("is its own level for a skill it starts with", () => {
        expect(fixture.pixie.levelFor("Dia")).toBe(2);
    });

    test("is the level its moveset gives for a skill it learns later", () => {
        expect(fixture.pixie.levelFor("Zio")).toBe(4);
    });

    test("is unset for a skill it doesn't learn", () => {
        expect(fixture.pixie.levelFor("Agi")).toBeUndefined();
    });
});

describe("the Personas loaded from personas.yaml", () => {
    test("are every Persona in it, by name, in its order", async () => {
        const names = jsyaml.load(personasYaml).map(({ name }) => name);

        const personas = await loadPersonasFromYAML();

        expect([...personas.keys()]).toEqual(names);
    });

    test("hold each Persona under its name", async () => {
        const personas = await loadPersonasFromYAML();

        expect(personas.get("Pixie").name).toBe("Pixie");
    });
});

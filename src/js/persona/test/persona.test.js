import { ZodError } from "zod";
import { describe, expect, test } from "vitest";

import { AFFINITY, ELEMENT, FUSION, STAT } from "@constants";
import { roster } from "@js/core/roster.js";
import { Persona } from "@js/persona/persona.js";
import { UnknownDLCPack } from "@js/dlc/pack.js";
import { EveryPersona } from "@js/persona/schema.js";
import { skillNamed, UnknownSkill } from "@js/skill/skill.js";
import { Arcana, UnknownArcana } from "@js/arcana/arcana.js";

import * as fixture from "./fixtures.js";

describe("a Persona", () => {
    test("has a name, a level and its Arcana", () => {
        expect(fixture.pixie.name).toBe("Pixie");
        expect(fixture.pixie.level).toBe(2);
        expect(fixture.pixie.arcana).toBe(new Arcana("lovers"));
    });

    test("throws on an Arcana the game doesn't have", () => {
        const pixie = { ...fixture.raw.pixie, arcana: "Joker" };

        expect(() => Persona.fromYAML(pixie)).toThrow(UnknownArcana);
    });

    test("throws without a level", () => {
        const { level, ...pixie } = fixture.raw.pixie;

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
    test("is the Personas its data names", () => {
        const names = fixture.raw.blackFrost.recipe;
        const ingredients = names.map((name) => roster.persona(name));

        expect(fixture.blackFrost.recipe).toEqual(ingredients);
    });

    test("finds its Personas once", () => {
        const { recipe } = fixture.blackFrost;

        expect(fixture.blackFrost.recipe).toBe(recipe);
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

        expect(() => EveryPersona.parse(personas)).not.toThrow();
    });

    test("is refused with an ingredient that isn't among them", () => {
        const personas = [fixture.raw.jackFrost, fixture.raw.blackFrost];

        expect(() => EveryPersona.parse(personas)).toThrow(ZodError);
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
    test("it is where the data names its pack", () => {
        expect(fixture.arsene.isDLC).toBe(true);
    });

    test("it isn't where the data leaves the pack unsaid", () => {
        expect(fixture.jackFrost.isDLC).toBe(false);
    });
});

describe("a Persona's DLC pack", () => {
    test("is the pack the data names", () => {
        const name = "Persona 5 Royal Persona Set 1";

        expect(fixture.arsene.dlcPack.name).toBe(name);
    });

    test("is none where the data leaves it unsaid", () => {
        expect(fixture.jackFrost.dlcPack).toBeNull();
    });

    test("throws on a pack dlc_packs.yaml doesn't have", () => {
        const arsene = { ...fixture.raw.arsene, dlc: "p5r-3" };

        expect(() => Persona.fromYAML(arsene)).toThrow(UnknownDLCPack);
    });
});

describe("a Persona's unlock", () => {
    test("is none where the data leaves it unsaid", () => {
        expect(fixture.pixie.unlock).toBeNull();
    });

    test("is the data's text", () => {
        const unlock = "Finish a request";
        const forneus = { ...fixture.raw.forneus, unlock };

        expect(Persona.fromYAML(forneus).unlock).toBe(unlock);
    });

    test("refuses an unlock that isn't text", () => {
        const forneus = { ...fixture.raw.forneus, unlock: { request: 1 } };

        expect(() => Persona.fromYAML(forneus)).toThrow(ZodError);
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
    test("holds the skills it starts with as innate", () => {
        const bufu = skillNamed("Bufu");
        const pulinpa = skillNamed("Pulinpa");

        expect(fixture.jackFrost.moveset.innate).toEqual([bufu, pulinpa]);
    });

    test("holds a lone innate skill as a list of one", () => {
        const bufula = skillNamed("Bufula");

        expect(fixture.blackFrost.moveset.innate).toEqual([bufula]);
    });

    test("holds the skill a level unlocks", () => {
        const mabufu = skillNamed("Mabufu");

        expect(fixture.jackFrost.moveset.levels.get(10)).toEqual([mabufu]);
    });

    test("holds every skill a level unlocks", () => {
        const pulinpa = skillNamed("Pulinpa");
        const mabufu = skillNamed("Mabufu");

        const moveset = { innate: "Bufu", 10: ["Pulinpa", "Mabufu"] };
        const jackFrost = { ...fixture.raw.jackFrost, moveset };
        const { levels } = Persona.fromYAML(jackFrost).moveset;

        expect(levels.get(10)).toEqual([pulinpa, mabufu]);
    });

    test("lists its levels in the order they unlock", () => {
        const { levels } = fixture.jackFrost.moveset;

        expect([...levels.keys()]).toEqual([10, 11, 12, 13]);
    });

    test("shares a skill with every Persona that learns it", () => {
        const pulinpa = skillNamed("Pulinpa");

        expect(fixture.pixie.moveset.innate).toContain(pulinpa);
        expect(fixture.jackFrost.moveset.innate).toContain(pulinpa);
    });

    test("throws on a skill skills.yaml doesn't have", () => {
        const moveset = { innate: "Bufudyne Prime" };
        const jackFrost = { ...fixture.raw.jackFrost, moveset };

        expect(() => Persona.fromYAML(jackFrost)).toThrow(UnknownSkill);
    });

    test("is refused with a level over 99", () => {
        const moveset = { innate: "Bufu", 100: "Mabufu" };
        const jackFrost = { ...fixture.raw.jackFrost, moveset };

        expect(() => Persona.fromYAML(jackFrost)).toThrow(ZodError);
    });
});

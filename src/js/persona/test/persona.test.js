import { ZodError } from "zod";
import { describe, expect, test } from "vitest";

import { AFFINITY, ELEMENT, FUSION, STAT } from "@constants";
import { Persona } from "@js/persona/persona.js";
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

    test("is special where the data says so", () => {
        expect(fixture.blackFrost.fusionType).toBe(FUSION.special);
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

describe("a Persona's stats", () => {
    test("hold the data's value for a stat", () => {
        const magic = fixture.raw.jackFrost.stats[STAT.magic.name];

        expect(fixture.jackFrost.stats.get(STAT.magic)).toBe(magic);
    });

    test("come in the game's order", () => {
        expect([...fixture.jackFrost.stats.keys()]).toEqual(
            Object.values(STAT),
        );
    });

    test("are refused with one missing", () => {
        const stats = { ...fixture.raw.pixie.stats };
        delete stats[STAT.luck.name];
        const pixie = { ...fixture.raw.pixie, stats };

        expect(() => Persona.fromYAML(pixie)).toThrow(ZodError);
    });

    test("are refused with one over 99", () => {
        const stats = { ...fixture.raw.pixie.stats, [STAT.luck.name]: 100 };
        const pixie = { ...fixture.raw.pixie, stats };

        expect(() => Persona.fromYAML(pixie)).toThrow(ZodError);
    });
});

describe("a Persona's defenses", () => {
    test("hold only the elements the data names", () => {
        expect(fixture.jackFrost.defenses).toEqual({
            [ELEMENT.fire.name]: AFFINITY.weak,
            [ELEMENT.ice.name]: AFFINITY.null,
        });
    });

    test("are refused with an element the game doesn't have", () => {
        const defenses = { sound: AFFINITY.weak.name };
        const pixie = { ...fixture.raw.pixie, defenses };

        expect(() => Persona.fromYAML(pixie)).toThrow(ZodError);
    });

    test("are refused with an affinity the game doesn't have", () => {
        const defenses = { [ELEMENT.ice.name]: "absorb" };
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

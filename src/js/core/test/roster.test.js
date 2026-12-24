import { describe, expect, test } from "vitest";

import { pixie } from "@js/persona/test/fixtures.js";
import { Roster, UnknownPersona } from "@js/core/roster.js";

describe("a roster", () => {
    test("finds a Persona it holds by name", () => {
        const roster = new Roster();

        roster.load([pixie]);

        expect(roster.persona(pixie.name)).toBe(pixie);
    });

    test("refuses a name it doesn't hold", () => {
        const roster = new Roster();

        roster.load([pixie]);

        expect(() => roster.persona("Pixy")).toThrow(UnknownPersona);
    });
});

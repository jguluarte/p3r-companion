import { describe, expect, test } from "vitest";

import { MapByName } from "@js/map_by_name.svelte.js";
import { jackFrost, jackOLantern } from "@js/persona/test/fixtures.js";

const personas = new MapByName([jackFrost, jackOLantern]);

describe("finding a Persona from its slug", () => {
    test("finds a Persona with a hyphen for its space", () => {
        expect(personas.fromSlug("Jack-Frost")).toBe(jackFrost);
    });

    test("finds a Persona with its space kept", () => {
        expect(personas.fromSlug("Jack Frost")).toBe(jackFrost);
    });

    test("finds a Persona with hyphens in its name", () => {
        expect(personas.fromSlug("Jack-o'-Lantern")).toBe(jackOLantern);
    });

    test("finds nothing for a name no Persona has", () => {
        expect(personas.fromSlug("Joker")).toBeUndefined();
    });
});

import { isHttpError } from "@sveltejs/kit";
import { describe, expect, test } from "vitest";

import * as fixture from "@js/persona/test/fixtures.js";

import { load } from "../+page.js";

const parent = async () => ({ personas: fixture.personas });

describe("finding the Persona a page names", () => {
    test("finds it by its name", async () => {
        const params = { name: fixture.raw.jackFrost.name };
        const { persona } = await load({ params, parent });

        expect(persona).toBe(fixture.jackFrost);
    });

    test("finds it by its name with hyphens for spaces", async () => {
        const params = { name: "Jack-Frost" };
        const { persona } = await load({ params, parent });

        expect(persona).toBe(fixture.jackFrost);
    });

    test("finds one whose own name has a hyphen", async () => {
        const params = { name: fixture.raw.jackOLantern.name };
        const { persona } = await load({ params, parent });

        expect(persona).toBe(fixture.jackOLantern);
    });

    test("is not found for a name that isn't a Persona", async () => {
        const params = { name: "Joker" };
        const isNotFound = (error) => isHttpError(error, 404);

        await expect(load({ params, parent })).rejects.toSatisfy(isNotFound);
    });
});

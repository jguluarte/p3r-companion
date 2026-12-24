import { isHttpError } from "@sveltejs/kit";
import { describe, expect, test } from "vitest";

import { Game } from "@js/core/game.svelte.js";
import * as fixture from "@js/persona/test/fixtures.js";

import { load } from "../+page.js";

const personas = [fixture.pixie, fixture.jackFrost];
const parent = async () => ({ game: new Game(personas) });

describe("finding the Persona a page names", () => {
    test("finds it by its name", async () => {
        const params = { name: fixture.raw.jackFrost.name };
        const { persona } = await load({ params, parent });

        expect(persona).toBe(fixture.jackFrost);
    });

    test("is not found for a name that isn't a Persona", async () => {
        const params = { name: "Joker" };
        const isNotFound = (error) => isHttpError(error, 404);

        await expect(load({ params, parent })).rejects.toSatisfy(isNotFound);
    });
});

import { beforeEach, describe, expect, test, vi } from "vitest";

import { Party } from "@js/core/party.js";
import { Compendium } from "@js/core/compendium.js";
import { pixie, jackFrost } from "@js/persona/test/fixtures.js";

describe("the party", () => {
    let compendium;
    let party;

    beforeEach(() => {
        compendium = new Compendium(["Pixie"], vi.fn());
        party = new Party(compendium);
    });

    test("starts without a registered Persona", () => {
        expect(party.has(pixie)).toBe(false);
    });

    test("has a registered Persona once it's added", () => {
        party.add(pixie);

        expect(party.has(pixie)).toBe(true);
    });

    test("lets a Persona go once it's removed", () => {
        party.add(pixie);
        party.remove(pixie);

        expect(party.has(pixie)).toBe(false);
    });

    test("doesn't have a Persona that isn't registered", () => {
        party.add(jackFrost);

        expect(party.has(jackFrost)).toBe(false);
    });

    test("lets a Persona go once it's unregistered", () => {
        party.add(pixie);
        compendium.unregister(pixie);

        expect(party.has(pixie)).toBe(false);
    });
});

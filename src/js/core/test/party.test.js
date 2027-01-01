import { beforeEach, describe, expect, test, vi } from "vitest";

import { Party } from "@js/core/party.js";
import { Compendium } from "@js/core/compendium.js";
import { PersonaCopy } from "@js/persona/copy.svelte.js";
import { pixie, jackFrost } from "@js/persona/test/fixtures.js";

describe("the party", () => {
    let compendium;
    let party;
    let copy;

    beforeEach(() => {
        compendium = new Compendium(["Pixie"], vi.fn());
        party = new Party(compendium);
        copy = PersonaCopy.fromDefault(pixie);
    });

    test("is empty until a Persona is added", () => {
        expect(party.has(pixie)).toBe(false);
    });

    test("has a registered Persona once it's added", () => {
        party.add(pixie, copy);

        expect(party.has(pixie)).toBe(true);
    });

    test("holds the copy a Persona is added with", () => {
        party.add(pixie, copy);

        expect(party.get(pixie)).toBe(copy);
    });

    test("lets a Persona go once it's removed", () => {
        party.add(pixie, copy);
        party.remove(pixie);

        expect(party.has(pixie)).toBe(false);
    });

    test("doesn't have a Persona that isn't registered", () => {
        party.add(jackFrost, PersonaCopy.fromDefault(jackFrost));

        expect(party.has(jackFrost)).toBe(false);
    });

    test("lets a Persona go once it's unregistered", () => {
        party.add(pixie, copy);
        compendium.unregister(pixie);

        expect(party.has(pixie)).toBe(false);
    });

    describe("with a draft", () => {
        beforeEach(() => {
            party.add(pixie, copy);
            party.startDraft(pixie);
            party.draftOf(pixie).learn("Zio");
        });

        test("keeps its copy as it was until the draft is saved", () => {
            expect(party.get(pixie).moves).toEqual(["Dia", "Pulinpa"]);
        });

        test("holds the draft once it's saved", () => {
            party.saveDraft(pixie);

            expect(party.get(pixie).moves).toEqual(["Dia", "Pulinpa", "Zio"]);
            expect(party.draftOf(pixie)).toBeUndefined();
        });

        test("loses the draft once the Persona is removed", () => {
            party.remove(pixie);

            expect(party.draftOf(pixie)).toBeUndefined();
        });
    });
});

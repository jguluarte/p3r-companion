import { describe, expect, test, vi } from "vitest";

import { Compendium } from "@js/core/compendium.js";
import { pixie, jackFrost } from "@js/persona/test/fixtures.js";

describe("the compendium", () => {
    test("has the Personas registered in it", () => {
        const compendium = new Compendium(["Pixie"], vi.fn());

        expect(compendium.has(pixie)).toBe(true);
    });

    test("doesn't have a Persona that isn't registered", () => {
        const compendium = new Compendium(["Pixie"], vi.fn());

        expect(compendium.has(jackFrost)).toBe(false);
    });

    test("has a Persona once it's registered", () => {
        const compendium = new Compendium([], vi.fn());

        compendium.register(pixie);

        expect(compendium.has(pixie)).toBe(true);
    });

    test("lets a Persona go once it's unregistered", () => {
        const compendium = new Compendium(["Pixie"], vi.fn());

        compendium.unregister(pixie);

        expect(compendium.has(pixie)).toBe(false);
    });

    test("is saved when a Persona is registered", () => {
        const save = vi.fn();
        const compendium = new Compendium([], save);

        compendium.register(pixie);

        expect(save).toHaveBeenCalledTimes(1);
    });

    test("is saved when a Persona is unregistered", () => {
        const save = vi.fn();
        const compendium = new Compendium(["Pixie"], save);

        compendium.unregister(pixie);

        expect(save).toHaveBeenCalledTimes(1);
    });
});

describe("the compendium, asked about a line's Personas", () => {
    const names = ["Pixie", "Nekomata"];

    test("has every one once each is registered", () => {
        const compendium = new Compendium(names, vi.fn());

        expect(compendium.hasEvery(names)).toBe(true);
    });

    test("doesn't have every one while one isn't registered", () => {
        const compendium = new Compendium(["Pixie"], vi.fn());

        expect(compendium.hasEvery(names)).toBe(false);
    });

    test("counts the ones registered", () => {
        const compendium = new Compendium(["Pixie"], vi.fn());

        expect(compendium.countOf(names)).toBe(1);
    });
});

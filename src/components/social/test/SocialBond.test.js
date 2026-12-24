import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";
import { afterEach, describe, expect, test, vi } from "vitest";

import { Game } from "@js/core/game.svelte.js";
import { fool, magician } from "@js/social_bond/test/fixtures.js";
import { blackFrost, jackFrost } from "@js/persona/test/fixtures.js";
import {
    foolRank1,
    foolRank2,
    streetMusician,
} from "@js/schedule/test/fixtures.js";

import SocialBond from "@components/social/SocialBond.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

afterEach(cleanup);
afterEach(() => localStorage.clear());

function renderCard(bond, completed) {
    const log = completed.map(({ id }) => id);

    page.data.game = new Game([blackFrost, jackFrost], { log });

    const { container } = render(SocialBond, { props: { bond } });

    return container.querySelector("social-bond");
}

describe("a Social Bond's card", () => {
    test("shows its Arcana, its character and its rank out of 10", () => {
        const card = renderCard(fool, [foolRank1, foolRank2]);

        expect(card.querySelector("arcana").textContent).toBe("fool");
        expect(card.querySelector("character").textContent).toBe("S.E.E.S.");
        expect(card.querySelector("rank").textContent).toBe("Rank 2/10");
    });

    test("carries its Arcana for the stylesheet to colour", () => {
        const card = renderCard(fool, [foolRank1]);

        expect(card.dataset.arcana).toBe(fool.arcana.name);
    });

    test("hides its rank 10 reward until asked", () => {
        renderCard(fool, [foolRank1]);

        const button = screen.getByRole("button");
        const persona = screen.queryByRole("link", { name: "Black Frost" });

        expect(button.textContent).toBe("Show rank 10 reward");
        expect(button.getAttribute("aria-expanded")).toBe("false");
        expect(persona).toBe(null);
    });

    test("offers to hide its rank 10 reward once shown", async () => {
        renderCard(fool, [foolRank1]);

        const button = screen.getByRole("button");

        await fireEvent.click(button);

        expect(button.textContent).toBe("Hide rank 10 reward");
        expect(button.getAttribute("aria-expanded")).toBe("true");
    });

    test("links the Persona its rank 10 reward lets you fuse", async () => {
        renderCard(fool, [foolRank1]);

        await fireEvent.click(screen.getByRole("button"));

        const persona = screen.getByRole("link", { name: "Black Frost" });

        expect(persona.getAttribute("href")).toBe("#/personas/Black Frost");
    });

    test("names the item its rank 10 reward also gives", async () => {
        const card = renderCard(magician, [streetMusician]);

        await fireEvent.click(screen.getByRole("button"));

        expect(card.querySelector("item").textContent).toBe(
            "You also get the item Made-up Item",
        );
    });

    test("names no item when its rank 10 reward gives none", async () => {
        const card = renderCard(fool, [foolRank1]);

        await fireEvent.click(screen.getByRole("button"));

        expect(card.querySelector("item")).toBe(null);
    });
});

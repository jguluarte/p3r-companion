import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";
import { pixie } from "@js/persona/test/fixtures.js";

import CompendiumCard from "@components/personas/CompendiumCard.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

beforeEach(() => (page.data.game = new Game()));

afterEach(cleanup);
afterEach(() => localStorage.clear());

const renderCard = (props) =>
    render(CompendiumCard, { props: { persona: pixie, ...props } });

const press = (name) => fireEvent.click(screen.getByRole("button", { name }));

describe("a Persona's card", () => {
    test("is an empty slot until the Persona is registered", () => {
        renderCard();

        const card = screen.getByRole("img", { name: "Not registered" });

        expect(card.dataset.registered).toBe("false");
    });

    test("is filled once the Persona is registered", () => {
        page.data.game.compendium.register(pixie);

        renderCard();

        const card = screen.getByRole("img", { name: "Registered" });

        expect(card.dataset.registered).toBe("true");
    });

    test("says whether the Persona is registered in its hover text", () => {
        renderCard();

        const card = screen.getByRole("img", { name: "Not registered" });

        expect(card.title).toBe("Not registered");
    });

    test("has nothing to press by default", () => {
        renderCard();

        expect(screen.queryByRole("button")).toBeNull();
    });
});

describe("a card that allows registering", () => {
    test("asks first, naming the Persona", async () => {
        renderCard({ allowRegistering: true });

        await press("Register Pixie");

        const popup = screen.getByRole("dialog", { name: "Register Pixie?" });

        expect(popup.open).toBe(true);
        expect(page.data.game.compendium.has(pixie)).toBe(false);
    });

    test("registers the Persona once confirmed", async () => {
        renderCard({ allowRegistering: true });

        await press("Register Pixie");
        await press("Register");

        expect(page.data.game.compendium.personas).toEqual(["Pixie"]);
        expect(screen.getByRole("img", { name: "Registered" })).toBeTruthy();
        expect(screen.queryByRole("dialog")).toBeNull();
    });

    test("registers nothing once cancelled", async () => {
        renderCard({ allowRegistering: true });

        await press("Register Pixie");
        await press("Cancel");

        expect(page.data.game.compendium.personas).toEqual([]);
        expect(screen.queryByRole("dialog")).toBeNull();
    });

    test("keeps the focus once confirmed", async () => {
        renderCard({ allowRegistering: true });

        await press("Register Pixie");
        await press("Register");

        const card = screen.getByRole("img", { name: "Registered" });

        expect(document.activeElement).toBe(card);
    });

    test("returns the focus to its button once cancelled", async () => {
        renderCard({ allowRegistering: true });

        await press("Register Pixie");
        await press("Cancel");

        const button = screen.getByRole("button", { name: "Register Pixie" });

        expect(document.activeElement).toBe(button);
    });

    test("has nothing to press once the Persona is registered", () => {
        page.data.game.compendium.register(pixie);

        renderCard({ allowRegistering: true });

        expect(screen.queryByRole("button")).toBeNull();
    });
});

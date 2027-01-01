import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";
import { pixie } from "@js/persona/test/fixtures.js";

import CompendiumCard from "@components/personas/CompendiumCard.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

beforeEach(() => (page.data.game = new Game()));
beforeEach(() => (page.data.game.player.level = pixie.level));

afterEach(cleanup);
afterEach(() => localStorage.clear());

const renderCard = (props) =>
    render(CompendiumCard, { props: { persona: pixie, ...props } });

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

    test("has nothing to press without canRegister", () => {
        renderCard();

        expect(screen.queryByRole("button")).toBeNull();
    });

    test("asks whether to register the Persona when pressed", async () => {
        renderCard({ canRegister: true });

        await fireEvent.click(screen.getByRole("button", { name: "Pixie" }));

        const popup = screen.getByRole("dialog", { name: "Register Pixie?" });

        expect(popup.open).toBe(true);
        expect(page.data.game.compendium.has(pixie)).toBe(false);
    });

    test("has nothing to press above the player's level", () => {
        page.data.game.player.level = pixie.level - 1;

        renderCard({ canRegister: true });

        expect(screen.queryByRole("button")).toBeNull();
    });

    test("has nothing to press once the Persona is registered", () => {
        page.data.game.compendium.register(pixie);

        renderCard({ canRegister: true });

        expect(screen.queryByRole("button")).toBeNull();
    });

    test("can't join the party until the Persona is registered", () => {
        renderCard({ canJoinParty: true });

        expect(screen.queryByRole("button")).toBeNull();
    });
});

describe("a registered Persona's card", () => {
    const press = () =>
        fireEvent.click(screen.getByRole("button", { name: "Pixie" }));

    beforeEach(() => page.data.game.compendium.register(pixie));

    test("is marked while the Persona is in the party", () => {
        page.data.game.party.add(pixie);

        renderCard();

        const card = screen.getByRole("img", { name: "In party" });

        expect(card.dataset.inParty).toBe("true");
        expect(card.querySelector("party-mark")).toBeTruthy();
    });

    test("is unmarked while the Persona isn't in the party", () => {
        renderCard();

        const card = screen.getByRole("img", { name: "Registered" });

        expect(card.dataset.inParty).toBe("false");
        expect(card.querySelector("party-mark")).toBeNull();
    });

    test("puts the Persona in the party when pressed", async () => {
        renderCard({ canJoinParty: true });

        await press();

        expect(page.data.game.party.has(pixie)).toBe(true);
        expect(screen.getByRole("group", { name: "In party" })).toBeTruthy();
    });

    test("takes the Persona out when pressed again", async () => {
        renderCard({ canJoinParty: true });

        await press();
        await press();

        expect(page.data.game.party.has(pixie)).toBe(false);
        expect(screen.getByRole("group", { name: "Registered" })).toBeTruthy();
    });
});

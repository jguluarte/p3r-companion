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

    test("has nothing to press without an onclick", () => {
        renderCard();

        expect(screen.queryByRole("button")).toBeNull();
    });

    test("calls its onclick when pressed", async () => {
        const onclick = vi.fn();

        renderCard({ onclick });
        await fireEvent.click(screen.getByRole("button", { name: "Pixie" }));

        expect(onclick).toHaveBeenCalledOnce();
    });
});

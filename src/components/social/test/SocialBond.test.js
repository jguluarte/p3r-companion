import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";
import { afterEach, describe, expect, test } from "vitest";

import * as fixture from "@js/arcana/test/fixtures.js";
import { blackFrost } from "@js/persona/test/fixtures.js";

import SocialBond from "@components/social/SocialBond.svelte";

afterEach(cleanup);

const showReward = { name: "Show rank 10 reward" };

function renderCard(arcana, rank = 1) {
    const props = { arcana, rank, grantedPersona: blackFrost };
    const { container } = render(SocialBond, { props });

    return container.querySelector("social-bond");
}

describe("a Social Bond's card", () => {
    test("shows its Arcana, its character and its rank out of 10", () => {
        const card = renderCard(fixture.fool, 2);
        const { character } = fixture.fool;

        expect(card.querySelector("arcana").textContent).toBe("fool");
        expect(card.querySelector("character").textContent).toBe(character);
        expect(card.querySelector("rank").textContent).toBe("Rank 2/10");
    });

    test("carries its Arcana for the stylesheet to colour", () => {
        const card = renderCard(fixture.fool);

        expect(card.dataset.arcana).toBe("fool");
    });
});

describe("a Social Bond's rank 10 reward", () => {
    test("is offered behind a button", () => {
        renderCard(fixture.fool);

        expect(screen.getAllByRole("button", showReward)).toHaveLength(1);
    });

    test("stays hidden until asked for", () => {
        const card = renderCard(fixture.fool);

        expect(card.querySelector("reward")).toBeNull();
    });

    test("offers to hide it once shown", async () => {
        renderCard(fixture.fool);

        const hideReward = { name: "Hide rank 10 reward" };

        await fireEvent.click(screen.getByRole("button", showReward));

        expect(screen.getAllByRole("button", hideReward)).toHaveLength(1);
    });

    test("hides again from its button", async () => {
        const card = renderCard(fixture.fool);

        const button = screen.getByRole("button", showReward);

        await fireEvent.click(button);
        await fireEvent.click(button);

        expect(card.querySelector("reward")).toBeNull();
    });

    test("links the Persona its Social Bond lets you fuse", async () => {
        renderCard(fixture.fool);

        await fireEvent.click(screen.getByRole("button", showReward));

        const { name } = blackFrost;

        expect(screen.getAllByRole("link", { name })).toHaveLength(1);
    });

    test("names the item its Social Bond also gives", async () => {
        const card = renderCard(fixture.magician);

        await fireEvent.click(screen.getByRole("button", showReward));

        expect(card.querySelector("item").textContent).toBe(
            "You also get the item Made-up Item",
        );
    });

    test("names no item when its Social Bond gives none", async () => {
        const card = renderCard(fixture.fool);

        await fireEvent.click(screen.getByRole("button", showReward));

        expect(card.querySelector("item")).toBeNull();
    });
});

import {
    cleanup,
    render,
    screen,
    isInaccessible,
} from "@testing-library/svelte";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { tick } from "svelte";

import { Game } from "@js/core/game.svelte.js";
import { SaveFile } from "@js/core/storage.svelte.js";
import * as fixture from "@js/arcana/test/fixtures.js";
import { blackFrost } from "@js/persona/test/fixtures.js";

import SocialBond from "@components/social/SocialBond.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

beforeEach(() => (page.data.game = new Game()));

afterEach(cleanup);

function renderCard(arcana, rank = 1) {
    const props = { arcana, rank, rewardPersona: blackFrost };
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
        expect(card.querySelector("spoiler")).toBeNull();
    });

    test("names its character once Settings shows every Social Bond", () => {
        page.data.game.settings.spoilers.shouldShowAllSocial = true;

        const card = renderCard(fixture.chariot, 0);
        const { character } = fixture.chariot;

        expect(card.querySelector("character").textContent).toBe(character);
        expect(card.querySelector("spoiler")).toBeNull();
    });

    test("carries its Arcana for the stylesheet to colour", () => {
        const card = renderCard(fixture.fool);

        expect(card.dataset.arcana).toBe("fool");
    });
});

describe("a Social Bond's card not started yet", () => {
    test("holds its character as a spoiler", () => {
        const card = renderCard(fixture.chariot, 0);
        const spoiler = card.querySelector("character spoiler");

        expect(spoiler.textContent).toBe(fixture.chariot.character);
    });

    test("keeps its character from being read aloud", () => {
        const card = renderCard(fixture.chariot, 0);
        const spoiler = card.querySelector("character spoiler");

        expect(isInaccessible(spoiler)).toBe(true);
    });

    test("is read aloud as not met yet", () => {
        const card = renderCard(fixture.chariot, 0);
        const standIn = card.querySelector("character stand-in");

        expect(standIn.textContent).toBe("Not met yet");
        expect(isInaccessible(standIn)).toBe(false);
    });
});

describe("a Social Bond's rank 10 reward", () => {
    test("stays hidden in a new game", () => {
        const card = renderCard(fixture.fool);

        expect(card.querySelector("reward")).toBeNull();
    });

    test("shows once Settings switches rank 10 rewards on", async () => {
        const card = renderCard(fixture.fool);

        page.data.game.settings.spoilers.shouldShowBondRewards = true;
        await tick();

        expect(card.querySelector("reward")).not.toBeNull();
    });
});

describe("a Social Bond's shown rank 10 reward", () => {
    const save = { show_bond_rewards: true };

    beforeEach(() => {
        const saveFile = new SaveFile({ save });

        page.data.game = new Game({ saveFile });
    });

    test("is titled as the rank 10 reward", () => {
        const card = renderCard(fixture.fool);
        const title = card.querySelector("reward title");

        expect(title.textContent).toBe("Rank 10 reward");
    });

    test("links the Persona its Social Bond lets you fuse", () => {
        renderCard(fixture.fool);

        const { name } = blackFrost;

        expect(screen.getAllByRole("link", { name })).toHaveLength(1);
    });

    test("names the item its Social Bond also gives", () => {
        const card = renderCard(fixture.magician);

        expect(card.querySelector("item").textContent).toBe(
            "You also get the item Made-up Item",
        );
    });

    test("names no item when its Social Bond gives none", () => {
        const card = renderCard(fixture.fool);

        expect(card.querySelector("item")).toBeNull();
    });
});

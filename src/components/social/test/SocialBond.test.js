import { cleanup, render } from "@testing-library/svelte";
import { afterEach, describe, expect, test } from "vitest";

import * as fixture from "@js/arcana/test/fixtures.js";

import SocialBond from "@components/social/SocialBond.svelte";

afterEach(cleanup);

function renderCard(arcana, rank = 1) {
    const { container } = render(SocialBond, { props: { arcana, rank } });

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

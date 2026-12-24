import { cleanup, render } from "@testing-library/svelte";
import { afterEach, describe, expect, test } from "vitest";

import * as arcana from "@js/arcana/test/fixtures.js";

import SocialBondList from "@components/social/SocialBondList.svelte";

afterEach(cleanup);

function renderList(arcanas) {
    const props = { arcanas, rankOf: () => 1 };
    const { container } = render(SocialBondList, { props });

    return container;
}

describe("the Social Bond list", () => {
    test("shows the bond of each Arcana it's handed", () => {
        const list = renderList([arcana.fool, arcana.chariot]);
        const cards = [...list.querySelectorAll("social-bond")];
        const shown = cards.map(({ dataset }) => dataset.arcana);

        expect(shown).toEqual(["fool", "chariot"]);
    });

    test("says to keep playing, while it's handed none", () => {
        const list = renderList([]);

        expect(list.querySelector("p").textContent).toBe(
            "Keep playing to unlock your first social bond!",
        );
    });
});

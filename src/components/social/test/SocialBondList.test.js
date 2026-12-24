import { cleanup, render } from "@testing-library/svelte";
import { afterEach, describe, expect, test, vi } from "vitest";

import { Game } from "@js/core/game.svelte.js";
import { fool } from "@js/social_bond/test/fixtures.js";
import { foolRank1 } from "@js/schedule/test/fixtures.js";

import SocialBondList from "@components/social/SocialBondList.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

afterEach(cleanup);
afterEach(() => localStorage.clear());

function renderList(socialBonds, completed) {
    const log = completed.map(({ id }) => id);

    page.data.game = new Game([], { log });

    const { container } = render(SocialBondList, { props: { socialBonds } });

    return container;
}

describe("the Social Bond list", () => {
    test("shows each bond it's handed", () => {
        const list = renderList([fool], [foolRank1]);

        expect(list.querySelectorAll("social-bond")).toHaveLength(1);
    });

    test("says when a Social Bond shows, while it's handed none", () => {
        const list = renderList([], []);

        expect(list.querySelector("p").textContent).toBe(
            "A Social Bond shows here once you complete its rank 1 " +
                "on the Schedule.",
        );
    });
});

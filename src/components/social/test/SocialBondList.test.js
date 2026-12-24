import { cleanup, render } from "@testing-library/svelte";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { Game } from "@js/core/game.svelte.js";
import { Timeline } from "@js/schedule/timeline.js";
import * as arcana from "@js/arcana/test/fixtures.js";

import SocialBondList from "@components/social/SocialBondList.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

beforeEach(() => {
    page.data.game = new Game([]);
    page.data.timeline = new Timeline([]);
});

afterEach(cleanup);
afterEach(() => localStorage.clear());

function renderList(formed) {
    const { container } = render(SocialBondList, { props: { formed } });

    return container;
}

describe("the Social Bond list", () => {
    test("shows the bond of each Arcana it's handed", () => {
        const list = renderList([arcana.fool]);

        expect(list.querySelectorAll("social-bond")).toHaveLength(1);
    });

    test("says to keep playing, while it's handed none", () => {
        const list = renderList([]);

        expect(list.querySelector("p").textContent).toBe(
            "Keep playing to unlock your first social bond!",
        );
    });
});

import { cleanup, render } from "@testing-library/svelte";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

import { Game } from "@js/core/game.svelte.js";
import * as arcana from "@js/arcana/test/fixtures.js";
import {
    raw,
    kazushi,
    foolRank1,
    foolStory,
    timelineOf,
} from "@js/schedule/test/fixtures.js";

import Social from "../+page.svelte";

let data;

beforeEach(() => {
    const lines = [raw.foolStory, raw.foolRank1, raw.kazushi];

    data = {
        game: new Game(new Map()),
        timeline: timelineOf(...lines),
        arcana: new Map([
            ["fool", arcana.fool],
            ["chariot", arcana.chariot],
        ]),
    };
});

afterEach(cleanup);
afterEach(() => localStorage.clear());

function shownBonds() {
    const cards = document.querySelectorAll("social-bond");

    return [...cards].map(({ dataset }) => dataset.arcana);
}

describe("the Social page", () => {
    test("shows the bond of an Arcana once its rank 1 is completed", () => {
        data.game.activities.complete(foolRank1);

        render(Social, { props: { data } });

        expect(shownBonds()).toEqual(["fool"]);
    });

    test("shows each formed bond, in the Arcana's order", () => {
        data.game.activities.complete(kazushi);
        data.game.activities.complete(foolRank1);

        render(Social, { props: { data } });

        expect(shownBonds()).toEqual(["fool", "chariot"]);
    });

    test("leaves out a bond while none of its rank-ups is completed", () => {
        data.game.activities.complete(foolStory);

        render(Social, { props: { data } });

        expect(shownBonds()).toEqual([]);
    });

    test("says to keep playing, while no bond is formed", () => {
        render(Social, { props: { data } });

        expect(document.querySelector("p").textContent).toBe(
            "Keep playing to unlock your first social bond!",
        );
    });
});

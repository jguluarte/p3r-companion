import { cleanup, render } from "@testing-library/svelte";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

import { Game } from "@js/core/game.svelte.js";
import * as arcana from "@js/arcana/test/fixtures.js";
import { MajorArcana } from "@js/arcana/arcana.svelte.js";
import {
    raw,
    foolRank1,
    foolStory,
    timelineOf,
} from "@js/schedule/test/fixtures.js";

import Social from "../+page.svelte";

let data;

beforeEach(() => {
    const lines = [raw.foolStory, raw.foolRank1, raw.kazushi];

    data = {
        game: new Game([]),
        timeline: timelineOf(...lines),
        majorArcana: new MajorArcana([arcana.fool, arcana.chariot]),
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

    test("leaves out a bond while none of its rank-ups is completed", () => {
        data.game.activities.complete(foolStory);

        render(Social, { props: { data } });

        expect(shownBonds()).toEqual([]);
    });
});

import { cleanup, render } from "@testing-library/svelte";
import { afterEach, describe, expect, test, vi } from "vitest";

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

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

afterEach(cleanup);
afterEach(() => localStorage.clear());

function cardsShownHaving(completed) {
    const log = completed.map(({ id }) => id);

    page.data.game = new Game([], { log });
    page.data.timeline = timelineOf(raw.foolStory, raw.foolRank1);
    page.data.majorArcana = new MajorArcana([arcana.fool]);

    const { container } = render(Social, { props: { data: page.data } });
    const cards = container.querySelectorAll("social-bond");

    return [...cards].map(({ dataset }) => dataset.arcana);
}

describe("the Social page", () => {
    test("shows the bond of an Arcana once its rank 1 is completed", () => {
        expect(cardsShownHaving([foolStory, foolRank1])).toEqual(["fool"]);
    });

    test("leaves out a bond while none of its rank-ups is completed", () => {
        expect(cardsShownHaving([foolStory])).toEqual([]);
    });
});

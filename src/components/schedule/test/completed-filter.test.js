import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { Game } from "@js/core/game.svelte.js";
import { april21, april22 } from "@js/schedule/test/fixtures.js";

import { CompletedFilter, HIDING_DELAY } from "../completed-filter.svelte.js";

const [stayAwake, reachFloor, reachLevel] = april21.activities;
const [karaokeSolo] = april22.activities;

const schedule = [...april21.activities, ...april22.activities];

let game, filter;

beforeEach(() => {
    game = new Game({ schedule });
    filter = new CompletedFilter(() => game);
});

describe("the current day's Show completed", () => {
    test("is offered while the day has completed activities hidden", () => {
        game.activities.complete(stayAwake);

        expect(filter.shouldOfferShowCompleted(april21)).toBe(true);
    });

    test("isn't offered while the day has none completed", () => {
        expect(filter.shouldOfferShowCompleted(april21)).toBe(false);
    });

    test("isn't offered while Settings shows completed activities", () => {
        game.activities.complete(stayAwake);
        game.settings.shouldShowCompleted = true;

        expect(filter.shouldOfferShowCompleted(april21)).toBe(false);
    });

    test("shows the day's completed activities", () => {
        game.activities.complete(stayAwake);
        filter.showCompleted();

        expect(filter.shouldShow(stayAwake)).toBe(true);
    });

    test("hides them again", () => {
        game.activities.complete(stayAwake);
        filter.showCompleted();
        filter.hideCompleted();

        expect(filter.shouldShow(stayAwake)).toBe(false);
    });

    test("hides them once the day is over", () => {
        game.activities.complete(stayAwake);
        filter.showCompleted();
        game.activities.complete(reachFloor);
        game.activities.complete(reachLevel);

        expect(filter.shouldShow(stayAwake)).toBe(false);
    });
});

describe("the shown completed, as hiding the last line is delayed", () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    beforeEach(() => {
        game.activities.complete(stayAwake);
        game.activities.complete(reachFloor);
        filter.showCompleted();

        filter.delayHiding(reachLevel);
        game.activities.complete(reachLevel);
    });

    test("stay shown until the delay ends", () => {
        vi.advanceTimersByTime(HIDING_DELAY - 1);

        expect(april21.activities.filter(filter.shouldShow)).toHaveLength(3);
    });

    test("all leave when it ends", () => {
        vi.advanceTimersByTime(HIDING_DELAY);

        expect(april21.activities.filter(filter.shouldShow)).toHaveLength(0);
    });
});

describe("another day's Show completed", () => {
    test("is never offered", () => {
        game.activities.complete(karaokeSolo);

        expect(filter.shouldOfferShowCompleted(april22)).toBe(false);
    });
});

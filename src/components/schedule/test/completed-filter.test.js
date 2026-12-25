import { beforeEach, describe, expect, test } from "vitest";

import { Game } from "@js/core/game.svelte.js";
import { april21, april22 } from "@js/schedule/test/fixtures.js";

import { CompletedFilter } from "../completed-filter.svelte.js";

const [stayAwake, ...restOfApril21] = april21.activities;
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

        expect(filter.offersCompleted(april21)).toBe(true);
    });

    test("isn't offered while the day has none completed", () => {
        expect(filter.offersCompleted(april21)).toBe(false);
    });

    test("isn't offered while Settings shows completed activities", () => {
        game.activities.complete(stayAwake);
        game.shouldShowCompleted = true;

        expect(filter.offersCompleted(april21)).toBe(false);
    });

    test("shows the day's completed activities", () => {
        game.activities.complete(stayAwake);
        filter.showCompleted(april21);

        expect(filter.isShown(stayAwake)).toBe(true);
    });

    test("hides them again", () => {
        game.activities.complete(stayAwake);
        filter.showCompleted(april21);
        filter.hideCompleted();

        expect(filter.isShown(stayAwake)).toBe(false);
    });

    test("hides them once the day is over", () => {
        game.activities.complete(stayAwake);
        filter.showCompleted(april21);
        restOfApril21.forEach((line) => game.activities.complete(line));

        expect(filter.isShown(stayAwake)).toBe(false);
    });
});

describe("another day's Show completed", () => {
    test("is never offered", () => {
        game.activities.complete(karaokeSolo);

        expect(filter.offersCompleted(april22)).toBe(false);
    });
});

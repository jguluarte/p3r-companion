import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { Game } from "@js/core/game.svelte.js";
import { nekomata, pixie } from "@js/persona/test/fixtures.js";
import {
    april21,
    april22,
    april21WithFusions,
    april21WithPersonas,
} from "@js/schedule/test/fixtures.js";

import { CompletedFilter, HIDING_DELAY } from "../completed-filter.svelte.js";

const [stayAwake, reachFloor, reachLevel] = april21.activities;
const [karaokeSolo] = april22.activities;

const schedule = [...april21.activities, ...april22.activities];

let game, filter;

beforeEach(() => {
    game = new Game({ schedule });
    filter = new CompletedFilter(() => game);
});

describe("the current day", () => {
    test("is the game's own day", () => {
        expect(filter.isCurrentDay(april21)).toBe(true);
    });

    test("isn't a later day", () => {
        expect(filter.isCurrentDay(april22)).toBe(false);
    });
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

describe("the shown completed, as hiding the last activity is delayed", () => {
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

    test("stay on the current day until the delay ends", () => {
        vi.advanceTimersByTime(HIDING_DELAY - 1);

        expect(filter.isCurrentDay(april21)).toBe(true);
        expect(filter.isCurrentDay(april22)).toBe(false);
    });

    test("leave the next day as the current one when it ends", () => {
        vi.advanceTimersByTime(HIDING_DELAY);

        expect(filter.isCurrentDay(april21)).toBe(false);
        expect(filter.isCurrentDay(april22)).toBe(true);
    });
});

describe("another day's Show completed", () => {
    test("is never offered", () => {
        game.activities.complete(karaokeSolo);

        expect(filter.shouldOfferShowCompleted(april22)).toBe(false);
    });
});

describe("a completed activity on a day before the current one", () => {
    beforeEach(() => {
        april21.activities.forEach((activity) =>
            game.activities.complete(activity),
        );
    });

    test("hides", () => {
        expect(filter.shouldShow(stayAwake)).toBe(false);
    });

    test("shows while Settings shows completed activities", () => {
        game.settings.shouldShowCompleted = true;

        expect(filter.shouldShow(stayAwake)).toBe(true);
    });
});

describe("a completed activity at the current time of day", () => {
    beforeEach(() => {
        game.activities.complete(stayAwake);
        game.activities.complete(reachFloor);
    });

    test("collapses into its day", () => {
        expect(filter.shouldShow(reachFloor)).toBe(false);
    });

    test("is counted by its day's Show completed", () => {
        expect(filter.countCompleted(april21)).toBe(2);
    });
});

describe("a completed activity at an earlier time of the current day", () => {
    test("collapses into its day", () => {
        game.activities.complete(stayAwake);

        expect(filter.shouldShow(stayAwake)).toBe(false);
    });
});

describe("a completed activity ahead of the current time of day", () => {
    test("stays in place at a later time of the current day", () => {
        game.activities.complete(reachFloor);

        expect(filter.shouldShow(reachFloor)).toBe(true);
    });

    test("stays in place on a later day", () => {
        game.activities.complete(karaokeSolo);

        expect(filter.shouldShow(karaokeSolo)).toBe(true);
    });

    test("isn't counted by its day's Show completed", () => {
        game.activities.complete(reachFloor);

        expect(filter.countCompleted(april21)).toBe(0);
    });
});

describe("an activity with Personas registered ahead of its time of day", () => {
    const personasActivity = april21WithPersonas.activities.at(-1);

    beforeEach(() => {
        game = new Game({ schedule: april21WithPersonas.activities });
        filter = new CompletedFilter(() => game);

        game.compendium.register(pixie);
        game.compendium.register(nekomata);
    });

    test("hides", () => {
        expect(filter.shouldShow(personasActivity)).toBe(false);
    });

    test("shows while Settings shows completed activities", () => {
        game.settings.shouldShowCompleted = true;

        expect(filter.shouldShow(personasActivity)).toBe(true);
    });
});

describe("an activity showing its acquired Personas", () => {
    const [personasActivity, fusionActivity] =
        april21WithFusions.activities.slice(-2);

    beforeEach(() => {
        game = new Game({ schedule: april21WithFusions.activities });
        filter = new CompletedFilter(() => game);

        filter.showAcquired(personasActivity);
    });

    test("should show them", () => {
        expect(filter.shouldShowAcquired(personasActivity)).toBe(true);
    });

    test("should hide them again", () => {
        filter.hideAcquired(personasActivity);

        expect(filter.shouldShowAcquired(personasActivity)).toBe(false);
    });

    test("leaves another activity's hidden", () => {
        expect(filter.shouldShowAcquired(fusionActivity)).toBe(false);
    });

    test("leaves its day's completed activities hidden", () => {
        game.activities.complete(stayAwake);

        expect(filter.shouldShow(stayAwake)).toBe(false);
    });

    test("leaves its day's count as it was", () => {
        game.compendium.register(pixie);

        expect(filter.countCompleted(april21WithFusions)).toBe(1);
    });

    test("hides once its Personas are all registered", () => {
        game.compendium.register(pixie);
        game.compendium.register(nekomata);

        expect(filter.shouldShow(personasActivity)).toBe(false);
    });
});

describe("a completed activity, as its hiding is delayed", () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    const completeWithDelay = (activity) => {
        filter.delayHiding(activity);
        game.activities.complete(activity);
    };

    test("at the current time of day collapses when the delay ends", () => {
        completeWithDelay(stayAwake);
        vi.advanceTimersByTime(HIDING_DELAY);

        expect(filter.shouldShow(stayAwake)).toBe(false);
    });

    test("ahead of the current time of day stays when it ends", () => {
        completeWithDelay(karaokeSolo);
        vi.advanceTimersByTime(HIDING_DELAY);

        expect(filter.shouldShow(karaokeSolo)).toBe(true);
    });

    test("keeps a completed activity after it in place until it ends", () => {
        game.activities.complete(reachFloor);
        completeWithDelay(stayAwake);
        vi.advanceTimersByTime(HIDING_DELAY - 1);

        expect(filter.shouldShow(reachFloor)).toBe(true);
    });

    test("lets that activity collapse when it ends", () => {
        game.activities.complete(reachFloor);
        completeWithDelay(stayAwake);
        vi.advanceTimersByTime(HIDING_DELAY);

        expect(filter.shouldShow(reachFloor)).toBe(false);
    });
});

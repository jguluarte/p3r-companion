import { flushSync } from "svelte";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";
import { Timeline } from "@js/schedule/timeline.js";
import { HIDING_DELAY } from "@components/schedule/completed-filter.svelte.js";
import { april21, april22, april28 } from "@js/schedule/test/fixtures.js";

import Schedule from "../+page.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

const [stayAwake, reachFloor] = april21.activities;
const [karaokeSolo] = april22.activities;

const reachFloorLabel = { name: "tartarus Reach floor 22" };

const timeline = new Timeline([april21, april22, april28]);

beforeEach(() => {
    page.data.game = new Game({ schedule: timeline.activities });
    page.data.timeline = timeline;
});

afterEach(cleanup);

const renderSchedule = () => render(Schedule, { props: { data: page.data } });

describe("the Schedule", () => {
    test("leaves out a completed activity at the current time of day", () => {
        page.data.game.activities.complete(stayAwake);
        page.data.game.activities.complete(reachFloor);

        renderSchedule();

        expect(screen.queryByRole("checkbox", reachFloorLabel)).toBeNull();
    });

    test("leaves out a time of day with nothing left", () => {
        page.data.game.activities.complete(stayAwake);

        renderSchedule();

        expect(screen.queryByText("Afternoon")).toBeNull();
    });

    test("leaves out a day with nothing left", () => {
        const { activities } = page.data.game;

        april21.activities.forEach((activity) => activities.complete(activity));

        renderSchedule();

        expect(screen.queryByText("4/21")).toBeNull();
    });

    test("keeps a later day's completed activity in place", () => {
        page.data.game.activities.complete(karaokeSolo);

        renderSchedule();

        expect(screen.getAllByText("4/22")).toHaveLength(1);
    });
});

describe("the Schedule showing completed activities", () => {
    beforeEach(() => (page.data.game.settings.shouldShowCompleted = true));

    test("shows a completed activity, checked off", () => {
        page.data.game.activities.complete(reachFloor);

        renderSchedule();

        expect(screen.getByRole("checkbox", reachFloorLabel).checked).toBe(
            true,
        );
    });

    test("makes an activity cleared there one to do again", async () => {
        const { activities } = page.data.game;

        activities.complete(reachFloor);

        renderSchedule();

        await fireEvent.click(screen.getByRole("checkbox", reachFloorLabel));

        expect(activities.isCompleted(reachFloor)).toBe(false);
    });
});

describe("switching completed activities on in Settings", () => {
    test("shows them on the Schedule", () => {
        page.data.game.activities.complete(reachFloor);

        renderSchedule();
        page.data.game.settings.shouldShowCompleted = true;
        flushSync();

        expect(screen.getAllByRole("checkbox", reachFloorLabel)).toHaveLength(
            1,
        );
    });
});

describe("with reduced motion, an activity checked off on the Schedule", () => {
    const { device } = window.happyDOM.settings;

    beforeEach(() => (device.prefersReducedMotion = "reduce"));
    beforeEach(() => vi.useFakeTimers());
    beforeEach(() => page.data.game.activities.complete(stayAwake));

    afterEach(async () => {
        await vi.runAllTimersAsync();
        vi.useRealTimers();

        device.prefersReducedMotion = "no-preference";
    });

    test("stays, checked off, as its hiding is delayed", async () => {
        renderSchedule();

        await fireEvent.click(screen.getByRole("checkbox", reachFloorLabel));

        expect(screen.getByRole("checkbox", reachFloorLabel).checked).toBe(
            true,
        );
    });

    test("leaves at once when the delay is over", async () => {
        renderSchedule();

        await fireEvent.click(screen.getByRole("checkbox", reachFloorLabel));
        await vi.advanceTimersByTimeAsync(HIDING_DELAY);

        expect(screen.queryByRole("checkbox", reachFloorLabel)).toBeNull();
    });

    test("stays when it's cleared during the delay", async () => {
        renderSchedule();

        const reachFloorBox = screen.getByRole("checkbox", reachFloorLabel);

        await fireEvent.click(reachFloorBox);
        await fireEvent.click(reachFloorBox);
        await vi.advanceTimersByTimeAsync(HIDING_DELAY);

        expect(screen.getAllByRole("checkbox", reachFloorLabel)).toHaveLength(
            1,
        );
    });

    test("stays a whole delay once it's checked off again", async () => {
        renderSchedule();

        const reachFloorBox = screen.getByRole("checkbox", reachFloorLabel);

        await fireEvent.click(reachFloorBox);
        await vi.advanceTimersByTimeAsync(HIDING_DELAY / 2);
        await fireEvent.click(reachFloorBox);
        await fireEvent.click(reachFloorBox);
        await vi.advanceTimersByTimeAsync(HIDING_DELAY - 1);

        expect(screen.getAllByRole("checkbox", reachFloorLabel)).toHaveLength(
            1,
        );
    });
});

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";
import { Timeline } from "@js/schedule/timeline.js";
import { HOLD } from "@components/schedule/completed-filter.svelte.js";
import { april21, april22, april28 } from "@js/schedule/test/fixtures.js";

import Schedule from "../+page.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

const [stayAwake, reachFloor] = april21.activities;
const [karaokeSolo] = april22.activities;

const reachFloorLine = { name: "tartarus Reach floor 22" };

beforeEach(() => {
    page.data.game = new Game();
    page.data.timeline = new Timeline([april21, april22, april28]);
});

afterEach(cleanup);
afterEach(() => localStorage.clear());

const renderSchedule = () => render(Schedule, { props: { data: page.data } });

describe("the Schedule", () => {
    test("leaves out a completed activity", () => {
        page.data.game.activities.complete(reachFloor);

        renderSchedule();

        expect(screen.queryByRole("checkbox", reachFloorLine)).toBeNull();
    });

    test("leaves out a time of day with nothing left", () => {
        page.data.game.activities.complete(stayAwake);

        renderSchedule();

        expect(screen.queryByText("Afternoon")).toBeNull();
    });

    test("leaves out a day with nothing left", () => {
        page.data.game.activities.complete(karaokeSolo);

        renderSchedule();

        expect(screen.queryByText("4/22")).toBeNull();
    });
});

describe("the Schedule's Show completed", () => {
    test("counts the completed activities", () => {
        page.data.game.activities.complete(stayAwake);
        page.data.game.activities.complete(karaokeSolo);

        renderSchedule();

        const name = "Show completed (2)";

        expect(screen.getAllByRole("button", { name })).toHaveLength(1);
    });

    test("reads Hide completed while it shows them", async () => {
        renderSchedule();

        const name = "Show completed (0)";
        const hideCompleted = { name: "Hide completed" };

        await fireEvent.click(screen.getByRole("button", { name }));

        expect(screen.getAllByRole("button", hideCompleted)).toHaveLength(1);
    });

    test("shows a completed activity again, checked off", async () => {
        page.data.game.activities.complete(reachFloor);

        renderSchedule();

        const name = "Show completed (1)";

        await fireEvent.click(screen.getByRole("button", { name }));

        expect(screen.getByRole("checkbox", reachFloorLine).checked).toBe(true);
    });

    test("makes an activity cleared there one to do again", async () => {
        const { activities } = page.data.game;

        activities.complete(reachFloor);

        renderSchedule();

        const name = "Show completed (1)";

        await fireEvent.click(screen.getByRole("button", { name }));
        await fireEvent.click(screen.getByRole("checkbox", reachFloorLine));

        expect(activities.isCompleted(reachFloor)).toBe(false);
    });
});

describe("with reduced motion, an activity checked off on the Schedule", () => {
    const { device } = window.happyDOM.settings;

    beforeEach(() => (device.prefersReducedMotion = "reduce"));
    beforeEach(() => vi.useFakeTimers());

    afterEach(async () => {
        await vi.runAllTimersAsync();
        vi.useRealTimers();

        device.prefersReducedMotion = "no-preference";
    });

    test("stays, checked off, as its hold starts", async () => {
        renderSchedule();

        await fireEvent.click(screen.getByRole("checkbox", reachFloorLine));

        expect(screen.getByRole("checkbox", reachFloorLine).checked).toBe(true);
    });

    test("leaves at once when its hold is over", async () => {
        renderSchedule();

        await fireEvent.click(screen.getByRole("checkbox", reachFloorLine));
        await vi.advanceTimersByTimeAsync(HOLD);

        expect(screen.queryByRole("checkbox", reachFloorLine)).toBeNull();
    });

    test("stays when it's cleared during its hold", async () => {
        renderSchedule();

        const reachFloorBox = screen.getByRole("checkbox", reachFloorLine);

        await fireEvent.click(reachFloorBox);
        await fireEvent.click(reachFloorBox);
        await vi.advanceTimersByTimeAsync(HOLD);

        expect(screen.getAllByRole("checkbox", reachFloorLine)).toHaveLength(1);
    });

    test("stays a whole hold once it's checked off again", async () => {
        renderSchedule();

        const reachFloorBox = screen.getByRole("checkbox", reachFloorLine);

        await fireEvent.click(reachFloorBox);
        await vi.advanceTimersByTimeAsync(HOLD / 2);
        await fireEvent.click(reachFloorBox);
        await fireEvent.click(reachFloorBox);
        await vi.advanceTimersByTimeAsync(HOLD - 1);

        expect(screen.getAllByRole("checkbox", reachFloorLine)).toHaveLength(1);
    });
});

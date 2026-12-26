import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";
import { Timeline } from "@js/schedule/timeline.js";
import * as fixture from "@js/schedule/test/fixtures.js";
import { filterContext } from "./filter-context.js";

import Day from "@components/schedule/Day.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

const { april21, april22 } = fixture;
const { activities: schedule } = new Timeline([april21, april22]);

let context;

beforeEach(() => (page.data.game = new Game({ schedule })));
beforeEach(() => (context = filterContext(page.data.game)));

afterEach(cleanup);

describe("a Day", () => {
    test("is headed by its date and weekday", () => {
        render(Day, { props: { day: fixture.april21 }, context });

        expect(screen.getAllByText("4/21")).toHaveLength(1);
        expect(screen.getAllByText("Tue")).toHaveLength(1);
    });

    test("heads each time of day with its words", () => {
        render(Day, { props: { day: fixture.april21 }, context });

        expect(screen.getAllByText("Afternoon")).toHaveLength(1);
        expect(screen.getAllByText("Dark Hour")).toHaveLength(1);
    });

    test("draws each activity, in order", () => {
        render(Day, { props: { day: fixture.april21 }, context });

        const checkboxes = [
            "Stay awake in class academics school",
            "Reach floor 22 tartarus",
            "Reach level 12 tartarus",
        ].map((name) => screen.getByRole("checkbox", { name }));

        expect(screen.getAllByRole("checkbox")).toEqual(checkboxes);
    });

    test("is marked as today on the game's date", () => {
        render(Day, { props: { day: fixture.april21 }, context });

        expect(screen.getAllByText("today")).toHaveLength(1);
    });

    test("is left unmarked on any other date", () => {
        render(Day, { props: { day: fixture.april22 }, context });

        expect(screen.queryByText("today")).toBeNull();
    });
});

describe("the current day's Show completed", () => {
    const [stayAwake] = fixture.april21.activities;
    const stayAwakeLine = { name: "Stay awake in class academics school" };
    const showCompleted = { name: "Show completed (1)" };

    beforeEach(() => {
        page.data.game = new Game({ schedule: fixture.april21.activities });
        page.data.game.activities.complete(stayAwake);

        context = filterContext(page.data.game);
    });

    test("counts the day's completed activities", () => {
        render(Day, { props: { day: fixture.april21 }, context });

        expect(screen.getAllByRole("button", showCompleted)).toHaveLength(1);
    });

    test("shows them on the day's card, checked off", async () => {
        render(Day, { props: { day: fixture.april21 }, context });

        await fireEvent.click(screen.getByRole("button", showCompleted));

        expect(screen.getByRole("checkbox", stayAwakeLine).checked).toBe(true);
    });

    test("reads Hide completed while it shows them", async () => {
        render(Day, { props: { day: fixture.april21 }, context });

        const hideCompleted = { name: "Hide completed" };

        await fireEvent.click(screen.getByRole("button", showCompleted));

        expect(screen.getAllByRole("button", hideCompleted)).toHaveLength(1);
    });
});

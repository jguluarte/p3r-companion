import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";
import { Timeline } from "@js/schedule/timeline.js";
import * as fixture from "@js/schedule/test/fixtures.js";

import Day from "@components/schedule/Day.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

const { activities: schedule } = new Timeline([
    fixture.april21,
    fixture.april22,
]);

beforeEach(() => (page.data.game = new Game({ schedule })));

afterEach(cleanup);

describe("a Day", () => {
    test("is headed by its date and weekday", () => {
        render(Day, { props: { day: fixture.april21 } });

        expect(screen.getAllByText("4/21")).toHaveLength(1);
        expect(screen.getAllByText("Tue")).toHaveLength(1);
    });

    test("heads each time of day with its words", () => {
        render(Day, { props: { day: fixture.april21 } });

        expect(screen.getAllByText("Afternoon")).toHaveLength(1);
        expect(screen.getAllByText("Dark Hour")).toHaveLength(1);
    });

    test("draws each activity, in order", () => {
        render(Day, { props: { day: fixture.april21 } });

        const checkboxes = [
            "Stay awake in class academics school",
            "Reach floor 22 tartarus",
            "Reach level 12 tartarus",
        ].map((name) => screen.getByRole("checkbox", { name }));

        expect(screen.getAllByRole("checkbox")).toEqual(checkboxes);
    });
});

describe("the Day the game is on", () => {
    test("has its date marked as the current one", () => {
        render(Day, { props: { day: fixture.april21 } });

        const date = screen.getByText("4/21");

        expect(date.getAttribute("aria-current")).toBe("date");
    });

    test("has the game's time of day marked as the current one", () => {
        render(Day, { props: { day: fixture.april21 } });

        const afternoon = screen.getByText("Afternoon");

        expect(afternoon.getAttribute("aria-current")).toBe("time");
    });

    test("leaves its other times of day unmarked", () => {
        render(Day, { props: { day: fixture.april21 } });

        const darkHour = screen.getByText("Dark Hour");

        expect(darkHour.hasAttribute("aria-current")).toBe(false);
    });
});

describe("a Day the game isn't on", () => {
    test("has its date unmarked", () => {
        render(Day, { props: { day: fixture.april22 } });

        const date = screen.getByText("4/22");

        expect(date.hasAttribute("aria-current")).toBe(false);
    });

    test("has every time of day unmarked", () => {
        render(Day, { props: { day: fixture.april22 } });

        const evening = screen.getByText("Evening");

        expect(evening.hasAttribute("aria-current")).toBe(false);
    });
});

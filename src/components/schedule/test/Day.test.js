import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";
import * as fixture from "@js/schedule/test/fixtures.js";

import Day from "@components/schedule/Day.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

beforeEach(() => {
    const schedule = fixture.april21.activities;

    page.data.game = new Game({ schedule });
});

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
            "academics school Stay awake in class",
            "tartarus Reach floor 22",
            "tartarus Reach level 12",
        ].map((name) => screen.getByRole("checkbox", { name }));

        expect(screen.getAllByRole("checkbox")).toEqual(checkboxes);
    });
});

describe("the day the game is at", () => {
    const sliceOf = (day, time) => {
        return day.querySelector(`time-of-day[data-time="${time}"]`);
    };

    test("is marked today", () => {
        render(Day, { props: { day: fixture.april21 } });

        expect(screen.getAllByText("Today")).toHaveLength(1);
    });

    test("marks the time of day the game is at", () => {
        const { container } = render(Day, { props: { day: fixture.april21 } });

        const afternoon = sliceOf(container, "afternoon");

        expect(afternoon.classList.contains("now")).toBe(true);
    });

    test("leaves its other times of day unmarked", () => {
        const { container } = render(Day, { props: { day: fixture.april21 } });

        const darkHour = sliceOf(container, "dark_hour");

        expect(darkHour.classList.contains("now")).toBe(false);
    });
});

describe("a day the game isn't at", () => {
    test("isn't marked today", () => {
        render(Day, { props: { day: fixture.april22 } });

        expect(screen.queryByText("Today")).toBeNull();
    });
});

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";
import { Timeline } from "@js/schedule/timeline.js";
import * as fixture from "@js/schedule/test/fixtures.js";

import Day from "@components/schedule/Day.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

const { april21, april22 } = fixture;
const { activities: schedule } = new Timeline([april21, april22]);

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

    test("is marked as today on the game's date", () => {
        render(Day, { props: { day: fixture.april21 } });

        expect(screen.getAllByText("today")).toHaveLength(1);
    });

    test("is left unmarked on any other date", () => {
        render(Day, { props: { day: fixture.april22 } });

        expect(screen.queryByText("today")).toBeNull();
    });
});

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";
import * as fixture from "@js/schedule/test/fixtures.js";
import { filterContext } from "./filter-context.js";

import Day from "@components/schedule/Day.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

let context;

beforeEach(() => (page.data.game = new Game()));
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
            "academics school Stay awake in class",
            "tartarus Reach floor 22",
            "tartarus Reach level 12",
        ].map((name) => screen.getByRole("checkbox", { name }));

        expect(screen.getAllByRole("checkbox")).toEqual(checkboxes);
    });
});

describe("the current day's Show done", () => {
    const [stayAwake, reachFloor] = fixture.april21.activities;
    const stayAwakeLine = { name: "academics school Stay awake in class" };
    const showDone = { name: "Show done: Afternoon" };

    beforeEach(() => {
        page.data.game = new Game({ schedule: fixture.april21.activities });
        page.data.game.activities.complete(stayAwake);

        context = filterContext(page.data.game);
    });

    test("names each time of day it finished", () => {
        render(Day, { props: { day: fixture.april21 }, context });

        expect(screen.getAllByRole("button", showDone)).toHaveLength(1);
    });

    test("counts the lines done in a time of day still going", () => {
        page.data.game.activities.complete(reachFloor);

        render(Day, { props: { day: fixture.april21 }, context });

        const name = "Show done: Afternoon, 1 line";

        expect(screen.getAllByRole("button", { name })).toHaveLength(1);
    });

    test("shows them on the day's card, checked off", async () => {
        render(Day, { props: { day: fixture.april21 }, context });

        await fireEvent.click(screen.getByRole("button", showDone));

        expect(screen.getByRole("checkbox", stayAwakeLine).checked).toBe(true);
    });

    test("reads Hide done while it shows them", async () => {
        render(Day, { props: { day: fixture.april21 }, context });

        const hideDone = { name: "Hide done" };

        await fireEvent.click(screen.getByRole("button", showDone));

        expect(screen.getAllByRole("button", hideDone)).toHaveLength(1);
    });
});

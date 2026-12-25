import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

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

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";
import { Timeline } from "@js/schedule/timeline.js";
import * as fixture from "@js/schedule/test/fixtures.js";
import { filterContext } from "./filter-context.js";

import Month from "@components/schedule/Month.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

const { april21, april22 } = fixture;
const { activities: schedule } = new Timeline([april21, april22]);

let context;

beforeEach(() => (page.data.game = new Game({ schedule })));
beforeEach(() => (context = filterContext(page.data.game)));

afterEach(cleanup);

describe("a Month", () => {
    test("is headed by its month and year", () => {
        render(Month, { props: { days: [fixture.april21] }, context });

        expect(screen.getAllByText("April 2009")).toHaveLength(1);
    });

    test("draws each of its days", () => {
        const days = [fixture.april21, fixture.april22];
        render(Month, { props: { days }, context });

        expect(screen.getAllByText("4/21")).toHaveLength(1);
        expect(screen.getAllByText("4/22")).toHaveLength(1);
    });
});

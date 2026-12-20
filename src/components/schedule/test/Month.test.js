import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { Timeline } from "@js/schedule/timeline.js";
import * as fixture from "@js/schedule/test/fixtures.js";

import Month from "@components/schedule/Month.svelte";

afterEach(cleanup);

function renderMonth(yaml) {
    const [month] = Timeline.fromYAML(yaml).months;

    render(Month, { props: { month } });
}

describe("a Month", () => {
    test("is headed by its month and year", () => {
        renderMonth([fixture.april21]);

        expect(screen.getAllByText("April 2009")).toHaveLength(1);
    });

    test("draws each of its days", () => {
        renderMonth([fixture.april21, fixture.april22]);

        expect(screen.getAllByText("4/21")).toHaveLength(1);
        expect(screen.getAllByText("4/22")).toHaveLength(1);
    });
});

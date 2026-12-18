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
    renderMonth([fixture.afternoon]);

    const heading = screen.getByRole("heading", { level: 2 });

    expect(heading.textContent).toBe("April 2009");
  });

  test("draws each of its days", () => {
    renderMonth([fixture.afternoon, fixture.evening]);

    const days = screen.getAllByRole("heading", { level: 3 });

    expect(days.map((day) => day.textContent)).toEqual([
      "4/18 Sat",
      "4/21 Tue",
    ]);
  });
});

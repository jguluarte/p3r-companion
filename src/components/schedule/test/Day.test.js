import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { SCHEDULE_KIND } from "@constants";
import { Timeline } from "@js/schedule/timeline.js";
import * as fixture from "@js/schedule/test/fixtures.js";

import Day from "@components/schedule/Day.svelte";

afterEach(cleanup);

function renderDay(yaml) {
  const [day] = Timeline.fromYAML(yaml).days;

  render(Day, { props: { day } });
}

describe("a Day", () => {
  test("is headed by its date and weekday", () => {
    renderDay([fixture.afternoon]);

    const heading = screen.getByRole("heading", { level: 3 });

    expect(heading.textContent).toBe("4/21 Tue");
  });

  test("draws each entry, in order", () => {
    renderDay([fixture.darkHour, fixture.afternoon]);

    const { SCHOOL, TARTARUS } = SCHEDULE_KIND;
    const checkboxes = [
      `${SCHOOL} Stay awake in class`,
      `${TARTARUS} Reach floor 22`,
      `${TARTARUS} Reach level 12`,
    ].map((name) => screen.getByRole("checkbox", { name }));

    expect(screen.getAllByRole("checkbox")).toEqual(checkboxes);
  });
});

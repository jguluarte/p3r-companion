import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { SCHEDULE_TYPE } from "@constants";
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

    expect(screen.getAllByText("4/21")).toHaveLength(1);
    expect(screen.getAllByText("Tue")).toHaveLength(1);
  });

  test("draws each entry, in order", () => {
    renderDay([fixture.darkHour, fixture.afternoon]);

    const { SCHOOL, TARTARUS } = SCHEDULE_TYPE;
    const checkboxes = [
      `${SCHOOL} Stay awake in class`,
      `${TARTARUS} Reach floor 22`,
      `${TARTARUS} Reach level 12`,
    ].map((name) => screen.getByRole("checkbox", { name }));

    expect(screen.getAllByRole("checkbox")).toEqual(checkboxes);
  });
});

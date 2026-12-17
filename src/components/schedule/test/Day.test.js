import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { Timeline } from "@js/schedule/timeline.js";
import * as raw from "@js/schedule/test/april.js";

import Day from "@components/schedule/Day.svelte";

afterEach(cleanup);

function renderDay(yaml) {
  const [day] = Timeline.fromYAML(yaml).days;

  render(Day, { props: { day } });
}

function renderSecondDay(yaml) {
  const [previous, day] = Timeline.fromYAML(yaml).days;

  render(Day, { props: { day, previous } });
}

describe("a Day", () => {
  test("is headed by its date and weekday", () => {
    renderDay([raw.afternoon]);

    const heading = screen.getByRole("heading", { level: 3 });

    expect(heading.textContent).toBe("4/21 Tue");
  });

  test("draws each entry as its kind, in order", () => {
    renderDay([raw.darkHour, raw.fusion, raw.afterSchool, raw.afternoon]);

    const checkboxes = [
      "school Stay awake in class",
      "Chariot Kazushi",
      "tartarus Reach floor 22",
      "tartarus Reach level 12",
      "fuse Fuse these Personas",
      "Jack Frost Lv 8",
    ].map((name) => screen.getByRole("checkbox", { name }));

    expect(screen.getAllByRole("checkbox")).toEqual(checkboxes);
  });
});

describe("a Day's free days", () => {
  test("are listed when there are up to three", () => {
    renderSecondDay([raw.evening, raw.afternoon]);

    expect(screen.getByText("Free before: 4/19, 4/20")).toBeTruthy();
  });

  test("are given as a range when there are more", () => {
    const april8 = { ...raw.evening, date: new Date("2009-04-08") };

    renderSecondDay([april8, raw.evening]);

    expect(screen.getByText("Free before: 4/9–4/17")).toBeTruthy();
  });

  test("aren't mentioned after the day before", () => {
    const april20 = { ...raw.evening, date: new Date("2009-04-20") };

    renderSecondDay([april20, raw.afternoon]);

    const freeBefore = screen.queryByText("Free before", { exact: false });

    expect(freeBefore).toBeNull();
  });

  test("aren't mentioned with no day before it", () => {
    renderDay([raw.afternoon]);

    const freeBefore = screen.queryByText("Free before", { exact: false });

    expect(freeBefore).toBeNull();
  });
});

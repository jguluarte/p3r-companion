import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { Game } from "@js/game.svelte.js";
import { Timeline } from "@js/schedule/timeline.js";
import * as raw from "@js/schedule/test/april.js";

import Day from "@components/schedule/Day.svelte";
import { gameContext } from "@components/test/game-context.js";

afterEach(cleanup);

function renderDay(yaml) {
  const timeline = Timeline.fromYAML(yaml);
  const [day] = timeline.days;
  const context = gameContext(new Game(timeline));

  render(Day, { props: { day }, context });
}

function renderSecondDay(yaml) {
  const timeline = Timeline.fromYAML(yaml);
  const [previous, day] = timeline.days;
  const context = gameContext(new Game(timeline));

  render(Day, { props: { day, previous }, context });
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

describe("the day he's in", () => {
  test("is marked as the current date", () => {
    renderDay([raw.evening, raw.afternoon]);

    const heading = screen.getByRole("heading", { name: "4/18 Sat" });

    expect(heading.closest("day").getAttribute("aria-current")).toBe("date");
  });

  test("leaves the other days unmarked", () => {
    renderSecondDay([raw.evening, raw.afternoon]);

    const heading = screen.getByRole("heading", { name: "4/21 Tue" });

    expect(heading.closest("day").hasAttribute("aria-current")).toBe(false);
  });
});

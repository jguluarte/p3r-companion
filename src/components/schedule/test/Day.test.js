import { tick } from "svelte";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { Game } from "@js/game.svelte.js";
import { Timeline } from "@js/schedule/timeline.js";
import * as raw from "@js/schedule/test/april.js";

import Day from "@components/schedule/Day.svelte";
import { gameContext } from "@components/test/game-context.js";

afterEach(cleanup);

function renderFirstDay(game) {
  const [day] = game.timeline.days;

  render(Day, { props: { day }, context: gameContext(game) });
}

function renderDay(yaml) {
  renderFirstDay(Game.newGame(Timeline.fromYAML(yaml)));
}

function renderSecondDay(yaml) {
  const timeline = Timeline.fromYAML(yaml);
  const [previous, day] = timeline.days;
  const context = gameContext(Game.newGame(timeline));

  render(Day, { props: { day, previous }, context });
}

describe("a Day", () => {
  test("is headed by its date and weekday", () => {
    renderDay([raw.afternoon]);

    const heading = screen.getByRole("heading", { level: 3 });

    expect(heading.textContent).toBe("4/21 Tue");
  });

  test("draws each entry as its kind, in order", () => {
    renderDay([raw.darkHour, raw.afterSchool, raw.afternoon]);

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

const april21 = Timeline.fromYAML([raw.afternoon, raw.darkHour]);
const [stayAwake, reachFloor, reachLevel] = april21.schedules;

const showDone = (name) => screen.getByRole("button", { name });

async function endHold() {
  vi.runAllTimers();
  await tick();
}

describe("a Day's entries behind him", () => {
  test("fold away", () => {
    const game = Game.newGame(april21);

    [stayAwake, reachFloor].forEach(game.checkOff);
    renderFirstDay(game);

    const name = "tartarus Reach floor 22";

    expect(screen.queryByRole("checkbox", { name })).toBeNull();
  });

  test("fold their time of day when it has nothing else", () => {
    const game = Game.newGame(april21);

    game.checkOff(stayAwake);
    renderFirstDay(game);

    const name = "Afternoon";

    expect(screen.queryByRole("heading", { name })).toBeNull();
  });
});

describe("an entry checked off ahead of him", () => {
  test("stays in its place", () => {
    const game = Game.newGame(april21);

    game.checkOff(reachFloor);
    renderFirstDay(game);

    const name = "tartarus Reach floor 22";

    expect(screen.getByRole("checkbox", { name }).checked).toBe(true);
  });
});

describe("a Day's Show done button", () => {
  test("names the times of day folded, then counts the other lines", () => {
    const game = Game.newGame(april21);

    [stayAwake, reachFloor].forEach(game.checkOff);
    renderFirstDay(game);

    expect(showDone("Show done: Afternoon, 1 line")).toBeTruthy();
  });

  test("counts more than one line as lines", () => {
    const game = Game.newGame(april21);

    [stayAwake, reachFloor, reachLevel].forEach(game.checkOff);
    renderFirstDay(game);

    expect(showDone("Show done: Afternoon, 2 lines")).toBeTruthy();
  });

  test("shows what was folded", async () => {
    const game = Game.newGame(april21);

    game.checkOff(stayAwake);
    renderFirstDay(game);
    await fireEvent.click(showDone("Show done: Afternoon"));

    const name = "school Stay awake in class";

    expect(screen.getByRole("checkbox", { name }).checked).toBe(true);
  });

  test("hides it again", async () => {
    const game = Game.newGame(april21);

    game.checkOff(stayAwake);
    renderFirstDay(game);
    await fireEvent.click(showDone("Show done: Afternoon"));
    await fireEvent.click(showDone("Hide done"));

    const name = "school Stay awake in class";

    expect(screen.queryByRole("checkbox", { name })).toBeNull();
  });

  test("isn't there with nothing folded", () => {
    renderFirstDay(Game.newGame(april21));

    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("an entry checked off", () => {
  const name = "school Stay awake in class";

  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  test("stays in its place right after", async () => {
    renderFirstDay(Game.newGame(april21));

    await fireEvent.click(screen.getByRole("checkbox", { name }));

    expect(screen.getByRole("checkbox", { name }).checked).toBe(true);
  });

  test("folds away once the hold is up", async () => {
    renderFirstDay(Game.newGame(april21));

    await fireEvent.click(screen.getByRole("checkbox", { name }));
    await endHold();

    expect(screen.queryByRole("checkbox", { name })).toBeNull();
  });

  test("stays when he unchecks it before the hold is up", async () => {
    renderFirstDay(Game.newGame(april21));

    const checkbox = screen.getByRole("checkbox", { name });

    await fireEvent.click(checkbox);
    await fireEvent.click(checkbox);
    await endHold();

    expect(screen.getByRole("checkbox", { name }).checked).toBe(false);
  });
});

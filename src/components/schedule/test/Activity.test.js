import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { scheduleFromYAML } from "@js/schedule/schedule.js";
import * as raw from "@js/schedule/test/april.js";

import Activity from "@components/schedule/Activity.svelte";

afterEach(cleanup);

function renderActivity(yaml) {
  render(Activity, { props: { schedule: scheduleFromYAML(yaml) } });
}

describe("an Activity's entry", () => {
  test("shows its kind, the stat it raises and its words", () => {
    renderActivity(raw.stayAwake);

    const name = "school Academics Stay awake in class";

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("with no kind shows only its words", () => {
    renderActivity(raw.skipWeapons);

    const name = "Skip weapons, save money for the arcade";

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("for a stat names the stat once, and the rank it reaches", () => {
    renderActivity(raw.wildDuckBurger);

    const name = "Courage Wild Duck Burger → Courage 2";

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("for a forced event starts with Story", () => {
    renderActivity(raw.storyBattle);

    const name = "Story tartarus Story battle";

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });
});

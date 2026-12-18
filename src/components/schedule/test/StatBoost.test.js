import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { StatBoost } from "@js/schedule/schedule.js";
import * as fixture from "@js/schedule/test/fixtures.js";

import StatBoostEntry from "@components/schedule/StatBoost.svelte";

afterEach(cleanup);

function renderBoost(yaml) {
  render(StatBoostEntry, { props: { schedule: StatBoost.fromYAML(yaml) } });
}

describe("a stat boost's entry", () => {
  test("shows where it's done before the stat it raises", () => {
    renderBoost(fixture.youreTheAnswer);

    const { location, stat, text } = fixture.youreTheAnswer;
    const name = `${location.join(" ")} ${stat} ${text}`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("shows the rank it raises the stat to after its words", () => {
    renderBoost(fixture.wildDuckBurger);

    const { location, stat, text, rank } = fixture.wildDuckBurger;
    const name = `${location.join(" ")} ${stat} ${text} → ${stat} ${rank}`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });
});

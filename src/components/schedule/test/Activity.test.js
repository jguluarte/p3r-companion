import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { Activity } from "@js/schedule/schedule.js";
import * as fixture from "@js/schedule/test/fixtures.js";

import ActivityEntry from "@components/schedule/Activity.svelte";

afterEach(cleanup);

function renderActivity(yaml) {
  render(ActivityEntry, { props: { activity: Activity.fromYAML(yaml) } });
}

describe("an Activity's entry", () => {
  test("shows its type, the stat it raises and its words", () => {
    renderActivity(fixture.stayAwake);

    const { type, stat, text } = fixture.stayAwake;
    const name = `${type} ${stat} ${text}`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("with no type shows where it's done, then its words", () => {
    renderActivity(fixture.buyTakoyaki);

    const { location, text } = fixture.buyTakoyaki;
    const name = `${location.join(" ")} ${text}`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("for a warning shows ⚠️ in place of the type", () => {
    renderActivity(fixture.buyWeapons);

    const name = `⚠️ ${fixture.buyWeapons.text}`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("for a stat shows the stat in place of the type, with its rank", () => {
    renderActivity(fixture.wildDuckBurger);

    const { location, stat, text, rank } = fixture.wildDuckBurger;
    const name = `${location.join(" ")} ${stat} ${text} → ${stat} ${rank}`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("shows where it's done before the stat it raises", () => {
    renderActivity(fixture.youreTheAnswer);

    const { location, stat, text } = fixture.youreTheAnswer;
    const name = `${location.join(" ")} ${stat} ${text}`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("shows each place of where it's done, widest first", () => {
    renderActivity(fixture.buyMadBull);

    const { location, text } = fixture.buyMadBull;
    const name = `${location.join(" ")} ${text}`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("for a forced event starts with Story", () => {
    renderActivity(fixture.storyBattle);

    const { type, text } = fixture.storyBattle;
    const name = `Story ${type} ${text}`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });
});

describe("an Activity's tags", () => {
  test("carry its type for the stylesheet to colour", () => {
    renderActivity(fixture.stayAwake);

    const { type } = fixture.stayAwake;

    expect(screen.getByText(type).dataset.name).toBe(type);
  });

  test("carry each place for the stylesheet to colour", () => {
    renderActivity(fixture.buyMadBull);

    const [dorm] = fixture.buyMadBull.location;

    expect(screen.getByText(dorm).dataset.name).toBe(dorm);
  });

  test("carry the stat it raises for the stylesheet to colour", () => {
    renderActivity(fixture.stayAwake);

    const { stat } = fixture.stayAwake;

    expect(screen.getByText(stat).dataset.name).toBe(stat);
  });
});

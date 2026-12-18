import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { Activity } from "@js/schedule/schedule.js";
import { SCHEDULE_TYPE, SOCIAL_STAT } from "@constants";
import * as fixture from "@js/schedule/test/fixtures.js";

import ActivityEntry from "@components/schedule/Activity.svelte";

afterEach(cleanup);

function renderActivity(yaml) {
  render(ActivityEntry, { props: { activity: Activity.fromYAML(yaml) } });
}

describe("an Activity's entry", () => {
  test("shows its type, the stat it raises and its words", () => {
    renderActivity(fixture.stayAwake);

    const type = SCHEDULE_TYPE.SCHOOL;
    const stat = SOCIAL_STAT.ACADEMICS;
    const name = `${type} ${stat} Stay awake in class`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("with no type shows only its words", () => {
    renderActivity(fixture.buyTakoyaki);

    const name = "Buy Weird Takoyaki at Octopia, Strip Mall";

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("for a warning shows ⚠️ in place of the type", () => {
    renderActivity(fixture.buyWeapons);

    const name = "⚠️ Buy weapons after the arcade";

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("for a stat shows the stat in place of the type, with its rank", () => {
    renderActivity(fixture.wildDuckBurger);

    const stat = SOCIAL_STAT.COURAGE;
    const name = `${stat} Wild Duck Burger → ${stat} 2`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("shows where it's done before the stat it raises", () => {
    renderActivity(fixture.youreTheAnswer);

    const name = `Arcade ${SOCIAL_STAT.ACADEMICS} You're the Answer`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("shows each place of where it's done, widest first", () => {
    renderActivity(fixture.buyMadBull);

    const name = "Dorm 2F vending machine Buy Mad Bull";

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });

  test("for a forced event starts with Story", () => {
    renderActivity(fixture.storyBattle);

    const name = `Story ${SCHEDULE_TYPE.TARTARUS} Story battle`;

    expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
  });
});

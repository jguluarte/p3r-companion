import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render } from "@testing-library/svelte";

import * as fixture from "@js/schedule/test/fixtures.js";
import {
  Warning,
  Activity,
  Schedule,
  StatBoost,
  PersonaGoal,
  SocialLinkEvent,
} from "@js/schedule/schedule.js";

import ScheduleEntry, {
  UndrawableSchedule,
} from "@components/schedule/Schedule.svelte";

afterEach(cleanup);

function drawnAs(schedule) {
  const { container } = render(ScheduleEntry, { props: { schedule } });

  return container.firstElementChild.localName;
}

describe("a Schedule's entry", () => {
  test("draws a Warning as <warning>", () => {
    const buyWeapons = Warning.fromYAML(fixture.buyWeapons);

    expect(drawnAs(buyWeapons)).toBe("warning");
  });

  test("draws an Activity as <activity>", () => {
    const reachFloor = Activity.fromYAML(fixture.reachFloor);

    expect(drawnAs(reachFloor)).toBe("activity");
  });

  test("draws a StatBoost as <stat-boost>", () => {
    const karaokeSolo = StatBoost.fromYAML(fixture.karaokeSolo);

    expect(drawnAs(karaokeSolo)).toBe("stat-boost");
  });

  test("draws a PersonaGoal as <persona-goal>", () => {
    const { haveThesePersonas, game } = fixture;
    const goal = PersonaGoal.fromYAML(haveThesePersonas, game);

    expect(drawnAs(goal)).toBe("persona-goal");
  });

  test("draws a SocialLinkEvent as <social-link-event>", () => {
    const kazushi = SocialLinkEvent.fromYAML(fixture.kazushi);

    expect(drawnAs(kazushi)).toBe("social-link-event");
  });

  test("throws drawing a bare Schedule", () => {
    const reachFloor = new Schedule(fixture.reachFloor);

    expect(() => drawnAs(reachFloor)).toThrow(UndrawableSchedule);
  });
});

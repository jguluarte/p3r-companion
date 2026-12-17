import { afterEach, describe, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { Game } from "@js/game.svelte.js";
import { Timeline } from "@js/schedule/timeline.js";
import * as raw from "@js/schedule/test/april.js";

import Header from "@components/Header.svelte";

const page = vi.hoisted(() => ({ route: { id: null } }));

vi.mock("$app/state", () => ({ page }));

afterEach(cleanup);

const timeline = Timeline.fromYAML([raw.evening, raw.afternoon]);

function renderHeader(route, game = Game.newGame(timeline)) {
  page.route.id = route;

  render(Header, { props: { game, showActiveSchedule() {} } });
}

describe("the tabs in the header", () => {
  test("an enabled tab links to its route", () => {
    renderHeader("/");

    const schedule = screen.getByRole("link", { name: "Schedule" });
    const personas = screen.getByRole("link", { name: "Personas" });

    expect(schedule.getAttribute("href")).toBe("#/");
    expect(personas.getAttribute("href")).toBe("#/personas");
  });

  test("the current tab is marked", () => {
    renderHeader("/personas");

    const personas = screen.getByRole("link", { name: "Personas" });

    expect(personas.getAttribute("aria-current")).toBe("page");
  });

  test("the other enabled tab is not marked", () => {
    renderHeader("/personas");

    const schedule = screen.getByRole("link", { name: "Schedule" });

    expect(schedule.hasAttribute("aria-current")).toBe(false);
  });

  test("a disabled tab is marked disabled and has no href", () => {
    renderHeader("/");

    const social = screen.getByRole("link", { name: "Social" });
    const fuse = screen.getByRole("link", { name: "Fuse" });

    expect(social.getAttribute("aria-disabled")).toBe("true");
    expect(social.hasAttribute("href")).toBe(false);
    expect(fuse.getAttribute("aria-disabled")).toBe("true");
    expect(fuse.hasAttribute("href")).toBe(false);
  });
});

describe("the header's progress bar", () => {
  test("fills with the share of entries checked off", () => {
    const game = Game.newGame(timeline);
    const [karaoke] = timeline.schedules;

    game.checkOff(karaoke);
    renderHeader("/", game);

    const bar = screen.getByRole("progressbar", { name: "Checked off" });

    expect(bar.value).toBe(0.5);
  });
});

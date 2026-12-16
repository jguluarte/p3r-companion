import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import Header from "@components/Header.svelte";

afterEach(cleanup);

function renderHeader(current) {
  render(Header, {
    props: { current, date: "4/18", timeOfDay: "Evening", goToNow() {} },
  });
}

describe("the tabs in the header", () => {
  test("an enabled tab links to its view", () => {
    renderHeader("schedule");

    const schedule = screen.getByRole("link", { name: "Schedule" });
    const personas = screen.getByRole("link", { name: "Personas" });

    expect(schedule.getAttribute("href")).toBe("#schedule");
    expect(personas.getAttribute("href")).toBe("#personas");
  });

  test("the current tab is marked", () => {
    renderHeader("personas");

    const personas = screen.getByRole("link", { name: "Personas" });

    expect(personas.getAttribute("aria-current")).toBe("page");
  });

  test("the other enabled tab is not marked", () => {
    renderHeader("personas");

    const schedule = screen.getByRole("link", { name: "Schedule" });

    expect(schedule.hasAttribute("aria-current")).toBe(false);
  });

  test("a disabled tab is not a link", () => {
    renderHeader("schedule");

    const social = screen.getByRole("link", { name: "Social" });
    const fuse = screen.getByRole("link", { name: "Fuse" });

    expect(social.getAttribute("aria-disabled")).toBe("true");
    expect(social.hasAttribute("href")).toBe(false);
    expect(fuse.getAttribute("aria-disabled")).toBe("true");
    expect(fuse.hasAttribute("href")).toBe(false);
  });
});

import { afterEach, describe, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";

import Header from "@components/Header.svelte";

const page = vi.hoisted(() => ({
    route: { id: null },
    data: { dlcPacks: new Map() },
}));

vi.mock("$app/state", () => ({ page }));

afterEach(cleanup);

function renderHeader(route) {
    page.route.id = route;

    render(Header, { props: { game: new Game(), showActiveSchedule() {} } });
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

    test("the Schedule tab is marked on the root route", () => {
        renderHeader("/");

        const schedule = screen.getByRole("link", { name: "Schedule" });

        expect(schedule.getAttribute("aria-current")).toBe("page");
    });

    test("the tab a page sits under is marked", () => {
        renderHeader("/personas/[name]");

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

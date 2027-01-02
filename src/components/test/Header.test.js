import { afterEach, describe, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";
import { april21 } from "@js/schedule/test/fixtures.js";

import Header from "@components/Header.svelte";

const page = vi.hoisted(() => ({ route: { id: null } }));

vi.mock("$app/state", () => ({ page }));

afterEach(cleanup);

function renderHeader(route, props) {
    const game = new Game({ schedule: april21.activities });

    page.route.id = route;

    return render(Header, {
        props: { game, showActiveSchedule() {}, ...props },
    });
}

describe("the tabs in the header", () => {
    test("each tab links to its route", () => {
        renderHeader("/");

        const schedule = screen.getByRole("link", { name: "Schedule" });
        const personas = screen.getByRole("link", { name: "Personas" });
        const party = screen.getByRole("link", { name: "Party" });
        const social = screen.getByRole("link", { name: "Social" });
        const skills = screen.getByRole("link", { name: "Skills" });

        expect(schedule.getAttribute("href")).toBe("#/");
        expect(personas.getAttribute("href")).toBe("#/personas");
        expect(party.getAttribute("href")).toBe("#/party");
        expect(social.getAttribute("href")).toBe("#/social");
        expect(skills.getAttribute("href")).toBe("#/skills");
    });

    test("the tabs are in order of priority", () => {
        renderHeader("/");

        const tabs = ["Schedule", "Personas", "Party", "Social", "Skills"];
        const links = screen.getAllByRole("link");
        const names = links.map(({ textContent }) => textContent.trim());

        expect(names).toEqual(tabs);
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

    test("another tab is not marked", () => {
        renderHeader("/personas");

        const schedule = screen.getByRole("link", { name: "Schedule" });

        expect(schedule.hasAttribute("aria-current")).toBe(false);
    });
});

describe("the header behind a prompt", () => {
    const behindPrompt = { isBehindPrompt: true };

    test("is out of reach", () => {
        const { container } = renderHeader("/", behindPrompt);

        const header = container.querySelector("app-header");

        expect(header.hasAttribute("inert")).toBe(true);
    });

    test("is in reach again once the prompt is gone", async () => {
        const { container, rerender } = renderHeader("/", behindPrompt);

        await rerender({ isBehindPrompt: false });

        const header = container.querySelector("app-header");

        expect(header.hasAttribute("inert")).toBe(false);
    });
});

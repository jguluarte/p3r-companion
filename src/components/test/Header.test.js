import { afterEach, describe, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";
import { jackFrost } from "@js/persona/test/fixtures.js";
import { april21 } from "@js/schedule/test/fixtures.js";

import Header from "@components/Header.svelte";
import { nameInHeader } from "@components/name-in-header.svelte.js";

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
        const social = screen.getByRole("link", { name: "Social" });
        const personas = screen.getByRole("link", { name: "Personas" });
        const skills = screen.getByRole("link", { name: "Skills" });

        expect(schedule.getAttribute("href")).toBe("#/");
        expect(social.getAttribute("href")).toBe("#/social");
        expect(personas.getAttribute("href")).toBe("#/personas");
        expect(skills.getAttribute("href")).toBe("#/skills");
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

describe("the name of a page scrolled out of view", () => {
    const pageName = jackFrost.name;

    afterEach(() => {
        cleanup();

        nameInHeader.current = undefined;
    });

    test("is repeated in the header", () => {
        nameInHeader.current = pageName;

        renderHeader("/personas/[name]");

        expect(screen.getByText(pageName)).toBeTruthy();
    });

    test("is not a second heading for a screen reader", () => {
        nameInHeader.current = pageName;

        renderHeader("/personas/[name]");

        const name = screen.getByText(pageName);

        expect(name.getAttribute("aria-hidden")).toBe("true");
    });

    test("has no place in the header while the page shows its own", () => {
        const { container } = renderHeader("/personas/[name]");

        expect(container.querySelector("page-name")).toBeNull();
    });
});

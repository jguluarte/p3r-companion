import { afterEach, describe, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";
import { april21 } from "@js/schedule/test/fixtures.js";
import { Device, SaveFile } from "@js/core/storage.svelte.js";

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

describe("your level in the header", () => {
    const device = new Device();

    const renderAtLevel = (level) => {
        const save = { player_level: level };
        const saveFile = new SaveFile({ save, device });
        const game = new Game({ schedule: april21.activities, saveFile });

        renderHeader("/", { game });
    };

    const getLevel = () => screen.getByRole("textbox", { name: "your level" });
    const getButton = (name) => screen.getByRole("button", { name });

    const press = (name) => fireEvent.click(getButton(name));

    afterEach(() => localStorage.clear());

    test("is the level the save holds", () => {
        renderAtLevel(7);

        expect(getLevel().value).toBe("7");
    });

    test("goes up by one, and is saved", async () => {
        renderAtLevel(7);

        await press("Raise your level");

        expect(getLevel().value).toBe("8");
        expect(device.read().player_level).toBe(8);
    });

    test("goes down by one, and is saved", async () => {
        renderAtLevel(7);

        await press("Lower your level");

        expect(getLevel().value).toBe("6");
        expect(device.read().player_level).toBe(6);
    });

    test("can be typed, and is saved", async () => {
        renderAtLevel(7);

        await fireEvent.change(getLevel(), { target: { value: "30" } });

        expect(getLevel().value).toBe("30");
        expect(device.read().player_level).toBe(30);
    });

    test("stops at 1", () => {
        renderAtLevel(1);

        expect(getButton("Lower your level").disabled).toBe(true);
    });

    test("stops at 99", () => {
        renderAtLevel(99);

        expect(getButton("Raise your level").disabled).toBe(true);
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

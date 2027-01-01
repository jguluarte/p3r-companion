import { tick, createRawSnippet } from "svelte";
import { afterEach, describe, expect, test, vi } from "vitest";
import { cleanup, render } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";
import { Conflict, SaveFile } from "@js/core/storage.svelte.js";
import { april21 } from "@js/schedule/test/fixtures.js";

import Layout from "../+layout.svelte";

const page = vi.hoisted(() => ({ route: { id: "/" } }));

vi.mock("$app/state", () => ({ page }));

const lastNight = new Date(2026, 11, 22, 23, 40).toISOString();
const thisMorning = new Date(2026, 11, 23, 8, 5).toISOString();

const deviceSave = { last_modified: lastNight };
const account = { saved: { last_modified: thisMorning } };

const schedule = createRawSnippet(() => ({
    render: () => "<month></month>",
}));

afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
});

function renderLayout(saveFile) {
    const game = new Game({ schedule: april21.activities, saveFile });
    const data = { game, saveFile };

    const { container } = render(Layout, {
        props: { data, children: schedule },
    });

    return container.querySelector("main");
}

describe("the page", () => {
    test("is out of reach behind a save conflict", () => {
        const conflict = new Conflict(deviceSave, account);

        const main = renderLayout(new SaveFile({ conflict }));

        expect(main.hasAttribute("inert")).toBe(true);
    });

    test("is out of reach once a save conflict comes up", async () => {
        const saveFile = new SaveFile();
        const main = renderLayout(saveFile);

        saveFile.conflict = new Conflict(deviceSave, account);
        await tick();

        expect(main.hasAttribute("inert")).toBe(true);
    });

    test("is in reach with no save conflict", () => {
        const main = renderLayout(new SaveFile());

        expect(main.hasAttribute("inert")).toBe(false);
    });

    test("is given the header's height to sit below", () => {
        const offsetHeight = vi.spyOn(
            HTMLElement.prototype,
            "offsetHeight",
            "get",
        );

        offsetHeight.mockReturnValue(64);

        const main = renderLayout(new SaveFile());

        expect(main.style.getPropertyValue("--header-height")).toBe("64px");
    });
});

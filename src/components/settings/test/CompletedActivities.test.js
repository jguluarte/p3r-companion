import { afterEach, describe, expect, test } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";
import { SaveFile } from "@js/core/storage.svelte.js";

import CompletedActivities from "@components/settings/CompletedActivities.svelte";

const completed = { name: "Show completed activities" };

afterEach(cleanup);

describe("the completed activities switch in Settings", () => {
    test("is off in a new game", () => {
        render(CompletedActivities, { props: { game: new Game() } });

        expect(screen.getByRole("switch", completed).checked).toBe(false);
    });

    test("is on where the save shows them", () => {
        const saveFile = new SaveFile({ save: { show_completed: true } });
        const game = new Game({ saveFile });

        render(CompletedActivities, { props: { game } });

        expect(screen.getByRole("switch", completed).checked).toBe(true);
    });
});

describe("switching the completed activities in Settings", () => {
    test("on shows them", async () => {
        const game = new Game();

        render(CompletedActivities, { props: { game } });
        await fireEvent.click(screen.getByRole("switch", completed));

        expect(game.settings.shouldShowCompleted).toBe(true);
    });

    test("off hides them", async () => {
        const saveFile = new SaveFile({ save: { show_completed: true } });
        const game = new Game({ saveFile });

        render(CompletedActivities, { props: { game } });
        await fireEvent.click(screen.getByRole("switch", completed));

        expect(game.settings.shouldShowCompleted).toBe(false);
    });
});

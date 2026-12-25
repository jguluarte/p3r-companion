import { flushSync } from "svelte";
import { afterEach, describe, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";
import { SaveFile } from "@js/core/storage.svelte.js";
import * as fixture from "@js/persona/test/fixtures.js";

import LastSaved from "@components/settings/LastSaved.svelte";

afterEach(cleanup);
afterEach(() => localStorage.clear());
afterEach(() => vi.useRealTimers());

describe("when the game was last saved, in Settings", () => {
    test("shows the time of the game's save", () => {
        const lastNight = new Date(2026, 11, 22, 23, 40).toISOString();
        const saveFile = new SaveFile({ save: { last_modified: lastNight } });
        const game = new Game({ saveFile });

        render(LastSaved, { props: { game } });

        const line = screen.getByRole("time").parentElement;

        expect(line.textContent).toBe("Last saved Dec 22, 2026, 11:40 PM");
    });

    test("is not shown in a game with nothing saved", () => {
        render(LastSaved, { props: { game: new Game() } });

        expect(screen.queryByRole("time")).toBeNull();
    });

    test("follows the game as it saves", () => {
        const now = new Date(2026, 11, 24, 21, 41);

        vi.useFakeTimers({ now, toFake: ["Date"] });

        const game = new Game();

        render(LastSaved, { props: { game } });
        game.compendium.register(fixture.pixie);
        flushSync();

        const line = screen.getByRole("time").parentElement;

        expect(line.textContent).toBe("Last saved Dec 24, 2026, 9:41 PM");
    });
});

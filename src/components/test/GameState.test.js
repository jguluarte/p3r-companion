import { flushSync } from "svelte";
import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";
import { Timeline } from "@js/schedule/timeline.js";
import { april21, april22 } from "@js/schedule/test/fixtures.js";

import GameState from "@components/GameState.svelte";

afterEach(cleanup);
afterEach(() => localStorage.clear());

function renderGameState(game) {
    render(GameState, { props: { game, onclick() {} } });

    return screen.getByRole("button", { name: "Go to your timeline" });
}

describe("the game state button", () => {
    const { activities: schedule } = new Timeline([april21, april22]);

    test("shows the game's date and time of day", () => {
        const button = renderGameState(new Game({ schedule }));

        expect(button.textContent).toBe("4/21 ~ Afternoon");
    });

    test("follows the game as its day moves on", () => {
        const game = new Game({ schedule });
        const button = renderGameState(game);

        april21.activities.forEach((line) => game.activities.complete(line));
        flushSync();

        expect(button.textContent).toBe("4/22 ~ Evening");
    });
});

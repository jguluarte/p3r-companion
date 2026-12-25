import { flushSync } from "svelte";
import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";
import { april21 } from "@js/schedule/test/fixtures.js";

import GameState from "@components/GameState.svelte";

afterEach(cleanup);
afterEach(() => localStorage.clear());

function renderGameState(game) {
    render(GameState, { props: { game, onclick() {} } });

    return screen.getByRole("button", { name: "Go to your timeline" });
}

describe("the game state button", () => {
    const schedule = april21.activities;
    const [firstActivity] = schedule;

    test("shows the game's date and time of day", () => {
        const button = renderGameState(new Game({ schedule }));

        expect(button.textContent).toBe("4/21 ~ Afternoon");
    });

    test("follows the game as its day moves on", () => {
        const game = new Game({ schedule });
        const button = renderGameState(game);

        game.activities.complete(firstActivity);
        flushSync();

        expect(button.textContent).toBe("4/21 ~ Dark Hour");
    });
});

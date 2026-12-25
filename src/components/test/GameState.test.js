import { flushSync } from "svelte";
import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { TIME_OF_DAY } from "@constants";
import { Game } from "@js/core/game.svelte.js";

import GameState from "@components/GameState.svelte";

afterEach(cleanup);

function renderGameState(game) {
    render(GameState, { props: { game, onclick() {} } });

    return screen.getByRole("button", { name: "Go to your timeline" });
}

describe("the game state button", () => {
    test("shows the game's date and time of day", () => {
        const button = renderGameState(new Game());

        expect(button.textContent).toBe("4/18 ~ Evening");
    });

    test("follows the game as its day moves on", () => {
        const game = new Game();
        const button = renderGameState(game);

        game.date = new Date(2009, 3, 19);
        game.timeOfDay = TIME_OF_DAY.afternoon;
        flushSync();

        expect(button.textContent).toBe("4/19 ~ Afternoon");
    });
});

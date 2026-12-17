import { describe, expect, test } from "vitest";

import { Game } from "@js/game.svelte.js";

describe("a new game", () => {
  test("starts on the evening of 4/18", () => {
    const game = new Game();

    expect(game.date).toBe("4/18");
    expect(game.timeOfDay).toBe("Evening");
  });
});

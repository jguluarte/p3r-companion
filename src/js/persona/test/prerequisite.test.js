import { describe, expect, test } from "vitest";

import { Game } from "@js/core/game.svelte.js";
import { prerequisiteFrom } from "@js/persona/prerequisite.js";

describe("a DLC prerequisite", () => {
    const packId = "p5r-1";
    const prerequisite = prerequisiteFrom({ dlc: packId });

    test("is met in a game that owns its pack", () => {
        const game = new Game([], { owned_dlc: [packId] });

        expect(prerequisite.isMet(game)).toBe(true);
    });

    test("isn't met in a game that owns only another pack", () => {
        const game = new Game([], { owned_dlc: ["p4g"] });

        expect(prerequisite.isMet(game)).toBe(false);
    });
});

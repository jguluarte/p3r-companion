import { describe, expect, test } from "vitest";

import { Game } from "@js/core/game.svelte.js";
import { prerequisiteFrom } from "@js/persona/prerequisite.js";
import { dlcPackWithId, UnknownDLCPack } from "@js/dlc/pack.js";

describe("a DLC prerequisite", () => {
    const pack = dlcPackWithId("p5r-1");
    const prerequisite = prerequisiteFrom({ dlc: pack.id });

    test("is met in a game that owns its pack", () => {
        const game = new Game(new Map(), { owned_dlc: [pack.id] });

        expect(prerequisite.isMet(game)).toBe(true);
    });

    test("isn't met in a game that owns only another pack", () => {
        const game = new Game(new Map(), { owned_dlc: ["p4g"] });

        expect(prerequisite.isMet(game)).toBe(false);
    });

    test("throws on a pack dlc_packs.yaml doesn't have", () => {
        const entry = { dlc: "p5r-3" };

        expect(() => prerequisiteFrom(entry)).toThrow(UnknownDLCPack);
    });
});

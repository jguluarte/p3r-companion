import { describe, expect, test } from "vitest";

import { UnknownDLCPack } from "@js/dlc/pack.js";
import { prerequisiteFrom } from "@js/persona/prerequisite.js";

describe("a DLC prerequisite", () => {
    test("throws on a pack dlc_packs.yaml doesn't have", () => {
        const entry = { dlc: "p5r-3" };

        expect(() => prerequisiteFrom(entry)).toThrow(UnknownDLCPack);
    });
});

import { describe, expect, test } from "vitest";

import { dlcPackWithId } from "@js/dlc/pack.js";
import { OwnedDLC } from "@js/core/owned_dlc.js";

const pack = dlcPackWithId("p5r-1");
const otherPack = dlcPackWithId("p4g");

describe("the owned DLC", () => {
    test("have the packs the player owns", () => {
        const ownedDLC = new OwnedDLC([pack.id]);

        expect(ownedDLC.has(pack)).toBe(true);
    });

    test("don't have a pack the player doesn't own", () => {
        const ownedDLC = new OwnedDLC([pack.id]);

        expect(ownedDLC.has(otherPack)).toBe(false);
    });
});

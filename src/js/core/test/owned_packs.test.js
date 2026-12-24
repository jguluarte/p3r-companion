import { describe, expect, test } from "vitest";

import { dlcPackWithId } from "@js/dlc/pack.js";
import { OwnedPacks } from "@js/core/owned_packs.js";

const pack = dlcPackWithId("p5r-1");
const otherPack = dlcPackWithId("p4g");

describe("the owned packs", () => {
    test("have the packs the player owns", () => {
        const ownedPacks = new OwnedPacks([pack.id]);

        expect(ownedPacks.has(pack)).toBe(true);
    });

    test("don't have a pack the player doesn't own", () => {
        const ownedPacks = new OwnedPacks([pack.id]);

        expect(ownedPacks.has(otherPack)).toBe(false);
    });
});

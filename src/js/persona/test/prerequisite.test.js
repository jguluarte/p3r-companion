import { describe, expect, test, vi } from "vitest";

import { OwnedDLC } from "@js/core/owned_dlc.js";
import { prerequisiteFrom } from "@js/persona/prerequisite.js";
import { dlcPackWithId, UnknownDLCPack } from "@js/dlc/pack.js";

describe("a DLC prerequisite", () => {
    const pack = dlcPackWithId("p5r-1");
    const prerequisite = prerequisiteFrom({ dlc: pack.id });

    test("is met where its pack is owned", () => {
        const ownedDLC = new OwnedDLC([pack.id], vi.fn());

        expect(prerequisite.isMet({ ownedDLC })).toBe(true);
    });

    test("isn't met where only another pack is owned", () => {
        const ownedDLC = new OwnedDLC(["p4g"], vi.fn());

        expect(prerequisite.isMet({ ownedDLC })).toBe(false);
    });

    test("throws on a pack dlc_packs.yaml doesn't have", () => {
        const entry = { dlc: "p5r-3" };

        expect(() => prerequisiteFrom(entry)).toThrow(UnknownDLCPack);
    });
});

describe("a bond prerequisite", () => {
    const prerequisite = prerequisiteFrom({ bond: [{ fool: 2 }] });

    test("is met where its bond is at the rank it needs", () => {
        const bondRanks = new Map([["fool", 2]]);

        expect(prerequisite.isMet({ bondRanks })).toBe(true);
    });

    test("is met where its bond is past the rank it needs", () => {
        const bondRanks = new Map([["fool", 3]]);

        expect(prerequisite.isMet({ bondRanks })).toBe(true);
    });

    test("isn't met where its bond is below the rank it needs", () => {
        const bondRanks = new Map([["fool", 1]]);

        expect(prerequisite.isMet({ bondRanks })).toBe(false);
    });

    test("isn't met where its bond isn't formed", () => {
        const bondRanks = new Map([["fool", 0]]);

        expect(prerequisite.isMet({ bondRanks })).toBe(false);
    });

    test("isn't met where one of its two bonds is below its rank", () => {
        const bond = [{ chariot: 3 }, { fool: 2 }];
        const twoBonds = prerequisiteFrom({ bond });

        const bondRanks = new Map([
            ["chariot", 3],
            ["fool", 1],
        ]);

        expect(twoBonds.isMet({ bondRanks })).toBe(false);
    });
});

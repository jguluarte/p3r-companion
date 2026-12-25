import { describe, expect, test, vi } from "vitest";

import { OwnedDLC } from "@js/core/owned_dlc.js";

const packId = "p5r-1";
const otherPackId = "p4g";

describe("the owned DLC", () => {
    test("have the packs the player owns", () => {
        const ownedDLC = new OwnedDLC([packId]);

        expect(ownedDLC.has(packId)).toBe(true);
    });

    test("don't have a pack the player doesn't own", () => {
        const ownedDLC = new OwnedDLC([packId]);

        expect(ownedDLC.has(otherPackId)).toBe(false);
    });

    test("have a pack once it's added", () => {
        const ownedDLC = new OwnedDLC([], vi.fn());

        ownedDLC.add(packId);

        expect(ownedDLC.has(packId)).toBe(true);
    });

    test("let a pack go once it's removed", () => {
        const ownedDLC = new OwnedDLC([packId], vi.fn());

        ownedDLC.remove(packId);

        expect(ownedDLC.has(packId)).toBe(false);
    });

    test("are saved when a pack is added", () => {
        const save = vi.fn();
        const ownedDLC = new OwnedDLC([], save);

        ownedDLC.add(packId);

        expect(save).toHaveBeenCalledTimes(1);
    });

    test("are saved when a pack is removed", () => {
        const save = vi.fn();
        const ownedDLC = new OwnedDLC([packId], save);

        ownedDLC.remove(packId);

        expect(save).toHaveBeenCalledTimes(1);
    });
});

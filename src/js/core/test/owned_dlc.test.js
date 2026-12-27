import { describe, expect, test, vi } from "vitest";

import { dlcPackWithId } from "@js/dlc/pack.js";
import { OwnedDLC } from "@js/core/owned_dlc.svelte.js";

const pack = dlcPackWithId("p5r-1");
const otherPack = dlcPackWithId("p4g");

describe("the owned DLC", () => {
    test("have the packs the player owns", () => {
        const ownedDLC = new OwnedDLC({ owned_dlc: [pack.id] });

        expect(ownedDLC.has(pack)).toBe(true);
    });

    test("don't have a pack the player doesn't own", () => {
        const ownedDLC = new OwnedDLC({ owned_dlc: [pack.id] });

        expect(ownedDLC.has(otherPack)).toBe(false);
    });

    test("have a pack once it's added", () => {
        const ownedDLC = new OwnedDLC({}, vi.fn());

        ownedDLC.add(pack);

        expect(ownedDLC.has(pack)).toBe(true);
    });

    test("let a pack go once it's removed", () => {
        const ownedDLC = new OwnedDLC({ owned_dlc: [pack.id] }, vi.fn());

        ownedDLC.remove(pack);

        expect(ownedDLC.has(pack)).toBe(false);
    });

    test("are saved when a pack is added", () => {
        const save = vi.fn();
        const ownedDLC = new OwnedDLC({}, save);

        ownedDLC.add(pack);

        expect(save).toHaveBeenCalledTimes(1);
    });

    test("are saved when a pack is removed", () => {
        const save = vi.fn();
        const ownedDLC = new OwnedDLC({ owned_dlc: [pack.id] }, save);

        ownedDLC.remove(pack);

        expect(save).toHaveBeenCalledTimes(1);
    });
});

describe("the owned DLC with all owned", () => {
    const saved = { owned_dlc: [pack.id], has_all_dlc: true };

    test("have every pack", () => {
        const ownedDLC = new OwnedDLC(saved);

        expect(ownedDLC.has(pack)).toBe(true);
        expect(ownedDLC.has(otherPack)).toBe(true);
    });

    test("keep each pack's own switch", () => {
        const ownedDLC = new OwnedDLC(saved);

        expect(ownedDLC.ids).toEqual([pack.id]);
    });

    test("have each pack by its own switch once all is off", () => {
        const ownedDLC = new OwnedDLC(saved, vi.fn());

        ownedDLC.hasAll = false;

        expect(ownedDLC.has(pack)).toBe(true);
        expect(ownedDLC.has(otherPack)).toBe(false);
    });
});

describe("switching all owned DLC", () => {
    test("on has every pack", () => {
        const ownedDLC = new OwnedDLC({}, vi.fn());

        ownedDLC.hasAll = true;

        expect(ownedDLC.has(pack)).toBe(true);
        expect(ownedDLC.has(otherPack)).toBe(true);
    });

    test("is saved", () => {
        const save = vi.fn();
        const ownedDLC = new OwnedDLC({}, save);

        ownedDLC.hasAll = true;

        expect(save).toHaveBeenCalledTimes(1);
    });
});

describe("owned DLC saved before all could be owned", () => {
    test("don't have all", () => {
        const ownedDLC = new OwnedDLC({ owned_dlc: [pack.id] });

        expect(ownedDLC.hasAll).toBe(false);
    });
});

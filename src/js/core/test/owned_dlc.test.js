import { describe, expect, test, vi } from "vitest";

import { dlcWithId } from "@js/dlc/dlc.js";
import { OwnedDLC } from "@js/core/owned_dlc.svelte.js";

const dlc = dlcWithId("p5r-1");
const otherDLC = dlcWithId("p4g");

describe("the owned DLC", () => {
    test("have the DLC the player owns", () => {
        const ownedDLC = new OwnedDLC({ owned_dlc: [dlc.id] });

        expect(ownedDLC.has(dlc)).toBe(true);
    });

    test("don't have a DLC the player doesn't own", () => {
        const ownedDLC = new OwnedDLC({ owned_dlc: [dlc.id] });

        expect(ownedDLC.has(otherDLC)).toBe(false);
    });

    test("have a DLC once it's added", () => {
        const ownedDLC = new OwnedDLC({}, vi.fn());

        ownedDLC.add(dlc);

        expect(ownedDLC.has(dlc)).toBe(true);
    });

    test("let a DLC go once it's removed", () => {
        const ownedDLC = new OwnedDLC({ owned_dlc: [dlc.id] }, vi.fn());

        ownedDLC.remove(dlc);

        expect(ownedDLC.has(dlc)).toBe(false);
    });

    test("are saved when a DLC is added", () => {
        const save = vi.fn();
        const ownedDLC = new OwnedDLC({}, save);

        ownedDLC.add(dlc);

        expect(save).toHaveBeenCalledTimes(1);
    });

    test("are saved when a DLC is removed", () => {
        const save = vi.fn();
        const ownedDLC = new OwnedDLC({ owned_dlc: [dlc.id] }, save);

        ownedDLC.remove(dlc);

        expect(save).toHaveBeenCalledTimes(1);
    });
});

describe("the owned DLC with all owned", () => {
    const saved = { owned_dlc: [dlc.id], has_all_dlc: true };

    test("have every DLC", () => {
        const ownedDLC = new OwnedDLC(saved);

        expect(ownedDLC.has(dlc)).toBe(true);
        expect(ownedDLC.has(otherDLC)).toBe(true);
    });

    test("keep each DLC's own switch", () => {
        const ownedDLC = new OwnedDLC(saved);

        expect(ownedDLC.ids).toEqual([dlc.id]);
    });

    test("have each DLC by its own switch once all is off", () => {
        const ownedDLC = new OwnedDLC(saved, vi.fn());

        ownedDLC.hasAll = false;

        expect(ownedDLC.has(dlc)).toBe(true);
        expect(ownedDLC.has(otherDLC)).toBe(false);
    });
});

describe("switching all owned DLC", () => {
    test("on has every DLC", () => {
        const ownedDLC = new OwnedDLC({}, vi.fn());

        ownedDLC.hasAll = true;

        expect(ownedDLC.has(dlc)).toBe(true);
        expect(ownedDLC.has(otherDLC)).toBe(true);
    });

    test("is saved", () => {
        const save = vi.fn();
        const ownedDLC = new OwnedDLC({}, save);

        ownedDLC.hasAll = true;

        expect(save).toHaveBeenCalledTimes(1);
    });
});

describe("all owned DLC merged with another device's", () => {
    const off = { owned_dlc: [], has_all_dlc: false };
    const on = { owned_dlc: [], has_all_dlc: true };

    test("is on once it's switched on there", () => {
        const ownedDLC = new OwnedDLC(off);

        ownedDLC.merge(on, off);

        expect(ownedDLC.hasAll).toBe(true);
    });

    test("stays on when it's switched on here", () => {
        const ownedDLC = new OwnedDLC(on);

        ownedDLC.merge(off, off);

        expect(ownedDLC.hasAll).toBe(true);
    });
});

describe("all owned DLC merged with no last cloud save", () => {
    const off = { owned_dlc: [], has_all_dlc: false };
    const on = { owned_dlc: [], has_all_dlc: true };

    test("stays on when it's on here", () => {
        const ownedDLC = new OwnedDLC(on);

        ownedDLC.merge(off, null);

        expect(ownedDLC.hasAll).toBe(true);
    });

    test("is on when it's on in the cloud", () => {
        const ownedDLC = new OwnedDLC(off);

        ownedDLC.merge(on, null);

        expect(ownedDLC.hasAll).toBe(true);
    });
});

describe("owned DLC saved before all could be owned", () => {
    test("don't have all", () => {
        const ownedDLC = new OwnedDLC({ owned_dlc: [dlc.id] });

        expect(ownedDLC.hasAll).toBe(false);
    });
});

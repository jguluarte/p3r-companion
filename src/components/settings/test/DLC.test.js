import { afterEach, describe, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { dlcPackWithId } from "@js/dlc/pack.js";
import { OwnedDLC } from "@js/core/owned_dlc.svelte.js";

import DLCPacks from "@components/settings/DLCPacks.svelte";

const pack = dlcPackWithId("p5r-1");
const packs = [pack, dlcPackWithId("p4g")];
const allOwned = { name: "All Owned" };

afterEach(cleanup);

describe("the DLC packs in Settings", () => {
    test("have All Owned, then each pack's switch", () => {
        const ownedDLC = new OwnedDLC({}, vi.fn());

        render(DLCPacks, { props: { packs, ownedDLC } });

        const switches = packs.map(({ name }) => {
            return screen.getByRole("switch", { name });
        });
        const allOwnedSwitch = screen.getByRole("switch", allOwned);

        expect(screen.getAllByRole("switch")).toEqual([
            allOwnedSwitch,
            ...switches,
        ]);
    });

    test("switch on a pack the player owns", () => {
        const ownedDLC = new OwnedDLC({ owned_dlc: [pack.id] }, vi.fn());

        render(DLCPacks, { props: { packs, ownedDLC } });

        const packSwitch = screen.getByRole("switch", { name: pack.name });

        expect(packSwitch.checked).toBe(true);
    });

    test("switch off a pack the player doesn't own", () => {
        const ownedDLC = new OwnedDLC({}, vi.fn());

        render(DLCPacks, { props: { packs, ownedDLC } });

        const packSwitch = screen.getByRole("switch", { name: pack.name });

        expect(packSwitch.checked).toBe(false);
    });
});

describe("switching a DLC pack in Settings", () => {
    test("on owns the pack", async () => {
        const ownedDLC = new OwnedDLC({}, vi.fn());

        render(DLCPacks, { props: { packs, ownedDLC } });
        await fireEvent.click(screen.getByRole("switch", { name: pack.name }));

        expect(ownedDLC.has(pack)).toBe(true);
    });

    test("off no longer owns the pack", async () => {
        const ownedDLC = new OwnedDLC({ owned_dlc: [pack.id] }, vi.fn());

        render(DLCPacks, { props: { packs, ownedDLC } });
        await fireEvent.click(screen.getByRole("switch", { name: pack.name }));

        expect(ownedDLC.has(pack)).toBe(false);
    });
});

describe("the DLC packs in Settings with all owned", () => {
    const saved = { owned_dlc: [pack.id], has_all_dlc: true };

    test("have only All Owned, switched on", () => {
        const ownedDLC = new OwnedDLC(saved, vi.fn());

        render(DLCPacks, { props: { packs, ownedDLC } });

        const allOwnedSwitch = screen.getByRole("switch", allOwned);

        expect(screen.getAllByRole("switch")).toEqual([allOwnedSwitch]);
        expect(allOwnedSwitch.checked).toBe(true);
    });
});

describe("switching all DLC packs in Settings", () => {
    test("on leaves out each pack's switch", async () => {
        const ownedDLC = new OwnedDLC({}, vi.fn());

        render(DLCPacks, { props: { packs, ownedDLC } });
        await fireEvent.click(screen.getByRole("switch", allOwned));

        expect(screen.queryByRole("switch", { name: pack.name })).toBeNull();
    });

    test("off shows each pack's switch as it was", async () => {
        const saved = { owned_dlc: [pack.id], has_all_dlc: true };
        const ownedDLC = new OwnedDLC(saved, vi.fn());

        render(DLCPacks, { props: { packs, ownedDLC } });
        await fireEvent.click(screen.getByRole("switch", allOwned));

        const [packSwitch, otherSwitch] = packs.map(({ name }) => {
            return screen.getByRole("switch", { name });
        });

        expect(packSwitch.checked).toBe(true);
        expect(otherSwitch.checked).toBe(false);
    });
});

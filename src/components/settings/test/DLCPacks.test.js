import { afterEach, describe, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { dlcPackWithId } from "@js/dlc/pack.js";
import { OwnedDLC } from "@js/core/owned_dlc.svelte.js";
import { Settings } from "@js/core/storage.svelte.js";

import DLCPacks from "@components/settings/DLCPacks.svelte";

const pack = dlcPackWithId("p5r-1");
const packs = [pack, dlcPackWithId("p4g")];
const allOwned = { name: "All Owned" };
const dlcPersonas = { name: "Show DLC Personas" };

afterEach(cleanup);

describe("the DLC packs in Settings", () => {
    test("have All Owned, each pack's switch, then DLC Personas", () => {
        const ownedDLC = new OwnedDLC({}, vi.fn());
        const settings = new Settings({}, vi.fn());

        render(DLCPacks, { props: { packs, ownedDLC, settings } });

        const switches = packs.map(({ name }) => {
            return screen.getByRole("switch", { name });
        });
        const allOwnedSwitch = screen.getByRole("switch", allOwned);
        const dlcPersonasSwitch = screen.getByRole("switch", dlcPersonas);

        expect(screen.getAllByRole("switch")).toEqual([
            allOwnedSwitch,
            ...switches,
            dlcPersonasSwitch,
        ]);
    });

    test("switch on a pack the player owns", () => {
        const ownedDLC = new OwnedDLC({ owned_dlc: [pack.id] }, vi.fn());
        const settings = new Settings({}, vi.fn());

        render(DLCPacks, { props: { packs, ownedDLC, settings } });

        const packSwitch = screen.getByRole("switch", { name: pack.name });

        expect(packSwitch.checked).toBe(true);
    });

    test("switch off a pack the player doesn't own", () => {
        const ownedDLC = new OwnedDLC({}, vi.fn());
        const settings = new Settings({}, vi.fn());

        render(DLCPacks, { props: { packs, ownedDLC, settings } });

        const packSwitch = screen.getByRole("switch", { name: pack.name });

        expect(packSwitch.checked).toBe(false);
    });
});

describe("switching a DLC pack in Settings", () => {
    test("on owns the pack", async () => {
        const ownedDLC = new OwnedDLC({}, vi.fn());
        const settings = new Settings({}, vi.fn());

        render(DLCPacks, { props: { packs, ownedDLC, settings } });
        await fireEvent.click(screen.getByRole("switch", { name: pack.name }));

        expect(ownedDLC.has(pack)).toBe(true);
    });

    test("off no longer owns the pack", async () => {
        const ownedDLC = new OwnedDLC({ owned_dlc: [pack.id] }, vi.fn());
        const settings = new Settings({}, vi.fn());

        render(DLCPacks, { props: { packs, ownedDLC, settings } });
        await fireEvent.click(screen.getByRole("switch", { name: pack.name }));

        expect(ownedDLC.has(pack)).toBe(false);
    });
});

describe("the DLC packs in Settings with all owned", () => {
    const saved = { owned_dlc: [pack.id], has_all_dlc: true };

    test("have only All Owned, switched on", () => {
        const ownedDLC = new OwnedDLC(saved, vi.fn());
        const settings = new Settings({}, vi.fn());

        render(DLCPacks, { props: { packs, ownedDLC, settings } });

        const allOwnedSwitch = screen.getByRole("switch", allOwned);

        expect(screen.getAllByRole("switch")).toEqual([allOwnedSwitch]);
        expect(allOwnedSwitch.checked).toBe(true);
    });
});

describe("switching all DLC packs in Settings", () => {
    test("on leaves out each pack's switch", async () => {
        const ownedDLC = new OwnedDLC({}, vi.fn());
        const settings = new Settings({}, vi.fn());

        render(DLCPacks, { props: { packs, ownedDLC, settings } });
        await fireEvent.click(screen.getByRole("switch", allOwned));

        expect(screen.queryByRole("switch", { name: pack.name })).toBeNull();
    });

    test("off shows each pack's switch as it was", async () => {
        const saved = { owned_dlc: [pack.id], has_all_dlc: true };
        const ownedDLC = new OwnedDLC(saved, vi.fn());
        const settings = new Settings({}, vi.fn());

        render(DLCPacks, { props: { packs, ownedDLC, settings } });
        await fireEvent.click(screen.getByRole("switch", allOwned));

        const [packSwitch, otherSwitch] = packs.map(({ name }) => {
            return screen.getByRole("switch", { name });
        });

        expect(packSwitch.checked).toBe(true);
        expect(otherSwitch.checked).toBe(false);
    });
});

describe("the DLC Personas switch in Settings", () => {
    test("is offered while a pack is unowned", () => {
        const ownedDLC = new OwnedDLC({ owned_dlc: [pack.id] }, vi.fn());
        const settings = new Settings({}, vi.fn());

        render(DLCPacks, { props: { packs, ownedDLC, settings } });

        expect(screen.getByRole("switch", dlcPersonas).checked).toBe(false);
    });

    test("is left out once every pack is owned", () => {
        const everyPackId = packs.map(({ id }) => id);
        const ownedDLC = new OwnedDLC({ owned_dlc: everyPackId }, vi.fn());
        const settings = new Settings({}, vi.fn());

        render(DLCPacks, { props: { packs, ownedDLC, settings } });

        expect(screen.queryByRole("switch", dlcPersonas)).toBeNull();
    });

    test("switched on shows DLC Personas", async () => {
        const ownedDLC = new OwnedDLC({}, vi.fn());
        const settings = new Settings({}, vi.fn());

        render(DLCPacks, { props: { packs, ownedDLC, settings } });
        await fireEvent.click(screen.getByRole("switch", dlcPersonas));

        expect(settings.spoilers.shouldShowDLCPersonas).toBe(true);
    });
});

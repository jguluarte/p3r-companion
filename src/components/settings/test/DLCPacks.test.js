import { afterEach, describe, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { DLCPack } from "@js/dlc/pack.js";
import { OwnedDLC } from "@js/core/owned_dlc.js";

import DLCPacks from "@components/settings/DLCPacks.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

const pack = new DLCPack({
    id: "p5r-1",
    name: "Persona 5 Royal Persona Set 1",
});

const otherPack = new DLCPack({
    id: "p4g",
    name: "Persona 4 Golden Persona Set",
});

const packs = [pack, otherPack];

page.data.dlcPacks = new Map(packs.map((pack) => [pack.id, pack]));

afterEach(cleanup);

describe("the DLC packs in Settings", () => {
    test("have a switch each, by the pack's name", () => {
        const ownedDLC = new OwnedDLC([], vi.fn());

        render(DLCPacks, { props: { ownedDLC } });

        const switches = packs.map(({ name }) => {
            return screen.getByRole("switch", { name });
        });

        expect(screen.getAllByRole("switch")).toEqual(switches);
    });

    test("switch on a pack the player owns", () => {
        const ownedDLC = new OwnedDLC([pack.id], vi.fn());

        render(DLCPacks, { props: { ownedDLC } });

        const packSwitch = screen.getByRole("switch", { name: pack.name });

        expect(packSwitch.checked).toBe(true);
    });

    test("switch off a pack the player doesn't own", () => {
        const ownedDLC = new OwnedDLC([], vi.fn());

        render(DLCPacks, { props: { ownedDLC } });

        const packSwitch = screen.getByRole("switch", { name: pack.name });

        expect(packSwitch.checked).toBe(false);
    });
});

describe("switching a DLC pack in Settings", () => {
    test("on owns the pack", async () => {
        const ownedDLC = new OwnedDLC([], vi.fn());

        render(DLCPacks, { props: { ownedDLC } });
        await fireEvent.click(screen.getByRole("switch", { name: pack.name }));

        expect(ownedDLC.has(pack.id)).toBe(true);
    });

    test("off no longer owns the pack", async () => {
        const ownedDLC = new OwnedDLC([pack.id], vi.fn());

        render(DLCPacks, { props: { ownedDLC } });
        await fireEvent.click(screen.getByRole("switch", { name: pack.name }));

        expect(ownedDLC.has(pack.id)).toBe(false);
    });
});

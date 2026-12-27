import { afterEach, describe, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { dlcWithId } from "@js/dlc/dlc.js";
import { OwnedDLC } from "@js/core/owned_dlc.svelte.js";

import DLC from "@components/settings/DLC.svelte";

const dlc = dlcWithId("p5r-1");
const allDLC = [dlc, dlcWithId("p4g")];
const allOwned = { name: "All Owned" };

afterEach(cleanup);

describe("the DLC in Settings", () => {
    test("have All Owned, then each DLC's switch", () => {
        const ownedDLC = new OwnedDLC({}, vi.fn());

        render(DLC, { props: { allDLC, ownedDLC } });

        const switches = allDLC.map(({ name }) => {
            return screen.getByRole("switch", { name });
        });
        const allOwnedSwitch = screen.getByRole("switch", allOwned);

        expect(screen.getAllByRole("switch")).toEqual([
            allOwnedSwitch,
            ...switches,
        ]);
    });

    test("switch on a DLC the player owns", () => {
        const ownedDLC = new OwnedDLC({ owned_dlc: [dlc.id] }, vi.fn());

        render(DLC, { props: { allDLC, ownedDLC } });

        const dlcSwitch = screen.getByRole("switch", { name: dlc.name });

        expect(dlcSwitch.checked).toBe(true);
    });

    test("switch off a DLC the player doesn't own", () => {
        const ownedDLC = new OwnedDLC({}, vi.fn());

        render(DLC, { props: { allDLC, ownedDLC } });

        const dlcSwitch = screen.getByRole("switch", { name: dlc.name });

        expect(dlcSwitch.checked).toBe(false);
    });
});

describe("switching a DLC in Settings", () => {
    test("on owns the DLC", async () => {
        const ownedDLC = new OwnedDLC({}, vi.fn());

        render(DLC, { props: { allDLC, ownedDLC } });
        await fireEvent.click(screen.getByRole("switch", { name: dlc.name }));

        expect(ownedDLC.has(dlc)).toBe(true);
    });

    test("off no longer owns the DLC", async () => {
        const ownedDLC = new OwnedDLC({ owned_dlc: [dlc.id] }, vi.fn());

        render(DLC, { props: { allDLC, ownedDLC } });
        await fireEvent.click(screen.getByRole("switch", { name: dlc.name }));

        expect(ownedDLC.has(dlc)).toBe(false);
    });
});

describe("the DLC in Settings with all owned", () => {
    const saved = { owned_dlc: [dlc.id], has_all_dlc: true };

    test("have only All Owned, switched on", () => {
        const ownedDLC = new OwnedDLC(saved, vi.fn());

        render(DLC, { props: { allDLC, ownedDLC } });

        const allOwnedSwitch = screen.getByRole("switch", allOwned);

        expect(screen.getAllByRole("switch")).toEqual([allOwnedSwitch]);
        expect(allOwnedSwitch.checked).toBe(true);
    });
});

describe("switching all DLC in Settings", () => {
    test("on leaves out each DLC's switch", async () => {
        const ownedDLC = new OwnedDLC({}, vi.fn());

        render(DLC, { props: { allDLC, ownedDLC } });
        await fireEvent.click(screen.getByRole("switch", allOwned));

        expect(screen.queryByRole("switch", { name: dlc.name })).toBeNull();
    });

    test("off shows each DLC's switch as it was", async () => {
        const saved = { owned_dlc: [dlc.id], has_all_dlc: true };
        const ownedDLC = new OwnedDLC(saved, vi.fn());

        render(DLC, { props: { allDLC, ownedDLC } });
        await fireEvent.click(screen.getByRole("switch", allOwned));

        const [dlcSwitch, otherSwitch] = allDLC.map(({ name }) => {
            return screen.getByRole("switch", { name });
        });

        expect(dlcSwitch.checked).toBe(true);
        expect(otherSwitch.checked).toBe(false);
    });
});

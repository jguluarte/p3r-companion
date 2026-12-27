import { afterEach, describe, expect, test } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { SaveFile } from "@js/core/storage.svelte.js";

import Spoilers from "@components/settings/Spoilers.svelte";

const all = { name: "Show all" };
const allPersonas = { name: "Show all Personas" };
const allSocial = { name: "Show all Social Bonds" };
const bondRewards = { name: "Show rank 10 Social Bond rewards" };
const dlcPersonas = { name: "Show DLC Personas" };

afterEach(cleanup);

describe("the spoiler switches in Settings", () => {
    test("are off in a new game", () => {
        const { spoilers } = new SaveFile().settings;

        render(Spoilers, { props: { spoilers } });

        expect(screen.getByRole("switch", all).checked).toBe(false);
        expect(screen.getByRole("switch", allPersonas).checked).toBe(false);
        expect(screen.getByRole("switch", allSocial).checked).toBe(false);
        expect(screen.getByRole("switch", bondRewards).checked).toBe(false);
    });

    test("are on where the save shows each", () => {
        const save = {
            show_all_personas: true,
            show_all_social: true,
            show_bond_rewards: true,
        };
        const { spoilers } = new SaveFile({ save }).settings;

        render(Spoilers, { props: { spoilers } });

        expect(screen.getByRole("switch", allPersonas).checked).toBe(true);
        expect(screen.getByRole("switch", allSocial).checked).toBe(true);
        expect(screen.getByRole("switch", bondRewards).checked).toBe(true);
    });
});

describe("the spoiler switches with all shown", () => {
    const save = { show_all: true };

    test("show all as on", () => {
        const { spoilers } = new SaveFile({ save }).settings;

        render(Spoilers, { props: { spoilers } });

        expect(screen.getByRole("switch", all).checked).toBe(true);
    });

    test("show the others as on", () => {
        const { spoilers } = new SaveFile({ save }).settings;

        render(Spoilers, { props: { spoilers } });

        expect(screen.getByRole("switch", allPersonas).checked).toBe(true);
        expect(screen.getByRole("switch", allSocial).checked).toBe(true);
        expect(screen.getByRole("switch", bondRewards).checked).toBe(true);
    });

    test("can't switch the others", () => {
        const { spoilers } = new SaveFile({ save }).settings;

        render(Spoilers, { props: { spoilers } });

        expect(screen.getByRole("switch", allPersonas).disabled).toBe(true);
        expect(screen.getByRole("switch", allSocial).disabled).toBe(true);
        expect(screen.getByRole("switch", bondRewards).disabled).toBe(true);
    });
});

describe("switching spoilers in Settings", () => {
    test("on shows all", async () => {
        const { spoilers } = new SaveFile().settings;

        render(Spoilers, { props: { spoilers } });
        await fireEvent.click(screen.getByRole("switch", all));

        expect(spoilers.shouldShowAll).toBe(true);
    });

    test("on shows all Personas", async () => {
        const { spoilers } = new SaveFile().settings;

        render(Spoilers, { props: { spoilers } });
        await fireEvent.click(screen.getByRole("switch", allPersonas));

        expect(spoilers.shouldShowAllPersonas).toBe(true);
    });

    test("on shows all Social Bonds", async () => {
        const { spoilers } = new SaveFile().settings;

        render(Spoilers, { props: { spoilers } });
        await fireEvent.click(screen.getByRole("switch", allSocial));

        expect(spoilers.shouldShowAllSocial).toBe(true);
    });

    test("on shows rank 10 Social Bond rewards", async () => {
        const { spoilers } = new SaveFile().settings;

        render(Spoilers, { props: { spoilers, hasSocialBond: true } });
        await fireEvent.click(screen.getByRole("switch", bondRewards));

        expect(spoilers.shouldShowBondRewards).toBe(true);
    });

    test("all off returns the others to their own switches", async () => {
        const save = { show_all: true, show_all_social: true };
        const { spoilers } = new SaveFile({ save }).settings;

        render(Spoilers, { props: { spoilers } });
        await fireEvent.click(screen.getByRole("switch", all));

        expect(screen.getByRole("switch", allPersonas).checked).toBe(false);
        expect(screen.getByRole("switch", allSocial).checked).toBe(true);
    });
});

describe("the rank 10 reward switch", () => {
    test("can't be switched while no Social Bond is shown", () => {
        const { spoilers } = new SaveFile().settings;

        render(Spoilers, { props: { spoilers, hasSocialBond: false } });

        expect(screen.getByRole("switch", bondRewards).disabled).toBe(true);
    });

    test("can be switched once a Social Bond is shown", () => {
        const { spoilers } = new SaveFile().settings;

        render(Spoilers, { props: { spoilers, hasSocialBond: true } });

        expect(screen.getByRole("switch", bondRewards).disabled).toBe(false);
    });
});

describe("the DLC Personas switch in Settings", () => {
    test("is offered while a pack is unowned", () => {
        const { spoilers } = new SaveFile().settings;

        render(Spoilers, { props: { spoilers, hasEveryDLC: false } });

        expect(screen.getByRole("switch", dlcPersonas).checked).toBe(false);
    });

    test("is left out once every pack is owned", () => {
        const { spoilers } = new SaveFile().settings;

        render(Spoilers, { props: { spoilers, hasEveryDLC: true } });

        expect(screen.queryByRole("switch", dlcPersonas)).toBeNull();
    });

    test("stays off and switchable while all are shown", () => {
        const save = { show_all: true };
        const { spoilers } = new SaveFile({ save }).settings;

        render(Spoilers, { props: { spoilers, hasEveryDLC: false } });

        const dlcPersonasSwitch = screen.getByRole("switch", dlcPersonas);

        expect(dlcPersonasSwitch.checked).toBe(false);
        expect(dlcPersonasSwitch.disabled).toBe(false);
    });

    test("switched on shows DLC Personas", async () => {
        const { spoilers } = new SaveFile().settings;

        render(Spoilers, { props: { spoilers, hasEveryDLC: false } });
        await fireEvent.click(screen.getByRole("switch", dlcPersonas));

        expect(spoilers.shouldShowDLCPersonas).toBe(true);
    });
});

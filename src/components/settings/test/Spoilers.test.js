import { afterEach, describe, expect, test } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";
import { SaveFile } from "@js/core/storage.svelte.js";

import Spoilers from "@components/settings/Spoilers.svelte";

const all = { name: "Show all" };
const allPersonas = { name: "Show all Personas" };
const allSocial = { name: "Show all Social Bonds" };

afterEach(cleanup);

describe("the spoiler switches in Settings", () => {
    test("are off in a new game", () => {
        render(Spoilers, { props: { game: new Game() } });

        expect(screen.getByRole("switch", all).checked).toBe(false);
        expect(screen.getByRole("switch", allPersonas).checked).toBe(false);
        expect(screen.getByRole("switch", allSocial).checked).toBe(false);
    });

    test("are on where the save shows each", () => {
        const save = { show_all_personas: true, show_all_social: true };
        const game = new Game({ saveFile: new SaveFile({ save }) });

        render(Spoilers, { props: { game } });

        expect(screen.getByRole("switch", allPersonas).checked).toBe(true);
        expect(screen.getByRole("switch", allSocial).checked).toBe(true);
    });
});

describe("the spoiler switches with all shown", () => {
    const save = { show_all: true };

    test("show all as on", () => {
        const game = new Game({ saveFile: new SaveFile({ save }) });

        render(Spoilers, { props: { game } });

        expect(screen.getByRole("switch", all).checked).toBe(true);
    });

    test("show all Personas and Social Bonds as on", () => {
        const game = new Game({ saveFile: new SaveFile({ save }) });

        render(Spoilers, { props: { game } });

        expect(screen.getByRole("switch", allPersonas).checked).toBe(true);
        expect(screen.getByRole("switch", allSocial).checked).toBe(true);
    });

    test("can't switch all Personas or Social Bonds", () => {
        const game = new Game({ saveFile: new SaveFile({ save }) });

        render(Spoilers, { props: { game } });

        expect(screen.getByRole("switch", allPersonas).disabled).toBe(true);
        expect(screen.getByRole("switch", allSocial).disabled).toBe(true);
    });
});

describe("switching spoilers in Settings", () => {
    test("on shows all", async () => {
        const game = new Game();

        render(Spoilers, { props: { game } });
        await fireEvent.click(screen.getByRole("switch", all));

        expect(game.settings.shouldShowAll).toBe(true);
    });

    test("on shows all Personas", async () => {
        const game = new Game();

        render(Spoilers, { props: { game } });
        await fireEvent.click(screen.getByRole("switch", allPersonas));

        expect(game.settings.shouldShowAllPersonas).toBe(true);
    });

    test("on shows all Social Bonds", async () => {
        const game = new Game();

        render(Spoilers, { props: { game } });
        await fireEvent.click(screen.getByRole("switch", allSocial));

        expect(game.settings.shouldShowAllSocial).toBe(true);
    });

    test("all off returns the others to their own switches", async () => {
        const save = { show_all: true, show_all_social: true };
        const game = new Game({ saveFile: new SaveFile({ save }) });

        render(Spoilers, { props: { game } });
        await fireEvent.click(screen.getByRole("switch", all));

        expect(screen.getByRole("switch", allPersonas).checked).toBe(false);
        expect(screen.getByRole("switch", allSocial).checked).toBe(true);
    });
});

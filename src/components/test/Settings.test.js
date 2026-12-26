import { afterEach, describe, expect, test } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";

import Settings from "@components/Settings.svelte";

afterEach(cleanup);

describe("the Settings", () => {
    test("link to the Sources page", async () => {
        render(Settings, { props: { game: new Game() } });
        await fireEvent.click(screen.getByRole("button", { name: "Settings" }));

        const sources = screen.getByRole("link", { name: "Sources" });

        expect(sources.getAttribute("href")).toBe("#/sources");
    });
});

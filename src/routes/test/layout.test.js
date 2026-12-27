import { createRawSnippet } from "svelte";
import { afterEach, describe, expect, test, vi } from "vitest";
import { cleanup, render } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";
import { SaveFile } from "@js/core/storage.svelte.js";
import { april21 } from "@js/schedule/test/fixtures.js";

import Layout from "../+layout.svelte";

const page = vi.hoisted(() => ({ route: { id: "/" } }));

vi.mock("$app/state", () => ({ page }));
vi.mock("$app/navigation", () => ({ afterNavigate() {} }));

afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
});

const pageContent = createRawSnippet(() => ({
    render: () => "<article></article>",
}));

describe("the layout", () => {
    test("gives the page the header's height to sit below", () => {
        const saveFile = new SaveFile();
        const game = new Game({ schedule: april21.activities, saveFile });

        const offsetHeight = vi.spyOn(
            HTMLElement.prototype,
            "offsetHeight",
            "get",
        );

        offsetHeight.mockReturnValue(64);

        const { container } = render(Layout, {
            props: { data: { game, saveFile }, children: pageContent },
        });

        const main = container.querySelector("main");

        expect(main.style.getPropertyValue("--header-height")).toBe("64px");
    });
});

import { afterEach, describe, expect, test, vi } from "vitest";

import preview from "../preview.js";

describe("setting up a story", () => {
    afterEach(() => vi.unstubAllGlobals());

    test("scrolling to the top gives Storybook no cleanup", async () => {
        const scrollTo = vi.fn(async () => ({ interrupted: false }));
        vi.stubGlobal("scrollTo", scrollTo);

        const scrollToTop = preview.beforeEach.at(-1);

        expect(await scrollToTop()).toBeUndefined();
        expect(scrollTo).toHaveBeenCalledWith(0, 0);
    });
});

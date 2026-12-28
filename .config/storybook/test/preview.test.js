import { afterEach, describe, expect, test, vi } from "vitest";

import preview from "../preview.js";

describe("setting up a story", () => {
    afterEach(() => vi.unstubAllGlobals());

    test("scrolling to the top gives Storybook no cleanup to call", () => {
        const scrollTo = vi.fn(() => Promise.resolve());
        vi.stubGlobal("scrollTo", scrollTo);

        const [, scrollToTop] = preview.beforeEach;

        expect(scrollToTop()).toBeUndefined();
        expect(scrollTo).toHaveBeenCalledWith(0, 0);
    });
});

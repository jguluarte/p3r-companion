import { describe, expect, test } from "vitest";

import { screenToShow } from "../viewport.js";

describe("the screen a story shows", () => {
    const offered = ["iPhone", "iPadPortrait", "iPhoneLandscape"];

    test("with no screen chosen, it is the first offered", () => {
        expect(screenToShow(offered, undefined)).toBe("iPhone");
    });

    test("an offered screen that is chosen stays", () => {
        expect(screenToShow(offered, "iPadPortrait")).toBe("iPadPortrait");
    });

    test("a screen it doesn't offer gives way to the first offered", () => {
        expect(screenToShow(offered, "computer")).toBe("iPhone");
    });
});

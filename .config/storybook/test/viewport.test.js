import { describe, expect, test } from "vitest";

import { screenToShow } from "../viewport.js";

describe("the screen a story shows", () => {
    const menu = ["iPhone", "iPadPortrait", "iPhoneLandscape"];

    test("with no screen chosen, it is the menu's first", () => {
        expect(screenToShow(menu, undefined)).toBe("iPhone");
    });

    test("a chosen screen in the menu stays", () => {
        expect(screenToShow(menu, "iPadPortrait")).toBe("iPadPortrait");
    });

    test("a chosen screen not in the menu gives way to the first", () => {
        expect(screenToShow(menu, "computer")).toBe("iPhone");
    });
});

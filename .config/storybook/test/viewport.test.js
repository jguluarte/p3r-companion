import { describe, expect, test } from "vitest";

import { screenToShow } from "../viewport.js";

describe("the screen a story shows", () => {
    const menu = ["iphone14pro", "ipad11p"];

    test("with no screen chosen, it is the menu's first", () => {
        expect(screenToShow(menu, undefined)).toBe("iphone14pro");
    });

    test("a chosen screen in the menu stays", () => {
        expect(screenToShow(menu, "ipad11p")).toBe("ipad11p");
    });

    test("a chosen screen not in the menu gives way to the first", () => {
        expect(screenToShow(menu, "computer")).toBe("iphone14pro");
    });
});

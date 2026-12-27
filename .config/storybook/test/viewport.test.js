import { describe, expect, test } from "vitest";

import { defaultView, screenToShow } from "../viewport.js";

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

describe("the screens a story is given", () => {
    const narrow = { options: { iPhone: {}, iPadPortrait: {} } };

    test("the menu offers no small phone", () => {
        const { viewport } = defaultView().parameters;

        expect(viewport.options).not.toHaveProperty("smallPhone");
    });

    test("a story test can size it to a small phone", () => {
        const { viewport } = defaultView().parameters;

        expect(viewport.viewports).toHaveProperty("smallPhone");
    });

    test("a story's own screens replace the menu's", () => {
        const { viewport } = defaultView({ viewport: narrow }).parameters;

        expect(viewport.options).toBe(narrow.options);
    });

    test("a story's own screens still let a test size it to a small phone", () => {
        const { viewport } = defaultView({ viewport: narrow }).parameters;

        expect(viewport.viewports).toHaveProperty("smallPhone");
    });
});

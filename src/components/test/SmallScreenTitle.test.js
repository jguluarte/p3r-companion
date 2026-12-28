import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";

import { jackFrost } from "@js/persona/test/fixtures.js";

import SmallScreenTitle from "@components/SmallScreenTitle.svelte";

const card = createRawSnippet(() => ({
    render: () => "<compendium-card></compendium-card>",
}));

let container;

const { device } = window.happyDOM.settings;

const asksForLessMotion = (isAsking) =>
    (device.prefersReducedMotion = isAsking ? "reduce" : "no-preference");

beforeEach(() => {
    const props = { name: jackFrost.name, card };

    ({ container } = render(SmallScreenTitle, { props }));
});

beforeEach(() => vi.spyOn(window, "scrollTo").mockImplementation(() => {}));

afterEach(cleanup);
afterEach(() => asksForLessMotion(false));
afterEach(() => vi.restoreAllMocks());

describe("a page's name", () => {
    test("is shown on the page", () => {
        const name = container.querySelector("name");

        expect(name.textContent).toBe(jackFrost.name);
    });

    test("is repeated as the small screen title", () => {
        const smallScreenTitle = container.querySelector("small-screen-title");

        expect(smallScreenTitle.textContent).toBe(jackFrost.name);
    });

    test("is not a second heading for a screen reader", () => {
        const smallScreenTitle = container.querySelector("small-screen-title");

        expect(smallScreenTitle.getAttribute("aria-hidden")).toBe("true");
    });
});

describe("the small screen title", () => {
    test("is led by the page's card, kept off the page's own name", () => {
        const smallScreenTitle = container.querySelector("small-screen-title");
        const cards = container.querySelectorAll("compendium-card");

        expect(cards).toHaveLength(1);
        expect(smallScreenTitle.firstElementChild).toBe(cards[0]);
    });

    test("scrolls the page to its top when pressed", async () => {
        asksForLessMotion(false);

        await fireEvent.click(container.querySelector("small-screen-title"));

        expect(window.scrollTo).toHaveBeenCalledWith({
            top: 0,
            behavior: "smooth",
        });
    });

    test("jumps to the top for a reader who asks for less motion", async () => {
        asksForLessMotion(true);

        await fireEvent.click(container.querySelector("small-screen-title"));

        expect(window.scrollTo).toHaveBeenCalledWith({
            top: 0,
            behavior: "instant",
        });
    });

    test("leaves the page where it is when its name is pressed", async () => {
        asksForLessMotion(false);

        await fireEvent.click(container.querySelector("name"));

        expect(window.scrollTo).not.toHaveBeenCalled();
    });
});

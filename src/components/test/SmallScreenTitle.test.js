import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { cleanup, render } from "@testing-library/svelte";

import { jackFrost } from "@js/persona/test/fixtures.js";

import SmallScreenTitle from "@components/SmallScreenTitle.svelte";

let container;

beforeEach(() => {
    const props = { name: jackFrost.name };

    ({ container } = render(SmallScreenTitle, { props }));
});

afterEach(cleanup);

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

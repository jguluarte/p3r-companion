import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { cleanup, render } from "@testing-library/svelte";

import { jackFrost } from "@js/persona/test/fixtures.js";

import PageName from "@components/PageName.svelte";

let container;

beforeEach(() => {
    const props = { name: jackFrost.name };

    ({ container } = render(PageName, { props }));
});

afterEach(cleanup);

describe("a page's name", () => {
    test("is shown on the page", () => {
        const name = container.querySelector("name");

        expect(name.textContent).toBe(jackFrost.name);
    });

    test("is repeated for the header", () => {
        const nameInHeader = container.querySelector("name-in-header");

        expect(nameInHeader.textContent).toBe(jackFrost.name);
    });

    test("is not a second heading for a screen reader", () => {
        const nameInHeader = container.querySelector("name-in-header");

        expect(nameInHeader.getAttribute("aria-hidden")).toBe("true");
    });
});

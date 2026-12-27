import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render } from "@testing-library/svelte";

import { jackFrost } from "@js/persona/test/fixtures.js";

import PageName from "@components/PageName.svelte";

afterEach(cleanup);

describe("a page's name", () => {
    test("is shown on the page", () => {
        const props = { name: jackFrost.name };

        const { container } = render(PageName, { props });
        const name = container.querySelector("name");

        expect(name.textContent).toBe(jackFrost.name);
    });
});

import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render } from "@testing-library/svelte";

import { jackFrost } from "@js/persona/test/fixtures.js";

import SmallScreenTitle from "@components/SmallScreenTitle.svelte";
import { extraTitleContext } from "@components/test/header-context.js";

afterEach(cleanup);

describe("a page's name", () => {
    test("is shown on the page", () => {
        const props = { name: jackFrost.name };
        const context = extraTitleContext();

        const { container } = render(SmallScreenTitle, { props, context });
        const name = container.querySelector("name");

        expect(name.textContent).toBe(jackFrost.name);
    });
});

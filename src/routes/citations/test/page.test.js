import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/svelte";

import { load } from "../+page.js";
import Citations from "../+page.svelte";

const data = load();

afterEach(cleanup);

const hrefsOf = (links) => links.map((link) => link.getAttribute("href"));

describe("the Citations page", () => {
    test("lists each credit with the links to its sources", () => {
        render(Citations, { props: { data } });

        const [credits] = screen.getAllByRole("list");
        const items = [...credits.children];

        expect(items.length).toBe(data.credits.length);

        data.credits.forEach((credit, index) => {
            const links = within(items[index]).getAllByRole("link");

            expect(items[index].textContent).toContain(credit.data);
            expect(hrefsOf(links)).toEqual(credit.sources);
        });
    });

    test("shows a source by its site's name", () => {
        render(Citations, { props: { data } });

        const [walkthrough] = screen.getAllByRole("link");

        expect(walkthrough.textContent).toBe("powerpyx.com");
    });
});

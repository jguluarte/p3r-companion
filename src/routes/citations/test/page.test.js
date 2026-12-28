import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/svelte";

import { load } from "../+page.js";
import CitationsPage from "../+page.svelte";

const data = load();

afterEach(cleanup);

const listHrefs = (links) => links.map((link) => link.getAttribute("href"));

describe("the Citations page", () => {
    test("lists each citation with the links to its sources", () => {
        render(CitationsPage, { props: { data } });

        const [citations] = screen.getAllByRole("list");
        const items = [...citations.children];

        expect(items.length).toBe(data.citations.length);

        data.citations.forEach((citation, index) => {
            const links = within(items[index]).getAllByRole("link");

            expect(items[index].textContent).toContain(citation.data);
            expect(listHrefs(links)).toEqual(citation.sources);
        });
    });

    test("shows a source by its site's name", () => {
        render(CitationsPage, { props: { data } });

        const [walkthrough] = screen.getAllByRole("link");

        expect(walkthrough.textContent).toBe("powerpyx.com");
    });
});

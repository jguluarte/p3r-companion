import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { load } from "../+page.js";
import Sources from "../+page.svelte";

const data = load();

afterEach(cleanup);

describe("the Sources page", () => {
    test("names what each credit's sources were used for", () => {
        render(Sources, { props: { data } });

        const usages = [...document.querySelectorAll("used-for")];
        const usedFor = data.credits.map((credit) => credit.data);

        expect(usages.map((usage) => usage.textContent)).toEqual(usedFor);
    });

    test("links every source, in the order of the credits", () => {
        render(Sources, { props: { data } });

        const sources = data.credits.map((credit) => credit.sources).flat();
        const links = screen.getAllByRole("link");

        expect(links.map((link) => link.getAttribute("href"))).toEqual(sources);
    });

    test("shows a source by its site's name", () => {
        render(Sources, { props: { data } });

        const [walkthrough] = screen.getAllByRole("link");

        expect(walkthrough.textContent).toBe("powerpyx.com");
    });
});

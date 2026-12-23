import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/svelte";

import * as fixture from "@js/schedule/test/fixtures.js";

import Activity from "@components/schedule/activities/Activity.svelte";

afterEach(cleanup);

describe("an activity's line", () => {
    test("is checked off by its tags and words", () => {
        render(Activity, { props: { activity: fixture.buyTakoyaki } });

        const name = "strip mall octopia Buy Weird Takoyaki";

        expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
    });

    test("tags it for the stylesheet to colour by type", () => {
        render(Activity, { props: { activity: fixture.sellMaterials } });

        expect(screen.getByText("money").dataset.type).toBe("money");
    });

    test("for a stat shows the rank it raises the stat to", () => {
        render(Activity, { props: { activity: fixture.wildDuckBurger } });

        expect(screen.getAllByText("→ courage 2")).toHaveLength(1);
    });

    test("for a Social Link shows the rank it raises its Arcana to", () => {
        render(Activity, { props: { activity: fixture.kazushi } });

        expect(screen.getAllByText("→ chariot 3")).toHaveLength(1);
    });
});

describe("an activity's answers", () => {
    test("show under their own heading, one per line", () => {
        render(Activity, { props: { activity: fixture.kazushi } });

        expect(screen.getAllByText("Answers")).toHaveLength(1);
        expect(screen.getAllByText("2")).toHaveLength(1);
        expect(screen.getAllByText("1")).toHaveLength(1);
    });

    test("have no checkbox of their own", () => {
        render(Activity, { props: { activity: fixture.kazushi } });

        expect(screen.getAllByRole("checkbox")).toHaveLength(1);
    });
});

describe("an activity's Personas", () => {
    test("show each by name", () => {
        render(Activity, { props: { activity: fixture.havePersonas } });

        expect(screen.getAllByText("Pixie")).toHaveLength(1);
        expect(screen.getAllByText("Angel")).toHaveLength(1);
        expect(screen.getAllByText("Jack Frost")).toHaveLength(1);
    });

    test("to fuse show under their own heading", () => {
        render(Activity, { props: { activity: fixture.havePersonas } });

        const fusions = screen.getByText("Fuse:").parentElement;

        expect(within(fusions).getAllByText("Jack Frost")).toHaveLength(1);
        expect(within(fusions).queryByText("Pixie")).toBeNull();
    });

    test("have no checkbox of their own", () => {
        render(Activity, { props: { activity: fixture.havePersonas } });

        expect(screen.getAllByRole("checkbox")).toHaveLength(1);
    });
});

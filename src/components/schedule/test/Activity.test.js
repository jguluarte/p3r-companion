import { afterEach, describe, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/svelte";

import { Game } from "@js/game.svelte.js";
import * as model from "@js/schedule/activity.js";
import * as fixture from "@js/schedule/test/fixtures.js";

import Activity from "@components/schedule/activities/Activity.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

page.data.game = Game.load();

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
    test("show under their own heading, one per line, in order", () => {
        render(Activity, { props: { activity: fixture.kazushi } });

        const sequence = screen.getByText("Answers").parentElement;
        const texts = [...sequence.children].map((e) => e.textContent);

        expect(texts).toEqual(["Answers", "2", "1"]);
    });

    test("have no checkbox of their own", () => {
        render(Activity, { props: { activity: fixture.kazushi } });

        expect(screen.getAllByRole("checkbox")).toHaveLength(1);
    });

    test("can't share a line with the Personas its view draws", () => {
        const havePixie = { ...fixture.havePixie, answers: [2, 1] };
        const activity = new model.Compendium(havePixie);

        const renderLine = () => render(Activity, { props: { activity } });

        expect(renderLine).toThrow('"Personas" has answers and children');
    });
});

describe("a compendium's line", () => {
    test("is checked off by its tag and words", () => {
        render(Activity, { props: { activity: fixture.havePixie } });

        const name = "persona Personas";

        expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
    });

    test("checks off each Persona to have by its name and level", () => {
        render(Activity, { props: { activity: fixture.havePixie } });

        const name = "Pixie Lv 2";

        expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
    });
});

describe("a fusion's line", () => {
    test("is checked off by its tag and words", () => {
        render(Activity, { props: { activity: fixture.fuseOmoikane } });

        const name = "fusion Personas to Fuse";

        expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
    });

    test("checks off each Persona to fuse by its name and level", () => {
        render(Activity, { props: { activity: fixture.fuseOmoikane } });

        const jackFrost = { name: "Jack Frost Lv 8" };
        const omoikane = { name: "Omoikane Lv 7" };

        expect(screen.getAllByRole("checkbox", jackFrost)).toHaveLength(1);
        expect(screen.getAllByRole("checkbox", omoikane)).toHaveLength(1);
    });
});

describe("a Persona on a line", () => {
    test("links to its page", () => {
        render(Activity, { props: { activity: fixture.havePixie } });

        const pixie = screen.getByRole("link", { name: "Pixie" });

        expect(pixie.getAttribute("href")).toBe("#/personas/Pixie");
    });
});

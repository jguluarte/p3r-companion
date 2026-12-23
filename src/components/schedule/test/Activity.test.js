import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";
import { pixie } from "@js/persona/test/fixtures.js";
import * as model from "@js/schedule/activity.js";
import * as fixture from "@js/schedule/test/fixtures.js";

import PersonaList from "@components/personas/PersonaList.svelte";
import Activity from "@components/schedule/activities/Activity.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

beforeEach(() => (page.data.game = Game.load()));

afterEach(cleanup);
afterEach(() => localStorage.clear());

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

    test("whose answers branch shows the rank it raises its Arcana to", () => {
        const activity = fixture.practiceWithTeammate;
        render(Activity, { props: { activity } });

        expect(screen.getAllByText("→ strength 2")).toHaveLength(1);
    });

    test("for a job is checked off by its job, stats, place and words", () => {
        render(Activity, { props: { activity: fixture.washDishes } });

        const name = "cafe charm courage strip mall Part-time job";

        expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
    });
});

describe("an activity's answers", () => {
    test("show under their own heading, one per line, in order", () => {
        render(Activity, { props: { activity: fixture.kazushi } });

        const answers = screen.getByText("Answers").parentElement;
        const texts = [...answers.children].map((e) => e.textContent);

        expect(texts).toEqual(["Answers", "2", "1"]);
    });

    test("in branches show each branch's answers under one heading", () => {
        const activity = fixture.practiceWithTeammate;
        render(Activity, { props: { activity } });

        const answers = screen.getByText("Answers").parentElement;
        const branches = [...answers.querySelectorAll("branch")];
        const textsOf = (b) => [...b.children].map((e) => e.textContent);

        expect(branches.map(textsOf)).toEqual([
            ["1", "Any"],
            ["2", "1", "Any"],
        ]);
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

describe("registering a Persona from its line", () => {
    test("is checked off once the Persona is registered", () => {
        page.data.game.compendium.register(pixie);

        render(Activity, { props: { activity: fixture.havePixie } });

        const registered = screen.getByRole("checkbox", { name: "Pixie Lv 2" });

        expect(registered.checked).toBe(true);
    });

    test("registers the Persona when it's checked off", async () => {
        render(Activity, { props: { activity: fixture.havePixie } });

        const registered = screen.getByRole("checkbox", { name: "Pixie Lv 2" });

        await fireEvent.click(registered);

        expect(page.data.game.compendium.has(pixie)).toBe(true);
    });

    test("unregisters the Persona when it's cleared", async () => {
        page.data.game.compendium.register(pixie);

        render(Activity, { props: { activity: fixture.havePixie } });

        const registered = screen.getByRole("checkbox", { name: "Pixie Lv 2" });

        await fireEvent.click(registered);

        expect(page.data.game.compendium.has(pixie)).toBe(false);
    });

    test("shows the Persona as registered in the Persona list", async () => {
        render(Activity, { props: { activity: fixture.havePixie } });
        render(PersonaList, { props: { personas: [pixie] } });

        const registeredOnLine = screen.getByRole("checkbox", {
            name: "Pixie Lv 2",
        });
        const name = "Pixie registered";
        const registeredInList = screen.getByRole("checkbox", { name });

        await fireEvent.click(registeredOnLine);

        expect(registeredInList.checked).toBe(true);
    });

    test("is checked off on every line that names its Persona", async () => {
        render(Activity, { props: { activity: fixture.havePixie } });
        render(Activity, { props: { activity: fixture.havePixie } });

        const registeredOnLines = screen.getAllByRole("checkbox", {
            name: "Pixie Lv 2",
        });

        expect(registeredOnLines).toHaveLength(2);

        await fireEvent.click(registeredOnLines[0]);

        expect(registeredOnLines[1].checked).toBe(true);
    });
});

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { Game } from "@js/game.svelte.js";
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

describe("a Persona activity", () => {
    test("is one line, checked off by its words", () => {
        render(Activity, { props: { activity: fixture.fuseOmoikane } });

        const name = "Personas";

        expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
    });

    test("has a box for each Persona to have and to fuse", () => {
        render(Activity, { props: { activity: fixture.fuseOmoikane } });

        expect(screen.getAllByRole("checkbox")).toHaveLength(5);
    });

    test("checks off each Persona by its name and level", () => {
        render(Activity, { props: { activity: fixture.fuseOmoikane } });

        const pixie = { name: "Pixie Lv 2" };
        const jackFrost = { name: "Jack Frost Lv 8" };

        expect(screen.getAllByRole("checkbox", pixie)).toHaveLength(1);
        expect(screen.getAllByRole("checkbox", jackFrost)).toHaveLength(1);
    });

    test("links each Persona to its page", () => {
        render(Activity, { props: { activity: fixture.fuseOmoikane } });

        const pixie = screen.getByRole("link", { name: "Pixie" });

        expect(pixie.getAttribute("href")).toBe("#/personas/Pixie");
    });
});

describe("a Persona activity's lists", () => {
    test("count the Personas to have", () => {
        render(Activity, { props: { activity: fixture.fuseOmoikane } });

        const header = "Have these 2 Personas (cards or fusion)";

        expect(screen.getAllByText(header)).toHaveLength(1);
    });

    test("count the Personas to fuse", () => {
        render(Activity, { props: { activity: fixture.fuseOmoikane } });

        expect(screen.getAllByText("Fuse 2 Personas")).toHaveLength(1);
    });

    test("say so when there's one Persona to have", () => {
        render(Activity, { props: { activity: fixture.havePixie } });

        const header = "Have 1 Persona (cards or fusion)";

        expect(screen.getAllByText(header)).toHaveLength(1);
    });

    test("say so when there's one Persona to fuse", () => {
        render(Activity, { props: { activity: fixture.fuseJackFrost } });

        expect(screen.getAllByText("Fuse 1 Persona")).toHaveLength(1);
    });

    test("are drawn only when they name a Persona", () => {
        render(Activity, { props: { activity: fixture.havePixie } });

        expect(screen.getAllByRole("checkbox")).toHaveLength(2);
    });
});

describe("a Persona's box", () => {
    test("is checked off once the Persona is registered", () => {
        page.data.game.persona("Pixie").isRegistered = true;

        render(Activity, { props: { activity: fixture.havePixie } });

        const pixie = screen.getByRole("checkbox", { name: "Pixie Lv 2" });

        expect(pixie.checked).toBe(true);
    });

    test("registers the Persona when it's checked off", async () => {
        render(Activity, { props: { activity: fixture.havePixie } });

        const pixie = screen.getByRole("checkbox", { name: "Pixie Lv 2" });

        await fireEvent.click(pixie);

        expect(page.data.game.persona("Pixie").isRegistered).toBe(true);
    });

    test("shows the Persona as registered in the Persona list", async () => {
        const personas = [page.data.game.persona("Pixie")];

        render(Activity, { props: { activity: fixture.havePixie } });
        render(PersonaList, { props: { personas } });

        const pixie = screen.getByRole("checkbox", { name: "Pixie Lv 2" });
        const name = "Pixie registered";
        const registered = screen.getByRole("checkbox", { name });

        await fireEvent.click(pixie);

        expect(registered.checked).toBe(true);
    });

    test("is checked off on every line that names its Persona", async () => {
        render(Activity, { props: { activity: fixture.havePixie } });
        render(Activity, { props: { activity: fixture.fuseOmoikane } });

        const boxes = screen.getAllByRole("checkbox", { name: "Pixie Lv 2" });

        await fireEvent.click(boxes[0]);

        expect(boxes).toHaveLength(2);
        expect(boxes[1].checked).toBe(true);
    });
});

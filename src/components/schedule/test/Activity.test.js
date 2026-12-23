import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import {
    cleanup,
    fireEvent,
    render,
    screen,
    within,
} from "@testing-library/svelte";

import * as schema from "@js/schedule/schema.js";
import * as model from "@js/schedule/activity.js";
import * as fixture from "@js/schedule/test/fixtures.js";
import { Game, UnknownPersona } from "@js/game.svelte.js";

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
    test("draws a line for the Personas to have, counted", () => {
        render(Activity, { props: { activity: fixture.velvetRoomPrep } });

        const name = "persona Have these 2 Personas (cards or fusion)";

        expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
    });

    test("draws a line for the Personas to fuse, counted", () => {
        render(Activity, { props: { activity: fixture.velvetRoomPrep } });

        const name = "fuse Fuse 2 Personas";

        expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
    });

    test("checks off each Persona by its name and level", () => {
        render(Activity, { props: { activity: fixture.velvetRoomPrep } });

        const pixie = screen.getAllByRole("checkbox", { name: "Pixie Lv 2" });
        const angel = screen.getAllByRole("checkbox", { name: "Angel Lv 4" });

        expect(pixie).toHaveLength(1);
        expect(angel).toHaveLength(1);
    });

    test("links each Persona to its page", () => {
        render(Activity, { props: { activity: fixture.velvetRoomPrep } });

        const pixie = screen.getByRole("link", { name: "Pixie" });

        expect(pixie.getAttribute("href")).toBe("#/personas/Pixie");
    });

    test("puts the Personas to fuse on the fuse line", () => {
        render(Activity, { props: { activity: fixture.velvetRoomPrep } });

        const name = "fuse Fuse 2 Personas";
        const fuseBox = screen.getByRole("checkbox", { name });
        const fuseLine = within(fuseBox.closest("activity"));

        const jackFrost = { name: "Jack Frost Lv 8" };
        const pixie = { name: "Pixie Lv 2" };

        expect(fuseLine.getAllByRole("checkbox", jackFrost)).toHaveLength(1);
        expect(fuseLine.queryByRole("checkbox", pixie)).toBeNull();
    });
});

describe("a Persona's box", () => {
    test("is checked off once the Persona is registered", () => {
        page.data.game.persona("Pixie").isRegistered = true;

        render(Activity, { props: { activity: fixture.velvetRoomPrep } });

        const pixie = screen.getByRole("checkbox", { name: "Pixie Lv 2" });

        expect(pixie.checked).toBe(true);
    });

    test("registers the Persona when it's checked off", async () => {
        render(Activity, { props: { activity: fixture.velvetRoomPrep } });

        const pixie = screen.getByRole("checkbox", { name: "Pixie Lv 2" });

        await fireEvent.click(pixie);

        expect(page.data.game.persona("Pixie").isRegistered).toBe(true);
    });

    test("checks off the Persona's mark in the compendium", async () => {
        const personas = [page.data.game.persona("Pixie")];

        render(Activity, { props: { activity: fixture.velvetRoomPrep } });
        render(PersonaList, { props: { personas } });

        const box = screen.getByRole("checkbox", { name: "Pixie Lv 2" });
        const mark = screen.getByRole("checkbox", { name: "Pixie registered" });

        await fireEvent.click(box);

        expect(mark.checked).toBe(true);
    });

    test("for a Persona on both lines checks off the other", async () => {
        const personas = ["Jack Frost"];
        const velvetRoomPrep = { ...fixture.raw.velvetRoomPrep, personas };
        const entry = schema.ActivityTypes.parse(velvetRoomPrep);
        const activity = model.activityFactory(entry);

        render(Activity, { props: { activity } });

        const name = "Jack Frost Lv 8";
        const [toHave, toFuse] = screen.getAllByRole("checkbox", { name });

        await fireEvent.click(toHave);

        expect(toFuse.checked).toBe(true);
    });

    test("refuses a Persona the game doesn't have", () => {
        const pixy = { ...fixture.raw.velvetRoomPrep, personas: ["Pixy"] };
        const entry = schema.ActivityTypes.parse(pixy);
        const activity = model.activityFactory(entry);

        const draw = () => render(Activity, { props: { activity } });

        expect(draw).toThrow(UnknownPersona);
    });
});

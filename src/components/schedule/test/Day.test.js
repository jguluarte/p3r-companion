import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";
import { Timeline } from "@js/schedule/timeline.js";
import { nekomata, personas, pixie } from "@js/persona/test/fixtures.js";
import * as fixture from "@js/schedule/test/fixtures.js";
import { filterContext } from "./filter-context.js";

import Day from "@components/schedule/Day.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

const schedule = fixture.april21.activities;

let context;

beforeEach(() => (page.data.personas = personas));
beforeEach(() => (page.data.game = new Game({ schedule })));
beforeEach(() => (context = filterContext(page.data.game)));

afterEach(cleanup);

describe("a Day", () => {
    test("is headed by its date and weekday", () => {
        render(Day, { props: { day: fixture.april21 }, context });

        expect(screen.getAllByText("4/21")).toHaveLength(1);
        expect(screen.getAllByText("Tue")).toHaveLength(1);
    });

    test("heads each time of day with its words", () => {
        render(Day, { props: { day: fixture.april21 }, context });

        expect(screen.getAllByText("Afternoon")).toHaveLength(1);
        expect(screen.getAllByText("Dark Hour")).toHaveLength(1);
    });

    test("draws each activity, in order", () => {
        render(Day, { props: { day: fixture.april21 }, context });

        const checkboxes = [
            "academics school Stay awake in class",
            "tartarus Reach floor 22",
            "tartarus Reach level 12",
        ].map((name) => screen.getByRole("checkbox", { name }));

        expect(screen.getAllByRole("checkbox")).toEqual(checkboxes);
    });

    test("is marked as today on the game's date", () => {
        render(Day, { props: { day: fixture.april21 }, context });

        expect(screen.getAllByText("today")).toHaveLength(1);
    });

    test("is left unmarked on any other date", () => {
        render(Day, { props: { day: fixture.april22 }, context });

        expect(screen.queryByText("today")).toBeNull();
    });
});

describe("the current day's Show completed", () => {
    const [stayAwake] = fixture.april21.activities;
    const stayAwakeLabel = { name: "academics school Stay awake in class" };
    const showCompleted = { name: "Show completed (1)" };

    beforeEach(() => {
        page.data.game = new Game({ schedule: fixture.april21.activities });
        page.data.game.activities.complete(stayAwake);

        context = filterContext(page.data.game);
    });

    test("counts the day's completed activities", () => {
        render(Day, { props: { day: fixture.april21 }, context });

        expect(screen.getAllByRole("button", showCompleted)).toHaveLength(1);
    });

    test("shows them on the day's card, checked", async () => {
        render(Day, { props: { day: fixture.april21 }, context });

        await fireEvent.click(screen.getByRole("button", showCompleted));

        expect(screen.getByRole("checkbox", stayAwakeLabel).checked).toBe(true);
    });

    test("reads Hide completed while it shows them", async () => {
        render(Day, { props: { day: fixture.april21 }, context });

        const hideCompleted = { name: "Hide completed" };

        await fireEvent.click(screen.getByRole("button", showCompleted));

        expect(screen.getAllByRole("button", hideCompleted)).toHaveLength(1);
    });
});

describe("a completed activity ahead of the current time of day", () => {
    const [, reachFloor] = fixture.april21.activities;
    const floorLabel = { name: "tartarus Reach floor 22" };

    beforeEach(() => {
        page.data.game = new Game({ schedule: fixture.april21.activities });
        page.data.game.activities.complete(reachFloor);

        context = filterContext(page.data.game);
    });

    test("stays on the day's card, completed", () => {
        render(Day, { props: { day: fixture.april21 }, context });

        expect(screen.getByRole("checkbox", floorLabel).checked).toBe(true);
    });

    test("isn't offered by the day's Show completed", () => {
        render(Day, { props: { day: fixture.april21 }, context });

        expect(screen.queryByRole("button")).toBeNull();
    });
});

describe("a day's Personas activity", () => {
    const day = fixture.april21WithPersonas;

    const personasLabel = { name: "persona Personas" };
    const pixieLabel = { name: "Pixie Lvl 2" };
    const showCompleted = { name: "Show completed (1)" };

    beforeEach(() => {
        page.data.game = new Game({ schedule: day.activities });
        context = filterContext(page.data.game);
    });

    test("hides a registered Persona", () => {
        page.data.game.compendium.register(pixie);

        render(Day, { props: { day }, context });

        expect(screen.queryByRole("checkbox", pixieLabel)).toBeNull();
    });

    test("has a Show completed beside the day's for a registered Persona", () => {
        page.data.game.compendium.register(pixie);

        render(Day, { props: { day }, context });

        expect(screen.getAllByRole("button", showCompleted)).toHaveLength(2);
    });

    test("has only its own Show completed on a later day", () => {
        const laterDay = fixture.createScheduleDay({
            date: new Date("2009-04-23"),
            time: "evening",
            rawActivity: fixture.raw.havePixieAndNekomata,
        });

        page.data.game.compendium.register(pixie);

        render(Day, { props: { day: laterDay }, context });

        expect(screen.getAllByRole("button", showCompleted)).toHaveLength(1);
    });

    test("has no Show completed while the day shows its own", async () => {
        page.data.game.compendium.register(pixie);

        render(Day, { props: { day }, context });

        const [showOnDay] = screen.getAllByRole("button", showCompleted);
        await fireEvent.click(showOnDay);

        expect(screen.getAllByRole("button")).toEqual([showOnDay]);
    });

    test("leaves the day's Show completed as it was", async () => {
        page.data.game.compendium.register(pixie);

        render(Day, { props: { day }, context });

        const buttons = screen.getAllByRole("button", showCompleted);
        const [showOnDay, showOnActivity] = buttons;
        await fireEvent.click(showOnActivity);

        expect(screen.getByRole("button", showCompleted)).toBe(showOnDay);
    });

    test("shows a registered Persona while completed are shown", async () => {
        page.data.game.compendium.register(pixie);

        render(Day, { props: { day }, context });

        const [showOnDay] = screen.getAllByRole("button", showCompleted);
        await fireEvent.click(showOnDay);

        expect(screen.getAllByRole("checkbox", pixieLabel)).toHaveLength(1);
    });

    test("is completed once its Personas are all registered", () => {
        page.data.game.compendium.register(pixie);
        page.data.game.compendium.register(nekomata);

        render(Day, { props: { day }, context });

        expect(screen.queryByRole("checkbox", personasLabel)).toBeNull();
        expect(screen.getAllByRole("button", showCompleted)).toHaveLength(1);
    });

    test("shows, completed, on pressing Show completed", async () => {
        page.data.game.compendium.register(pixie);
        page.data.game.compendium.register(nekomata);

        render(Day, { props: { day }, context });
        await fireEvent.click(screen.getByRole("button", showCompleted));

        expect(screen.getByRole("checkbox", personasLabel).checked).toBe(true);
    });
});

describe("a day's needed Arcana", () => {
    const { april21, april22, goToTartarus, reachFloor, kazushi } = fixture.raw;

    const timeline = Timeline.fromYAML([
        {
            date: april21.date,
            evening: [goToTartarus],
            dark_hour: [reachFloor],
        },
        { date: april22.date, after_school: [kazushi] },
    ]);
    const [tartarusNight, nextDay] = timeline.days;

    const neededArcana = { name: "Arcana needed next" };

    beforeEach(() => {
        page.data.timeline = timeline;
        page.data.game = new Game({ schedule: timeline.activities });
        context = filterContext(page.data.game);
    });

    test("is a labelled card each on a Tartarus night", () => {
        render(Day, { props: { day: tartarusNight }, context });

        const chariot = { name: "Chariot, not registered" };

        expect(screen.getAllByRole("list", neededArcana)).toHaveLength(1);
        expect(screen.getAllByRole("listitem", chariot)).toHaveLength(1);
    });

    test("isn't shown on another day", () => {
        render(Day, { props: { day: nextDay }, context });

        expect(screen.queryByRole("list", neededArcana)).toBeNull();
    });
});

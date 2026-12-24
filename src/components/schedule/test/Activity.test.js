import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";
import { nekomata, pixie } from "@js/persona/test/fixtures.js";
import { Timeline } from "@js/schedule/timeline.js";
import * as model from "@js/schedule/activity.js";
import * as fixture from "@js/schedule/test/fixtures.js";
import * as bond from "@js/social_bond/test/fixtures.js";

import PersonaList from "@components/personas/PersonaList.svelte";
import Activity from "@components/schedule/activities/Activity.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

beforeEach(() => (page.data.game = Game.new()));

afterEach(cleanup);
afterEach(() => localStorage.clear());

const pixieOnLine = () => screen.getByRole("checkbox", { name: "Pixie Lv 2" });

const isAcquired = (checkbox) =>
    checkbox.closest("persona").matches(".acquired");

const isShowingAcquired = (checkbox) =>
    checkbox.closest("personas").matches(".show-acquired");

describe("an activity's line", () => {
    test("is checked off by its tags and words", () => {
        render(Activity, { props: { activity: fixture.buyTakoyaki } });

        const name = "strip mall octopia Buy Weird Takoyaki";

        expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
    });

    test("tags it for the stylesheet to colour by type", () => {
        render(Activity, { props: { activity: fixture.findKey } });

        expect(screen.getByText("request").dataset.type).toBe("request");
    });

    test("carries its flags for the stylesheet to style the line", () => {
        render(Activity, { props: { activity: fixture.sellMaterials } });

        const name = "money Sell all materials (under ¥40,000 total? reload)";
        const line = screen.getByRole("checkbox", { name }).closest("activity");

        expect(line.matches(".money")).toBe(true);
    });

    test("shows its flags after its other tags", () => {
        render(Activity, { props: { activity: fixture.studyTogether } });

        const name = "academics dorm optional hangout Study together";

        expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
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

    test("shows the trophy it earns after its words", () => {
        render(Activity, { props: { activity: fixture.clearMenu } });

        const name = "courage strip mall Clear the menu Clean Plate";

        expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
    });

    test("for a job reads Part-time job with its tags", () => {
        render(Activity, { props: { activity: fixture.washDishes } });

        const name = "cafe charm courage strip mall Part-time job";

        expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
    });
});

describe("a Social Link's line", () => {
    const gameWith = (...completed) => {
        const save = { log: completed.map(({ id }) => id) };
        const timeline = new Timeline([]);
        const socialBonds = [bond.magician];

        return new Game([], save, null, null, timeline, socialBonds);
    };

    test("shows only its Arcana and rank before rank 1", () => {
        page.data.game = gameWith();
        render(Activity, { props: { activity: fixture.kenji } });

        const name = "magician → magician 2";

        expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
    });

    test("shows its character's name once rank 1 is completed", () => {
        page.data.game = gameWith(fixture.streetMusician);
        render(Activity, { props: { activity: fixture.kenji } });

        const name = "magician Kenji → magician 2";

        expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
    });

    test("that forms its bond shows its words before rank 1", () => {
        page.data.game = gameWith();
        render(Activity, { props: { activity: fixture.streetMusician } });

        const name = "magician Street musician → magician 1";

        expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
    });

    test("with no rank shows its words before rank 1", () => {
        page.data.game = gameWith();
        render(Activity, { props: { activity: fixture.goIntoBookworms } });

        const name = "hierophant strip mall Go into Bookworms";

        expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
    });
});

describe("completing an activity from its line", () => {
    const activity = fixture.buyTakoyaki;
    const name = "strip mall octopia Buy Weird Takoyaki";

    test("is checked off once the activity is completed", () => {
        const { activities } = page.data.game;

        activities.complete(activity);
        render(Activity, { props: { activity } });

        expect(screen.getByRole("checkbox", { name }).checked).toBe(true);
    });

    test("completes the activity when it's checked off", async () => {
        const { activities } = page.data.game;

        render(Activity, { props: { activity } });
        await fireEvent.click(screen.getByRole("checkbox", { name }));

        expect(activities.isCompleted(activity)).toBe(true);
    });

    test("leaves the activity uncompleted when it's cleared", async () => {
        const { activities } = page.data.game;

        activities.complete(activity);
        render(Activity, { props: { activity } });
        await fireEvent.click(screen.getByRole("checkbox", { name }));

        expect(activities.isCompleted(activity)).toBe(false);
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

describe("a line's steps", () => {
    test("are each checked off by their words, in order", () => {
        render(Activity, { props: { activity: fixture.streetMusician } });

        const checkbox = (name) => screen.getByRole("checkbox", { name });

        expect(screen.getAllByRole("checkbox")).toEqual([
            checkbox("magician Street musician → magician 1"),
            checkbox("Listen by the fountain"),
            checkbox("Ask about the song"),
            checkbox("Bring a coffee"),
        ]);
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

    test("stays when all its Personas are acquired", () => {
        page.data.game.compendium.register(pixie);

        render(Activity, { props: { activity: fixture.havePixie } });

        const name = "persona Personas";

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

describe("a Persona checked off on its line", () => {
    test("is acquired from the start when it's registered", () => {
        page.data.game.compendium.register(pixie);

        render(Activity, { props: { activity: fixture.havePixie } });

        expect(isAcquired(pixieOnLine())).toBe(true);
    });

    test("stays on its line until its row has closed", async () => {
        render(Activity, { props: { activity: fixture.havePixie } });

        await fireEvent.click(pixieOnLine());

        expect(isAcquired(pixieOnLine())).toBe(false);
    });

    test("is acquired once its row has closed", async () => {
        render(Activity, { props: { activity: fixture.havePixie } });

        await fireEvent.click(pixieOnLine());
        await fireEvent.transitionEnd(pixieOnLine().closest("persona"));

        expect(isAcquired(pixieOnLine())).toBe(true);
    });

    test("is not acquired when only its label has shrunk", async () => {
        render(Activity, { props: { activity: fixture.havePixie } });

        await fireEvent.click(pixieOnLine());
        await fireEvent.transitionEnd(pixieOnLine().closest("label"));

        expect(isAcquired(pixieOnLine())).toBe(false);
    });
});

describe("a line's Show completed", () => {
    test("counts its acquired Personas", () => {
        const activity = fixture.havePixieAndNekomata;

        page.data.game.compendium.register(pixie);
        page.data.game.compendium.register(nekomata);

        render(Activity, { props: { activity } });

        const name = "Show completed (2)";

        expect(screen.getAllByRole("button", { name })).toHaveLength(1);
    });

    test("is absent while no Persona is acquired", () => {
        render(Activity, { props: { activity: fixture.havePixie } });

        expect(screen.queryByRole("button")).toBeNull();
    });

    test("shows the acquired Personas again, checked off", async () => {
        page.data.game.compendium.register(pixie);

        render(Activity, { props: { activity: fixture.havePixie } });

        const name = "Show completed (1)";

        await fireEvent.click(screen.getByRole("button", { name }));

        expect(isShowingAcquired(pixieOnLine())).toBe(true);
        expect(pixieOnLine().checked).toBe(true);
    });

    test("makes a Persona cleared there one to have again", async () => {
        page.data.game.compendium.register(pixie);

        render(Activity, { props: { activity: fixture.havePixie } });

        const name = "Show completed (1)";

        await fireEvent.click(screen.getByRole("button", { name }));
        await fireEvent.click(pixieOnLine());

        expect(isAcquired(pixieOnLine())).toBe(false);
    });

    test("reads Hide completed while it shows them", async () => {
        page.data.game.compendium.register(pixie);

        render(Activity, { props: { activity: fixture.havePixie } });

        const name = "Show completed (1)";
        const hideCompleted = { name: "Hide completed" };

        await fireEvent.click(screen.getByRole("button", { name }));

        expect(screen.getAllByRole("button", hideCompleted)).toHaveLength(1);
    });

    test("goes once the last acquired Persona is cleared", async () => {
        page.data.game.compendium.register(pixie);

        render(Activity, { props: { activity: fixture.havePixie } });

        const name = "Show completed (1)";

        await fireEvent.click(screen.getByRole("button", { name }));
        await fireEvent.click(pixieOnLine());

        expect(screen.queryByRole("button")).toBeNull();
    });
});

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";
import { nekomata, pixie } from "@js/persona/test/fixtures.js";
import * as model from "@js/schedule/activity.js";
import * as fixture from "@js/schedule/test/fixtures.js";

import PersonaList from "@components/personas/PersonaList.svelte";
import Activity from "@components/schedule/activities/Activity.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

beforeEach(() => (page.data.game = Game.load()));

afterEach(cleanup);
afterEach(() => localStorage.clear());

const pixieOnLine = () => screen.getByRole("checkbox", { name: "Pixie Lv 2" });

const isFolded = (checkbox) => checkbox.closest("persona").matches(".folded");

const isShowingDone = (checkbox) =>
    checkbox.closest("personas").matches(".showing-done");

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

        const answers = screen.getByText("Answers").parentElement;
        const texts = [...answers.children].map((e) => e.textContent);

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

    test("stays when all its Personas are folded away", () => {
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
    test("is folded from the start when it's registered", () => {
        page.data.game.compendium.register(pixie);

        render(Activity, { props: { activity: fixture.havePixie } });

        expect(isFolded(pixieOnLine())).toBe(true);
    });

    test("stays on its line until its row has closed", async () => {
        render(Activity, { props: { activity: fixture.havePixie } });

        await fireEvent.click(pixieOnLine());

        expect(isFolded(pixieOnLine())).toBe(false);
    });

    test("is folded once its row has closed", async () => {
        render(Activity, { props: { activity: fixture.havePixie } });

        await fireEvent.click(pixieOnLine());
        await fireEvent.transitionEnd(pixieOnLine().closest("persona"));

        expect(isFolded(pixieOnLine())).toBe(true);
    });

    test("is not folded when only its label has shrunk", async () => {
        render(Activity, { props: { activity: fixture.havePixie } });

        await fireEvent.click(pixieOnLine());
        await fireEvent.transitionEnd(pixieOnLine().closest("label"));

        expect(isFolded(pixieOnLine())).toBe(false);
    });
});

describe("a line's Show done", () => {
    test("counts the one Persona checked off", () => {
        page.data.game.compendium.register(pixie);

        render(Activity, { props: { activity: fixture.havePixie } });

        const name = "Show done: 1 Persona";

        expect(screen.getAllByRole("button", { name })).toHaveLength(1);
    });

    test("counts the Personas checked off", () => {
        const pixieAndNekomata = new model.Compendium({
            personas: ["Pixie", "Nekomata"],
        });

        page.data.game.compendium.register(pixie);
        page.data.game.compendium.register(nekomata);

        render(Activity, { props: { activity: pixieAndNekomata } });

        const name = "Show done: 2 Personas";

        expect(screen.getAllByRole("button", { name })).toHaveLength(1);
    });

    test("is absent while no Persona is checked off", () => {
        render(Activity, { props: { activity: fixture.havePixie } });

        expect(screen.queryByRole("button")).toBeNull();
    });

    test("shows the folded Personas again, checked off", async () => {
        page.data.game.compendium.register(pixie);

        render(Activity, { props: { activity: fixture.havePixie } });

        const name = "Show done: 1 Persona";

        await fireEvent.click(screen.getByRole("button", { name }));

        expect(isShowingDone(pixieOnLine())).toBe(true);
        expect(pixieOnLine().checked).toBe(true);
    });

    test("makes a Persona cleared there one to have again", async () => {
        page.data.game.compendium.register(pixie);

        render(Activity, { props: { activity: fixture.havePixie } });

        const name = "Show done: 1 Persona";

        await fireEvent.click(screen.getByRole("button", { name }));
        await fireEvent.click(pixieOnLine());

        expect(isFolded(pixieOnLine())).toBe(false);
    });

    test("reads Hide done while it shows them", async () => {
        page.data.game.compendium.register(pixie);

        render(Activity, { props: { activity: fixture.havePixie } });

        const showDone = "Show done: 1 Persona";
        const hideDone = { name: "Hide done" };

        await fireEvent.click(screen.getByRole("button", { name: showDone }));

        expect(screen.getAllByRole("button", hideDone)).toHaveLength(1);
    });

    test("stays to hide them once the last one is cleared", async () => {
        page.data.game.compendium.register(pixie);

        render(Activity, { props: { activity: fixture.havePixie } });

        const showDone = "Show done: 1 Persona";
        const hideDone = { name: "Hide done" };

        await fireEvent.click(screen.getByRole("button", { name: showDone }));
        await fireEvent.click(pixieOnLine());

        expect(screen.getAllByRole("button", hideDone)).toHaveLength(1);
    });
});

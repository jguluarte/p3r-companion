import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { Game } from "@js/core/game.svelte.js";
import { pixie } from "@js/persona/test/fixtures.js";
import * as model from "@js/schedule/activity.js";
import * as fixture from "@js/schedule/test/fixtures.js";

import PersonaList from "@components/personas/PersonaList.svelte";
import Activity from "@components/schedule/activities/Activity.svelte";
import { HOLD_MS } from "@components/schedule/activities/Compendium.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

beforeEach(() => (page.data.game = Game.load()));

beforeEach(() => vi.useFakeTimers());

afterEach(cleanup);
afterEach(() => vi.useRealTimers());
afterEach(() => localStorage.clear());

const pixieLv2 = { name: "Pixie Lv 2" };

const pixieOnLine = () => screen.queryByRole("checkbox", pixieLv2);

const showDone = (name) => screen.queryByRole("button", { name });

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
    test("registers the Persona when it's checked off", async () => {
        render(Activity, { props: { activity: fixture.havePixie } });

        const registered = screen.getByRole("checkbox", { name: "Pixie Lv 2" });

        await fireEvent.click(registered);

        expect(page.data.game.compendium.has(pixie)).toBe(true);
    });

    test("unregisters the Persona when it's cleared", async () => {
        render(Activity, { props: { activity: fixture.havePixie } });

        const registered = screen.getByRole("checkbox", { name: "Pixie Lv 2" });

        await fireEvent.click(registered);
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
});

describe("a registered Persona on its line", () => {
    test("is folded away when the page loads", () => {
        page.data.game.compendium.register(pixie);

        render(Activity, { props: { activity: fixture.havePixie } });

        expect(pixieOnLine()).toBeNull();
    });

    test("stays checked off through its hold", async () => {
        render(Activity, { props: { activity: fixture.havePixie } });

        await fireEvent.click(pixieOnLine());

        expect(pixieOnLine().checked).toBe(true);
    });

    test("folds away once its hold ends", async () => {
        render(Activity, { props: { activity: fixture.havePixie } });

        await fireEvent.click(pixieOnLine());
        await vi.advanceTimersByTimeAsync(HOLD_MS);

        expect(pixieOnLine()).toBeNull();
    });

    test("stays one to have when it's cleared during its hold", async () => {
        render(Activity, { props: { activity: fixture.havePixie } });

        await fireEvent.click(pixieOnLine());
        await fireEvent.click(pixieOnLine());
        await vi.advanceTimersByTimeAsync(HOLD_MS);

        expect(pixieOnLine().checked).toBe(false);
    });

    test("folds away when it's registered in the Persona list", async () => {
        render(Activity, { props: { activity: fixture.havePixie } });
        render(PersonaList, { props: { personas: [pixie] } });

        const name = "Pixie registered";

        await fireEvent.click(screen.getByRole("checkbox", { name }));

        expect(pixieOnLine()).toBeNull();
    });

    test("folds away on the other lines that name it", async () => {
        render(Activity, { props: { activity: fixture.havePixie } });
        render(Activity, { props: { activity: fixture.havePixie } });

        const pixieOnLines = screen.getAllByRole("checkbox", pixieLv2);

        await fireEvent.click(pixieOnLines[0]);

        expect(screen.getAllByRole("checkbox", pixieLv2)).toEqual([
            pixieOnLines[0],
        ]);
    });
});

describe("a line's Show done", () => {
    test("counts the one Persona folded away", () => {
        page.data.game.compendium.register(pixie);

        render(Activity, { props: { activity: fixture.havePixie } });

        expect(showDone("Show done: 1 Persona")).not.toBeNull();
    });

    test("counts the Personas folded away", () => {
        const jackFrost = page.data.game.persona("Jack Frost");
        const omoikane = page.data.game.persona("Omoikane");

        page.data.game.compendium.register(jackFrost);
        page.data.game.compendium.register(omoikane);

        render(Activity, { props: { activity: fixture.fuseOmoikane } });

        expect(showDone("Show done: 2 Personas")).not.toBeNull();
    });

    test("is absent while no Persona is folded away", () => {
        render(Activity, { props: { activity: fixture.havePixie } });

        expect(screen.queryByRole("button")).toBeNull();
    });

    test("is absent while a Persona holds", async () => {
        render(Activity, { props: { activity: fixture.havePixie } });

        await fireEvent.click(pixieOnLine());

        expect(screen.queryByRole("button")).toBeNull();
    });

    test("sits on its line when all its Personas are folded away", () => {
        page.data.game.compendium.register(pixie);

        render(Activity, { props: { activity: fixture.havePixie } });

        const name = "persona Personas";

        expect(screen.getAllByRole("checkbox", { name })).toHaveLength(1);
        expect(showDone("Show done: 1 Persona")).not.toBeNull();
    });

    test("shows the folded Personas again, checked off", async () => {
        page.data.game.compendium.register(pixie);

        render(Activity, { props: { activity: fixture.havePixie } });

        await fireEvent.click(showDone("Show done: 1 Persona"));

        expect(pixieOnLine().checked).toBe(true);
    });

    test("reads Hide done while it shows them", async () => {
        page.data.game.compendium.register(pixie);

        render(Activity, { props: { activity: fixture.havePixie } });

        await fireEvent.click(showDone("Show done: 1 Persona"));

        expect(showDone("Hide done")).not.toBeNull();
    });

    test("makes a shown Persona one to have once it's cleared", async () => {
        page.data.game.compendium.register(pixie);

        render(Activity, { props: { activity: fixture.havePixie } });

        await fireEvent.click(showDone("Show done: 1 Persona"));
        await fireEvent.click(pixieOnLine());

        expect(page.data.game.compendium.has(pixie)).toBe(false);
    });
});

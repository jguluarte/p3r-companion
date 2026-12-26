import { isHttpError } from "@sveltejs/kit";
import {
    afterEach,
    beforeAll,
    beforeEach,
    describe,
    expect,
    test,
    vi,
} from "vitest";
import {
    cleanup,
    fireEvent,
    render,
    screen,
    within,
} from "@testing-library/svelte";

import { SKILL_TYPE } from "@constants";
import { Skill } from "@js/skill/skill.js";
import { Game } from "@js/core/game.svelte.js";
import { dlcPackWithId } from "@js/dlc/pack.js";
import * as fixture from "@js/persona/test/fixtures.js";
import { loadSkillsFromYAML } from "@js/skill/skill.svelte.js";
import { nameInHeaderContext } from "@components/test/header-context.js";

import { load } from "../+page.js";
import SkillPage from "../+page.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

let skills;
let game;

const partyMemberSkill = Skill.fromYAML("Practice Swing", {
    type: SKILL_TYPE.almighty,
    cost: "Theurgy gauge",
});

const parent = async () => ({ skills });

beforeAll(async () => (skills = await loadSkillsFromYAML()));

beforeEach(() => {
    const { omoikane, pixie, arsene } = fixture;

    game = new Game({ personas: [omoikane, pixie, arsene] });
    page.data.game = game;
});

afterEach(cleanup);

function renderPage(skill) {
    const data = { skill, personas: fixture.personas, game };
    const context = nameInHeaderContext();

    const { container } = render(SkillPage, { props: { data }, context });

    return container.querySelector("skill");
}

const renderSkill = (name) => renderPage(skills.get(name));

const learnedBy = () => screen.getByRole("list", { name: "Learned by" });

function learners() {
    return within(learnedBy()).queryAllByRole("listitem");
}

function listedNames() {
    const links = within(learnedBy()).queryAllByRole("link");

    return links.map((link) => link.textContent);
}

function hiddenNote() {
    return learnedBy().querySelector("hidden");
}

const hiddenCountButton = () => within(learnedBy()).queryByRole("button");

async function showHidden() {
    await fireEvent.click(hiddenCountButton());
}

describe("finding the skill a page names", () => {
    test("finds it by its name", async () => {
        const { skill } = await load({ params: { name: "Zio" }, parent });

        expect(skill).toBe(skills.get("Zio"));
    });

    test("is not found for a name that isn't a skill", async () => {
        const params = { name: "Fireball" };
        const isNotFound = (error) => isHttpError(error, 404);

        await expect(load({ params, parent })).rejects.toSatisfy(isNotFound);
    });
});

describe("a skill's page", () => {
    test("is headed by the skill's name", () => {
        const header = renderSkill("Zio").querySelector("header");

        expect(within(header).getByText("Zio")).toBeTruthy();
    });

    test("shows the skill's type, cost and description", () => {
        const zio = within(renderSkill("Zio"));
        const description = "Weak Elec damage to one foe, 15% chance of Shock";

        expect(zio.getByText(SKILL_TYPE.elec)).toBeTruthy();
        expect(zio.getByText("4 SP")).toBeTruthy();
        expect(zio.getByText(description)).toBeTruthy();
    });

    test("says its cost is a cost", () => {
        const cost = renderSkill("Zio").querySelector("cost");

        expect(cost.textContent).toMatch(/^\s*Cost\s+4 SP\s*$/);
    });

    test("says nothing of a cost for a skill with none", () => {
        const resistFreeze = within(renderSkill("Resist Freeze"));

        expect(resistFreeze.queryByText("Cost")).toBeNull();
    });

    test("carries the skill's type for the stylesheet to colour", () => {
        expect(renderSkill("Zio").dataset.type).toBe(SKILL_TYPE.elec);
    });
});

describe("the Personas that learn a skill", () => {
    test("are listed by the level they learn it at", () => {
        renderSkill("Zio");

        expect(listedNames()).toEqual(["Pixie", "Omoikane"]);
    });

    test("show the level a Persona learns it at", () => {
        renderSkill("Zio");

        const [pixie] = learners();

        expect(within(pixie).getByText("Lvl 4")).toBeTruthy();
    });

    test("show a Persona's own level for a skill it starts with", () => {
        renderSkill("Zio");

        const [, omoikane] = learners();

        expect(within(omoikane).getByText("Lvl 7")).toBeTruthy();
    });

    test("link a Persona to its page", () => {
        renderSkill("Zio");

        const pixie = screen.getByRole("link", { name: "Pixie" });

        expect(pixie.getAttribute("href")).toBe("#/personas/Pixie");
    });

    test("leave out a Persona whose DLC pack isn't owned", () => {
        renderSkill("Eiga");

        expect(listedNames()).toEqual([]);
    });

    test("list a DLC Persona once its pack is owned", () => {
        game.dlc.add(dlcPackWithId("p5r-1"));

        renderSkill("Eiga");

        expect(listedNames()).toEqual(["Arsene"]);
    });
});

describe("the Personas a skill's page hides", () => {
    test("are counted where the game doesn't have them", () => {
        renderSkill("Agi");

        expect(hiddenNote().textContent).toBe("2 learners hidden.");
    });

    test("are counted as one learner where one is hidden", () => {
        renderSkill("Eiga");

        expect(hiddenNote().textContent).toBe("1 learner hidden.");
    });

    test("go uncounted where the game has every learner", () => {
        renderSkill("Zio");

        expect(hiddenNote()).toBeNull();
    });

    test("leave the count alone under the title where all are hidden", () => {
        renderSkill("Agi");

        const lines = [...learnedBy().children].map((line) => line.localName);

        expect(lines).toEqual(["header", "hidden"]);
    });

    test("join the list by level once the count is pressed", async () => {
        game = new Game({ personas: [fixture.jackOLantern] });
        renderSkill("Agi");

        await showHidden();

        expect(listedNames()).toEqual(["Nekomata", "Jack-o'-Lantern"]);
    });

    test("take the count away once they are listed", async () => {
        renderSkill("Agi");

        await showHidden();

        expect(hiddenCountButton()).toBeNull();
    });

    test("are hidden again on a fresh page", async () => {
        renderSkill("Agi");
        await showHidden();
        cleanup();

        renderSkill("Agi");

        expect(listedNames()).toEqual([]);
    });

    test("offer nothing to press where the game has every learner", () => {
        renderSkill("Zio");

        expect(hiddenCountButton()).toBeNull();
    });
});

describe("a party member's skill", () => {
    test("says a party member uses it", () => {
        renderPage(partyMemberSkill);

        expect(screen.getByText("Used by")).toBeTruthy();
        expect(screen.getByText("A party member")).toBeTruthy();
    });

    test("has no Personas listed as learning it", () => {
        renderPage(partyMemberSkill);

        expect(screen.queryByRole("list", { name: "Learned by" })).toBeNull();
    });
});

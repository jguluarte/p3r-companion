import { tick } from "svelte";
import { afterEach, describe, expect, test } from "vitest";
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

import Skills from "../+page.svelte";

// prettier-ignore
const raw = {
    "Agi":           { type: SKILL_TYPE.fire,     cost: "3 SP" },
    "Bash":          { type: SKILL_TYPE.strike,   cost: "7% HP" },
    "Bufu":          { type: SKILL_TYPE.ice,      cost: "4 SP" },
    "Mabufu":        { type: SKILL_TYPE.ice,      cost: "10 SP" },
    "Maragi":        { type: SKILL_TYPE.fire,     cost: "8 SP" },
    "Fire Boost":    { type: SKILL_TYPE.passive },
    "Jack Brothers": { type: SKILL_TYPE.almighty, cost: "Theurgy gauge" },
};

const skills = Object.entries(raw).map(([name, entry]) =>
    Skill.fromYAML(name, entry),
);

const data = { game: new Game({ skills }) };

afterEach(cleanup);

function listedNames() {
    const names = screen.queryAllByRole("rowheader");

    return names.map((name) => name.textContent);
}

function head(name) {
    return screen.getByRole("columnheader", { name });
}

function sortBy(name) {
    const button = screen.getByRole("button", { name });

    return fireEvent.click(button);
}

function search(text) {
    const searchbox = screen.getByRole("searchbox");

    return fireEvent.input(searchbox, { target: { value: text } });
}

function showOnly(type) {
    const types = within(screen.getByRole("group", { name: "Type" }));

    return fireEvent.click(types.getByRole("button", { name: type }));
}

describe("the Skills page", () => {
    test("lists every skill by name", () => {
        render(Skills, { props: { data } });

        expect(listedNames()).toEqual([
            "Agi",
            "Bash",
            "Bufu",
            "Fire Boost",
            "Jack Brothers",
            "Mabufu",
            "Maragi",
        ]);
    });

    test("carries a skill's type for the stylesheet to colour", () => {
        render(Skills, { props: { data } });

        const [, agi] = screen.getAllByRole("row");

        expect(agi.dataset.type).toBe(SKILL_TYPE.fire);
    });

    test("links a skill to its page", () => {
        render(Skills, { props: { data } });

        const agi = screen.getByRole("link", { name: "Agi" });

        expect(agi.getAttribute("href")).toBe("#/skills/Agi");
    });
});

describe("sorting the Skills page", () => {
    test("marks the name's head as sorted to start", () => {
        render(Skills, { props: { data } });

        expect(head("Skill").getAttribute("aria-sort")).toBe("ascending");
        expect(head("Cost").hasAttribute("aria-sort")).toBe(false);
    });

    test("sorts by cost, by its resource and then its amount", async () => {
        render(Skills, { props: { data } });

        await sortBy("Cost");

        expect(listedNames()).toEqual([
            "Fire Boost",
            "Agi",
            "Bufu",
            "Maragi",
            "Mabufu",
            "Bash",
            "Jack Brothers",
        ]);
    });

    test("marks the head of the column it sorts by", async () => {
        render(Skills, { props: { data } });

        await sortBy("Cost");

        expect(head("Cost").getAttribute("aria-sort")).toBe("ascending");
        expect(head("Skill").hasAttribute("aria-sort")).toBe(false);
    });

    test("reverses with a second tap on the same head", async () => {
        render(Skills, { props: { data } });

        await sortBy("Cost");
        await sortBy("Cost");

        expect(listedNames()).toEqual([
            "Jack Brothers",
            "Bash",
            "Mabufu",
            "Maragi",
            "Bufu",
            "Agi",
            "Fire Boost",
        ]);
        expect(head("Cost").getAttribute("aria-sort")).toBe("descending");
    });

    test("sorts by type in the game's order, then by name", async () => {
        render(Skills, { props: { data } });

        await sortBy("Type");

        expect(listedNames()).toEqual([
            "Bash",
            "Agi",
            "Maragi",
            "Bufu",
            "Mabufu",
            "Jack Brothers",
            "Fire Boost",
        ]);
    });
});

describe("filtering the Skills page", () => {
    test("is done from the search panel", () => {
        render(Skills, { props: { data } });

        const panel = within(screen.getByRole("search", { name: "Search" }));
        const types = panel.getAllByRole("group", { name: "Type" });

        expect(panel.getAllByRole("searchbox")).toHaveLength(1);
        expect(types).toHaveLength(1);
    });

    test("lists only the skills of the type chosen", async () => {
        render(Skills, { props: { data } });

        await showOnly(SKILL_TYPE.fire);

        expect(listedNames()).toEqual(["Agi", "Maragi"]);
    });

    test("lists the skills whose name holds the search", async () => {
        render(Skills, { props: { data } });

        await search("bu");

        expect(listedNames()).toEqual(["Bufu", "Mabufu"]);
    });

    test("says None when no skill matches", async () => {
        render(Skills, { props: { data } });

        await search("Zio");

        expect(listedNames()).toEqual([]);
        expect(screen.getByText("None")).toBeTruthy();
    });
});

describe("a Theurgy on the Skills page", () => {
    const cadenza = Skill.fromYAML("Cadenza", {
        type: SKILL_TYPE.recovery,
        cost: "Theurgy gauge",
        prerequisite: { personas: ["Orpheus", "Apsaras"] },
    });

    test("isn't found by a search until its Personas are registered", async () => {
        const game = new Game({ skills: [cadenza] });

        render(Skills, { props: { data: { game } } });
        await search("Cadenza");

        expect(listedNames()).toEqual([]);
    });

    test("joins the list once its Personas are registered", async () => {
        const game = new Game({ skills: [cadenza] });

        render(Skills, { props: { data: { game } } });
        game.compendium.register({ name: "Orpheus" });
        game.compendium.register({ name: "Apsaras" });
        await tick();

        expect(listedNames()).toEqual(["Cadenza"]);
    });
});

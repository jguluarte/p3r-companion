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

const data = { skills: new Map(skills.map((skill) => [skill.name, skill])) };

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

function choose(filter, option) {
    const select = screen.getByRole("combobox", { name: filter });
    const { value } = within(select).getByRole("option", { name: option });

    return fireEvent.change(select, { target: { value } });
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

        const [heads, agi] = screen.getAllByRole("row");

        expect(agi.dataset.type).toBe(SKILL_TYPE.fire);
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
    test("lists only the skills of the type chosen", async () => {
        render(Skills, { props: { data } });

        await choose("Filter by type", "FIRE");

        expect(listedNames()).toEqual(["Agi", "Maragi"]);
    });

    test("lists only the skills that cost SP", async () => {
        render(Skills, { props: { data } });

        await choose("Filter by cost", "SP");

        expect(listedNames()).toEqual(["Agi", "Bufu", "Mabufu", "Maragi"]);
    });

    test("lists only the skills that cost HP", async () => {
        render(Skills, { props: { data } });

        await choose("Filter by cost", "HP");

        expect(listedNames()).toEqual(["Bash"]);
    });

    test("lists only the skills that cost the Theurgy gauge", async () => {
        render(Skills, { props: { data } });

        await choose("Filter by cost", "THEURGY");

        expect(listedNames()).toEqual(["Jack Brothers"]);
    });

    test("lists only the skills with no cost", async () => {
        render(Skills, { props: { data } });

        await choose("Filter by cost", "No cost");

        expect(listedNames()).toEqual(["Fire Boost"]);
    });

    test("lists a skill only with both the type and cost chosen", async () => {
        render(Skills, { props: { data } });

        await choose("Filter by type", "FIRE");
        await choose("Filter by cost", "HP");

        expect(listedNames()).toEqual([]);
    });

    test("lists every skill again once the cost is cleared", async () => {
        render(Skills, { props: { data } });

        await choose("Filter by cost", "SP");
        await choose("Filter by cost", "All costs");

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

    test("lists the skills whose name holds the search", async () => {
        render(Skills, { props: { data } });

        await search("bu");

        expect(listedNames()).toEqual(["Bufu", "Mabufu"]);
    });

    test("searches only the skills of the cost chosen", async () => {
        render(Skills, { props: { data } });

        await choose("Filter by cost", "SP");
        await search("a");

        expect(listedNames()).toEqual(["Agi", "Mabufu", "Maragi"]);
    });

    test("sorts only the skills of the cost chosen", async () => {
        render(Skills, { props: { data } });

        await choose("Filter by cost", "SP");
        await sortBy("Cost");

        expect(listedNames()).toEqual(["Agi", "Bufu", "Maragi", "Mabufu"]);
    });

    test("says None when no skill matches", async () => {
        render(Skills, { props: { data } });

        await search("Zio");

        expect(listedNames()).toEqual([]);
        expect(screen.getByText("None")).toBeTruthy();
    });
});

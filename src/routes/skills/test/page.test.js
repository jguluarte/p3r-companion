import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { SKILL_TYPE } from "@constants";
import { Skill } from "@js/skill/skill.js";

import Skills from "../+page.svelte";

let data;

beforeEach(() => {
    const skills = [
        new Skill({ name: "Agi", type: SKILL_TYPE.fire, cost: "3 SP" }),
        new Skill({ name: "Bash", type: SKILL_TYPE.strike, cost: "7% HP" }),
        new Skill({ name: "Bufu", type: SKILL_TYPE.ice, cost: "4 SP" }),
        new Skill({ name: "Agidyne", type: SKILL_TYPE.fire, cost: "12 SP" }),
        new Skill({ name: "Fire Boost", type: SKILL_TYPE.passive }),
    ];

    data = { skills: new Map(skills.map((skill) => [skill.name, skill])) };
});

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
    const select = screen.getByRole("combobox", { name: "Type" });

    return fireEvent.change(select, { target: { value: type } });
}

describe("the Skills page", () => {
    test("lists every skill by name", () => {
        render(Skills, { props: { data } });

        expect(listedNames()).toEqual([
            "Agi",
            "Agidyne",
            "Bash",
            "Bufu",
            "Fire Boost",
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

    test("sorts by cost, cheapest first", async () => {
        render(Skills, { props: { data } });

        await sortBy("Cost");

        expect(listedNames()).toEqual([
            "Fire Boost",
            "Agi",
            "Bufu",
            "Bash",
            "Agidyne",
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
            "Agidyne",
            "Bash",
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
            "Agidyne",
            "Bufu",
            "Fire Boost",
        ]);
    });
});

describe("filtering the Skills page", () => {
    test("lists only the skills of the type chosen", async () => {
        render(Skills, { props: { data } });

        await showOnly(SKILL_TYPE.fire);

        expect(listedNames()).toEqual(["Agi", "Agidyne"]);
    });

    test("lists the skills whose name holds the search", async () => {
        render(Skills, { props: { data } });

        await search("bu");

        expect(listedNames()).toEqual(["Bufu"]);
    });

    test("says None when no skill matches", async () => {
        render(Skills, { props: { data } });

        await search("Zio");

        expect(listedNames()).toEqual([]);
        expect(screen.getByText("None")).toBeTruthy();
    });
});

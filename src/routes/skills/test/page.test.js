import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";

import { SKILL_TYPE } from "@constants";
import { Skill } from "@js/skill/skill.js";

import Skills from "../+page.svelte";

let data;

beforeEach(() => {
    const skills = [
        new Skill({ name: "Agi", type: SKILL_TYPE.fire }),
        new Skill({ name: "Bufu", type: SKILL_TYPE.ice }),
        new Skill({ name: "Dia", type: SKILL_TYPE.recovery }),
    ];

    data = { skills: new Map(skills.map((skill) => [skill.name, skill])) };
});

afterEach(cleanup);

function skillNames() {
    const skills = screen.queryAllByRole("listitem");

    return skills.map((skill) => skill.querySelector("name").textContent);
}

function searchFor(text) {
    const search = screen.getByRole("searchbox");

    return fireEvent.input(search, { target: { value: text } });
}

describe("the Skills page", () => {
    test("lists every skill", () => {
        render(Skills, { props: { data } });

        expect(skillNames()).toEqual(["Agi", "Bufu", "Dia"]);
    });

    test("lists the skills whose name holds the search", async () => {
        render(Skills, { props: { data } });

        await searchFor("Bu");

        expect(skillNames()).toEqual(["Bufu"]);
    });

    test("says None when no skill's name holds the search", async () => {
        render(Skills, { props: { data } });

        await searchFor("Zio");

        expect(screen.getByText("None")).toBeTruthy();
    });

    test("carries a skill's type for the stylesheet to colour", () => {
        render(Skills, { props: { data } });

        const [agi] = screen.getAllByRole("listitem");

        expect(agi.dataset.type).toBe(SKILL_TYPE.fire);
    });
});

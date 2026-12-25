import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

import { Game } from "@js/core/game.svelte.js";
import { Persona } from "@js/persona/persona.js";
import * as arcana from "@js/arcana/test/fixtures.js";
import * as persona from "@js/persona/test/fixtures.js";
import { kazushi, foolRank1, foolStory } from "@js/schedule/test/fixtures.js";

import Social from "../+page.svelte";

let data;

beforeEach(() => {
    data = {
        game: new Game({ bondRankUps: [foolRank1, kazushi] }),
        personas: new Map(),
        arcana: new Map([
            ["fool", arcana.fool],
            ["chariot", arcana.chariot],
        ]),
    };
});

afterEach(cleanup);
afterEach(() => localStorage.clear());

function shownBonds() {
    const cards = document.querySelectorAll("social-bond");

    return [...cards].map(({ dataset }) => dataset.arcana);
}

function needingBonds(entry, bonds) {
    return Persona.fromYAML({ ...entry, prerequisite: { bonds } });
}

function linkedPersonas() {
    const links = screen.getAllByRole("link");

    return links.map(({ textContent }) => textContent);
}

const showReward = { name: "Show rank 10 reward" };

describe("the Social page", () => {
    test("shows the bond of an Arcana once its rank 1 is completed", () => {
        data.game.activities.complete(foolRank1);

        render(Social, { props: { data } });

        expect(shownBonds()).toEqual(["fool"]);
    });

    test("shows each formed bond, in the Arcana's order", () => {
        data.game.activities.complete(kazushi);
        data.game.activities.complete(foolRank1);

        render(Social, { props: { data } });

        expect(shownBonds()).toEqual(["fool", "chariot"]);
    });

    test("leaves out a bond while none of its rank-ups is completed", () => {
        data.game.activities.complete(foolStory);

        render(Social, { props: { data } });

        expect(shownBonds()).toEqual([]);
    });

    test("links the Persona needing only its bond, at rank 10", async () => {
        const pixie = needingBonds(persona.raw.pixie, { fool: 10 });
        const jackFrost = needingBonds(persona.raw.jackFrost, { chariot: 10 });

        data.personas = new Map([
            ["Jack Frost", jackFrost],
            ["Pixie", pixie],
        ]);
        data.game.activities.complete(foolRank1);

        render(Social, { props: { data } });

        await fireEvent.click(screen.getByRole("button", showReward));

        expect(linkedPersonas()).toEqual(["Pixie"]);
    });

    test("links no Persona needing two bonds at rank 10", async () => {
        const foolAndChariot = { fool: 10, chariot: 10 };

        const pixie = needingBonds(persona.raw.pixie, { fool: 10 });
        const jackFrost = needingBonds(persona.raw.jackFrost, foolAndChariot);

        data.personas = new Map([
            ["Jack Frost", jackFrost],
            ["Pixie", pixie],
        ]);
        data.game.activities.complete(foolRank1);

        render(Social, { props: { data } });

        await fireEvent.click(screen.getByRole("button", showReward));

        expect(linkedPersonas()).toEqual(["Pixie"]);
    });

    test("says to keep playing, while no bond is formed", () => {
        render(Social, { props: { data } });

        expect(document.querySelector("p").textContent).toBe(
            "Keep playing to unlock your first social bond!",
        );
    });
});

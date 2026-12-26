import { cleanup, render, screen } from "@testing-library/svelte";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { Game } from "@js/core/game.svelte.js";
import { Persona } from "@js/persona/persona.js";
import * as arcana from "@js/arcana/test/fixtures.js";
import * as persona from "@js/persona/test/fixtures.js";
import { kazushi, foolRank1, foolStory } from "@js/schedule/test/fixtures.js";

import Social from "../+page.svelte";

const page = vi.hoisted(() => ({ data: {} }));

vi.mock("$app/state", () => ({ page }));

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

    page.data = data;
});

afterEach(cleanup);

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

    test("shows every bond with all Social Bonds shown", () => {
        data.game.settings.spoilers.shouldShowAllSocial = true;

        render(Social, { props: { data } });

        expect(shownBonds()).toEqual(["fool", "chariot"]);
    });

    test("links the Persona needing only its bond, at rank 10", () => {
        const pixie = needingBonds(persona.raw.pixie, { fool: 10 });
        const jackFrost = needingBonds(persona.raw.jackFrost, { chariot: 10 });

        data.personas = new Map([
            ["Jack Frost", jackFrost],
            ["Pixie", pixie],
        ]);
        data.game.activities.complete(foolRank1);
        data.game.settings.spoilers.shouldShowBondRewards = true;

        render(Social, { props: { data } });

        expect(linkedPersonas()).toEqual(["Pixie"]);
    });

    test("links no Persona needing two bonds at rank 10", () => {
        const foolAndChariot = { fool: 10, chariot: 10 };

        const pixie = needingBonds(persona.raw.pixie, { fool: 10 });
        const jackFrost = needingBonds(persona.raw.jackFrost, foolAndChariot);

        data.personas = new Map([
            ["Jack Frost", jackFrost],
            ["Pixie", pixie],
        ]);
        data.game.activities.complete(foolRank1);
        data.game.settings.spoilers.shouldShowBondRewards = true;

        render(Social, { props: { data } });

        expect(linkedPersonas()).toEqual(["Pixie"]);
    });
});

describe("the Social page before the first bond", () => {
    const keepPlaying = "Keep playing to unlock your first social bond!";

    test("says to keep playing", () => {
        render(Social, { props: { data } });

        expect(screen.getAllByText(keepPlaying)).toHaveLength(1);
    });

    test("lays one card face down where the first bond will be dealt", () => {
        render(Social, { props: { data } });

        expect(document.querySelectorAll("card-back")).toHaveLength(1);
    });

    test("gives way to the first bond's card", () => {
        data.game.activities.complete(foolRank1);

        render(Social, { props: { data } });

        expect(document.querySelectorAll("card-back")).toHaveLength(0);
        expect(screen.queryByText(keepPlaying)).toBeNull();
    });
});

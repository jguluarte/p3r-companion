import { beforeEach, describe, expect, test } from "vitest";

import * as fixture from "@js/persona/test/fixtures.js";
import { timeline } from "@js/schedule/test/fixtures.js";

import { prepareGame } from "../game.js";

const atLevel7 = { player_level: 7 };
const atLevel8 = { player_level: 8 };

let data;
let story;

beforeEach(() => {
    data = {
        timeline,
        arcana: new Map(),
        skills: new Map(),
        personas: fixture.personas,
    };

    story = { parameters: { page: { data } } };
});

describe("a story's game", () => {
    test("is kept when the story is set up again", () => {
        const setUp = prepareGame();

        setUp(story);
        const { game, saveFile } = data;

        setUp(story);

        expect(data.game).toBe(game);
        expect(data.saveFile).toBe(saveFile);
    });

    test("is new when the story opens again", () => {
        const setUp = prepareGame();

        const closeStory = setUp(story);
        const { game, saveFile } = data;

        closeStory();
        setUp(story);

        expect(data.game).not.toBe(game);
        expect(data.saveFile).not.toBe(saveFile);
    });

    test("is the last one prepared, when several are", () => {
        const setUps = [
            prepareGame({ save: atLevel7 }),
            prepareGame({ save: atLevel8 }),
        ];

        setUps.forEach((setUp) => setUp(story));
        expect(data.game.player.level).toBe(8);

        setUps.forEach((setUp) => setUp(story));
        expect(data.game.player.level).toBe(8);
    });
});

describe("a story's Personas", () => {
    beforeEach(() => {
        story.parameters.save = atLevel8;
    });

    test("are every one on its page", () => {
        prepareGame()(story);

        expect(data.game.personas).toContain(fixture.pixie);
        expect(data.game.personas).toContain(fixture.nekomata);
    });

    test("can be found among the ones on its page", () => {
        const findPersonas = (personas) => [personas.get("Pixie")];

        prepareGame({ findPersonas })(story);

        expect(data.game.personas).toHaveLength(1);
        expect(data.game.personas[0]).toBe(fixture.pixie);
    });
});

describe("a story's save", () => {
    test("adds to the save its file gives", () => {
        const { pixie } = fixture;
        const save = { ...atLevel7, persona: [pixie.name] };

        story.parameters.save = atLevel8;
        prepareGame({ save })(story);

        expect(data.game.player.level).toBe(8);
        expect(data.game.compendium.has(pixie)).toBe(true);
    });

    test("can conflict with another one", () => {
        story.parameters.save = atLevel7;
        story.parameters.conflictingSave = atLevel8;
        prepareGame()(story);

        const { conflict } = data.saveFile;

        expect(conflict).toEqual({ local: atLevel7, cloud: atLevel8 });
    });
});

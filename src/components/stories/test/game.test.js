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

    story = { id: "a-story", parameters: { page: { data } } };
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

        const cleanUp = setUp(story);
        const { game, saveFile } = data;

        cleanUp();
        setUp(story);

        expect(data.game).not.toBe(game);
        expect(data.saveFile).not.toBe(saveFile);
    });

    test("is new after another story that was never cleaned up", () => {
        const setUp = prepareGame();

        setUp({ ...story, id: "another-story" });
        const { game, saveFile } = data;

        setUp(story);

        expect(data.game).not.toBe(game);
        expect(data.saveFile).not.toBe(saveFile);
    });

    test("wins over the preview's", () => {
        const setUpPreview = prepareGame({ save: atLevel7 });
        const setUpStory = prepareGame({ save: atLevel8 });

        setUpPreview(story);
        setUpStory(story);

        expect(data.game.player.level).toBe(8);

        setUpPreview(story);
        setUpStory(story);

        expect(data.game.player.level).toBe(8);
    });

    test("has every Persona on the page", () => {
        story.parameters.save = atLevel8;
        prepareGame()(story);

        expect(data.game.personas).toContain(fixture.pixie);
        expect(data.game.personas).toContain(fixture.nekomata);
    });

    test("has only the Personas its file gives", () => {
        const { pixie } = fixture;

        story.parameters.save = atLevel8;
        prepareGame({ personas: [pixie] })(story);

        expect(data.game.personas).toEqual([pixie]);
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

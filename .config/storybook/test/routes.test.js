import { describe, expect, test } from "vitest";

import { personas } from "@js/persona/test/fixtures.js";
import { loadSkillsFromYAML } from "@js/skill/skill.svelte.js";

import { storyFor } from "../routes.js";

describe("the story a link opens", () => {
    test("a header tab opens its page's story", () => {
        const story = storyFor("#/social");

        expect(story).toEqual({ id: "socialbonds--empty", args: {} });
    });

    test("the Schedule tab opens the Schedule page's story", () => {
        const story = storyFor("#/");

        expect(story.id).toBe("schedule--default");
    });

    test("a Persona's link opens the Persona page showing that Persona", () => {
        const story = storyFor("#/personas/Jack-Frost", { personas });

        expect(story).toEqual({
            id: "personas-detail--compendium-has-jack-frost",
            args: { name: "Jack Frost" },
        });
    });

    test("a skill's link opens the skill page showing that skill", async () => {
        const skills = await loadSkillsFromYAML();
        const story = storyFor("#/skills/Agi", { skills });

        expect(story).toEqual({
            id: "skills-detail--default",
            args: { name: "Agi" },
        });
    });

    test("the Personas tab opens the list of Personas", () => {
        const story = storyFor("#/personas");

        expect(story.id).toBe("personas-listview--default");
    });
});

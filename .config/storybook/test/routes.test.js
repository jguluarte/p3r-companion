import { describe, expect, test } from "vitest";

import { storyFor } from "../routes.js";

describe("the story a link opens", () => {
    test("a header tab opens its page's story", () => {
        const story = storyFor("#/social");

        expect(story).toEqual({ id: "social-socialpage--default", args: {} });
    });

    test("the Schedule tab opens the Schedule page's story", () => {
        const story = storyFor("#/");

        expect(story.id).toBe("schedule-schedulepage--default");
    });

    test("a Persona's link opens the Persona page showing that Persona", () => {
        const story = storyFor("#/personas/Jack Frost");

        expect(story).toEqual({
            id: "personas-personadetail--default",
            args: { name: "Jack Frost" },
        });
    });

    test("a skill's link opens the skill page showing that skill", () => {
        const story = storyFor("#/skills/Agi");

        expect(story).toEqual({
            id: "skills-skillpage--default",
            args: { name: "Agi" },
        });
    });

    test("the Personas tab opens the list of Personas", () => {
        const story = storyFor("#/personas");

        expect(story.id).toBe("personas-personaspage--default");
    });
});

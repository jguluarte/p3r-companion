import { ZodError } from "zod";
import { describe, expect, test } from "vitest";

import { SKILL_TYPE } from "@constants";
import * as schema from "@js/skill/schema.js";
import { Skill, skillNamed, UnknownSkill } from "@js/skill/skill.js";

const agi = {
    type: SKILL_TYPE.fire,
    cost: "3 SP",
    description: "Weak Fire damage to one foe",
};

describe("a skill", () => {
    test("has its name, type, cost and description", () => {
        const skill = skillNamed("Agi");

        expect(skill.name).toBe("Agi");
        expect(skill.type).toBe(SKILL_TYPE.fire);
        expect(skill.cost).toBe("3 SP");
        expect(skill.description).toBe("Weak Fire damage to one foe");
    });

    test("is the one skill of its name", () => {
        expect(skillNamed("Agi")).toBe(skillNamed("Agi"));
    });

    test("throws on a name skills.yaml doesn't have", () => {
        expect(() => skillNamed("Agilaodyne")).toThrow(UnknownSkill);
    });

    test("is refused with a type the game doesn't have", () => {
        const skill = { ...agi, type: "gravity" };

        expect(() => Skill.fromYAML("Agi", skill)).toThrow(ZodError);
    });

    test("is refused without a type", () => {
        const { type, ...skill } = agi;

        expect(() => Skill.fromYAML("Agi", skill)).toThrow(ZodError);
    });
});

describe("a skill's cost", () => {
    test("is left out for a passive", () => {
        expect(skillNamed("Fire Boost").cost).toBeUndefined();
    });

    test("is refused missing from a skill that isn't passive", () => {
        const { cost, ...skill } = agi;

        expect(() => Skill.fromYAML("Agi", skill)).toThrow(ZodError);
    });

    test("is refused in a resource the game doesn't use", () => {
        const skill = { ...agi, cost: "3 MP" };

        expect(() => Skill.fromYAML("Agi", skill)).toThrow(ZodError);
    });
});

describe("a skill's description", () => {
    test("is left out where no source gives it", () => {
        const { description, ...skill } = agi;

        expect(schema.Skill.parse(skill).description).toBeUndefined();
    });
});

describe("a skill's unsure note", () => {
    test("is kept where the sources disagree", () => {
        const garula = skillNamed("Garula");

        expect(garula.unsure).toBe("aqiu384 gives 6 SP, megatenwiki 8 SP");
    });
});

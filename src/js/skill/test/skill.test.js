import jsyaml from "js-yaml";
import { ZodError } from "zod";
import { describe, expect, test } from "vitest";

import skillsYaml from "@data/skills.yaml?raw";

import { RESOURCE, SKILL_TYPE } from "@constants";
import { Skill } from "@js/skill/skill.js";
import * as schema from "@js/skill/schema.js";
import { loadSkillsFromYAML } from "@js/skill/skill.svelte.js";

const agi = {
    type: SKILL_TYPE.fire,
    cost: "3 SP",
    description: "Weak Fire damage to one foe",
};

const bash = { type: SKILL_TYPE.strike, cost: "7% HP" };
const jackBrothers = { type: SKILL_TYPE.almighty, cost: "Theurgy gauge" };

describe("a skill", () => {
    test("has its name, type, cost and description", () => {
        const skill = Skill.fromYAML("Agi", agi);

        expect(skill.name).toBe("Agi");
        expect(skill.type).toBe(SKILL_TYPE.fire);
        expect(skill.cost.text).toBe("3 SP");
        expect(skill.description).toBe("Weak Fire damage to one foe");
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
    test("is an amount of SP, with its text as the data writes it", () => {
        const { cost } = Skill.fromYAML("Agi", agi);

        const sp = { text: "3 SP", resource: RESOURCE.sp, amount: 3 };

        expect(cost).toEqual(sp);
    });

    test("is a share of HP, with its text as the data writes it", () => {
        const { cost } = Skill.fromYAML("Bash", bash);

        const hp = { text: "7% HP", resource: RESOURCE.hp, amount: 7 };

        expect(cost).toEqual(hp);
    });

    test("is the Theurgy gauge, with no amount", () => {
        const { cost } = Skill.fromYAML("Jack Brothers", jackBrothers);

        const theurgy = { text: "Theurgy gauge", resource: RESOURCE.theurgy };

        expect(cost).toEqual(theurgy);
    });

    test("is left out for a passive", () => {
        const fireBoost = { type: SKILL_TYPE.passive };

        expect(Skill.fromYAML("Fire Boost", fireBoost).cost).toBeUndefined();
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

describe("whether a skill is a party member's skill", () => {
    test("it is where a party member's own resource pays its cost", () => {
        const skill = Skill.fromYAML("Jack Brothers", jackBrothers);

        expect(skill.isPartyMemberSkill).toBe(true);
    });

    test("it isn't where its cost is SP", () => {
        const skill = Skill.fromYAML("Agi", agi);

        expect(skill.isPartyMemberSkill).toBe(false);
    });

    test("it isn't for a passive, which has no cost", () => {
        const fireBoost = { type: SKILL_TYPE.passive };
        const skill = Skill.fromYAML("Fire Boost", fireBoost);

        expect(skill.isPartyMemberSkill).toBe(false);
    });
});

describe("a skill's prerequisites", () => {
    test("are none where the data gives none", () => {
        const { prerequisites } = Skill.fromYAML("Agi", agi);

        expect(prerequisites).toEqual({});
    });

    test("name the Personas that unlock it", () => {
        const prerequisite = { personas: ["Orpheus", "Apsaras"] };
        const cadenza = {
            type: SKILL_TYPE.recovery,
            cost: "Theurgy gauge",
            prerequisite,
        };

        const { prerequisites } = Skill.fromYAML("Cadenza", cadenza);

        expect(prerequisites.personas).toEqual(["Orpheus", "Apsaras"]);
    });
});

describe("a skill's description", () => {
    test("is left out where no source gives it", () => {
        const { description, ...skill } = agi;

        expect(schema.Skill.parse(skill).description).toBeUndefined();
    });
});

describe("the skills loaded from skills.yaml", () => {
    test("are every skill in it, by name, in its order", async () => {
        const names = Object.keys(jsyaml.load(skillsYaml));

        const skills = await loadSkillsFromYAML();

        expect([...skills.keys()]).toEqual(names);
    });

    test("hold each skill under its name", async () => {
        const skills = await loadSkillsFromYAML();

        expect(skills.get("Agi").name).toBe("Agi");
    });
});

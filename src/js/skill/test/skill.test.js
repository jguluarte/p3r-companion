import { ZodError } from "zod";
import { describe, expect, test } from "vitest";

import {
  Skill,
  ALL_SKILLS,
  UnknownSkill,
  skillNamed,
} from "@js/skill/skill.js";

const bufu = {
  name: "Bufu",
  type: "ice",
  cost: "4 SP",
  effect: "Weak Ice damage to one foe, 15% chance of Freeze",
  inheritable: true,
};

const iceBoost = {
  name: "Ice Boost",
  type: "passive",
  effect: "Strengthens Ice skills by 25%",
  inheritable: true,
};

const cadenza = {
  name: "Cadenza",
  type: "recovery",
  cost: "Theurgy gauge",
  effect: "Restores 50% HP and boosts Accuracy and Evasion for all allies",
  inheritable: false,
};

describe("a skill", () => {
  test("has a name, a type, a cost and an effect", () => {
    const skill = Skill.fromYAML(bufu);

    expect(skill.name).toBe("Bufu");
    expect(skill.type).toBe("ice");
    expect(skill.cost).toBe("4 SP");
    expect(skill.effect).toBe(bufu.effect);
  });

  test("has no cost when it's passive", () => {
    expect(Skill.fromYAML(iceBoost).cost).toBeUndefined();
  });

  test("has no effect where the sources don't give one", () => {
    const unsourced = { ...iceBoost, effect: null };

    expect(Skill.fromYAML(unsourced).effect).toBeNull();
  });

  test("can be passed on by fusion", () => {
    expect(Skill.fromYAML(bufu).inheritable).toBe(true);
  });

  test("can be one fusion never passes on", () => {
    expect(Skill.fromYAML(cadenza).inheritable).toBe(false);
  });

  test("throws without an effect", () => {
    const { effect, ...skill } = bufu;

    expect(() => Skill.fromYAML(skill)).toThrow(ZodError);
  });

  test("throws on a type the game doesn't have", () => {
    const skill = { ...bufu, type: "water" };

    expect(() => Skill.fromYAML(skill)).toThrow(ZodError);
  });
});

describe("skillNamed", () => {
  test("finds the skill in ALL_SKILLS", () => {
    const found = skillNamed("Bufu");

    expect(ALL_SKILLS).toContain(found);
    expect(found.name).toBe("Bufu");
  });

  test("throws on a name the game doesn't have", () => {
    expect(() => skillNamed("Bufu Prime")).toThrow(UnknownSkill);
  });
});

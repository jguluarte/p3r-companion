import { z } from "zod";
import jsyaml from "js-yaml";

import skillsYaml from "@data/skills.yaml?raw";

import { ELEMENTS } from "@js/element/element.js";

const Type = z.enum([
  ...Object.keys(ELEMENTS),
  "ailment",
  "recovery",
  "support",
  "passive",
]);

const Schema = z.object({
  name: z.string(),
  type: Type,
  cost: z.string().optional(),
  effect: z.string().nullable(),
  inheritable: z.boolean(),
});

export class Skill {
  constructor({ name, type, cost, effect, inheritable }) {
    this.name = name;
    this.type = type;
    this.cost = cost;
    this.effect = effect;
    this.inheritable = inheritable;
  }

  static fromYAML(yaml) {
    return new Skill(Schema.parse(yaml));
  }
}

export class UnknownSkill extends Error {
  constructor(name) {
    super(`No skill is named ${name}`);
  }
}

export const ALL_SKILLS = jsyaml.load(skillsYaml).map(Skill.fromYAML);

export function skillNamed(name) {
  const found = ALL_SKILLS.find((skill) => skill.name === name);

  if (!found) throw new UnknownSkill(name);

  return found;
}

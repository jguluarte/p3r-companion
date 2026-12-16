import { z } from "zod";

import { arcanaNamed } from "@js/arcana/arcana.js";

export const ELEMENTS = [
  "slash",
  "strike",
  "pierce",
  "fire",
  "ice",
  "elec",
  "wind",
  "light",
  "dark",
  "almighty",
];

export const AFFINITIES = ["weak", "resist", "null", "repel", "drain"];

const LearnedSkill = z
  .object({ skill: z.string(), level: z.int() })
  .transform(({ skill, level }) => ({ name: skill, level }));

const Schema = z.object({
  name: z.string(),
  level: z.int().min(1).max(99),
  arcana: z.string().transform(arcanaNamed),

  origin: z.enum(["normal", "special", "locked"]).optional(),
  dlc: z.string().optional(),

  affinities: z.partialRecord(z.enum(ELEMENTS), z.enum(AFFINITIES)),
  skills: z.array(LearnedSkill),
});

export class Persona {
  constructor({ name, level, arcana, origin, dlc, affinities, skills }) {
    this.name = name;
    this.level = level;
    this.arcana = arcana;

    this.origin = origin;
    this.dlc = dlc;

    this.affinities = affinities;
    this.skills = skills;
  }

  static fromYAML(yaml) {
    return new Persona(Schema.parse(yaml));
  }

  get isSpecial() {
    return this.origin === "special";
  }

  isInnate(skill) {
    return skill.level <= this.level;
  }
}

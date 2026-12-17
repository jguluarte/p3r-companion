import { z } from "zod";
import jsyaml from "js-yaml";

import personasYaml from "@data/personas.yaml?raw";

import { arcanaNamed } from "@js/arcana/arcana.js";

export const ELEMENTS = {
  slash: { name: "Slash", short: "Sl" },
  strike: { name: "Strike", short: "Stk" },
  pierce: { name: "Pierce", short: "Pi" },
  fire: { name: "Fire", short: "Fi" },
  ice: { name: "Ice", short: "Ic" },
  elec: { name: "Elec", short: "El" },
  wind: { name: "Wind", short: "Wi" },
  light: { name: "Light", short: "Li" },
  dark: { name: "Dark", short: "Da" },
  almighty: { name: "Almighty", short: "Al" },
};

export const AFFINITIES = {
  normal: { name: "normal", short: "·" },
  weak: { name: "Weak", short: "Wk" },
  resist: { name: "Resist", short: "Rs" },
  null: { name: "Null", short: "Nu" },
  repel: { name: "Repel", short: "Rp" },
  drain: { name: "Drain", short: "Dr" },
};

const Element = z.enum(Object.keys(ELEMENTS));
const Affinity = z.enum(Object.keys(AFFINITIES)).exclude(["normal"]);

const LearnedSkill = z
  .object({ skill: z.string(), level: z.int() })
  .transform(({ skill, level }) => ({ name: skill, level }));

const Schema = z.object({
  name: z.string(),
  level: z.int().min(1).max(99),
  arcana: z.string().transform(arcanaNamed),

  origin: z.enum(["normal", "special", "locked"]).optional(),
  dlc: z.string().optional(),

  affinities: z.partialRecord(Element, Affinity),
  skills: z.array(LearnedSkill),
});

export class Persona {
  #affinities;

  constructor({ name, level, arcana, origin, dlc, affinities, skills }) {
    this.name = name;
    this.level = level;
    this.arcana = arcana;

    this.isSpecial = origin === "special";
    this.isDLC = dlc !== undefined;

    this.#affinities = affinities;
    this.skills = skills;
  }

  static fromYAML(yaml) {
    return new Persona(Schema.parse(yaml));
  }

  affinityTo(element) {
    return this.#affinities[element] ?? "normal";
  }

  isInnate(skill) {
    return skill.level <= this.level;
  }
}

export const ALL_PERSONAS = jsyaml.load(personasYaml).map(Persona.fromYAML);

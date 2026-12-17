import { z } from "zod";
import jsyaml from "js-yaml";

import personasYaml from "@data/personas.yaml?raw";

import { skillNamed } from "@js/skill/skill.js";
import { ELEMENTS } from "@js/element/element.js";
import { arcanaNamed } from "@js/arcana/arcana.js";

const personasData = jsyaml.load(personasYaml);

export const AFFINITIES = {
  normal: { name: "normal", short: "·" },
  weak: { name: "Weak", short: "Wk" },
  resist: { name: "Resist", short: "Rs" },
  null: { name: "Null", short: "Nu" },
  repel: { name: "Repel", short: "Rp" },
  drain: { name: "Drain", short: "Dr" },
};

export const STATS = {
  strength: { name: "Strength", short: "St" },
  magic: { name: "Magic", short: "Ma" },
  endurance: { name: "Endurance", short: "En" },
  agility: { name: "Agility", short: "Ag" },
  luck: { name: "Luck", short: "Lu" },
};

const Stat = z.enum(Object.keys(STATS));
const Element = z.enum(Object.keys(ELEMENTS));
const Affinity = z.enum(Object.keys(AFFINITIES)).exclude(["normal"]);
const PersonaName = z.enum(personasData.map((persona) => persona.name));

const LearnedSkill = z.object({
  skill: z.string().transform(skillNamed),
  level: z.int(),
});

const Schema = z.object({
  name: z.string(),
  level: z.int().min(1).max(99),
  arcana: z.string().transform(arcanaNamed),

  origin: z.enum(["normal", "special", "locked"]).optional(),
  recipe: z.array(PersonaName).optional(),
  dlc: z.string().optional(),

  stats: z.record(Stat, z.int().min(1).max(99)),
  affinities: z.partialRecord(Element, Affinity),

  skills: z.array(LearnedSkill),
  theurgy: z.string().transform(skillNamed).optional(),
  heart_item: z.string().optional(),
});

export class Persona {
  #affinities;

  constructor({
    name,
    level,
    arcana,
    origin,
    recipe,
    dlc,
    stats,
    affinities,
    skills,
    theurgy,
    heart_item: heartItem,
  }) {
    this.name = name;
    this.level = level;
    this.arcana = arcana;

    this.isSpecial = origin === "special";
    this.recipe = recipe;
    this.isDLC = dlc !== undefined;

    this.stats = stats;
    this.#affinities = affinities;

    this.skills = skills;
    this.theurgy = theurgy;
    this.heartItem = heartItem;
  }

  static fromYAML(yaml) {
    return new Persona(Schema.parse(yaml));
  }

  get slug() {
    const words = this.name.toLowerCase().match(/[a-z0-9]+/g);

    return words.join("-");
  }

  affinityTo(element) {
    return this.#affinities[element] ?? "normal";
  }

  isInnate(learned) {
    return learned.level <= this.level;
  }
}

export const ALL_PERSONAS = personasData.map(Persona.fromYAML);

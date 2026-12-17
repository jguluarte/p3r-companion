import { z } from "zod";
import jsyaml from "js-yaml";

const Schema = z.object({
  name: z.string(),
  color: z.string().regex(/^#[0-9a-f]{6}$/),
});

export class Arcana {
  static #loaded = false;
  static #ARCANA = new Map();

  constructor(name, color) {
    const arcana = Arcana.#ARCANA.get(name);
    if (arcana) return arcana;

    if (Arcana.#loaded) throw new UnknownArcana(name);

    this.name = name;
    this.color = color;

    Arcana.#ARCANA.set(name, this);
  }

  static fromYAML(yaml) {
    const { name, color } = Schema.parse(yaml);

    return new Arcana(name, color);
  }

  static loadYAML(yaml) {
    jsyaml.load(yaml).forEach(Arcana.fromYAML);

    Arcana.#loaded = true;
  }
}

export class UnknownArcana extends Error {
  constructor(name) {
    super(`No Arcana is named ${name}`);
  }
}

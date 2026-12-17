import { fuse } from "@js/fusion/fusion.js";

const everyPair = (personas) =>
  personas.flatMap((first, index) =>
    personas.slice(index + 1).map((second) => [first, second]),
  );

export class Fusions {
  #fusions;

  constructor(personas) {
    this.#fusions = everyPair(personas)
      .map(([first, second]) => fuse(first, second, personas))
      .filter(Boolean);
  }

  making(persona) {
    return this.#fusions.filter((fusion) => fusion.result === persona);
  }
}

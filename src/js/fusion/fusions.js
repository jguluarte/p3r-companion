import { fuse, fuseRecipe } from "@js/fusion/fusion.js";

const everyPair = (personas) =>
  personas.flatMap((first, index) =>
    personas.slice(index + 1).map((second) => [first, second]),
  );

export class Fusions {
  #fusions;

  constructor(personas) {
    const recipes = personas
      .filter((persona) => persona.isSpecial)
      .map((special) => fuseRecipe(special, personas))
      .filter(Boolean);

    const isRecipe = (pair) => recipes.some((recipe) => recipe.isMadeOf(pair));

    const pairFusions = everyPair(personas)
      .filter((pair) => !isRecipe(pair))
      .map(([first, second]) => fuse(first, second, personas))
      .filter(Boolean);

    this.#fusions = [...recipes, ...pairFusions];
  }

  making(persona) {
    return this.#fusions.filter((fusion) => fusion.result === persona);
  }

  using(persona) {
    const usesPersona = (fusion) => fusion.ingredients.includes(persona);

    return this.#fusions.filter(usesPersona);
  }
}

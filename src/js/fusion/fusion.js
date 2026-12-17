import { mixArcana } from "@js/fusion/arcana_chart.js";

const averageLevel = (first, second) => (first.level + second.level) / 2;

const targetLevel = (first, second) =>
  Math.floor(averageLevel(first, second)) + 1;

class Fusion {
  constructor(ingredients, result) {
    this.ingredients = ingredients;
    this.result = result;
  }

  get levelNeeded() {
    const levels = this.ingredients.map((persona) => persona.level);

    return Math.max(...levels);
  }

  get totalLevel() {
    return this.ingredients.reduce((total, { level }) => total + level, 0);
  }

  partnersOf(persona) {
    return this.ingredients.filter((ingredient) => ingredient !== persona);
  }
}

export class PairFusion extends Fusion {
  // Sources agree on a same-Arcana result only below the average level, and
  // on one from two Arcana only when it reaches the target level.
  get sourcesDisagree() {
    const [first, second] = this.ingredients;

    if (first.arcana === second.arcana) {
      return this.result.level >= averageLevel(first, second);
    }

    return this.result.level < targetLevel(first, second);
  }
}

export class RecipeFusion extends Fusion {
  sourcesDisagree = false;

  isMadeOf(personas) {
    const isIngredient = (persona) => this.ingredients.includes(persona);
    const isSameSize = personas.length === this.ingredients.length;

    return isSameSize && personas.every(isIngredient);
  }
}

export function fuse(first, second, personas) {
  const result = resultOf(first, second, personas);

  return result ? new PairFusion([first, second], result) : null;
}

function resultOf(first, second, personas) {
  const arcana = mixArcana(first.arcana, second.arcana);
  if (!arcana) return null;

  const ingredients = [first, second];
  const candidates = personas
    .filter((persona) => persona.arcana === arcana)
    .filter((persona) => !persona.isSpecial)
    .filter((persona) => !ingredients.includes(persona))
    .toSorted(byLevel);

  const target = targetLevel(first, second);

  if (first.arcana === second.arcana) {
    return highestAtOrUnder(target, candidates);
  }

  return lowestAtOrAbove(target, candidates) ?? highest(candidates);
}

export function fuseRecipe(special, personas) {
  const named = (name) => personas.find((persona) => persona.name === name);
  const ingredients = special.recipe.map(named);

  if (ingredients.includes(undefined)) return null;

  return new RecipeFusion(ingredients, special);
}

const byLevel = (lower, higher) => lower.level - higher.level;

const lowestAtOrAbove = (level, personas) =>
  personas.find((persona) => persona.level >= level);

const highestAtOrUnder = (level, personas) =>
  personas.findLast((persona) => persona.level <= level);

const highest = (personas) => personas.at(-1);

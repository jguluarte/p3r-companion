const fusionLevel = (first, second) =>
    Math.floor((first.level + second.level) / 2) + 1;

const byLevel = (first, second) => first.level - second.level;

const hasTwoIngredients = (special) => special.recipe.length === 2;

const namesIn = (pair) => pair.map((persona) => persona.name);

export class NormalFusion {
    #chart;
    #personas;
    #results;
    #twoPersonaSpecials;

    constructor(chart, personas) {
        const results = personas
            .filter((persona) => !persona.isSpecialFusion)
            .toSorted(byLevel);
        const specials = personas.filter((persona) => persona.isSpecialFusion);

        this.#chart = chart;
        this.#personas = personas;
        this.#results = Map.groupBy(results, (persona) => persona.arcana);
        this.#twoPersonaSpecials = specials.filter(hasTwoIngredients);
    }

    recipesFor(persona) {
        return this.#pairs().filter(
            ([first, second]) => this.#fuse(first, second) === persona,
        );
    }

    canFuse(persona, compendium) {
        const recipes = persona.isSpecialFusion
            ? [persona.recipe]
            : this.recipesFor(persona).map(namesIn);

        return recipes.some((names) => compendium.hasEvery(names));
    }

    recipesUsing(persona) {
        const partnerIn = (pair) => pair.find((other) => other !== persona);

        return this.#pairs()
            .filter((pair) => pair.includes(persona))
            .map((pair) => ({
                partner: partnerIn(pair),
                result: this.#fuse(...pair),
            }))
            .filter(({ result }) => result);
    }

    #pairs() {
        return this.#personas.flatMap((first, i) =>
            this.#personas.slice(i + 1).map((second) => [first, second]),
        );
    }

    #fuse(first, second) {
        const special = this.#specialMadeBy(first, second);

        if (special) return special;

        const arcana = this.#chart[first.arcana][second.arcana];

        if (!arcana) return null;

        const level = fusionLevel(first, second);
        const isIngredient = (persona) => [first, second].includes(persona);
        const candidates = (this.#results.get(arcana) ?? []).filter(
            (persona) => !isIngredient(persona),
        );

        if (first.arcana === second.arcana) {
            return candidates.findLast((persona) => persona.level <= level);
        }

        const reached = candidates.find((persona) => persona.level >= level);
        const highest = candidates.at(-1);

        return reached ?? highest;
    }

    #specialMadeBy(first, second) {
        const names = [first.name, second.name];
        const isMadeBy = ({ recipe }) =>
            recipe.every((name) => names.includes(name));

        return this.#twoPersonaSpecials.find(isMadeBy);
    }
}

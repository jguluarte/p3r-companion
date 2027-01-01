const fusionLevel = (first, second) =>
    Math.floor((first.level + second.level) / 2) + 1;

const byLevel = (first, second) => first.level - second.level;

const hasTwoIngredients = (special) => special.recipe.length === 2;

const groupResults = (personas) => {
    const results = personas
        .filter((persona) => !persona.isSpecialFusion)
        .toSorted(byLevel);
    const specials = personas.filter((persona) => persona.isSpecialFusion);

    return {
        byArcana: Map.groupBy(results, (persona) => persona.arcana),
        twoPersonaSpecials: specials.filter(hasTwoIngredients),
    };
};

export class NormalFusion {
    #chart;

    constructor(chart) {
        this.#chart = chart;
    }

    formulaFor(persona, ingredients) {
        const results = groupResults([...ingredients, persona]);

        return this.#pairs(ingredients).filter(
            ([first, second]) => this.#fuse(first, second, results) === persona,
        );
    }

    recipesUsing(persona, personas) {
        const results = groupResults(personas);
        const findPartner = (pair) => pair.find((other) => other !== persona);

        return this.#pairs(personas)
            .filter((pair) => pair.includes(persona))
            .map((pair) => ({
                partner: findPartner(pair),
                result: this.#fuse(...pair, results),
            }))
            .filter(({ result }) => result);
    }

    #pairs(personas) {
        return personas.flatMap((first, i) =>
            personas.slice(i + 1).map((second) => [first, second]),
        );
    }

    #fuse(first, second, results) {
        const special = this.#findSpecial(first, second, results);

        if (special) return special;

        const arcana = this.#chart[first.arcana][second.arcana];

        if (!arcana) return null;

        const level = fusionLevel(first, second);
        const isIngredient = (persona) => [first, second].includes(persona);
        const candidates = (results.byArcana.get(arcana) ?? []).filter(
            (persona) => !isIngredient(persona),
        );

        if (first.arcana === second.arcana) {
            return candidates.findLast((persona) => persona.level <= level);
        }

        const reached = candidates.find((persona) => persona.level >= level);
        const highest = candidates.at(-1);

        return reached ?? highest;
    }

    #findSpecial(first, second, results) {
        const names = [first.name, second.name];
        const hasBoth = ({ recipe }) =>
            recipe.every((name) => names.includes(name));

        return results.twoPersonaSpecials.find(hasBoth);
    }
}

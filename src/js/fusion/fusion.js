import jsyaml from "js-yaml";
import chartYaml from "@data/arcana_chart.yaml?raw";

import { Chart } from "@js/fusion/schema.js";
import { Arcana } from "@js/arcana/arcana.js";

const ARCANA_CHART = Chart.parse(jsyaml.load(chartYaml));

function mixArcana(first, second) {
    const result = ARCANA_CHART[first.name][second.name];

    return result ? new Arcana(result) : null;
}

const fusionLevel = (first, second) =>
    Math.floor((first.level + second.level) / 2) + 1;

const byLevel = (first, second) => first.level - second.level;

export class NormalFusion {
    #personas;
    #results;

    constructor(personas) {
        const results = personas
            .filter((persona) => !persona.isSpecialFusion)
            .toSorted(byLevel);

        this.#personas = personas;
        this.#results = Map.groupBy(results, (persona) => persona.arcana);
    }

    recipesFor(persona) {
        return this.#pairs().filter(
            ([first, second]) => this.#fuse(first, second) === persona,
        );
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
        const arcana = mixArcana(first.arcana, second.arcana);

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
}

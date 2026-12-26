import { SvelteSet } from "svelte/reactivity";
import { NormalFusion } from "@js/fusion/fusion.js";

const specialRecipes = (special, fusable) => {
    const named = (name) => fusable.find((persona) => persona.name === name);
    const ingredients = special.recipe.map(named);
    const isEachFusable = !ingredients.includes(undefined);

    return isEachFusable ? [ingredients] : [];
};

export class Compendium {
    #personas;
    #save;

    #chart;
    #unlocked;

    constructor(personas, save) {
        this.#personas = new SvelteSet(personas);
        this.#save = save;
    }

    fuseFrom(chart, unlocked) {
        this.#chart = chart;
        this.#unlocked = unlocked;
    }

    has(persona) {
        return this.#personas.has(persona.name);
    }

    register(persona) {
        this.#personas.add(persona.name);
        this.#save();
    }

    unregister(persona) {
        this.#personas.delete(persona.name);
        this.#save();
    }

    hasEvery(names) {
        return names.every((name) => this.#personas.has(name));
    }

    countOf(names) {
        return names.filter((name) => this.#personas.has(name)).length;
    }

    recipesFor(persona, fusable = this.#unlocked()) {
        if (persona.isSpecialFusion) return specialRecipes(persona, fusable);

        return new NormalFusion(this.#chart, fusable).recipesFor(persona);
    }

    recipesUsing(persona, fusable = this.#unlocked()) {
        return new NormalFusion(this.#chart, fusable).recipesUsing(persona);
    }

    get personas() {
        return [...this.#personas];
    }
}

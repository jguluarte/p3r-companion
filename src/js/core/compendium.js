import { SvelteSet } from "svelte/reactivity";

export class Compendium {
    #personas;
    #save;

    #normalFusion;
    #unlocked;

    constructor(personas, save) {
        this.#personas = new SvelteSet(personas);
        this.#save = save;
    }

    fuseFrom(normalFusion, unlocked) {
        this.#normalFusion = normalFusion;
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

    formulaFor(persona, fusable = this.#unlocked()) {
        if (persona.isSpecialFusion) {
            return this.#specialFormula(persona, fusable);
        }

        return this.#normalFusion.formulaFor(persona, fusable);
    }

    #specialFormula(special, fusable) {
        const named = (name) =>
            fusable.find((persona) => persona.name === name);
        const ingredients = special.recipe.map(named);
        const isEachFusable = !ingredients.includes(undefined);

        return isEachFusable ? [ingredients] : [];
    }

    hasIngredientsFor(persona) {
        const hasEach = (recipe) => recipe.every((p) => this.has(p));

        return this.formulaFor(persona).some(hasEach);
    }

    recipesUsing(persona, fusable = this.#unlocked()) {
        return this.#normalFusion.recipesUsing(persona, fusable);
    }

    get personas() {
        return [...this.#personas];
    }
}

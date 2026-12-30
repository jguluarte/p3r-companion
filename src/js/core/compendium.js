import { SvelteSet } from "svelte/reactivity";

const totalLevel = (recipe) =>
    recipe.reduce((sum, persona) => sum + persona.level, 0);

const listNames = (recipe) => recipe.map(({ name }) => name);
const joinNames = (recipe) => listNames(recipe).join();

const byTotalLevel = (first, second) =>
    totalLevel(first) - totalLevel(second) ||
    joinNames(first).localeCompare(joinNames(second));

export class Compendium {
    #personas;
    #save;

    #normalFusion;
    #unlocked;
    #ownedDLCPersonas = () => [];

    constructor(personas, save) {
        this.#personas = new SvelteSet(personas);
        this.#save = save;
    }

    setUpFusion(normalFusion, unlocked) {
        this.#normalFusion = normalFusion;
        this.#unlocked = unlocked;
    }

    setUpDLC(ownedDLCPersonas) {
        this.#ownedDLCPersonas = ownedDLCPersonas;
    }

    has(persona) {
        return this.#isRegistered(persona.name);
    }

    #isRegistered(name) {
        if (this.#personas.has(name)) return true;

        return this.#ownedDLCPersonas().some((p) => p.name === name);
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
        return names.every((name) => this.#isRegistered(name));
    }

    countRegistered(names) {
        return names.filter((name) => this.#isRegistered(name)).length;
    }

    hasArcana(arcana) {
        const isRegisteredOfArcana = (persona) =>
            persona.arcana === arcana && this.has(persona);

        return this.#unlocked().some(isRegisteredOfArcana);
    }

    formulaFor(persona, fusable = this.#unlocked()) {
        if (persona.isSpecialFusion) {
            return this.#specialFormula(persona, fusable);
        }

        return this.#normalFusion
            .formulaFor(persona, fusable)
            .toSorted(byTotalLevel);
    }

    #specialFormula(special, fusable) {
        const named = (name) =>
            fusable.find((persona) => persona.name === name);
        const ingredients = special.recipe.map(named);
        const isEachFusable = !ingredients.includes(undefined);

        return isEachFusable ? [ingredients] : [];
    }

    suggestedRecipesFor(persona, gathered) {
        const isGathered = (name) => gathered.includes(name);

        const countGathered = (recipe) =>
            listNames(recipe).filter(isGathered).length;
        const countRegistered = (recipe) =>
            this.countRegistered(listNames(recipe));

        const byLikelihood = (first, second) =>
            countGathered(second) - countGathered(first) ||
            countRegistered(second) - countRegistered(first) ||
            byTotalLevel(first, second);

        return this.formulaFor(persona).toSorted(byLikelihood).slice(0, 3);
    }

    canFuse(persona) {
        const hasEach = (recipe) => recipe.every((p) => this.has(p));

        return this.formulaFor(persona).some(hasEach);
    }

    recipesUsing(persona, fusable = this.#unlocked()) {
        const hasPartner = ({ partner }) => this.has(partner);

        return this.#normalFusion
            .recipesUsing(persona, fusable)
            .filter(hasPartner);
    }

    get personas() {
        return [...this.#personas];
    }
}

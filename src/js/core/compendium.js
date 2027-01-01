import { SvelteMap, SvelteSet } from "svelte/reactivity";

import { PersonaCopy } from "@js/persona/copy.svelte.js";

const totalLevel = (recipe) =>
    recipe.reduce((sum, persona) => sum + persona.level, 0);

const joinNames = (recipe) => recipe.map(({ name }) => name).join();

const byTotalLevel = (first, second) =>
    totalLevel(first) - totalLevel(second) ||
    joinNames(first).localeCompare(joinNames(second));

export class Compendium {
    #personas;
    #save;

    #editedCopies = new SvelteMap();
    #drafts = new SvelteMap();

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

    get(persona) {
        if (!this.has(persona)) return;

        const edited = this.#editedCopies.get(persona.name);

        return edited ?? new PersonaCopy(persona);
    }

    register(persona) {
        this.#personas.add(persona.name);
        this.#save();
    }

    unregister(persona) {
        this.#personas.delete(persona.name);
        this.#editedCopies.delete(persona.name);
        this.dropDraft(persona);
        this.#save();
    }

    getDraft(persona) {
        return this.#drafts.get(persona.name);
    }

    startDraft(persona) {
        const draft = new PersonaCopy(this.get(persona));

        this.#drafts.set(persona.name, draft);
    }

    saveDraft(persona) {
        this.#editedCopies.set(persona.name, this.getDraft(persona));
        this.dropDraft(persona);
    }

    dropDraft(persona) {
        this.#drafts.delete(persona.name);
    }

    hasEvery(names) {
        return names.every((name) => this.#isRegistered(name));
    }

    countRegistered(names) {
        return names.filter((name) => this.#isRegistered(name)).length;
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

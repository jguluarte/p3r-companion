import { STARTING_PERSONA } from "@constants";
import { SvelteMap, SvelteSet } from "svelte/reactivity";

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

        return this.#editedCopies.get(persona.name) ?? persona;
    }

    register(persona) {
        this.#personas.add(persona.name);
        this.#save();
    }

    canUnregister(persona) {
        const isStarting = persona.name === STARTING_PERSONA;
        const isFromOwnedDLC = this.#ownedDLCPersonas().includes(persona);

        return this.has(persona) && !isStarting && !isFromOwnedDLC;
    }

    unregister(persona) {
        this.#personas.delete(persona.name);
        this.#editedCopies.delete(persona.name);
        this.#save();
    }

    update(persona, copy) {
        this.#editedCopies.set(persona.name, copy);
    }

    hasEvery(names) {
        return names.every((name) => this.#isRegistered(name));
    }

    countRegistered(names) {
        return names.filter((name) => this.#isRegistered(name)).length;
    }

    formulaFor(persona, fusable = this.#unlocked()) {
        return this.#normalFusion
            .formulaFor(persona, fusable)
            .toSorted(byTotalLevel);
    }

    recipesUsing(persona, fusable = this.#unlocked()) {
        return this.#normalFusion.recipesUsing(persona, fusable);
    }

    get personas() {
        return [...this.#personas];
    }
}

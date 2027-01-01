import { SvelteSet } from "svelte/reactivity";

export class Party {
    #personas = new SvelteSet();
    #compendium;

    constructor(compendium) {
        this.#compendium = compendium;
    }

    has(persona) {
        if (!this.#compendium.has(persona)) return false;

        return this.#personas.has(persona.name);
    }

    add(persona) {
        this.#personas.add(persona.name);
    }

    remove(persona) {
        this.#personas.delete(persona.name);
    }
}

import { SvelteSet } from "svelte/reactivity";

export class Compendium {
    #personas;
    #save;

    constructor(personas, save) {
        this.#personas = new SvelteSet(personas);
        this.#save = save;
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

    get personas() {
        return [...this.#personas];
    }
}

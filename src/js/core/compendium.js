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

    hasEvery(names) {
        return names.every((name) => this.#personas.has(name));
    }

    countOf(names) {
        return names.filter((name) => this.#personas.has(name)).length;
    }

    get personas() {
        return [...this.#personas];
    }
}

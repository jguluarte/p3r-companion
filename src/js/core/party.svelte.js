import { SvelteSet } from "svelte/reactivity";

export class Party {
    #personas = new SvelteSet();

    has(persona) {
        return this.#personas.has(persona.name);
    }

    add(persona) {
        this.#personas.add(persona.name);
    }

    remove(persona) {
        this.#personas.delete(persona.name);
    }
}

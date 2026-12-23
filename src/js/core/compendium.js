import { SvelteSet } from "svelte/reactivity";

export class Compendium {
    #registered;
    #save;

    constructor(registered, save) {
        this.#registered = new SvelteSet(registered);
        this.#save = save;
    }

    has(persona) {
        return this.#registered.has(persona.name);
    }

    register(persona) {
        this.#registered.add(persona.name);
        this.#save();
    }

    unregister(persona) {
        this.#registered.delete(persona.name);
        this.#save();
    }

    get registered() {
        return [...this.#registered];
    }
}

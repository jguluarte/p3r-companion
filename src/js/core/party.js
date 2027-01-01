import { SvelteMap } from "svelte/reactivity";

import { PersonaCopy } from "@js/persona/copy.svelte.js";

export class Party {
    #copies = new SvelteMap();
    #drafts = new SvelteMap();
    #compendium;

    constructor(compendium) {
        this.#compendium = compendium;
    }

    has(persona) {
        if (!this.#compendium.has(persona)) return false;

        return this.#copies.has(persona.name);
    }

    get(persona) {
        if (!this.has(persona)) return;

        return this.#copies.get(persona.name);
    }

    add(persona) {
        this.#copies.set(persona.name, this.#compendium.get(persona));
    }

    remove(persona) {
        this.#copies.delete(persona.name);
        this.dropDraft(persona);
    }

    draftOf(persona) {
        return this.#drafts.get(persona.name);
    }

    startDraft(persona) {
        const { saved } = this.get(persona);

        this.keepDraft(persona, new PersonaCopy(saved));
    }

    keepDraft(persona, draft) {
        this.#drafts.set(persona.name, draft);
    }

    saveDraft(persona) {
        this.#copies.set(persona.name, this.draftOf(persona));
        this.dropDraft(persona);
    }

    dropDraft(persona) {
        this.#drafts.delete(persona.name);
    }
}

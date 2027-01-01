import { SvelteMap, SvelteSet } from "svelte/reactivity";

import { PersonaCopy, PersonaDraft } from "@js/persona/copy.svelte.js";

const totalLevel = (recipe) =>
    recipe.reduce((sum, persona) => sum + persona.level, 0);

const listNames = (recipe) => recipe.map(({ name }) => name);
const joinNames = (recipe) => listNames(recipe).join();

const byTotalLevel = (first, second) =>
    totalLevel(first) - totalLevel(second) ||
    joinNames(first).localeCompare(joinNames(second));

class SketchStorage {
    #key;
    #copies;

    constructor(key) {
        const saved = JSON.parse(localStorage.getItem(key));

        this.#key = key;
        this.#copies = new SvelteMap(saved);
    }

    read({ name }) {
        return this.#copies.get(name);
    }

    write({ name }, copy) {
        this.#copies.set(name, copy.saved);
        this.#store();
    }

    delete({ name }) {
        this.#copies.delete(name);
        this.#store();
    }

    #store() {
        const copies = JSON.stringify([...this.#copies]);

        localStorage.setItem(this.#key, copies);
    }
}

export class Compendium {
    #personas;
    #save;
    #sketch = new SketchStorage("p3r-companion-sketch");
    #drafts = new SketchStorage("p3r-companion-sketch-drafts");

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

        const saved = this.#sketch.read(persona);

        if (!saved) return PersonaCopy.fromDefault(persona);

        return new PersonaCopy(saved);
    }

    register(persona, copy = PersonaCopy.fromDefault(persona)) {
        this.#sketch.write(persona, copy);
        this.#personas.add(persona.name);
        this.#save();
    }

    canUnregister(persona) {
        return this.has(persona) && !this.#ownedDLCPersonas().includes(persona);
    }

    unregister(persona) {
        this.#personas.delete(persona.name);
        this.#sketch.delete(persona);
        this.#drafts.delete(persona);
        this.#save();
    }

    draftOf(persona) {
        const kept = this.#drafts.read(persona);

        return kept && new PersonaDraft(kept);
    }

    startDraft(persona) {
        this.#drafts.write(persona, this.get(persona));
    }

    keepDraft(persona, draft) {
        this.#drafts.write(persona, draft);
    }

    saveDraft(persona) {
        this.register(persona, new PersonaCopy(this.draftOf(persona)));
        this.dropDraft(persona);
    }

    dropDraft(persona) {
        this.#drafts.delete(persona);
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

import { VERSION } from "@constants";
import { Copy } from "@js/persona/copy.svelte.js";

export class Versions {
    #chosen = $state(VERSION.registered);
    #carried = $state();

    #registered;
    #compendium;

    constructor(persona, compendium, { registered = {}, carried = {} } = {}) {
        const { name } = persona;

        this.persona = persona;
        this.#compendium = compendium;
        this.#registered = new Copy(persona, registered[name]);

        if (name in carried) this.#carried = new Copy(persona, carried[name]);
    }

    get registered() {
        const isRegistered = this.#compendium.has(this.persona);

        return isRegistered ? this.#registered : undefined;
    }

    get carried() {
        return this.#carried;
    }

    get copy() {
        const { registered, carried } = this;

        const copies = {
            [VERSION.registered]: registered ?? carried,
            [VERSION.carried]: carried ?? registered,
        };

        return copies[this.#chosen];
    }

    get shown() {
        const { copy, carried } = this;

        if (!copy) return VERSION.default;

        return copy === carried ? VERSION.carried : VERSION.registered;
    }

    toggle(version) {
        this.#chosen = this.shown === version ? VERSION.default : version;
    }

    carry = () => {
        this.#carried = this.copy?.duplicate() ?? new Copy(this.persona);
        this.#chosen = VERSION.carried;
    };

    stopCarrying = () => {
        this.#carried = undefined;
    };
}

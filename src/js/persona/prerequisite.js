import { dlcPackWithId } from "@js/dlc/pack.js";

export function prerequisiteFrom(entry) {
    const [form] = Object.keys(entry);
    const Prerequisite = FORMS[form];

    return new Prerequisite(entry);
}

export class DLCPrerequisite {
    #pack;

    constructor(entry) {
        this.#pack = dlcPackWithId(entry.dlc);
    }

    isMet(game) {
        return game.ownedDLC.has(this.#pack);
    }
}

const FORMS = { dlc: DLCPrerequisite };

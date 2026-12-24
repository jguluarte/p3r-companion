import { dlcPackWithId } from "@js/dlc/pack.js";

export class DLCPrerequisite {
    #pack;

    constructor(entry) {
        this.#pack = dlcPackWithId(entry.dlc);
    }

    isMet(game) {
        return game.ownedDLC.has(this.#pack);
    }
}

const TYPES = { dlc: DLCPrerequisite };

export function prerequisiteFrom(entry) {
    const [type] = Object.keys(entry);
    const Prerequisite = TYPES[type];

    return new Prerequisite(entry);
}

export class DLCPrerequisite {
    #packId;

    constructor(entry) {
        this.#packId = entry.dlc;
    }

    isMet(game) {
        return game.ownedDLC.has(this.#packId);
    }
}

const TYPES = { dlc: DLCPrerequisite };

export function prerequisiteFrom(entry) {
    const [type] = Object.keys(entry);
    const Prerequisite = TYPES[type];

    return new Prerequisite(entry);
}

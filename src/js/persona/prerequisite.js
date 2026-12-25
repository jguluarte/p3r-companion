import { dlcPackWithId } from "@js/dlc/pack.js";

export class DLCPrerequisite {
    #pack;

    constructor(entry) {
        this.#pack = dlcPackWithId(entry.dlc);
    }

    isMet({ ownedDLC }) {
        return ownedDLC.has(this.#pack);
    }
}

class BondPrerequisite {
    #neededRanks;

    constructor(entry) {
        this.#neededRanks = entry.bond.flatMap((bond) => Object.entries(bond));
    }

    isMet({ bondRanks }) {
        const isReached = ([arcana, rank]) => bondRanks.get(arcana) >= rank;

        return this.#neededRanks.every(isReached);
    }
}

const TYPES = { dlc: DLCPrerequisite, bond: BondPrerequisite };

export function prerequisiteFrom(entry) {
    const [type] = Object.keys(entry);
    const Prerequisite = TYPES[type];

    return new Prerequisite(entry);
}

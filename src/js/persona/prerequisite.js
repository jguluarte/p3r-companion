import { ARCANA } from "@constants";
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
    #arcana;
    #neededRank;

    constructor(entry) {
        const [[arcana, rank]] = Object.entries(entry);

        this.#arcana = arcana;
        this.#neededRank = rank;
    }

    isMet({ bondRanks }) {
        return bondRanks.get(this.#arcana) >= this.#neededRank;
    }
}

const everyArcana = Object.values(ARCANA);
const bondTypes = everyArcana.map((arcana) => [arcana, BondPrerequisite]);

const TYPES = { dlc: DLCPrerequisite, ...Object.fromEntries(bondTypes) };

export function prerequisiteFrom(entry) {
    const [type] = Object.keys(entry);
    const Prerequisite = TYPES[type];

    return new Prerequisite(entry);
}

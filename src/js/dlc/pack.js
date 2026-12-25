import jsyaml from "js-yaml";

import * as schema from "@js/dlc/schema.js";

export class DLCPack {
    constructor(data) {
        this.id = data.id;
        this.name = data.name;
    }

    static fromYAML(yaml) {
        return new DLCPack(schema.DLCPack.parse(yaml));
    }
}

const PACKS = new Map();

export function loadDLCPacks(yaml) {
    for (const pack of jsyaml.load(yaml).map(DLCPack.fromYAML)) {
        PACKS.set(pack.id, pack);
    }
}

export function dlcPackWithId(id) {
    const pack = PACKS.get(id);
    if (!pack) throw new UnknownDLCPack(id);

    return pack;
}

export const everyDLCPack = () => [...PACKS.values()];

export class UnknownDLCPack extends Error {
    constructor(id) {
        super(`No DLC pack has the id ${id}`);
    }
}

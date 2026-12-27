import jsyaml from "js-yaml";

import * as schema from "@js/dlc/schema.js";

export class DLC {
    constructor(data) {
        this.id = data.id;
        this.name = data.name;
    }

    static fromYAML(yaml) {
        return new DLC(schema.DLC.parse(yaml));
    }
}

const BY_ID = new Map();

export function loadDLC(yaml) {
    for (const dlc of jsyaml.load(yaml).map(DLC.fromYAML)) {
        BY_ID.set(dlc.id, dlc);
    }
}

export function dlcWithId(id) {
    const dlc = BY_ID.get(id);
    if (!dlc) throw new UnknownDLC(id);

    return dlc;
}

export const everyDLC = () => [...BY_ID.values()];

export class UnknownDLC extends Error {
    constructor(id) {
        super(`No DLC has the id ${id}`);
    }
}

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

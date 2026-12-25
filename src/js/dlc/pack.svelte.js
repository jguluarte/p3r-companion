import jsyaml from "js-yaml";
import dlcPacksYaml from "@data/dlc_packs.yaml?raw";

import { DLCPack } from "@js/dlc/pack.js";

export async function loadDLCPacksFromYAML() {
    const data = jsyaml.load(dlcPacksYaml);

    return new Map(data.map(DLCPack.fromYAML).map((pack) => [pack.id, pack]));
}

import dlcPacksYaml from "@data/dlc_packs.yaml?raw";

import { loadDLCPacks } from "@js/dlc/pack.js";

export function init() {
    loadDLCPacks(dlcPacksYaml);
}

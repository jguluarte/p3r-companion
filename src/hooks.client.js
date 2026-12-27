import dlcYaml from "@data/dlc.yaml?raw";

import { loadDLC } from "@js/dlc/dlc.js";

export function init() {
    loadDLC(dlcYaml);
}

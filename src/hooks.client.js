import arcanaYaml from "@data/arcana.yaml?raw";

import { Arcana } from "@js/arcana/arcana.js";

export function init() {
    Arcana.loadYAML(arcanaYaml);
}

import jsyaml from "js-yaml";
import arcanaYaml from "@data/arcana.yaml?raw";

import { Arcana } from "@js/arcana/arcana.js";

export async function loadArcanaFromYAML() {
    const data = jsyaml.load(arcanaYaml);

    return new Map(data.map(Arcana.fromYAML).map((a) => [a.name, a]));
}

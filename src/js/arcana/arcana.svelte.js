import jsyaml from "js-yaml";
import { SvelteMap } from "svelte/reactivity";
import arcanaYaml from "@data/arcana.yaml?raw";

import { Arcana } from "@js/arcana/arcana.js";

export async function loadArcanaFromYAML() {
    const data = jsyaml.load(arcanaYaml);

    return new SvelteMap(data.map(Arcana.fromYAML).map((a) => [a.name, a]));
}

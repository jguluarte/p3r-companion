import personasYaml from "@data/personas.yaml?raw";

import { Persona } from "@js/persona/persona.js";
import { SlugMap } from "@js/slug_map.svelte.js";

export async function loadPersonasFromYAML() {
    return new SlugMap(Persona.everyFromYAML(personasYaml));
}

import personasYaml from "@data/personas.yaml?raw";

import { Persona } from "@js/persona/persona.js";
import { MapByName } from "@js/map_by_name.svelte.js";

export async function loadPersonasFromYAML() {
    return new MapByName(Persona.everyFromYAML(personasYaml));
}

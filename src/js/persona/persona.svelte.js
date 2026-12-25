import personasYaml from "@data/personas.yaml?raw";

import { Persona } from "@js/persona/persona.js";

export async function loadPersonasFromYAML() {
    const personas = Persona.everyFromYAML(personasYaml);

    return new Map(personas.map((p) => [p.name, p]));
}

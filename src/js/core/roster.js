export class UnknownPersona extends Error {
    constructor(name) {
        super(`"${name}" is not a Persona`);
    }
}

export class Roster {
    #personas = new Map();

    load(personas) {
        for (const persona of personas) {
            this.#personas.set(persona.name, persona);
        }
    }

    get personas() {
        return [...this.#personas.values()];
    }

    persona(name) {
        const persona = this.#personas.get(name);

        if (!persona) throw new UnknownPersona(name);

        return persona;
    }
}

export const roster = new Roster();

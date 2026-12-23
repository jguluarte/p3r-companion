import jsyaml from "js-yaml";
import personasYaml from "@data/personas.yaml?raw";
import { SvelteSet } from "svelte/reactivity";

import * as schema from "@js/schema.js";
import { TIME_OF_DAY } from "@constants";
import { Persona } from "@js/persona/persona.js";

const FIRST_DAY = new Date(2009, 3, 8);
const LAST_DAY = new Date(2010, 2, 4);

export class DateOutsideSchedule extends Error {
    constructor(date) {
        super(`${date.toDateString()} is outside the schedule`);
    }
}

export class UnknownPersona extends Error {
    constructor(name) {
        super(`No Persona is named ${name}`);
    }
}

export class UnknownTimeOfDay extends Error {
    constructor(timeOfDay) {
        super(`"${timeOfDay}" is not a time of day`);
    }
}

class Device {
    static #key = "p3r-companion";

    static read() {
        const saved = JSON.parse(localStorage.getItem(Device.#key));

        return schema.Save.parse(saved ?? {});
    }

    static write(save) {
        localStorage.setItem(Device.#key, JSON.stringify(save));
    }
}

export class Game {
    #date = $state(new Date(2009, 3, 18));
    #timeOfDay = $state(TIME_OF_DAY.evening);
    #registered;

    constructor(personas = [], registered = []) {
        this.personas = personas.map((yaml) => Persona.fromYAML(yaml, this));
        this.#registered = new SvelteSet(registered);
    }

    static load() {
        const { registered } = Device.read();

        return new Game(jsyaml.load(personasYaml), registered);
    }

    persona(name) {
        const persona = this.personas.find((p) => p.name === name);

        if (!persona) throw new UnknownPersona(name);

        return persona;
    }

    isRegistered(persona) {
        return this.#registered.has(persona.name);
    }

    register(persona) {
        this.#registered.add(persona.name);
        this.#save();
    }

    unregister(persona) {
        this.#registered.delete(persona.name);
        this.#save();
    }

    #save() {
        Device.write({ registered: [...this.#registered] });
    }

    get date() {
        return this.#date;
    }

    set date(date) {
        const isInSchedule = date >= FIRST_DAY && date <= LAST_DAY;

        if (!isInSchedule) throw new DateOutsideSchedule(date);

        this.#date = date;
    }

    get timeOfDay() {
        return this.#timeOfDay;
    }

    set timeOfDay(timeOfDay) {
        const isKnown = Object.values(TIME_OF_DAY).includes(timeOfDay);

        if (!isKnown) throw new UnknownTimeOfDay(timeOfDay);

        this.#timeOfDay = timeOfDay;
    }
}

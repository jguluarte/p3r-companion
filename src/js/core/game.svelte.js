import jsyaml from "js-yaml";
import personasYaml from "@data/personas.yaml?raw";

import * as schema from "./schema.js";
import { TIME_OF_DAY } from "@constants";
import { Compendium } from "./compendium.js";
import { Persona } from "@js/persona/persona.js";

const FIRST_DAY = new Date(2009, 3, 8);
const LAST_DAY = new Date(2010, 2, 4);

export class UnknownPersona extends Error {
    constructor(name) {
        super(`"${name}" is not a Persona`);
    }
}

export class DateOutsideSchedule extends Error {
    constructor(date) {
        super(`${date.toDateString()} is outside the schedule`);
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

    constructor(personas, registered) {
        this.personas = personas;
        this.compendium = new Compendium(registered, this.#save);
    }

    static load() {
        const personas = jsyaml.load(personasYaml).map(Persona.fromYAML);
        const { registered } = Device.read();

        return new Game(personas, registered);
    }

    #save = () => Device.write({ registered: this.compendium.registered });

    persona(name) {
        const persona = this.personas.find((p) => p.name === name);

        if (!persona) throw new UnknownPersona(name);

        return persona;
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

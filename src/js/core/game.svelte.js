import jsyaml from "js-yaml";
import personasYaml from "@data/personas.yaml?raw";

import { TIME_OF_DAY } from "@constants";
import { Compendium } from "./compendium.js";
import { Device, Account } from "./storage.js";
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

const isSameSave = (save, other) => {
    if (!save || !other) return false;

    const registered = new Set(save.registered);

    return registered.symmetricDifference(new Set(other.registered)).size === 0;
};

const isConflict = (deviceSave, accountSave) => {
    return deviceSave && accountSave && !isSameSave(deviceSave, accountSave);
};

export class Game {
    #date = $state(new Date(2009, 3, 18));
    #timeOfDay = $state(TIME_OF_DAY.evening);

    #account;

    constructor(personas, registered, account) {
        this.personas = personas;
        this.compendium = new Compendium(registered, this.#save);
        this.#account = account;
    }

    static new() {
        return new Game(Game.#everyPersona());
    }

    static async load() {
        const personas = Game.#everyPersona();
        const deviceSave = Device.read();
        const account = await Account.connect();
        const accountSave = account?.saved;

        if (isConflict(deviceSave, accountSave)) {
            return new Game(personas, deviceSave.registered);
        }

        const save = deviceSave ?? accountSave;
        const game = new Game(personas, save?.registered, account);

        if (save) game.#keep(save);

        return game;
    }

    static #everyPersona() {
        return jsyaml.load(personasYaml).map(Persona.fromYAML);
    }

    #keep(save) {
        if (!isSameSave(Device.read(), save)) Device.write(save);
        if (!isSameSave(this.#account?.saved, save)) this.#account?.write(save);
    }

    #save = () => {
        const save = {
            registered: this.compendium.registered,
            savedAt: new Date().toISOString(),
        };

        Device.write(save);
        this.#account?.write(save);
    };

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

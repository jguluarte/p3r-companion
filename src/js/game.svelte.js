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

export class AccountUnreachable extends Error {
    constructor() {
        super("The account answered only from this device's cache");
    }
}

class Device {
    static #key = "p3r-companion";

    static read() {
        const saved = JSON.parse(localStorage.getItem(Device.#key));

        return schema.DeviceSave.parse(saved ?? {});
    }

    static write(save) {
        localStorage.setItem(Device.#key, JSON.stringify(save));
    }
}

class Account {
    static #name = "p3r-companion";

    #document;
    #lastWrite = Promise.resolve();

    constructor(document) {
        this.#document = document;
    }

    static async connect(claude) {
        const [db, user] = await Promise.all([
            claude?.use("db"),
            claude?.use("user"),
        ]);

        if (!db || !user) return null;

        const id = await user.id();

        return new Account(db.doc(`data/users/${id}/${Account.#name}`));
    }

    async read() {
        const snapshot = await this.#document.get();

        if (snapshot.metadata.fromCache) throw new AccountUnreachable();

        return Account.#saveIn(snapshot);
    }

    watch(take) {
        this.#document.onSnapshot((snapshot) => {
            if (!snapshot.metadata.fromCache) take(Account.#saveIn(snapshot));
        });
    }

    write(save) {
        const write = () => this.#document.set(save);

        this.#lastWrite = this.#lastWrite.then(write, write);

        return this.#lastWrite;
    }

    static #saveIn(snapshot) {
        return schema.Save.parse(snapshot.exists ? snapshot.data() : {});
    }
}

export class Game {
    #date = $state(new Date(2009, 3, 18));
    #timeOfDay = $state(TIME_OF_DAY.evening);

    #registered;
    #checkedOff;
    #savedAt;
    #agreedAt;
    #account = null;

    constructor(personas = [], save = schema.DeviceSave.parse({})) {
        this.personas = personas.map((yaml) => Persona.fromYAML(yaml, this));

        this.#registered = new SvelteSet(save.registered);
        this.#checkedOff = new SvelteSet(save.checkedOff);
        this.#savedAt = save.savedAt;
        this.#agreedAt = save.agreedAt;
    }

    static load(claude) {
        const game = new Game(jsyaml.load(personasYaml), Device.read());

        game.connected = game.#connect(claude);

        return game;
    }

    async #connect(claude) {
        const account = await Account.connect(claude);

        if (!account) return;

        const theirs = await account.read();

        if (this.#haveBothChanged(theirs)) return;

        this.#account = account;
        this.#catchUp(theirs);

        account.watch((save) => {
            if (save.savedAt > this.#savedAt) this.#take(save);
        });
    }

    #haveBothChanged(theirs) {
        const isSameSave = theirs.savedAt === this.#savedAt;
        const hasDeviceChanged = this.#savedAt !== this.#agreedAt;
        const hasAccountChanged = theirs.savedAt !== this.#agreedAt;

        return !isSameSave && hasDeviceChanged && hasAccountChanged;
    }

    #catchUp(theirs) {
        if (theirs.savedAt === this.#savedAt) this.#agree(theirs.savedAt);
        else if (theirs.savedAt === this.#agreedAt) this.#send();
        else this.#take(theirs);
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

    isCheckedOff(line) {
        return this.#checkedOff.has(line.id);
    }

    checkOff(line) {
        this.#checkedOff.add(line.id);
        this.#save();
    }

    uncheck(line) {
        this.#checkedOff.delete(line.id);
        this.#save();
    }

    #save() {
        this.#savedAt = Date.now();
        this.#store();

        if (this.#account) this.#send();
    }

    async #send() {
        const save = this.#progress;

        await this.#account.write(save);
        this.#agree(save.savedAt);
    }

    #take(save) {
        this.#registered.clear();
        for (const name of save.registered) this.#registered.add(name);

        this.#checkedOff.clear();
        for (const id of save.checkedOff) this.#checkedOff.add(id);

        this.#savedAt = save.savedAt;
        this.#agree(save.savedAt);
    }

    #agree(savedAt) {
        this.#agreedAt = savedAt;
        this.#store();
    }

    #store() {
        Device.write({ ...this.#progress, agreedAt: this.#agreedAt });
    }

    get #progress() {
        return {
            registered: [...this.#registered],
            checkedOff: [...this.#checkedOff],
            savedAt: this.#savedAt,
        };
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

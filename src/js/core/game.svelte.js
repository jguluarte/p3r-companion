import jsyaml from "js-yaml";
import scheduleYaml from "@data/schedule.yaml?raw";
import socialBondsYaml from "@data/social_bonds.yaml?raw";

import { now } from "@js/utils.js";
import { TIME_OF_DAY } from "@constants";
import { Compendium } from "./compendium.js";
import { Activities } from "./activities.js";
import { Device, Account } from "./storage.js";
import { OwnedDLC } from "./owned_dlc.js";
import { roster, UnknownPersona } from "./roster.js";
import { NormalFusion } from "@js/fusion/fusion.js";
import { Timeline } from "@js/schedule/timeline.js";
import { SocialBond } from "@js/social_bond/social_bond.js";

const FIRST_DAY = new Date(2009, 3, 8);
const LAST_DAY = new Date(2010, 2, 4);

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

const isSameSet = (list, other) => {
    return new Set(list).symmetricDifference(new Set(other)).size === 0;
};

const isSameSave = (save, other) => {
    const isSameCompendium = isSameSet(save.persona, other.persona);
    const isSameCompleted = isSameSet(save.log, other.log);
    const isSameOwnedDLC = isSameSet(save.owned_dlc, other.owned_dlc);

    return isSameCompendium && isSameCompleted && isSameOwnedDLC;
};

const isConflict = (deviceSave, accountSave) => {
    return deviceSave && accountSave && !isSameSave(deviceSave, accountSave);
};

export class Conflict {
    #account;

    constructor(deviceSave, account) {
        this.deviceSave = deviceSave;
        this.accountSave = account.saved;
        this.#account = account;
    }

    async resolve(save) {
        Device.write(save);
        await this.#account.write(save);
    }
}

export class Game {
    #date = $state(new Date(2009, 3, 18));
    #timeOfDay = $state(TIME_OF_DAY.evening);

    #account;

    availablePersonas = $derived(
        this.personas.filter((persona) => this.#isAvailable(persona)),
    );

    constructor(
        personas = [],
        save,
        account,
        conflict = null,
        timeline = new Timeline([]),
        socialBonds = [],
    ) {
        const fusable = personas.filter((persona) => !persona.isDLC);

        this.personas = personas;
        this.timeline = timeline;
        this.socialBonds = socialBonds;
        this.compendium = new Compendium(save?.persona, this.#save);
        this.activities = new Activities(save?.log, this.#save);
        this.ownedDLC = new OwnedDLC(save?.owned_dlc);
        this.normalFusion = new NormalFusion(fusable);
        this.#account = account;
        this.conflict = conflict;
    }

    static new() {
        return Game.#fromData();
    }

    static async load() {
        const deviceSave = Device.read();
        const account = await Account.connect();
        const accountSave = account?.saved;

        if (isConflict(deviceSave, accountSave)) {
            const conflict = new Conflict(deviceSave, account);

            return Game.#fromData(deviceSave, null, conflict);
        }

        if (!deviceSave && accountSave) Device.write(accountSave);
        if (deviceSave && !accountSave) account?.write(deviceSave);

        const save = deviceSave ?? accountSave;

        return Game.#fromData(save, account);
    }

    static #fromData(save, account, conflict) {
        const personas = roster.personas;
        const timeline = Timeline.fromYAML(jsyaml.load(scheduleYaml));
        const socialBonds = SocialBond.everyFromYAML(
            socialBondsYaml,
            timeline.activities,
        );

        return new Game(
            personas,
            save,
            account,
            conflict,
            timeline,
            socialBonds,
        );
    }

    #save = () => {
        const save = {
            persona: this.compendium.registered,
            log: this.activities.ids,
            owned_dlc: this.ownedDLC.ids,
            last_modified: now(),
        };

        Device.write(save);
        this.#account?.write(save);
    };

    persona(name) {
        const persona = this.personas.find((p) => p.name === name);

        if (!persona) throw new UnknownPersona(name);

        return persona;
    }

    #isAvailable(persona) {
        const isOwned = !persona.isDLC || this.ownedDLC.has(persona.dlcPack);
        const isUnlocked = this.#isUnlocked(persona);

        return isOwned && isUnlocked;
    }

    #isUnlocked(persona) {
        const bond = this.#bondRewarding(persona);

        const isHeldByBond = bond !== undefined && !this.#isMaxed(bond);
        const isHeldByUnlock = persona.unlock !== null;

        return !isHeldByBond && !isHeldByUnlock;
    }

    #bondRewarding(persona) {
        return this.socialBonds.find(
            (bond) => bond.reward.persona === persona.name,
        );
    }

    #isMaxed(bond) {
        return this.activities.rankOf(bond) === SocialBond.MAX_RANK;
    }

    get formedSocialBonds() {
        const isFormed = (bond) => this.activities.rankOf(bond) >= 1;

        return this.socialBonds.filter(isFormed);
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

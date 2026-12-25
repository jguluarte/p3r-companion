import { now } from "@js/utils.js";
import { TIME_OF_DAY } from "@constants";
import { OwnedDLC } from "./owned_dlc.js";
import { Compendium } from "./compendium.js";
import { Activities } from "./activities.js";
import { Device, Account } from "./storage.js";
import { everyDLCPack, dlcPackWithId } from "@js/dlc/pack.js";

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

const byArcana = ({ arcana }) => arcana;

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
    #shouldShowBondRewards;

    #account;
    #rankUpsByArcana;

    constructor({ personas = [], bondRankUps, save, account, conflict } = {}) {
        this.dlcPacks = everyDLCPack();
        this.#rankUpsByArcana = Map.groupBy(bondRankUps ?? [], byArcana);
        this.compendium = new Compendium(save?.persona, this.#save);
        this.activities = new Activities(save?.log, this.#save);
        this.dlc = new OwnedDLC(save?.owned_dlc, this.#save);
        this.#shouldShowBondRewards = $state(save?.show_bond_rewards ?? false);
        this.#account = account;
        this.conflict = conflict ?? null;

        this.personas = $derived(personas.filter(this.hasMetPrerequisites));
    }

    static async load({ personas, bondRankUps } = {}) {
        const deviceSave = Device.read();
        const account = await Account.connect();
        const accountSave = account?.saved;

        if (isConflict(deviceSave, accountSave)) {
            const conflict = new Conflict(deviceSave, account);

            return new Game({
                personas,
                bondRankUps,
                save: deviceSave,
                conflict,
            });
        }

        if (!deviceSave && accountSave) Device.write(accountSave);
        if (deviceSave && !accountSave) account?.write(deviceSave);

        const save = deviceSave ?? accountSave;

        return new Game({ personas, bondRankUps, save, account });
    }

    #save = () => {
        const save = {
            persona: this.compendium.registered,
            log: this.activities.ids,
            owned_dlc: this.dlc.ids,
            show_bond_rewards: this.shouldShowBondRewards,
            last_modified: now(),
        };

        Device.write(save);
        this.#account?.write(save);
    };

    bond(arcana) {
        const rankUps = this.#rankUpsByArcana.get(arcana) ?? [];

        return this.activities.bondRank(rankUps);
    }

    hasDLC = (id) => this.dlc.has(dlcPackWithId(id));

    hasCompletedActivity = (ids) => {
        const log = this.activities.ids;

        return ids.every((id) => log.includes(id));
    };

    checkBonds = (ranks) => {
        const isReached = ([arcana, rank]) => this.bond(arcana) >= rank;

        return Object.entries(ranks).every(isReached);
    };

    #meets = {
        dlc: this.hasDLC,
        activity: this.hasCompletedActivity,
        bonds: this.checkBonds,
    };

    hasMetPrerequisites = (persona) => {
        const isMet = ([type, need]) => this.#meets[type](need);

        return Object.entries(persona.prerequisites).every(isMet);
    };

    unmetPrerequisites = (persona) => {
        const isUnmet = ([type, need]) => !this.#meets[type](need);
        const unmet = Object.entries(persona.prerequisites).filter(isUnmet);

        return Object.fromEntries(unmet);
    };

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

    get shouldShowBondRewards() {
        return this.#shouldShowBondRewards;
    }

    set shouldShowBondRewards(shouldShow) {
        this.#shouldShowBondRewards = shouldShow;
        this.#save();
    }
}

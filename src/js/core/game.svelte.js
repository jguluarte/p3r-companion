import { now } from "@js/utils.js";
import { OwnedDLC } from "./owned_dlc.js";
import { Compendium } from "./compendium.js";
import { Activities } from "./activities.js";
import { Device, Account } from "./storage.js";
import { ARCANA, TIME_OF_DAY } from "@constants";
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

    #account;
    #everyPersona;
    #rankUpsByArcana;

    bondRanks = $derived.by(() => {
        const ranks = new Map();

        for (const arcana of Object.values(ARCANA)) {
            const rankUps = this.#rankUpsByArcana.get(arcana) ?? [];

            ranks.set(arcana, this.activities.bondRank(rankUps));
        }

        return ranks;
    });

    personas = $derived([
        ...this.#everyPersona.values().filter(this.#isAvailable),
    ]);

    constructor({ personas, bondRankUps, save, account, conflict } = {}) {
        this.#everyPersona = personas ?? new Map();
        this.dlcPacks = everyDLCPack();
        this.#rankUpsByArcana = Map.groupBy(bondRankUps ?? [], byArcana);
        this.compendium = new Compendium(save?.persona, this.#save);
        this.activities = new Activities(save?.log, this.#save);
        this.ownedDLC = new OwnedDLC(save?.owned_dlc, this.#save);
        this.#account = account;
        this.conflict = conflict ?? null;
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
            owned_dlc: this.ownedDLC.ids,
            last_modified: now(),
        };

        Device.write(save);
        this.#account?.write(save);
    };

    #isOwned = (dlc) => this.ownedDLC.has(dlcPackWithId(dlc));

    #isReached = ([arcana, rank]) => this.bondRanks.get(arcana) >= rank;

    #isAvailable = (persona) => {
        if (!persona.hasPrerequisites) return true;

        const { dlc, ...neededRanks } = persona.prerequisites;

        if (dlc && !this.#isOwned(dlc)) return false;

        return Object.entries(neededRanks).every(this.#isReached);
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
}

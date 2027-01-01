import { now } from "@js/utils.js";
import { MIN_LEVEL } from "@constants";
import * as schema from "./schema.js";
import { OwnedDLC } from "./owned_dlc.svelte.js";
import { Compendium } from "./compendium.js";
import { Activities } from "./activities.js";
import { SvelteSet } from "svelte/reactivity";

// A save stored by an earlier version of the page names its fields
// registered, completed and savedAt
const parseSave = ({ registered, completed, savedAt, ...save }) => {
    return schema.Save.parse({
        persona: registered,
        log: completed,
        last_modified: savedAt,
        ...save,
    });
};

const isSameSet = (list, other) => {
    return new Set(list).symmetricDifference(new Set(other)).size === 0;
};

const hasAllDLC = (save) => save.has_all_dlc ?? false;

const playerLevel = (save) => save?.player_level ?? MIN_LEVEL;

const isSameSave = (save, other) => {
    const isSameCompendium = isSameSet(save.persona, other.persona);
    const isSameCompleted = isSameSet(save.log, other.log);
    const isSameGiven = isSameSet(save.given_answers, other.given_answers);
    const isSameOwnedDLC =
        isSameSet(save.owned_dlc, other.owned_dlc) &&
        hasAllDLC(save) === hasAllDLC(other);
    const isSameLevel = playerLevel(save) === playerLevel(other);

    return (
        isSameCompendium &&
        isSameCompleted &&
        isSameGiven &&
        isSameOwnedDLC &&
        isSameLevel
    );
};

const HOUR = 60 * 60 * 1000;

const lastModified = (save) => new Date(save.last_modified);

const timeApart = (save, other) => {
    return Math.abs(lastModified(save) - lastModified(other));
};

const isNewer = (save, other) => {
    if (!save) return false;
    if (!other) return true;

    return lastModified(save) > lastModified(other);
};

const isConflict = (deviceSave, accountSave) => {
    if (!deviceSave || !accountSave) return false;
    if (isSameSave(deviceSave, accountSave)) return false;

    return timeApart(deviceSave, accountSave) > HOUR;
};

export class Device {
    static #key = "p3r-companion";

    read() {
        const saved = JSON.parse(localStorage.getItem(Device.#key));

        return saved ? parseSave(saved) : null;
    }

    write(save) {
        localStorage.setItem(Device.#key, JSON.stringify(save));
    }
}

export class Account {
    static #name = "p3r-companion";
    static #timeLimit = 10_000;

    #document;
    #snapshot;
    #latest;
    #seen = new SvelteSet();
    #lastWrite = Promise.resolve();

    constructor(document, snapshot) {
        this.#document = document;
        this.#snapshot = snapshot;
        this.markSaveAsSeen();
    }

    static async connect() {
        let timer;

        const answered = Account.#open().catch(() => null);

        const timeUp = new Promise((resolve) => {
            timer = setTimeout(() => resolve(null), Account.#timeLimit);
        });

        try {
            return await Promise.race([answered, timeUp]);
        } finally {
            clearTimeout(timer);
        }
    }

    static async #open() {
        const document = await Account.#playerDocument();

        if (!document) return null;

        return new Account(document, await Account.#read(document));
    }

    static async #read(document) {
        const snapshot = await document.get();

        if (snapshot.metadata.fromCache) {
            throw new Error("The account answered from its cache");
        }

        return snapshot;
    }

    static async #playerDocument() {
        if (!window.claude) return null;

        const [db, user] = await Promise.all([
            window.claude.use("db"),
            window.claude.use("user"),
        ]);

        if (!db || !user) return null;

        const id = await user.id();

        return db.doc(`data/users/${id}/${Account.#name}`);
    }

    get saved() {
        return this.#snapshot.exists ? parseSave(this.#snapshot.data()) : null;
    }

    get hasUnseenSave() {
        if (!this.#snapshot.exists) return false;

        return !this.#seen.has(this.#snapshot.data().last_modified);
    }

    markSaveAsSeen() {
        this.#seen.add(this.#snapshot.data()?.last_modified);
    }

    write(save) {
        const send = () => this.#send(save);

        this.#latest = save;
        this.#lastWrite = this.#lastWrite.then(send).catch(console.error);

        return this.#lastWrite;
    }

    async #send(save) {
        if (save !== this.#latest) return;

        this.#snapshot = await Account.#read(this.#document);

        if (this.hasUnseenSave) return;

        this.#seen.add(save.last_modified);
        await this.#document.set(save);
    }
}

export class Conflict {
    #account;

    constructor(deviceSave, account) {
        this.deviceSave = deviceSave;
        this.accountSave = account.saved;
        this.#account = account;
    }

    async resolve(save) {
        new Device().write(save);

        this.#account.markSaveAsSeen();
        await this.#account.write(save);
    }
}

export class GivenAnswers {
    #ids;
    #save;

    constructor(ids, save) {
        this.#ids = new SvelteSet(ids);
        this.#save = save;
    }

    isGiven(answer) {
        return this.#ids.has(answer.id);
    }

    give(answer) {
        this.#ids.add(answer.id);
        this.#save();
    }

    ungive(answer) {
        this.#ids.delete(answer.id);
        this.#save();
    }

    get ids() {
        return [...this.#ids];
    }
}

export class Player {
    #level;
    #save;

    constructor(saved, save) {
        this.#level = $state(playerLevel(saved));
        this.#save = save;
    }

    get level() {
        return this.#level;
    }

    set level(level) {
        this.#level = level;
        this.#save();
    }

    get saved() {
        return { player_level: this.#level };
    }
}

export class SpoilerSettings {
    #shouldShowAll;
    #shouldShowAllPersonas;
    #shouldShowAllSocial;
    #shouldShowBondRewards;
    #shouldShowDLCPersonas;
    #save;

    constructor(saved, save) {
        this.#shouldShowAll = $state(saved?.show_all ?? false);
        this.#shouldShowAllPersonas = $state(saved?.show_all_personas ?? false);
        this.#shouldShowAllSocial = $state(saved?.show_all_social ?? false);
        this.#shouldShowBondRewards = $state(saved?.show_bond_rewards ?? false);
        this.#shouldShowDLCPersonas = $state(saved?.show_dlc_personas ?? false);
        this.#save = save;
    }

    get shouldShowAll() {
        return this.#shouldShowAll;
    }

    set shouldShowAll(shouldShow) {
        this.#shouldShowAll = shouldShow;
        this.#save();
    }

    get shouldShowAllPersonas() {
        return this.#shouldShowAll || this.#shouldShowAllPersonas;
    }

    set shouldShowAllPersonas(shouldShow) {
        this.#shouldShowAllPersonas = shouldShow;
        this.#save();
    }

    get shouldShowAllSocial() {
        return this.#shouldShowAll || this.#shouldShowAllSocial;
    }

    set shouldShowAllSocial(shouldShow) {
        this.#shouldShowAllSocial = shouldShow;
        this.#save();
    }

    get shouldShowBondRewards() {
        return this.#shouldShowAll || this.#shouldShowBondRewards;
    }

    set shouldShowBondRewards(shouldShow) {
        this.#shouldShowBondRewards = shouldShow;
        this.#save();
    }

    get shouldShowDLCPersonas() {
        return this.#shouldShowDLCPersonas;
    }

    set shouldShowDLCPersonas(shouldShow) {
        this.#shouldShowDLCPersonas = shouldShow;
        this.#save();
    }

    get saved() {
        return {
            show_all: this.#shouldShowAll,
            show_all_personas: this.#shouldShowAllPersonas,
            show_all_social: this.#shouldShowAllSocial,
            show_bond_rewards: this.#shouldShowBondRewards,
            show_dlc_personas: this.#shouldShowDLCPersonas,
        };
    }
}

export class Settings {
    #shouldShowCompleted;
    #save;

    constructor(saved, save) {
        this.#shouldShowCompleted = $state(saved?.show_completed ?? false);
        this.spoilers = new SpoilerSettings(saved, save);
        this.#save = save;
    }

    get shouldShowCompleted() {
        return this.#shouldShowCompleted;
    }

    set shouldShowCompleted(shouldShow) {
        this.#shouldShowCompleted = shouldShow;
        this.#save();
    }

    get saved() {
        return {
            show_completed: this.#shouldShowCompleted,
            ...this.spoilers.saved,
        };
    }
}

export class SaveFile {
    #lastSaved;

    #device;
    #account;

    constructor({ save, device, account, conflict } = {}) {
        const personas = save?.persona ?? ["Orpheus"];

        this.compendium = new Compendium(personas, this.#write);
        this.activities = new Activities(save?.log, this.#write);
        this.answers = new GivenAnswers(save?.given_answers, this.#write);
        this.dlc = new OwnedDLC(save, this.#write);
        this.player = new Player(save, this.#write);
        this.settings = new Settings(save, this.#write);
        this.#lastSaved = $state(save?.last_modified);
        this.#device = device;
        this.#account = account;
        this.conflict = $state(conflict ?? null);
    }

    static async load() {
        const device = new Device();
        const deviceSave = device.read();
        const account = await Account.connect();
        const accountSave = account?.saved;

        if (isConflict(deviceSave, accountSave)) {
            const conflict = new Conflict(deviceSave, account);

            return new SaveFile({ save: deviceSave, device, conflict });
        }

        const isAccountNewer = isNewer(accountSave, deviceSave);
        const isDeviceNewer = isNewer(deviceSave, accountSave);

        if (isAccountNewer) device.write(accountSave);
        if (isDeviceNewer) account?.write(deviceSave);

        const save = isAccountNewer ? accountSave : deviceSave;

        return new SaveFile({ save, device, account });
    }

    #write = () => {
        const save = {
            persona: this.compendium.personas,
            log: this.activities.ids,
            given_answers: this.answers.ids,
            ...this.dlc.saved,
            ...this.player.saved,
            ...this.settings.saved,
            last_modified: now(),
        };

        this.#device?.write(save);
        this.#writeToAccount(save);

        this.#lastSaved = save.last_modified;
    };

    async #writeToAccount(save) {
        if (!this.#account) return;

        await this.#account.write(save);

        if (this.#account.hasUnseenSave) {
            this.conflict = new Conflict(this.#device.read(), this.#account);
        }
    }

    get lastSaved() {
        return this.#lastSaved;
    }
}

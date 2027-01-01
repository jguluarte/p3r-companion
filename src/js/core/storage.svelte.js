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

const isUnchanged = (save, sharedSave) => {
    return save.last_modified === sharedSave?.last_modified;
};

const isNewer = (save, other, sharedSave) => {
    if (!save) return false;
    if (!other) return true;
    if (isUnchanged(save, sharedSave)) return false;
    if (isUnchanged(other, sharedSave)) return true;

    return lastModified(save) > lastModified(other);
};

const isConflict = (deviceSave, accountSave, sharedSave) => {
    if (!deviceSave || !accountSave) return false;
    if (isSameSave(deviceSave, accountSave)) return false;
    if (isUnchanged(deviceSave, sharedSave)) return false;
    if (isUnchanged(accountSave, sharedSave)) return false;
    if (sharedSave) return true;

    return timeApart(deviceSave, accountSave) > HOUR;
};

export class Device {
    static #key = "p3r-companion";
    static #sharedKey = "p3r-companion-shared";

    static #read(key) {
        const saved = JSON.parse(localStorage.getItem(key));

        return saved ? parseSave(saved) : null;
    }

    read() {
        return Device.#read(Device.#key);
    }

    readShared() {
        return Device.#read(Device.#sharedKey);
    }

    write(save, sharedSave = null) {
        localStorage.setItem(Device.#key, JSON.stringify(save));
        localStorage.setItem(Device.#sharedKey, JSON.stringify(sharedSave));
    }
}

export class Account {
    static #name = "p3r-companion";
    static #timeLimit = 10_000;

    #document;
    #rawSave;
    #latest;
    #seen = new SvelteSet();
    #lastWrite = Promise.resolve();

    constructor(document, rawSave) {
        this.#document = document;
        this.#rawSave = rawSave;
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

        return snapshot.exists ? snapshot.data() : null;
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
        return this.#rawSave ? parseSave(this.#rawSave) : null;
    }

    get hasUnseenSave() {
        if (!this.#rawSave) return false;

        return !this.#seen.has(this.#rawSave.last_modified);
    }

    markSaveAsSeen() {
        this.#seen.add(this.#rawSave?.last_modified);
    }

    write(save) {
        const send = () => this.#send(save);

        this.#latest = save;
        this.#lastWrite = this.#lastWrite.then(send).catch(console.error);

        return this.#lastWrite;
    }

    async #send(save) {
        if (save !== this.#latest) return;

        this.#rawSave = await Account.#read(this.#document);

        if (this.hasUnseenSave) return;

        this.#seen.add(save.last_modified);
        await this.#document.set(save);
        this.#rawSave = save;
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
        new Device().write(save, this.accountSave);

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
    #save;
    #sharedSave;

    #device;
    #account;

    constructor({ save, sharedSave, device, account, conflict } = {}) {
        const personas = save?.persona ?? ["Orpheus"];

        this.compendium = new Compendium(personas, this.#write);
        this.activities = new Activities(save?.log, this.#write);
        this.answers = new GivenAnswers(save?.given_answers, this.#write);
        this.dlc = new OwnedDLC(save, this.#write);
        this.player = new Player(save, this.#write);
        this.settings = new Settings(save, this.#write);
        this.#save = $state.raw(save);
        this.#sharedSave = sharedSave;
        this.#device = device;
        this.#account = account;
        this.conflict = $state(conflict ?? null);
    }

    static async load() {
        const account = await Account.connect();
        const device = new Device();
        const deviceSave = device.read();
        const sharedSave = device.readShared();

        if (!account) {
            return new SaveFile({ save: deviceSave, sharedSave, device });
        }

        const accountSave = account.saved;

        if (isConflict(deviceSave, accountSave, sharedSave)) {
            const conflict = new Conflict(deviceSave, account);

            return new SaveFile({
                save: deviceSave,
                sharedSave,
                device,
                conflict,
            });
        }

        const isAccountNewer = isNewer(accountSave, deviceSave, sharedSave);
        const isDeviceNewer = isNewer(deviceSave, accountSave, sharedSave);
        const save = isAccountNewer ? accountSave : deviceSave;

        const saveFile = new SaveFile({
            save,
            sharedSave: accountSave,
            device,
            account,
        });

        if (save) device.write(save, accountSave);
        if (isDeviceNewer) saveFile.#writeToAccount();

        return saveFile;
    }

    #write = () => {
        this.#save = {
            persona: this.compendium.personas,
            log: this.activities.ids,
            given_answers: this.answers.ids,
            ...this.dlc.saved,
            ...this.player.saved,
            ...this.settings.saved,
            last_modified: now(),
        };

        this.#device?.write(this.#save, this.#sharedSave);
        this.#writeToAccount();
    };

    async #writeToAccount() {
        if (!this.#account) return;

        await this.#account.write(this.#save);

        if (this.#account.hasUnseenSave) {
            this.conflict = new Conflict(this.#save, this.#account);
            return;
        }

        this.#sharedSave = this.#account.saved;
        this.#device.write(this.#save, this.#sharedSave);
    }

    get lastSaved() {
        return this.#save?.last_modified;
    }
}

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

const lastModified = (save) => new Date(save.last_modified);

const hasChange = (save, refreshTimestamp) => {
    return save.last_modified !== refreshTimestamp;
};

const isNewer = (local, cloud, refreshTimestamp) => {
    if (!local) return false;
    if (!cloud) return true;
    if (!hasChange(local, refreshTimestamp)) return false;
    if (!hasChange(cloud, refreshTimestamp)) return true;

    return lastModified(local) > lastModified(cloud);
};

const hasConflict = (local, cloud, refreshTimestamp) => {
    if (!local || !cloud) return false;
    if (!hasChange(local, refreshTimestamp)) return false;
    if (!hasChange(cloud, refreshTimestamp)) return false;

    return !isSameSave(local, cloud);
};

export class Device {
    static #key = "p3r-companion";
    static #refreshKey = "p3r-companion-refresh-timestamp";

    constructor() {
        const refreshTimestamp = localStorage.getItem(Device.#refreshKey);

        this.refreshTimestamp = JSON.parse(refreshTimestamp);
    }

    read() {
        const saved = JSON.parse(localStorage.getItem(Device.#key));

        return saved ? parseSave(saved) : null;
    }

    refresh(save, cloud) {
        this.refreshTimestamp = cloud.last_modified;
        this.write(save);
    }

    write(save) {
        const refreshTimestamp = JSON.stringify(this.refreshTimestamp);

        localStorage.setItem(Device.#key, JSON.stringify(save));
        localStorage.setItem(Device.#refreshKey, refreshTimestamp);
    }
}

export class Account {
    static #name = "p3r-companion";
    static #timeLimit = 10_000;

    #document;

    constructor(document, saved) {
        this.#document = document;
        this.saved = saved;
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

    static async #read(document) {
        const snapshot = await document.get();

        if (snapshot.metadata.fromCache) {
            throw new Error("The account answered from its cache");
        }

        return snapshot.exists ? parseSave(snapshot.data()) : null;
    }

    read() {
        return Account.#read(this.#document);
    }

    write(save) {
        return this.#document.set(save);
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
    #conflictingSave;
    #lastWrite = Promise.resolve();

    #device;
    #account;

    constructor({ save, device, account, conflictingSave } = {}) {
        const personas = save?.persona ?? ["Orpheus"];

        this.compendium = new Compendium(personas, this.#write);
        this.activities = new Activities(save?.log, this.#write);
        this.answers = new GivenAnswers(save?.given_answers, this.#write);
        this.dlc = new OwnedDLC(save, this.#write);
        this.player = new Player(save, this.#write);
        this.settings = new Settings(save, this.#write);
        this.#save = $state.raw(save);
        this.#conflictingSave = $state.raw(conflictingSave);
        this.#device = device;
        this.#account = account;
    }

    static async load() {
        const account = await Account.connect();
        const device = new Device();
        const local = device.read();
        const cloud = account?.saved;
        const { refreshTimestamp } = device;

        if (hasConflict(local, cloud, refreshTimestamp)) {
            return new SaveFile({
                save: local,
                device,
                account,
                conflictingSave: cloud,
            });
        }

        const save = isNewer(local, cloud, refreshTimestamp) ? local : cloud;
        const saveFile = new SaveFile({ save, device, account });

        if (cloud) device.refresh(save, cloud);
        if (save) saveFile.#queueCloudSave();

        return saveFile;
    }

    get conflict() {
        if (!this.#conflictingSave) return null;

        return { local: this.#save, cloud: this.#conflictingSave };
    }

    resolve(save) {
        this.#device.refresh(save, this.#conflictingSave);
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

        this.#device?.write(this.#save);
        this.#queueCloudSave();
    };

    #queueCloudSave() {
        if (!this.#account) return;

        const cloudSave = () => this.#cloudSave();

        this.#lastWrite = this.#lastWrite.then(cloudSave).catch(console.error);
    }

    async #cloudSave() {
        const device = this.#device;

        if (this.conflict) return;
        if (!hasChange(this.#save, device.refreshTimestamp)) return;

        const cloud = await this.#account.read();
        const local = this.#save;

        if (hasConflict(local, cloud, device.refreshTimestamp)) {
            this.#conflictingSave = cloud;
            return;
        }

        await this.#account.write(local);
        device.refresh(this.#save, local);
    }

    get lastSaved() {
        return this.#save?.last_modified;
    }
}

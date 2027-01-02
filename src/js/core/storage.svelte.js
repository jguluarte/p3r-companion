import { now } from "@js/utils.js";
import { MIN_LEVEL } from "@constants";
import * as schema from "./schema.js";
import { OwnedDLC } from "./owned_dlc.svelte.js";
import { Compendium } from "./compendium.js";
import { Activities } from "./activities.js";
import { SavedSet, mergeBoolean } from "./merge.js";

// A save stored by an earlier version of the page names its fields
// registered, completed and savedAt
const parseSave = ({ registered, completed, savedAt, ...save }, Save) => {
    return Save.parse({
        persona: registered,
        log: completed,
        last_modified: savedAt,
        ...save,
    });
};

const hasChange = (save, lastCloudSave) => {
    return save?.last_modified !== lastCloudSave?.last_modified;
};

const chooseSave = (local, cloud) => {
    const hasLocalChange = hasChange(local, local?.last_cloud_save);

    if (!cloud || hasLocalChange) return local;

    return { ...cloud, last_cloud_save: cloud };
};

const buildCloudSave = (local) => schema.Save.parse(local);

export class Device {
    static #key = "p3r-companion";

    read() {
        const saved = JSON.parse(localStorage.getItem(Device.#key));

        return saved ? parseSave(saved, schema.LocalSave) : null;
    }

    write(save) {
        localStorage.setItem(Device.#key, JSON.stringify(save));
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

        if (!snapshot.exists) return null;

        return parseSave(snapshot.data(), schema.Save);
    }

    read() {
        return Account.#read(this.#document);
    }

    write(save) {
        return this.#document.set(save);
    }

    listen(onSave) {
        const receive = (snapshot) => {
            const { fromCache, hasPendingWrites } = snapshot.metadata;

            if (!snapshot.exists || fromCache || hasPendingWrites) return;

            onSave(parseSave(snapshot.data(), schema.Save));
        };

        this.#document.onSnapshot(receive, console.error);
    }
}

export class GivenAnswers {
    #ids;
    #save;

    constructor(ids, save) {
        this.#ids = new SavedSet(ids);
        this.#save = save;
    }

    merge(cloudIds, lastCloudIds) {
        this.#ids.merge(cloudIds, lastCloudIds);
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
        this.#level = $state(saved?.player_level ?? MIN_LEVEL);
        this.#save = save;
    }

    hasConflict(cloud, lastCloudSave) {
        const level = cloud.player_level;
        const lastCloudLevel = lastCloudSave?.player_level;

        const isSame = level === this.#level;
        const hasChangedHere = this.#level !== lastCloudLevel;
        const hasChangedInCloud = level !== lastCloudLevel;

        return !isSame && hasChangedHere && hasChangedInCloud;
    }

    merge(cloud, lastCloudSave) {
        const level = cloud.player_level;
        const hasChangedInCloud = level !== lastCloudSave?.player_level;

        if (hasChangedInCloud) this.#level = level;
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

    merge(cloud, lastCloudSave) {
        const { saved } = this;
        const merge = (name) =>
            mergeBoolean(saved[name], cloud[name], lastCloudSave?.[name]);

        this.#shouldShowAll = merge("show_all");
        this.#shouldShowAllPersonas = merge("show_all_personas");
        this.#shouldShowAllSocial = merge("show_all_social");
        this.#shouldShowBondRewards = merge("show_bond_rewards");
        this.#shouldShowDLCPersonas = merge("show_dlc_personas");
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

    merge(cloud, lastCloudSave) {
        this.#shouldShowCompleted = mergeBoolean(
            this.#shouldShowCompleted,
            cloud.show_completed,
            lastCloudSave?.show_completed,
        );
        this.spoilers.merge(cloud, lastCloudSave);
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
        this.#save = $state.raw(save ?? {});
        this.#conflictingSave = $state.raw(conflictingSave);
        this.#device = device;
        this.#account = account;
    }

    static async load() {
        const account = await Account.connect();
        const device = new Device();
        const local = device.read();
        const cloud = account?.saved;

        const save = chooseSave(local, cloud);
        const saveFile = new SaveFile({ save, device, account });

        if (save) device.write(save);
        if (cloud) saveFile.#merge(cloud);
        if (hasChange(save, save?.last_cloud_save)) saveFile.#queueCloudSave();

        saveFile.#listen();

        return saveFile;
    }

    #listen() {
        this.#account?.listen((cloud) => {
            const { last_cloud_save } = this.#save;

            if (hasChange(cloud, last_cloud_save)) this.refresh();
        });
    }

    refresh() {
        this.#queueCloudSave();
    }

    get conflict() {
        if (!this.#conflictingSave) return null;

        return { local: this.#save, cloud: this.#conflictingSave };
    }

    resolve(level) {
        this.#mergeParts(this.#conflictingSave);
        this.#conflictingSave = null;
        this.player.level = level;
    }

    #merge(cloud) {
        const { last_cloud_save, last_updated } = this.#save;
        const hasLocalChange = hasChange(this.#save, last_cloud_save);

        if (!hasChange(cloud, last_cloud_save)) return;

        if (cloud.last_modified === last_updated) {
            this.#updateSave({ last_cloud_save: cloud });
            return;
        }

        if (this.player.hasConflict(cloud, last_cloud_save)) {
            this.#conflictingSave = cloud;
            return;
        }

        this.#mergeParts(cloud);

        if (!hasLocalChange) {
            this.#updateSave(cloud);
            return;
        }

        this.#writeToDevice();
    }

    #updateSave(changes) {
        this.#save = { ...this.#save, ...changes };
        this.#device.write(this.#save);
    }

    #mergeParts(cloud) {
        const { last_cloud_save } = this.#save;
        const { persona, log, given_answers } = cloud;

        this.player.merge(cloud, last_cloud_save);
        this.compendium.merge(persona, last_cloud_save?.persona);
        this.activities.merge(log, last_cloud_save?.log);
        this.answers.merge(given_answers, last_cloud_save?.given_answers);
        this.dlc.merge(cloud, last_cloud_save);
        this.settings.merge(cloud, last_cloud_save);

        this.#save = { ...this.#save, last_cloud_save: cloud };
    }

    #write = () => {
        this.#writeToDevice();
        this.#queueCloudSave();
    };

    #writeToDevice() {
        this.#save = {
            persona: this.compendium.personas,
            log: this.activities.ids,
            given_answers: this.answers.ids,
            ...this.dlc.saved,
            ...this.player.saved,
            ...this.settings.saved,
            last_modified: now(),
            last_cloud_save: this.#save.last_cloud_save ?? null,
            last_updated: this.#save.last_updated ?? null,
        };

        this.#device?.write(this.#save);
    }

    #queueCloudSave() {
        if (!this.#account) return;

        const cloudSave = () => this.#cloudSave();

        this.#lastWrite = this.#lastWrite.then(cloudSave).catch(console.error);
    }

    async #cloudSave() {
        if (this.conflict) return;

        const cloud = await this.#account.read();

        if (cloud) this.#merge(cloud);
        if (this.conflict) return;
        if (!hasChange(this.#save, this.#save.last_cloud_save)) return;

        const sentSave = buildCloudSave(this.#save);

        this.#updateSave({ last_updated: sentSave.last_modified });
        await this.#account.write(sentSave);
        this.#updateSave({ last_cloud_save: sentSave });
    }

    get lastSaved() {
        return this.#save.last_modified;
    }
}

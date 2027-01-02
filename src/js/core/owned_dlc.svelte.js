import { SavedSet, mergeBoolean } from "./merge.js";

export class OwnedDLC {
    #ids;
    #hasAll;
    #save;

    constructor(saved, save) {
        this.#ids = new SavedSet(saved?.owned_dlc);
        this.#hasAll = $state(saved?.has_all_dlc ?? false);
        this.#save = save;
    }

    merge(cloud, lastCloudSave) {
        this.#ids.merge(cloud.owned_dlc, lastCloudSave?.owned_dlc);
        this.#hasAll = mergeBoolean(
            this.#hasAll,
            cloud.has_all_dlc,
            lastCloudSave?.has_all_dlc ?? false,
        );
    }

    has(dlc) {
        return this.#hasAll || this.#ids.has(dlc.id);
    }

    add(dlc) {
        this.#ids.add(dlc.id);
        this.#save();
    }

    remove(dlc) {
        this.#ids.delete(dlc.id);
        this.#save();
    }

    get hasAll() {
        return this.#hasAll;
    }

    set hasAll(has) {
        this.#hasAll = has;
        this.#save();
    }

    get ids() {
        return [...this.#ids];
    }

    get saved() {
        return { owned_dlc: this.ids, has_all_dlc: this.#hasAll };
    }
}

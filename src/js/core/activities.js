import { SavedSet } from "./merge.js";

export class Activities {
    #ids;
    #save;

    constructor(ids, save) {
        this.#ids = new SavedSet(ids);
        this.#save = save;
    }

    merge(cloudIds, lastCloudIds) {
        this.#ids.merge(cloudIds, lastCloudIds);
    }

    isCompleted(activity) {
        return this.#ids.has(activity.id);
    }

    complete(activity) {
        this.#ids.add(activity.id);
        this.#save();
    }

    uncomplete(activity) {
        this.#ids.delete(activity.id);
        this.#save();
    }

    bondRank(rankUps) {
        const completed = rankUps.filter((activity) =>
            this.isCompleted(activity),
        );

        return Math.max(0, ...completed.map(({ rank }) => rank));
    }

    get ids() {
        return [...this.#ids];
    }
}

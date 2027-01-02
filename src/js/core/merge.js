import { SvelteSet } from "svelte/reactivity";

export class SavedSet extends SvelteSet {
    merge(cloudIds, lastCloudIds) {
        const cloud = new Set(cloudIds);
        const lastCloud = new Set(lastCloudIds);

        cloud.difference(lastCloud).forEach((id) => this.add(id));
        lastCloud.difference(cloud).forEach((id) => this.delete(id));
    }
}

export const mergeBoolean = (isOn, isOnInCloud, wasOn) => {
    if (wasOn === undefined) return isOn && isOnInCloud;

    return isOnInCloud === wasOn ? isOn : isOnInCloud;
};

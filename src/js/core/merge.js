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
    const hasChangedInCloud = isOnInCloud !== wasOn;

    return hasChangedInCloud ? isOnInCloud : isOn;
};

import { NameInHeader } from "../name-in-header.svelte.js";

export const nameInHeaderContext = () => {
    const headerHeight = 0;
    const nameInHeader = new NameInHeader(() => headerHeight);

    return new Map([[NameInHeader.key, nameInHeader]]);
};

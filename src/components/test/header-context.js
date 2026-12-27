import { ExtraTitle } from "../extra-title.svelte.js";

export const extraTitleContext = () => {
    const headerHeight = 0;
    const extraTitle = new ExtraTitle(() => headerHeight);

    return new Map([[ExtraTitle.key, extraTitle]]);
};

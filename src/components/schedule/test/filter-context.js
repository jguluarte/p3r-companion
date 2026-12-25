import { CompletedFilter } from "../completed-filter.svelte.js";

export const filterContext = (game) => {
    const filter = new CompletedFilter(() => game);

    return new Map([[CompletedFilter.key, filter]]);
};

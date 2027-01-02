import { SvelteMap } from "svelte/reactivity";

import { slugify } from "@js/utils.js";

export class SlugMap extends SvelteMap {
    constructor(entries) {
        super(entries.map((entry) => [entry.name, entry]));
    }

    fromSlug(name) {
        const slug = slugify(name);

        return [...this.values()].find((entry) => entry.slug === slug);
    }
}

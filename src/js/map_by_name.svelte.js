import { SvelteMap } from "svelte/reactivity";

import { slugify } from "@js/slug.js";

export class MapByName extends SvelteMap {
    constructor(entries) {
        super(entries.map((entry) => [entry.name, entry]));
    }

    fromSlug(name) {
        const slug = slugify(name);

        return [...this.values()].find((entry) => entry.slug === slug);
    }
}

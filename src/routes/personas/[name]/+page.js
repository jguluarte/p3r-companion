import { error } from "@sveltejs/kit";

import { findBySlug } from "@js/slug.js";

export async function load({ params, parent }) {
    const { personas } = await parent();
    const persona = findBySlug(personas, params.name);

    if (!persona) error(404, `No Persona is named ${params.name}`);

    return { persona };
}

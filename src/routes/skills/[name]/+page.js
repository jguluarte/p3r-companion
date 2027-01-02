import { error } from "@sveltejs/kit";

import { findBySlug } from "@js/slug.js";

export async function load({ params, parent }) {
    const { skills } = await parent();
    const skill = findBySlug(skills, params.name);

    if (!skill) error(404, `No skill is named ${params.name}`);

    return { skill };
}

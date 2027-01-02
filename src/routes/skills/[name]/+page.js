import { error } from "@sveltejs/kit";

export async function load({ params, parent }) {
    const { skills } = await parent();
    const skill = skills.fromSlug(params.name);

    if (!skill) error(404, `No skill is named ${params.name}`);

    return { skill };
}

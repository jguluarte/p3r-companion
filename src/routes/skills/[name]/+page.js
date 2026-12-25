import { error } from "@sveltejs/kit";

export async function load({ params, parent }) {
    const { skills } = await parent();
    const skill = skills.get(params.name);

    if (!skill) error(404, `No skill is named ${params.name}`);

    return { skill };
}

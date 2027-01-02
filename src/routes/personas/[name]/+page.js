import { error } from "@sveltejs/kit";

export async function load({ params, parent }) {
    const { personas } = await parent();
    const persona = personas.fromSlug(params.name);

    if (!persona) error(404, `No Persona is named ${params.name}`);

    return { persona };
}

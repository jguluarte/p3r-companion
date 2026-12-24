import { error } from "@sveltejs/kit";

export async function load({ params, parent }) {
    const { game } = await parent();
    const persona = game.personas.find(({ name }) => name === params.name);

    if (!persona) error(404, `No Persona is named ${params.name}`);

    return { persona };
}

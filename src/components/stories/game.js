import { Game } from "@js/core/game.svelte.js";
import { SaveFile } from "@js/core/storage.svelte.js";

export function prepareGame(gameData) {
    return ({ parameters }) => {
        const { data } = parameters.sveltekit_experimental.state.page;
        const saveFile = new SaveFile({ save: parameters.save });

        data.game = new Game({
            personas: [...data.personas.values()],
            skills: [...data.skills.values()],
            schedule: data.timeline.activities,
            ...gameData,
            saveFile,
        });
    };
}

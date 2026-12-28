import { Game } from "@js/core/game.svelte.js";
import { SaveFile } from "@js/core/storage.svelte.js";

export function setUpGame(gameData) {
    return ({ parameters }) => {
        const { data } = parameters.sveltekit_experimental.state.page;
        const { save, personas = gameData.personas } = parameters;
        const { schedule = data.timeline.activities } = gameData;
        const saveFile = new SaveFile({ save });

        data.game = new Game({
            ...gameData,
            personas: personas ?? [...data.personas.values()],
            schedule,
            saveFile,
        });
    };
}

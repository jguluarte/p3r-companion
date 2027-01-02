import { Game } from "@js/core/game.svelte.js";
import { SaveFile } from "@js/core/storage.svelte.js";

export function prepareGame({ save, ...gameData } = {}) {
    let preparedStory = null;

    return ({ id, parameters }) => {
        if (id === preparedStory) return;

        const { conflictingSave } = parameters;
        const { data } = parameters.page;

        data.saveFile = new SaveFile({
            save: { ...save, ...parameters.save },
            conflictingSave,
        });

        data.game = new Game({
            personas: [...data.personas.values()],
            arcana: [...data.arcana.values()],
            skills: [...data.skills.values()],
            schedule: data.timeline.activities,
            bondRankUps: data.timeline.bondRankUps,
            ...gameData,
            saveFile: data.saveFile,
        });

        preparedStory = id;

        return () => (preparedStory = null);
    };
}

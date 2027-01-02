import { Game } from "@js/core/game.svelte.js";
import { SaveFile } from "@js/core/storage.svelte.js";

const listPersonas = (personas) => [...personas.values()];

export function prepareGame(options = {}) {
    const { save, findPersonas = listPersonas, ...gameData } = options;

    let isStoryOpen = false;

    const closeStory = () => (isStoryOpen = false);

    return ({ parameters }) => {
        if (isStoryOpen) return;

        const { conflictingSave } = parameters;
        const { data } = parameters.page;

        data.saveFile = new SaveFile({
            save: { ...save, ...parameters.save },
            conflictingSave,
        });

        data.game = new Game({
            personas: findPersonas(data.personas),
            arcana: [...data.arcana.values()],
            skills: [...data.skills.values()],
            schedule: data.timeline.activities,
            bondRankUps: data.timeline.bondRankUps,
            ...gameData,
            saveFile: data.saveFile,
        });

        isStoryOpen = true;

        return closeStory;
    };
}

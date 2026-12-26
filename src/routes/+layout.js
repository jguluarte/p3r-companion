import { Game } from "@js/core/game.svelte.js";
import { NormalFusion } from "@js/fusion/fusion.js";
import { SaveFile } from "@js/core/storage.svelte.js";
import { loadSkillsFromYAML } from "@js/skill/skill.svelte.js";
import { loadArcanaFromYAML } from "@js/arcana/arcana.svelte.js";
import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";
import { loadPersonasFromYAML } from "@js/persona/persona.svelte.js";
import { loadTimelineFromYAML } from "@js/schedule/timeline.svelte.js";

export async function load() {
    const arcana = await loadArcanaFromYAML();
    const skills = await loadSkillsFromYAML();
    const timeline = await loadTimelineFromYAML();
    const arcanaChart = await loadArcanaChartFromYAML();
    const personas = await loadPersonasFromYAML();

    const everyPersona = [...personas.values()];
    const { bondRankUps, activities: schedule } = timeline;

    const saveFile = await SaveFile.load();
    const game = new Game({
        personas: everyPersona,
        bondRankUps,
        schedule,
        saveFile,
    });

    const fusable = everyPersona.filter((p) => !p.isDLC);
    const normalFusion = new NormalFusion(arcanaChart, fusable);

    return { game, saveFile, personas, timeline, arcana, skills, normalFusion };
}

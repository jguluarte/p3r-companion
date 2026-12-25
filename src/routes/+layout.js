import { Game } from "@js/core/game.svelte.js";
import { NormalFusion } from "@js/fusion/fusion.js";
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

    const game = await Game.load({
        personas: everyPersona,
        bondRankUps,
        schedule,
    });

    const fusable = everyPersona.filter((p) => !p.isDLC);
    const normalFusion = new NormalFusion(arcanaChart, fusable);

    return { game, personas, timeline, arcana, skills, normalFusion };
}

<script module>
    import jsyaml from "js-yaml";
    import scheduleYaml from "@data/schedule.yaml?raw";
    import personasYaml from "@data/personas.yaml?raw";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { Persona } from "@js/persona/persona.js";
    import { Day, Timeline } from "@js/schedule/timeline.js";
    import { SaveFile } from "@js/core/storage.svelte.js";
    import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";

    import Month from "../Month.svelte";

    const everyPersona = Persona.everyFromYAML(personasYaml);
    const byName = new Map(everyPersona.map((p) => [p.name, p]));

    const isFusionLine = (line) => "fusions" in line;
    const hasFusionAtNight = ({ dark_hour }) => dark_hour?.some(isFusionLine);

    const firstFusionDay = jsyaml.load(scheduleYaml).find(hasFusionAtNight);
    const firstFusionLine = Day.fromYAML({
        date: firstFusionDay.date,
        dark_hour: firstFusionDay.dark_hour.filter(isFusionLine),
    });

    const timeline = new Timeline([firstFusionLine]);
    const page = { data: { timeline, personas: byName } };

    const { Story } = defineMeta({
        title: "Schedule/Fusion",
        ...defaultView({ sveltekit_experimental: { state: { page } } }),
    });

    async function loadGame({ parameters }) {
        const { data } = parameters.sveltekit_experimental.state.page;
        const arcanaChart = await loadArcanaChartFromYAML();

        data.game = new Game({
            personas: everyPersona,
            arcanaChart,
            schedule: data.timeline.activities,
            saveFile: new SaveFile(),
        });
    }
</script>

<Story
    name="Omoikane is fused before Jack Frost, which needs it"
    beforeEach={loadGame}
    asChild
>
    <main>
        <Month days={[firstFusionLine]} />
    </main>
</Story>

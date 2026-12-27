<script module>
    import jsyaml from "js-yaml";
    import scheduleYaml from "@data/schedule.yaml?raw";
    import personasYaml from "@data/personas.yaml?raw";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { Persona } from "@js/persona/persona.js";
    import { Day, Timeline } from "@js/schedule/timeline.js";
    import { raw } from "@js/schedule/test/fixtures.js";
    import { SaveFile } from "@js/core/storage.svelte.js";
    import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";

    import Month from "../Month.svelte";

    const { Story } = defineMeta({
        title: "Schedule/ActivityTypes/Fusion",
        ...defaultView(),
    });

    const date = new Date("2009-04-21");

    const everyPersona = Persona.everyFromYAML(personasYaml);
    const byName = new Map(everyPersona.map((p) => [p.name, p]));

    const fusion = Day.fromYAML({ date, evening: [raw.fuseOmoikane] });

    const isFusionLine = (line) => "fusions" in line;
    const hasFusionAtNight = ({ dark_hour }) => dark_hour?.some(isFusionLine);

    const firstFusionDay = jsyaml.load(scheduleYaml).find(hasFusionAtNight);
    const firstFusionNight = Day.fromYAML({
        date: firstFusionDay.date,
        dark_hour: firstFusionDay.dark_hour,
    });

    const showFirstIngredients = (main) =>
        main.querySelector('input[aria-disabled="true"]').click();

    const ingredientsRegistered = { persona: ["Pixie", "Omoikane"] };

    const onFuseLine = ({ save, day = fusion } = {}) => {
        const timeline = new Timeline([day]);
        const page = { data: { timeline, personas: byName } };

        return { save, sveltekit_experimental: { state: { page } } };
    };

    async function loadGame({ parameters }) {
        const { data } = parameters.sveltekit_experimental.state.page;
        const saveFile = new SaveFile({ save: parameters.save });
        const arcanaChart = await loadArcanaChartFromYAML();

        data.game = new Game({
            personas: everyPersona,
            arcanaChart,
            schedule: data.timeline.activities,
            saveFile,
        });
    }
</script>

<Story
    name="Default"
    parameters={onFuseLine()}
    beforeEach={loadGame}
    asChild
>
    <main>
        <Month days={[fusion]} />
    </main>
</Story>

<Story
    name="Persona's ingredients shown"
    parameters={onFuseLine({ day: firstFusionNight })}
    beforeEach={loadGame}
>
    <main {@attach showFirstIngredients}>
        <Month days={[firstFusionNight]} />
    </main>
</Story>

<Story
    name="Ingredients registered"
    parameters={onFuseLine({ save: ingredientsRegistered })}
    beforeEach={loadGame}
    asChild
>
    <main>
        <Month days={[fusion]} />
    </main>
</Story>

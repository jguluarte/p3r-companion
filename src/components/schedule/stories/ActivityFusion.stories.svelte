<script module>
    import personasYaml from "@data/personas.yaml?raw";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { Persona } from "@js/persona/persona.js";
    import { Timeline } from "@js/schedule/timeline.js";
    import { SaveFile } from "@js/core/storage.svelte.js";
    import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";
    import {
        scheduleEntries,
        findScheduleDay,
        findScheduleEntry,
        createScheduleDay,
    } from "@js/schedule/test/fixtures.js";

    import Month from "../Month.svelte";

    const { Story } = defineMeta({
        title: "schedule/activity/fusion",
        ...defaultView(),
    });

    const everyPersona = Persona.everyFromYAML(personasYaml);
    const byName = new Map(everyPersona.map((p) => [p.name, p]));

    const isFusionLine = (line) => "fusions" in line;

    const fusion = findScheduleDay(isFusionLine);

    const { date, time } = findScheduleEntry(isFusionLine);
    const isOnFusionNight = (entry) =>
        entry.date.getTime() === date.getTime() && entry.time === time;

    const fusionNight = createScheduleDay(
        ...scheduleEntries.filter(isOnFusionNight),
    );

    const showFirstIngredients = (main) =>
        main.querySelector('input[aria-disabled="true"]').click();

    const ingredientsRegistered = { persona: ["Pixie", "Omoikane"] };
    const omoikaneRegistered = { persona: ["Omoikane"] };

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
    name="Has required ingredients"
    parameters={onFuseLine({ save: ingredientsRegistered })}
    beforeEach={loadGame}
    asChild
>
    <main>
        <Month days={[fusion]} />
    </main>
</Story>

<Story
    name="Jack Frost needs 'Pixie' to fuse"
    parameters={onFuseLine({ save: omoikaneRegistered, day: fusionNight })}
    beforeEach={loadGame}
    asChild
>
    <main {@attach showFirstIngredients}>
        <Month days={[fusionNight]} />
    </main>
</Story>

<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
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

    const hasFusions = (rawActivity) => "fusions" in rawActivity;

    const fusion = findScheduleDay(hasFusions);

    const { date, time } = findScheduleEntry(hasFusions);
    const isOnFusionNight = (entry) =>
        entry.date.getTime() === date.getTime() && entry.time === time;

    const fusionNight = createScheduleDay(
        ...scheduleEntries.filter(isOnFusionNight),
    );

    const showFirstIngredients = (main) =>
        main.querySelector('input[aria-disabled="true"]').click();

    const ingredientsRegistered = { persona: ["Pixie", "Omoikane"] };
    const omoikaneRegistered = { persona: ["Omoikane"] };

    const createParameters = ({ save, day = fusion } = {}) => {
        const timeline = new Timeline([day]);
        const page = { data: { timeline } };

        return { save, sveltekit_experimental: { state: { page } } };
    };

    async function loadGame({ parameters }) {
        const { data } = parameters.sveltekit_experimental.state.page;
        const saveFile = new SaveFile({ save: parameters.save });
        const arcanaChart = await loadArcanaChartFromYAML();

        data.game = new Game({
            personas: [...data.personas.values()],
            arcanaChart,
            schedule: data.timeline.activities,
            saveFile,
        });
    }
</script>

<Story
    name="Default"
    parameters={createParameters()}
    beforeEach={loadGame}
    asChild
>
    <main>
        <Month days={[fusion]} />
    </main>
</Story>

<Story
    name="Has required ingredients"
    parameters={createParameters({ save: ingredientsRegistered })}
    beforeEach={loadGame}
    asChild
>
    <main>
        <Month days={[fusion]} />
    </main>
</Story>

<Story
    name="Jack Frost needs 'Pixie' to fuse"
    parameters={createParameters({
        save: omoikaneRegistered,
        day: fusionNight,
    })}
    beforeEach={loadGame}
    asChild
>
    <main {@attach showFirstIngredients}>
        <Month days={[fusionNight]} />
    </main>
</Story>

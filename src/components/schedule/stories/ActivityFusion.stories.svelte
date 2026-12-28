<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Timeline } from "@js/schedule/timeline.js";
    import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";
    import {
        scheduleEntries,
        findScheduleDay,
        findScheduleEntry,
        createScheduleDay,
    } from "@js/schedule/test/fixtures.js";

    import Month from "../Month.svelte";
    import { setUpGame } from "@components/stories/game.js";

    const { Story } = defineMeta({
        title: "schedule/activity/fusion",
        ...defaultView(),
    });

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
        const page = { data: { timeline } };

        return { save, sveltekit_experimental: { state: { page } } };
    };

    const arcanaChart = await loadArcanaChartFromYAML();

    const loadGame = setUpGame({ arcanaChart });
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

<script module>
    import { defineMeta } from "@storybook/sveltekit";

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
    import { prepareGame } from "@components/stories/game.js";

    const { Story } = defineMeta({
        title: "schedule/activity/fusion",
        ...defaultView(),
    });

    const hasFusions = (rawActivity) => "fusions" in rawActivity;

    const fusion = findScheduleDay(hasFusions);

    const { date, time } = findScheduleEntry(hasFusions);
    const isInFusionTimeSlot = (entry) =>
        entry.date.getTime() === date.getTime() && entry.time === time;

    const fusionTimeSlot = createScheduleDay(
        ...scheduleEntries.filter(isInFusionTimeSlot),
    );

    const showFirstIngredients = (main) =>
        main.querySelector('input[aria-disabled="true"]').click();

    const ingredientsRegistered = { persona: ["Forneus", "Omoikane"] };
    const omoikaneRegistered = { persona: ["Omoikane"] };

    const createParameters = ({ save, day = fusion } = {}) => {
        const timeline = new Timeline([day]);
        const page = { data: { timeline } };

        return { save, page };
    };

    const arcanaChart = await loadArcanaChartFromYAML();

    const loadGame = prepareGame({ arcanaChart });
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
    name="Valkyrie needs 'Forneus' to fuse"
    parameters={createParameters({
        save: omoikaneRegistered,
        day: fusionTimeSlot,
    })}
    beforeEach={loadGame}
    asChild
>
    <main {@attach showFirstIngredients}>
        <Month days={[fusionTimeSlot]} />
    </main>
</Story>

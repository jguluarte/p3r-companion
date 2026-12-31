<script module>
    import { defineMeta } from "@storybook/sveltekit";

    import { defaultView } from "@viewport";
    import { Timeline } from "@js/schedule/timeline.js";
    import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";
    import { findScheduleDay } from "@js/schedule/test/fixtures.js";

    import Month from "../Month.svelte";
    import { prepareGame } from "@components/stories/game.js";

    const { Story } = defineMeta({
        title: "schedule/activity/fusion",
        ...defaultView(),
    });

    const hasFusions = (rawActivity) => "fusions" in rawActivity;

    const fusion = findScheduleDay(hasFusions);

    const showFirstIngredients = (main) =>
        main.querySelector('input[aria-disabled="true"]').click();

    const ingredientsRegistered = { persona: ["Forneus", "Omoikane"] };
    const omoikaneRegistered = { persona: ["Omoikane"] };

    const createParameters = (save) => {
        const timeline = new Timeline([fusion]);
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
    parameters={createParameters(ingredientsRegistered)}
    beforeEach={loadGame}
    asChild
>
    <main>
        <Month days={[fusion]} />
    </main>
</Story>

<Story
    name="Valkyrie needs 'Forneus' to fuse"
    parameters={createParameters(omoikaneRegistered)}
    beforeEach={loadGame}
    asChild
>
    <main {@attach showFirstIngredients}>
        <Month days={[fusion]} />
    </main>
</Story>

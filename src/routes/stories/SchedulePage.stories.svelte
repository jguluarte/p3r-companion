<script module>
    import { userEvent } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { Timeline } from "@js/schedule/timeline.js";
    import { timeline } from "@js/schedule/test/fixtures.js";
    import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";

    import Layout from "../+layout.svelte";
    import SchedulePage from "../+page.svelte";
    import { prepareGame } from "@components/stories/game.js";

    const firstDays = new Timeline(timeline.days.slice(0, 5));

    const [firstDay, secondDay] = firstDays.days;

    const completed = [...firstDay.activities, secondDay.activities[0]];
    const log = completed.map(({ id }) => id);

    const schedulePage = { route: { id: "/" }, data: { timeline: firstDays } };

    const arcanaChart = await loadArcanaChartFromYAML();

    const loadGame = prepareGame({ arcanaChart });

    export { log, loadGame, renderPage, schedulePage };

    const { Story } = defineMeta({
        title: "schedule",
        render: renderPage,
        beforeEach: loadGame,
        ...defaultView({
            save: { log },
            sveltekit_experimental: { state: { page: schedulePage } },
        }),
    });

    async function showCurrentDayCompleted({ canvas }) {
        const name = "Show completed (1)";

        await userEvent.click(canvas.getByRole("button", { name }));
    }
</script>

{#snippet renderPage()}
    <Layout data={page.data}>
        <SchedulePage data={page.data} />
    </Layout>
{/snippet}

<Story name="Default" />

<Story
    name="settings.shouldShowCompleted = true;"
    parameters={{ save: { log, show_completed: true } }}
/>

<Story
    name="Showing completed activities on current day"
    play={showCurrentDayCompleted}
/>

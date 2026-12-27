<script module>
    import { userEvent } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { SaveFile } from "@js/core/storage.svelte.js";
    import { timeline } from "@js/schedule/test/fixtures.js";
    import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";

    import Layout from "../+layout.svelte";
    import SchedulePage from "../+page.svelte";

    const [firstDay, secondDay] = timeline.days;
    const isStory = ({ story }) => story;

    const completed = [
        ...firstDay.activities,
        secondDay.activities.find(isStory),
    ];
    const log = completed.map(({ id }) => id);

    const schedulePage = { route: { id: "/" }, data: { timeline } };

    async function loadGame({ parameters }) {
        const { data } = parameters.sveltekit_experimental.state.page;
        const saveFile = new SaveFile({ save: parameters.save });
        const arcanaChart = await loadArcanaChartFromYAML();

        data.game = new Game({
            personas: [...data.personas.values()],
            arcanaChart,
            schedule: timeline.activities,
            saveFile,
        });
    }

    const { Story } = defineMeta({
        title: "schedule",
        render: onItsPage,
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

{#snippet onItsPage()}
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

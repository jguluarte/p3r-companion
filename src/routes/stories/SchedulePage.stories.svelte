<script module>
    import { userEvent } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { Timeline } from "@js/schedule/timeline.js";
    import { SaveFile } from "@js/core/storage.svelte.js";
    import { personas } from "@js/persona/test/fixtures.js";
    import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";
    import {
        april22,
        april28,
        april21WithFusions,
    } from "@js/schedule/test/fixtures.js";

    import Layout from "../+layout.svelte";
    import SchedulePage from "../+page.svelte";

    const fixtureDays = {
        timeline: new Timeline([april21WithFusions, april22, april28]),
        personas,
    };

    const [stayAwake] = april21WithFusions.activities;
    const [karaokeSolo] = april22.activities;

    const gameHaving = ({ timeline }, completed, save) => {
        const saveFile = new SaveFile({ save });
        const game = new Game({ schedule: timeline.activities, saveFile });

        completed.forEach((line) => game.activities.complete(line));

        return game;
    };

    const onSchedule = (game, { timeline, personas }) => {
        const data = { game, timeline, personas };
        const schedulePage = { route: { id: "/" }, data };

        return { sveltekit_experimental: { state: { page: schedulePage } } };
    };

    const completed = [stayAwake, karaokeSolo];

    const shown = { show_completed: true };
    const omoikane = { persona: ["Omoikane"] };

    const completedHidden = gameHaving(fixtureDays, completed);
    const completedShown = gameHaving(fixtureDays, completed, shown);

    async function loadGameWaitingOnPixie({ parameters }) {
        const { data } = parameters.sveltekit_experimental.state.page;
        const saveFile = new SaveFile({ save: omoikane });
        const arcanaChart = await loadArcanaChartFromYAML();

        data.game = new Game({
            personas: [...personas.values()],
            arcanaChart,
            schedule: fixtureDays.timeline.activities,
            saveFile,
        });
    }

    const { Story } = defineMeta({
        title: "Schedule/SchedulePage",
        render: onItsPage,
        ...defaultView(),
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

<Story
    name="Default"
    parameters={onSchedule(completedHidden, fixtureDays)}
/>

<Story
    name="settings.shouldShowCompleted = true"
    parameters={onSchedule(completedShown, fixtureDays)}
/>

<Story
    name="Completed shown on the current day"
    parameters={onSchedule(completedHidden, fixtureDays)}
    play={showCurrentDayCompleted}
/>

<Story
    name="Fusion waiting on one ingredient"
    parameters={onSchedule(null, fixtureDays)}
    beforeEach={loadGameWaitingOnPixie}
/>

<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { Timeline } from "@js/schedule/timeline.js";
    import { NormalFusion } from "@js/fusion/fusion.js";
    import { SaveFile } from "@js/core/storage.svelte.js";
    import { personas } from "@js/persona/test/fixtures.js";
    import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";
    import {
        april22,
        april28,
        april21WithFusions,
    } from "@js/schedule/test/fixtures.js";

    import Header from "../Header.svelte";
    import SchedulePage from "../../routes/+page.svelte";

    const timeline = new Timeline([april21WithFusions, april22, april28]);

    const [stayAwake] = april21WithFusions.activities;
    const [karaokeSolo] = april22.activities;

    const gameHaving = (completed, save) => {
        const saveFile = new SaveFile({ save });
        const game = new Game({ schedule: timeline.activities, saveFile });

        completed.forEach((line) => game.activities.complete(line));

        return game;
    };

    const onSchedule = (game) => {
        const data = { game, timeline, personas };
        const schedulePage = { route: { id: "/" }, data };

        return { sveltekit_experimental: { state: { page: schedulePage } } };
    };

    const completed = [stayAwake, karaokeSolo];

    const completedHidden = gameHaving(completed);
    const completedShown = gameHaving(completed, { show_completed: true });

    const registered = gameHaving([], { persona: ["Pixie", "Nekomata"] });
    const waitingOnPixie = gameHaving([], { persona: ["Omoikane"] });

    async function loadNormalFusion({ parameters }) {
        const { data } = parameters.sveltekit_experimental.state.page;
        const chart = await loadArcanaChartFromYAML();
        const fusable = [...data.personas.values()].filter((p) => !p.isDLC);

        data.normalFusion = new NormalFusion(chart, fusable);
    }

    const { Story } = defineMeta({
        title: "Schedule page",
        render: onItsPage,
        beforeEach: loadNormalFusion,
        ...defaultView(),
    });

    async function showCurrentDayCompleted({ canvas, userEvent }) {
        const name = "Show completed (1)";

        await userEvent.click(canvas.getByRole("button", { name }));
    }
</script>

{#snippet onItsPage()}
    <Header game={page.data.game} showActiveSchedule={() => {}} />

    <main>
        <SchedulePage data={page.data} />
    </main>
{/snippet}

<Story name="Completed hidden" parameters={onSchedule(completedHidden)} />

<Story name="Completed shown" parameters={onSchedule(completedShown)} />

<Story
    name="Completed shown on the current day"
    parameters={onSchedule(completedHidden)}
    play={showCurrentDayCompleted}
/>

<Story
    name="Completed by registering, shown on the current day"
    parameters={onSchedule(registered)}
    play={showCurrentDayCompleted}
/>

<Story
    name="A fusion waiting on one ingredient"
    parameters={onSchedule(waitingOnPixie)}
/>

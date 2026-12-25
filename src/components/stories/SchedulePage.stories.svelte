<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { Timeline } from "@js/schedule/timeline.js";
    import { SaveFile } from "@js/core/storage.svelte.js";
    import { april21, april22, april28 } from "@js/schedule/test/fixtures.js";

    import Header from "../Header.svelte";
    import SchedulePage from "../../routes/+page.svelte";

    const timeline = new Timeline([april21, april22, april28]);

    const [stayAwake] = april21.activities;
    const [karaokeSolo] = april22.activities;

    const gameHaving = (completed, save) => {
        const saveFile = new SaveFile({ save });
        const game = new Game({ schedule: timeline.activities, saveFile });

        completed.forEach((line) => game.activities.complete(line));

        return game;
    };

    const onSchedule = (game) => {
        const schedulePage = { route: { id: "/" }, data: { game, timeline } };

        return { sveltekit_experimental: { state: { page: schedulePage } } };
    };

    const completed = [stayAwake, karaokeSolo];

    const completedHidden = gameHaving(completed);
    const completedShown = gameHaving(completed, { show_completed: true });

    const { Story } = defineMeta({
        title: "Schedule page",
        render: onItsPage,
        ...defaultView(),
    });

    async function showCurrentDayCompleted({ canvas, userEvent }) {
        const name = "Show done: Afternoon";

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

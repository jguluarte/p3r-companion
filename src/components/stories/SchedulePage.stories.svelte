<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { Timeline } from "@js/schedule/timeline.js";
    import { april21, april22, april28 } from "@js/schedule/test/fixtures.js";

    import Header from "../Header.svelte";
    import SchedulePage from "../../routes/+page.svelte";

    const timeline = new Timeline([april21, april22, april28]);

    const [stayAwake] = april21.activities;
    const [karaokeSolo] = april22.activities;

    const gameHaving = (completed) => {
        const game = new Game({ schedule: timeline.activities });

        completed.forEach((line) => game.activities.complete(line));

        return game;
    };

    const onSchedule = (game) => {
        const schedulePage = { route: { id: "/" }, data: { game, timeline } };

        return { sveltekit_experimental: { state: { page: schedulePage } } };
    };

    const someCompleted = gameHaving([stayAwake, karaokeSolo]);

    const { Story } = defineMeta({
        title: "Schedule page",
        render: onItsPage,
        ...defaultView(onSchedule(someCompleted)),
    });

    async function showCompleted({ canvas, userEvent }) {
        const name = "Show completed (2)";

        await userEvent.click(canvas.getByRole("button", { name }));
    }
</script>

{#snippet onItsPage()}
    <Header game={page.data.game} showActiveSchedule={() => {}} />

    <main>
        <SchedulePage data={page.data} />
    </main>
{/snippet}

<Story name="Completed hidden" />

<Story name="Completed shown" play={showCompleted} />

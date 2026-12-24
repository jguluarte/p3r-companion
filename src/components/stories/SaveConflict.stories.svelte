<script module>
    import jsyaml from "js-yaml";
    import scheduleYaml from "@data/schedule.yaml?raw";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { Game } from "@js/core/game.svelte.js";
    import { all as allViewports } from "@viewport";
    import { Timeline } from "@js/schedule/timeline.js";

    import Header from "../Header.svelte";
    import Month from "../schedule/Month.svelte";
    import SaveConflict from "../SaveConflict.svelte";

    const game = Game.new();
    const page = { route: { id: "/" }, data: { game } };

    const { Story } = defineMeta({
        title: "Save conflict",
        component: SaveConflict,
        render: overSchedule,
        parameters: {
            sveltekit_experimental: { state: { page } },
            viewport: { options: allViewports },
        },
    });

    const timeline = Timeline.fromYAML(jsyaml.load(scheduleYaml));
    const april = timeline.days.filter(({ date }) => date.getMonth() === 3);

    const lastNight = new Date(2026, 11, 22, 23, 40).toISOString();
    const thisMorning = new Date(2026, 11, 23, 8, 5).toISOString();

    const load = () => {};

    const conflict = {
        deviceSave: { last_modified: lastNight },
        accountSave: { last_modified: thisMorning },
    };
</script>

{#snippet overSchedule(args)}
    <Header {game} showActiveSchedule={() => {}} />

    <main>
        <Month days={april} />
    </main>

    <SaveConflict {...args} />
{/snippet}

<Story name="Two saves" args={{ conflict, load }} />

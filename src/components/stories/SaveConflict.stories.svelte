<script module>
    import jsyaml from "js-yaml";
    import scheduleYaml from "@data/schedule.yaml?raw";
    import { defineMeta } from "@storybook/sveltekit";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { Timeline } from "@js/schedule/timeline.js";
    import { SaveFile } from "@js/core/storage.svelte.js";

    import Month from "../schedule/Month.svelte";
    import Layout from "@routes/+layout.svelte";

    const lastNight = new Date(2026, 11, 22, 23, 40).toISOString();
    const thisMorning = new Date(2026, 11, 23, 8, 5).toISOString();

    const save = { player_level: 8, last_modified: lastNight };
    const conflictingSave = {
        player_level: 9,
        last_modified: thisMorning,
    };

    const timeline = Timeline.fromYAML(jsyaml.load(scheduleYaml));

    function loadGame({ parameters }) {
        const { data } = parameters.page;

        data.saveFile = new SaveFile({ save, conflictingSave });
        data.game = new Game({
            schedule: timeline.activities,
            saveFile: data.saveFile,
        });
    }

    const schedulePage = { route: { id: "/" } };

    const { Story } = defineMeta({
        title: "schedule/saveConflict",
        render: renderSchedule,
        beforeEach: loadGame,
        ...defaultView({ page: schedulePage }),
    });

    const april = timeline.days.filter(({ date }) => date.getMonth() === 3);
</script>

{#snippet renderSchedule()}
    <Layout data={page.data}>
        <Month days={april} />
    </Layout>
{/snippet}

<Story name="Default" />

<script module>
    import jsyaml from "js-yaml";
    import scheduleYaml from "@data/schedule.yaml?raw";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { Timeline } from "@js/schedule/timeline.js";
    import { SaveFile } from "@js/core/storage.svelte.js";

    import Month from "../schedule/Month.svelte";
    import Layout from "@routes/+layout.svelte";

    const lastNight = new Date(2026, 11, 22, 23, 40).toISOString();
    const thisMorning = new Date(2026, 11, 23, 8, 5).toISOString();

    const conflict = {
        deviceSave: { last_modified: lastNight },
        accountSave: { last_modified: thisMorning },
        async resolve() {},
    };

    const timeline = Timeline.fromYAML(jsyaml.load(scheduleYaml));

    function loadGame({ parameters }) {
        const { data } = parameters.sveltekit_experimental.state.page;

        data.saveFile = new SaveFile({ conflict });
        data.game = new Game({
            schedule: timeline.activities,
            saveFile: data.saveFile,
        });
    }

    const schedulePage = { route: { id: "/" } };

    const { Story } = defineMeta({
        title: "schedule/saveConflict",
        render: renderConflict,
        beforeEach: loadGame,
        ...defaultView({
            sveltekit_experimental: { state: { page: schedulePage } },
        }),
    });

    const april = timeline.days.filter(({ date }) => date.getMonth() === 3);
</script>

{#snippet renderConflict()}
    <Layout data={page.data}>
        <Month days={april} />
    </Layout>
{/snippet}

<Story name="Default" />

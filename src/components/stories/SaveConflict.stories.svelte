<script module>
    import jsyaml from "js-yaml";
    import scheduleYaml from "@data/schedule.yaml?raw";
    import personasYaml from "@data/personas.yaml?raw";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { Persona } from "@js/persona/persona.js";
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
    const everyPersona = Persona.everyFromYAML(personasYaml);
    const personas = new Map(everyPersona.map((p) => [p.name, p]));

    function loadGame({ parameters }) {
        const { data } = parameters.sveltekit_experimental.state.page;

        data.saveFile = new SaveFile({ conflict });
        data.game = new Game({
            schedule: timeline.activities,
            saveFile: data.saveFile,
        });
    }

    const schedulePage = { route: { id: "/" }, data: { personas } };

    const { Story } = defineMeta({
        title: "schedule/saveConflict",
        render: overSchedule,
        beforeEach: loadGame,
        ...defaultView({
            sveltekit_experimental: { state: { page: schedulePage } },
        }),
    });

    const april = timeline.days.filter(({ date }) => date.getMonth() === 3);
</script>

{#snippet overSchedule()}
    <Layout data={page.data}>
        <Month days={april} />
    </Layout>
{/snippet}

<Story name="Default" />

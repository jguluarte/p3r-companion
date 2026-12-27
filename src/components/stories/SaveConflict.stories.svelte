<script module>
    import jsyaml from "js-yaml";
    import scheduleYaml from "@data/schedule.yaml?raw";
    import personasYaml from "@data/personas.yaml?raw";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { Persona } from "@js/persona/persona.js";
    import { Timeline } from "@js/schedule/timeline.js";
    import { SaveFile } from "@js/core/storage.svelte.js";

    import Month from "../schedule/Month.svelte";
    import Layout from "../../routes/+layout.svelte";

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
    const saveFile = new SaveFile({ conflict });
    const game = new Game({ schedule: timeline.activities, saveFile });

    const data = { game, saveFile, personas };
    const page = { route: { id: "/" }, data };
    const firstLoad = { afterNavigate: { type: "enter" } };

    const { Story } = defineMeta({
        title: "Save conflict",
        render: overSchedule,
        ...defaultView({
            sveltekit_experimental: { state: { page }, navigation: firstLoad },
        }),
    });

    const april = timeline.days.filter(({ date }) => date.getMonth() === 3);
</script>

{#snippet overSchedule()}
    <Layout {data}>
        <Month days={april} />
    </Layout>
{/snippet}

<Story name="Two saves" />

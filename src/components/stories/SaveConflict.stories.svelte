<script module>
    import jsyaml from "js-yaml";
    import scheduleYaml from "@data/schedule.yaml?raw";
    import personasYaml from "@data/personas.yaml?raw";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { Persona } from "@js/persona/persona.js";
    import { Timeline } from "@js/schedule/timeline.js";

    import Header from "../Header.svelte";
    import Month from "../schedule/Month.svelte";
    import SaveConflict from "../SaveConflict.svelte";

    const timeline = Timeline.fromYAML(jsyaml.load(scheduleYaml));
    const everyPersona = Persona.everyFromYAML(personasYaml);
    const personas = new Map(everyPersona.map((p) => [p.name, p]));
    const game = new Game({ schedule: timeline.activities });
    const page = { route: { id: "/" }, data: { game, personas } };

    const { Story } = defineMeta({
        title: "Save conflict",
        component: SaveConflict,
        render: overSchedule,
        ...defaultView({ sveltekit_experimental: { state: { page } } }),
    });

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
    <Header {game} showActiveSchedule={() => {}} inert />

    <!-- FIXME(#237 review): "What does this mean?" A reader can't tell from
         here what `inert` does to the schedule behind the dialog, or why -->
    <main inert>
        <Month days={april} />
    </main>

    <SaveConflict {...args} />
{/snippet}

<Story name="Two saves" args={{ conflict, load }} />

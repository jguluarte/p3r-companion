<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import jsyaml from "js-yaml";
    import scheduleYaml from "@data/schedule.yaml?raw";

    import { LOCATION } from "@constants";
    import { Timeline } from "@js/schedule/timeline.js";

    import Day from "../../schedule/Day.svelte";

    const { Story } = defineMeta({ title: "Tags/Places", render: inDay });

    const schedules = Timeline.fromYAML(jsyaml.load(scheduleYaml)).schedules;
    const places = new Set(schedules.flatMap(({ location }) => location));

    const date = new Date("2009-04-21");
    const text = "An activity";

    const entryAt = (location) => ({ location, text });
    const dayOf = (evening) => Timeline.fromYAML([{ date, evening }]).days[0];
</script>

{#snippet inDay(args)}
    <main>
        <month>
            <Day day={dayOf(args.places.map(entryAt))} />
        </month>
    </main>
{/snippet}

<Story name="All" args={{ places: [...places] }} />
<Story name="Dorm" args={{ places: [LOCATION.DORM] }} />
<Story name="School" args={{ places: [LOCATION.SCHOOL] }} />
<Story name="Tartarus" args={{ places: [LOCATION.TARTARUS] }} />

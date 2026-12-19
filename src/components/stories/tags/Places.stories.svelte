<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { LOCATION } from "@constants";
    import { Timeline } from "@js/schedule/timeline.js";
    import { karaokeSolo } from "@js/schedule/test/fixtures.js";

    import Day from "../../schedule/Day.svelte";

    const { Story } = defineMeta({ title: "Tags/Places", render: inDay });

    const places = [...Object.values(LOCATION), ...karaokeSolo.location];

    const date = new Date("2009-04-21");
    const text = "An activity";

    const entryAt = (location) => ({ location, text });
    const dayOf = (yaml) => Timeline.fromYAML([yaml]).days[0];
</script>

{#snippet inDay(args)}
    {@const evening = args.places.map(entryAt)}

    <main>
        <month>
            <Day day={dayOf({ date, evening })} />
        </month>
    </main>
{/snippet}

<Story name="All" args={{ places }} />
<Story name="Dorm" args={{ places: [LOCATION.DORM] }} />
<Story name="School" args={{ places: [LOCATION.SCHOOL] }} />
<Story name="Tartarus" args={{ places: [LOCATION.TARTARUS] }} />

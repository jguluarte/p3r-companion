<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { LOCATION } from "@constants";
    import { defaultView } from "@viewport";
    import { Timeline } from "@js/schedule/timeline.js";

    import Day from "@components/schedule/Day.svelte";

    const { Story } = defineMeta({
        title: "schedule/tags/locations",
        render: inDay,
        ...defaultView(),
    });

    const places = Object.values(LOCATION);

    const date = new Date("2009-04-21");
    const text = "An activity";

    const entryAt = (location) => ({ location, text });
    const dayOf = (yaml) => Timeline.fromYAML([yaml]).days[0];
</script>

{#snippet inDay(args)}
    {const evening = $derived(args.places.map(entryAt))}

    <main>
        <month>
            <Day day={dayOf({ date, evening })} />
        </month>
    </main>
{/snippet}

<Story name="All" args={{ places }} />
<Story name="Dorm" args={{ places: [LOCATION.dorm] }} />
<Story name="School" args={{ places: [LOCATION.school] }} />
<Story name="Tartarus" args={{ places: [LOCATION.tartarus] }} />

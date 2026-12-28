<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Timeline } from "@js/schedule/timeline.js";
    import { ACTIVITY_TYPES, SOCIAL_STAT } from "@constants";

    import Day from "@components/schedule/Day.svelte";

    const { Story } = defineMeta({
        title: "schedule/tags/socialStats",
        render: inDay,
        ...defaultView(),
    });

    const date = new Date("2009-04-21");
    const text = "An activity";

    const entryRaising = (stat) => ({ type: ACTIVITY_TYPES.STAT, stat, text });
    const dayOf = (yaml) => Timeline.fromYAML([yaml]).days[0];
</script>

{#snippet inDay(args)}
    {const evening = $derived(args.stats.map(entryRaising))}

    <main>
        <month>
            <Day day={dayOf({ date, evening })} />
        </month>
    </main>
{/snippet}

<Story name="All" args={{ stats: Object.values(SOCIAL_STAT) }} />
<Story name="Charm" args={{ stats: [SOCIAL_STAT.charm] }} />
<Story name="Courage" args={{ stats: [SOCIAL_STAT.courage] }} />
<Story name="Academics" args={{ stats: [SOCIAL_STAT.academics] }} />

<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { Timeline } from "@js/schedule/timeline.js";
    import { april21, april28 } from "@js/schedule/test/fixtures.js";

    import Day from "../Day.svelte";

    const { Story } = defineMeta({
        title: "Schedule/Day",
        component: Day,
        render: inMonth,
    });

    const dayOf = (yaml) => Timeline.fromYAML([yaml]).days[0];
</script>

{#snippet inMonth(args)}
    <main>
        <month>
            <Day {...args} />
        </month>
    </main>
{/snippet}

<Story name="Activities" args={{ day: dayOf(april21) }} />
<Story name="Social Link event" args={{ day: dayOf(april28) }} />

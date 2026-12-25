<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { april21, april28 } from "@js/schedule/test/fixtures.js";

    import Day from "../Day.svelte";

    const { Story } = defineMeta({
        title: "Schedule/Day",
        component: Day,
        render: inMonth,
        ...defaultView(),
    });
</script>

{#snippet inMonth(args)}
    <main>
        <month>
            <Day {...args} />
        </month>
    </main>
{/snippet}

<Story name="Activities" args={{ day: april21 }} />
<Story name="Social Link" args={{ day: april28 }} />

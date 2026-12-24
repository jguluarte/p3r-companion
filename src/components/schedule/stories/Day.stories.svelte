<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { screens } from "@screens";
    import { april21, april28 } from "@js/schedule/test/fixtures.js";

    import Day from "../Day.svelte";

    const { Story } = defineMeta({
        title: "Schedule/Day",
        component: Day,
        render: inMonth,
        parameters: { viewport: { options: screens } },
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

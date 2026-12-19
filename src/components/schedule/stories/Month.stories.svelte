<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { Timeline } from "@js/schedule/timeline.js";
    import { april21, april22 } from "@js/schedule/test/fixtures.js";

    import Month from "../Month.svelte";

    const { Story } = defineMeta({
        title: "Schedule/Month",
        component: Month,
        render: inMain,
    });

    const [april] = Timeline.fromYAML([april21, april22]).months;
</script>

{#snippet inMain(args)}
    <main>
        <Month {...args} />
    </main>
{/snippet}

<Story name="Month" args={{ month: april }} />

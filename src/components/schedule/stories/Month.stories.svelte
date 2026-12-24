<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { april21, april22 } from "@js/schedule/test/fixtures.js";

    import Month from "../Month.svelte";

    const { Story } = defineMeta({
        title: "Schedule/Month",
        component: Month,
        render: inMain,
        ...defaultView(),
    });
</script>

{#snippet inMain(args)}
    <main>
        <Month {...args} />
    </main>
{/snippet}

<Story name="Month" args={{ days: [april21, april22] }} />

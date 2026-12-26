<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { april21, april22 } from "@js/schedule/test/fixtures.js";

    import Month from "../Month.svelte";
    import Header from "../../Header.svelte";

    const schedulePage = { route: { id: "/" } };

    const { Story } = defineMeta({
        title: "Schedule/Month",
        component: Month,
        render: onItsPage,
        ...defaultView({
            sveltekit_experimental: { state: { page: schedulePage } },
        }),
    });
</script>

{#snippet onItsPage(args)}
    <Header game={page.data.game} showActiveSchedule={() => {}} />

    <main>
        <Month {...args} />
    </main>
{/snippet}

<Story name="Month" args={{ days: [april21, april22] }} />

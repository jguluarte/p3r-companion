<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { april21, april22 } from "@js/schedule/test/fixtures.js";

    import Month from "../Month.svelte";
    import Layout from "../../../routes/+layout.svelte";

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
    <Layout data={page.data}>
        <Month {...args} />
    </Layout>
{/snippet}

<Story name="Default" args={{ days: [april21, april22] }} />

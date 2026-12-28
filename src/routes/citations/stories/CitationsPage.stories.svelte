<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";

    import { load } from "../+page.js";
    import Layout from "@routes/+layout.svelte";
    import CitationsPage from "../+page.svelte";

    const citationsPage = { route: { id: "/citations" } };

    const { Story } = defineMeta({
        title: "settings",
        render: renderPage,
        ...defaultView({
            sveltekit_experimental: { state: { page: citationsPage } },
        }),
    });
</script>

{#snippet renderPage()}
    <Layout data={page.data}>
        <CitationsPage data={load()} />
    </Layout>
{/snippet}

<Story name="Citations" />

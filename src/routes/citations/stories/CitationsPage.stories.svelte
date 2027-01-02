<script module>
    import { defineMeta } from "@storybook/sveltekit";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";

    import { load } from "../+page.js";
    import Layout from "@routes/+layout.svelte";
    import CitationsPage from "../+page.svelte";

    const citationsPage = { route: { id: "/citations" } };

    export { renderPage, citationsPage };

    const { Story } = defineMeta({
        title: "settings/citations",
        render: renderPage,
        ...defaultView({
            page: citationsPage,
        }),
    });
</script>

{#snippet renderPage()}
    <Layout data={page.data}>
        <CitationsPage data={load()} />
    </Layout>
{/snippet}

<Story name="All citations" />

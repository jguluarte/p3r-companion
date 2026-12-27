<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";

    import { load } from "../+page.js";
    import Layout from "@routes/+layout.svelte";
    import CitationsPage from "../+page.svelte";

    const onCitations = { state: { page: { route: { id: "/citations" } } } };

    const { Story } = defineMeta({
        title: "settings",
        render: onItsPage,
        ...defaultView({ sveltekit_experimental: onCitations }),
    });
</script>

{#snippet onItsPage()}
    <Layout data={page.data}>
        <CitationsPage data={load()} />
    </Layout>
{/snippet}

<Story name="Citations" />

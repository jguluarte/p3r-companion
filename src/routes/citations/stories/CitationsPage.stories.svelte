<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";

    import Layout from "../../routes/+layout.svelte";
    import { load } from "../../routes/citations/+page.js";
    import CitationsPage from "../../routes/citations/+page.svelte";

    const onCitations = { state: { page: { route: { id: "/citations" } } } };

    const { Story } = defineMeta({
        title: "Citations page",
        render: onItsPage,
        ...defaultView({ sveltekit_experimental: onCitations }),
    });
</script>

{#snippet onItsPage()}
    <Layout data={page.data}>
        <CitationsPage data={load()} />
    </Layout>
{/snippet}

<Story name="Every citation" />

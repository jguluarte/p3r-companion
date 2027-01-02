<script module>
    import { defineMeta } from "@storybook/sveltekit";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";

    import PartyPage from "../+page.svelte";
    import Layout from "@routes/+layout.svelte";

    const { Story } = defineMeta({
        title: "party",
        render: renderPage,
        ...defaultView({ page: { route: { id: "/party" } } }),
    });
</script>

{#snippet renderPage()}
    <Layout data={page.data}>
        <PartyPage />
    </Layout>
{/snippet}

<Story name="Empty" />

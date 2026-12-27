<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";

    import Header from "@components/Header.svelte";
    import { load } from "../../routes/sources/+page.js";
    import SourcesPage from "../../routes/sources/+page.svelte";

    const onSources = { state: { page: { route: { id: "/sources" } } } };

    const { Story } = defineMeta({
        title: "Sources page",
        render: onItsPage,
        ...defaultView({ sveltekit_experimental: onSources }),
    });
</script>

{#snippet onItsPage()}
    <Header game={page.data.game} showActiveSchedule={() => {}} />

    <main>
        <SourcesPage data={load()} />
    </main>
{/snippet}

<Story name="Every source" />

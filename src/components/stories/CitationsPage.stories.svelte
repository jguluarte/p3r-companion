<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";

    import Header from "@components/Header.svelte";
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
    <Header game={page.data.game} showActiveSchedule={() => {}} />

    <main>
        <CitationsPage data={load()} />
    </main>
{/snippet}

<Story name="Every citation" />

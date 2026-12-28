<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";

    import PersonaList from "../PersonaList.svelte";
    import Layout from "@routes/+layout.svelte";
    import { personasPage } from "@routes/personas/stories/PersonasPage.stories.svelte";

    const { Story } = defineMeta({
        title: "personas/listView/list",
        component: PersonaList,
        render: renderPage,
        ...defaultView({
            sveltekit_experimental: { state: { page: personasPage } },
        }),
    });
</script>

{#snippet renderPage(args)}
    <Layout data={page.data}>
        <PersonaList {...args} />
    </Layout>
{/snippet}

<Story name="No Persona" args={{ personas: [] }} />

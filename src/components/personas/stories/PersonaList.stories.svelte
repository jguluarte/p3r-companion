<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";

    import PersonaList from "../PersonaList.svelte";
    import Layout from "../../../routes/+layout.svelte";

    const personasPage = { route: { id: "/personas" } };

    const { Story } = defineMeta({
        title: "personas/listView/list",
        component: PersonaList,
        render: onItsPage,
        ...defaultView({
            sveltekit_experimental: { state: { page: personasPage } },
        }),
    });
</script>

{#snippet onItsPage(args)}
    <Layout data={page.data}>
        <PersonaList {...args} />
    </Layout>
{/snippet}

<Story name="No Persona" args={{ personas: [] }} />

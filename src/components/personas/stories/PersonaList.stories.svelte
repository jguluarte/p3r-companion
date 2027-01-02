<script module>
    import { defineMeta } from "@storybook/sveltekit";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { arsene, blackFrost } from "@js/persona/test/fixtures.js";

    import PersonaList from "../PersonaList.svelte";
    import Layout from "@routes/+layout.svelte";
    import { personasPage } from "@routes/personas/stories/PersonasPage.stories.svelte";

    const { Story } = defineMeta({
        title: "personas/listView/list",
        component: PersonaList,
        render: renderPage,
        ...defaultView({
            page: personasPage,
        }),
    });
</script>

{#snippet renderPage(args)}
    <Layout data={page.data}>
        <PersonaList {...args} />
    </Layout>
{/snippet}

{#snippet renderList(args)}
    <main>
        <PersonaList {...args} />
    </main>
{/snippet}

<Story name="!personas.length" args={{ personas: [] }} />

<Story
    name="DLC"
    template={renderList}
    args={{ personas: [arsene, blackFrost] }}
/>

<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { arsene, blackFrost } from "@js/persona/test/fixtures.js";

    import PersonaList from "@components/personas/PersonaList.svelte";

    const { Story } = defineMeta({
        title: "personas/listView/list",
        component: PersonaList,
        render: inMain,
        ...defaultView(),
    });
</script>

{#snippet inMain(args)}
    <main>
        <PersonaList {...args} />
    </main>
{/snippet}

<Story
    name="DLC"
    args={{ personas: [arsene, blackFrost] }}
/>

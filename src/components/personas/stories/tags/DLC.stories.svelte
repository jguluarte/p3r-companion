<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { arsene, blackFrost } from "@js/persona/test/fixtures.js";

    import PersonaList from "../../PersonaList.svelte";

    const { Story } = defineMeta({
        title: "personas/listView/list/dlc",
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

<Story name="Default" args={{ personas: [arsene] }} />

<Story
    name="Beside a Persona from the base game"
    args={{ personas: [arsene, blackFrost] }}
/>

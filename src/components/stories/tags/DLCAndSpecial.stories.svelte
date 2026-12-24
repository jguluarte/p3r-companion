<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { all as allViewports } from "@viewport";
    import { arsene, blackFrost } from "@js/persona/test/fixtures.js";

    import PersonaList from "../../personas/PersonaList.svelte";

    const { Story } = defineMeta({
        title: "Tags/DLC and Special",
        component: PersonaList,
        render: inMain,
        parameters: { viewport: { options: allViewports } },
    });
</script>

{#snippet inMain(args)}
    <main>
        <PersonaList {...args} />
    </main>
{/snippet}

<Story name="All" args={{ personas: [arsene, blackFrost] }} />
<Story name="DLC" args={{ personas: [arsene] }} />
<Story name="Special" args={{ personas: [blackFrost] }} />

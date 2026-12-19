<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import * as fixture from "@js/persona/test/fixtures.js";

    import PersonaDetail from "../PersonaDetail.svelte";

    const { Story } = defineMeta({
        title: "Personas/PersonaDetail",
        component: PersonaDetail,
        render: inMain,
    });
</script>

{#snippet inMain(args)}
    <main>
        <PersonaDetail {...args} />
    </main>
{/snippet}

<Story name="PersonaDetail" args={{ persona: fixture.jackFrost }} />
